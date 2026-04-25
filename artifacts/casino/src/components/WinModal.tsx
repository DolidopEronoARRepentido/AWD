import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { playWinSound } from "@/lib/winSound";

export function WinModal({
  payout,
  onClose,
}: {
  payout: number;
  onClose: () => void;
}) {
  const [displayedPayout, setDisplayedPayout] = useState(0);

  useEffect(() => {
    playWinSound();
    const duration = 1000;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setDisplayedPayout(payout * easeOutQuart);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayedPayout(payout);
      }
    };

    requestAnimationFrame(animate);

    const timer = setTimeout(() => {
      onClose();
    }, 4500);

    return () => clearTimeout(timer);
  }, [payout, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-auto">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,215,0,0.4)_0%,transparent_70%)] animate-pulse" />

      {/* Confetti */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(80)].map((_, i) => {
          const colors = ['#FFD700', '#FF1744', '#FF4FA3', '#00E5FF', '#00FF88'];
          const color = colors[Math.floor(Math.random() * colors.length)];
          const left = Math.random() * 100;
          const delay = Math.random() * 0.5;
          const duration = 2 + Math.random() * 1;
          return (
            <div
              key={i}
              className="absolute w-3 h-3 animate-confetti-heavy"
              style={{
                left: `${left}%`,
                top: '-5%',
                backgroundColor: color,
                animationDelay: `${delay}s`,
                animationDuration: `${duration}s`,
              }}
            />
          );
        })}
      </div>

      {/* Sparkles */}
      <div className="absolute inset-0 pointer-events-none">
         {[...Array(20)].map((_, i) => (
            <div
              key={`sparkle-${i}`}
              className="absolute w-2 h-2 bg-white rounded-full animate-ping"
              style={{
                left: `${30 + Math.random() * 40}%`,
                top: `${30 + Math.random() * 40}%`,
                animationDelay: `${Math.random() * 2}s`,
                boxShadow: '0 0 10px #fff, 0 0 20px #FFD700'
              }}
            />
         ))}
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center animate-win-entrance text-center">
        <h2 className="text-7xl md:text-9xl font-black uppercase tracking-tighter mb-4"
            style={{
              background: 'linear-gradient(to bottom, #FFD700, #FF4FA3)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 30px rgba(255,79,163,0.8))'
            }}>
          ¡GANASTE!
        </h2>
        
        <div className="text-5xl md:text-7xl font-black text-[#00FF88] mb-12 drop-shadow-[0_0_20px_rgba(0,255,136,0.8)]">
          +${displayedPayout.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>

        <Button
          onClick={onClose}
          className="text-2xl font-black h-16 px-12 rounded-full border-none text-white shadow-[0_0_30px_rgba(255,79,163,0.6)] hover:shadow-[0_0_50px_rgba(255,215,0,0.8)] hover:scale-105 transition-all duration-300"
          style={{
            background: 'linear-gradient(135deg, #FF4FA3, #FFD700)',
          }}
        >
          Seguir Jugando
        </Button>
      </div>
    </div>
  );
}