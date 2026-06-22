import { motion } from 'motion/react';

export default function HeartbeatLine() {
  return (
    <div id="heartbeat-container" className="relative w-full h-24 overflow-hidden rounded-xl bg-slate-950/20 backdrop-blur-sm border border-slate-900/10 flex items-center justify-center p-4">
      <svg
        id="heartbeat-svg"
        viewBox="0 0 400 100"
        className="w-full h-full max-w-xl text-emerald-400 stroke-2 fill-none stroke-current"
      >
        {/* Static Background Grid Lines */}
        <line x1="0" y1="50" x2="400" y2="50" stroke="#0f172a" strokeWidth="0.5" strokeDasharray="3 3" />
        <line x1="100" y1="0" x2="100" y2="100" stroke="#0f172a" strokeWidth="0.5" strokeDasharray="3 3" />
        <line x1="200" y1="0" x2="200" y2="100" stroke="#0f172a" strokeWidth="0.5" strokeDasharray="3 3" />
        <line x1="300" y1="0" x2="300" y2="100" stroke="#0f172a" strokeWidth="0.5" strokeDasharray="3 3" />

        {/* Animated Lead Heartbeat Path */}
        <motion.path
          id="heartbeat-live-path"
          d="M 0 50 L 120 50 L 130 35 L 140 65 L 150 10 L 160 90 L 170 45 L 180 55 L 190 50 L 400 50"
          initial={{ pathLength: 0, opacity: 0.2 }}
          animate={{
            pathLength: [0, 1],
            opacity: [0.2, 1, 1, 0.2]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Following Light Pulse Dot */}
        <motion.circle
          id="heartbeat-pulse-dot"
          r="4"
          fill="#10b981"
          className="shadow-md shadow-emerald-400"
          animate={{
            cx: [0, 120, 130, 140, 150, 160, 170, 180, 190, 400],
            cy: [50, 50, 35, 65, 10, 90, 45, 55, 50, 50],
            opacity: [0, 1, 1, 1, 1, 1, 1, 1, 0]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </svg>
      <div className="absolute right-4 bottom-2 text-[10px] font-mono tracking-wider uppercase text-emerald-400/80 bg-slate-950/40 px-2 py-0.5 rounded-sm border border-emerald-500/20">
        Clinical EKG Feed • Active
      </div>
    </div>
  );
}
