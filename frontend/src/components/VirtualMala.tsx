import { motion } from 'framer-motion';

interface VirtualMalaProps {
  currentBead: number; // 0..107
  completedMalas: number;
  animateOnComplete: boolean;
}

export function VirtualMala({ currentBead, completedMalas, animateOnComplete }: VirtualMalaProps) {
  const totalBeads = 108;
  const radius = 112;
  const center = 130;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[260px] h-[260px]">
        <svg viewBox="0 0 260 260" className="w-full h-full">
          {/* Subtle inner ring */}
          <circle
            cx={center}
            cy={center}
            r={radius - 14}
            fill="none"
            stroke="#E8A34B"
            strokeOpacity="0.25"
            strokeWidth="1"
          />
          {Array.from({ length: totalBeads }).map((_, i) => {
            const angle = (i / totalBeads) * Math.PI * 2 - Math.PI / 2;
            const x = center + radius * Math.cos(angle);
            const y = center + radius * Math.sin(angle);
            const isDone = i < currentBead;
            const isCurrent = i === currentBead;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={isCurrent ? 4.2 : 2.5}
                fill={isCurrent ? '#803D45' : isDone ? '#E8A34B' : '#D98BA0'}
                fillOpacity={isCurrent || isDone ? 1 : 0.35}
              />
            );
          })}
          {/* Meru bead at top */}
          <circle cx={center} cy={center - radius - 8} r={5} fill="#28665B" />
        </svg>

        <motion.div
          key={completedMalas}
          initial={animateOnComplete ? { scale: 0.92, opacity: 0.7 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none"
        >
          <span className="text-xs uppercase tracking-wider text-[#803D45]/80 font-medium">
            Mala Progress
          </span>
          <span className="text-3xl font-bold text-[#803D45]">{currentBead} / 108</span>
          <span className="text-xs text-[#28665B] font-semibold mt-1">
            {completedMalas} {completedMalas === 1 ? 'Mala' : 'Malas'} Completed
          </span>
        </motion.div>
      </div>
    </div>
  );
}
