// Fantasy Invaders: drawing

function draw() {
  const T = Date.now();
  if (state === 'title') return drawTitle();
  if (state === 'won') {
    winScreen(score, best, beaten);
    return drawFade();
  }
  if (boss && quake > 0 && state === 'play')
    g.translate(Math.round(Math.sin(T / 11) * 2), Math.round(Math.cos(T / 17) * 1.5));
  const scene = currentScene();
  drawBackdrop(scene, heartSpent());
  const lord = boss || fallen?.last;
  if (lord) BOSS_VIEWS[lord.tier].sky?.(lord);
  drawFlakes(scene.glow);

  drawWalls();
  if (boss) bossView().floor?.();
  drawPassers('heart', T);
  g.fillStyle = '#d4d2e0';
  for (const f of foes) if (f.drop) g.fillRect(f.x + 10, f.y - f.drop, 1, f.drop + 2); // the thread
  if (aimer && foes.includes(aimer.f)) drawAim();
  // the boulder about to break loose shakes
  for (const f of foes)
    drawSprite(
      foeArt(f),
      f.x - 4 + (f === rollNext?.f || f === hatch?.f ? Math.sin(T / 25) * 2 : 0),
      f.y - 3,
    );
  for (const r of rollers) {
    // it rolls in quarter turns, so the pixels stay crisp
    g.save();
    g.translate(Math.round(r.x + 10), Math.round(r.y + 10));
    g.rotate((Math.floor(T / 110) % 4) * (Math.PI / 2) * (r.vx < 0 ? -1 : 1));
    drawSprite(FOE_ART.boulder[0], -15, -15);
    g.restore();
  }
  drawWindups();
  for (const d of divers) drawSprite(FOE_ART.wyrmling[walkFrame], d.x - 5, d.y - 5);
  if (breath) drawBreath();
  for (const b of blobs) drawSprite(FOE_ART.blob[walkFrame], b.x - 2, b.y - 3);
  for (const who of [...foes, ...divers, ...blobs]) drawStuck(who);
  if (boss) drawBossFight();
  else if (fallen?.last) drawFinale(fallen.last, clearTime);
  for (const imp of imps) {
    drawSprite(monsterSprites[IMP_LOOKS[imp.kind]][Math.floor(T / 180) % 2], imp.x - 4, imp.y - 3);
    drawStuck(imp);
  }
  // After a hit the ranger flashes
  const visible = hurtTimer <= 0 || Math.floor(hurtTimer * 10) % 2;
  if (state === 'clear' || (state === 'play' && visible)) drawHero();
  drawPassers('gold', T);
  drawDrops(T);
  if (bomb) drawBomb(T);
  drawShots();
  drawFireballs();
  if (boss) bossView().air?.();
  drawParticles();
  if (shield > 0 && state !== 'over' && (shield > 1.2 || Math.floor(T / 100) % 2)) drawShield();
  if (flash > 0) cover(`rgba(255,240,200,${flash * 2})`);

  drawNotes();
  drawHud(T);
  if (state === 'clear') {
    drawSummary({
      time: clearTime,
      y: half(fallen ? 118 : 130),
      title: fallen ? tr('bosses')[fallen.tier] : tr('wave', wave),
      subtitle: fallen ? tr('bossBeaten', fallen.tier) : tr('waveCleared'),
      rows: bonus,
      leaving,
      special: Boolean(fallen),
    });
    if (unsaved) text(tr('notSaved'), half(262), 12, '#ff6a72');
  }
  drawFade();
  if (state === 'play' && bannerTimer > 0) {
    const news = boss ? tr('bossComes', tr('bosses')[boss.tier]) : tr('wave', wave);
    if (boss && bossView().announce) bossView().announce();
    else text(news, half(250), fitSize(news, boss ? 15 : 20, W - 20), '#ffd23f');
  }
  if (state === 'play' && dodgeNote > 0) text(tr('dodge'), half(250), 24, '#ffd23f');
  if (state === 'pause') drawPause();
  if (state === 'over') endScreen(tr('lost'), score, best, beaten, restart);
}

const foeArt = (f) => FOE_ART[shielded(f) ? 'guardup' : f.kind][walkFrame];

const RIM = [
  [-2, 0],
  [2, 0],
  [0, -2],
  [0, 2],
  [-1, -1],
  [1, 1],
  [-1, 1],
  [1, -1],
];

/** Whoever in the horde is about to attack: [who, seconds left, how long its warning lasts] */
const windups = () =>
  [
    [sling, SLING_WARN],
    [barrage, BARRAGE_WARN],
    [shardCaster, SHARD_WARN],
    [rollNext, ROLL_WARN],
    [echo, ECHO_WARN],
    [hatch, HATCH_WARN],
  ]
    .filter(([move]) => move)
    .map(([{ f, t }, total]) => [f, t, total])
    .concat(maceWall ? maceWall.list.map(({ f, at }) => [f, at - maceWall.t, MACE_WARN]) : [])
    .filter(([f, left, total]) => foes.includes(f) && left <= total);

