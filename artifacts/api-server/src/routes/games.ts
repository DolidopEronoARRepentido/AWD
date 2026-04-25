import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { SpinBody } from "@workspace/api-zod";
import {
  GAMES,
  RULETA_NUMBERS,
  WIN_BALANCE_FRACTION,
  WIN_PROBABILITY,
  rollDice,
  spinRuleta,
  spinSlot,
  type RuletaNumber,
} from "../lib/games";

const router: IRouter = Router();

router.get("/games", (_req, res) => {
  res.json(GAMES);
});

router.post("/games/:id/spin", async (req, res) => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }
  const game = GAMES.find((g) => g.id === req.params.id);
  if (!game) {
    res.status(400).json({ error: "Juego no encontrado" });
    return;
  }
  const parsed = SpinBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Apuesta inválida" });
    return;
  }
  const bet = Number(parsed.data.bet);
  if (!Number.isFinite(bet) || bet < game.minBet || bet > game.maxBet) {
    res.status(400).json({ error: `La apuesta debe estar entre ${game.minBet} y ${game.maxBet}` });
    return;
  }

  let picks: RuletaNumber[] = [];
  if (game.kind === "ruleta") {
    // Acepta picks (array) o pick (legacy single)
    const rawList = Array.isArray(parsed.data.picks) && parsed.data.picks.length > 0
      ? parsed.data.picks
      : (parsed.data.pick !== undefined ? [parsed.data.pick] : []);
    const dedup = Array.from(new Set(rawList.map((n) => Number(n))));
    if (dedup.length === 0) {
      res.status(400).json({ error: "Elegí al menos un número (3, 6, 9, 12 o 15)" });
      return;
    }
    for (const n of dedup) {
      if (!RULETA_NUMBERS.includes(n as RuletaNumber)) {
        res.status(400).json({ error: "Solo podés elegir 3, 6, 9, 12 o 15" });
        return;
      }
    }
    picks = dedup as RuletaNumber[];
  }

  // Costo total: en la ruleta cada número adicional DUPLICA la apuesta del primero.
  // 1 número = bet, 2 = bet*2, 3 = bet*4, 4 = bet*8, 5 = bet*16.
  const totalBet = game.kind === "ruleta"
    ? Math.round(bet * Math.pow(2, Math.max(0, picks.length - 1)) * 100) / 100
    : bet;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(401).json({ error: "No autenticado" });
    return;
  }
  const balance = Number(user.balance);
  if (balance < totalBet) {
    res.status(400).json({ error: "Saldo insuficiente" });
    return;
  }

  // Ciclo: en cada bloque de 10 giros la cantidad de ganados es aleatoria.
  // Slots/dados: 1 a 4 ganados por ciclo. Ruleta: 1 a 3 ganados por ciclo.
  // El "objetivo" del ciclo se codifica en winsInCycle como bits altos (target<<4)|wins.
  const CYCLE_LEN = 10;
  const MAX_WINS_PER_CYCLE = game.kind === "ruleta" ? 3 : 4;
  let spinsInCycle = user.spinsInCycle ?? 0;
  let stored = user.winsInCycle ?? 0;
  let cycleTarget = (stored >> 4) & 0xf;
  let winsInCycle = stored & 0xf;
  if (spinsInCycle >= CYCLE_LEN || cycleTarget < 1 || cycleTarget > MAX_WINS_PER_CYCLE) {
    spinsInCycle = 0;
    winsInCycle = 0;
    cycleTarget = 1 + Math.floor(Math.random() * MAX_WINS_PER_CYCLE);
  }
  const remainingSpins = CYCLE_LEN - spinsInCycle;
  const remainingWins = cycleTarget - winsInCycle;
  let win = false;
  if (remainingWins >= remainingSpins) {
    win = true;
  } else if (remainingWins <= 0) {
    win = false;
  } else {
    win = Math.random() < remainingWins / remainingSpins;
  }
  void WIN_PROBABILITY;
  void WIN_BALANCE_FRACTION;
  // Todos los juegos: premio aleatorio entre 8% y 15% de la apuesta TOTAL.
  const winFraction = 0.08 + Math.random() * 0.07;
  const payout = win ? Math.round(totalBet * winFraction * 100) / 100 : 0;
  let nextSpins = spinsInCycle + 1;
  let nextWins = winsInCycle + (win ? 1 : 0);
  let nextStored = ((cycleTarget & 0xf) << 4) | (nextWins & 0xf);
  if (nextSpins >= CYCLE_LEN) {
    nextSpins = 0;
    nextStored = 0;
  }

  let reels: string[] = [];
  let rouletteNumber: number | undefined;
  let rouletteColor: string | undefined;
  let diceRolls: number[] | undefined;

  if (game.kind === "slot") {
    reels = spinSlot(game.symbols, win);
  } else if (game.kind === "ruleta" && picks.length > 0) {
    const r = spinRuleta(picks, win);
    rouletteNumber = r.number;
    rouletteColor = win ? "GANA" : "PIERDE";
    reels = [String(r.number), picks.join(","), win ? "GANA" : "PIERDE"];
  } else if (game.kind === "dados") {
    const dice = rollDice(3);
    diceRolls = dice;
    if (win) {
      const v = 1 + Math.floor(Math.random() * 6);
      diceRolls = [v, v, v];
    } else if (diceRolls[0] === diceRolls[1] && diceRolls[1] === diceRolls[2]) {
      diceRolls[2] = ((diceRolls[2]! % 6) + 1);
    }
    reels = diceRolls.map(String);
  }

  // Si gana: conserva su apuesta y suma el premio (8-15% del total).
  // Si pierde: se le descuenta la apuesta total.
  const newBalance = win ? balance + payout : balance - totalBet;

  await db
    .update(usersTable)
    .set({
      balance: newBalance.toFixed(2),
      spinsInCycle: nextSpins,
      winsInCycle: nextStored,
    })
    .where(eq(usersTable.id, userId));

  const result: Record<string, unknown> = {
    win,
    payout,
    balance: newBalance,
    reels,
  };
  if (rouletteNumber !== undefined) result.rouletteNumber = rouletteNumber;
  if (rouletteColor !== undefined) result.rouletteColor = rouletteColor;
  if (diceRolls !== undefined) result.diceRolls = diceRolls;
  res.json(result);
});

export default router;
