// Nyxaroth, drawn: the column, the armour in shards, the flight, the fire, the night, the dawn

const COLUMN_TOP = 201; // where the column's drawing starts
const LAVA_EDGE = 296; // whoever falls behind the nest disappears below here
const LOW_HEAD = 26; // how far he lowers his head over his chest
const WING_BEAT = 95; // milliseconds for each of the six positions
const BEAT = [
  { wings: 'up', k: 0, bob: 0 },
  { wings: 'high', k: 1, bob: 0 },
  { wings: 'level', k: 2, bob: -2 },
  { wings: 'down', k: 1, bob: -4 },
  { wings: 'lift', k: 0, bob: -2 },
  { wings: 'high', k: 0, bob: 0 },
];
const GLOW_STEPS = 14; // the plates that light up from the belly to the throat

const beatNow = () => BEAT[Math.floor(Date.now() / WING_BEAT) % BEAT.length];
const swingStep = (seconds, period) => Math.floor((seconds / period) * SWING) % SWING;
const drawPiece = ({ image, x, y }, ax, ay) => drawSprite(image, ax + x, ay + y);

// ----- The figure -----

/** The dive, k from 0 to 1: wings gathered on the way down, wide open over the prey, then hard beats to climb back */
function diveBeat(k) {
  if (k < 0.36) return { wings: 'stoop', open: 6 };
  if (k < 0.58) return { wings: 'high', open: 13 };
  return { wings: k < 0.72 ? 'down' : k < 0.86 ? 'lift' : 'up', open: 6 };
}

/** wings, lit (from 0 to 1), look, dip, open jaws, legs (k), shut eyes: how he is now */
function nyxLook() {
  const { act: pose, clock, gaze } = boss;
  const toward = heroX + 16 - bossCenter();
  const idle = Math.abs(toward) < 45 ? 0 : Math.sign(toward);
  const beat = beatNow();
  const still = boss.flying ? beat : { wings: 'folded', k: 0, bob: 0 };
  const flap = Math.floor(clock * 5) % 2 ? 'high' : 'up';
  const lower = boss.flying ? 0 : LOW_HEAD;
  const settle = (k) => Math.round((lower * Math.min(1, k)) / 6.5) * 6.5;
  const roar = 12 + (Math.floor(clock * 20) % 2);
  const looks = {
    land: { ...beat, open: 4 },
    fold: { wings: 'lift' },
    howl:
      clock < 0.12
        ? { dip: 0, open: 5, wings: 'lift' }
        : clock < HOWL_TIME - 0.2
          ? { dip: -3, open: roar, wings: flap }
          : {},
    reveal: { wings: clock < 0.15 ? 'lift' : 'folded' },
    rest: { look: idle },
    spit: {
      look: gaze,
      dip: settle(Math.min(clock, SPIT_TIME - clock) / 0.2),
      open: SPIT_SHOTS.some((at) => Math.abs(clock - at) < 0.13) ? 10 : 2,
      fire: true,
    },
    inhale: {
      look: gaze,
      dip: settle(clock / 0.25),
      lit: clock / (INHALE_TIME - 0.1),
      wings: boss.flying ? beat.wings : 'lift',
    },
    sweep: { look: boss.gaze, dip: lower, lit: 1, open: 12 },
    erupt: {
      look: idle,
      open: 6,
      wings: ERUPT_JETS.some((at) => clock >= at && clock < at + 0.3) ? 'down' : 'up',
    },
    hatch: clock < HATCH_TIME - 0.3 ? { dip: -3, open: roar, wings: flap } : {},
    gust: {
      ...(clock < GUST_WARN ? { wings: 'up' } : BEAT[Math.floor(clock / 0.06) % BEAT.length]),
      open: 5,
    },
    climb: { ...BEAT[Math.floor(clock / 0.06) % BEAT.length] },
    // the drawing reaches a little lower than his body, so that the claws touch the ground and he spares the barricades beside
    swoop: {
      ...diveBeat(clock / SWOOP_TIME),
      bob: Math.round(10 * Math.max(0, 1 - Math.abs((2 * clock) / SWOOP_TIME - 1))),
      look: 0,
      dip: 6,
    },
    glide: { look: idle },
    gloom: { dip: Math.min(7, Math.round(clock * 14)) },
    rage: clock < 0.12 ? { open: 5, wings: 'lift' } : { dip: -3, open: roar, wings: flap },
    kindle: {
      wings: 'up',
      lit: (clock * 1.1) / STOKE_TIME,
      dip: -Math.min(5, Math.round((clock / STOKE_TIME) * 8)),
    },
    blaze: { wings: 'high', lit: 1, open: 11, dip: 4 },
    part: { ...beat, open: 9 },
  };
  const look = { look: 0, dip: 0, lit: 0, open: 0, ...still, ...looks[pose] };
  look.lit = Math.min(1, Math.ceil(Math.max(0, look.lit) * GLOW_STEPS) / GLOW_STEPS);
  return look;
}

const bareSides = () => [wearing('left') ? 0 : 1, wearing('right') ? 0 : -1].filter(Boolean);

const LEAN_AXIS = 100; // the height, in his drawing, that stays put when he leans
const leaned = new WeakMap();

/** How much he leans in the dive: claws ahead on the way down, upright over the prey, head ahead on the way up */
function diveLean() {
  const k = Math.min(1, boss.clock / SWOOP_TIME);
  return (boss.side * Math.round((1 - 2 * k) * 4)) / 10;
}

