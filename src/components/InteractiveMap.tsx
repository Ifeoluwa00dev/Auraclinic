import { useState } from 'react';
import { MapPin, Compass, Car, Train, Building, Info, CheckCircle } from 'lucide-react';

export default function InteractiveMap() {
  const [selectedPin, setSelectedPin] = useState<'clinic' | 'parking' | 'transit'>('clinic');

  const locations = {
    clinic: {
      title: "Aura Clinic Plaza - Suite 100",
      description: "Located on the ground floor of the Medical Hill Office Plaza. Main entrance features a glass vestibule equipped with direct tactile entries, automatic double doors, and private check-ins.",
      landmark: "Opposite the Medical Hill Fountain Park",
      accessibility: "Fully ADA wheelchair accessible front sidewalk ramp"
    },
    parking: {
      title: "Reserved Patients Parking Deck",
      description: "Ample complimentary reserved parking is located in Deck C, levels 1 & 2. Please validate your clinical token at our check-in desk to receive complimentary 4-hour parking clearance.",
      landmark: "Adjacent parking entrance behind the Medical Tower",
      accessibility: "Dedicated electric vehicle supercharging and wider van accessible slots"
    },
    transit: {
      title: "Lexington Avenue Transit Line (A-5)",
      description: "The clinic is easily accessed via city bus express route M-14 or Metro link subway Green Line 6, stopping directly at the Medical Hill Central Station platform.",
      landmark: "2-minute gentle walk from Subway Exit 4",
      accessibility: "Tactile paving trail from subway escalator straight to our private gate"
    }
  };

  return (
    <div id="interactive-map-root" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white rounded-2xl p-6 border border-slate-100 shadow-xl overflow-hidden">
      
      {/* SVG Interactive Map Left Container */}
      <div className="lg:col-span-7 flex flex-col justify-between bg-slate-950 p-6 rounded-xl border border-slate-900 relative min-h-[340px]">
        
        {/* Dynamic Controls Over laid */}
        <div className="z-10 bg-slate-950/80 backdrop-blur-md p-3 rounded-lg border border-slate-800/80 flex flex-wrap gap-2 items-center justify-between mb-4">
          <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Interactive Campus Area Map</span>
          <div className="flex gap-1.5">
            <button
              id="map-btn-clinic"
              onClick={() => setSelectedPin('clinic')}
              className={`px-3 py-1 rounded text-[11px] font-medium font-sans transition-all duration-200 ${
                selectedPin === 'clinic' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              The Clinic
            </button>
            <button
              id="map-btn-parking"
              onClick={() => setSelectedPin('parking')}
              className={`px-3 py-1 rounded text-[11px] font-medium font-sans transition-all duration-200 ${
                selectedPin === 'parking' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Patient Parking
            </button>
            <button
              id="map-btn-transit"
              onClick={() => setSelectedPin('transit')}
              className={`px-3 py-1 rounded text-[11px] font-medium font-sans transition-all duration-200 ${
                selectedPin === 'transit' ? 'bg-teal-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Transit Stops
            </button>
          </div>
        </div>

        {/* Bespoke Interactive Campus SVG Design */}
        <div className="flex-1 flex items-center justify-center relative py-4">
          <svg
            id="campus-svg-map"
            viewBox="0 0 500 280"
            className="w-full h-full max-h-[240px] text-slate-700 select-none"
          >
            {/* Background Block Grid Lines */}
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#ffffff10" strokeWidth="0.5" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#grid)" className="rounded" />

            {/* Roads & Pathways */}
            <path d="M 0 140 H 500" stroke="#1e293b" strokeWidth="32" strokeLinecap="round" />
            <path d="M 280 0 V 280" stroke="#1e293b" strokeWidth="24" strokeLinecap="round" />
            <text x="30" y="145" fill="#475569" className="font-mono text-[9px] tracking-widest text-slate-500 uppercase">Evergreen Terrace Blvd</text>
            <text x="290" y="40" fill="#475569" className="font-mono text-[9px] tracking-widest text-slate-500 uppercase rotate-90 origin-top-left">Medical Hill Way</text>

            {/* Neighborhood Blocks */}
            {/* 1. Medical Hill Plaza Building */}
            <rect x="50" y="30" width="160" height="70" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
            <text x="65" y="65" fill="#f8fafc" className="font-sans font-semibold text-[10px]">Medical Office Plaza</text>
            <text x="65" y="80" fill="#94a3b8" className="font-sans text-[8px]">East Wing • Ground FL</text>

            {/* 2. Patient Parking Deck Lot */}
            <rect x="330" y="30" width="130" height="70" rx="6" fill="#022c22" stroke="#064e3b" strokeWidth="1.5" />
            <text x="345" y="65" fill="#34d399" className="font-sans font-semibold text-[10px]">Reserved Parking Deck C</text>
            <text x="345" y="80" fill="#a7f3d0" className="font-sans text-[8px]">Levels 1 & 2 • Free Patient Access</text>

            {/* 3. Transit Hub Subway Platform */}
            <rect x="50" y="180" width="160" height="60" rx="6" fill="#115e59" stroke="#134e4a" strokeWidth="1.5" />
            <text x="65" y="210" fill="#ccfbf1" className="font-sans font-semibold text-[10px]">Medical Central Station</text>
            <text x="65" y="225" fill="#99f6e4" className="font-sans text-[8px]">Green Subway Line 6 Stop</text>

            {/* Interactive Overlay Map Pins & Active Beacons */}
            {/* PIN 1: CLINIC */}
            <g
              id="svg-pin-clinic"
              className="cursor-pointer group"
              onClick={() => setSelectedPin('clinic')}
            >
              <circle cx="160" cy="70" r="16" fill={selectedPin === 'clinic' ? '#4f46e5' : '#1e1b4b'} className="transition-all duration-300" />
              <circle cx="160" cy="70" r="8" fill="#c7d2fe" />
              {selectedPin === 'clinic' && (
                <circle cx="160" cy="70" r="24" fill="none" stroke="#4f46e5" strokeWidth="1.5" className="animate-ping" />
              )}
            </g>

            {/* PIN 2: PARKING */}
            <g
              id="svg-pin-parking"
              className="cursor-pointer group"
              onClick={() => setSelectedPin('parking')}
            >
              <circle cx="395" cy="65" r="16" fill={selectedPin === 'parking' ? '#059669' : '#064e3b'} className="transition-all duration-300" />
              <circle cx="395" cy="65" r="8" fill="#a7f3d0" />
              {selectedPin === 'parking' && (
                <circle cx="395" cy="65" r="24" fill="none" stroke="#059669" strokeWidth="1.5" className="animate-ping" />
              )}
            </g>

            {/* PIN 3: TRANSIT */}
            <g
              id="svg-pin-transit"
              className="cursor-pointer group"
              onClick={() => setSelectedPin('transit')}
            >
              <circle cx="130" cy="210" r="16" fill={selectedPin === 'transit' ? '#0d9488' : '#115e59'} className="transition-all duration-300" />
              <circle cx="130" cy="210" r="8" fill="#99f6e4" />
              {selectedPin === 'transit' && (
                <circle cx="130" cy="210" r="24" fill="none" stroke="#0d9488" strokeWidth="1.5" className="animate-ping" />
              )}
            </g>
          </svg>
        </div>

        {/* Subtle coordinate line mapping */}
        <div className="flex justify-between text-[9px] font-mono text-slate-500 border-t border-slate-900 pt-3">
          <span>LAT: 40.7644° N</span>
          <span>LNG: -73.9626° W</span>
          <span>ELEV: 84 FT</span>
        </div>
      </div>

      {/* Dynamic Detail Card Right Container */}
      <div className="lg:col-span-5 flex flex-col justify-between">
        <div id="pin-detail-box" className="flex-1 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-4">
            <span className={`p-3 rounded-xl inline-flex ${
              selectedPin === 'clinic' ? 'bg-indigo-50 text-indigo-600' :
              selectedPin === 'parking' ? 'bg-emerald-50 text-emerald-600' :
              'bg-teal-50 text-teal-600'
            }`}>
              {selectedPin === 'clinic' ? <Building className="w-6 h-6" /> :
               selectedPin === 'parking' ? <Car className="w-6 h-6" /> :
               <Train className="w-6 h-6" />}
            </span>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Selected Location</span>
              <h4 className="text-lg font-bold text-slate-900 font-sans">{locations[selectedPin].title}</h4>
            </div>
          </div>

          <p className="text-slate-600 text-sm leading-relaxed mb-6 font-serif">
            {locations[selectedPin].description}
          </p>

          <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6">
            <div className="flex items-start gap-2.5 text-xs">
              <Compass className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-800">Visual Landmark:</strong>
                <p className="text-slate-600">{locations[selectedPin].landmark}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-xs border-t border-slate-200/50 pt-2.5">
              <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-800">Accessibility Access:</strong>
                <p className="text-slate-600">{locations[selectedPin].accessibility}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Helpful navigation indicator button */}
        <a
          id="get-directions-btn"
          href="https://maps.google.com/?q=40.7644,-73.9626"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full text-center block px-4 py-3 bg-slate-950 text-white rounded-xl font-semibold text-xs uppercase tracking-wider hover:bg-indigo-900 transition-colors cursor-pointer"
        >
          Open In Apple / Google Maps
        </a>
      </div>

    </div>
  );
}
