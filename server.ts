import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import dotenv from "dotenv";
import { Resend } from "resend";
import axios from "axios";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("chez-tom.db");
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    service_type TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    status TEXT DEFAULT 'confirmed',
    google_event_id TEXT
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS google_tokens (
    id INTEGER PRIMARY KEY DEFAULT 1,
    access_token TEXT,
    refresh_token TEXT,
    expiry_date INTEGER
  );

  INSERT OR IGNORE INTO settings (key, value) VALUES ('show_gallery', 'true');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('show_about', 'true');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('admin_password', 'admin123');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('notification_email', '');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('webhook_url', '');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('opening_hours', '{"monday":{"open":"09:00","close":"19:00","closed":false},"tuesday":{"open":"09:00","close":"19:00","closed":false},"wednesday":{"open":"09:00","close":"19:00","closed":false},"thursday":{"open":"09:00","close":"19:00","closed":false},"friday":{"open":"09:00","close":"19:00","closed":false},"saturday":{"open":"09:00","close":"18:00","closed":false},"sunday":{"open":"09:00","close":"12:00","closed":true}}');
`);

// Migration: Add google_event_id column if it doesn't exist
try {
  db.prepare("ALTER TABLE bookings ADD COLUMN google_event_id TEXT").run();
} catch (e) {
  // Column already exists or other error
}

async function getGoogleAccessToken() {
  const token = db.prepare("SELECT * FROM google_tokens WHERE id = 1").get() as any;
  if (!token || !token.refresh_token) return null;

  // If token is expired or about to expire (within 5 mins)
  if (Date.now() > (token.expiry_date - 300000)) {
    try {
      const response = await axios.post('https://oauth2.googleapis.com/token', {
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        refresh_token: token.refresh_token,
        grant_type: 'refresh_token',
      });

      const { access_token, expires_in } = response.data;
      const expiry_date = Date.now() + expires_in * 1000;

      db.prepare("UPDATE google_tokens SET access_token = ?, expiry_date = ? WHERE id = 1")
        .run(access_token, expiry_date);

      return access_token;
    } catch (error) {
      console.error("Error refreshing Google token:", error);
      return null;
    }
  }

  return token.access_token;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Request logging
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  app.get("/api/services", (req, res) => {
    res.json([
      { id: "coupe", name: "Coupe", price: 20, duration: 30 },
      { id: "coupe-barbe", name: "Coupe + Barbe", price: 25, duration: 45 },
    ]);
  });

  app.get("/api/bookings", (req, res) => {
    const date = req.query.date as string;
    if (!date) return res.status(400).json({ error: "Date is required" });
    
    const bookings = db.prepare("SELECT * FROM bookings WHERE start_time LIKE ?").all(`${date}%`);
    res.json(bookings);
  });

  app.post("/api/bookings", async (req, res) => {
    const { customer_name, customer_email, service_type, start_time, end_time } = req.body;
    
    // Simple overlap check
    const overlap = db.prepare(`
      SELECT COUNT(*) as count FROM bookings 
      WHERE (start_time < ? AND end_time > ?)
      AND status = 'confirmed'
    `).get(end_time, start_time) as { count: number };

    if (overlap.count > 0) {
      return res.status(400).json({ error: "Ce créneau est déjà réservé." });
    }

    // Create Google Calendar Event
    let googleError = null;
    let googleEventId = null;
    const googleAccessToken = await getGoogleAccessToken();
    if (googleAccessToken) {
      const calendarIdSetting = db.prepare("SELECT value FROM settings WHERE key = 'google_calendar_id'").get() as { value: string } | undefined;
      const calendarId = calendarIdSetting?.value || 'primary';

      try {
        const googleResponse = await axios.post(
          `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
          {
            summary: `${customer_name} (${service_type})`,
            description: `Réservation via le site Chez Tom. Client: ${customer_name} (${customer_email})`,
            start: { dateTime: start_time, timeZone: 'Europe/Paris' },
            end: { dateTime: end_time, timeZone: 'Europe/Paris' },
          },
          {
            headers: { Authorization: `Bearer ${googleAccessToken}` }
          }
        );
        googleEventId = googleResponse.data.id;
      } catch (err: any) {
        googleError = err.response?.data?.error?.message || err.message;
        console.error("Erreur Google Calendar:", googleError);
      }
    }

    const stmt = db.prepare(`
      INSERT INTO bookings (customer_name, customer_email, service_type, start_time, end_time, google_event_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmt.run(customer_name, customer_email, service_type, start_time, end_time, googleEventId);

    // Send Confirmation Email
    // Send Confirmation Email
    if (resend) {
      try {
        const dateStr = new Date(start_time).toLocaleDateString('fr-FR', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        });
        const timeStr = new Date(start_time).toLocaleTimeString('fr-FR', { 
          hour: '2-digit', 
          minute: '2-digit' 
        });

        // 1. Email to Customer
        await resend.emails.send({
          from: 'Chez Tom <onboarding@resend.dev>',
          to: customer_email,
          subject: 'Confirmation de votre rendez-vous - Chez Tom',
          html: `
            <div style="font-family: serif; color: #121212; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
              <h1 style="text-align: center; color: #C5A059;">Chez Tom</h1>
              <p>Bonjour <strong>${customer_name}</strong>,</p>
              <p>Votre rendez-vous est confirmé ! Nous avons hâte de vous accueillir.</p>
              <div style="background-color: #F5F2ED; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 5px 0;"><strong>Service :</strong> ${service_type}</p>
                <p style="margin: 5px 0;"><strong>Date :</strong> ${dateStr}</p>
                <p style="margin: 5px 0;"><strong>Heure :</strong> ${timeStr}</p>
              </div>
              <p style="font-size: 14px; color: #666;">Adresse : 123 Rue de l'Élégance, 75001 Paris</p>
              <p style="font-size: 14px; color: #666;">Téléphone : 01 23 45 67 89</p>
              <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
              <p style="text-align: center; font-size: 12px; color: #999;">&copy; ${new Date().getFullYear()} Chez Tom. Tous droits réservés.</p>
            </div>
          `
        });

        // 2. Email to Salon Owner (if configured)
        const salonEmailSetting = db.prepare("SELECT value FROM settings WHERE key = 'notification_email'").get() as { value: string } | undefined;
        if (salonEmailSetting?.value) {
          await resend.emails.send({
            from: 'Chez Tom <onboarding@resend.dev>',
            to: salonEmailSetting.value,
            subject: 'Nouveau rendez-vous ! - Chez Tom',
            html: `
              <div style="font-family: sans-serif; color: #121212; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2>Nouveau rendez-vous reçu</h2>
                <p>Un client vient de réserver un créneau :</p>
                <ul>
                  <li><strong>Client :</strong> ${customer_name} (${customer_email})</li>
                  <li><strong>Service :</strong> ${service_type}</li>
                  <li><strong>Date :</strong> ${dateStr} à ${timeStr}</li>
                </ul>
                <p><a href="${process.env.APP_URL}/admin" style="color: #C5A059;">Voir dans l'espace gérant</a></p>
                <div style="margin-top: 40px; padding: 10px; background: #f9f9f9; border-radius: 5px; font-size: 10px; color: #ccc;">
                  --- DATA FOR N8N ---
                  JSON_START:{"name":"${customer_name}","email":"${customer_email}","service":"${service_type}","date":"${dateStr}","time":"${timeStr}"}:JSON_END
                </div>
              </div>
            `
          });
        }

        // 3. Webhook for n8n (if configured)
        const webhookUrlSetting = db.prepare("SELECT value FROM settings WHERE key = 'webhook_url'").get() as { value: string } | undefined;
        if (webhookUrlSetting?.value) {
          try {
            await axios.post(webhookUrlSetting.value, {
              event: 'booking.created',
              data: {
                customer_name,
                customer_email,
                service_type,
                start_time,
                end_time,
                formatted_date: dateStr,
                formatted_time: timeStr
              }
            });
          } catch (webhookErr) {
            console.error("Webhook error:", webhookErr);
          }
        }
      } catch (err) {
        console.error("Erreur lors de l'envoi de l'email :", err);
      }
    }

    res.status(201).json({ 
      success: true, 
      googleCalendarError: googleError 
    });
  });

  app.get("/api/settings", (req, res) => {
    const settings = db.prepare("SELECT * FROM settings").all();
    const settingsMap = settings.reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});
    res.json(settingsMap);
  });

  app.post("/api/settings", (req, res) => {
    const { key, value } = req.body;
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").run(key, value.toString());
    res.json({ success: true });
  });

  // Fetch Google Calendar List
  app.get("/api/google/calendars", async (req, res) => {
    const googleAccessToken = await getGoogleAccessToken();
    if (!googleAccessToken) {
      return res.status(401).json({ error: "Google Calendar non connecté" });
    }

    try {
      const response = await axios.get(
        'https://www.googleapis.com/calendar/v3/users/me/calendarList',
        {
          headers: { Authorization: `Bearer ${googleAccessToken}` }
        }
      );
      res.json(response.data.items);
    } catch (error: any) {
      console.error("Error fetching calendar list:", error.response?.data || error.message);
      res.status(500).json({ error: "Erreur lors de la récupération de la liste des agendas" });
    }
  });

  // Fetch Google Calendar Events
  app.get("/api/google/events", async (req, res) => {
    const { start, end } = req.query;
    const googleAccessToken = await getGoogleAccessToken();
    
    if (!googleAccessToken) {
      return res.status(401).json({ error: "Google Calendar non connecté" });
    }

    const calendarIdSetting = db.prepare("SELECT value FROM settings WHERE key = 'google_calendar_id'").get() as { value: string } | undefined;
    const calendarId = calendarIdSetting?.value || 'primary';

    try {
      const response = await axios.get(
        `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
        {
          params: {
            timeMin: start,
            timeMax: end,
            singleEvents: true,
            orderBy: 'startTime',
          },
          headers: { Authorization: `Bearer ${googleAccessToken}` }
        }
      );
      res.json(response.data.items);
    } catch (error: any) {
      console.error("Error fetching Google events:", error.response?.data || error.message);
      res.status(500).json({ error: "Erreur lors de la récupération des événements" });
    }
  });

  app.post("/api/google/events", async (req, res) => {
    const { summary, start, end } = req.body;
    const googleAccessToken = await getGoogleAccessToken();
    
    if (!googleAccessToken) {
      return res.status(401).json({ error: "Google Calendar non connecté" });
    }

    const calendarIdSetting = db.prepare("SELECT value FROM settings WHERE key = 'google_calendar_id'").get() as { value: string } | undefined;
    const calendarId = calendarIdSetting?.value || 'primary';

    try {
      const response = await axios.post(
        `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
        {
          summary: summary || "Indisponibilité",
          start: { dateTime: start, timeZone: 'Europe/Paris' },
          end: { dateTime: end, timeZone: 'Europe/Paris' },
        },
        {
          headers: { Authorization: `Bearer ${googleAccessToken}` }
        }
      );
      res.json(response.data);
    } catch (error: any) {
      console.error("Error creating Google event:", error.response?.data || error.message);
      res.status(500).json({ error: "Erreur lors de la création de l'événement" });
    }
  });

  app.delete("/api/google/events/:id", async (req, res) => {
    const { id } = req.params;
    console.log(`Tentative de suppression de l'événement Google: ${id}`);
    
    const googleAccessToken = await getGoogleAccessToken();
    
    if (!googleAccessToken) {
      return res.status(401).json({ error: "Google Calendar non connecté" });
    }

    const calendarIdSetting = db.prepare("SELECT value FROM settings WHERE key = 'google_calendar_id'").get() as { value: string } | undefined;
    const calendarId = calendarIdSetting?.value || 'primary';

    try {
      // 1. Delete from Google Calendar
      try {
        await axios.delete(
          `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(id)}`,
          {
            headers: { Authorization: `Bearer ${googleAccessToken}` }
          }
        );
        console.log(`Événement ${id} supprimé de Google Calendar`);
      } catch (googleErr: any) {
        // If it's already gone from Google, we still want to clean up our DB
        if (googleErr.response?.status !== 404 && googleErr.response?.status !== 410) {
          throw googleErr;
        }
        console.log(`Événement ${id} déjà absent de Google Calendar (404/410)`);
      }

      // 2. Delete or cancel in local database
      const result = db.prepare("UPDATE bookings SET status = 'cancelled' WHERE google_event_id = ?").run(id);
      console.log(`Mise à jour de la base locale pour ${id}: ${result.changes} ligne(s) modifiée(s)`);
      
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting event:", error.response?.data || error.message);
      res.status(500).json({ error: "Erreur lors de la suppression de l'événement" });
    }
  });

  // Google OAuth URL Generation
  app.get("/api/auth/google/url", (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const appUrl = process.env.APP_URL?.replace(/\/$/, ""); // Remove trailing slash

    if (!clientId || !appUrl) {
      return res.status(500).json({ 
        error: "Configuration manquante. Veuillez configurer GOOGLE_CLIENT_ID et APP_URL dans les Secrets de AI Studio." 
      });
    }

    const redirectUri = `${appUrl}/auth/google/callback`;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly",
      access_type: "offline",
      prompt: "consent"
    });
    res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params}` });
  });

  // Google OAuth Callback
  app.get("/auth/google/callback", async (req, res) => {
    const { code } = req.query;
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const appUrl = process.env.APP_URL?.replace(/\/$/, ""); // Remove trailing slash

    if (code && clientId && clientSecret && appUrl) {
      try {
        console.log(`Tentative d'échange de code avec ClientID: ${clientId.substring(0, 5)}...${clientId.substring(clientId.length - 5)}`);
        
        const params = new URLSearchParams();
        params.append('code', code as string);
        params.append('client_id', clientId);
        params.append('client_secret', clientSecret);
        params.append('redirect_uri', `${appUrl}/auth/google/callback`);
        params.append('grant_type', 'authorization_code');

        const response = await axios.post('https://oauth2.googleapis.com/token', params.toString(), {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        const { access_token, refresh_token, expires_in } = response.data;
        const expiry_date = Date.now() + expires_in * 1000;

        db.prepare(`
          INSERT OR REPLACE INTO google_tokens (id, access_token, refresh_token, expiry_date)
          VALUES (1, ?, ?, ?)
        `).run(access_token, refresh_token, expiry_date);

      } catch (error: any) {
        console.error("Error exchanging Google code for tokens:", error.response?.data || error.message);
      }
    }

    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
              window.close();
            } else {
              window.location.href = '/admin';
            }
          </script>
          <p>Connexion Google réussie. Cette fenêtre va se fermer.</p>
        </body>
      </html>
    `);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    console.log("Initializing Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    // Explicitly serve index.html in dev mode if vite.middlewares doesn't catch it
    app.get("*", async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(__dirname, "index.html"), "utf-8");
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (e) {
        console.error("Vite transform error:", e);
        next(e);
      }
    });
    console.log("Vite middleware integrated successfully.");
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  console.log(`Attempting to start server on port ${PORT}...`);
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is successfully listening on http://0.0.0.0:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

console.log("Starting server initialization...");
startServer().catch(err => {
  console.error("Failed to start server:", err);
});
