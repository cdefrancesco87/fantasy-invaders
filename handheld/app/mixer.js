// The part of the browser's Web Audio that the game uses, computed here: a graph of nodes, a small block at a time.
// It knows nothing about threads or devices: apply() takes the messages of audio.js, render() gives the samples

const BLOCK = 128;
const CHUNK = 32; // curves are computed exactly at every chunk, in straight lines in between
const TABLE = 2048;

const lerp = (a, b, k) => a + (b - a) * k;

// ----- Values that change over time -----

class Param {
  constructor(value) {
    this.value = value;
    this.events = [];
    this.inputs = [];
    this.out = new Float32Array(BLOCK);
  }

  schedule(kind, value, t, extra) {
    if (kind === 'cancel') {
      this.events = this.events.filter((e) => e.t < t);
      return;
    }
    let i = this.events.length;
    while (i > 0 && this.events[i - 1].t > t) i--;
    this.events.splice(i, 0, { kind, value, t, extra });
  }

  /** The value at the instant t */
  at(t) {
    const { events } = this;
    let value = this.value;
    let since = 0;
    for (let i = 0; i < events.length; i++) {
      const e = events[i];
      if (e.t > t) {
        if (e.kind !== 'linear' && e.kind !== 'exponential') return value;
        const k = (t - since) / (e.t - since);
        return e.kind === 'linear' ? lerp(value, e.value, k) : value * (e.value / value) ** k;
      }
      if (e.kind === 'target') {
        const until = events[i + 1] && events[i + 1].t <= t ? events[i + 1].t : t;
        value = e.value + (value - e.value) * Math.exp(-(until - e.t) / e.extra);
      } else value = e.value;
      since = e.t;
    }
    return value;
  }

  /** Forgets the past, so that long pieces do not get slower and slower */
  tidy(t) {
    const { events } = this;
    while (
      events.length > 1 &&
      events[1].t <= t &&
      events[0].kind !== 'target' &&
      events[1].kind !== 'target'
    )
      this.value = events.shift().value;
  }

  /** The values of a block, or a single number if it does not change */
  block(mixer) {
    const { events, inputs, out } = this;
    const { now, rate } = mixer;
    const last = events.at(-1);
    const settled = !last || (last.t <= now && last.kind !== 'target');
    const still = last ? last.value : this.value;
    if (settled && !inputs.length) return still;
    if (!settled) {
      let from = this.at(now);
      for (let i = 0; i < BLOCK; i += CHUNK) {
        const [start, end] = [now + i / rate, now + (i + CHUNK) / rate];
        const to = this.at(end);
        // a jump must stay a jump: spread over the chunk it would be heard as a click
        if (events.some((e) => e.t > start && e.t <= end))
          for (let k = 0; k < CHUNK; k++) out[i + k] = this.at(start + k / rate);
        else for (let k = 0, step = (to - from) / CHUNK; k < CHUNK; k++) out[i + k] = from + step * k;
        from = to;
      }
      this.tidy(now);
    } else out.fill(still);
    for (const input of inputs) {
      const add = input.pull(mixer);
      if (add) for (let i = 0; i < BLOCK; i++) out[i] += add[i];
    }
    return out;
  }
}

// ----- Waves: one table for each number of harmonics, so that high notes do not whistle -----

const HARMONICS = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256];

const SHAPES = {
  sine: (k) => (k === 1 ? 1 : 0),
  square: (k) => (k % 2 ? 4 / (Math.PI * k) : 0),
  sawtooth: (k) => (k % 2 ? 2 : -2) / (Math.PI * k),
  triangle: (k) => (k % 2 ? (k % 4 === 1 ? 8 : -8) / (Math.PI * k) ** 2 : 0),
};

const SINE = Float64Array.from({ length: TABLE }, (_, i) => Math.sin((i / TABLE) * Math.PI * 2));

