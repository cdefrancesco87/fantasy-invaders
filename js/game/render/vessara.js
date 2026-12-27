// Vessara, drawn: the descent from the dark, the thread, the eggs and the webs

/** Which drawing of Vessara to show */
function vessaraPose() {
  const { act: pose, clock } = boss;
  if (pose === 'reveal') return clock < 0.12 ? 'jump' : 'show';
  if (pose === 'windup') return 'windup';
  if (pose === 'recover') return 'cast';
  if (pose === 'jump') return 'jump';
  if (pose === 'mark' || pose === 'wrap') return 'windup';
  if (pose === 'tumble') return 'fallen';
  if (pose === 'plunge' || pose === 'climb') return 'hang';
  if (pose === 'hang') return clock > SPRAYS[0].at - 0.2 ? 'spray' : 'hang';
  if (pose === 'stunned') return 'fallen';
  return `rest${Math.floor(clock / 0.35) % 2}`;
}

/** The silk thread she hangs from */
function drawThread(x, from, to) {
  box('rgba(232,240,255,.85)', Math.round(x), from, 1, to - from);
  for (let y = from + (Math.floor(Date.now() / 60) % 14); y < to; y += 14)
    box('#ffffff', Math.round(x) - 1, y, 3, 1);
}

/** A silhouette lowers itself from the ceiling on its thread; then, in the black, the eight eyes light up */
function drawLurk() {
  const cx = boss.x + boss.w / 2;
  const top = boss.y + boss.h / 2 + VES_FLOOR - VES_H;
  cover(`rgba(3,2,8,${boss.act === 'lurk' ? Math.min(0.5, boss.clock) : 0.5})`);
  glow(cx, top + 48, 78, 'rgba(120,150,190,.6)'); // a glow behind, so the silhouette can be read
  drawThread(cx, 0, top + 8);
  // she barely writhes when she roars
  const shake = boss.act === 'eyes' && boss.clock > ROAR_AT ? Math.sin(boss.clock * 50) : 0;
  drawSprite(VESSARA_ART.shade, cx - VES_W / 2 + shake, top);
  if (boss.act === 'lurk') return;
  // in pairs, from the smallest to the biggest
  const lit = Math.floor(boss.clock / 0.16) + 1;
  [...VES_EYES]
    .reverse()
    .slice(0, lit)
    .forEach(([dx, y, size]) => {
      for (const side of [-1, 1]) {
        const [x, ey] = [cx + shake + side * dx, top + VES_H - VES_TOP - y];
        glow(x, ey, 2 + size * 1.5, 'rgba(90,255,50,.7)');
        box('#7bff3a', x - size / 2, ey - 1, size, 2);
        if (size > 1) box('#f2ffd0', x - 0.5, ey - 1, 1, 1);
      }
    });
}

/** Hanging eggs: they shake and crack before opening */
function drawEggs() {
  for (const egg of boss.eggs) {
    const ripe = egg.knot ? egg.lit > 0 : egg.t > EGG_TIME - EGG_CRACK;
    const grow = Math.min(1, egg.t / 0.15);
    const y = fromTop(56) + (egg.y - fromTop(56)) * grow; // the thread starts from under the boss's name
    if (egg.knot) drawKnotThread(egg);
    else drawThread(egg.x, fromTop(56), y - EGG_H / 2 + 2);
    if (ripe) glow(egg.x, egg.y, 26, `rgba(140,255,60,${0.4 + 0.3 * Math.sin(egg.t * 20)})`);
    drawSprite(
      ripe || egg.hp < (egg.knot ? KNOT_HITS : EGG_HITS) ? EGG_CRACKED : EGG,
      egg.x - EGG_W / 2 + (ripe ? Math.sin(egg.t * 45) : 0),
      y - EGG_H / 2,
    );
  }
}

/** From the egg up to the cocoon it holds */
function drawKnotThread({ x, y, t }) {
  const [cx, cy] = [bossCenter(), boss.y + 26];
  const k = Math.min(1, t / WRAP_TIME);
  const steps = Math.round(Math.hypot(cx - x, cy - y) / 2);
  for (let i = 0; i < steps * k; i++) {
    const s = i / steps;
    const sag = Math.sin(s * Math.PI) * 7;
    const shine = (i + Math.floor(Date.now() / 60)) % 12 < 2;
    box(
      shine ? '#ffffff' : '#c9c6dc',
      Math.round(x + (cx - x) * s),
      Math.round(y - 14 + (cy - y + 14) * s + sag),
      2,
      2,
    );
  }
}

/** The silk closes around her from below; inside, the eyes keep glowing */
function drawCocoon() {
  const closed = boss.act === 'wrap' ? Math.min(1, boss.clock / WRAP_TIME) : 1;
  const [x, bottom] = [bossCenter() - COCOON_W / 2, boss.y + 70];
  const shown = Math.round(COCOON_H * closed);
  const sway = boss.act === 'cocoon' ? Math.round(Math.sin(boss.clock * 3)) : 0;
  g.save();
  g.beginPath();
  g.rect(x - 4, bottom - shown, COCOON_W + 8, shown);
  g.clip();
  drawSprite(COCOON(), x + sway, bottom - COCOON_H);
  g.restore();
}

/** The patches on the ground; in the last moments they flash */
function drawWebPatches() {
  for (const web of boss.webs) {
    if (!web.stuck || (web.t > WEB_TIME - 0.8 && Math.floor(web.t * 12) % 2)) continue;
    drawSprite(WEB_PATCH, web.x - WEB_PATCH_W / 2, HERO_Y + 17);
  }
}

function drawFlyingWebs() {
  for (const web of boss.webs) if (!web.stuck) drawSprite(WEB_BALL, web.x - 10, web.y - 10);
}

/** The thread and her growing shadow mark where she will drop (Claudio, 2026-12-26); then the thread holds her */
function drawPlungeThread() {
  if (boss.act === 'mark') {
    const ground = HERO_Y + 26;
    const x = Math.round(boss.mark);
    const step = Math.min(SHADE_STEPS - 1, Math.floor((boss.clock / MARK_TIME) * SHADE_STEPS));
    drawThread(x, 0, ground * Math.min(1, boss.clock / 0.3));
    drawSprite(spiderShade[step](), x - SHADE_W / 2, ground - SHADE_H / 2);
    drawAlarm(x, boss.clock, MARK_TIME);
  } else if (['plunge', 'hang', 'climb'].includes(boss.act)) drawThread(bossCenter(), 0, boss.y + 4);
}

// ----- The sheet -----

const vessaraView = {
  glow: 'rgba(120,255,110,.22)',
  figure: (pose, cx, cy, hurt) =>
    drawSprite(VESSARA_ART[pose], cx - VES_W / 2, cy + VES_FLOOR - VES_H + (hurt ? 2 : 0)),
  sounds: ['roar'],
  jobs: () => posesOf(VESSARA_ART),
  floor: drawWebPatches,
  fight() {
    if (boss.act === 'lurk' || boss.act === 'eyes') return drawLurk();
    drawEggs();
    drawPlungeThread();
    drawHalo();
    if (boss.act !== 'cocoon') drawBody(vessaraPose());
    if (boss.act === 'wrap' || boss.act === 'cocoon') drawCocoon();
    if (boss.act === 'stunned') drawDaze(bossCenter(), boss.y - 4);
    drawGuards('spider');
    drawBossBar();
  },
  air: drawFlyingWebs,
};
