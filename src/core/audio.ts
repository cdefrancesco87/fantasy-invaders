// Sound effects

let audioCtx: AudioContext | undefined;
// eslint-disable-next-line prefer-const -- the tests switch it
let quiet = false; // silences the effects while the rules are shown

function playSound(f: number, d: number, type: OscillatorType = 'square', to?: number) {
  if (!audioCtx || quiet) return;
  const o = audioCtx.createOscillator();
  const a = audioCtx.createGain();
  const t = audioCtx.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  a.gain.setValueAtTime(0.05, t);
  a.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(a).connect(audioCtx.destination);
  o.start(t);
  o.stop(t + d);
}

/** Dull thud: a low knock plus a breath of muffled noise. force from 0 to 1. */
function playThud(force = 0.6) {
  if (!audioCtx || quiet) return;
  const t = audioCtx.currentTime;
  const length = 0.16;

  const body = audioCtx.createOscillator();
  const bodyGain = audioCtx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(190, t);
  body.frequency.exponentialRampToValueAtTime(55, t + length);
  bodyGain.gain.setValueAtTime(0.32 * force, t);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, t + length);
  body.connect(bodyGain).connect(audioCtx.destination);
  body.start(t);
  body.stop(t + length);

  const samples = Math.floor(audioCtx.sampleRate * 0.07);
  const buffer = audioCtx.createBuffer(1, samples, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < samples; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / samples) ** 2;
  const knock = audioCtx.createBufferSource();
  const muffle = audioCtx.createBiquadFilter();
  const knockGain = audioCtx.createGain();
  knock.buffer = buffer;
  muffle.type = 'lowpass';
  muffle.frequency.value = 650;
  knockGain.gain.value = 0.5 * force;
  knock.connect(muffle).connect(knockGain).connect(audioCtx.destination);
  knock.start(t);
}

function audio() {
  try {
    audioCtx = audioCtx || new AudioContext();
    audioCtx.resume().catch(() => {}); // refused if a gesture is missing: tried again at the next one
  } catch (e) {}
}

/**
 * The bosses' voices, with their volume. Those of the chip have frames and score (new at every render, because some have a
 * memory); the richer ones their own steps and sample rate.
 */
/** Renders a voice a little at a time; the last step gives the samples */
type VoiceSteps = Generator<undefined, Float32Array<ArrayBuffer>, void>;

type Voice = { volume: number; rate?: number } & (
  { frames: number; score: () => ChipScore; steps?: undefined } | { steps: () => VoiceSteps }
);

const CHIP_SOUNDS: Record<ChipSound, Voice> = {
  roar: { frames: ROAR_FRAMES, score: roarScore, volume: 0.08 }, // Vessara's roar
  laugh: { frames: LAUGH_FRAMES, score: () => laughScore, volume: 0.13 }, // Grizzak's laugh
  knightLaugh: { frames: KNIGHT_LAUGH_FRAMES, score: () => knightLaughScore, volume: 0.1 }, // Dravok's laugh
  toll: { frames: TOLL_FRAMES, score: () => tollScore, volume: 0.1 }, // a bell toll, at Morvane's entrance
  dragonRoar: { rate: BEAST_RATE, steps: dragonRoarSteps, volume: 0.24 }, // Nyxaroth's roar
  blaze: { rate: BEAST_RATE, steps: () => dragonFireSteps(DRAGON_BLAZE_TIME), volume: 0.24 }, // his breath
  puff: { rate: BEAST_RATE, steps: () => dragonFireSteps(DRAGON_PUFF_TIME), volume: 0.12 }, // his fireballs
  golemRoar: { frames: GOLEM_ROAR_FRAMES, score: golemRoarScore, volume: 0.13 }, // Gorm's roar
};

const chipSounds: Partial<Record<ChipSound, AudioBuffer>> = {}; // the ones already rendered

/** The voice a little at a time: every next() goes on, the last one gives the samples */
function voiceSteps(name: ChipSound, out: BaseAudioContext): VoiceSteps {
  const voice = CHIP_SOUNDS[name];
  return voice.steps ? voice.steps() : chipSteps(out.sampleRate, voice.frames, voice.score());
}

function keepChip(name: ChipSound, out: BaseAudioContext, samples: Float32Array<ArrayBuffer>) {
  chipSounds[name] = out.createBuffer(1, samples.length, CHIP_SOUNDS[name].rate ?? out.sampleRate);
  chipSounds[name].copyToChannel(samples, 0);
}

/** Job for warm: renders the voice a little at a time; returns false until it is done */
function chipJob(name: ChipSound): Job {
  let steps: VoiceSteps | null = null;
  return () => {
    if (!audioCtx || chipSounds[name]) return true;
    steps ??= voiceSteps(name, audioCtx);
    const { done, value } = steps.next();
    if (done) keepChip(name, audioCtx, value);
    return done;
  };
}

/** Plays a voice; if it is not ready yet it renders it at once. out and start only serve to record it outside the game */
function playChip(name: ChipSound, out: BaseAudioContext | undefined = audioCtx, start = out?.currentTime) {
  if (!out || quiet) return;
  const { volume } = CHIP_SOUNDS[name];
  if (!chipSounds[name]) keepChip(name, out, lastStep(voiceSteps(name, out)));
  const source = out.createBufferSource();
  const level = out.createGain();
  source.buffer = chipSounds[name] ?? null;
  level.gain.value = volume;
  source.connect(level).connect(out.destination);
  source.start(start);
}

const playRoar = (out?: BaseAudioContext, start?: number) => playChip('roar', out, start);
const playLaugh = (out?: BaseAudioContext, start?: number) => playChip('laugh', out, start);
const playKnightLaugh = (out?: BaseAudioContext, start?: number) => playChip('knightLaugh', out, start);
const playToll = (out?: BaseAudioContext, start?: number) => playChip('toll', out, start);
const playDragonRoar = (out?: BaseAudioContext, start?: number) => playChip('dragonRoar', out, start);
const playBlaze = (out?: BaseAudioContext, start?: number) => playChip('blaze', out, start);
const playPuff = (out?: BaseAudioContext, start?: number) => playChip('puff', out, start);
const playGolemRoar = (out?: BaseAudioContext, start?: number) => playChip('golemRoar', out, start);