class Wave {
  /** height(k): how strong the k-th harmonic is; most: how many there are */
  constructor(height, most = 256) {
    this.tables = [];
    const sum = new Float64Array(TABLE);
    let done = 0;
    for (const count of HARMONICS) {
      for (; done < Math.min(count, most); done++) {
        const k = done + 1;
        const h = height(k);
        if (h) for (let i = 0; i < TABLE; i++) sum[i] += h * SINE[(i * k) % TABLE];
      }
      const table = new Float32Array(TABLE + 1);
      table.set(sum);
      table[TABLE] = table[0];
      this.tables.push(table);
    }
    // like browsers: the richest table reaches 1
    const peak = this.tables.at(-1).reduce((top, v) => Math.max(top, Math.abs(v)), 0) || 1;
    for (const table of this.tables) for (let i = 0; i <= TABLE; i++) table[i] /= peak;
  }

  tableFor(hz, rate) {
    const room = rate / 2 / Math.max(1, Math.abs(hz));
    let i = HARMONICS.length - 1;
    while (i > 0 && HARMONICS[i] > room) i--;
    return this.tables[i];
  }
}

const waves = {};
const waveOf = (type) => (waves[type] ??= new Wave(SHAPES[type]));

// ----- Nodes -----

class Node {
  constructor() {
    this.inputs = [];
    this.outputs = [];
    this.out = new Float32Array(BLOCK);
    this.stamp = -1;
    this.result = null;
  }

  /** The samples of the block, or null for silence; computed only once however many ask for them */
  pull(mixer) {
    if (this.stamp === mixer.stamp) return this.result;
    this.stamp = mixer.stamp;
    this.result = null;
    this.result = this.compute(mixer);
    return this.result;
  }

  /** Everything that arrives, summed */
  mix(mixer) {
    const { out, inputs } = this;
    let any = false;
    for (let n = 0; n < inputs.length; n++) {
      const input = inputs[n].pull(mixer);
      if (!input) continue;
      if (any) for (let i = 0; i < BLOCK; i++) out[i] += input[i];
      else out.set(input);
      any = true;
    }
    return any ? out : null;
  }

  compute(mixer) {
    return this.mix(mixer);
  }

  attach(to) {
    if (!this.outputs.includes(to)) this.outputs.push(to);
    if (!to.inputs.includes(this)) to.inputs.push(this);
    if (to.asleep) to.wake();
  }

  detach(to) {
    for (const o of to ? [to] : this.outputs) {
      const at = o.inputs.indexOf(this);
      if (at >= 0) o.inputs.splice(at, 1);
    }
    this.outputs = to ? this.outputs.filter((o) => o !== to) : [];
  }

  /** With nothing arriving it steps aside: whoever receives it no longer has to ask. It comes back when something is connected */
  sleep() {
    this.asleep = true;
    for (const o of this.outputs) {
      const at = o.inputs.indexOf(this);
      if (at >= 0) o.inputs.splice(at, 1);
      if (idle(o)) o.sleep();
    }
  }

  wake() {
    this.asleep = false;
    for (const o of this.outputs) {
      if (!o.inputs.includes(this)) o.inputs.push(this);
      if (o.asleep) o.wake();
    }
  }
}

class Gain extends Node {
  constructor() {
    super();
    this.gain = new Param(1);
  }

  compute(mixer) {
    const out = this.mix(mixer);
    if (!out) return null;
    const gain = this.gain.block(mixer);
    if (typeof gain === 'number') {
      if (gain !== 1) for (let i = 0; i < BLOCK; i++) out[i] *= gain;
    } else for (let i = 0; i < BLOCK; i++) out[i] *= gain[i];
    return out;
  }
}

/** Nothing arrives any more. An echo is never idle: it still has its tail */
const idle = (o) => o instanceof Node && !(o instanceof Delay) && !o.inputs.length && !o.asleep;

/** Something that starts and stops */
class Source extends Node {
  constructor() {
    super();
    this.start = Infinity;
    this.stop = Infinity;
    this.over = false;
  }

  compute(mixer) {
    const { now, rate } = mixer;
    if (this.over || this.start >= now + BLOCK / rate) return null;
    if (this.stop <= now) return this.finish(mixer);
    const from = Math.max(0, Math.ceil((this.start - now) * rate));
    const to = Math.min(BLOCK, Math.ceil((this.stop - now) * rate));
    this.out.fill(0);
    this.sound(mixer, from, to);
    return this.out;
  }

