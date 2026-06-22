import { useState, useEffect, FormEvent } from 'react';
import { 
  Heart, Calendar, Lock, BookOpen, Layers, Phone, MapPin, Clock, 
  ArrowRight, ChevronRight, Download, Filter, Check, CheckCircle, 
  AlertCircle, User, Trash2, QrCode, Stethoscope, Shield, Sparkles, 
  Smile, HeartPulse, Award, GraduationCap, Building, Clipboard, 
  BarChart, ArrowUpRight, Send, Search, CheckCircle2, ChevronLeft,
  Activity, Mail
} from 'lucide-react';

import Header from './components/Header';
import Footer from './footer';
import HeartbeatLine from './components/HeartbeatLine';
import SchemaMarkup from './components/SchemaMarkup';
import NotificationConsole from './components/NotificationConsole';
import InteractiveMap from './components/InteractiveMap';

import { MedicalService, Doctor, Appointment, BlogPost, ContactSubmission } from './types';
import { CLINIC_SERVICES, CLINIC_DOCTORS, CLINIC_BLOGS } from './data';

export default function App() {
  const [activeView, setActiveView] = useState<string>('home');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [selectedBlogPostId, setSelectedBlogPostId] = useState<string | null>(null);

  // Booking Form State
  const [bookingService, setBookingService] = useState<string>('');
  const [bookingDoctor, setBookingDoctor] = useState<string>('');
  const [bookingDate, setBookingDate] = useState<string>('');
  const [bookingSlot, setBookingSlot] = useState<string>('');
  const [bookingPatientName, setBookingPatientName] = useState<string>('');
  const [bookingPatientAge, setBookingPatientAge] = useState<string>('');
  const [bookingPatientEmail, setBookingPatientEmail] = useState<string>('');
  const [bookingPatientPhone, setBookingPatientPhone] = useState<string>('');
  const [bookingReason, setBookingReason] = useState<string>('');

  // Booking helper state
  const [bookingStep, setBookingStep] = useState<number>(1);
  const [availableSlots, setAvailableSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState<boolean>(false);
  const [bookingResult, setBookingResult] = useState<Appointment | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Portal auth state
  const [portalEmail, setPortalEmail] = useState<string>('');
  const [portalToken, setPortalToken] = useState<string>('');
  const [portalLoggedInEmail, setPortalLoggedInEmail] = useState<string | null>(null);
  const [portalAppointments, setPortalAppointments] = useState<Appointment[]>([]);
  const [portalMessage, setPortalMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isPortalLoading, setIsPortalLoading] = useState<boolean>(false);

  // Admin View State
  const [adminAppointments, setAdminAppointments] = useState<Appointment[]>([]);
  const [adminContacts, setAdminContacts] = useState<ContactSubmission[]>([]);
  const [adminFilterDoctor, setAdminFilterDoctor] = useState<string>('all');
  const [adminFilterDate, setAdminFilterDate] = useState<string>('');
  const [adminFilterStatus, setAdminFilterStatus] = useState<string>('all');
  const [adminSearchQuery, setAdminSearchQuery] = useState<string>('');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [adminError, setAdminError] = useState<string | null>(null);

  // Contact US Form State
  const [contactName, setContactName] = useState<string>('');
  const [contactEmail, setContactEmail] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [contactMessage, setContactMessage] = useState<string>('');
  const [contactSuccess, setContactSuccess] = useState<boolean>(false);
  const [contactError, setContactError] = useState<string | null>(null);

  // Global Toasts / Prompts
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Check URL search parameters for magic token login link sequence
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('magicToken');
    if (token) {
      const verifyToken = async () => {
        try {
          const res = await fetch('/api/auth/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token })
          });
          if (res.ok) {
            const data = await res.json();
            setPortalLoggedInEmail(data.email);
            setActiveView('portal');
            triggerToast(`Successfully authenticated as ${data.email}!`);
            // Clean URL from search parameters
            window.history.replaceState({}, document.title, "/");
          } else {
            const errData = await res.json();
            triggerToast(errData.error || "Magic link verification failed.");
          }
        } catch (err) {
          triggerToast("Network link verification error.");
        }
      };
      verifyToken();
    }
  }, []);

  // Fetch available slots from server when doctor & date change
  useEffect(() => {
    if (bookingDoctor && bookingDate) {
      const getSlots = async () => {
        setIsLoadingSlots(true);
        try {
          const res = await fetch(`/api/availability?doctorId=${bookingDoctor}&date=${bookingDate}`);
          if (res.ok) {
            const data = await res.json();
            setAvailableSlots(data.slots || []);
          } else {
            setAvailableSlots([]);
          }
        } catch (err) {
          console.error("Error fetching slots:", err);
          setAvailableSlots([]);
        } finally {
          setIsLoadingSlots(false);
        }
      };
      getSlots();
    } else {
      setAvailableSlots([]);
    }
  }, [bookingDoctor, bookingDate]);

  // Fetch log records for patient logged in session
  const fetchPatientAppointments = async () => {
    if (!portalLoggedInEmail) return;
    try {
      const res = await fetch(`/api/patient/appointments?email=${encodeURIComponent(portalLoggedInEmail)}`);
      if (res.ok) {
        const data = await res.json();
        setPortalAppointments(data.appointments || []);
      }
    } catch (err) {
      console.warn("Patient records poll failed", err);
    }
  };

  useEffect(() => {
    if (portalLoggedInEmail) {
      fetchPatientAppointments();
    }
  }, [portalLoggedInEmail]);

  // Fetch admin databases logs
  const fetchAdminData = async () => {
    try {
      const resApts = await fetch('/api/admin/appointments');
      const resContacts = await fetch('/api/admin/contacts');
      if (resApts.ok && resContacts.ok) {
        const dataApt = await resApts.json();
        const dataContact = await resContacts.json();
        setAdminAppointments(dataApt.appointments || []);
        setAdminContacts(dataContact.contacts || []);
      }
    } catch (err) {
      console.warn("Admin panel query failure.", err);
    }
  };

  useEffect(() => {
    if (isAdminLoggedIn) {
      fetchAdminData();
    }
  }, [isAdminLoggedIn]);

  // Preset values and jump views
  const handleSelectServiceDirect = (serviceId: string) => {
    setBookingService(serviceId);
    setBookingStep(1);
    setActiveView('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectDoctorDirect = (doctorId: string) => {
    setBookingDoctor(doctorId);
    setBookingStep(1);
    setActiveView('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Submit appointment booking form handler
  const handleBookAppointmentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBookingError(null);

    const payload = {
      serviceId: bookingService,
      doctorId: bookingDoctor,
      date: bookingDate,
      timeSlot: bookingSlot,
      patientName: bookingPatientName,
      patientAge: bookingPatientAge,
      patientEmail: bookingPatientEmail,
      patientPhone: bookingPatientPhone,
      reason: bookingReason
    };

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setBookingResult(data.appointment);
        setBookingStep(5); // Success Card View Screen
        triggerToast("Clinical Appointment Placed successfully!");
        // Refresh patient appointments if they happen to be logged in
        if (portalLoggedInEmail && portalLoggedInEmail.toLowerCase() === bookingPatientEmail.toLowerCase()) {
          fetchPatientAppointments();
        }
      } else {
        const err = await res.json();
        setBookingError(err.error || "Failed to preserve appointment. Try a different slot.");
      }
    } catch (err) {
      setBookingError("Server network failure. Please verify connection.");
    }
  };

  // Cancel Patient appointment (soft cancellation or real state update)
  const handleCancelAppointment = async (id: string) => {
    if (!window.confirm("Confirm cancellation? This will cancel the clinical slot and trigger patient updates.")) return;
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Cancelled' })
      });
      if (res.ok) {
        triggerToast("Appointment cancelled successfully.");
        fetchPatientAppointments();
        fetchAdminData();
      }
    } catch (err) {
      triggerToast("Error cancelling appointment.");
    }
  };

  // Submit Contact Form Inquiry
  const handleContactFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setContactError(null);
    setContactSuccess(false);

    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          phone: contactPhone,
          message: contactMessage
        })
      });

      if (res.ok) {
        setContactSuccess(true);
        setContactName('');
        setContactEmail('');
        setContactPhone('');
        setContactMessage('');
        triggerToast("Inquiry submitted, thank you.");
      } else {
        const errData = await res.json();
        setContactError(errData.error || "Inquiry submission failed.");
      }
    } catch (err) {
      setContactError("Error submitting inquiry.");
    }
  };

  // Magic Link Request Dispatcher
  const handleRequestMagicLink = async (e: FormEvent) => {
    e.preventDefault();
    setPortalMessage(null);
    setIsPortalLoading(true);

    try {
      const res = await fetch('/api/auth/request-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: portalEmail })
      });

      if (res.ok) {
        setPortalMessage({
          text: "Authenticated link triggered! Scroll down and open the 'Resend Outbox Simulation Monitor' at the bottom right to unlock and log in straight away.",
          isError: false
        });
      } else {
        const err = await res.json();
        setPortalMessage({ text: err.error || "Request failed.", isError: true });
      }
    } catch (err) {
      setPortalMessage({ text: "Network connection error.", isError: true });
    } finally {
      setIsPortalLoading(false);
    }
  };

  // Directly Verify magic code textbox input
  const handleVerifyMagicToken = async (e: FormEvent) => {
    e.preventDefault();
    if (!portalToken) return;
    setPortalMessage(null);
    setIsPortalLoading(true);

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: portalToken })
      });

      if (res.ok) {
        const data = await res.json();
        setPortalLoggedInEmail(data.email);
        triggerToast(`Welcome back, ${data.email}!`);
      } else {
        const err = await res.json();
        setPortalMessage({ text: err.error || "Invalid or expired login code.", isError: true });
      }
    } catch (err) {
      setPortalMessage({ text: "Verification connection failed.", isError: true });
    } finally {
      setIsPortalLoading(false);
    }
  };

  // Admin View Auth
  const handleAdminVerify = (e: FormEvent) => {
    e.preventDefault();
    if (adminPassword === "clinicadmin" || adminPassword === "admin") {
      setIsAdminLoggedIn(true);
      setAdminError(null);
      triggerToast("Authorized Access: Staff Dashboard Unlocked");
    } else {
      setAdminError("Invalid authorization code. Use 'clinicadmin' to view.");
    }
  };

  // Admin: alter appointment status
  const handleUpdateAptStatus = async (id: string, nextStatus: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled') => {
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        triggerToast(`Appointment status changed to: ${nextStatus}`);
        fetchAdminData();
      }
    } catch (err) {
      triggerToast("Failed to alter slot status.");
    }
  };

  const resolveServiceObj = (id: string) => CLINIC_SERVICES.find((s) => s.id === id);
  const resolveDoctorObj = (id: string) => CLINIC_DOCTORS.find((d) => d.id === id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-slate-50 to-[#f0f9ff] font-sans text-slate-900 flex flex-col justify-between">
      <SchemaMarkup />

      {/* Global Notice Toast */}
      {toastMessage && (
        <div id="global-toast" className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#002855] border border-blue-900 text-[#98FFD9] font-medium text-xs py-3 px-6 rounded-full shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-[#98FFD9]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Primary Header Segment */}
      <Header activeView={activeView} setActiveView={setActiveView} />

      {/* Core Dynamic Body Content Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* ==================== SCREEN 1: HOMEPAGE ==================== */}
        {activeView === 'home' && (
          <div className="space-y-16 py-4 animate-fadeIn">
            
            {/* HERO SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 border border-blue-100 rounded-full text-[#002855] text-[10px] font-bold uppercase tracking-widest">
                  <Award className="w-3.5 h-3.5" />
                  <span>PREMIUM MULTIDISCIPLINARY HEALTHCARE</span>
                </div>
                <h2 className="text-5xl sm:text-6xl font-bold leading-[1.1] text-[#002855] tracking-tight">
                  Precision care <br/>
                  <span className="font-serif italic text-slate-500 font-light">tailored</span> for you.
                </h2>
                <p className="text-slate-600 text-base md:text-lg font-serif leading-relaxed">
                  Aura represents the pinnacle of modern clinic design. We bring together world-class medical specialists in <strong>Preventive Care, Advanced Dermatology, and Artful Cosmetic Dentistry</strong> under a singular cohesive framework.
                </p>
                
                {/* Subtle Heartbeat Animation Embed */}
                <div className="pt-2">
                  <div className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-2.5 flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-[#002855] animate-ping"></span>
                    <span>Signature Feature: Real-Time EKG Heart Rhythm Path</span>
                  </div>
                  <HeartbeatLine />
                </div>

                <div className="flex flex-wrap gap-4 pt-4">
                  <button
                    id="hero-book-now-cta"
                    onClick={() => setActiveView('book')}
                    className="px-8 py-3.5 bg-[#002855] hover:bg-[#001c3c] text-white rounded-lg text-xs font-bold uppercase tracking-widest shadow-lg shadow-blue-900/20 transition-all cursor-pointer"
                  >
                    Schedule Online Consultation
                  </button>
                  <button
                    id="hero-services-cta"
                    onClick={() => setActiveView('services')}
                    className="px-8 py-3.5 bg-white border-2 border-slate-200 text-slate-700 hover:border-slate-350 hover:text-slate-900 rounded-lg text-xs font-bold uppercase tracking-widest transition-all cursor-pointer"
                  >
                    Explore Clinical Focus
                  </button>
                </div>
              </div>

              {/* Graphical Hero Right Sidebar Col */}
              <div className="lg:col-span-5 relative">
                <div className="absolute inset-0 bg-[#002855]/5 rounded-3xl filter blur-3xl -z-10" />
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xl overflow-hidden relative space-y-6">
                  <img
                    id="hero-clinic-portrait"
                    src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=600"
                    alt="Aura Specialist Clinic clinical lounge"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-56 object-cover rounded-2xl"
                  />
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs font-mono border-b border-slate-100 pb-2">
                      <span className="text-slate-400 uppercase">Emergency Desk</span>
                      <strong className="text-rose-600 font-extrabold">+1 (555) 724-4633</strong>
                    </div>
                    
                    {/* Testimonial preview */}
                    <p className="text-xs font-serif italic text-slate-500 leading-relaxed">
                      "The diagnostic panel run by Dr. Vance caught my ApoB indicators early. Under her tailored lipid care, my cardiometabolic risk profiles have returned to the premier longevity zones."
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-[#002855] flex items-center justify-center text-[10px] font-mono text-[#98FFD9] font-bold">JD</div>
                      <span className="text-[10px] font-sans font-bold text-slate-700">Julian D, Age 49 • Preventive Patient</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* KEY STATS BAR */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-white rounded-2xl p-8 border border-slate-100 shadow-md">
              <div className="text-center md:text-left space-y-1">
                <span className="block text-3xl font-black text-[#002855] font-sans tracking-tight">12+</span>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Years</span>
                <span className="block text-xs font-serif text-slate-500">Board certification record</span>
              </div>
              <div className="text-center md:text-left space-y-1 md:border-l md:border-slate-100 md:pl-6">
                <span className="block text-3xl font-black text-[#002855] font-sans tracking-tight">1,800+</span>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Patients Screened</span>
                <span className="block text-xs font-serif text-slate-500">Optimized physical wellness</span>
              </div>
              <div className="text-center md:text-left space-y-1 md:border-l md:border-slate-100 md:pl-6">
                <span className="block text-3xl font-black text-[#002855] font-sans tracking-tight">99.8%</span>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Care Audit Score</span>
                <span className="block text-xs font-serif text-slate-500">Excellent clinical feedback</span>
              </div>
              <div className="text-center md:text-left space-y-1 md:border-l md:border-slate-100 md:pl-6">
                <span className="block text-3xl font-black text-[#002855] font-sans tracking-tight">45 Min</span>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Standard Consultation</span>
                <span className="block text-xs font-serif text-slate-500">Zero rushed exams</span>
              </div>
            </div>

            {/* FEATURED SERVICES ROW */}
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold font-sans text-[#002855]">Expert Multi-Specialty Services</h3>
                  <p className="text-slate-500 text-sm font-serif max-w-xl">
                    Every service is fully vetted on scientific grounds, administered inside highly sanitised custom treatment bays.
                  </p>
                </div>
                <button
                  id="view-all-services-link"
                  onClick={() => setActiveView('services')}
                  className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#002855] hover:opacity-85 transition-colors cursor-pointer"
                >
                  <span>View Structured Cost Guide</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CLINIC_SERVICES.slice(0, 3).map((srv) => (
                  <div key={srv.id} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <span className="p-2.5 bg-[#98FFD9]/20 border border-[#98FFD9]/50 rounded-lg inline-block text-[#002855]">
                        {srv.id === 'gen-consult' ? <Stethoscope className="w-5 h-5" /> : 
                         srv.id === 'diag-blood' ? <Activity className="w-5 h-5" /> : 
                         <Shield className="w-5 h-5" />}
                      </span>
                      <h4 className="font-bold text-[#002855] text-sm font-sans">{srv.name}</h4>
                      <p className="text-slate-500 text-xs font-serif leading-relaxed line-clamp-3">{srv.description}</p>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-50">
                      <span className="font-semibold text-slate-500">{srv.duration} mins • {srv.priceRange}</span>
                      <button
                        onClick={() => handleSelectServiceDirect(srv.id)}
                        className="text-xs font-bold text-[#002855] hover:opacity-80 cursor-pointer"
                      >
                        Book Visit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* DOCTORS / TEAM BLOCK */}
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold font-sans text-[#002855]">Active Clinical Directorship</h3>
                  <p className="text-slate-500 text-sm font-serif max-w-xl">
                    Our physicians are internationally trained board certified specialists leading clinical innovation.
                  </p>
                </div>
                <button
                  onClick={() => setActiveView('doctors')}
                  className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#002855] hover:opacity-85 transition-colors cursor-pointer"
                >
                  <span>Meet All Clinicians</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CLINIC_DOCTORS.map((doc) => (
                  <div key={doc.id} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
                    <div className="space-y-4">
                      <img
                        src={doc.image}
                        alt={doc.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-48 object-cover rounded-xl"
                      />
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#002855] bg-[#98FFD9]/30 px-2.5 py-1 rounded-full">
                          {doc.specialization}
                        </span>
                        <h4 className="text-base font-extrabold text-[#002855] mt-1 font-sans">{doc.name}</h4>
                        <p className="text-slate-500 text-xs font-serif mt-1 italic">{doc.title}</p>
                      </div>
                      <p className="text-slate-600 text-xs font-serif line-clamp-3 leading-relaxed">
                        {doc.bio}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                      <button
                        onClick={() => { setSelectedDoctorId(doc.id); setActiveView('doctor-detail'); }}
                        className="text-xs font-semibold text-slate-600 hover:text-[#002855] hover:underline cursor-pointer"
                      >
                        Read Medical CV
                      </button>
                      <button
                        onClick={() => handleSelectDoctorDirect(doc.id)}
                        className="px-4 py-2 bg-[#002855] hover:bg-[#001733] text-white rounded-lg text-[10px] font-mono tracking-wider uppercase font-bold cursor-pointer transition-colors"
                      >
                        Book With Staff
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* TRUST BANNER SECTION */}
            <div className="bg-[#002855] text-white rounded-3xl p-8 sm:p-12 border border-[#001c3c] relative overflow-hidden shadow-xl shadow-blue-900/10">
              <div className="absolute right-0 top-0 opacity-15 transform translate-x-12 -translate-y-12">
                <Heart className="w-96 h-96 text-[#98FFD9] stroke-[0.3]" />
              </div>
              <div className="relative z-10 max-w-2xl space-y-6">
                <span className="p-1 px-3 bg-[#001c3c] border border-[#98FFD9]/20 text-[#98FFD9] font-mono text-[9px] uppercase tracking-widest rounded-full">
                  HIPAA SAFE GUARANTEE
                </span>
                <h3 className="text-3xl font-bold font-sans tracking-tight">
                  No Health Data Transmitted Beyond Standard Scheduled Slots.
                </h3>
                <p className="text-slate-300 text-sm font-serif leading-relaxed opacity-90">
                  Aura Specialist Clinic fully respects your modern virtual identity and medical privacy boundaries. Our systems keep appointment information confined solely to scheduling indices; no sensitive diagnostic, medication or symptom history is shared or integrated.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <button
                    onClick={() => setActiveView('contact')}
                    className="px-6 py-3 bg-[#98FFD9] hover:bg-[#85edd0] text-[#002855] rounded-lg text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    Review Privacy Standard
                  </button>
                  <button
                    onClick={() => setActiveView('portal')}
                     className="px-6 py-3 bg-[#001c3c] hover:bg-[#00152c] border border-slate-700/30 text-white rounded-lg text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    Quick Portal Access
                  </button>
                </div>
              </div>
            </div>

          </div>
        )}


        {/* ==================== SCREEN 2: SERVICES PAGE ==================== */}
        {activeView === 'services' && (
          <div className="space-y-10 animate-fadeIn">
            <div className="text-center max-w-2xl mx-auto space-y-3 pb-4">
              <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#002855]">STRUCTURED COST GUIDE</span>
              <h2 className="text-3xl font-bold font-sans text-[#002855]">Expert Multi-Specialty Treatment Guide</h2>
              <p className="text-slate-500 text-sm font-serif">
                Aura clinic enforces a transparent pricing model. All standardized fees are documented prior to booking. No surprise processing premiums.
              </p>
            </div>

            {/* Categorized Filter Tabs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
              
              {/* Category selector sidebar */}
              <div className="lg:col-span-3 space-y-2">
                <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase block mb-3">Clinical Specialties</span>
                <div className="flex flex-col gap-1">
                  {['All Specialties', 'General Medicine', 'Diagnostics', 'Dermatology', 'Dental', 'Specialist Care'].map((cat, idx) => (
                    <button
                      key={cat}
                      className={`text-left px-4 py-3 rounded-xl block text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer hover:bg-[#002855] hover:text-white bg-white border border-slate-100 ${idx === 0 ? 'bg-[#002855] text-white' : 'text-[#002855]'}`}
                      onClick={() => triggerToast(`Filtering matches for standard ${cat}`)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-xs space-y-2 text-[#002855] font-serif">
                  <p><strong>Note on Price Ranges:</strong> Price ranges reflect baseline diagnostic time versus physical application demands. Custom estimations will be finalized by the specialist during examination.</p>
                </div>
              </div>

              {/* Service Cards list right */}
              <div className="lg:col-span-9 space-y-4">
                {CLINIC_SERVICES.map((srv) => {
                  return (
                    <div key={srv.id} id={`service-item-${srv.id}`} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      <div className="md:col-span-8 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="p-1 px-2.5 bg-[#002855] border border-[#001c3c] text-[#98FFD9] rounded text-[9px] font-mono uppercase tracking-widest">
                            {srv.category}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                            ⏱ {srv.duration} Minutes standard
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-[#002855] font-sans">{srv.name}</h4>
                        <p className="text-slate-500 font-serif text-xs leading-relaxed">{srv.description}</p>
                      </div>
                      <div className="md:col-span-4 flex flex-col md:items-end justify-between gap-3 md:border-l md:border-slate-100 md:pl-6">
                        <div className="space-y-0.5 text-left md:text-right">
                          <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">Est. Price scope</span>
                          <strong className="block text-lg font-black text-[#002855] font-mono">{srv.priceRange}</strong>
                        </div>
                        <button
                          onClick={() => handleSelectServiceDirect(srv.id)}
                          className="w-full text-center py-2.5 bg-[#002855] hover:bg-[#001c3c] font-bold font-sans uppercase tracking-widest text-[10px] text-white rounded-xl shadow transition-colors cursor-pointer"
                        >
                          Select and Book Slot
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        )}


        {/* ==================== SCREEN 3: DOCTORS TEAM PAGE ==================== */}
        {activeView === 'doctors' && (
          <div className="space-y-12 animate-fadeIn">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#002855]">CLINICAL TEAM</span>
              <h2 className="text-3xl font-bold font-sans text-[#002855]">Active Medical Directors and Dentists</h2>
              <p className="text-slate-500 text-sm font-serif">
                Every Aura specialist holds board certifications and active clinical residency slots inside premium New York hospital platforms.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {CLINIC_DOCTORS.map((doc) => {
                return (
                  <div key={doc.id} className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                    <div>
                      <img
                        src={doc.image}
                        alt={doc.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-64 object-cover"
                      />
                      <div className="p-6 space-y-4">
                        <div>
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#002855] bg-[#98FFD9]/30 px-2.5 py-1 rounded-full">
                            {doc.specialization}
                          </span>
                          <h4 className="text-lg font-black text-[#002855] mt-1.5 font-sans leading-none">{doc.name}</h4>
                          <span className="text-xs font-semibold text-slate-400 uppercase font-mono tracking-wider">{doc.title}</span>
                        </div>
                        
                        <p className="text-slate-600 text-xs font-serif leading-relaxed line-clamp-4">
                          {doc.bio}
                        </p>

                        <div className="space-y-1.5 pt-2 border-t border-slate-50">
                          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Primary Qualifications:</span>
                          <ul className="text-xs text-slate-600 font-serif space-y-1">
                            {doc.qualifications.slice(0, 2).map((q, i) => (
                              <li key={i} className="flex gap-1.5 items-start">
                                <GraduationCap className="w-3.5 h-3.5 text-[#002855] flex-shrink-0 mt-0.5" />
                                <span>{q}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Book now actions bottom wrapper */}
                    <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between gap-4">
                      <button
                        onClick={() => { setSelectedDoctorId(doc.id); setActiveView('doctor-detail'); }}
                        className="text-xs font-semibold text-slate-600 hover:text-[#002855] hover:underline cursor-pointer"
                      >
                        Detailed Bio CV
                      </button>
                      <button
                        onClick={() => handleSelectDoctorDirect(doc.id)}
                        className="px-4 py-2 bg-[#002855] hover:bg-[#001733] text-white rounded-lg text-[10px] font-mono tracking-wider uppercase font-bold cursor-pointer transition-colors"
                      >
                        Book Appointment
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}


        {/* ==================== SCREEN 4: DOCTOR DETAIL VIEW ==================== */}
        {activeView === 'doctor-detail' && (() => {
          const doc = resolveDoctorObj(selectedDoctorId || 'dr-vance') || CLINIC_DOCTORS[0];
          return (
            <div className="space-y-10 animate-fadeIn">
              <button
                onClick={() => setActiveView('doctors')}
                className="inline-flex items-center gap-1.5 text-xs text-[#002855] font-bold hover:opacity-80 uppercase tracking-wider cursor-pointer font-sans"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Return to General Staff</span>
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                {/* Left Profile Col */}
                <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                  <img
                    src={doc.image}
                    alt={doc.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-80 object-cover rounded-2xl"
                  />
                  <div>
                    <h3 className="text-xl font-bold font-sans text-[#002855]">{doc.name}</h3>
                    <p className="text-xs font-serif text-slate-500 italic mt-0.5">{doc.title}</p>
                    <p className="text-xs font-bold text-[#002855] uppercase font-mono tracking-widest mt-1.5">{doc.specialization}</p>
                  </div>

                  <div className="h-px bg-slate-100" />

                  {/* availability details widget */}
                  <div className="space-y-3 font-sans">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Consultation Days</span>
                    <div className="flex flex-wrap gap-1.5">
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => {
                        const isAvailable = doc.availabilityDays.includes(day);
                        return (
                          <span
                            key={day}
                            className={`px-2 py-1 rounded text-[10px] font-medium uppercase tracking-wider ${
                              isAvailable ? 'bg-blue-50 text-[#002855] border border-blue-200' : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {day.substring(0, 3)}
                          </span>
                        );
                      })}
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 block mt-2">Daily Session Hours: {doc.hoursRange}</span>
                  </div>

                  <button
                    onClick={() => handleSelectDoctorDirect(doc.id)}
                    className="w-full text-center py-3 bg-[#002855] text-white rounded-lg text-xs font-bold uppercase tracking-widest cursor-pointer hover:bg-[#001733] transition-colors"
                  >
                    Book with {doc.name.split(',')[0]}
                  </button>
                </div>

                {/* Right Resume Details Col */}
                <div className="lg:col-span-8 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-8">
                  {/* Bio */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold font-sans text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Medical Bio Summary</h4>
                    <p className="text-slate-700 text-sm md:text-base font-serif leading-relaxed h-auto">
                      {doc.bio}
                    </p>
                  </div>

                  {/* Certs and boards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold font-sans text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Board Certifications</h4>
                      <ul className="space-y-2">
                        {doc.certifications.map((cert, index) => (
                          <li key={index} className="flex gap-2 text-xs font-serif text-slate-600">
                            <Award className="w-4 h-4 text-[#002855] flex-shrink-0 mt-0.5" />
                            <span>{cert}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-bold font-sans text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Education Qualifications</h4>
                      <ul className="space-y-2">
                        {doc.qualifications.map((qual, index) => (
                          <li key={index} className="flex gap-2 text-xs font-serif text-slate-600">
                            <GraduationCap className="w-4 h-4 text-[#002855] flex-shrink-0 mt-0.5" />
                            <span>{qual}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Areas of Expertise */}
                  <div className="space-y-3 pt-4">
                    <h4 className="text-xs font-bold font-sans text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Primary Areas of Clinical Expertise</h4>
                    <div className="flex flex-wrap gap-2">
                      {doc.areasOfExpertise.map((area, index) => (
                        <span key={index} className="px-3 py-1.5 bg-slate-50 border border-slate-200/60 rounded-xl text-slate-600 text-xs font-medium">
                          • {area}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}


        {/* ==================== SCREEN 5: APPOINTMENT BOOKING ==================== */}
        {activeView === 'book' && (
          <div className="space-y-8 animate-fadeIn max-w-3xl mx-auto">
            <div className="text-center space-y-2.5">
              <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#002855]">ONLINE BOOKING REVENUE ENGINE</span>
              <h2 className="text-3xl font-bold font-sans text-[#002855]">Schedule Your Specialist Session</h2>
              <p className="text-slate-500 text-sm font-serif">
                Book standard 45-minute clinical appointments in moments. Locked in real-time. Safe & HIPAA-ready.
              </p>
            </div>

            {/* STEP PROGRESS TRAIL */}
            {bookingStep < 5 && (
              <div className="flex items-center justify-between max-w-xl mx-auto text-[10px] font-mono tracking-wider uppercase font-bold text-slate-400 border-y border-slate-200/80 p-3 bg-white rounded-xl">
                <span className={bookingStep === 1 ? 'text-[#002855] font-extrabold' : ''}>[1] Choose Focus</span>
                <span className="text-slate-300">──</span>
                <span className={bookingStep === 2 ? 'text-[#002855] font-extrabold' : ''}>[2] Select Medic</span>
                <span className="text-slate-300">──</span>
                <span className={bookingStep === 3 ? 'text-[#002855] font-extrabold' : ''}>[3] Date & Time</span>
                <span className="text-slate-300">──</span>
                <span className={bookingStep === 4 ? 'text-[#002855] font-extrabold' : ''}>[4] Patient Intake</span>
              </div>
            )}

            {/* ERROR SUMMARY */}
            {bookingError && (
              <div className="bg-red-50 border border-red-200 p-4 rounded-2xl flex items-start gap-2.5 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                <p><strong>Clinical Exception:</strong> {bookingError}</p>
              </div>
            )}

            {/* ACTIVE BOOKING SCREEN FORM */}
            <form onSubmit={handleBookAppointmentSubmit} className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl space-y-8">
              
              {/* STEP 1: SELECT CLINIC SERVICE */}
              {bookingStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                     <label htmlFor="form-service-input" className="text-xs font-bold text-[#002855] uppercase tracking-wide">
                      Select Practice Focus or Treatment
                    </label>
                    <p className="text-slate-400 text-xs font-serif leading-none">Choose standard dental, dermatology or general medicine focus below:</p>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {CLINIC_SERVICES.map((srv) => (
                      <div
                        key={srv.id}
                        id={`book-service-card-${srv.id}`}
                        onClick={() => setBookingService(srv.id)}
                        className={`p-4 rounded-xl border-2 text-left cursor-pointer transition-all flex items-center justify-between ${
                          bookingService === srv.id 
                            ? 'bg-[#98FFD9]/10 border-[#002855] shadow-sm' 
                            : 'bg-white border-slate-100 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <strong className="block text-[#002855] text-sm">{srv.name}</strong>
                          <span className="block text-[11px] text-slate-500 mt-0.5 font-serif line-clamp-2">{srv.description}</span>
                          <span className="inline-block text-[10px] font-mono font-bold text-[#002855] mt-1 uppercase">{srv.category} • {srv.duration} mins standard</span>
                        </div>
                        <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                          bookingService === srv.id ? 'border-[#002855] bg-[#002855] text-white' : 'border-slate-300'
                        }`}>
                          {bookingService === srv.id && <div className="h-1.5 w-1.5 bg-white rounded-full" />}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (!bookingService) { triggerToast("Please choose a clinical treatment option first."); return; }
                        setBookingStep(2);
                      }}
                      className="px-6 py-3.5 bg-[#002855] text-[#98FFD9] font-extrabold text-xs uppercase tracking-widest rounded-lg transition-all cursor-pointer hover:bg-[#001c3c] flex items-center gap-1.5 shadow-sm"
                    >
                      <span>Continue to specialists</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: SELECT SPECIALIST STAFF */}
              {bookingStep === 2 && (
                <div className="space-y-4">
                  <span className="text-xs font-bold text-[#002855] uppercase tracking-wide block">Select Physician or Dentist Specialist</span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {CLINIC_DOCTORS.map((doc) => (
                      <div
                        key={doc.id}
                        id={`book-doctor-card-${doc.id}`}
                        onClick={() => setBookingDoctor(doc.id)}
                        className={`rounded-2xl border-2 overflow-hidden cursor-pointer transition-all flex flex-col justify-between ${
                          bookingDoctor === doc.id ? 'border-[#002855] shadow-md bg-[#98FFD9]/10' : 'bg-white border-slate-150 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <img
                            src={doc.image}
                            alt={doc.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-32 object-cover"
                          />
                          <div className="p-4 space-y-1">
                            <strong className="block text-xs font-black text-[#002855] truncate leading-none">{doc.name}</strong>
                            <span className="block text-[10px] text-slate-400 uppercase font-mono tracking-wider truncate">{doc.specialization}</span>
                            <span className="block text-[10px] text-[#002855] italic mt-1 font-serif font-semibold">Days: {doc.availabilityDays.map(d=>d.substring(0,3)).join(', ')}</span>
                          </div>
                        </div>
                        <div className="p-4 pt-0">
                          <button
                            type="button"
                            className={`w-full text-center py-1.5 rounded text-[10px] font-mono tracking-wider uppercase font-bold border transition-colors ${
                              bookingDoctor === doc.id ? 'bg-[#002855] text-white border-[#002855]' : 'text-slate-500 border-slate-200'
                            }`}
                          >
                            {bookingDoctor === doc.id ? 'Selected Specialist' : 'Select Doctor'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 flex justify-between items-center">
                    <button
                      type="button"
                      onClick={() => setBookingStep(1)}
                      className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 uppercase tracking-wider cursor-pointer font-sans"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!bookingDoctor) { triggerToast("Please select a medical practitioner first."); return; }
                        setBookingStep(3);
                      }}
                      className="px-6 py-3.5 bg-[#002855] text-[#98FFD9] font-extrabold text-xs uppercase tracking-widest rounded-lg transition-all cursor-pointer hover:bg-[#001c3c] flex items-center gap-1.5 shadow-sm"
                    >
                      <span>Continue to Calendar</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: CALENDAR & TIME SLOTS SELECTION */}
              {bookingStep === 3 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
                    
                    {/* Date Selector input */}
                    <div className="space-y-2">
                      <label htmlFor="form-date-input" className="text-xs font-bold text-[#002855] uppercase tracking-wide block">
                        Choose Consultation Date
                      </label>
                      <input
                        id="form-date-input"
                        type="date"
                        min={new Date().toISOString().split('T')[0]} // Block previous days
                        required
                        value={bookingDate}
                        onChange={(e) => {
                          setBookingDate(e.target.value);
                          setBookingSlot('');
                        }}
                        className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold select-none focus:outline-none focus:ring-2 focus:ring-[#002855] bg-slate-50"
                      />
                      <span className="block text-[10px] text-slate-400 font-serif leading-tight">
                        * Doctor availability matches schedule hours. Out-of-schedule dates will show empty slots dynamically.
                      </span>
                    </div>

                    {/* Quick Selected Summary */}
                    <div className="bg-slate-50 border border-slate-200/50 p-4 rounded-xl space-y-2 text-xs">
                      <span className="text-[9px] font-mono font-bold text-slate-400 block uppercase tracking-wider">Clinical Context</span>
                      <p className="text-slate-800">
                        <strong>Practitioner:</strong> {resolveDoctorObj(bookingDoctor)?.name}
                      </p>
                      <p className="text-slate-800">
                        <strong>Medical Treatment:</strong> {resolveServiceObj(bookingService)?.name}
                      </p>
                      {bookingDate && (
                        <p className="text-[#002855] font-bold">
                          <strong>Query Date:</strong> {bookingDate}
                        </p>
                      )}
                    </div>

                  </div>

                  {/* TIME SLOTS RESERVED SECTION */}
                  {bookingDate && (
                    <div className="space-y-3.5 border-t border-slate-100 pt-4">
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wide block">
                        Select Available Hour (45-Minute Intervals)
                      </span>

                      {isLoadingSlots ? (
                        <div className="flex justify-center items-center py-10 text-xs text-slate-400 font-mono gap-2">
                          <span className="animate-spin h-4 w-4 border-2 border-[#002855] border-t-transparent rounded-full" />
                          <span>Polling clinical schedules in real-time...</span>
                        </div>
                      ) : availableSlots.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500 font-serif bg-slate-55 rounded-xl border border-dashed border-slate-200">
                          The chosen specialist is not scheduled to consult on this weekday, or all calendar slots are reserved. Please switch the date parameter or select a different doctor.
                        </div>
                      ) : (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                          {availableSlots.map(({ time, available }) => (
                            <button
                              key={time}
                              type="button"
                              id={`slot-${time}`}
                              disabled={!available}
                              onClick={() => setBookingSlot(time)}
                              className={`py-3 rounded-lg text-center text-xs font-mono font-bold transition-all ${
                                !available 
                                  ? 'bg-slate-100 text-slate-300 border border-slate-200 cursor-not-allowed line-through' 
                                  : bookingSlot === time 
                                    ? 'bg-[#002855] text-white shadow-md' 
                                    : 'bg-white border border-slate-200 text-[#002855] hover:border-[#002855] cursor-pointer'
                              }`}
                            >
                              {time} {!available && "(Full)"}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-4 flex justify-between items-center">
                    <button
                      type="button"
                      onClick={() => setBookingStep(2)}
                      className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 uppercase tracking-wider cursor-pointer font-sans"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!bookingDate || !bookingSlot) { triggerToast("Please query a date and reserve a slot first."); return; }
                        setBookingStep(4);
                      }}
                      className="px-6 py-3.5 bg-[#002855] text-[#98FFD9] font-extrabold text-xs uppercase tracking-widest rounded-lg transition-all cursor-pointer hover:bg-[#001c3c] flex items-center gap-1.5 shadow-sm"
                    >
                      <span>Continue to Patient Details</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: PATIENT INTAKE FORM RECORD */}
              {bookingStep === 4 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Patient Name */}
                    <div className="space-y-1.5 text-left">
                      <label htmlFor="form-patient-name" className="text-xs font-bold text-[#002855] uppercase tracking-wide">
                        Patient Full Name
                      </label>
                      <input
                        id="form-patient-name"
                        type="text"
                        required
                        value={bookingPatientName}
                        onChange={(e) => setBookingPatientName(e.target.value)}
                        placeholder="Johnathan Doe"
                        className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#002855] bg-slate-50"
                      />
                    </div>

                    {/* Patient Age */}
                    <div className="space-y-1.5 text-left">
                      <label htmlFor="form-patient-age" className="text-xs font-bold text-[#002855] uppercase tracking-wide">
                        Age (Years)
                      </label>
                      <input
                        id="form-patient-age"
                        type="number"
                        required
                        min="1"
                        max="125"
                        value={bookingPatientAge}
                        onChange={(e) => setBookingPatientAge(e.target.value)}
                        placeholder="42"
                        className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#002855] bg-slate-50"
                      />
                    </div>

                    {/* Patient Email */}
                    <div className="space-y-1.5 text-left">
                      <label htmlFor="form-patient-email" className="text-xs font-bold text-[#002855] uppercase tracking-wide">
                        Patient Email (Primary Contact)
                      </label>
                      <input
                        id="form-patient-email"
                        type="email"
                        required
                        value={bookingPatientEmail}
                        onChange={(e) => setBookingPatientEmail(e.target.value)}
                        placeholder="patient@example.com"
                        className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#002855] bg-slate-50"
                      />
                    </div>

                    {/* Patient Phone */}
                    <div className="space-y-1.5 text-left">
                      <label htmlFor="form-patient-phone" className="text-xs font-bold text-[#002855] uppercase tracking-wide">
                        Contact Phone Number
                      </label>
                      <input
                        id="form-patient-phone"
                        type="tel"
                        required
                        value={bookingPatientPhone}
                        onChange={(e) => setBookingPatientPhone(e.target.value)}
                        placeholder="+1 (555) 0123"
                        className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#002855] bg-slate-50"
                      />
                    </div>

                  </div>

                  {/* Appointment Reason */}
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="form-patient-reason" className="text-xs font-bold text-[#002855] uppercase tracking-wide">
                      Brief Appointment Reason / Symptom Focus
                    </label>
                    <textarea
                      id="form-patient-reason"
                      rows={3}
                      value={bookingReason}
                      onChange={(e) => setBookingReason(e.target.value)}
                      placeholder="e.g., Routine skin checkup on upper back shoulder or regular bi-annual dental hygienist prophylactic cleaning."
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#002855] bg-slate-50"
                    />
                  </div>

                  {/* HIPAA compliance and Privacy Notice checkbox verification */}
                  <div className="bg-[#002855]/5 border border-slate-200 p-4 rounded-xl text-xs space-y-2 font-serif text-slate-600 leading-normal">
                    <p><strong>Clinical Confidentiality & Privacy Notice (HIPAA-ready App):</strong> Aura clinic respects strict medical boundaries. Standard clinical database records are strictly limited to timing identifiers, patient contacts and age demographics. No detailed laboratory diagnostic files, therapeutic medicines, or complex pathology descriptions are hosted or stored on this server interface.</p>
                    <label className="flex items-center gap-2 mt-2 font-sans font-bold text-[11px] text-[#002855] cursor-pointer">
                      <input required type="checkbox" className="h-4 w-4 bg-white rounded border-slate-300 Accent-Navy" />
                      <span>I understand the HIPAA terms and consent to receive email transaction notifications.</span>
                    </label>
                  </div>

                  <div className="pt-4 flex justify-between items-center">
                    <button
                      type="button"
                      onClick={() => setBookingStep(3)}
                      className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 uppercase tracking-wider cursor-pointer font-sans"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      id="submit-booking-btn"
                      className="px-6 py-3.5 bg-[#98FFD9] hover:bg-[#85edd0] text-[#002855] font-extrabold text-xs uppercase tracking-widest rounded-lg cursor-pointer flex items-center gap-1.5 shadow"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Finalize Clinical Reservation</span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 5: SUCCESS CONFIRMATION RECEIPT */}
              {bookingStep === 5 && bookingResult && (
                <div id="booking-success-receipt" className="space-y-6 text-center py-6 animate-fadeIn">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#98FFD9]/20 border-4 border-[#98FFD9]/40 text-[#002855]">
                    <CheckCircle className="w-10 h-10" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold font-sans text-[#002855]">Appointment Successfully Recorded!</h3>
                    <p className="text-slate-500 text-xs font-serif max-w-md mx-auto">
                      A confirmation email has been dispatched via the Resend API. Clinical database locks have occurred.
                    </p>
                  </div>

                  {/* Standard Medical Pass Receipt */}
                  <div className="bg-[#002855] text-left text-white max-w-md mx-auto rounded-3xl p-6 border border-[#001733] relative shadow-2xl overflow-hidden font-sans space-y-4">
                    <div className="border-b border-dashed border-[#001733] pb-3 flex items-center justify-between">
                      <div>
                        <h4 className="text-[9px] font-mono tracking-widest text-[#98FFD9] uppercase leading-none font-bold">Aura Specialist Clinic</h4>
                        <span className="text-[8px] text-[#98FFD9]/70 uppercase font-bold">Standard Patient Receipt</span>
                      </div>
                      <span className="text-xs bg-[#001733] border border-[#001733] px-2 py-1 rounded text-slate-300 font-mono font-bold uppercase">{bookingResult.id}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 text-xs text-slate-300">
                      <div>
                        <span className="text-[9px] font-mono text-slate-400 block uppercase tracking-wider">Patient Name</span>
                        <strong className="text-white font-sans">{bookingResult.patientName} (Age {bookingResult.patientAge})</strong>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono text-slate-400 block uppercase tracking-wider">Assigned Staff</span>
                        <strong className="text-white font-sans">{resolveDoctorObj(bookingResult.doctorId)?.name.split(',')[0]}</strong>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono text-slate-400 block uppercase tracking-wider">Scheduled Date</span>
                        <strong className="text-[#98FFD9] font-mono text-sm leading-none">{bookingResult.date}</strong>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono text-slate-400 block uppercase tracking-wider">Appointed Hour</span>
                        <strong className="text-[#98FFD9] font-mono text-sm leading-none">{bookingResult.timeSlot}</strong>
                      </div>
                    </div>

                    <div className="h-px bg-[#001c3c] my-2" />

                    <div>
                      <span className="text-[9px] font-mono text-slate-400 block uppercase tracking-wider">Assigned Focus</span>
                      <strong className="text-white text-xs leading-tight block">{resolveServiceObj(bookingResult.serviceId)?.name}</strong>
                    </div>

                    {/* QR Code Graphic for pass scanner */}
                    <div className="pt-4 border-t border-[#001c3c] flex items-center justify-between gap-4">
                      <div className="text-[9px] font-serif text-slate-300 max-w-[200px] leading-relaxed">
                        Scan pass at main vestibule glass portal upon entry or reference this code inside the Patient Portal.
                      </div>
                      <span className="p-1.5 bg-white rounded-xl flex-shrink-0 inline-block text-slate-900">
                        <QrCode className="w-12 h-12" />
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        // Reset forms
                        setBookingService('');
                        setBookingDoctor('');
                        setBookingDate('');
                        setBookingSlot('');
                        setBookingPatientName('');
                        setBookingPatientAge('');
                        setBookingPatientEmail('');
                        setBookingPatientPhone('');
                        setBookingReason('');
                        setBookingStep(1);
                        setBookingResult(null);
                        setActiveView('home');
                      }}
                      className="px-5 py-2.5 bg-[#002855] text-white hover:bg-[#001c3c] rounded-lg text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
                    >
                      Return Home
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView('portal')}
                      className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
                    >
                      Go To Patient Portal
                    </button>
                  </div>

                </div>
              )}

            </form>
          </div>
        )}


        {/* ==================== SCREEN 6: PATIENT PORTAL (LIGHT) ==================== */}
        {activeView === 'portal' && (
          <div className="space-y-8 animate-fadeIn max-w-3xl mx-auto">
            <div className="text-center space-y-2.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#002855]">SECURE ACCESS</span>
              <h2 className="text-3xl font-bold font-sans text-[#002855]">Patient Portal</h2>
              <p className="text-slate-500 text-sm font-serif">
                Authenticate via Supabase magic link simulation to view upcoming consultations, request reschedules and manage history records.
              </p>
            </div>

            {/* IF NOT LOGGED IN SHOW AUTH PORTAL */}
            {!portalLoggedInEmail ? (
              <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl space-y-6">
                <div className="space-y-3 pb-2 text-center max-w-md mx-auto">
                  <div className="inline-flex p-3 bg-[#98FFD9]/15 text-[#002855] rounded-2xl mb-2">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold font-sans text-[#002855]">Secure Passwordless Sign-In</h3>
                  <p className="text-slate-500 text-xs font-serif leading-relaxed">
                    Enter your email to receive a passwordless magic access link. No credentials database needed.
                  </p>
                </div>

                {portalMessage && (
                  <div className={`p-4 rounded-xl text-xs ${portalMessage.isError ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-blue-50 text-[#002855] border border-blue-200'}`}>
                    <p>{portalMessage.text}</p>
                  </div>
                )}

                {/* Magic Code dispatch request */}
                <form onSubmit={handleRequestMagicLink} className="space-y-4 max-w-md mx-auto">
                  <div className="space-y-1 text-left">
                    <label htmlFor="portal-email" className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Patient Registered Email
                    </label>
                    <input
                      id="portal-email"
                      type="email"
                      required
                      value={portalEmail}
                      onChange={(e) => setPortalEmail(e.target.value)}
                      placeholder="e.g., patient@example.com"
                      className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#002855] bg-slate-50"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isPortalLoading}
                    className="w-full text-center py-3 bg-[#002855] hover:bg-[#001733] text-[#98FFD9] font-extrabold text-xs uppercase tracking-widest rounded-lg cursor-pointer transition-colors"
                  >
                    {isPortalLoading ? "Sending magic transaction..." : "Request Magic Access Link"}
                  </button>
                </form>

                {/* Direct Token verify alternative (for quick sandbox test) */}
                <div className="pt-4 border-t border-slate-100 max-w-md mx-auto space-y-4">
                  <div className="text-center">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Or enter 6-Digit Code manually</span>
                  </div>
                  <form onSubmit={handleVerifyMagicToken} className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="e.g., tok_123456"
                      value={portalToken}
                      onChange={(e) => setPortalToken(e.target.value)}
                      className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono bg-slate-50"
                    />
                    <button
                      type="submit"
                      disabled={isPortalLoading}
                      className="px-4 py-2 bg-[#002855] hover:bg-[#001733] text-white rounded-lg text-xs font-bold uppercase cursor-pointer"
                    >
                      Verify Token
                    </button>
                  </form>
                  <p className="text-[10px] text-center text-slate-400 font-serif leading-normal pt-1">
                    Tip: You can use the preset email <strong>patient@example.com</strong> to pull up historic records instantly!
                  </p>
                </div>
              </div>
            ) : (
              /* LOGGED IN VIEW */
              <div className="space-y-6">
                
                {/* Active user header */}
                <div className="bg-[#002855] text-white rounded-2xl p-6 border border-[#001733] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-[#98FFD9]/20 text-[#98FFD9] border border-[#98FFD9]/35 flex items-center justify-center font-bold">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase leading-none block">Authorized Patient Dashboard</span>
                      <strong className="text-sm font-sans block text-[#98FFD9]">{portalLoggedInEmail}</strong>
                    </div>
                  </div>
                  <button
                    onClick={() => { setPortalLoggedInEmail(null); triggerToast("Patient session closed."); }}
                    className="px-4 py-1.5 bg-[#001733] hover:bg-[#001024] border border-[#001024] text-slate-300 hover:text-white rounded-lg text-[10px] font-mono tracking-wider uppercase cursor-pointer"
                  >
                    Logout
                  </button>
                </div>

                {/* Appointments listed container */}
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-md font-bold text-[#002855] font-sans">Your Clinical Consultation History</h3>
                    <button 
                      onClick={fetchPatientAppointments}
                      className="text-xs font-mono font-bold text-[#002855] hover:opacity-80 cursor-pointer"
                    >
                      Sync Log File
                    </button>
                  </div>

                  {portalAppointments.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 font-serif space-y-3">
                      <p>No recorded visits located under this email directory on server.</p>
                      <button
                        onClick={() => setActiveView('book')}
                        className="px-4 py-2 bg-[#002855] hover:bg-[#001733] text-white rounded-lg font-bold uppercase text-[10px] cursor-pointer transition-colors"
                      >
                        Book Your First Appointment
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {portalAppointments.map((apt) => {
                        return (
                          <div key={apt.id} className="bg-slate-50 border border-slate-200/50 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1 text-left">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-black text-slate-950">ID: {apt.id}</span>
                                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                                  apt.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
                                  apt.status === 'Completed' ? 'bg-indigo-100 text-indigo-800' :
                                  apt.status === 'Cancelled' ? 'bg-rose-100 text-rose-800' :
                                  'bg-amber-100 text-amber-800'
                                }`}>
                                  {apt.status}
                                </span>
                              </div>
                              <p className="text-xs text-slate-800 font-sans">
                                <strong>Date & Time:</strong> {apt.date} @ {apt.timeSlot}
                              </p>
                              <p className="text-xs text-slate-600 font-sans">
                                <strong>Focus:</strong> {resolveServiceObj(apt.serviceId)?.name}
                              </p>
                              <p className="text-xs text-slate-600 font-sans">
                                <strong>Consultant:</strong> {resolveDoctorObj(apt.doctorId)?.name}
                              </p>
                              {apt.reason && (
                                <p className="text-[11px] text-slate-500 font-serif leading-tight pt-1 border-t border-slate-200/50 mt-1 max-w-xl">
                                  "Reason: {apt.reason}"
                                </p>
                              )}
                            </div>

                            {/* cancel controls */}
                            {apt.status !== 'Cancelled' && apt.status !== 'Completed' && (
                              <button
                                onClick={() => handleCancelAppointment(apt.id)}
                                className="px-3.5 py-2 border border-slate-200 hover:border-rose-200 hover:bg-rose-50 text-slate-600 hover:text-rose-700 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Cancel Booking</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>

              </div>
            )}
          </div>
        )}


        {/* ==================== SCREEN 7: BLOG / HEALTH TIPS ==================== */}
        {activeView === 'blog' && (
          <div className="space-y-12 animate-fadeIn">
            <div className="text-center max-w-2xl mx-auto space-y-3 pb-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-600">CLINICAL HEALTH HUB</span>
              <h2 className="text-3xl font-bold font-sans text-slate-950">Specialist Health Insights & Tips</h2>
              <p className="text-slate-500 text-sm font-serif">
                Peer-reviewed medical journals, preventative advice parameters, and clinical study digests compiled directly by active specialist directors.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {CLINIC_BLOGS.map((blog) => (
                <div key={blog.id} className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div>
                    <img
                      src={blog.image}
                      alt={blog.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-6 space-y-3">
                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                        <span className="text-indigo-600 font-bold uppercase">{blog.category}</span>
                        <span>{blog.readTime}</span>
                      </div>
                      <h4 className="text-base font-bold text-slate-950 leading-tight font-sans hover:text-indigo-600 transition-colors">
                        {blog.title}
                      </h4>
                      <p className="text-slate-500 text-xs font-serif leading-relaxed line-clamp-3">
                        {blog.snippet}
                      </p>
                    </div>
                  </div>
                  <div className="p-6 pt-0 flex items-center justify-between text-xs border-t border-slate-50 mt-4 pt-4">
                    <span className="text-slate-400 font-semibold">{blog.date}</span>
                    <button
                      onClick={() => { setSelectedBlogPostId(blog.id); setActiveView('blog-detail'); }}
                      className="flex items-center gap-0.5 text-indigo-600 font-bold hover:text-indigo-900 uppercase tracking-widest text-[10px] cursor-pointer"
                    >
                      <span>Read Study</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SCREEN 7B: BLOG ARTICLE MAIN DETAIL READER */}
        {activeView === 'blog-detail' && (() => {
          const blog = CLINIC_BLOGS.find((b) => b.id === (selectedBlogPostId || 'blog-skin')) || CLINIC_BLOGS[0];
          return (
            <div className="max-w-3xl mx-auto space-y-8 animate-fadeIn">
              <button
                onClick={() => setActiveView('blog')}
                className="inline-flex items-center gap-1.5 text-xs text-[#002855] font-bold hover:opacity-85 uppercase tracking-wider cursor-pointer font-sans"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Return to Health Listing</span>
              </button>

              <div className="space-y-4">
                <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#002855] bg-[#98FFD9]/30 px-2.5 py-1 rounded-full inline-block">
                  {blog.category}
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#002855] font-sans tracking-tight leading-tight">
                  {blog.title}
                </h2>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 border-y border-slate-100 py-3">
                  <span>Author: <strong>{blog.author}</strong></span>
                  <span>Published: {blog.date}</span>
                  <span>Estimated: {blog.readTime}</span>
                </div>
              </div>

              <img
                src={blog.image}
                alt={blog.title}
                referrerPolicy="no-referrer"
                className="w-full h-80 object-cover rounded-3xl shadow-md"
              />

              {/* MDX Content Parser simulation block */}
              <div className="font-serif text-sm sm:text-base leading-relaxed text-slate-700 space-y-6 pt-4 border-b border-slate-200 pb-10">
                
                {/* Simulated text chunks based on seeded content */}
                {blog.content.split('\n\n').map((chunk, index) => {
                  if (chunk.startsWith('### ')) {
                    return <h3 key={index} className="text-xl font-bold font-sans text-[#002855] pt-4 leading-none">{chunk.replace('### ', '')}</h3>;
                  }
                  if (chunk.startsWith('#### ')) {
                    return <h4 key={index} className="text-sm font-bold font-sans text-slate-400 uppercase tracking-wider pt-2 leading-none">{chunk.replace('#### ', '')}</h4>;
                  }
                  if (chunk.startsWith('* ') || chunk.startsWith('1. ')) {
                    return (
                      <ul key={index} className="list-disc pl-5 space-y-2 font-serif text-slate-600">
                        {chunk.split('\n').map((li, i) => (
                          <li key={i}>{li.replace(/^(\*\s|\d+\.\s)/, '')}</li>
                        ))}
                      </ul>
                    );
                  }
                  return <p key={index}>{chunk}</p>;
                })}

              </div>

              {/* Author disclaimer panel */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex items-start gap-4 text-xs font-serif text-slate-500 leading-normal">
                <div className="p-2.5 rounded-xl bg-[#98FFD9]/20 text-[#002855] font-bold font-mono">MD</div>
                <div>
                  <strong>Medical Advisory & Editorial Notice:</strong>
                  <p className="mt-1">
                    Every article published at Aura Specialist Clinic is meticulously curated and fact-checked under our medical editorial directors. All references link strictly to pubmed clinical indexes. No material constitutes clinical diagnostics.
                  </p>
                </div>
              </div>
            </div>
          );
        })()}


        {/* ==================== SCREEN 8: CONTACT & LOCATION ==================== */}
        {activeView === 'contact' && (
          <div className="space-y-16 animate-fadeIn font-sans">
            
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#002855]">INBOUND CLINICAL COUNSEL</span>
              <h2 className="text-3xl font-bold font-sans text-[#002855]">Connect with the Medical Desk</h2>
              <p className="text-slate-500 text-sm font-serif">
                Inquire about specialist availability, clinical fees or private health directories below.
              </p>
            </div>

            {/* Split layout CONTACT BLOCK + INFO CARD */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              
              {/* Form Col Left */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-8 border border-slate-100 shadow-md space-y-6">
                <h3 className="text-lg font-bold font-sans text-[#002855]">Inquiry Submission Form</h3>
                
                {contactSuccess && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-serif flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <strong>Message Logged Successfully:</strong>
                      <p className="mt-0.5 font-sans">Our administrative nurse will review and query your credentials within 24 business hours. A simulated SMTP delivery notice has been triggered below!</p>
                    </div>
                  </div>
                )}

                {contactError && (
                  <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-serif">
                    <strong>Submission exception:</strong> {contactError}
                  </div>
                )}

                <form onSubmit={handleContactFormSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] font-bold text-slate-600 uppercase">Your Name</label>
                      <input
                        required
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Arthur Dent"
                        className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#002855]"
                      />
                    </div>
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] font-bold text-slate-600 uppercase">Primary Email</label>
                      <input
                        required
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="galaxy@example.com"
                        className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#002855]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 text-left">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">Primary Phone (Optional)</label>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+1 (555) 4242"
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#002855]"
                    />
                  </div>

                  <div className="space-y-1 text-left">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">Inquiry Message</label>
                    <textarea
                      required
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="e.g. Do you accept Blue Cross Shield premium parameters for dermatological exams?"
                      className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#002855]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#002855] hover:bg-[#001733] border border-transparent text-[#98FFD9] font-extrabold text-xs uppercase tracking-widest rounded-lg cursor-pointer transition-colors"
                  >
                    Transmit Inquiry Message
                  </button>
                </form>
              </div>

              {/* Direct Details Col Right */}
              <div className="lg:col-span-5 space-y-6 text-left text-sm font-sans text-slate-600">
                <div className="bg-[#002855] text-white rounded-3xl p-6 border border-[#001733] space-y-4">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-[#98FFD9]">Direct Contacts Desk</h4>
                  <div className="space-y-3">
                    <p className="flex items-start gap-2 text-xs">
                      <MapPin className="w-4.5 h-4.5 text-[#98FFD9] flex-shrink-0 mt-0.5" />
                      <span>742 Evergreen Terrace, Suite 100,<br />Medical Hill, NY 10021</span>
                    </p>
                    <p className="flex items-center gap-2 text-xs">
                      <Phone className="w-4.5 h-4.5 text-[#98FFD9] flex-shrink-0" />
                      <span className="font-mono text-slate-100 font-bold">+1 (555) 724-4633</span>
                    </p>
                    <p className="flex items-center gap-2 text-xs">
                      <Mail className="w-4.5 h-4.5 text-[#98FFD9] flex-shrink-0" />
                      <span className="font-mono text-slate-100">info@auraclinic.com</span>
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Office Access Hours</h4>
                  <div className="space-y-2 text-xs font-mono">
                    <p className="flex justify-between border-b pb-1.5"><span className="text-slate-400">Mon, Wed, Fri:</span> <strong className="text-slate-800">09:00 - 17:00</strong></p>
                    <p className="flex justify-between border-b pb-1.5"><span className="text-slate-400">Tue, Thu:</span> <strong className="text-slate-800">09:00 - 17:00</strong></p>
                    <p className="flex justify-between text-rose-500"><span className="text-slate-400">Sat, Sun:</span> <strong>Closed Case Office</strong></p>
                  </div>
                </div>
              </div>

            </div>

            {/* INTERACTIVE COMPREHENSIVE MAP SEGMENT */}
            <div className="space-y-6 pt-4">
              <div className="space-y-1">
                <h3 className="text-xl font-bold font-sans text-[#002855]">Campus Location & Transit Guide</h3>
                <p className="text-slate-500 text-xs font-serif max-w-xl">
                  Aura Clinic is conveniently positioned at NY Medical Hill Office Plaza. Reference transit terminals and parking maps below.
                </p>
              </div>
              <InteractiveMap />
            </div>

          </div>
        )}


        {/* ==================== SCREEN 9: STAFF PORTAL & ADMIN PANEL ==================== */}
        {activeView === 'admin' && (
          <div className="space-y-8 animate-fadeIn font-sans">
            <div className="text-center space-y-2 max-w-xl mx-auto pb-4">
              <span className="text-[10px] font-mono font-black uppercase tracking-widest text-[#002855] bg-[#98FFD9]/30 px-2.5 py-1 rounded inline-block">STAFF OPERATIONS CONSOLE</span>
              <h2 className="text-3xl font-bold font-sans text-[#002855]">Clinic Staff Dashboard</h2>
              <p className="text-slate-500 text-sm font-serif">
                Access booking registers, update slot confirmations, and export clinical schedule tables directly to physical CSV logs.
              </p>
            </div>

            {/* IF NOT AUTHENTICATED */}
            {!isAdminLoggedIn ? (
              <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-slate-100 shadow-xl space-y-6">
                <div className="text-center space-y-2 pb-2">
                  <div className="h-10 w-10 bg-[#98FFD9]/15 rounded-full flex items-center justify-center text-[#002855] mx-auto">
                    <Building className="w-5 h-5" />
                  </div>
                  <h3 className="text-md font-bold font-sans text-[#002855]">Staff Verification Key</h3>
                  <p className="text-slate-500 text-xs font-serif">
                    Authenticate utilizing the clinic staff access key below to unlock patient registers.
                  </p>
                </div>

                {adminError && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs text-center font-sans">
                    {adminError}
                  </div>
                )}

                <form onSubmit={handleAdminVerify} className="space-y-4">
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wide">Enter Staff Authorization Key</label>
                    <input
                      type="password"
                      required
                      placeholder="Use code: clinicadmin"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#002855] bg-slate-50 text-center"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#002855] hover:bg-[#001733] border border-transparent text-[#98FFD9] font-extrabold text-xs uppercase tracking-widest rounded-lg cursor-pointer transition-colors"
                  >
                    Unlock Administrative Records
                  </button>
                </form>
              </div>
            ) : (
              /* ADMIN LOGGED IN CONTROLS MODULE */
              <div className="space-y-6">
                
                {/* Admin Status Block banner */}
                <div className="bg-[#002855] text-white rounded-2xl p-6 border border-[#001733] flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-[#98FFD9]/20 border border-[#98FFD9]/30 text-[#98FFD9] rounded-full flex items-center justify-center font-bold">
                      <BarChart className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-300 uppercase leading-none block">Licensed Administrative Session</span>
                      <strong className="text-sm font-sans text-[#98FFD9] block pb-0.5">Staff Coordinator Suite Active</strong>
                    </div>
                  </div>
                  
                  {/* Actions row */}
                  <div className="flex items-center gap-2">
                    <a
                      id="export-csv-btn"
                      href="/api/admin/export"
                      download="aura_appointments_clinical.csv"
                      className="px-4 py-2 bg-[#98FFD9] hover:bg-[#85edd0] text-[#002855] font-sans text-xs font-extrabold uppercase tracking-wider rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export to CSV Excel Log</span>
                    </a>
                    <button
                      onClick={() => { setIsAdminLoggedIn(false); setAdminPassword(''); triggerToast("Administrative logout complete."); }}
                      className="px-3 py-2 bg-[#001733] hover:bg-[#001024] text-slate-300 hover:text-white rounded-lg text-[10px] font-mono uppercase border border-[#001024] cursor-pointer"
                    >
                      Lock Console
                    </button>
                  </div>
                </div>

                {/* Filter and query criteria desk */}
                <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                  
                  {/* Doctor Match */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Filter Clinician</span>
                    <select
                      value={adminFilterDoctor}
                      onChange={(e) => setAdminFilterDoctor(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#002855]"
                    >
                      <option value="all">Display All Specialists</option>
                      <option value="dr-vance">Dr. Sarah Vance</option>
                      <option value="dr-chen">Dr. Arthur Chen</option>
                      <option value="dr-karim">Dr. Amira Karim</option>
                    </select>
                  </div>

                  {/* Status */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Filter Appointment Status</span>
                    <select
                      value={adminFilterStatus}
                      onChange={(e) => setAdminFilterStatus(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#002855]"
                    >
                      <option value="all">All Status Modes</option>
                      <option value="Pending">Pending Approvals</option>
                      <option value="Confirmed">Confirmed Slots</option>
                      <option value="Completed">Completed Exams</option>
                      <option value="Cancelled">Cancelled Sessions</option>
                    </select>
                  </div>

                  {/* Query Date */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Filter Specific Date</span>
                    <input
                      type="date"
                      value={adminFilterDate}
                      onChange={(e) => setAdminFilterDate(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#002855]"
                    />
                  </div>

                  {/* Text search query */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Search Patient Desk</span>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Johnathan, patient@example..."
                        value={adminSearchQuery}
                        onChange={(e) => setAdminSearchQuery(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg pl-8 pr-2 py-1.5 text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#002855]"
                      />
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    </div>
                  </div>

                </div>

                {/* Main Table grid database lists */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden">
                  
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#002855] font-sans flex items-center gap-2">
                      <span>Clinical Booking Register Journal</span>
                      <span className="text-xs bg-[#98FFD9]/20 text-[#002855] px-2 py-0.5 rounded-full font-mono font-bold">
                        {adminAppointments.length} Entries
                      </span>
                    </h3>
                    <button
                      onClick={fetchAdminData}
                      className="text-[11px] font-mono font-bold text-[#002855] hover:opacity-85 flex items-center gap-1 cursor-pointer"
                    >
                      Refresh Server Memory
                    </button>
                  </div>

                  {/* Table Element (Highly WCAG compliant and scroll responsive) */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs min-w-[700px]">
                      <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-mono text-[9px] border-b border-slate-100">
                        <tr>
                          <th className="px-5 py-3">Book ID / Patient</th>
                          <th className="px-4 py-3">Focus Specialty / Doctor</th>
                          <th className="px-4 py-3">Scheduled Slot</th>
                          <th className="px-4 py-3">Audit Status</th>
                          <th className="px-4 py-3 text-right">Coordinate Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-sans text-slate-700">
                        {adminAppointments
                          .filter((apt) => {
                            if (adminFilterDoctor !== 'all' && apt.doctorId !== adminFilterDoctor) return false;
                            if (adminFilterStatus !== 'all' && apt.status !== adminFilterStatus) return false;
                            if (adminFilterDate && apt.date !== adminFilterDate) return false;
                            if (adminSearchQuery) {
                              const qCount = adminSearchQuery.toLowerCase();
                              return apt.patientName.toLowerCase().includes(qCount) || 
                                     apt.patientEmail.toLowerCase().includes(qCount) || 
                                     apt.id.toLowerCase().includes(qCount);
                            }
                            return true;
                          })
                          .map((apt) => (
                            <tr key={apt.id} className="hover:bg-slate-50/50">
                              <td className="px-5 py-3.5">
                                <div className="space-y-0.5">
                                  <strong className="block text-slate-950 font-bold">{apt.patientName} (Age {apt.patientAge})</strong>
                                  <span className="block text-[10px] font-mono text-slate-400 font-medium">{apt.patientEmail} • {apt.patientPhone}</span>
                                  <span className="inline-block text-[9px] font-mono text-slate-500">ID: {apt.id} • Posted: {new Date(apt.createdAt).toLocaleDateString()}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="space-y-0.5">
                                  <strong className="block text-slate-800 text-xs">{resolveServiceObj(apt.serviceId)?.name}</strong>
                                  <span className="block text-[10px] text-[#002855] font-medium font-serif leading-none">Under: {resolveDoctorObj(apt.doctorId)?.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="space-y-0.5">
                                  <strong className="block text-emerald-700 font-mono text-sm leading-none">{apt.date}</strong>
                                  <span className="block text-[10px] text-slate-500 font-semibold uppercase leading-none">Hour: {apt.timeSlot}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider inline-block ${
                                  apt.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
                                  apt.status === 'Completed' ? 'bg-indigo-100 text-indigo-800' :
                                  apt.status === 'Cancelled' ? 'bg-rose-100 text-rose-800' :
                                  'bg-amber-100 text-amber-800'
                                }`}>
                                  {apt.status}
                                </span>
                              </td>
                              <td className="px-4 py-3.5 text-right space-y-1">
                                <div className="flex justify-end gap-1.5 flex-wrap">
                                  <button
                                    onClick={() => handleUpdateAptStatus(apt.id, 'Confirmed')}
                                    className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer"
                                    title="Confirm appointment reservation link"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    onClick={() => handleUpdateAptStatus(apt.id, 'Completed')}
                                    className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer"
                                    title="Mark patient exam as Completed"
                                  >
                                    Complete
                                  </button>
                                  <button
                                    onClick={() => handleUpdateAptStatus(apt.id, 'Cancelled')}
                                    className="px-2 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded text-[9px] font-bold uppercase tracking-wider cursor-pointer"
                                    title="Mark slot as cancelled"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>

                </div>

                {/* Contact Submissions list panel */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden mt-4 p-6 space-y-4">
                  <h3 className="text-sm font-bold font-sans text-[#002855] border-b pb-2 mb-2">Inbound Patient Inquiries Desk</h3>
                  {adminContacts.length === 0 ? (
                    <p className="text-xs text-slate-400 font-serif text-center">No contact inquiries saved currently on server.</p>
                  ) : (
                    <div className="space-y-3">
                      {adminContacts.map((c) => (
                        <div key={c.id} className="bg-slate-50 border border-slate-150 p-3 rounded-xl flex items-start justify-between gap-4">
                          <div className="space-y-1 text-left">
                            <div className="flex items-center gap-2">
                              <strong className="text-xs font-bold text-slate-950">{c.name}</strong>
                              <span className="text-[10px] text-slate-400 font-mono">{c.email} | {c.phone}</span>
                            </div>
                            <p className="text-xs text-slate-700 font-serif">"{c.message}"</p>
                            <span className="block text-[9px] font-mono text-slate-400">Received: {new Date(c.createdAt).toLocaleString()}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${c.status === 'New' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'}`}>
                            {c.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>
        )}

      </main>

      {/* Primary Footer Section */}
      <Footer setActiveView={setActiveView} />

      {/* Real-time Resend API Simulated Delivery Slider Outbox Console */}
      <NotificationConsole />
    </div>
  );
}