/** A piece leaning to one side: every row of pixels slides by a whole step, so that the drawing stays crisp */
function leaning(piece, lean) {
  if (!lean) return piece;
  if (!leaned.has(piece)) leaned.set(piece, new Map());
  const kept = leaned.get(piece);
  if (!kept.has(lean)) {
    const { width, height } = piece.image;
    const slide = (row) => Math.round((piece.y + row - LEAN_AXIS) * lean);
    const [first, last] = [slide(0), slide(height - 1)];
    const left = Math.min(first, last);
    const canvas = document.createElement('canvas');
    Object.assign(canvas, { width: width + Math.abs(first - last), height });
    const pen = canvas.getContext('2d');
    for (let row = 0; row < height; row++)
      pen.drawImage(piece.image, 0, row, width, 1, slide(row) - left, row, width, 1);
    kept.set(lean, { image: canvas, x: piece.x + left, y: piece.y });
  }
  return kept.get(lean);
}

/** The pieces he is made of now, from the farthest to the nearest, with where they go */
function nyxPieces() {
  const { x, y } = nyxOrigin();
  const { wings, look, dip, lit, open, k, bob, fire } = nyxLook();
  const airborne = boss.flying || boss.act === 'land';
  const top = airborne ? y + bob : y;
  const head = NYX_ART.face({ look, open, lit: fire ? 1 : lit, helm: wearing('helm') });
  if (boss.act === 'swoop') {
    const lean = diveLean();
    const climbing = boss.clock > SWOOP_TIME * 0.72; // the legs stretch out again
    return [
      [leaning(NYX_ART.wings(wings), lean), x, top],
      [leaning(climbing ? NYX_ART.flying({ dip }) : NYX_ART.diving({ dip }), lean), x, top],
      [leaning(head, lean), x + Math.round(dip * lean), top + dip],
    ];
  }
  const body = boss.flying
    ? NYX_ART.flying({ look, dip, lit, k })
    : NYX_ART.perched({ look, dip, lit, chest: wearing('chest'), lost: bareSides() });
  return [
    ...(boss.flying ? [[NYX_ART.tail(swingStep(Date.now() / 1000, 1.9), false), x, top]] : []),
    [NYX_ART.wings(wings), x, top],
    [body, x, top],
    [head, x + look * 6, top + dip],
  ];
}

// ----- Armour in pieces -----

const broken = {}; // the shards of each piece of armour, by name

/** The shards of a piece: what the drawing loses without it */
function shardsOf(name) {
  if (!broken[name]) {
    const { dx, dy } = ARMOUR[name];
    const seed = { helm: 11, left: 23, right: 37, chest: 53 }[name];
    const lost = [1, -1].filter((side) => side !== { left: 1, right: -1 }[name]);
    const [whole, bare] =
      name === 'helm'
        ? [NYX_ART.face({ helm: true }), NYX_ART.face({})]
        : name === 'chest'
          ? [NYX_ART.perched({ chest: true }), NYX_ART.perched({})]
          : [NYX_ART.perched({ lost }), NYX_ART.perched({})];
    const pieces = shatterArt({
      image: whole.image,
      without: bare.image,
      hitX: dx - whole.x,
      hitY: dy - whole.y,
      seed,
      size: name === 'helm' ? 42 : 95,
    });
    broken[name] = { ...pieces, x: whole.x, y: whole.y };
  }
  return broken[name];
}

const SHARD_PULL = 330;
const COLUMN_FLOOR = 205;

/** Where a shard of armour is: it bounces once on the column, then goes on falling */
function shardSpot(shard, v, left, top) {
  const [x0, y0] = [left + shard.x, top + shard.y];
  const lands =
    (-shard.vy + Math.sqrt(shard.vy ** 2 + 2 * SHARD_PULL * Math.max(0, COLUMN_FLOOR - y0))) / SHARD_PULL;
  const free = [x0 + shard.vx * v, y0 + shard.vy * v + (SHARD_PULL * v * v) / 2];
  const middle = x0 + shard.vx * lands - W / 2;
  if (v < lands || Math.abs(middle) > 46) return free;
  const late = v - lands;
  return [
    x0 + shard.vx * lands + (shard.vx * 0.5 + middle * 1.6) * late,
    COLUMN_FLOOR - 62 * late + (SHARD_PULL * late * late) / 2,
  ];
}

/** The cracks of a piece still on, spreading little by little from where the blows land */
function drawCracks(name) {
  const worn = crackedBy(name);
  if (!wearing(name) || !worn) return;
  const { look, dip } = nyxLook();
  const { x: left, y: top, cracks, reach } = shardsOf(name);
  const [dx, dy] = name === 'helm' ? [look * 6, dip] : [0, 0];
  for (const { x, y, far } of cracks)
    if (far < reach * worn) box('#12101a', W / 2 + left + x + dx, PERCH_Y + top + y + dy, 1, 1);
}

/** The pieces that have fallen, in shards */
function drawFallen() {
  for (const { name, at } of Object.values(boss.armour)) {
    if (at === null || at > 2.6) continue;
    const pieces = shardsOf(name);
    const spot = (shard, v) => shardSpot(shard, v, W / 2 + pieces.x, PERCH_Y + pieces.y);
    drawShards(pieces, at, spot, ['#cc942a', '#6c7696', '#414862']);
  }
}