/** They all light up the same way: a rim in the colour of the alarm around the monster (Claudio, 2026-12-27) */
function drawWindups() {
  for (const [f, left, total] of windups()) {
    const art = foeArt(f);
    const x = f.x - 4 + (f === rollNext?.f || f === hatch?.f ? Math.sin(Date.now() / 25) * 2 : 0);
    const rim = shadeOf(art, alarmColor(Math.max(0, total - left), total));
    for (const [dx, dy] of RIM) drawSprite(rim, x + dx, f.y - 3 + dy);
    drawSprite(art, x, f.y - 3);
  }
}

const shadows = new WeakMap();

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

/** One scene per wave */
const currentScene = () => SCENES[wave - 1];

function drawTitle() {
  home({
    title: tr('title'),
    hints: trInput('hints'),
    record: best,
    menu: titleMenu(),
    notice: saveUnreadable() && tr('unreadable'),
  });
}

function drawFade() {
  const out = state === 'clear' && leaving > 0 ? 1 - leaving / FADE : 0;
  const dark = state === 'clear' ? out : fade / FADE;
  if (dark > 0) cover(`rgba(5,7,20,${Math.min(1, dark)})`);
}

/** The stones still up, each as worn as it is. The second barricade is mirrored */
function drawWalls() {
  walls.forEach((wall, i) => {
    if (wall.hp <= 0) return;
    g.save();
    g.translate(wall.x + (i % 2 ? WALL_W + WALL_ART_X : -WALL_ART_X), wall.y - WALL_ART_Y);
    if (i % 2) g.scale(-1, 1);
    g.drawImage(barrierArt(i % 2 ? [...wall.stones].reverse() : wall.stones), 0, 0);
    g.restore();
  });
}

function drawHero() {
  const { view, facing, frame, twang } = heroPose();
  const sprite =
    view === 'aim' ? RANGER_AIM[twang] : view === 'side' ? RANGER_SIDE[facing > 0 ? 0 : 1][frame] : RANGER;
  drawSprite(sprite, heroX - 4, HERO_Y - 17);
}

/** Whoever has held out against an arrow of the triple keeps it stuck: the next one brings him down */
function drawStuck(who, at = who) {
  if (!(who.hp < 1)) return;
  const [x, y] = [Math.round(at.x + at.w / 2) - 4, Math.round(at.y + at.h / 2)];
  g.drawImage(ARROW, 0, 6, 8, 10, x, y, 8, 10); // the tip is inside
}

/** The shield in front of the boss; look: which minions they are */
function drawGuards(look) {
  if (hiddenAway()) return;
  const looks = monsterSprites[IMP_LOOKS[look]];
  boss.guards.forEach((guard, i) => {
    const { x, y } = guardBox(guard);
    drawSprite(looks[(Math.floor(Date.now() / 180) + i) % 2], x - 4, y - 3);
    drawStuck(guard, guardBox(guard));
  });
}

/** Little stars in a circle above the head of whoever is stunned */
function drawDaze(cx, y) {
  for (let i = 0; i < 3; i++) {
    const a = boss.clock * 7 + (i * Math.PI * 2) / 3;
    const x = cx + Math.cos(a) * 14;
    const sy = y + Math.sin(a) * 4;
    box('#ffe34a', x - 1, sy - 3, 2, 6);
    box('#ffe34a', x - 3, sy - 1, 6, 2);
  }
}

/** The drawing sheet of the boss on the field */
const bossView = () => BOSS_VIEWS[boss.tier];

function drawBossFight() {
  if (isDying() && hasFinale()) return drawFinale(boss);
  bossView().fight();
}

/** The glow around the boss */
const drawHalo = () => glow(bossCenter(), boss.y + boss.h / 2, boss.w * 0.8, bossView().glow);

/** The boss in that pose; when hit, it jerks down a couple of pixels */
const drawBody = (pose, shake = 0) =>
  bossView().figure(pose, bossCenter() + shake, boss.y + boss.h / 2, boss.hurt > 0);

const BAR_Y = SMALL ? 14 : 19; // under the bar starts the fairy's corridor