  finish(mixer) {
    this.over = true;
    mixer.finished.push(this);
    return null;
  }
}

class Oscillator extends Source {
  constructor() {
    super();
    this.frequency = new Param(440);
    this.detune = new Param(0);
    this.wave = waveOf('sine');
    this.phase = 0;
  }

  sound(mixer, from, to) {
    const { out, wave } = this;
    const { rate } = mixer;
    const frequency = this.frequency.block(mixer);
    const detune = this.detune.block(mixer);
    let { phase } = this;
    for (let i = from; i < to;) {
      // the pitch is updated at every chunk
      const until = Math.min(to, (((i / CHUNK) | 0) + 1) * CHUNK);
      const cents = typeof detune === 'number' ? detune : detune[i];
      let hz = typeof frequency === 'number' ? frequency : frequency[i];
      if (cents) hz *= 2 ** (cents / 1200);
      const table = wave.tableFor(hz, rate);
      const step = (hz * TABLE) / rate;
      for (; i < until; i++) {
        const at = phase | 0;
        const a = table[at];
        out[i] = a + (table[at + 1] - a) * (phase - at);
        phase += step;
        if (phase >= TABLE) phase -= TABLE;
      }
    }
    this.phase = phase;
  }
}

class BufferSource extends Source {
  constructor() {
    super();
    this.position = 0;
    this.data = null;
  }

  sound(mixer, from, to) {
    const { out, data } = this;
    if (!data) return;
    const step = data.rate / mixer.rate;
    const { samples } = data;
    let { position } = this;
    for (let i = from; i < to && position < samples.length; i++, position += step) {
      const at = position | 0;
      const a = samples[at];
      out[i] = a + ((samples[at + 1] || 0) - a) * (position - at);
    }
    this.position = position;
    if (position >= samples.length) this.stop = 0;
  }
}

class Constant extends Source {
  constructor() {
    super();
    this.offset = new Param(1);
  }

  sound(mixer, from, to) {
    const offset = this.offset.block(mixer);
    for (let i = from; i < to; i++) this.out[i] = typeof offset === 'number' ? offset : offset[i];
  }
}

class Biquad extends Node {
  constructor() {
    super();
    this.type = 'lowpass';
    this.frequency = new Param(350);
    this.q = 1;
    [this.x1, this.x2, this.y1, this.y2] = [0, 0, 0, 0];
  }

  compute(mixer) {
    const input = this.mix(mixer);
    if (!input && Math.abs(this.y1) + Math.abs(this.y2) < 1e-6) return null;
    const { out, type } = this;
    if (!input) out.fill(0);
    const hz = this.frequency.block(mixer);
    const w = (2 * Math.PI * Math.min(mixer.rate * 0.49, typeof hz === 'number' ? hz : hz[0])) / mixer.rate;
    const [sin, cos] = [Math.sin(w), Math.cos(w)];
    // Web Audio reads Q in decibels for lowpass and highpass, as a plain number for bandpass
    const alpha = sin / 2 / (type === 'bandpass' ? this.q : 10 ** (this.q / 20));
    const a0 = 1 + alpha;
    const b1 = (type === 'lowpass' ? 1 - cos : type === 'highpass' ? -1 - cos : 0) / a0;
    const b0 = type === 'bandpass' ? alpha / a0 : Math.abs(b1) / 2;
    const b2 = type === 'bandpass' ? -b0 : b0;
    const a1 = (-2 * cos) / a0;
    const a2 = (1 - alpha) / a0;
    let { x1, x2, y1, y2 } = this;
    for (let i = 0; i < BLOCK; i++) {
      const x = out[i];
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      out[i] = y;
    }
    Object.assign(this, { x1, x2, y1, y2 });
    return out;
  }
}

class Shaper extends Node {
  constructor() {
    super();
    this.curve = null;
  }