// ----- The column -----

let columnBlocks = null;

/** The blocks of the column: they come away from the top and sink into the lava */
function columnRuin() {
  if (columnBlocks) return columnBlocks;
  const ruin = shatterArt({
    image: NYX_ART.column(),
    hitX: COLUMN_W / 2,
    hitY: 4,
    seed: 71,
    size: 330,
    grain: 2,
    edge: '#120c14',
  });
  for (const block of ruin.shards) {
    block.wait = 0.05 + block.y * 0.0065 + (block.wait % 0.1);
    Object.assign(block, { vx: (block.x - COLUMN_W / 2) * 0.9, vy: -14, spin: block.spin * 0.35 });
    for (const cell of block.cells) cell.off = 0.55 + cell.luck * 1.1;
  }
  columnBlocks = ruin;
  return ruin;
}

const RUIN_TIME = 2.4;

/** Everything that stands behind the nest is cut at the lava; then the nest again, in front */
function behindNest(draw) {
  g.save();
  g.beginPath();
  g.rect(view.left, 0, view.width, LAVA_EDGE);
  g.clip();
  draw();
  g.restore();
  SCENES[wave - 1].front();
  drawShells();
}

function drawColumn() {
  if (boss.ruin !== null && boss.ruin > RUIN_TIME) return;
  const left = (W - COLUMN_W) / 2;
  behindNest(() => {
    if (boss.ruin === null) {
      const quick = ['howl', 'rage'].includes(boss.act) ? 2 : 4;
      if (!['omen', 'land'].includes(boss.act))
        drawPiece(NYX_ART.tail(swingStep(Date.now() / 1000, quick), true), W / 2, PERCH_Y); // behind the column
      return drawSprite(NYX_ART.column(), left, COLUMN_TOP);
    }
    const spot = (block, v) => [
      left + block.x + block.vx * v,
      COLUMN_TOP + block.y + block.vy * v + (SHARD_PULL * v * v) / 2,
    ];
    drawShards(columnRuin(), boss.ruin, spot, ['#62505a', '#43353f']);
  });
}

// ----- The night -----

const HOT = ['#a02c08', '#e8641a', '#ffb12a', '#fff0a0']; // fire and eyes
const lights = new WeakMap();
const shadows = new WeakMap();

/** Only what gives light in a drawing: eyes, throat, jaws */
function lightOf(image) {
  if (!lights.has(image)) {
    const { width, height } = image;
    const data = image.getContext('2d').getImageData(0, 0, width, height);
    const pixels = new Uint32Array(data.data.buffer);
    const hot = new Set(HOT.map(pack));
    for (let i = 0; i < pixels.length; i++) if (!hot.has(pixels[i])) pixels[i] = 0;
    const canvas = document.createElement('canvas');
    Object.assign(canvas, { width, height });
    canvas.getContext('2d').putImageData(data, 0, 0);
    lights.set(image, canvas);
  }
  return lights.get(image);
}

/** The silhouette of a drawing, in one colour */
function shadeOf(image, color) {
  if (!shadows.has(image)) shadows.set(image, new Map());
  const kept = shadows.get(image);
  if (!kept.has(color)) {
    const { width, height } = image;
    const canvas = document.createElement('canvas');
    Object.assign(canvas, { width, height });
    const pen = canvas.getContext('2d');
    pen.drawImage(image, 0, 0);
    pen.globalCompositeOperation = 'source-in';
    pen.fillStyle = color;
    pen.fillRect(0, 0, width, height);
    kept.set(color, canvas);
  }
  return kept.get(color);
}

/** How dark it is now: the explosive arrow brings the light back for a while, and his last hit for good */
const darkness = () => boss.night * (1 - clamp(isDying() ? boss.clock / 1.2 : boss.flare / 0.5, 0, 1));

let eggLight = null;

/** The cracks of the eggs: the only light left on the ground */
function eggCracks() {
  if (eggLight) return eggLight;
  const [left, top, width, height] = [112, 255, 96, 58];
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width, height });
  const pen = canvas.getContext('2d');
  pen.drawImage(
    SCENES[NYXAROTH * 3 + 2].image(),
    left - SceneKit.X0,
    top,
    width,
    height,
    0,
    0,
    width,
    height,
  );
  const data = pen.getImageData(0, 0, width, height);
  for (let i = 0; i < data.data.length; i += 4) {
    const [r, green, b] = data.data.subarray(i, i + 3);
    if (r < 190 || b > 90 || green > r * 0.72) data.data[i + 3] = 0;
  }
  pen.putImageData(data, 0, 0);
  eggLight = { canvas, left, top };
  return eggLight;
}

function drawNight() {
  const dark = darkness();
  if (dark <= 0) return;
  cover(`rgba(5,3,10,${0.93 * dark})`);
  const { canvas, left, top } = eggCracks();
  g.globalAlpha = dark;
  if (!boss.hatched) drawSprite(canvas, left, top);
  g.globalAlpha = 1;
  drawNightWalls(dark);
}

/** The barricades never get lost in the dark: a pale halo on those standing, the rubble of the fallen stones */
function drawNightWalls(dark) {
  for (const { x, y, stones } of walls)
    stones.forEach((stone, i) => {
      const left = x + i * STONE_W;
      if (stone > 0) return glow(left + STONE_W / 2, y + 4, 18, `rgba(170,200,255,${0.35 * dark})`);
      box('#4a5268', left + 1, y + 5, 4, 3);
      box('#717b96', left + 7, y + 4, 4, 3);
    });
  drawWalls();
}

