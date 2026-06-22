import { Heart, Mail, Phone, MapPin, ExternalLink, Calendar } from 'lucide-react';

interface FooterProps {
  setActiveView: (view: string) => void;
}

export default function Footer({ setActiveView }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="site-footer" className="bg-slate-950 text-slate-300 border-t border-slate-900 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-slate-900 border border-emerald-500/20 text-emerald-400 rounded-xl">
                <Heart className="w-5 h-5 fill-current" />
              </span>
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-widest leading-none">AURA</h3>
                <span className="text-[9px] font-mono font-semibold text-emerald-400/80 uppercase tracking-wider">Specialist Clinic</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-serif">
              An elite multidisciplinary healthcare practice. We integrate advanced clinical dermatology, biological cosmetic dentistry, and proactive preventive medicine into a flawless patient experience.
            </p>
            <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
              Lic. #MD-88092-A2 • Clinical Registry
            </div>
          </div>

          {/* Quick Links Col */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4">Practice Focus</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => { setActiveView('services'); window.scrollTo(0,0); }} className="hover:text-emerald-400 font-medium transition-colors cursor-pointer">
                  Preventive Health Assessments
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveView('services'); window.scrollTo(0,0); }} className="hover:text-emerald-400 font-medium transition-colors cursor-pointer">
                  Dermatological Screenings
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveView('services'); window.scrollTo(0,0); }} className="hover:text-emerald-400 font-medium transition-colors cursor-pointer">
                  Aesthetic Dental Crowns & Prophylaxis
                </button>
              </li>
              <li>
                <button onClick={() => { setActiveView('services'); window.scrollTo(0,0); }} className="hover:text-emerald-400 font-medium transition-colors cursor-pointer">
                  Cardiovascular Risk Assessments
                </button>
              </li>
            </ul>
          </div>

          {/* Clinic Hours Info */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4">Patient Office Hours</h4>
            <div className="space-y-3.5 text-xs text-slate-400 font-mono">
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span>Mon • Wed • Fri</span>
                <span className="text-slate-100 font-semibold">09:00 - 17:00</span>
              </div>
              <div className="flex justify-between border-b border-slate-900 pb-1.5">
                <span>Tue • Thu</span>
                <span className="text-slate-100 font-semibold">09:00 - 17:00</span>
              </div>
              <div className="flex justify-between">
                <span>Sat • Sun</span>
                <span className="text-rose-400 uppercase font-semibold">Closed Cases</span>
              </div>
              <p className="text-[10px] text-emerald-400/80 font-sans leading-normal">
                * Our trauma hotdesk and emergency advice portals are accessible 24/7 for registered patients.
              </p>
            </div>
          </div>

          {/* Core Contacts info */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-bold uppercase tracking-widest mb-4">Primary Desk</h4>
            <div className="space-y-3 text-xs">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">742 Evergreen Terrace, Suite 100,<br />Medical Hill, NY 10021</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="font-mono text-slate-100 font-semibold">+1 (555) 724-4633</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="font-mono text-slate-100">care@auraclinic.com</span>
              </p>
            </div>
          </div>

        </div>

        {/* Lower row details & Legal Disclaimers */}
        <div className="border-t border-slate-900 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            <p>© {currentYear} Aura Medical specialist Group. All clinical rights reserved.</p>
            <p className="mt-1 font-serif text-slate-600 leading-normal">
              Disclaimer: Aura Specialist Clinic website holds non-interactive educational guides. Information published is not equivalent to direct primary care consultation.
            </p>
          </div>
          <div className="flex flex-wrap gap-5">
            <button onClick={() => { setActiveView('contact'); window.scrollTo(0,0); }} className="hover:text-emerald-400 font-semibold transition-colors cursor-pointer">
              Privacy & HIPAA Notice
            </button>
            <button onClick={() => { setActiveView('contact'); window.scrollTo(0,0); }} className="hover:text-emerald-400 font-semibold transition-colors cursor-pointer">
              Clinical Consent Charter
            </button>
            <button onClick={() => { setActiveView('admin'); window.scrollTo(0,0); }} className="hover:text-emerald-400 font-mono font-bold transition-colors cursor-pointer">
              Staff Portal Log
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
