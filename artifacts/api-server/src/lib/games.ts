export type GameKind = "slot" | "ruleta" | "dados";

export type GameDef = {
  id: string;
  name: string;
  kind: GameKind;
  theme: string;
  symbols: string[];
  accent: string;
  background: string;
  logoUrl: string;
  minBet: number;
  maxBet: number;
};

export const GAMES: GameDef[] = [
  {
    id: "joyas-del-bufon",
    name: "Joyas del Bufón",
    kind: "slot",
    theme: "Bufón real con gemas",
    symbols: ["bufon", "rubi", "esmeralda", "zafiro", "diamante", "corona"],
    accent: "#F7B500",
    background: "#3a1078",
    logoUrl: "/casino/games/joyas-del-bufon.jpg",
    minBet: 25,
    maxBet: 5000,
  },
  {
    id: "puertas-del-olimpo",
    name: "Puertas del Olimpo",
    kind: "slot",
    theme: "Zeus y rayos dorados",
    symbols: ["rayo", "sol", "columna", "corona", "diamante", "siete"],
    accent: "#FFD93D",
    background: "#0b1d51",
    logoUrl: "/casino/games/puertas-del-olimpo.png",
    minBet: 50,
    maxBet: 8000,
  },
  {
    id: "explosion-de-gemas",
    name: "Explosión de Gemas",
    kind: "slot",
    theme: "Gemas multicolor",
    symbols: ["diamante", "rubi", "esmeralda", "zafiro", "perla", "corona"],
    accent: "#22C55E",
    background: "#1f1147",
    logoUrl: "/casino/games/explosion-de-gemas.png",
    minBet: 25,
    maxBet: 5000,
  },
  {
    id: "lobo-dorado",
    name: "Lobo Dorado",
    kind: "slot",
    theme: "Lobo bajo la luna llena",
    symbols: ["lobo", "luna", "corona", "diamante", "rubi", "siete"],
    accent: "#F59E0B",
    background: "#1a0a02",
    logoUrl: "/casino/games/lobo-dorado.png",
    minBet: 50,
    maxBet: 6000,
  },
  {
    id: "festival-del-dragon",
    name: "Festival del Dragón",
    kind: "slot",
    theme: "Dragón rojo oriental",
    symbols: ["dragon", "lampara", "corona", "rubi", "diamante", "siete"],
    accent: "#EF4444",
    background: "#1a0508",
    logoUrl: "/casino/games/festival-del-dragon.png",
    minBet: 100,
    maxBet: 10000,
  },
  {
    id: "ruleta-vip",
    name: "Ruleta VIP",
    kind: "ruleta",
    theme: "Ruleta europea de salón privado",
    symbols: [],
    accent: "#DC2626",
    background: "#0a0f1f",
    logoUrl: "/casino/games/ruleta-vip.jpg",
    minBet: 50,
    maxBet: 50000,
  },
  {
    id: "ruleta-esmeralda",
    name: "Ruleta Esmeralda",
    kind: "ruleta",
    theme: "Ruleta verde esmeralda",
    symbols: [],
    accent: "#10B981",
    background: "#03190f",
    logoUrl: "/casino/games/ruleta-esmeralda.jpg",
    minBet: 50,
    maxBet: 50000,
  },
  {
    id: "dados-de-fuego",
    name: "Dados de Fuego",
    kind: "dados",
    theme: "Craps al rojo vivo",
    symbols: [],
    accent: "#F97316",
    background: "#1a0604",
    logoUrl: "/casino/games/dados-de-fuego.jpg",
    minBet: 25,
    maxBet: 5000,
  },
  {
    id: "dados-imperiales",
    name: "Dados Imperiales",
    kind: "dados",
    theme: "Sic Bo asiático",
    symbols: [],
    accent: "#A855F7",
    background: "#0c041a",
    logoUrl: "/casino/games/dados-imperiales.jpg",
    minBet: 50,
    maxBet: 7000,
  },
  {
    id: "siete-de-la-suerte",
    name: "Siete de la Suerte",
    kind: "slot",
    theme: "Tragamonedas clásica neón",
    symbols: ["siete", "bar", "cereza", "limon", "sandia", "campana"],
    accent: "#F43F5E",
    background: "#180410",
    logoUrl: "/casino/games/siete-de-la-suerte.png",
    minBet: 25,
    maxBet: 5000,
  },
  {
    id: "tesoro-pirata",
    name: "Tesoro Pirata",
    kind: "slot",
    theme: "Cofres y aventura pirata",
    symbols: ["corona", "diamante", "rubi", "esmeralda", "perla", "tridente"],
    accent: "#06B6D4",
    background: "#021526",
    logoUrl: "/casino/games/tesoro-pirata.png",
    minBet: 50,
    maxBet: 7000,
  },
  {
    id: "faraones-de-oro",
    name: "Faraones de Oro",
    kind: "slot",
    theme: "Tesoros de Egipto",
    symbols: ["faraon", "piramide", "escarabajo", "corona", "rubi", "diamante"],
    accent: "#EAB308",
    background: "#1a1305",
    logoUrl: "/casino/games/faraones-de-oro.png",
    minBet: 50,
    maxBet: 8000,
  },
  {
    id: "atlantida",
    name: "Atlántida",
    kind: "slot",
    theme: "Reino submarino",
    symbols: ["sirena", "tridente", "perla", "pez", "zafiro", "esmeralda"],
    accent: "#0EA5E9",
    background: "#031027",
    logoUrl: "/casino/games/atlantida.png",
    minBet: 25,
    maxBet: 6000,
  },
  {
    id: "festin-mexicano",
    name: "Festín Mexicano",
    kind: "slot",
    theme: "Sabores y fiesta mexicana",
    symbols: ["taco", "chile", "limon", "burrito", "sol", "siete"],
    accent: "#16A34A",
    background: "#1a0908",
    logoUrl: "/casino/games/festin-mexicano.png",
    minBet: 25,
    maxBet: 5000,
  },
  {
    id: "frutas-tropicales",
    name: "Frutas Tropicales",
    kind: "slot",
    theme: "Frutas dulces clásicas",
    symbols: ["cereza", "limon", "sandia", "campana", "siete", "bar"],
    accent: "#EC4899",
    background: "#1a0612",
    logoUrl: "/casino/games/frutas-tropicales.png",
    minBet: 25,
    maxBet: 5000,
  },
];