// ----- On the ground: shadows, warnings, geysers -----

/** The shadow of the wings runs over the field, one way and then the other, bigger */
function drawOmen() {
  for (const [from, dir, size] of [
    [0.1, 1, 1],
    [1.3, -1, 1.5],
  ]) {
    const k = (boss.clock - from) / 1;
    if (k < 0 || k > 1) continue;
    const x = dir > 0 ? view.left - 200 + (view.width + 400) * k : view.right + 200 - (view.width + 400) * k;
    g.save();
    g.globalAlpha = 0.55;
    g.translate(Math.round(x), 90);
    g.scale(size, size);
    for (const { image, x: dx, y: dy } of [NYX_ART.wings('high'), NYX_ART.flying({}), NYX_ART.face({})])
      g.drawImage(shadeOf(image, '#050308'), dx, dy);
    g.restore();
  }
}

/** Warning: the ground swells and boils, and a column of light up to the sky shows where the jet will burst, faster and faster */
function drawGeyserWarning(x, t, floor) {
  const k = t / GEYSER_WARN;
  const half = GEYSER_W / 2;
  const lit = Math.floor(t * (6 + 12 * k)) % 2;
  box(lit ? 'rgba(255,177,42,.3)' : 'rgba(232,100,26,.2)', x - half, 0, GEYSER_W, floor);
  const run = Math.floor(t * 60) % 14;
  for (const edge of [x - half - 2, x + half])
    for (let y = floor - run; y > 0; y -= 14) box(lit ? '#fff0a0' : '#ff8a28', edge, y - 8, 2, 8);
  drawGeyserArt(x, floor, { t, swell: k });
  // the sign, above the barricades
  const sign = WALL_Y - 40;
  box('#1a0608', x - 5, sign, 10, 20);
  box(lit ? '#fff0a0' : '#ffb12a', x - 2, sign + 2, 4, 10);
  box(lit ? '#fff0a0' : '#ffb12a', x - 2, sign + 14, 4, 4);
}

/** It shoots up to the sky, then the column thins out until it is gone */
function drawGeyser({ x, t }) {
  const floor = HERO_Y + 28;
  if (t < GEYSER_WARN) return drawGeyserWarning(Math.round(x), t, floor);
  const since = t - GEYSER_WARN;
  drawGeyserArt(x, floor, {
    t: since,
    swell: 1,
    since,
    sunk: clamp((since - GEYSER_TIME) / GEYSER_FALL, 0, 1),
  });
}

/** Before the dive: his shadow, wings gathered, grows on the ground inside the marks of the lane he will strike */
function drawSwoopShadow() {
  if (boss.act !== 'stoop' && !(boss.act === 'swoop' && boss.clock < SWOOP_TIME / 2)) return;
  const k = boss.act === 'swoop' ? 1 : boss.clock / STOOP_WARN;
  const x = Math.round(boss.mark);
  const floor = HERO_Y + 27;
  const size = 0.3 + 0.55 * k;
  g.save();
  g.globalAlpha = 0.5 + 0.35 * k;
  g.translate(x, floor);
  g.scale(size, size * 0.2);
  for (const { image, x: dx, y: dy } of [NYX_ART.wings('high'), NYX_ART.diving({}), NYX_ART.face({})])
    g.drawImage(shadeOf(image, '#050308'), dx, dy - LEAN_AXIS);
  g.restore();
  if (boss.act === 'swoop') return;
  const lit = Math.floor(boss.clock * (6 + 12 * k)) % 2;
  const color = lit ? '#ffd23f' : '#ff4b3a';
  const half = SWOOP_REACH + Math.round(10 * (1 - k)); // the marks close in on the lane
  for (const side of [-1, 1]) {
    const edge = x + side * half;
    box(color, edge - 1, floor - 9, 2, 16);
    for (const y of [floor - 9, floor + 5]) box(color, side < 0 ? edge : edge - 7, y, 8, 2);
  }
  const sign = WALL_Y - 40;
  box('#1a0608', x - 5, sign, 10, 20);
  box(color, x - 2, sign + 2, 4, 10);
  box(color, x - 2, sign + 14, 4, 4);
}

const SCAR_LIFE = 1.3;
const CLODS = Array.from({ length: 16 }, (_, i) => ({
  dx: ((i * 37) % 60) - 30,
  vx: (((i * 53) % 100) - 50) * 1.7,
  vy: -(90 + ((i * 71) % 110)),
  size: 2 + (i % 3),
}));

