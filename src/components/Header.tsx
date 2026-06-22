import { useState } from 'react';
import { Menu, X, Landmark, Bone, Heart, Calendar, Lock, BookOpen, Layers } from 'lucide-react';

interface HeaderProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

export default function Header({ activeView, setActiveView }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    { id: 'home', label: 'Home', icon: Landmark },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'doctors', label: 'Our Specialists', icon: Bone },
    { id: 'blog', label: 'Health Hub', icon: BookOpen },
    { id: 'portal', label: 'Patient Portal', icon: Lock },
    { id: 'contact', label: 'Contact', icon: Heart },
  ];

  const handleNavClick = (id: string) => {
    setActiveView(id);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header id="site-header" className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-100/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Clinic Brand Identity */}
          <div
            id="brand-logo-trigger"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <span className="p-2.5 bg-[#002855] text-[#98FFD9] rounded-lg group-hover:bg-[#001f42] shadow-sm transition-colors">
              <Heart className="w-5 h-5 fill-current" />
            </span>
            <div>
              <h1 className="text-sm font-extrabold text-[#002855] uppercase tracking-widest leading-none">AURA</h1>
              <span className="text-[9px] font-mono font-semibold text-slate-400 uppercase tracking-wider">Specialist Clinic</span>
            </div>
          </div>

          {/* Desktop Accessible Navigation Rail */}
          <nav id="desktop-nav" aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id || 
                (item.id === 'doctors' && activeView === 'doctor-detail') ||
                (item.id === 'blog' && activeView === 'blog-detail');
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-4 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                    isActive 
                      ? 'bg-[#002855] text-white font-bold' 
                      : 'text-slate-600 hover:text-[#002855] hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Core Call to Actions */}
          <div className="hidden md:flex items-center gap-3">
            {/* Quick Admin view shortcut link */}
            <button
              id="header-admin-hub-link"
              onClick={() => handleNavClick('admin')}
              className={`px-3 py-1.5 border border-slate-200 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeView === 'admin' 
                  ? 'bg-blue-50 text-[#002855] border-[#002855]/30' 
                  : 'text-slate-400 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              Clinical Hub
            </button>
            <button
              id="header-quick-book-cta"
              onClick={() => handleNavClick('book')}
              className="px-5 py-2.5 bg-[#98FFD9] hover:bg-[#7afac9] text-[#002855] rounded-full text-xs font-bold uppercase tracking-widest font-sans transition-all duration-200 cursor-pointer shadow-sm shadow-[#002855]/10 border border-[#85edd0]"
            >
              Book Consultation
            </button>
          </div>

          {/* Mobile Hamburguer Toggle Button */}
          <div className="md:hidden flex items-center gap-2">
            <button
              id="header-mobile-admin-shortcut"
              onClick={() => handleNavClick('admin')}
              className="p-1 px-2 border border-slate-200 rounded text-[9px] font-mono text-slate-500"
            >
              Hub
            </button>
            <button
              id="mobile-menu-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Open clinical navigation"
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-50 relative cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Accessible Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div id="mobile-nav-panel" className="md:hidden border-t border-slate-100 bg-white/98 backdrop-blur-md absolute top-20 left-0 w-full shadow-lg p-5 flex flex-col gap-3">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-nav-${item.id}`}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-[#002855] text-white font-bold' 
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          
          <div className="h-px bg-slate-100 my-2" />

          <button
            id="mobile-quick-book-cta"
            onClick={() => handleNavClick('book')}
            className="w-full text-center py-4 bg-[#98FFD9] hover:bg-[#85edd0] text-[#002855] rounded-xl font-extrabold uppercase tracking-widest text-xs transition-transform transform active:scale-95 cursor-pointer border border-[#85edd0]"
          >
            Book Appointment
          </button>
        </div>
      )}

    </header>
  );
}
