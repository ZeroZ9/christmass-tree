// Firework sounds synthesized with the Web Audio API, so no audio files are needed.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;

function getContext() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
    // 2 seconds of white noise, reused for every boom and crackle
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return ctx;
}

/** Call from a click handler: browsers only allow sound after a user gesture. */
export function unlockFireworkSound() {
  const c = getContext();
  if (c && c.state === "suspended") c.resume();
}

function noiseSource(c: AudioContext) {
  const src = c.createBufferSource();
  src.buffer = noise;
  return src;
}

/** Rising whistle while the rocket climbs. */
export function playWhistle(duration = 0.8) {
  const c = getContext();
  if (!c || !master || c.state !== "running") return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(500 + Math.random() * 200, t);
  osc.frequency.exponentialRampToValueAtTime(1600 + Math.random() * 600, t + duration);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.035, t + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + duration + 0.05);
}

/** Boom and rumble when the rocket bursts. */
export function playBoom() {
  const c = getContext();
  if (!c || !master || c.state !== "running") return;
  const t = c.currentTime;

  // Deep thump
  const thump = c.createOscillator();
  thump.type = "sine";
  thump.frequency.setValueAtTime(110, t);
  thump.frequency.exponentialRampToValueAtTime(35, t + 0.5);
  const thumpGain = c.createGain();
  thumpGain.gain.setValueAtTime(0.9, t);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
  thump.connect(thumpGain).connect(master);
  thump.start(t);
  thump.stop(t + 0.75);

  // Rumbling blast: noise through a lowpass that closes as it fades
  const blast = noiseSource(c);
  const lowpass = c.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.setValueAtTime(2500 + Math.random() * 1000, t);
  lowpass.frequency.exponentialRampToValueAtTime(150, t + 1.6);
  const blastGain = c.createGain();
  blastGain.gain.setValueAtTime(0.0001, t);
  blastGain.gain.exponentialRampToValueAtTime(0.7, t + 0.01);
  blastGain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
  blast.connect(lowpass).connect(blastGain).connect(master);
  blast.start(t, Math.random() * 0.2);
  blast.stop(t + 1.9);
}
