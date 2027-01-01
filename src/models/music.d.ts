// The pieces: the game ones (js/music/songs.js), Mimeth's band (circus.js) and the title theme (theme.js)

interface SongNote {
  /** Semitones from C5; null: a rest */
  readonly n: number | null;
  /** In eighths, and where it starts */
  readonly len: number;
  readonly pos: number;
}

interface Chord {
  /** Semitones of the root from C */
  readonly r: number;
  readonly min: boolean;
  readonly seven: boolean;
}

interface Song {
  /** Eighths in a bar */
  readonly bar: number;
  /** How slow it is compared with the game's tempo */
  readonly sp: number;
  /** Played by Mimeth's band */
  readonly circus: boolean;
  readonly notes: readonly SongNote[];
  readonly len: number;
  /** For each bar, one or two chords */
  readonly ch: readonly (readonly Chord[])[];
}

/** A score as written: eighths in a bar, slowness, chords, melody */
type Score = readonly [bar: number, sp: number, chords: string, melody: string];

interface CircusDesk {
  readonly ctx: BaseAudioContext;
  readonly input: GainNode;
  readonly pitch: GainNode;
  readonly sag: ConstantSourceNode;
  readonly motors: readonly AudioScheduledSourceNode[];
  readonly reed: PeriodicWave;
  readonly hiss: AudioBuffer;
}

/** A burst of filtered noise */
interface Brush {
  readonly type: BiquadFilterType;
  readonly at: number;
  readonly d: number;
}

type ThemeVoice = 'brass' | 'flute' | 'pulse' | 'alto' | 'pad' | 'harp' | 'chip' | 'bass';
type BassLine = 'long' | 'march' | 'gallop' | 'lilt';

/** One of the oscillators that make up a voice */
interface VoiceLayer {
  /** A waveform, or the width of a square wave */
  readonly wave: OscillatorType | number;
  readonly vol: number;
  readonly attack?: number;
  readonly cut?: number;
  readonly shift?: number;
  readonly detune?: number;
  readonly vibrato?: number;
  readonly pluck?: boolean;
}

interface ThemePart {
  /** One chord per bar */
  readonly ch: string;
  /** Bars split by | */
  readonly mel: string;
  readonly lead: ThemeVoice;
  readonly alto?: boolean;
  readonly bass?: BassLine;
  readonly pad?: boolean;
  /** Voice, eighths per note, order of the notes of the chord */
  readonly arp?: readonly [voice: ThemeVoice, step: number, order: string];
  readonly drums?: string | readonly string[];
}

/** One bar ready to play */
interface ThemeBar extends Omit<ThemePart, 'drums'> {
  readonly notes: readonly SongNote[];
  readonly len: number;
  readonly root: number;
  readonly tones: readonly number[];
  readonly drums: string;
}

interface Theme {
  readonly bar: number;
  /** Seconds of an eighth */
  readonly e: number;
  readonly bars: readonly ThemeBar[];
  /** Where it starts again from */
  readonly loopBar: number;
  readonly seconds: number;
}

/** Where all the voices of the theme go through */
interface ThemeDesk {
  readonly ctx: AudioContext;
  readonly bus: GainNode;
  readonly echo: DelayNode;
  readonly noise: AudioBuffer;
  pulse(duty: number): PeriodicWave;
}