  compute(mixer) {
    const out = this.mix(mixer);
    const { curve } = this;
    if (!out || !curve) return out;
    const half = (curve.length - 1) / 2;
    for (let i = 0; i < BLOCK; i++) {
      const at = Math.max(0, Math.min(curve.length - 1.001, (out[i] + 1) * half));
      out[i] = lerp(curve[at | 0], curve[(at | 0) + 1], at % 1);
    }
    return out;
  }
}

/** The input is read at the end of the block: that is what lets an echo feed itself */
class Delay extends Node {
  constructor() {
    super();
    this.delayTime = new Param(0);
    this.line = null;
    this.head = 0;
  }

  compute(mixer) {
    this.line ??= new Float32Array(mixer.rate + BLOCK);
    const { out, line, head } = this;
    const back = Math.max(BLOCK, Math.round(this.delayTime.value * mixer.rate));
    for (let i = 0; i < BLOCK; i++) out[i] = line[(head + i - back + line.length) % line.length];
    mixer.late.push(this);
    return out;
  }

  record(mixer) {
    const { line, head } = this;
    const held = this.out;
    this.out = this.spare ??= new Float32Array(BLOCK); // whoever has already read the block keeps it
    const input = this.mix(mixer);
    for (let i = 0; i < BLOCK; i++) line[(head + i) % line.length] = input ? input[i] : 0;
    this.out = held;
    this.head = (head + BLOCK) % line.length;
  }
}

const KINDS = { Gain, Oscillator, BufferSource, Constant, Biquad, Shaper, Delay };

class Mixer {
  constructor(rate) {
    this.rate = rate;
    this.stamp = 0;
    this.destination = new Gain();
    this.nodes = new Map([[0, this.destination]]);
    this.buffers = new Map();
    this.finished = []; // sources that ended in the block being computed
    this.late = [];
    this.ended = []; // ids to report
  }

  get now() {
    return (this.stamp * BLOCK) / this.rate;
  }

  /** One of the messages of audio.js: [what, id of the node, ...] */
  apply([what, id, ...args]) {
    const node = this.nodes.get(id);
    if (what === 'new') {
      const made = new KINDS[args[0]]();
      made.id = id;
      this.nodes.set(id, made);
    } else if (what === 'free') this.nodes.delete(id);
    else if (what === 'buffer') this.buffers.set(id, { samples: args[0], rate: args[1] });
    else if (what === 'freeBuffer') this.buffers.delete(id);
    else if (!node) return;
    else if (what === 'connect' || what === 'disconnect') {
      const [to, param] = args;
      const target = to === undefined ? undefined : param ? this.nodes.get(to)?.[param] : this.nodes.get(to);
      if (what === 'connect') {
        if (target) node.attach(target);
      } else if (to === undefined || target) node.detach(target);
    } else if (what === 'set') node[args[0]] = args[1];
    else if (what === 'value') node[args[0]].value = args[1];
    else if (what === 'curve') node[args[0]].schedule(...args.slice(1));
    else if (what === 'type') {
      if (node instanceof Oscillator) node.wave = waveOf(args[0]);
      else node.type = args[0];
    } else if (what === 'wave') node.wave = this.periodic(...args);
    else if (what === 'data') node.data = this.buffers.get(args[0]);
    else if (what === 'start') [node.start] = args;
    else if (what === 'stop') [node.stop] = args;
  }

  /** The waves made by the game, kept by content */
  periodic(key, heights) {
    this.made ??= new Map();
    if (!this.made.has(key)) this.made.set(key, new Wave((k) => heights[k] || 0, heights.length - 1));
    return this.made.get(key);
  }

  /** The next block, or null for silence. It is valid until the next call */
  render() {
    const out = this.destination.pull(this);
    for (const delay of this.late) delay.record(this);
    this.late.length = 0;
    this.stamp++;
    for (const source of this.finished) {
      const { outputs } = source;
      source.detach();
      this.ended.push(source.id);
      for (const o of outputs) if (idle(o)) o.sleep();
    }
    this.finished.length = 0;
    return out;
  }
}

module.exports = { Mixer, BLOCK };
