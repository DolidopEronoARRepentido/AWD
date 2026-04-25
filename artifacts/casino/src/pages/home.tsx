import { useState } from "react";
import { useListGames, getListGamesQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  const { data: games, isLoading } = useListGames({
    query: { queryKey: getListGamesQueryKey() }
  });

  const [filter, setFilter] = useState<string>("todos");

  const filteredGames = games?.filter(g => filter === "todos" || g.kind === filter) || [];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 flex-1 flex flex-col relative z-10">
        <div className="text-center mb-10 space-y-4 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/20 rounded-full blur-[100px] pointer-events-none -z-10" />
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-foreground uppercase drop-shadow-2xl">
            CASINO <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">ROYALE</span>
          </h1>
          <p className="text-2xl md:text-3xl italic font-black text-center animate-fade-in mb-6" style={{
            background: 'linear-gradient(to right, #FFD700, #FFA500)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 20px rgba(255,215,0,0.5)'
          }}>
            Emoción, juego y grandes premios en un solo lugar.
          </p>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">
            MÁS COLOR. MÁS PREMIOS. MÁS EMOCIÓN.
          </p>
        </div>

        <div className="flex justify-center mb-10">
          <Tabs value={filter} onValueChange={setFilter} className="w-full max-w-2xl">
            <TabsList className="grid w-full grid-cols-4 bg-background border border-border h-14 p-1">
              <TabsTrigger value="todos" className="text-sm md:text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold rounded-lg transition-all">TODOS</TabsTrigger>
              <TabsTrigger value="slot" className="text-sm md:text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold rounded-lg transition-all">TRAGAMONEDAS</TabsTrigger>
              <TabsTrigger value="ruleta" className="text-sm md:text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold rounded-lg transition-all">RULETAS</TabsTrigger>
              <TabsTrigger value="dados" className="text-sm md:text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-bold rounded-lg transition-all">DADOS</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="rounded-3xl h-80 bg-card/50 border border-border/50 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
            {filteredGames.map((game) => (
              <Link key={game.id} href={`/game/${game.id}`}>
                <div 
                  className="group relative rounded-3xl overflow-hidden cursor-pointer h-80 border-2 transition-all duration-500 hover:scale-[1.05] hover:-translate-y-2 hover:z-20"
                  style={{
                    borderColor: game.accent,
                    boxShadow: `0 0 20px ${game.accent}40, inset 0 0 20px ${game.accent}40`
                  }}
                >
                  {/* Real Logo Image */}
                  <img 
                    src={game.logoUrl} 
                    alt={game.name} 
                    className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-transform duration-700 group-hover:scale-110"
                  />
                  
                  {/* Glowing Halos */}
                  <div 
                    className="absolute -top-20 -right-20 w-48 h-48 rounded-full blur-[60px] opacity-50 group-hover:opacity-80 transition-opacity duration-500"
                    style={{ backgroundColor: game.accent }}
                  />
                  <div 
                    className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full blur-[60px] opacity-50 group-hover:opacity-80 transition-opacity duration-500"
                    style={{ backgroundColor: game.background }}
                  />

                  {/* Shimmer Effect */}
                  <div className="absolute inset-0 w-full h-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-full h-full animate-shimmer" />
                  </div>

                  <div className="absolute inset-0 flex flex-col justify-between p-6 z-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                    <div className="flex justify-between items-start">
                      <div 
                        className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border shadow-lg backdrop-blur-md"
                        style={{ 
                          backgroundColor: `${game.accent}30`, 
                          color: game.accent,
                          borderColor: game.accent 
                        }}
                      >
                        {game.kind}
                      </div>
                    </div>

                    <div className="space-y-4 transform transition-transform duration-300 translate-y-4 group-hover:translate-y-0">
                      <div>
                        <h3 className="text-3xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] mb-1 leading-tight">{game.name}</h3>
                        <p className="text-white/80 text-sm font-medium drop-shadow-md">
                          Min: ${game.minBet} • Max: ${game.maxBet}
                        </p>
                      </div>

                      <Button 
                        className="w-full opacity-0 group-hover:opacity-100 transition-all duration-300 font-black text-lg h-12 uppercase tracking-wide border-2"
                        style={{
                          backgroundColor: game.accent,
                          color: '#000',
                          borderColor: '#fff',
                          boxShadow: `0 0 30px ${game.accent}`
                        }}
                      >
                        <Play className="mr-2" size={20} fill="currentColor" /> Jugar
                      </Button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Decorative Casino Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 hidden lg:block">
        
        {/* Top-Left: Slot Machine */}
        <div className="absolute -top-[150px] -left-[250px] w-[550px] h-[650px] opacity-[0.12] animate-bobbing drop-shadow-[0_0_30px_rgba(255,215,0,0.6)]">
          <svg viewBox="0 0 400 500" className="w-full h-full">
            {/* Base/Cabinet */}
            <rect x="50" y="100" width="300" height="350" rx="20" fill="#222" stroke="#FFD700" strokeWidth="8"/>
            {/* Top Marquee */}
            <path d="M 50 100 Q 200 20 350 100" fill="#111" stroke="#FFD700" strokeWidth="8"/>
            <circle cx="200" cy="70" r="15" fill="#FF1744" />
            <circle cx="130" cy="85" r="10" fill="#FF1744" />
            <circle cx="270" cy="85" r="10" fill="#FF1744" />
            {/* Screen Area */}
            <rect x="80" y="150" width="240" height="120" rx="10" fill="#111" stroke="#FFD700" strokeWidth="4"/>
            {/* Reels */}
            <rect x="90" y="160" width="60" height="100" rx="5" fill="#FFF" />
            <rect x="170" y="160" width="60" height="100" rx="5" fill="#FFF" />
            <rect x="250" y="160" width="60" height="100" rx="5" fill="#FFF" />
            {/* 7s */}
            <text x="120" y="235" fontSize="60" fontWeight="black" fill="#FF1744" textAnchor="middle" fontFamily="sans-serif">7</text>
            <text x="200" y="235" fontSize="60" fontWeight="black" fill="#FF1744" textAnchor="middle" fontFamily="sans-serif">7</text>
            <text x="280" y="235" fontSize="60" fontWeight="black" fill="#FF1744" textAnchor="middle" fontFamily="sans-serif">7</text>
            {/* Coin tray */}
            <rect x="100" y="380" width="200" height="40" rx="10" fill="#111" stroke="#FFD700" strokeWidth="4"/>
            <circle cx="200" cy="400" r="10" fill="#FFD700" />
            <circle cx="170" cy="400" r="10" fill="#FFD700" />
            <circle cx="230" cy="400" r="10" fill="#FFD700" />
            {/* Lever */}
            <rect x="350" y="200" width="20" height="60" fill="#555" stroke="#FFD700" strokeWidth="2"/>
            <rect x="360" y="120" width="8" height="80" fill="#888" />
            <circle cx="364" cy="110" r="20" fill="#FF1744" stroke="#FFD700" strokeWidth="3"/>
          </svg>
        </div>

        {/* Bottom-Left: Poker Cards Fan */}
        <div className="absolute -bottom-[150px] -left-[150px] w-[500px] h-[500px] opacity-[0.12] animate-swaying origin-bottom-left drop-shadow-[0_0_30px_rgba(255,215,0,0.6)]">
          <svg viewBox="0 0 500 500" className="w-full h-full">
            {/* Card 1 - Left (Queen Diamonds) */}
            <g transform="translate(150 250) rotate(-25) translate(-150 -250)">
              <rect x="100" y="100" width="180" height="260" rx="15" fill="#FFF" stroke="#FFD700" strokeWidth="6"/>
              <text x="125" y="145" fontSize="40" fontWeight="bold" fill="#FF1744" fontFamily="serif">Q</text>
              <path d="M 125 155 L 135 175 L 125 195 L 115 175 Z" fill="#FF1744" />
              <rect x="140" y="140" width="100" height="180" fill="none" stroke="#FF1744" strokeWidth="2"/>
              <circle cx="190" cy="230" r="30" fill="none" stroke="#FF1744" strokeWidth="4"/>
              <text x="190" y="245" fontSize="40" fontWeight="bold" fill="#FF1744" fontFamily="serif" textAnchor="middle">Q</text>
            </g>

            {/* Card 2 - Center (King Hearts) */}
            <g transform="translate(250 250) rotate(0) translate(-250 -250)">
              <rect x="160" y="80" width="180" height="260" rx="15" fill="#FFF" stroke="#FFD700" strokeWidth="6"/>
              <text x="185" y="125" fontSize="40" fontWeight="bold" fill="#FF1744" fontFamily="serif">K</text>
              <path d="M 185 145 C 185 145 175 130 170 140 C 165 150 185 165 185 165 C 185 165 205 150 200 140 C 195 130 185 145 185 145 Z" fill="#FF1744" />
              <rect x="200" y="120" width="100" height="180" fill="none" stroke="#FF1744" strokeWidth="2"/>
              <rect x="230" y="190" width="40" height="60" fill="none" stroke="#FF1744" strokeWidth="4"/>
              <text x="250" y="235" fontSize="40" fontWeight="bold" fill="#FF1744" fontFamily="serif" textAnchor="middle">K</text>
            </g>

            {/* Card 3 - Right (Ace Spades) */}
            <g transform="translate(350 250) rotate(25) translate(-350 -250)">
              <rect x="220" y="100" width="180" height="260" rx="15" fill="#FFF" stroke="#FFD700" strokeWidth="6"/>
              <text x="245" y="145" fontSize="40" fontWeight="bold" fill="#111" fontFamily="serif">A</text>
              <path d="M 245 150 C 255 170 260 175 250 175 C 248 175 246 170 245 170 C 244 170 242 175 240 175 C 230 175 235 170 245 150 Z" fill="#111" />
              <path d="M 243 175 L 247 175 L 246 182 L 244 182 Z" fill="#111"/>
              
              <rect x="260" y="140" width="100" height="180" fill="none" stroke="#111" strokeWidth="2"/>
              
              <g transform="translate(310 230) scale(3)">
                <path d="M 0 -10 C 5 0 8 2 3 2 C 2 2 1 0 0 0 C -1 0 -2 2 -3 2 C -8 2 -5 0 0 -10 Z" fill="#111" />
                <path d="M -1 2 L 1 2 L 0.5 5 L -0.5 5 Z" fill="#111"/>
              </g>
            </g>
          </svg>
        </div>

        {/* Top-Right: Roulette (Counter-clockwise) */}
        <div className="absolute -top-[250px] -right-[200px] w-[550px] h-[550px] opacity-[0.12] drop-shadow-[0_0_30px_rgba(255,215,0,0.6)]">
          <div className="w-full h-full animate-spin-slow-reverse">
            <svg viewBox="0 0 200 200" className="w-full h-full">
              <circle cx="100" cy="100" r="98" fill="#111" stroke="#FFD700" strokeWidth="4" />
              <circle cx="100" cy="100" r="90" fill="none" stroke="#FFD700" strokeWidth="2" opacity="0.5" />
              
              <g transform="translate(100 100)">
                {[...Array(37)].map((_, i) => {
                  const angle = i * (360 / 37);
                  const color = i === 0 ? '#00FF88' : (i % 2 === 0 ? '#FF1744' : '#111');
                  return (
                    <g key={i} transform={`rotate(${angle})`}>
                      <path d="M 0 0 L -8 -90 A 90 90 0 0 1 8 -90 Z" fill={color} stroke="#FFD700" strokeWidth="0.5" />
                      <line x1="0" y1="0" x2="0" y2="-90" stroke="#FFD700" strokeWidth="1" opacity="0.8" />
                    </g>
                  );
                })}
              </g>
              
              <circle cx="100" cy="100" r="60" fill="#222" stroke="#FFD700" strokeWidth="2" />
              <circle cx="100" cy="100" r="15" fill="#FFD700" />
              <circle cx="100" cy="100" r="10" fill="#111" />
              
              <g transform="translate(100 100)">
                {[...Array(8)].map((_, i) => (
                  <line key={`spoke-${i}`} x1="0" y1="-15" x2="0" y2="-60" stroke="#FFD700" strokeWidth="3" transform={`rotate(${i * 45})`} />
                ))}
              </g>
            </svg>
          </div>
        </div>

        {/* Bottom-Right: Roulette (Original) */}
        <div className="absolute -bottom-[250px] -right-[250px] w-[600px] h-[600px] opacity-[0.12] drop-shadow-[0_0_30px_rgba(255,215,0,0.6)]">
          <div className="w-full h-full animate-spin-slow">
            <svg viewBox="0 0 200 200" className="w-full h-full">
              <circle cx="100" cy="100" r="98" fill="#111" stroke="#FFD700" strokeWidth="4" />
              <circle cx="100" cy="100" r="90" fill="none" stroke="#FFD700" strokeWidth="2" opacity="0.5" />
              
              <g transform="translate(100 100)">
                {[...Array(37)].map((_, i) => {
                  const angle = i * (360 / 37);
                  const color = i === 0 ? '#00FF88' : (i % 2 === 0 ? '#FF1744' : '#111');
                  return (
                    <g key={i} transform={`rotate(${angle})`}>
                      <path d="M 0 0 L -8 -90 A 90 90 0 0 1 8 -90 Z" fill={color} stroke="#FFD700" strokeWidth="0.5" />
                      <line x1="0" y1="0" x2="0" y2="-90" stroke="#FFD700" strokeWidth="1" opacity="0.8" />
                    </g>
                  );
                })}
              </g>
              
              <circle cx="100" cy="100" r="60" fill="#222" stroke="#FFD700" strokeWidth="2" />
              <circle cx="100" cy="100" r="15" fill="#FFD700" />
              <circle cx="100" cy="100" r="10" fill="#111" />
              
              <g transform="translate(100 100)">
                {[...Array(8)].map((_, i) => (
                  <line key={`spoke-${i}`} x1="0" y1="-15" x2="0" y2="-60" stroke="#FFD700" strokeWidth="3" transform={`rotate(${i * 45})`} />
                ))}
              </g>
            </svg>
          </div>
        </div>
      </div>
    </Layout>
  );
}