/** Name and health, at the top; marks: where to put a notch. name: if it is not the real one */
function drawBossBar({ marks = [], name = tr('bosses')[boss.tier] } = {}) {
  g.fillStyle = '#0b0712';
  g.fillRect(fromMiddle(58), BAR_Y, 204, 9);
  g.fillStyle = '#4a1020';
  g.fillRect(fromMiddle(60), BAR_Y + 2, 200, 5);
  g.fillStyle = '#ff4b55';
  g.fillRect(fromMiddle(60), BAR_Y + 2, (200 * boss.hp) / boss.max, 5);
  g.fillStyle = '#ffb0b6';
  g.fillRect(fromMiddle(60), BAR_Y + 2, (200 * boss.hp) / boss.max, 1);
  text(name, SMALL ? 11 : 14, 10, '#fff');
  for (const x of marks) box('#0b0712', fromMiddle(x), BAR_Y + 2, 2, 5);
}

function drawDrops(T) {
  for (const d of drops) {
    glow(d.x + 9, d.y + 10, 20, Math.floor(T / 150) % 2 ? 'rgba(120,210,255,.7)' : 'rgba(255,220,90,.6)');
    drawSprite({ shield: RUNE, walls: STONES, triple: QUIVER }[d.type], d.x, d.y);
  }
}

function drawBomb(T) {
  glow(bomb.x + 8, bomb.y + 8, 26, 'rgba(255,170,40,.7)');
  drawSprite(BOMB, bomb.x - 2, bomb.y - 6);
  box('#ffd23f', bomb.x + 6 + (Math.floor(T / 60) % 3), bomb.y + 22, 3, 3);
}

function drawShots() {
  for (const s of shots) drawSprite(ARROW, s.x - 1, s.y - 1);
}

const ALARM_ART = [ALARM_YELLOW, ALARM_RED].map((tone, red) =>
  lazy(() =>
    sculpt(
      12,
      24,
      (p) => {
        const dark = red ? '#a01418' : '#c07a14';
        p.poly('2 1L10 1L8.5 14L3.5 14', [dark], 0, false);
        p.poly('2 1L8.5 1L7 14L3.5 14', [tone], 0, false);
        p.poly('3 17L9 17L9 22L3 22', [dark], 0, false);
        p.poly('3 17L8 17L8 21L3 21', [tone], 0, false);
        p.line(3, 2, 4, 9, red ? '#ffb0a0' : '#fff6c0');
      },
      { ink: '#1a0608' },
    ),
  ),
);

/** The alarm over the spot x, above the barricades: see js/game/alarm.js. When it turns red it jumps */
function drawAlarm(x, t, total) {
  const red = alarmRed(t, total) ? 1 : 0;
  drawSprite(ALARM_ART[red](), Math.round(x) - 6, WALL_Y - 42 - red * 2);
}

/** The line of a shot about to come, dash after dash, and a sight that closes on the point where it lands */
function drawAimLine(fromX, fromY, toX, toY, t, total) {
  const k = Math.min(1, t / total);
  const color = alarmColor(t, total);
  const x = Math.round(toX);
  const end = fromY + (toY - fromY) * Math.min(1, k * 3);
  for (let y = fromY + (Math.floor(t * 70) % 10); y < end; y++)
    if ((y - fromY - Math.floor(t * 70)) % 10 < 6)
      box(color, Math.round(fromX + ((toX - fromX) * (y - fromY)) / (toY - fromY)), y, 2, 1);
  const far = Math.round(16 - 6 * k);
  const ticks = [
    [x - far, toY - 1, 6, 2],
    [x + far - 5, toY - 1, 6, 2],
    [x - 1, toY - 7, 2, 4],
    [x - 1, toY + 3, 2, 3],
  ];
  for (const [left, top, w, h] of ticks) box('#0c0812', left - 1, top - 1, w + 2, h + 2);
  for (const tick of ticks) box(color, ...tick);
  box(color, x - 1, toY - 1, 2, 2);
}

/** The wyrmling's breath: first the strip on the ground, then the same fire as Nyxaroth's, which bends down onto the strip */
function drawBreath() {
  const { f, x, t } = breath;
  const middle = Math.round(x + BREATH_W / 2);
  if (t < BREATH_WARN) {
    // the jaws light up and, on the ground, the strip heats up (Claudio, 2026-12-27)
    const k = t / BREATH_WARN;
    if (foes.includes(f)) glow(f.x + 11, f.y + 16, 8 + 12 * k, 'rgba(255,110,30,.85)');
    drawScorch(middle, HERO_Y + 26, t, k);
    drawAlarm(middle, t, BREATH_WARN);
    return;
  }
  const since = t - BREATH_WARN;
  const [mouthX, mouthY] = [f.x + 11, f.y + 17];
  const straight = WALL_Y - 30; // from here down it is over the strip
  drawBreathArt({
    top: mouthY,
    floor: breathFloor() > HERO_Y ? HERO_Y + 28 : breathFloor(),
    grow: since / 0.12,
    girth: clamp((BREATH_TIME - since) / 0.12, 0.15, 1),
    axis(y) {
      const k = clamp((y - mouthY) / Math.max(1, straight - mouthY), 0, 1);
      return mouthX + (middle - mouthX) * k * (2 - k);
    },
  });
}

