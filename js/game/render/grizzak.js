// Grizzak, drawn: the shadow, the three fake shadows, the traps

/** Which drawing of Grizzak to show */
function grizzakPose() {
  const hand = boss.move !== 'knife' ? 'B' : boss.hand < 0 ? 'L' : 'R';
  if (boss.act === 'reveal') return boss.clock < 0.15 ? 'closed' : boss.clock < 0.3 ? 'opening' : 'open';
  if (boss.act === 'laugh') return `laugh${Math.floor(boss.clock / 0.14) % 2}`;
  if (boss.act === 'burst') return boss.clock < 0.08 ? 'opening' : 'open';
  if (boss.act === 'windup') return `hold${hand}`;
  if (boss.act === 'throw') return `throw${hand}`;
  if (boss.act === 'stalk') return `slide${direction < 0 ? 'L' : 'R'}${Math.floor(boss.walked / 2.6) % 8}`;
  if (boss.act === 'steal' || boss.act === 'return') return `dash${direction < 0 ? 'L' : 'R'}`;
  if (boss.act === 'stunned') return 'ready';
  if (boss.act === 'rage') return `angry${Math.floor(boss.clock / 0.12) % 2}`;
  if (boss.act === 'dodge') return `dash${boss.dodgeDir < 0 ? 'L' : 'R'}`;
  if (boss.act === 'recover') return 'ready';
  return 'closed';
}

/** First a red narrowing circle and a blade breaking the surface, then the blades */
function drawTraps() {
  const ground = HERO_Y + 26;
  for (const { x, t } of boss.traps) {
    if (t < TRAP_WARN) {
      const k = t / TRAP_WARN;
      g.strokeStyle = Math.floor(t * 10) % 2 ? '#ff4b3a' : '#ffd23f';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(x, ground, TRAP_W / 2 + (1 - k) * 8, 5 + (1 - k) * 3, 0, 0, 7);
      g.stroke();
      glow(x, ground, 14, `rgba(255,70,50,${0.25 + k * 0.4})`);
      box('#e8f0ff', x - 1, ground - 2 - k * 4, 2, 2 + k * 4);
      continue;
    }
    // three knife blades shooting out of the ground: the part below stays hidden
    const out = Math.min(1, (t - TRAP_WARN) / 0.07);
    g.save();
    g.beginPath();
    g.rect(x - 20, ground - 40, 40, 40);
    g.clip();
    for (const [dx, sink] of [
      [-9, 8],
      [0, 0],
      [9, 8],
    ]) {
      drawSprite(TRAP_BLADE, x + dx - 4, ground - 30 + sink + (1 - out) * 30);
    }
    g.restore();
    // the turned earth at the base
    for (const dx of [-12, -5, 3, 10]) box('#6e5a48', x + dx, ground - 2, 3, 2);
  }
}

/** A patch of shadow with blurred edges, slowly seething */
function drawShade(cx, cy, size) {
  const T = Date.now() / 260;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const x = cx + Math.cos(a + T / 3) * 11 * size + Math.sin(T + i) * 2;
    const y = cy + Math.sin(a + T / 3) * 14 * size + Math.cos(T + i * 2) * 2;
    glow(x, y, 24 * size, 'rgba(3,2,8,.85)');
  }
  glow(cx, cy, 30 * size, 'rgba(3,2,8,.95)');
}

function drawEyes(cx, y) {
  for (const dx of [-4, 4]) {
    glow(cx + dx, y, 6, 'rgba(255,215,40,.7)');
    box('#ffe34a', cx + dx - 1, y - 1, 3, 2);
  }
}