/** Where the claws struck: furrows still hot that cool and close, and clods of earth thrown up */
function drawScars() {
  const since =
    boss.act === 'swoop'
      ? boss.clock - SWOOP_TIME / 2
      : boss.act === 'glide'
        ? boss.clock + SWOOP_TIME / 2
        : -1;
  if (since < 0 || since > SCAR_LIFE) return;
  const floor = HERO_Y + 28;
  const cool = since / SCAR_LIFE;
  const open = Math.min(1, since / 0.12);
  const hot = cool < 0.12 ? '#ffb12a' : cool < 0.5 ? '#e8641a' : '#a02c08';
  for (const [dx, long] of [
    [-24, 20],
    [-13, 26],
    [-2, 20],
    [10, 22],
    [21, 17],
  ]) {
    // each furrow runs the way he was going
    const x = Math.round(boss.mark + dx);
    const run = Math.round(long * open);
    for (let i = 0; i < run; i++) {
      const wide = Math.round(4 * Math.sin((Math.PI * (i + 1)) / (long + 1)) * (1 - cool ** 3));
      if (wide < 1) continue;
      const left = x + boss.side * (i - long / 2);
      const y = floor - 6 + Math.round(i * 0.45);
      box('#120a0c', left, y - 1, 1, wide + 2);
      if (wide > 1) box(hot, left, y, 1, wide - 1);
    }
  }
  for (const { dx, vx, vy, size } of CLODS) {
    const y = floor - 4 + vy * since + 230 * since * since;
    if (y > floor) continue;
    const x = boss.mark + dx + (vx + boss.side * 40) * since;
    box('#1a1014', x - 1, y - 1, size + 2, size + 2);
    box(size > 3 ? '#8a6256' : '#66463f', x, y, size, size);
  }
}

/** Before the breath: arrows of embers run along the stretch it will sweep, from the edge where it starts */
function drawBreathWarning() {
  if (boss.act !== 'inhale') return;
  const floor = HERO_Y + 27;
  const k = boss.clock / INHALE_TIME;
  const reach = W * SWEEP_REACH;
  const way = -boss.side;
  const start = boss.side < 0 ? 0 : W;
  const lit = Math.floor(boss.clock * (6 + 12 * k)) % 2;
  const run = Math.floor(boss.clock * 12);
  box('#3a0a0e', boss.side < 0 ? 0 : W - reach, floor - 1, reach, 3);
  for (let i = 0; i * 16 < reach - 8; i++) {
    const hot = (((i - run) % 5) + 5) % 5;
    const tone = hot === 0 ? FIRE_TONES[3] : hot === 4 ? FIRE_TONES[2] : FIRE_TONES[0];
    const x = start + way * (i * 16 + 4);
    for (let d = 0; d < 5; d++)
      for (const y of [floor - 4 + d, floor + 4 - d]) box(tone, way > 0 ? x + d : x - d - 2, y, 2, 1);
  }
  const sign = start + way * 14;
  box('#1a0608', sign - 5, WALL_Y - 40, 10, 20);
  box(lit ? '#fff0a0' : '#ffb12a', sign - 2, WALL_Y - 38, 4, 10);
  box(lit ? '#fff0a0' : '#ffb12a', sign - 2, WALL_Y - 26, 4, 4);
}

function drawNyxGround() {
  if (boss.act === 'omen') drawOmen();
  drawColumn();
  drawShells();
  drawNight();
  drawBreathWarning();
  drawSwoopShadow();
  drawScars();
  drawCharred();
  for (const { x, t } of boss.burning) drawPyre(x, HERO_Y + 28, t, BURN_TIME - t);
  boss.geysers.forEach(drawGeyser);
}

// ----- In the air: breath, wind, fire on the screen -----

/** The breath: it leaves the jaws narrow and opens on the way down, with tongues of flame that run along the edges */
function drawFlame() {
  const mouth = nyxMouth();
  const floor = boss.scorched ? WALL_Y : HERO_Y + 28;
  const grow = Math.min(1, boss.clock / 0.15);
  const end = mouth.y + (floor - mouth.y) * grow;
  const t = Date.now() / 1000;
  const top = Math.round(mouth.y) - 3;
  const lick = (y, shift) => lickAt((((y / LICK - t * 6 + shift) % 1) + 1) % 1);
  for (const { tone, half, lick: out, grown } of BREATH) {
    g.fillStyle = tone;
    for (let y = top; y < end + grown; y++) {
      const k = clamp((y - top) / (HERO_Y + 28 - top), 0, 1);
      const open = 0.24 + 0.76 * k ** 0.7;
      const x = flameAt(y) + Math.sin(y * 0.05 - t * 16) * 2.5 * k;
      const left = Math.round((half + out * lick(y, 0)) * open + grown);
      const right = Math.round((half + out * lick(y, 0.55)) * open + grown);
      g.fillRect(Math.round(x) - left, y, left + right, 1);
    }
  }
  // flakes of fire torn from the edges
  for (let i = 0; i < 9; i++) {
    const v = (t * 1.9 + i * 0.37) % 1;
    const y = mouth.y + (end - mouth.y) * (0.15 + 0.8 * v);
    const x = flameAt(y) + (i % 2 ? 1 : -1) * (9 + 17 * v + (i % 3) * 3);
    const size = 1 + (i % 3);
    box(FIRE_TONES[1 + (i % 2)], Math.round(x), Math.round(y), size, size);
  }
  if (grow < 1) return;
  // it breaks on what it hits and spreads to both sides
  const x = Math.round(flameAt(floor));
  const beat = Math.floor(t * 14);
  for (const [dx, size] of [
    [-14, 1],
    [14, 1],
    [-4, 2],
    [5, 2],
  ]) {
    const image = PYRES[size][(beat + Math.abs(dx)) % FLAME_BEATS]();
    drawSprite(image, x + dx - PYRE_W / 2, floor - PYRE_H + 6);
  }
  for (let i = 0; i < 6; i++) {
    const v = (t * 3.1 + i * 0.21) % 1;
    const far = (i % 2 ? 1 : -1) * (14 + 26 * v);
    box(FIRE_TONES[2], Math.round(x + far), Math.round(floor - 5 - (30 + i * 5) * v * (1 - v) * 2), 2, 2);
  }
}