/** The crossbowman's aim: the same line as Dravok's lancers (Claudio, 2026-12-26) */
function drawAim() {
  const { f, x, t } = aimer;
  drawAimLine(f.x + 11, f.y + 26, x, HERO_Y + 26, t, BOLT_AIM);
  drawAlarm(x, t, BOLT_AIM);
}

/** A stone in flight: its column says which shape it is and which way it turns, its height how far it has turned */
function drawTumble({ tumble, crumbs = [] }, b) {
  const seed = b.vx ? 1 : Math.abs(Math.round(b.x * 7)); // a lobbed one changes column as it flies
  const turn = Math.floor(b.y / 14 + seed);
  const spin = seed % 2 ? turn : -turn;
  const art = tumble[seed % tumble.length][((spin % TUMBLE_TURNS) + TUMBLE_TURNS) % TUMBLE_TURNS];
  // the dust it leaves behind
  for (const [i, tone] of crumbs.entries()) {
    const size = 3 - (i >> 1);
    const sway = Math.round(Math.sin(b.y / 9 + i * 2.1 + seed) * 4);
    box('#1a1020', b.x + 2 + sway, b.y - 11 - i * 7, size + 2, size + 2);
    box(tone, b.x + 3 + sway, b.y - 10 - i * 7, size, size);
  }
  drawSprite(art, Math.round(b.x + 3) - (TUMBLE_SIZE >> 1), Math.round(b.y + 3) - (TUMBLE_SIZE >> 1));
}

function drawFireballs() {
  for (const b of fireballs) {
    const look = SHOT_LOOKS[b.look];
    glow(b.x + 3, b.y + 3, 11, look.glow);
    const [left, above] = look.inset || [3, 3];
    if (look.tumble) drawTumble(look, b);
    else if (look.comets) {
      const comet = cometOf(look, b);
      drawSprite(comet, Math.round(b.x + 3 - comet.width / 2), Math.round(b.y + 3 - comet.height / 2));
    } else if (look.tilts) {
      const tilt = look.tilts[clamp(Math.round(Math.atan2(b.vx, b.vy) / DARK_ARROW_TILT) + 4, 0, 8)];
      // the tip falls on the part that wounds
      drawSprite(tilt, b.x + 3 - (tilt.width >> 1), b.y + 9 - tilt.height);
    } else if (!look.frames) drawSprite(look.sprite, b.x - left, b.y - above);
    else drawSprite(look.frames[Math.floor(Date.now() / 28 + Math.abs(b.vx)) % 8], b.x - 6, b.y - 6);
  }
}

function drawParticles() {
  for (const p of particles) {
    g.fillStyle = p.col;
    const z = p.t > 0.25 ? 3 : 2;
    g.fillRect(p.x, p.y, z, z);
    g.fillStyle = '#fff';
    g.fillRect(p.x, p.y, 1, 1);
  }
}

function drawShield(x = heroX) {
  g.fillStyle = 'rgba(120,210,255,.2)';
  g.strokeStyle = '#bff0ff';
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(x + 16, HERO_Y + 13, 22, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#fff';
  g.fillRect(x + 2, HERO_Y, 4, 3);
}

function drawHud(T) {
  text(`${score}`, 16, 14, '#fff', 6, 'left');
  if (!boss) text(tr('wave', wave), 15, 12, '#cdd9ff'); // with a boss there, its name is there
  drawHearts(lives);

  const ready = charge >= BOMB_HITS;
  const blink = Math.floor(T / 250) % 2;
  document.getElementById('pad-bomb').style.opacity = ready ? 1 : 0.35;
  const label = ready ? trInput('bombReady') : tr('bombCharge', Math.floor(charge), BOMB_HITS);
  text(label, H - 4, 11, ready ? (blink ? '#ffd23f' : '#fff') : '#cdd9ff', 6, 'left');
  if (shield > 0) text(tr('shield', Math.ceil(shield)), H - 4, 11, '#bff0ff', W - 6, 'right');
  if (boss) bossView().hud?.(blink);

  if (combo > 1) {
    const m = mult();
    const hits = tr('hits', combo);
    const y = (boss && bossView().comboY) || 33;
    if (m > 1) text(`×${m}  ${hits}`, y, 13, '#ffd23f', W - 6, 'right');
    else text(hits, y, 11, '#cdd9ff', W - 6, 'right');
  }
  if (power > 0) {
    text(tr('triple'), 33, 11, '#ffd23f', 6, 'left');
    box(INK, 5, 36, 72, 6);
    box('#3fe08a', 6, 37, (70 * power) / POWER_TIME, 4);
  }
}