/** A blurred shadow, two eyes; then a step forward, and the figure comes out of the dark */
function drawEmerge() {
  const t = boss.clock;
  const cx = boss.x + boss.w / 2;
  const top = boss.y + boss.h - 53;
  cover(`rgba(3,2,8,${Math.min(0.5, t)})`);
  drawShade(cx, top + 28, Math.min(1, t * 1.4));
  const step = clamp((t - 1.2) / 1, 0, 1);
  if (step > 0) {
    // it grows and comes down a few units: it is getting closer
    const y = top - 6 * (1 - step);
    const pose = step < 1 && Math.floor(step * 4) % 2 ? 'step' : 'closed';
    g.globalAlpha = Math.min(1, step * 2.5);
    drawSprite(GRIZZAK[pose], cx - 28, y);
    g.globalAlpha = 1 - step;
    drawSprite(GRIZZAK.shade, cx - 28, y);
    g.globalAlpha = 1;
  }
  if (t > 0.5 && step < 0.55) drawEyes(cx, top + 18 - 6 * (1 - step));
}

/** Vanished: the shadow stays, and when he is about to come back the eyes light up again */
function drawVanished() {
  const cx = boss.x + boss.w / 2;
  const top = boss.y + boss.h - 53;
  if (boss.act === 'vanish') {
    const k = boss.clock / VANISH_TIME;
    drawShade(cx, top + 28, Math.min(1, k * 1.5));
    g.globalAlpha = 1 - k;
    drawSprite(GRIZZAK.closed, cx - 28, top);
    g.globalAlpha = 1;
  } else if (boss.act === 'appear') {
    drawShade(cx, top + 28, Math.min(1, boss.clock * 4));
    drawEyes(cx, top + 18);
  } else {
    const size = Math.min(1, boss.clock * 3);
    SPOTS.forEach((x, i) => {
      drawShade(x, top + 28, size);
      if (boss.clock < 0.3) return;
      if (i === boss.spot) drawEyes(x, top + 18);
      else drawFakeEyes(x, top + 18, i);
    });
  }
}

/** The fake eyes now and then jump by one pixel, for an instant */
function drawFakeEyes(cx, y, seed) {
  const t = boss.clock + seed * 0.37;
  if (t % 0.9 > 0.07) return drawEyes(cx, y);
  drawEyes(cx + 1, y);
  box('rgba(120,230,255,.35)', cx - 6, y - 1, 2, 1);
}

/** Leftover silhouettes of the sidestep */
function drawAfterimages() {
  for (const [back, alpha] of [
    [24, 0.18],
    [12, 0.35],
  ]) {
    g.globalAlpha = alpha;
    drawSprite(GRIZZAK[grizzakPose()], bossCenter() - boss.dodgeDir * back - 28, boss.y + boss.h / 2 - 27);
  }
  g.globalAlpha = 1;
}

/** Closed in the cloak he shakes, harder and harder; also when he roars */
function grizzakShake() {
  const { act: pose, clock, move } = boss;
  if (pose === 'shroud' || (pose === 'windup' && move === 'fan'))
    return Math.sin(clock * 60) * Math.min(1.5, clock * 2);
  return pose === 'rage' ? Math.sin(clock * 45) : 0;
}

// ----- The sheet -----

const grizzakView = {
  glow: 'rgba(120,230,90,.25)',
  figure: (pose, cx, cy, hurt) => drawSprite(GRIZZAK[pose], cx - 28, cy + 23 - 50 + (hurt ? 2 : 0)),
  sounds: ['laugh'],
  jobs: () => posesOf(GRIZZAK),
  floor: drawTraps,
  fight() {
    const { act: pose } = boss;
    if (pose === 'emerge') return drawEmerge();
    if (pose === 'laugh') {
      // the shadow stays until he opens his cloak; name and health come with the announcement, together with the flash
      cover('rgba(3,2,8,.5)');
      drawShade(bossCenter(), boss.y + boss.h - 25, 1);
      return drawBody(grizzakPose());
    }
    // no glow while he is in the shadow: it would give away the real one
    if (hiddenAway()) drawVanished();
    else {
      drawHalo();
      if (pose === 'dodge') drawAfterimages();
      if (boss.rage > 0) glow(bossCenter(), boss.y + boss.h / 2, 40, 'rgba(255,50,40,.35)');
      drawBody(grizzakPose(), grizzakShake());
    }
    if (pose === 'stunned') drawDaze(bossCenter(), boss.y - 4);
    drawGuards('goblin');
    drawBossBar();
  },
};