/** The ground where the breath has passed: black, with embers that go out one after the other */
function drawCharred() {
  const floor = HERO_Y + 28;
  for (const { x, t } of boss.charred) {
    const left = 1 - t / CHAR_TIME;
    const seed = Math.round(x * 7);
    const wide = Math.round((9 + (seed % 5)) * Math.min(1, left * 2.5));
    box('#140a0e', Math.round(x) - (wide >> 1), floor - 3 + (seed % 3), wide, 3);
    if (left > 0.25 + (seed % 7) * 0.08)
      box(
        left > 0.75 ? FIRE_TONES[2] : FIRE_TONES[1],
        Math.round(x) - 1 + (seed % 4),
        floor - 2 + (seed % 3),
        2,
        1,
      );
  }
}

/** Embers sucked toward the mouth */
function drawIntake({ x, y }, count = 26) {
  const t = Date.now() / 1000;
  for (let i = 0; i < count; i++) {
    const v = (t * 1.5 + i * 0.137) % 1;
    const a = i * 2.4 + v;
    const far = (1 - v) ** 1.4 * (56 + (i % 5) * 12) + 5;
    const size = i % 4 ? 1 : 2;
    box(
      i % 3 ? '#ffb12a' : '#fff0a0',
      Math.round(x + Math.cos(a) * far),
      Math.round(y + Math.sin(a) * far * 0.8),
      size,
      size,
    );
  }
}

function drawWind() {
  const since = boss.clock - GUST_WARN;
  if (since < 0) return;
  for (let i = 0; i < 26; i++) {
    const speed = 260 + (i % 5) * 60;
    const run = (since * speed + i * 137) % (view.width + 80);
    const x = boss.wind > 0 ? view.left - 40 + run : view.right + 40 - run;
    const y = 130 + ((i * 53) % 245);
    box(i % 3 ? 'rgba(214,206,226,.35)' : 'rgba(244,240,250,.6)', Math.round(x), y, 14 + (i % 4) * 7, 1);
  }
}

function drawNyxAir() {
  if (boss.act === 'sweep') drawFlame();
  if (boss.act === 'inhale') drawIntake(nyxMouth());
  if (boss.act === 'kindle') drawIntake(nyxMouth(), 40);
  if (boss.act === 'gust') drawWind();
  const mouth = [W / 2, PERCH_Y + 72];
  if (boss.act === 'blaze') drawInferno(...mouth, boss.clock);
  if (boss.act === 'part') drawInferno(...mouth, BLAZE_TIME + boss.clock, boss.clock + 0.01);
  if (skippable()) text(trInput('skip'), H - 6, 11, '#cdd9ff');
}

// ----- Duel -----

/** Under the health, a thin grey bar: the armour that is left */
function drawSteelBar() {
  if (boss.flying) return;
  const left = Math.round((200 * boss.steel) / ARMOUR_HITS);
  box('#0b0712', 58, BAR_Y + 8, 204, 5);
  box('#2c3040', 60, BAR_Y + 9, 200, 3);
  box('#a4adc4', 60, BAR_Y + 9, left, 3);
  box('#e2e8f6', 60, BAR_Y + 9, left, 1);
}

function drawNyxaroth() {
  const dark = darkness();
  const pieces = nyxPieces();
  pieces.forEach(([{ image, x, y }, ax, ay], i) => {
    // the head goes over the cracks of the breastplate
    if (!boss.flying && i === pieces.length - 1) ['left', 'right', 'chest'].forEach(drawCracks);
    if (dark < 1) {
      g.globalAlpha = 1 - dark;
      drawSprite(image, ax + x, ay + y);
      g.globalAlpha = 1;
    }
    if (dark > 0) {
      if (boss.hurt > 0) drawSprite(shadeOf(image, '#3c3750'), ax + x, ay + y); // the blow shows him for an instant
      drawSprite(lightOf(image), ax + x, ay + y);
    }
  });
  if (boss.flying) return;
  drawCracks('helm');
  drawFallen();
}

function drawNyxFight() {
  if (boss.act !== 'omen' && !absent()) {
    drawNyxaroth();
  }
  boss.young.forEach(drawYoung);
  if (entering() && boss.act !== 'reveal' && boss.act !== 'part') return;
  drawBossBar({ marks: [HATCH_AT, ERUPT_AT, NIGHT_AT].map((hits) => 60 + (200 * hits) / boss.max) });
  drawSteelBar();
}

// ----- The young -----

/** The eggs that opened, with a hollow in the shell; those about to open flash */
function drawShells() {
  const b = boss || fallen?.last;
  if (!b) return;
  CLUTCH.forEach((egg, i) => {
    if (i < b.hatched) drawSprite(NYX_SHELLS[i](), NYX_SHELLS.x, NYX_SHELLS.y);
    else if (b.act === 'hatch' && Math.floor(b.clock * 14) % 2) glow(egg.x, egg.y, 20, 'rgba(255,190,70,.9)');
  });
}

