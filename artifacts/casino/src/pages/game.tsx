import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useListGames, getListGamesQueryKey, useSpin, getMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Dice } from "@/components/Dice";
import { RouletteWheel } from "@/components/RouletteWheel";
import { WinModal } from "@/components/WinModal";

const RULETA_NUMBERS = [3, 6, 9, 12, 15] as const;

export default function Game() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: games, isLoading: gamesLoading } = useListGames({
    query: { queryKey: getListGamesQueryKey() }
  });

  const game = games?.find(g => g.id === id);

  const [bet, setBet] = useState<number>(0);
  const [spinning, setSpinning] = useState(false);
  const [reels, setReels] = useState<string[]>(['?', '?', '?']);
  const [rouletteResult, setRouletteResult] = useState<{ number?: number; color?: string }>({});
  const [diceRolls, setDiceRolls] = useState<number[]>([1, 1, 1]);
  const [isWin, setIsWin] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [winPayout, setWinPayout] = useState(0);
  const [pickedNumbers, setPickedNumbers] = useState<number[]>([]);
  const [history, setHistory] = useState<{bet: number, payout: number, win: boolean, resultStr: string}[]>([]);

  // Spin animation timers
  const spinTimer1Ref = useRef<NodeJS.Timeout | null>(null);
  const spinTimer2Ref = useRef<NodeJS.Timeout | null>(null);
  const spinTimer3Ref = useRef<NodeJS.Timeout | null>(null);
  const diceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const clearTimers = () => {
    if (spinTimer1Ref.current) clearInterval(spinTimer1Ref.current);
    if (spinTimer2Ref.current) clearInterval(spinTimer2Ref.current);
    if (spinTimer3Ref.current) clearInterval(spinTimer3Ref.current);
    if (diceTimerRef.current) clearInterval(diceTimerRef.current);
  };

  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/login");
    }
  }, [user, authLoading, setLocation]);

  useEffect(() => {
    if (game && bet === 0) {
      setBet(game.minBet);
      if (game.kind === 'slot') {
        setReels([game.symbols[0], game.symbols[1], game.symbols[2]]);
      }
    }
  }, [game, bet]);

  // Precarga de imágenes de símbolos para que aparezcan al instante.
  useEffect(() => {
    if (!game || game.kind !== 'slot') return;
    game.symbols.forEach((s) => {
      const img = new Image();
      img.src = `/casino/symbols/${s}.png`;
      const fallback = new Image();
      fallback.src = `/casino/symbols/${s}.jpg`;
    });
  }, [game]);

  const spinMutation = useSpin({
    mutation: {
      onSuccess: (data) => {
        // Determine animation duration based on game type
        const animationDuration = game?.kind === 'ruleta' ? 4200 : game?.kind === 'slot' ? 2500 : 2000;

        // Para la ruleta: avisar al instante a la rueda cuál es el número ganador,
        // así la animación de 4s aterriza exactamente en ese número.
        if (game?.kind === 'ruleta') {
          setRouletteResult({ number: data.rouletteNumber, color: data.rouletteColor });
        }

        if (game?.kind === 'slot') {
          // Staggered stops for slots
          setTimeout(() => {
            if (spinTimer1Ref.current) clearInterval(spinTimer1Ref.current);
            setReels(prev => [data.reels?.[0] || prev[0], prev[1], prev[2]]);
          }, 1500);
          setTimeout(() => {
            if (spinTimer2Ref.current) clearInterval(spinTimer2Ref.current);
            setReels(prev => [prev[0], data.reels?.[1] || prev[1], prev[2]]);
          }, 2000);
          setTimeout(() => {
            if (spinTimer3Ref.current) clearInterval(spinTimer3Ref.current);
            setReels(prev => [prev[0], prev[1], data.reels?.[2] || prev[2]]);
          }, 2500);
        }

        // Wait for animation to finish before showing result
        setTimeout(() => {
          setSpinning(false);
          setIsWin(data.win);
          clearTimers();
          
          let resultStr = "";

          if (game?.kind === 'slot') {
            setReels(data.reels || ['?', '?', '?']);
            resultStr = (data.reels || []).join('');
          } else if (game?.kind === 'ruleta') {
            // El número ya se seteó al inicio para que la rueda aterrice bien.
            resultStr = `${data.rouletteNumber}`;
          } else if (game?.kind === 'dados') {
            setDiceRolls(data.diceRolls || [1, 1, 1]);
            resultStr = (data.diceRolls || []).join(' - ');
          }
          
          if (data.win) {
            setWinPayout(data.payout);
            setShowWinModal(true);
          } else {
             toast({
              title: "Suerte para la próxima",
              description: `Perdiste $${bet}`,
              variant: "default",
              className: "bg-black/80 text-white border-white/20",
              duration: 3000,
            });
          }

          setHistory(prev => [{
            bet,
            payout: data.payout,
            win: data.win,
            resultStr
          }, ...prev].slice(0, 10));

          // Update user balance locally immediately for snappy feel
          queryClient.invalidateQueries({ queryKey: getMeQueryKey() });
        }, animationDuration);
      },
      onError: (err) => {
        setSpinning(false);
        clearTimers();
        toast({
          variant: "destructive",
          title: "Error",
          description: err.data?.error || "Ocurrió un error al jugar",
        });
      }
    }
  });

  const handleSpin = () => {
    if (!game || !user) return;
    // Desbloquear audio (algunos navegadores requieren un gesto del usuario).
    void import("@/lib/winSound").then((m) => m.unlockAudio());
    if (bet < game.minBet || bet > game.maxBet) {
      toast({
        variant: "destructive",
        title: "Apuesta inválida",
        description: `La apuesta debe estar entre $${game.minBet} y $${game.maxBet}`,
      });
      return;
    }
    if (bet > user.balance) {
      toast({
        variant: "destructive",
        title: "Saldo insuficiente",
        description: "No tenés suficiente saldo para esta apuesta",
      });
      return;
    }
    if (game.kind === 'ruleta' && pickedNumbers.length === 0) {
      toast({
        variant: "destructive",
        title: "Elegí al menos un número",
        description: "Tenés que tocar 3, 6, 9, 12 o 15 antes de girar.",
      });
      return;
    }
    const totalCost = game.kind === 'ruleta'
      ? Math.round(bet * Math.pow(2, Math.max(0, pickedNumbers.length - 1)) * 100) / 100
      : bet;
    if (totalCost > user.balance) {
      toast({
        variant: "destructive",
        title: "Saldo insuficiente",
        description: `Necesitás $${totalCost} para apostar a ${pickedNumbers.length} números`,
      });
      return;
    }

    setSpinning(true);
    setIsWin(false);
    setShowWinModal(false);
    clearTimers();

    if (game.kind === 'slot') {
      spinTimer1Ref.current = setInterval(() => {
        setReels(prev => [game.symbols[Math.floor(Math.random() * game.symbols.length)], prev[1], prev[2]]);
      }, 100);
      spinTimer2Ref.current = setInterval(() => {
        setReels(prev => [prev[0], game.symbols[Math.floor(Math.random() * game.symbols.length)], prev[2]]);
      }, 100);
      spinTimer3Ref.current = setInterval(() => {
        setReels(prev => [prev[0], prev[1], game.symbols[Math.floor(Math.random() * game.symbols.length)]]);
      }, 100);
    } else if (game.kind === 'dados') {
      diceTimerRef.current = setInterval(() => {
        setDiceRolls([
          Math.floor(Math.random() * 6) + 1,
          Math.floor(Math.random() * 6) + 1,
          Math.floor(Math.random() * 6) + 1,
        ]);
      }, 150);
    } else if (game.kind === 'ruleta') {
       // Just let the CSS animation run, maybe reset result
       setRouletteResult({});
    }

    const payload: { bet: number; picks?: number[] } = { bet };
    if (game.kind === 'ruleta' && pickedNumbers.length > 0) {
      payload.picks = pickedNumbers;
    }
    spinMutation.mutate({ id: game.id, data: payload });
  };

  if (authLoading || gamesLoading) {
    return <Layout><div className="flex-1 flex items-center justify-center"><div className="w-16 h-16 border-8 border-primary border-t-transparent rounded-full animate-spin shadow-[0_0_30px_rgba(255,215,0,0.5)]"></div></div></Layout>;
  }

  if (!game) {
    return <Layout><div className="flex-1 flex items-center justify-center text-2xl font-bold text-destructive">Juego no encontrado</div></Layout>;
  }

  return (
    <Layout>
      {showWinModal && (
        <WinModal payout={winPayout} onClose={() => setShowWinModal(false)} />
      )}

      <div 
        className="flex-1 flex flex-col relative overflow-hidden"
        style={{
          background: `radial-gradient(circle at center, ${game.background} 0%, var(--color-background) 100%)`
        }}
      >
        {/* Banner Header */}
        <div className="w-full h-24 md:h-[120px] relative border-b-2 shadow-[0_0_20px_rgba(212,175,55,0.5)] z-20 flex items-center justify-center overflow-hidden" style={{ borderColor: '#D4AF37' }}>
          <img src={game.logoUrl} alt={game.name} className="absolute inset-0 w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-between px-4 md:px-8 max-w-6xl mx-auto w-full z-10">
            <Link href="/">
              <Button variant="ghost" className="text-white/80 hover:text-white bg-black/20 backdrop-blur-sm rounded-full">
                <ArrowLeft className="mr-2 h-4 w-4" /> <span className="hidden md:inline">Volver al Lobby</span>
              </Button>
            </Link>
            <h1 className="text-3xl md:text-5xl font-black text-white drop-shadow-[0_2px_10px_rgba(212,175,55,0.8)] tracking-tight text-center flex-1">
              {game.name}
            </h1>
            <div 
              className="hidden md:flex items-center justify-center px-4 py-1 rounded-xl border-2 backdrop-blur-md shadow-2xl font-black text-xl transform rotate-2"
              style={{ backgroundColor: `${game.accent}40`, borderColor: '#D4AF37', color: '#D4AF37' }}
            >
              {game.kind.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8 flex flex-col items-center flex-1 max-w-5xl relative z-10">
          
          {/* Framed Game Area */}
          <div 
            className={`relative w-full rounded-3xl border-[4px] border-[#D4AF37] shadow-[0_0_30px_rgba(212,175,55,0.6)] mb-8 transition-all duration-300 overflow-hidden flex flex-col items-center justify-center bg-black ${isWin ? 'animate-win' : ''}`}
            style={{
              minHeight: 'auto',
              aspectRatio: '16/9',
            }}
          >
            <img
              src={`/casino/frames/${game.kind}-bg.jpg`}
              alt="Background"
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-black/40 pointer-events-none" />

            <div className="relative z-10 w-full h-full">
            {/* KIND: SLOT */}
            {game.kind === 'slot' && (
              <div className="w-full h-full flex items-center justify-center pb-8 pt-4">
                <div className="flex justify-between items-stretch gap-2 md:gap-6 bg-black/40 rounded-xl p-4 md:p-8 border-2 border-[#D4AF37]/80 shadow-[inset_0_0_50px_rgba(0,0,0,0.8)] w-[85%] md:w-[70%] max-w-2xl backdrop-blur-[2px]">
                  {reels.map((symbol, idx) => {
                    const isWinLine = isWin && reels[0] === reels[1] && reels[1] === reels[2];
                    const isSpinning = spinning && (!spinTimer1Ref.current && idx === 0 ? false : !spinTimer2Ref.current && idx === 1 ? false : !spinTimer3Ref.current && idx === 2 ? false : true);
                    return (
                    <div 
                      key={idx} 
                      className="flex-1 flex items-center justify-center bg-black/80 rounded-lg border-2 relative overflow-hidden"
                      style={{ 
                        aspectRatio: '1/1.2',
                        borderColor: '#D4AF37',
                        boxShadow: `inset 0 0 30px rgba(212,175,55,0.15)` 
                      }}
                    >
                      <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-white/10 to-transparent z-10 pointer-events-none" />
                      <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-black/60 to-transparent z-10 pointer-events-none" />
                      <img 
                        src={`/casino/symbols/${symbol}.png`} 
                        alt={symbol}
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.src.endsWith('.jpg')) img.src = `/casino/symbols/${symbol}.jpg`;
                        }}
                        className={`w-full h-full object-contain p-4 z-0 transition-all duration-300 ${
                          isSpinning ? 'animate-spin-reel blur-[2px]' : 'animate-bounce-in'
                        } ${isWinLine && !spinning ? 'drop-shadow-[0_0_25px_rgba(255,215,0,1)] scale-110' : ''}`}
                      />
                    </div>
                  )})}
                </div>
              </div>
            )}

            {/* KIND: RULETA */}
            {game.kind === 'ruleta' && (
              <div className="w-full h-full flex flex-col items-center justify-center gap-4 py-4">
                 <RouletteWheel 
                   spinning={spinning} 
                   winningNumber={rouletteResult.number ?? null} 
                   pickedNumbers={pickedNumbers}
                 />
              </div>
            )}

            {/* KIND: DADOS */}
            {game.kind === 'dados' && (
              <div className="w-full h-full flex justify-center items-center gap-6 md:gap-16 relative">
                {diceRolls.map((roll, idx) => (
                   <Dice 
                     key={idx} 
                     face={roll} 
                     rolling={spinning} 
                     tilt={idx === 0 ? -5 : idx === 1 ? 3 : -2}
                   />
                ))}
              </div>
            )}
            </div>
          </div>

          {/* Number picker (ruleta) */}
          {game.kind === 'ruleta' && (
            <div className="w-full max-w-4xl mb-6 bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] rounded-2xl p-5 md:p-6 border-4 border-[#D4AF37] shadow-2xl relative z-20">
              <div className="text-center mb-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
                <span className="text-xs md:text-sm font-black text-[#D4AF37] uppercase tracking-[0.3em]">
                  Elegí uno o más números
                </span>
                {pickedNumbers.length > 0 && (
                  <span className="text-xs md:text-sm font-black text-white/80 uppercase tracking-wider">
                    {pickedNumbers.length} {pickedNumbers.length === 1 ? 'número' : 'números'}
                    <span className="text-[#FFD700]"> · Total: ${Math.round(bet * Math.pow(2, Math.max(0, pickedNumbers.length - 1)) * 100) / 100}</span>
                  </span>
                )}
              </div>
              <div className="flex justify-center items-center gap-2 md:gap-4 flex-wrap">
                {RULETA_NUMBERS.map((n) => {
                  const active = pickedNumbers.includes(n);
                  return (
                    <button
                      key={n}
                      onClick={() => setPickedNumbers((prev) =>
                        prev.includes(n) ? prev.filter(x => x !== n) : [...prev, n]
                      )}
                      disabled={spinning}
                      className={`relative w-16 h-16 md:w-20 md:h-20 rounded-xl border-[3px] font-black text-3xl md:text-4xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                        active
                          ? 'border-[#FFD700] bg-gradient-to-b from-[#FFD700] to-[#B8860B] text-black shadow-[0_0_25px_rgba(255,215,0,0.8)] scale-110'
                          : 'border-[#D4AF37]/50 bg-black/60 text-[#D4AF37] hover:border-[#FFD700] hover:bg-black/80'
                      }`}
                      style={{ fontFamily: "'Orbitron', system-ui, sans-serif" }}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
              <p className="text-center text-[10px] md:text-xs text-white/50 mt-3 tracking-wider">
                Cada número adicional DUPLICA tu apuesta. 1: $1000 · 2: $2000 · 3: $4000 · 4: $8000 · 5: $16000.
              </p>
            </div>
          )}

          {/* Bet Controls */}
          <div className="w-full max-w-4xl bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] rounded-2xl p-6 md:p-8 border-4 border-[#D4AF37] shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 relative z-20">
            
            {/* Bet Input Section */}
            <div className="flex flex-col items-center w-full md:w-auto">
              <label className="text-sm font-black text-[#D4AF37] mb-2 uppercase tracking-widest">Apuesta</label>
              <div className="flex flex-col gap-4 w-full md:w-auto">
                <div className="flex items-center gap-4 justify-center">
                  <button 
                    className="h-14 w-14 rounded-full bg-gradient-to-b from-gray-300 to-gray-600 border-[3px] border-[#D4AF37] text-black font-black text-3xl shadow-lg flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => {
                      const step = Math.max(25, Math.round(bet * 0.1 / 25) * 25);
                      setBet(b => Math.max(game.minBet, b - step));
                    }}
                    disabled={spinning || bet <= game.minBet}
                  >
                    −
                  </button>
                  
                  <div className="bg-[#111] border border-[#D4AF37] rounded-lg p-3 min-w-[160px] flex items-center justify-center shadow-inner">
                    <span 
                      className="text-red-500 font-mono font-black text-4xl tabular-nums tracking-wider"
                      style={{ textShadow: '0 0 12px rgba(255,0,0,0.7)' }}
                    >
                      {bet}
                    </span>
                  </div>

                  <button 
                    className="h-14 w-14 rounded-full bg-gradient-to-b from-gray-300 to-gray-600 border-[3px] border-[#D4AF37] text-black font-black text-3xl shadow-lg flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={() => {
                      const step = Math.max(25, Math.round(bet * 0.1 / 25) * 25);
                      setBet(b => Math.min(game.maxBet, b + step));
                    }}
                    disabled={spinning || bet >= game.maxBet}
                  >
                    +
                  </button>
                </div>

                {/* Quick Bet Pills */}
                <div className="flex items-center justify-center gap-2">
                  <button 
                    onClick={() => setBet(game.minBet)} 
                    disabled={spinning}
                    className="px-4 py-1.5 rounded-full border border-[#D4AF37] text-[#D4AF37] text-xs font-bold uppercase hover:bg-[#D4AF37]/20 active:scale-95 transition-all disabled:opacity-50"
                  >
                    Mín
                  </button>
                  <button 
                    onClick={() => setBet(b => Math.max(game.minBet, Math.floor(b / 2)))} 
                    disabled={spinning}
                    className="px-4 py-1.5 rounded-full border border-[#D4AF37] text-[#D4AF37] text-xs font-bold uppercase hover:bg-[#D4AF37]/20 active:scale-95 transition-all disabled:opacity-50"
                  >
                    1/2
                  </button>
                  <button 
                    onClick={() => setBet(b => Math.min(game.maxBet, b * 2))} 
                    disabled={spinning}
                    className="px-4 py-1.5 rounded-full border border-[#D4AF37] text-[#D4AF37] text-xs font-bold uppercase hover:bg-[#D4AF37]/20 active:scale-95 transition-all disabled:opacity-50"
                  >
                    x2
                  </button>
                  <button 
                    onClick={() => setBet(game.maxBet)} 
                    disabled={spinning}
                    className="px-4 py-1.5 rounded-full border border-[#D4AF37] text-[#D4AF37] text-xs font-bold uppercase hover:bg-[#D4AF37]/20 active:scale-95 transition-all disabled:opacity-50"
                  >
                    Máx
                  </button>
                </div>
              </div>
            </div>

            {/* Giant Spin Button */}
            <div className="flex justify-center items-center">
              <button 
                onClick={handleSpin} 
                disabled={spinning}
                className={`relative rounded-full flex items-center justify-center outline-none transition-all duration-200 group
                  ${spinning ? 'scale-95 cursor-not-allowed' : 'hover:scale-105 active:scale-95 cursor-pointer'}
                `}
                style={{ 
                  width: '180px', 
                  height: '180px',
                  background: 'linear-gradient(135deg, #FFD700, #B8860B)',
                  padding: '12px',
                  boxShadow: spinning ? 'none' : '0 0 30px rgba(212,175,55,0.4)',
                }}
              >
                {/* Pulsing halo on hover */}
                {!spinning && (
                  <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-opacity duration-300" 
                       style={{ boxShadow: '0 0 50px #FFD700' }} />
                )}

                {/* Inner Red Face */}
                <div 
                  className={`w-full h-full rounded-full relative overflow-hidden flex items-center justify-center shadow-inner ${spinning ? 'animate-spin-slow' : ''}`}
                  style={{
                    background: 'linear-gradient(135deg, #FF1744, #C70039)',
                    boxShadow: 'inset 0 10px 20px rgba(0,0,0,0.5), inset 0 -5px 15px rgba(255,255,255,0.3)',
                  }}
                >
                  {/* Glossy highlight */}
                  <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent rounded-t-full" />
                  
                  {/* Text */}
                  <span 
                    className={`relative z-10 text-white font-black text-3xl uppercase tracking-widest drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] ${spinning ? 'animate-bounce' : ''}`}
                  >
                    {spinning ? '...' : game.kind === 'dados' ? 'TIRAR' : game.kind === 'ruleta' ? 'JUGAR' : 'GIRAR'}
                  </span>

                  {/* Shimmer effect when spinning */}
                  {spinning && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* History */}
          {history.length > 0 && (
            <div className="w-full max-w-4xl mt-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#FFD700]/60 to-transparent" />
                <h3 className="text-xl md:text-2xl font-black text-[#FFD700] tracking-[0.3em] uppercase drop-shadow-[0_0_15px_rgba(255,215,0,0.6)]" style={{ fontFamily: "'Orbitron', system-ui, sans-serif" }}>
                  ◆ Historial ◆
                </h3>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#FFD700]/60 to-transparent" />
              </div>
              <div className="relative rounded-2xl overflow-hidden border-2 border-[#FFD700]/50 shadow-[0_0_40px_rgba(255,215,0,0.2)] backdrop-blur-xl bg-gradient-to-b from-[#0a0a14]/95 to-[#000]/95">
                {/* Animated grid background */}
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(#FFD700 1px, transparent 1px), linear-gradient(90deg, #FFD700 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                  }}
                />
                {/* Header row */}
                <div className="grid grid-cols-[1fr_auto_auto] gap-4 px-6 py-3 border-b-2 border-[#FFD700]/30 bg-black/60 relative z-10">
                  <span className="text-xs font-black text-[#FFD700]/80 uppercase tracking-[0.25em]">Resultado</span>
                  <span className="text-xs font-black text-[#FFD700]/80 uppercase tracking-[0.25em] text-center w-24">Apuesta</span>
                  <span className="text-xs font-black text-[#FFD700]/80 uppercase tracking-[0.25em] text-right w-28">Premio</span>
                </div>
                <div className="divide-y divide-[#FFD700]/10 relative z-10">
                  {history.map((h, i) => (
                    <div
                      key={i}
                      className={`relative grid grid-cols-[1fr_auto_auto] gap-4 px-6 py-4 transition-colors items-center overflow-hidden ${
                        h.win ? 'bg-gradient-to-r from-green-500/5 via-yellow-500/5 to-transparent hover:from-green-500/10' : 'hover:bg-white/5'
                      }`}
                    >
                      {/* 777 watermark */}
                      <span
                        className={`absolute right-2 top-1/2 -translate-y-1/2 text-7xl font-black select-none pointer-events-none ${
                          h.win ? 'text-[#FFD700]/15' : 'text-white/[0.04]'
                        }`}
                        style={{ fontFamily: "'Orbitron', system-ui, sans-serif", letterSpacing: '-0.05em' }}
                      >
                        777
                      </span>
                      <span
                        className={`relative text-2xl md:text-3xl font-black tracking-widest drop-shadow-[0_0_10px_rgba(255,215,0,0.3)] ${
                          h.win ? 'text-[#FFD700]' : 'text-white/80'
                        }`}
                        style={{ fontFamily: "'Orbitron', system-ui, sans-serif" }}
                      >
                        {h.resultStr}
                      </span>
                      <span className="relative text-lg text-center text-white/70 font-mono w-24 tabular-nums">
                        ${h.bet}
                      </span>
                      <span
                        className={`relative text-xl md:text-2xl text-right font-black w-28 tabular-nums ${
                          h.win ? 'text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.6)]' : 'text-white/30'
                        }`}
                        style={{ fontFamily: "'Orbitron', system-ui, sans-serif" }}
                      >
                        {h.win ? `+$${h.payout}` : '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </Layout>
  );
}
