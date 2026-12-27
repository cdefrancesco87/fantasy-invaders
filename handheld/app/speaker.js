// The thread of the sound: computes it a little ahead and hands it to SDL, so it never skips while the game draws
const { workerData, parentPort, receiveMessageOnPort } = require('node:worker_threads');
const sdl = require('./sdl.js');
const { Mixer, BLOCK } = require('./mixer.js');

const { rate, clock, port } = workerData;
const AHEAD = 0.05; // seconds of sound always ready
const BLOCKS = 4; // at a time

const time = new Float64Array(clock);
const nap = new Int32Array(new SharedArrayBuffer(4));
const wanted = {
  freq: rate,
  format: sdl.S16,
  channels: 2,
  silence: 0,
  samples: 512,
  padding: 0,
  size: 0,
  callback: null,
  userdata: null,
};
const device = sdl.openAudio(null, 0, wanted, {}, 0);
if (!device) parentPort.postMessage({ failed: sdl.error() });
else sdl.pauseAudio(device, 0);

const mixer = new Mixer(rate);
const pcm = new Int16Array(BLOCK * BLOCKS * 2);
let silent = performance.now(); // without a device the time still has to pass

function fill() {
  for (let b = 0; b < BLOCKS; b++) {
    const out = mixer.render();
    for (let i = 0; i < BLOCK; i++) {
      const v = out ? Math.max(-1, Math.min(1, out[i])) * 32767 : 0;
      pcm[(b * BLOCK + i) * 2] = pcm[(b * BLOCK + i) * 2 + 1] = v;
    }
  }
  if (device) sdl.queueAudio(device, pcm, pcm.byteLength);
  time[0] = mixer.now;
}

const hungry = () => {
  if (device) return sdl.queuedAudio(device) < AHEAD * rate * 4;
  if (performance.now() < silent) return false;
  silent += (BLOCK * BLOCKS * 1000) / rate;
  return true;
};

for (;;) {
  for (let m = receiveMessageOnPort(port); m; m = receiveMessageOnPort(port))
    for (const message of m.message) mixer.apply(message);
  // one piece at a time: if the console cannot keep up, the game is still listened to
  const late = hungry();
  if (late) fill();
  if (mixer.ended.length) port.postMessage(mixer.ended.splice(0));
  if (!late) Atomics.wait(nap, 0, 0, 4);
}