// Probabilidad de ganar: 2 de cada 10 giros (20%)
export const WIN_PROBABILITY = 0.2;
// Premio: 5% del saldo actual del jugador
export const WIN_BALANCE_FRACTION = 0.05;

export function pickSymbol(symbols: string[]): string {
  return symbols[Math.floor(Math.random() * symbols.length)] ?? symbols[0]!;
}

export function spinSlot(symbols: string[], win: boolean): string[] {
  if (win) {
    const s = pickSymbol(symbols);
    return [s, s, s];
  }
  let reels: string[];
  do {
    reels = [pickSymbol(symbols), pickSymbol(symbols), pickSymbol(symbols)];
  } while (reels[0] === reels[1] && reels[1] === reels[2]);
  return reels;
}

// Números mostrados en la ruleta (1 al 38).
export const RULETA_ALL_NUMBERS: number[] = Array.from({ length: 38 }, (_, i) => i + 1);
// Números que el jugador puede elegir.
export const RULETA_NUMBERS = [3, 6, 9, 12, 15] as const;
export type RuletaNumber = (typeof RULETA_NUMBERS)[number];

export function spinRuleta(picks: RuletaNumber[], win: boolean): { number: number } {
  const pickSet = new Set<number>(picks);
  if (win && picks.length > 0) {
    const idx = Math.floor(Math.random() * picks.length);
    return { number: picks[idx]! };
  }
  const others = RULETA_ALL_NUMBERS.filter((n) => !pickSet.has(n));
  const idx = Math.floor(Math.random() * others.length);
  return { number: others[idx]! };
}

export function rollDice(count: number): number[] {
  return Array.from({ length: count }, () => 1 + Math.floor(Math.random() * 6));
}
