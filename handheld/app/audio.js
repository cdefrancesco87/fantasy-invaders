// AudioContext as the game expects it. It only takes notes: the sound is computed in another thread (speaker.js, mixer.js)
const { Worker, MessageChannel } = require('node:worker_threads');
const path = require('node:path');

const RATE = 32000;

let send = () => {}; // where the notes go
let nextId = 1;
const listeners = new Map(); // who wants to know when it ends
const forget = new FinalizationRegistry(([what, id]) => send([what, id]));

class Param {
  constructor(node, name, value) {
    Object.assign(this, { node, name });
    this.current = value;
  }

  get value() {
    return this.current;
  }

  set value(value) {
    this.current = value;
    send(['value', this.node.id, this.name, value]);
  }

  curve(...args) {
    send(['curve', this.node.id, this.name, ...args]);
    return this;
  }

  setValueAtTime(value, t) {
    return this.curve('set', value, t);
  }

  linearRampToValueAtTime(value, t) {
    return this.curve('linear', value, t);
  }

  exponentialRampToValueAtTime(value, t) {
    return this.curve('exponential', value, t);
  }

  setTargetAtTime(value, t, constant) {
    return this.curve('target', value, t, constant);
  }

  cancelScheduledValues(t) {
    return this.curve('cancel', 0, t);
  }
}

class AudioNode {
  constructor(context, kind, params = {}) {
    this.context = context;
    this.id = nextId++;
    for (const name in params) this[name] = new Param(this, name, params[name]);
    send(['new', this.id, kind]);
    forget.register(this, ['free', this.id]);
  }

  connect(to) {
    if (to instanceof Param) send(['connect', this.id, to.node.id, to.name]);
    else send(['connect', this.id, to.id]);
    return to;
  }

  disconnect(to) {
    if (!to) send(['disconnect', this.id]);
    else if (to instanceof Param) send(['disconnect', this.id, to.node.id, to.name]);
    else send(['disconnect', this.id, to.id]);
  }

  set type(type) {
    send(['type', this.id, type]);
  }

  set curve(curve) {
    send(['set', this.id, 'curve', curve]);
  }

  set buffer(buffer) {
    buffer.publish();
    send(['data', this.id, buffer.id]);
  }

  setPeriodicWave({ key, heights }) {
    send(['wave', this.id, key, heights]);
  }

  start(t = 0) {
    send(['start', this.id, t]);
  }

  stop(t = 0) {
    send(['stop', this.id, t]);
  }

  set onended(fn) {
    listeners.set(this.id, fn);
  }
}

class AudioBuffer {
  constructor(length, rate) {
    this.id = nextId++;
    this.sampleRate = rate;
    this.samples = new Float32Array(length);
    forget.register(this, ['freeBuffer', this.id]);
  }

  getChannelData() {
    return this.samples;
  }

  copyToChannel(samples) {
    this.samples.set(samples);
  }

  /** It is handed over the first time it plays */
  publish() {
    if (!this.published) send(['buffer', this.id, this.samples, this.sampleRate]);
    this.published = true;
  }
}

class AudioContext {
  constructor() {
    this.sampleRate = RATE;
    this.state = 'running';
    this.destination = { id: 0, context: this };
    const clock = new SharedArrayBuffer(8);
    this.time = new Float64Array(clock);
    const { port1, port2 } = new MessageChannel();
    const worker = new Worker(path.join(__dirname, 'speaker.js'), {
      workerData: { rate: RATE, clock, port: port2 },
      transferList: [port2],
    });
    worker.on('message', ({ failed }) => console.error(`no sound: ${failed}`));
    worker.on('error', (e) => console.error('sound stopped:', e));
    worker.unref();
    port1.on('message', (ids) => {
      for (const id of ids) {
        listeners.get(id)?.();
        listeners.delete(id);
      }
    });
    port1.unref();
    // the notes of the same moment leave together
    let bundle = [];
    send = (message) => {
      if (bundle.push(message) > 1) return;
      queueMicrotask(() => {
        port1.postMessage(bundle);
        bundle = [];
      });
    };
  }

  get currentTime() {
    return this.time[0];
  }

  resume() {
    return Promise.resolve();
  }

  suspend() {
    return Promise.resolve();
  }

  createGain() {
    return new AudioNode(this, 'Gain', { gain: 1 });
  }

  createOscillator() {
    return new AudioNode(this, 'Oscillator', { frequency: 440, detune: 0 });
  }

  createConstantSource() {
    return new AudioNode(this, 'Constant', { offset: 1 });
  }

  createBufferSource() {
    return new AudioNode(this, 'BufferSource');
  }

  createBiquadFilter() {
    return new AudioNode(this, 'Biquad', { frequency: 350 });
  }

  createWaveShaper() {
    return new AudioNode(this, 'Shaper');
  }

  createDelay() {
    return new AudioNode(this, 'Delay', { delayTime: 0 });
  }

  createBuffer(channels, length, rate) {
    return new AudioBuffer(length, rate);
  }

  createPeriodicWave(real, heights) {
    return { heights, key: Array.from(heights, (h) => h.toFixed(4)).join() };
  }
}

module.exports = { AudioContext };
