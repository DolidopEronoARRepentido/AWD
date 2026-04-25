import React from 'react';

interface DiceProps {
  face: number;
  rolling: boolean;
  tilt?: number;
}

export function Dice({ face, rolling, tilt = 0 }: DiceProps) {
  // Pips based on face value
  const getPips = (value: number) => {
    const pips = [];
    if ([1, 3, 5].includes(value)) pips.push('center');
    if ([2, 3, 4, 5, 6].includes(value)) {
      pips.push('top-left');
      pips.push('bottom-right');
    }
    if ([4, 5, 6].includes(value)) {
      pips.push('top-right');
      pips.push('bottom-left');
    }
    if ([6].includes(value)) {
      pips.push('middle-left');
      pips.push('middle-right');
    }
    return pips;
  };

  const pips = getPips(face || 1);

  const getPipPosition = (pos: string) => {
    switch (pos) {
      case 'center': return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
      case 'top-left': return { top: '20%', left: '20%', transform: 'translate(-50%, -50%)' };
      case 'bottom-right': return { top: '80%', left: '80%', transform: 'translate(-50%, -50%)' };
      case 'top-right': return { top: '20%', left: '80%', transform: 'translate(-50%, -50%)' };
      case 'bottom-left': return { top: '80%', left: '20%', transform: 'translate(-50%, -50%)' };
      case 'middle-left': return { top: '50%', left: '20%', transform: 'translate(-50%, -50%)' };
      case 'middle-right': return { top: '50%', left: '80%', transform: 'translate(-50%, -50%)' };
      default: return {};
    }
  };

  return (
    <div className="relative group">
      {/* Elliptical shadow underneath */}
      <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-20 h-6 bg-black/40 blur-md rounded-[100%]" />
      
      <div 
        className={`relative w-[110px] h-[110px] rounded-[18px] bg-gradient-to-br from-white to-[#f8f4e3] shadow-[0_15px_25px_rgba(0,0,0,0.4),inset_0_3px_5px_rgba(255,255,255,0.8),inset_0_-3px_10px_rgba(0,0,0,0.1)] border border-white/60 z-10 ${rolling ? 'animate-dice-tumble' : 'animate-dice-settle'}`}
        style={{ 
          transform: !rolling ? `rotate(${tilt}deg)` : 'none',
          transformStyle: 'preserve-3d',
        }}
      >
        {pips.map((pos, i) => (
          <div
            key={i}
            className="absolute w-[22px] h-[22px] rounded-full bg-[#1a1a1a] shadow-[inset_0_2px_4px_rgba(0,0,0,0.8),0_1px_1px_rgba(255,255,255,0.4)]"
            style={getPipPosition(pos)}
          />
        ))}
      </div>
    </div>
  );
}
