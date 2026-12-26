// Fantasy Invaders: drawing

function draw() {
  const T = Date.now();
  if (state === 'title') return drawTitle();
  if (boss && quake > 0 && state === 'play')
    g.translate(Math.round(Math.sin(T / 11) * 2), Math.round(Math.cos(T / 17) * 1.5));
  const scene = currentScene();
  drawBackdrop(scene, heartSpent());
  const lord = boss || fallen?.last;
  if (lord && state !== 'won') BOSS_VIEWS[lord.tier].sky?.(lord);
  drawFlakes(scene.glow);

  drawWalls();
  if (boss) bossView().floor?.();
  drawPassers('heart', T);
  g.fillStyle = '#d4d2e0';
  for (const f of foes) if (f.drop) g.fillRect(f.x + 10, f.y - f.drop, 1, f.drop + 2); // the thread
  if (aimer && foes.includes(aimer.f)) drawAim(T);
  // the boulder about to break loose shakes
  for (const f of foes)
    drawSprite(
      FOE_ART[shielded(f) ? 'guardup' : f.kind][walkFrame],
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
  if (sling && Math.floor(T / 90) % 2) glow(sling.f.x + 11, sling.f.y + 11, 16, 'rgba(255,220,120,.85)');
  if (shardCaster && Math.floor(T / 90) % 2)
    glow(shardCaster.f.x + 11, shardCaster.f.y + 11, 16, 'rgba(200,140,255,.8)');
  // The copy about to echo lights up white
  if (echo && Math.floor(T / 90) % 2) glow(echo.f.x + 11, echo.f.y + 11, 16, 'rgba(235,230,255,.85)');
  if (hatch && Math.floor(T / 90) % 2) glow(hatch.f.x + 11, hatch.f.y + 11, 16, 'rgba(255,170,40,.85)');
  for (const d of divers) drawSprite(FOE_ART.wyrmling[walkFrame], d.x - 5, d.y - 5);
  if (breath) drawBreath(T);
  // Before the wall the macemen's maces flash
  if (maceWall && Math.floor(T / 90) % 2)
    for (const { f } of maceWall.list) if (foes.includes(f)) glow(f.x, f.y + 20, 9, 'rgba(255,220,120,.8)');
  for (const b of blobs) drawSprite(FOE_ART.blob[walkFrame], b.x - 2, b.y - 3);
  // Before the flames the archer lights up
  if (barrage && Math.floor(T / 90) % 2) glow(barrage.f.x + 11, barrage.f.y + 11, 16, 'rgba(120,255,80,.75)');
  if (boss) drawBossFight();
  else if (fallen?.last) drawFinale(fallen.last, clearTime);
  for (const imp of imps) {
    drawSprite(monsterSprites[IMP_LOOKS[imp.kind]][Math.floor(T / 180) % 2], imp.x - 4, imp.y - 3);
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
      y: fallen ? 118 : 130,
      title: fallen ? tr('bosses')[fallen.tier] : tr('wave', wave),
      subtitle: fallen ? tr('bossBeaten', fallen.tier) : tr('waveCleared'),
      rows: bonus,
      leaving,
      special: Boolean(fallen),
    });
    if (unsaved) text(tr('notSaved'), 262, 12, '#ff6a72');
  }
  drawFade();
  if (state === 'play' && bannerTimer > 0) {
    const news = boss ? tr('bossComes', tr('bosses')[boss.tier]) : tr('wave', wave);
    if (boss && bossView().announce) bossView().announce();
    else text(news, 250, fitSize(news, boss ? 15 : 20, W - 20), '#ffd23f');
  }
  if (state === 'pause') drawPause();
  if (state === 'over') endScreen(tr('lost'), score, best, beaten, null, restart);
  if (state === 'won') {
    winScreen('won', score, best, beaten);
    drawParticles();
  }
}

/** One scene per wave; once the game is won you go back to the path of the start */
const currentScene = () => SCENES[state === 'won' ? 0 : wave - 1];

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

const WALL_RISE = 1; // in the last second before coming back it rises from the ground

/** Stone barricades: always whole, flashing red when about to give way. The second one is mirrored */
function drawWalls() {
  walls.forEach((wall, i) => {
    if (wall.hp <= 0 && wall.back > WALL_RISE) return;
    const alarm = failing(wall) && Math.floor(Date.now() / 160) % 2;
    const shown = wall.hp > 0 ? 1 : 1 - clamp(wall.back, 0, WALL_RISE) / WALL_RISE;
    drawWall(wall, barrierArt(alarm ? WALL_ALARM : WALL_LOOK), Math.round(shown * WALL_ART_H), i % 2);
  });
}