/** In the dark, like him, only the eyes are left; a blow shows them for an instant */
function drawYoung(one) {
  const sprite = FOE_ART.wyrmling[Math.floor(one.t * 7) % 2];
  const [x, y] = [Math.round(one.x) - 15, Math.round(one.y) - 14];
  const dark = darkness();
  if (dark < 1) {
    g.globalAlpha = 1 - dark;
    drawSprite(one.hurt > 0 ? shadeOf(sprite, '#f4ecff') : sprite, x, y);
    g.globalAlpha = 1;
  }
  if (dark > 0) {
    if (one.hurt > 0) drawSprite(shadeOf(sprite, '#3c3750'), x, y);
    drawSprite(lightOf(sprite), x, y);
  }
  if (one.wait < YOUNG_WARN && Math.floor(one.t * 14) % 2) glow(one.x, one.y + 3, 13, 'rgba(255,190,70,.95)');
}

// ----- Finale -----

const FAR_SIZES = [1, 0.92, 0.84, 0.76, 0.68]; // he moves away in steps, each one painted anew

/** Which pieces he is made of, t seconds from the last hit: also used to paint them in advance */
function dyingLook(t, at) {
  const size = FAR_SIZES[Math.min(4, Math.floor(span(t, 0, at.away) * 5))];
  const look = { ...BEAT[Math.floor(t / 0.11) % 6], look: 0, dip: 0, lit: 0, open: 0, shut: false };
  if (t < 0.5) Object.assign(look, { open: 7, look: -1 });
  else if (t < at.away) return { ...look, size };
  else if (t < at.sputter) {
    // the glow climbs slower and slower, and does not make it
    const v = span(t, at.away, at.sputter);
    Object.assign(look, { k: 0, lit: Math.round(0.75 * v ** 0.6 * GLOW_STEPS) / GLOW_STEPS });
  } else if (t < at.pain) Object.assign(look, { k: 0, lit: Math.floor(t * 14) % 2 ? 0.75 : 0.25, open: 4 });
  else if (t < at.slump) {
    const v = span(t, at.pain, at.slump);
    const wings = v < 0.7 ? (Math.floor(t * 6) % 2 ? 'high' : 'up') : 'level';
    const toss = v < 0.3 ? 0 : Math.floor(v * 7) % 2 ? 1 : -1;
    Object.assign(look, {
      k: 0,
      wings,
      look: toss,
      dip: -4,
      open: v < 0.85 ? 12 + (Math.floor(t * 20) % 2) : 6,
    });
  } else if (t < at.fall) {
    // head down, eyes closed, one last beat
    const v = span(t, at.slump, at.fall);
    const wings = v < 0.3 ? 'level' : v < 0.6 ? 'down' : 'lift';
    Object.assign(look, { k: 0, wings, look: -1, dip: 4 + 2 * Math.round(3 * v), open: 3, shut: true });
  } else
    Object.assign(look, {
      k: 0,
      wings: t < at.fall + 0.12 ? 'high' : 'up',
      look: -1,
      dip: -3,
      open: 5,
      shut: true,
    });
  return { ...look, size };
}

function dyingPieces(t, at) {
  const { size, wings, look, dip, lit, open, k, shut } = dyingLook(t, at);
  return {
    size,
    offset: [look * 6 * size, dip * size],
    tail: NYX_ART.tail(swingStep(Math.min(t, at.fall), 1.9), false, size),
    wings: NYX_ART.wings(wings, size),
    body: NYX_ART.flying({ look, dip, lit, k }, size),
    head: NYX_ART.face({ look, open, lit, shut }, size),
  };
}

function nyxarothFinale(b, t, at) {
  const away = span(t, 0, at.away);
  const ease = away * away * (3 - 2 * away);
  const start = { x: b.from.x, y: b.from.y - b.h - NYX_BODY };
  let x = start.x + (W / 2 - start.x) * ease + 4 * Math.sin(t * 2.6) * (t < at.slump ? 1 : 0);
  let y = start.y + (48 - start.y) * ease + 4 * Math.sin(t * 2.6);
  if (t < 0.5 || (t >= at.sputter && t < at.slump)) x += 2 * Math.sin(t * 58);
  if (t >= at.slump)
    [x, y] = [W / 2 - 4 * span(t, at.slump, at.fall), 48 + 14 * span(t, at.slump, at.fall) ** 2];
  if (t >= at.fall) [x, y] = [W / 2 - 4 - 8 * (t - at.fall), 62 + 380 * (t - at.fall) ** 2];

  behindNest(() => {
    if (t < at.splash + 0.15) {
      const { size, offset, tail, wings, body, head } = dyingPieces(t, at);
      const top = y + 100 * (1 - size); // it shrinks around the chest
      for (const piece of [tail, wings, body]) drawPiece(piece, x, top);
      drawPiece(head, x + offset[0], top + offset[1]);
    }
    const mouth = { x, y: y + 82 };
    if (t > at.away && t < at.sputter) drawIntake(mouth, 14);
    if (t > at.sputter && t < at.slump + 0.5) drawSmoke(mouth, t - at.sputter);
    drawCrown(x, span(t, at.splash - 0.15, at.splash + 1.25));
  });
}

/** The fire dies: puffs of smoke */
function drawSmoke({ x, y }, t) {
  for (let i = 0; i < 4; i++) {
    const v = t - i * 0.16;
    if (v < 0 || v > 0.9) continue;
    const r = Math.round(3 + v * 8);
    const [cx, cy] = [Math.round(x + (i % 2 ? 6 : -5) * (1 + v)), Math.round(y - 12 - v * 42)];
    for (let dy = -r; dy <= r; dy++) {
      const half = Math.round(Math.sqrt(r * r - dy * dy));
      box(dy < -r * 0.2 ? '#73524f' : '#553940', cx - half, cy + dy, half * 2, 1);
    }
  }
}

