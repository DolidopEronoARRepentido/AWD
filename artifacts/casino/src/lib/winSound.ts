let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const Ctor =
        (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
          .AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function playCoinChime(audio: AudioContext, startAt: number) {
  // Acordes ascendentes estilo "cha-ching" / monedas
  const notes = [
    { f: 880, t: 0.0, d: 0.12 },
    { f: 1175, t: 0.06, d: 0.14 },
    { f: 1568, t: 0.12, d: 0.18 },
    { f: 2093, t: 0.2, d: 0.24 },
  ];
  notes.forEach((n) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(n.f, startAt + n.t);
    gain.gain.setValueAtTime(0, startAt + n.t);
    gain.gain.linearRampToValueAtTime(0.18, startAt + n.t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + n.t + n.d);
    osc.connect(gain).connect(audio.destination);
    osc.start(startAt + n.t);
    osc.stop(startAt + n.t + n.d + 0.05);
  });
}

function playYeehawWhistle(audio: AudioContext, startAt: number) {
  // Silbido ascendente tipo "yija" / vaquero
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(520, startAt);
  osc.frequency.linearRampToValueAtTime(880, startAt + 0.18);
  osc.frequency.linearRampToValueAtTime(1320, startAt + 0.42);
  osc.frequency.linearRampToValueAtTime(1760, startAt + 0.62);
  gain.gain.setValueAtTime(0, startAt);
  gain.gain.linearRampToValueAtTime(0.22, startAt + 0.05);
  gain.gain.linearRampToValueAtTime(0.22, startAt + 0.55);
  gain.gain.exponentialRampToValueAtTime(0.001, startAt + 0.75);
  osc.connect(gain).connect(audio.destination);
  osc.start(startAt);
  osc.stop(startAt + 0.8);
}

function speakYija() {
  if (typeof window === "undefined") return;
  const synth = window.speechSynthesis;
  if (!synth) return;
  try {
    synth.cancel();
    const u = new SpeechSynthesisUtterance("¡yiiiijaaa!");
    u.lang = "es-AR";
    u.rate = 1.05;
    u.pitch = 1.6;
    u.volume = 1;
    const voices = synth.getVoices();
    const es = voices.find((v) => v.lang.startsWith("es"));
    if (es) u.voice = es;
    synth.speak(u);
  } catch {
    // ignore
  }
}

export function playWinSound() {
  const audio = getCtx();
  if (audio) {
    const t0 = audio.currentTime + 0.02;
    playCoinChime(audio, t0);
    playYeehawWhistle(audio, t0 + 0.18);
  }
  // Voz "yija" en paralelo
  setTimeout(() => speakYija(), 150);
}

// Activación previa: muchos navegadores requieren un gesto del usuario
// antes de permitir audio. Llamar a esto en el primer click.
export function unlockAudio() {
  const audio = getCtx();
  if (!audio) return;
  if (audio.state === "suspended") void audio.resume();
  if (typeof window !== "undefined" && window.speechSynthesis) {
    try {
      // Forzar carga de voces
      window.speechSynthesis.getVoices();
    } catch {
      // ignore
    }
  }
}
