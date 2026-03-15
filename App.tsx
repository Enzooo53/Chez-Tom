import React, { useState, useEffect, Component, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scissors, Calendar, Clock, MapPin, Phone, Instagram, Facebook, Menu, X, Check, ChevronRight, Settings, LogOut, Plus, Trash2, User, Info } from 'lucide-react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import frLocale from '@fullcalendar/core/locales/fr';

// --- Types ---
interface Service {
  id: string;
  name: string;
  price: number;
  duration: number;
}

interface Booking {
  id: number;
  customer_name: string;
  customer_email: string;
  service_type: string;
  start_time: string;
  end_time: string;
}

interface DayHours {
  open: string;
  close: string;
  closed: boolean;
  has_break?: boolean;
  break_start?: string;
  break_end?: string;
}

interface AppSettings {
  show_gallery: string;
  show_about: string;
  admin_password?: string;
  opening_hours?: string; // JSON string
  google_calendar_id?: string;
  notification_email?: string;
  webhook_url?: string;
}

// --- Components ---

const getLocalDateString = () => {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const Navbar = ({ isAdmin }: { isAdmin: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 px-6 py-4 transition-all duration-500 ${scrolled ? 'bg-paper/90 backdrop-blur-md shadow-sm' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className={`text-2xl font-serif font-bold tracking-[0.3em] transition-colors duration-500 ${scrolled ? 'text-dark' : 'text-paper'}`}>
          CHEZ TOM
        </div>
        
        <div className={`hidden md:flex items-center space-x-8 text-xs uppercase tracking-widest font-medium transition-colors duration-500 ${scrolled ? 'text-dark' : 'text-paper'}`}>
          <a href="#services" className="hover:text-gold transition-colors">Services</a>
          <a href="#booking" className="hover:text-gold transition-colors">Réservation</a>
          <a href="#contact" className="hover:text-gold transition-colors">Contact</a>
        </div>

        <button className={`md:hidden transition-colors ${scrolled ? 'text-dark' : 'text-paper'}`} onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-paper border-b border-dark/5 p-6 flex flex-col space-y-4 text-center md:hidden"
          >
            <a href="#services" onClick={() => setIsOpen(false)}>Services</a>
            <a href="#booking" onClick={() => setIsOpen(false)}>Réservation</a>
            <a href="#contact" onClick={() => setIsOpen(false)}>Contact</a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => (
  <section className="relative min-h-screen flex items-center justify-center pt-20 bg-dark overflow-hidden">
    <motion.div 
      initial={{ scale: 1.1, opacity: 0 }}
      animate={{ scale: 1, opacity: 0.6 }}
      transition={{ duration: 2, ease: "easeOut" }}
      className="absolute inset-0 z-0"
    >
      <img 
        src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=2000" 
        alt="Barber shop" 
        className="w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />
    </motion.div>
    <div className="absolute inset-0 z-[1] bg-black/20"></div>
    <div className="absolute inset-0 z-[2] bg-gradient-to-b from-dark/40 via-transparent to-paper"></div>
    
    <div className="relative z-10 text-center px-6 max-w-4xl">
      <motion.span 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xs uppercase tracking-[0.3em] font-semibold text-gold mb-6 block"
      >
        L'art de la coiffure masculine
      </motion.span>
      <motion.h1 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-5xl md:text-8xl font-serif mb-8 leading-tight luxury-text-shadow text-paper"
      >
        L'élégance <br /> <span className="italic">redéfinie</span>
      </motion.h1>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex flex-col sm:flex-row items-center justify-center gap-4"
      >
        <a href="#booking" className="btn-primary sm:mr-6">Prendre rendez-vous</a>
        <a href="#services" className="btn-outline !border-paper/30 !text-paper hover:!border-paper">Nos services</a>
      </motion.div>
    </div>
  </section>
);

const Services = ({ services }: { services: Service[] }) => (
  <section id="services" className="py-24 px-6 bg-white overflow-hidden">
    <div className="max-w-7xl mx-auto">
      <div className="grid md:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h2 className="text-4xl md:text-5xl font-serif mb-8">Nos Services</h2>
          <p className="text-dark/60 mb-12 max-w-md leading-relaxed">
            Chaque coupe est une œuvre d'art. Nous prenons le temps nécessaire pour vous offrir un résultat impeccable, adapté à votre style et à la forme de votre visage.
          </p>
          <div className="space-y-8">
            {services.map((service, index) => (
              <motion.div 
                key={service.id} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 + 0.3 }}
                className="flex justify-between items-end border-b border-dark/10 pb-4 group"
              >
                <div>
                  <h3 className="text-xl font-serif group-hover:text-gold transition-colors">{service.name}</h3>
                  <span className="text-[10px] font-sans font-light text-dark/40 uppercase tracking-[0.2em]">{service.duration} minutes</span>
                </div>
                <span className="text-xl font-sans font-medium text-gold">{service.price}€</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl"
        >
          <img 
            src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=1000" 
            alt="Service detail"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000"
            referrerPolicy="no-referrer"
          />
        </motion.div>
      </div>
    </div>
  </section>
);

const BookingSection = ({ services, openingHours }: { services: Service[], openingHours: Record<string, DayHours> }) => {
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(getLocalDateString());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [step, setStep] = useState(1);
  const [isBooking, setIsBooking] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [busySlots, setBusySlots] = useState<{ start: string, end: string }[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  useEffect(() => {
    const fetchBusySlots = async () => {
      setIsLoadingSlots(true);
      try {
        const start = `${selectedDate}T00:00:00`;
        const end = `${selectedDate}T23:59:59`;
        const res = await fetch(`/api/google/events?start=${start}Z&end=${end}Z`);
        if (res.ok) {
          const events = await res.json();
          const slots = events.map((e: any) => ({
            start: e.start.dateTime || e.start.date,
            end: e.end.dateTime || e.end.date
          }));
          setBusySlots(slots);
        } else {
          setBusySlots([]);
        }
      } catch (err) {
        console.error("Error fetching busy slots:", err);
        setBusySlots([]);
      } finally {
        setIsLoadingSlots(false);
      }
    };
    fetchBusySlots();
  }, [selectedDate]);

  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  
  // Robust day of week calculation for YYYY-MM-DD strings
  const getDayOfWeek = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    return dayNames[new Date(year, month - 1, day).getDay()];
  };
  
  const dayOfWeek = getDayOfWeek(selectedDate);
  const currentDayHours = openingHours[dayOfWeek];

  const generateTimeSlots = (open: string, close: string, breakStart?: string, breakEnd?: string) => {
    const slots = [];
    let current = new Date(`2000-01-01T${open}:00`);
    const end = new Date(`2000-01-01T${close}:00`);
    
    const bStart = breakStart ? new Date(`2000-01-01T${breakStart}:00`) : null;
    const bEnd = breakEnd ? new Date(`2000-01-01T${breakEnd}:00`) : null;

    while (current < end) {
      const isDuringBreak = bStart && bEnd && current >= bStart && current < bEnd;
      
      if (!isDuringBreak) {
        slots.push(current.toTimeString().slice(0, 5));
      }
      current = new Date(current.getTime() + 30 * 60000);
    }
    return slots;
  };

  const timeSlots = currentDayHours && !currentDayHours.closed 
    ? generateTimeSlots(
        currentDayHours.open || '09:00', 
        currentDayHours.close || '19:00', 
        currentDayHours.has_break ? (currentDayHours.break_start || '12:00') : undefined,
        currentDayHours.has_break ? (currentDayHours.break_end || '14:00') : undefined
      ).filter(slot => {
        const slotStart = new Date(`${selectedDate}T${slot}:00`).getTime();
        if (selectedDate === new Date().toISOString().split('T')[0]) {
          if (slotStart < new Date().getTime()) return false;
        }
        return !busySlots.some(busy => {
          const busyStart = new Date(busy.start).getTime();
          const busyEnd = new Date(busy.end).getTime();
          return slotStart >= busyStart && slotStart < busyEnd;
        });
      })
    : [];

  const handleBooking = async () => {
    if (!selectedService || !selectedTime || !name || !email) return;

    setIsBooking(true);
    const start = `${selectedDate}T${selectedTime}:00`;
    
    // Calculate end time manually to keep the same local format
    const startDate = new Date(start);
    const endDate = new Date(startDate.getTime() + selectedService.duration * 60000);
    
    // Format as YYYY-MM-DDTHH:mm:ss
    const pad = (n: number) => n.toString().padStart(2, '0');
    const end = `${endDate.getFullYear()}-${pad(endDate.getMonth() + 1)}-${pad(endDate.getDate())}T${pad(endDate.getHours())}:${pad(endDate.getMinutes())}:00`;

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name,
          customer_email: email,
          service_type: selectedService.name,
          start_time: start,
          end_time: end
        })
      });

      const data = await res.json();
      if (res.ok) {
        if (data.googleCalendarError) {
          alert("⚠️ Réservation réussie sur le site, mais erreur Google Calendar : " + data.googleCalendarError);
        }
        setMessage({ type: 'success', text: 'Votre rendez-vous a été confirmé !' });
        setStep(4);
      } else {
        setMessage({ type: 'error', text: data.error || 'Une erreur est survenue.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Erreur de connexion au serveur.' });
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <section id="booking" className="py-24 px-6 bg-paper overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-3xl mx-auto"
      >
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-serif mb-4">Réserver un créneau</h2>
          <div className="w-12 h-px bg-gold mx-auto"></div>
        </div>

        <div className="glass-card rounded-3xl p-8 md:p-12">
          {/* Progress Bar */}
          <div className="flex justify-between mb-12 relative">
            <div className="absolute top-1/2 left-0 right-0 h-px bg-dark/5 -z-10"></div>
            {[1, 2, 3].map((s) => (
              <div 
                key={s} 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                  step >= s ? 'bg-dark text-paper' : 'bg-paper border border-dark/10 text-dark/30'
                }`}
              >
                {step > s ? <Check size={14} /> : s}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h3 className="text-xl font-serif mb-6">Choisissez votre service</h3>
                <div className="grid gap-4">
                  {services.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSelectedService(s)}
                      className={`flex justify-between items-center p-6 rounded-2xl border transition-all ${
                        selectedService?.id === s.id ? 'border-dark bg-dark/5' : 'border-dark/10 hover:border-dark/30'
                      }`}
                    >
                      <div className="text-left">
                        <div className="font-medium">{s.name}</div>
                        <div className="text-xs text-dark/40 uppercase tracking-widest">{s.duration} min</div>
                      </div>
                      <div className="text-xl font-serif">{s.price}€</div>
                    </button>
                  ))}
                </div>
                <button 
                  disabled={!selectedService}
                  onClick={() => setStep(2)}
                  className="w-full btn-primary mt-8 disabled:opacity-50"
                >
                  Continuer
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-serif">Date & Heure</h3>
                  <input 
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={getLocalDateString()}
                    className="bg-transparent border-b border-dark/20 focus:border-dark outline-none py-1 text-sm"
                  />
                </div>
                
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {timeSlots.map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`py-3 rounded-xl text-sm transition-all ${
                        selectedTime === time ? 'bg-dark text-paper' : 'bg-white border border-dark/5 hover:border-dark/20'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>

                <div className="flex gap-4 mt-8">
                  <button onClick={() => setStep(1)} className="flex-1 btn-outline">Retour</button>
                  <button 
                    disabled={!selectedTime}
                    onClick={() => setStep(3)}
                    className="flex-[2] btn-primary disabled:opacity-50"
                  >
                    Continuer
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <h3 className="text-xl font-serif mb-6">Vos informations</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-dark/50">Nom complet</label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jean Dupont"
                      className="w-full bg-white border border-dark/10 rounded-xl px-4 py-3 outline-none focus:border-dark transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-dark/50">Email</label>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jean@example.com"
                      className="w-full bg-white border border-dark/10 rounded-xl px-4 py-3 outline-none focus:border-dark transition-colors"
                    />
                  </div>
                </div>

                <div className="bg-dark/5 p-6 rounded-2xl space-y-2 mt-8">
                  <div className="flex justify-between text-sm">
                    <span className="text-dark/50">Service</span>
                    <span className="font-medium">{selectedService?.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark/50">Date</span>
                    <span className="font-medium">{new Date(selectedDate).toLocaleDateString('fr-FR')} à {selectedTime}</span>
                  </div>
                  <div className="flex justify-between text-lg font-serif pt-2 border-t border-dark/5">
                    <span>Total</span>
                    <span>{selectedService?.price}€</span>
                  </div>
                </div>

                <div className="flex gap-4 mt-8">
                  <button onClick={() => setStep(2)} className="flex-1 btn-outline">Retour</button>
                  <button 
                    disabled={!name || !email || isBooking}
                    onClick={handleBooking}
                    className="flex-[2] btn-primary disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isBooking ? 'Confirmation...' : 'Confirmer la réservation'}
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-8">
                  <Check size={40} />
                </div>
                <h3 className="text-3xl font-serif mb-4">Merci !</h3>
                <p className="text-dark/60 mb-12">
                  {message?.text} Un email de confirmation vous a été envoyé.
                </p>
                <button 
                  onClick={() => {
                    setStep(1);
                    setSelectedService(null);
                    setSelectedTime(null);
                    setName('');
                    setEmail('');
                  }} 
                  className="btn-outline"
                >
                  Nouvelle réservation
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
};

const AdminDashboard = ({ 
  onLogout, 
  settings, 
  updateSetting 
}: { 
  onLogout: () => void, 
  settings: AppSettings | null, 
  updateSetting: (key: string, value: any) => Promise<void> 
}) => {
  const [loading, setLoading] = useState(true);
  const [googleEvents, setGoogleEvents] = useState<any[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [calendars, setCalendars] = useState<any[]>([]);
  const [showUnavailabilityModal, setShowUnavailabilityModal] = useState(false);
  const [newUnavailability, setNewUnavailability] = useState({
    summary: 'Indisponibilité',
    date: getLocalDateString(),
    startTime: '09:00',
    endTime: '10:00'
  });

  useEffect(() => {
    fetchGoogleEvents();
    fetchCalendars();

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        fetchCalendars();
        fetchGoogleEvents();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    fetchGoogleEvents();
  }, [settings?.google_calendar_id]);

  const fetchCalendars = async () => {
    try {
      const res = await fetch('/api/google/calendars');
      if (res.ok) {
        const data = await res.json();
        setCalendars(data);
      }
    } catch (err) {
      console.error("Error fetching calendars:", err);
    }
  };

  const fetchGoogleEvents = async () => {
    try {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const end = new Date(now.getFullYear(), now.getMonth() + 2, 0).toISOString();
      const res = await fetch(`/api/google/events?start=${start}&end=${end}`);
      if (res.ok) {
        const events = await res.json();
        setGoogleEvents(events.map((e: any) => {
          const fullTitle = (e.summary || '').replace(/^Coiffure:\s*/i, '');
          const nameOnly = fullTitle.split(' (')[0];
          const serviceType = fullTitle.includes('(') ? fullTitle.split('(')[1].replace(')', '') : '';
          
          return {
            id: e.id,
            title: nameOnly,
            start: e.start.dateTime || e.start.date,
            end: e.end.dateTime || e.end.date,
            backgroundColor: e.summary.includes('Indisponibilité') ? '#ef4444' : '#B08D4A',
            borderColor: 'transparent',
            textColor: '#FFFFFF',
            extendedProps: {
              fullTitle: fullTitle,
              serviceType: serviceType,
              description: e.description,
              isUnavailability: e.summary.includes('Indisponibilité')
            }
          };
        }));
      }
    } catch (err) {
      console.error("Error fetching Google events:", err);
    } finally {
      setLoading(false);
    }
  };

  const connectGoogle = async () => {
    try {
      const res = await fetch('/api/auth/google/url');
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Erreur de configuration Google");
        return;
      }
      window.open(data.url, 'google_auth', 'width=600,height=700');
    } catch (err) {
      alert("Impossible de contacter le serveur.");
    }
  };

  const deleteEvent = async (eventId: string) => {
    if (!eventId) {
      alert("ID de l'événement manquant.");
      return;
    }
    try {
      const res = await fetch(`/api/google/events/${encodeURIComponent(eventId)}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setShowEventModal(false);
        fetchGoogleEvents();
      } else {
        const data = await res.json();
        alert(data.error || "Erreur lors de la suppression de l'événement");
      }
    } catch (err) {
      console.error("Error deleting event:", err);
      alert("Impossible de contacter le serveur.");
    }
  };

  const addUnavailability = async () => {
    try {
      const start = `${newUnavailability.date}T${newUnavailability.startTime}:00`;
      const end = `${newUnavailability.date}T${newUnavailability.endTime}:00`;
      
      const res = await fetch('/api/google/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          summary: newUnavailability.summary,
          start,
          end
        })
      });

      if (res.ok) {
        setShowUnavailabilityModal(false);
        fetchGoogleEvents();
      } else {
        alert("Erreur lors de l'ajout de l'indisponibilité");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateOpeningHours = async (day: string, field: string, value: any) => {
    let currentHours = {};
    try {
      currentHours = settings?.opening_hours ? JSON.parse(settings.opening_hours) : {};
    } catch (e) {
      console.error("Error parsing current hours", e);
    }
    const newHours = { ...currentHours };
    newHours[day] = { ...newHours[day], [field]: value };
    await updateSetting('opening_hours', JSON.stringify(newHours));
  };

  let openingHours = {};
  try {
    openingHours = settings?.opening_hours ? JSON.parse(settings.opening_hours) : {};
  } catch (e) {
    console.error("Error parsing opening hours", e);
  }
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const dayLabels: Record<string, string> = {
    monday: 'Lundi', tuesday: 'Mardi', wednesday: 'Mercredi',
    thursday: 'Jeudi', friday: 'Vendredi', saturday: 'Samedi', sunday: 'Dimanche'
  };

  if (loading) return <div className="pt-32 text-center font-serif text-2xl">Chargement...</div>;

  return (
    <div className="pt-32 pb-24 px-6 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
        <div>
          <h1 className="text-5xl font-serif mb-2">Espace Gérant</h1>
          <p className="text-dark/40 uppercase tracking-widest text-xs">Gestion du salon & calendrier</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowUnavailabilityModal(true)}
            className="btn-primary py-2 px-4 flex items-center gap-2"
          >
            <Plus size={18} /> Ajouter une indisponibilité
          </button>
          <button onClick={onLogout} className="btn-outline py-2 px-4">Déconnexion</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Sidebar Settings */}
        <div className="lg:col-span-4 space-y-8">
          <div className="glass-card rounded-3xl p-8">
            <h3 className="text-xl font-serif mb-6 flex items-center gap-2">
              <Settings size={20} /> Configuration
            </h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-sm">Afficher "À propos"</span>
                <button 
                  onClick={() => updateSetting('show_about', settings?.show_about === 'true' ? 'false' : 'true')}
                  className={`w-12 h-6 rounded-full transition-colors relative ${settings?.show_about === 'true' ? 'bg-emerald-500' : 'bg-dark/10'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings?.show_about === 'true' ? 'left-7' : 'left-1'}`}></div>
                </button>
              </div>
              <div className="pt-6 border-t border-dark/5 space-y-3">
                <label className="text-xs font-bold uppercase tracking-widest text-dark/40">Email de notification</label>
                <input 
                  type="email"
                  placeholder="votre@email.com"
                  value={settings?.notification_email || ''}
                  onChange={(e) => updateSetting('notification_email', e.target.value)}
                  className="w-full bg-white border border-dark/10 py-2 px-3 rounded-xl text-sm outline-none focus:border-gold"
                />
                <p className="text-[10px] text-dark/40 italic">
                  Vous recevrez une alerte à chaque nouvelle réservation.
                </p>
              </div>

              <div className="pt-6 border-t border-dark/5 space-y-3">
                <label className="text-xs font-bold uppercase tracking-widest text-dark/40">Webhook n8n (Optionnel)</label>
                <input 
                  type="url"
                  placeholder="https://votre-n8n.com/webhook/..."
                  value={settings?.webhook_url || ''}
                  onChange={(e) => updateSetting('webhook_url', e.target.value)}
                  className="w-full bg-white border border-dark/10 py-2 px-3 rounded-xl text-sm outline-none focus:border-gold"
                />
                <p className="text-[10px] text-dark/40 italic">
                  Envoie les données de réservation directement à n8n.
                </p>
              </div>

              <div className="pt-6 border-t border-dark/5">
                <button 
                  onClick={connectGoogle}
                  className="w-full flex items-center justify-center gap-2 bg-white border border-dark/10 py-3 rounded-xl hover:bg-dark/5 transition-colors text-sm font-medium"
                >
                  <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
                  {calendars.length > 0 ? "Google Calendar Connecté" : "Lier Google Calendar"}
                </button>
              </div>

              {calendars.length > 0 && (
                <div className="pt-6 border-t border-dark/5 space-y-3">
                  <label className="text-xs font-bold uppercase tracking-widest text-dark/40">Agenda à utiliser</label>
                  <select 
                    value={settings?.google_calendar_id || 'primary'}
                    onChange={(e) => updateSetting('google_calendar_id', e.target.value)}
                    className="w-full bg-white border border-dark/10 py-2 px-3 rounded-xl text-sm outline-none focus:border-gold"
                  >
                    <option value="primary">Agenda Principal</option>
                    {calendars.map(cal => (
                      <option key={cal.id} value={cal.id}>{cal.summary}</option>
                    ))}
                  </select>
                  <p className="text-[10px] text-dark/40 italic">
                    Les réservations seront ajoutées à cet agenda.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-8">
            <h3 className="text-xl font-serif mb-6 flex items-center gap-2">
              <Clock size={20} /> Horaires d'ouverture
            </h3>
            <div className="space-y-4">
              {days.map(day => (
                <div key={day} className="space-y-2 pb-4 border-b border-dark/5 last:border-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest">{dayLabels[day]}</span>
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] uppercase tracking-widest font-bold ${openingHours[day]?.closed ? 'text-red-500' : 'text-emerald-500'}`}>
                        {openingHours[day]?.closed ? 'Fermé' : 'Ouvert'}
                      </span>
                      <button 
                        onClick={() => updateOpeningHours(day, 'closed', !openingHours[day]?.closed)}
                        className={`w-10 h-5 rounded-full transition-all relative hover:shadow-sm ${!openingHours[day]?.closed ? 'bg-emerald-500' : 'bg-dark/10'}`}
                      >
                        <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${!openingHours[day]?.closed ? 'left-6' : 'left-1'}`}></div>
                      </button>
                    </div>
                  </div>
                  {!openingHours[day]?.closed && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <input 
                          type="time" 
                          value={openingHours[day]?.open || '09:00'} 
                          onChange={(e) => updateOpeningHours(day, 'open', e.target.value)}
                          className="bg-white border border-dark/5 rounded-lg px-2 py-1 text-xs outline-none focus:border-gold w-full"
                        />
                        <span className="text-dark/20">-</span>
                        <input 
                          type="time" 
                          value={openingHours[day]?.close || '19:00'} 
                          onChange={(e) => updateOpeningHours(day, 'close', e.target.value)}
                          className="bg-white border border-dark/5 rounded-lg px-2 py-1 text-xs outline-none focus:border-gold w-full"
                        />
                      </div>
                      
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-dark/40 uppercase tracking-widest">Pause déjeuner</span>
                        <button 
                          onClick={() => updateOpeningHours(day, 'has_break', !openingHours[day]?.has_break)}
                          className={`w-8 h-4 rounded-full transition-all relative ${openingHours[day]?.has_break ? 'bg-gold' : 'bg-dark/10'}`}
                        >
                          <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${openingHours[day]?.has_break ? 'left-4.5' : 'left-0.5'}`}></div>
                        </button>
                      </div>

                      {openingHours[day]?.has_break && (
                        <div className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-300">
                          <input 
                            type="time" 
                            value={openingHours[day]?.break_start || '12:00'} 
                            onChange={(e) => updateOpeningHours(day, 'break_start', e.target.value)}
                            className="bg-white border border-dark/5 rounded-lg px-2 py-1 text-[10px] outline-none focus:border-gold w-full"
                          />
                          <span className="text-dark/20 text-[10px]">à</span>
                          <input 
                            type="time" 
                            value={openingHours[day]?.break_end || '14:00'} 
                            onChange={(e) => updateOpeningHours(day, 'break_end', e.target.value)}
                            className="bg-white border border-dark/5 rounded-lg px-2 py-1 text-[10px] outline-none focus:border-gold w-full"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-serif flex items-center gap-2">
                <Calendar size={20} /> Aujourd'hui
              </h3>
              <button 
                onClick={fetchGoogleEvents}
                className="p-2 hover:bg-dark/5 rounded-full transition-colors text-dark/40 hover:text-gold"
                title="Rafraîchir"
              >
                <Clock size={16} />
              </button>
            </div>
            <div className="space-y-4">
              {googleEvents.filter(e => {
                const eventDate = new Date(e.start);
                const today = new Date();
                return eventDate.getDate() === today.getDate() && 
                       eventDate.getMonth() === today.getMonth() && 
                       eventDate.getFullYear() === today.getFullYear() &&
                       !e.extendedProps?.isUnavailability;
              }).length === 0 ? (
                <div className="text-center py-4 text-dark/30 italic text-sm">Aucun rendez-vous aujourd'hui</div>
              ) : (
                googleEvents
                  .filter(e => {
                    const eventDate = new Date(e.start);
                    const today = new Date();
                    return eventDate.getDate() === today.getDate() && 
                           eventDate.getMonth() === today.getMonth() && 
                           eventDate.getFullYear() === today.getFullYear() &&
                           !e.extendedProps?.isUnavailability;
                  })
                  .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
                  .map((e) => (
                    <div 
                      key={e.id} 
                      className="p-4 rounded-xl bg-white border border-dark/5 text-sm hover:shadow-md transition-all cursor-pointer group"
                      onClick={() => {
                        // Find the event in the calendar and trigger click or just show modal
                        const calendarApi = (document.querySelector('.admin-calendar .fc') as any)?._fullCalendarApi;
                        if (calendarApi) {
                          const event = calendarApi.getEventById(e.id);
                          if (event) {
                            setSelectedEvent(event);
                            setShowEventModal(true);
                          }
                        } else {
                          // Fallback if API not easily accessible
                          setSelectedEvent({
                            id: e.id,
                            title: e.title,
                            start: e.start,
                            end: e.end,
                            extendedProps: e.extendedProps
                          });
                          setShowEventModal(true);
                        }
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-bold text-dark group-hover:text-gold transition-colors">{e.title}</div>
                          <div className="text-[10px] text-dark/40 uppercase tracking-widest mt-0.5">{e.extendedProps?.serviceType}</div>
                        </div>
                        <div className="text-gold font-black text-base">
                          {new Date(e.start).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>

        {/* Main Calendar View */}
        <div className="lg:col-span-8">
          <div className="glass-card rounded-3xl p-8 admin-calendar">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="timeGridWeek"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
              }}
              locale={frLocale}
              events={googleEvents}
              height="650px"
              slotMinTime="08:00:00"
              slotMaxTime="20:00:00"
              allDaySlot={false}
              expandRows={true}
              slotDuration="00:30:00"
              slotLabelInterval="01:00"
              nowIndicator={true}
              eventClick={(info) => {
                setSelectedEvent(info.event);
                setShowEventModal(true);
              }}
            />
          </div>
        </div>
      </div>

      {/* Event Details Modal */}
      <AnimatePresence>
        {showEventModal && selectedEvent && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowEventModal(false)}
              className="absolute inset-0 bg-dark/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-paper rounded-3xl p-8 shadow-2xl"
            >
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-2xl font-serif">Détails du rendez-vous</h3>
                <button onClick={() => setShowEventModal(false)} className="p-2 hover:bg-dark/5 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-dark/40 font-bold">Client</label>
                    <p className="text-lg font-medium">{selectedEvent.title}</p>
                  </div>
                </div>

                {!selectedEvent.extendedProps.isUnavailability && selectedEvent.extendedProps.serviceType && (
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center shrink-0">
                      <Scissors className="w-5 h-5 text-gold" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-widest text-dark/40 font-bold">Prestation</label>
                      <p className="text-lg font-medium">{selectedEvent.extendedProps.serviceType}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5 text-gold" />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-widest text-dark/40 font-bold">Horaire</label>
                    <p className="text-lg font-medium">
                      {new Date(selectedEvent.start).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - {new Date(selectedEvent.end).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="text-sm text-dark/60">
                      {new Date(selectedEvent.start).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </p>
                  </div>
                </div>

                {selectedEvent.extendedProps.description && (
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center shrink-0">
                      <Info className="w-5 h-5 text-gold" />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-widest text-dark/40 font-bold">Notes</label>
                      <p className="text-sm text-dark/70 leading-relaxed">{selectedEvent.extendedProps.description}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-dark/5">
                <button 
                  onClick={() => {
                    if (confirm("Voulez-vous vraiment supprimer ce rendez-vous ?")) {
                      deleteEvent(selectedEvent.id);
                    }
                  }}
                  className="w-full py-3 text-red-500 font-bold text-xs uppercase tracking-widest hover:bg-red-50 rounded-xl transition-colors"
                >
                  Supprimer le rendez-vous
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Unavailability Modal */}
      <AnimatePresence>
        {showUnavailabilityModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUnavailabilityModal(false)}
              className="absolute inset-0 bg-dark/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-paper rounded-3xl p-8 shadow-2xl"
            >
              <h3 className="text-2xl font-serif mb-6">Bloquer un créneau</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs uppercase tracking-widest text-dark/50 mb-1 block">Motif</label>
                  <input 
                    type="text" 
                    value={newUnavailability.summary}
                    onChange={(e) => setNewUnavailability({...newUnavailability, summary: e.target.value})}
                    className="w-full bg-white border border-dark/10 rounded-xl px-4 py-2 outline-none focus:border-dark"
                  />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-widest text-dark/50 mb-1 block">Date</label>
                  <input 
                    type="date" 
                    value={newUnavailability.date}
                    onChange={(e) => setNewUnavailability({...newUnavailability, date: e.target.value})}
                    className="w-full bg-white border border-dark/10 rounded-xl px-4 py-2 outline-none focus:border-dark"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs uppercase tracking-widest text-dark/50 mb-1 block">Début</label>
                    <input 
                      type="time" 
                      value={newUnavailability.startTime}
                      onChange={(e) => setNewUnavailability({...newUnavailability, startTime: e.target.value})}
                      className="w-full bg-white border border-dark/10 rounded-xl px-4 py-2 outline-none focus:border-dark"
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-widest text-dark/50 mb-1 block">Fin</label>
                    <input 
                      type="time" 
                      value={newUnavailability.endTime}
                      onChange={(e) => setNewUnavailability({...newUnavailability, endTime: e.target.value})}
                      className="w-full bg-white border border-dark/10 rounded-xl px-4 py-2 outline-none focus:border-dark"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-4 mt-8">
                <button onClick={() => setShowUnavailabilityModal(false)} className="flex-1 btn-outline">Annuler</button>
                <button onClick={addUnavailability} className="flex-1 btn-primary">Enregistrer</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Footer = ({ openingHours, onAdminClick, isAdmin }: { openingHours: Record<string, DayHours>, onAdminClick: () => void, isAdmin: boolean }) => {
  const formatDay = (day: string) => {
    const names: Record<string, string> = {
      monday: 'Lundi', tuesday: 'Mardi', wednesday: 'Mercredi',
      thursday: 'Jeudi', friday: 'Vendredi', saturday: 'Samedi', sunday: 'Dimanche'
    };
    return names[day];
  };

  return (
    <footer id="contact" className="bg-dark text-paper py-24 px-6">
      <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-16">
        <div>
          <h2 className="text-3xl font-serif mb-8">Chez Tom</h2>
          <p className="text-paper/40 leading-relaxed mb-8">
            Votre barbier de confiance au cœur de la ville. Tradition et modernité se rencontrent pour sublimer votre style.
          </p>
          <div className="flex space-x-4 mt-auto pt-2">
            <a href="#" className="w-10 h-10 rounded-full border border-paper/10 flex items-center justify-center hover:border-gold hover:text-gold transition-all">
              <Instagram size={18} />
            </a>
            <a href="#" className="w-10 h-10 rounded-full border border-paper/10 flex items-center justify-center hover:border-gold hover:text-gold transition-all">
              <Facebook size={18} />
            </a>
          </div>
        </div>
        
        <div>
          <h3 className="text-xs uppercase tracking-[0.3em] font-bold text-gold mb-8">Horaires</h3>
          <ul className="space-y-4 text-sm">
            {Object.entries(openingHours).map(([day, hours]) => (
              <li key={day} className="flex justify-between border-b border-paper/5 pb-2">
                <span className="text-paper/40">{formatDay(day)}</span>
                {hours.closed ? (
                  <span className="text-gold">Fermé</span>
                ) : (
                  <span>{hours.open} - {hours.close}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-[0.3em] font-bold text-gold mb-8">Contact</h3>
          <ul className="space-y-6">
            <li className="flex items-start gap-4">
              <MapPin size={20} className="text-gold shrink-0" />
              <span className="text-sm">123 Rue de l'Élégance,<br />75001 Paris</span>
            </li>
            <li className="flex items-center gap-4">
              <Phone size={20} className="text-gold shrink-0" />
              <span className="text-sm">01 23 45 67 89</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-24 pt-8 border-t border-paper/5 text-center text-[10px] uppercase tracking-widest text-paper/20">
        <button 
          onClick={onAdminClick}
          className="hover:text-gold transition-colors cursor-default"
        >
          &copy; {new Date().getFullYear()} Chez Tom. Tous droits réservés.
        </button>
      </div>
    </footer>
  );
};

// --- Error Boundary ---
interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: any;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("React Error Boundary caught an error:", error, errorInfo);
  }

  render() {
    if ((this as any).state.hasError) {
      return (
        <div className="min-h-screen bg-paper flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-4xl font-serif mb-4">Oups ! Quelque chose s'est mal passé.</h1>
          <p className="text-dark/60 mb-8 max-w-md">
            Une erreur inattendue est survenue. Veuillez rafraîchir la page ou réessayer plus tard.
          </p>
          <button 
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Rafraîchir la page
          </button>
          {process.env.NODE_ENV !== 'production' && (
            <pre className="mt-8 p-4 bg-red-50 text-red-800 rounded-lg text-left text-xs overflow-auto max-w-full">
              {(this as any).state.error?.toString()}
            </pre>
          )}
        </div>
      );
    }

    return (this as any).props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

function AppContent() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [password, setPassword] = useState('');
  const [services, setServices] = useState<Service[]>([
    { id: "coupe", name: "Coupe", price: 20, duration: 30 },
    { id: "coupe-barbe", name: "Coupe + Barbe", price: 25, duration: 45 },
  ]);
  const [settings, setSettings] = useState<AppSettings>({
    show_gallery: 'true',
    show_about: 'true',
    opening_hours: JSON.stringify({
      monday: { open: '09:00', close: '19:00', closed: false },
      tuesday: { open: '09:00', close: '19:00', closed: false },
      wednesday: { open: '09:00', close: '19:00', closed: false },
      thursday: { open: '09:00', close: '19:00', closed: false },
      friday: { open: '09:00', close: '19:00', closed: false },
      saturday: { open: '09:00', close: '18:00', closed: false },
      sunday: { open: '09:00', close: '12:00', closed: true }
    })
  });

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setSettings(prev => ({ ...prev, ...data }));
      }
    } catch (err) {
      console.error("Error fetching settings:", err);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const updateSetting = async (key: string, value: any) => {
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value })
    });
    fetchSettings();
  };

  const handleAdminLogin = () => {
    if (password === 'admin123') { // Simple check for demo
      setIsAdmin(true);
      setShowAdminLogin(false);
      setPassword('');
    } else {
      alert('Mot de passe incorrect');
    }
  };

  let mainOpeningHours = {};
  try {
    mainOpeningHours = settings?.opening_hours ? JSON.parse(settings.opening_hours) : {};
  } catch (e) {
    console.error("Error parsing main opening hours", e);
  }

  return (
    <div className="min-h-screen selection:bg-gold selection:text-dark">
      <Navbar isAdmin={isAdmin} />

      {isAdmin ? (
        <AdminDashboard 
          onLogout={() => setIsAdmin(false)} 
          settings={settings} 
          updateSetting={updateSetting} 
        />
      ) : (
        <>
          <Hero />
          <Services services={services} />
          
          <BookingSection services={services} openingHours={mainOpeningHours} />
          
          {settings?.show_about === 'true' && (
            <section className="py-32 px-6 bg-white overflow-hidden">
              <motion.div 
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="max-w-4xl mx-auto text-center"
              >
                <h2 className="text-4xl font-serif mb-2">L'histoire de Chez Tom</h2>
                <div className="w-12 h-[1px] bg-gold mx-auto mb-12"></div>
                <p className="text-lg text-dark/60 leading-relaxed italic px-8">
                  "Passionné par l'art du barbier depuis plus de 10 ans, j'ai créé ce salon pour offrir aux hommes un espace où le temps s'arrête. Ici, on ne vient pas seulement pour une coupe, mais pour un moment de détente et de soin."
                </p>
                <div className="mt-12 font-serif text-xl tracking-widest">— Tom, Fondateur</div>
              </motion.div>
            </section>
          )}
          
          <Footer 
            openingHours={mainOpeningHours} 
            isAdmin={isAdmin}
            onAdminClick={() => isAdmin ? setIsAdmin(false) : setShowAdminLogin(true)}
          />
        </>
      )}

      {/* Admin Login Modal */}
      <AnimatePresence>
        {showAdminLogin && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-dark/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-paper p-8 rounded-3xl max-w-sm w-full shadow-2xl"
            >
              <h3 className="text-2xl font-serif mb-6 text-center">Accès Gérant</h3>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe"
                className="w-full bg-white border border-dark/10 rounded-xl px-4 py-3 mb-6 outline-none focus:border-gold transition-colors"
                onKeyDown={(e) => e.key === 'Enter' && handleAdminLogin()}
              />
              <div className="flex gap-4">
                <button onClick={() => setShowAdminLogin(false)} className="flex-1 btn-outline py-2">Annuler</button>
                <button onClick={handleAdminLogin} className="flex-1 btn-primary py-2">Entrer</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
