import { useEffect, useRef, useState } from 'react';

const TOTAL = 38;
const NUMBERS: number[] = Array.from({ length: TOTAL }, (_, i) => i + 1);
const PICKABLE = new Set([3, 6, 9, 12, 15]);
const RED_NUMBERS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const APS = 360 / TOTAL;

function colorFor(n: number): string {
  if (PICKABLE.has(n)) return '#FFD700';
  return RED_NUMBERS.has(n) ? '#C0392B' : '#1a1a1a';
}
function textColorFor(n: number): string {
  return PICKABLE.has(n) ? '#000' : '#fff';
}

export function RouletteWheel({
  spinning,
  winningNumber,
  pickedNumbers,
}: {
  spinning: boolean;
  winningNumber: number | null;
  pickedNumbers: number[];
}) {
  const [wheelRotation, setWheelRotation] = useState(0);
  const [ballRotation, setBallRotation] = useState(0);
  const lastWinning = useRef<number | null>(null);
  const lastSpinning = useRef<boolean>(false);

  // 1) Cuando arranca a girar (sin saber aún el número), girar libremente.
  useEffect(() => {
    if (spinning && !lastSpinning.current) {
      setWheelRotation(prev => prev + 360 * 6);
      setBallRotation(prev => prev - 360 * 9);
    }
    lastSpinning.current = spinning;
  }, [spinning]);

  // 2) Cuando llega el número ganador, ajustar la rotación final para que
  //    el segmento del número ganador quede exactamente bajo el puntero (arriba).
  useEffect(() => {
    if (winningNumber !== null && winningNumber !== lastWinning.current) {
      const index = NUMBERS.indexOf(winningNumber);
      if (index !== -1) {
        // Centro del segmento i (sin rotación) está en el ángulo (i*APS - 90)°.
        // Queremos: (i*APS - 90 + R) ≡ -90 (mod 360)  →  R mod 360 = (-i*APS) mod 360.
        const baseTarget = ((-index * APS) % 360 + 360) % 360;
        setWheelRotation(prev => {
          const currentMod = ((prev % 360) + 360) % 360;
          let delta = baseTarget - currentMod;
          if (delta < 0) delta += 360;
          // mínimo 4 vueltas extra para que se vea girar
          return prev + 360 * 4 + delta;
        });
        setBallRotation(prev => prev - 360 * 6);
      }
      lastWinning.current = winningNumber;
    }
    if (winningNumber === null) lastWinning.current = null;
  }, [winningNumber]);

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="absolute inset-0 bg-[#FFD700]/30 blur-[80px] rounded-full pointer-events-none" />

      {/* Pointer at top */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[28px] border-t-[#FFD700] z-30 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]" />

      <div
        className="relative w-[300px] h-[300px] md:w-[360px] md:h-[360px] rounded-full shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_50px_rgba(255,215,0,0.3)] overflow-hidden p-3"
        style={{ background: 'linear-gradient(135deg, #2a1a05, #0a0502)' }}
      >
        {/* Outer rim */}
        <div
          className="absolute inset-0 rounded-full z-20 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at center, transparent 64%, #FFD700 65%, #B8860B 100%)',
            WebkitMask: 'radial-gradient(circle at center, transparent 64%, black 65%)',
          }}
        />

        <div
          className="w-full h-full relative rounded-full z-10"
          style={{
            transition: spinning
              ? 'transform 4s cubic-bezier(0.15, 0.6, 0.2, 1)'
              : 'transform 1.5s cubic-bezier(0.2, 0.7, 0.3, 1)',
            transform: `rotate(${wheelRotation}deg)`,
          }}
        >
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <defs>
              <radialGradient id="centerGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFD700" />
                <stop offset="70%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#5b3d00" />
              </radialGradient>
              <filter id="numShadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow dx="0" dy="0.5" stdDeviation="0.4" floodOpacity="0.9" />
              </filter>
            </defs>

            <circle cx="100" cy="100" r="98" fill="#0a0a0a" />

            <g transform="translate(100 100)">
              {NUMBERS.map((num, i) => {
                const startAngle = i * APS - 90 - APS / 2;
                const endAngle = startAngle + APS;
                const startRad = (startAngle * Math.PI) / 180;
                const endRad = (endAngle * Math.PI) / 180;
                const r = 95;
                const x1 = r * Math.cos(startRad);
                const y1 = r * Math.sin(startRad);
                const x2 = r * Math.cos(endRad);
                const y2 = r * Math.sin(endRad);
                const labelAngle = (startAngle + endAngle) / 2;
                const labelRad = (labelAngle * Math.PI) / 180;
                const labelR = 80;
                const lx = labelR * Math.cos(labelRad);
                const ly = labelR * Math.sin(labelRad);
                const isPicked = pickedNumbers.includes(num);
                return (
                  <g key={num}>
                    <path
                      d={`M 0 0 L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
                      fill={colorFor(num)}
                      stroke={isPicked ? '#FFFFFF' : '#FFD70066'}
                      strokeWidth={isPicked ? 1.4 : 0.3}
                    />
                    <text
                      x={lx}
                      y={ly}
                      fontSize="6"
                      fontWeight="900"
                      fill={textColorFor(num)}
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform={`rotate(${labelAngle + 90} ${lx} ${ly})`}
                      fontFamily="'Orbitron', system-ui, sans-serif"
                      filter="url(#numShadow)"
                    >
                      {num}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Center hub */}
            <circle cx="100" cy="100" r="28" fill="url(#centerGradient)" stroke="#5b3d00" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="14" fill="#1a1a1a" stroke="#FFD700" strokeWidth="1" />
            <text x="100" y="100" fontSize="7" fontWeight="900" fill="#FFD700" textAnchor="middle" dominantBaseline="central" fontFamily="'Orbitron', system-ui, sans-serif">
              VIP
            </text>

            {/* Spokes */}
            <g transform="translate(100 100)">
              {[...Array(8)].map((_, i) => (
                <line key={`spoke-${i}`} x1="0" y1="-28" x2="0" y2="-58" stroke="#FFD700" strokeWidth="0.8" transform={`rotate(${i * 45})`} opacity="0.7" />
              ))}
            </g>
          </svg>
        </div>

        {/* Ball */}
        <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
          <div
            className="w-[88%] h-[88%] rounded-full relative"
            style={{
              transition: spinning
                ? 'transform 4s cubic-bezier(0.15, 0.6, 0.2, 1)'
                : 'transform 1.5s cubic-bezier(0.2, 0.7, 0.3, 1)',
              transform: `rotate(${ballRotation}deg)`,
            }}
          >
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rounded-full shadow-[0_0_12px_rgba(255,255,255,0.9),inset_-1px_-1px_3px_rgba(0,0,0,0.4)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