/** The lava rises in a crown where he fell, thick and slow; k from 0 to 1 */
function drawCrown(x, k) {
  if (k <= 0 || k >= 1) return;
  for (const [size, color] of [
    [1.05, '#8a2414'],
    [0.96, '#e8641e'],
    [0.72, '#ffa030'],
    [0.42, '#ffe08a'],
  ]) {
    const peaks = Array.from({ length: 13 }, (_, i) => {
      const a = i / 6 - 1;
      const late = Math.sin(Math.PI * Math.min(1, k * (1 + 0.12 * Math.sin(i * 3))));
      const tall = (i % 2 ? 1 : 0.55) * (1 - 0.55 * Math.abs(a)) * (78 + 12 * Math.sin(i * 5)) * late * size;
      return [x + a * (34 + 46 * k) * (size * 0.6 + 0.4), 292 - tall];
    });
    g.fillStyle = color;
    // column by column, so the edges stay crisp
    for (let i = 0; i < 12; i++) {
      const [[x1, y1], [x2, y2]] = [peaks[i], peaks[i + 1]];
      for (let px = Math.round(x1); px < Math.round(x2); px++) {
        const top = Math.round(y1 + ((y2 - y1) * (px - x1)) / (x2 - x1));
        g.fillRect(px, top, 1, 298 - top);
      }
    }
  }
}

// ----- Dawn -----

const DAWN_FLOOR = 280; // above the lava
const DAWN_STEPS = 6;
/** The tones of the night sky and those of the morning */
const DAWN_TONES = [
  ['#140a12', '#3c3458'],
  ['#200e18', '#7a4a66'],
  ['#34141a', '#c87058'],
  ['#4e1c1a', '#f4a860'],
  ['#2c121a', '#e09070'],
  ['#5e4040', '#7a4a66'],
  ['#a08078', '#8a5a70'],
  ['#4a1a1a', '#f8b468'],
  ['#5c221e', '#ffc878'],
  ['#a84430', '#fff6d0'],
  ['#c4603e', '#fff6d0'],
];

const dawn = { canvas: null, step: 0 };

function paintDawn(step) {
  const { WIDE } = SceneKit;
  dawn.canvas ??= document.createElement('canvas');
  Object.assign(dawn.canvas, { width: WIDE, height: DAWN_FLOOR });
  dawn.step = step;
  const pen = dawn.canvas.getContext('2d', { willReadFrequently: true });
  pen.drawImage(currentScene().image(), 0, 0);
  const data = pen.getImageData(0, 0, WIDE, DAWN_FLOOR);
  const pixels = new Uint32Array(data.data.buffer);
  const morning = new Map(
    DAWN_TONES.map(([night, day]) => [pack(night), pack(mix(night, day, step / DAWN_STEPS))]),
  );
  for (let i = 0; i < pixels.length; i++) pixels[i] = morning.get(pixels[i]) ?? pixels[i];
  pen.putImageData(data, 0, 0);
}

/** After his fall the sky changes, in steps like the rest of the drawing, and stays so during the summary */
function drawDawn(b) {
  if (b.act !== 'dying') return;
  const { dawn: from, day } = FINALES[NYXAROTH];
  const step = Math.floor(span(b.clock, from, day) * DAWN_STEPS);
  if (!step) return;
  if (dawn.step !== step || !dawn.canvas) paintDawn(step);
  drawSprite(dawn.canvas, SceneKit.X0, 0);
}

// ----- The sheet -----

/** Everything that would take time to paint in the middle of the fight */
function nyxJobs() {
  const jobs = [];
  for (const pose of ['folded', 'lift', 'high', 'up', 'level', 'down']) jobs.push(() => NYX_ART.wings(pose));
  for (let f = 0; f < SWING; f++)
    jobs.push(
      () => NYX_ART.tail(f, true),
      () => NYX_ART.tail(f, false),
    );
  for (const look of [-1, 0, 1]) {
    jobs.push(() => NYX_ART.perched({ look, chest: true, lost: [] }));
    jobs.push(() => NYX_ART.perched({ look, dip: LOW_HEAD, chest: true, lost: [] }));
    for (const helm of [true, false])
      for (const open of [0, 2, 10, 12])
        jobs.push(() => NYX_ART.face({ look, open, helm, lit: open === 10 || open === 12 ? 1 : 0 }));
    for (const k of [0, 1, 2]) jobs.push(() => NYX_ART.flying({ look, k }));
  }
  for (const name of Object.keys(ARMOUR)) jobs.push(() => shardsOf(name));
  jobs.push(columnRuin, ...NYX_SHELLS, ...flameJobs());
  const at = FINALES[NYXAROTH];
  for (let t = 0; t < at.splash; t += 0.11) jobs.push(() => dyingPieces(t, at));
  return jobs;
}

const nyxarothView = {
  glow: 'rgba(255,60,20,.4)',
  comboY: 43, // under the bar of the armour
  sounds: ['dragonRoar', 'blaze', 'puff'],
  jobs: nyxJobs,
  sky: drawDawn,
  floor: drawNyxGround,
  fight: drawNyxFight,
  air: drawNyxAir,
};
