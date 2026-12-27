// The console's own SDL2, called directly: window, texture, buttons, sound queue. Nothing to compile
const koffi = require('koffi');

const lib = koffi.load(process.env.FI_SDL || 'libSDL2-2.0.so.0');
const call = (name, result, ...args) => lib.func(`SDL_${name}`, result, args);

const AudioSpec = koffi.struct({
  freq: 'int',
  format: 'uint16',
  channels: 'uint8',
  silence: 'uint8',
  samples: 'uint16',
  padding: 'uint16',
  size: 'uint32',
  callback: 'void *',
  userdata: 'void *',
});
const Rect = koffi.struct({ x: 'int', y: 'int', w: 'int', h: 'int' });

module.exports = {
  AUDIO: 0x10,
  VIDEO: 0x20,
  PADS: 0x2200, // joysticks and controllers
  FULLSCREEN: 0x1001,
  RGBA: 376840196, // bytes in the order red, green, blue, alpha
  STREAMING: 1,
  TARGET: 2,
  VSYNC: 4,
  S16: 0x8010,

  init: call('InitSubSystem', 'int', 'uint32'),
  quit: call('Quit', 'void'),
  error: call('GetError', 'str'),
  hint: call('SetHint', 'int', 'str', 'str'),
  hideCursor: call('ShowCursor', 'int', 'int'),
  createWindow: call('CreateWindow', 'void *', 'str', 'int', 'int', 'int', 'int', 'uint32'),
  createRenderer: call('CreateRenderer', 'void *', 'void *', 'int', 'uint32'),
  outputSize: call('GetRendererOutputSize', 'int', 'void *', koffi.out('int *'), koffi.out('int *')),
  createTexture: call('CreateTexture', 'void *', 'void *', 'uint32', 'int', 'int', 'int'),
  destroyTexture: call('DestroyTexture', 'void', 'void *'),
  updateTexture: call('UpdateTexture', 'int', 'void *', 'void *', 'const void *', 'int'),
  setTarget: call('SetRenderTarget', 'int', 'void *', 'void *'),
  copy: call('RenderCopy', 'int', 'void *', 'void *', 'void *', koffi.pointer(Rect)),
  clear: call('RenderClear', 'int', 'void *'),
  present: call('RenderPresent', 'void', 'void *'),
  pollEvent: call('PollEvent', 'int', 'void *'),
  padCount: call('NumJoysticks', 'int'),
  isController: call('IsGameController', 'int', 'int'),
  openController: call('GameControllerOpen', 'void *', 'int'),
  openJoystick: call('JoystickOpen', 'void *', 'int'),
  openAudio: call(
    'OpenAudioDevice',
    'uint32',
    'str',
    'int',
    koffi.pointer(AudioSpec),
    koffi.out(koffi.pointer(AudioSpec)),
    'int',
  ),
  pauseAudio: call('PauseAudioDevice', 'void', 'uint32', 'int'),
  queueAudio: call('QueueAudio', 'int', 'uint32', 'const void *', 'uint32'),
  queuedAudio: call('GetQueuedAudioSize', 'uint32', 'uint32'),
};