/** rise: how many rows have already come out of the ground, starting from the top */
function drawWall(wall, art, rise, mirrored) {
  if (rise < 1) return;
  g.save();
  g.translate(
    wall.x + (mirrored ? WALL_W + WALL_ART_X : -WALL_ART_X),
    wall.y - WALL_ART_Y + WALL_ART_H - rise,
  );
  if (mirrored) g.scale(-1, 1);
  g.drawImage(art, 0, 0, WALL_ART_W, rise, 0, 0, WALL_ART_W, rise);
  g.restore();
}

function drawHero() {
  const { view, facing, frame, twang } = heroPose();
  const sprite =
    view === 'aim' ? RANGER_AIM[twang] : view === 'side' ? RANGER_SIDE[facing > 0 ? 0 : 1][frame] : RANGER;
  drawSprite(sprite, heroX - 4, HERO_Y - 17);
}

/** The shield in front of the boss; look: which minions they are */
function drawGuards(look) {
  if (hiddenAway()) return;
  const looks = monsterSprites[IMP_LOOKS[look]];
  boss.guards.forEach((guard, i) => {
    const { x, y } = guardBox(guard);
    drawSprite(looks[(Math.floor(Date.now() / 180) + i) % 2], x - 4, y - 3);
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

const BAR_Y = 19; // under the bar starts the fairy's corridor

/** Name and health, at the top; marks: where to put a notch. name: if it is not the real one */
function drawBossBar({ marks = [], name = tr('bosses')[boss.tier] } = {}) {
  g.fillStyle = '#0b0712';
  g.fillRect(58, BAR_Y, 204, 9);
  g.fillStyle = '#4a1020';
  g.fillRect(60, BAR_Y + 2, 200, 5);
  g.fillStyle = '#ff4b55';
  g.fillRect(60, BAR_Y + 2, (200 * boss.hp) / boss.max, 5);
  g.fillStyle = '#ffb0b6';
  g.fillRect(60, BAR_Y + 2, (200 * boss.hp) / boss.max, 1);
  text(name, 14, 10, '#fff');
  for (const x of marks) box('#0b0712', x, BAR_Y + 2, 2, 5);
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

/** The crossbowman's aim: a dashed line that flashes */
/** The wyrmling's breath: first the strip on the ground, then the column of flames, in flat tones with a jagged edge */
function drawBreath(T) {
  const { f, x, t } = breath;
  const blink = Math.floor(T / 90) % 2;
  if (t < BREATH_WARN) {
    if (foes.includes(f) && blink) glow(f.x + 11, f.y + 11, 16, 'rgba(255,90,30,.85)');
    g.fillStyle = blink ? '#ffb12a' : '#a02c08';
    g.fillRect(x, HERO_Y + 24, BREATH_W, 3);
    for (const edge of [x, x + BREATH_W - 2]) g.fillRect(edge, HERO_Y + 16, 2, 8);
    return;
  }
  const floor = breathFloor() > HERO_Y ? HERO_Y + 27 : breathFloor();
  const top = FOES_Y - 20;
  const step = Math.floor(T / 60) % 2;
  for (let y = top; y < floor; y += 6) {
    const jag = (((y - top) / 6 + step) % 2) * 3;
    for (const [inset, color] of [
      [0, '#a02c08'],
      [5, '#e8641a'],
      [11, '#ffb12a'],
      [16, '#fff0a0'],
    ]) {
      g.fillStyle = color;
      g.fillRect(x + inset + jag / 2, y, BREATH_W - inset * 2 - jag, Math.min(6, floor - y));
    }
  }
}

function drawAim(T) {
  const { f, x } = aimer;
  const [fx, fy] = [f.x + 11, f.y + 22];
  g.fillStyle = Math.floor(T / 80) % 2 ? '#ff5a3a' : '#ffd23f';
  for (let y = fy + 4; y < HERO_Y; y += 8)
    g.fillRect(Math.round(fx + ((x - fx) * (y - fy)) / (HERO_Y - fy)), y, 1, 4);
}

function drawFireballs() {
  for (const b of fireballs) {
    const look = SHOT_LOOKS[b.look];
    glow(b.x + 3, b.y + 3, 11, look.glow);
    const [left, above] = look.inset || [3, 3];
    if (look.comets) {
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
  const label = ready ? trInput('bombReady') : tr('bombCharge', charge, BOMB_HITS);
  text(label, 396, 11, ready ? (blink ? '#ffd23f' : '#fff') : '#cdd9ff', 6, 'left');
  if (shield > 0) text(tr('shield', Math.ceil(shield)), 396, 11, '#bff0ff', W - 6, 'right');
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
