// Gorm, drawn: the heap of boulders, the arms, the rockslide

/** Which drawing of Gorm to show; cracks: from half health down he cracks */
function gormPose(cracks = true) {
  const { act: pose, clock } = boss;
  const worn = cracks && life() <= 0.5 ? 'Worn' : '';
  if (pose === 'bellow') return clock > 0.1 && clock < 1.2 ? 'roar' : 'stand';
  if (pose === 'reveal') return 'roar';
  if (pose === 'stunned') return `dazed${worn}`;
  if (pose === 'core') return `${clock > 0.25 ? 'core' : 'strain'}${worn}`;
  if (pose === 'stomp') return `${clock < 0.25 ? 'stepL' : 'strain'}${worn}`;
  if (['lift', 'heave', 'planted'].includes(pose)) return `strain${worn}`;
  if (pose === 'walk' && clock < TREAD_TIME && boss.to !== boss.from)
    return `${boss.to < boss.from ? 'stepL' : 'stepR'}${worn}`;
  return `${Math.floor(Date.now() / 600) % 2 ? 'breath' : 'stand'}${worn}`;
}

/** His stones, or the faded ones of whoever copies him */
const stoneArt = () => bossView().stone();

/** An arm: the trail of the runes, the two boulders and the fist; lost, only a spark on the shoulder remains */
function drawGormArm(arm) {
  const stone = stoneArt();
  const from = armShoulder(arm);
  if (arm.hp <= 0) {
    if (Math.floor(Date.now() / 90) % 5 === 0)
      box('#4fd0f5', from.x + Math.random() * 6 - 3, from.y + Math.random() * 6, 2, 2);
    return;
  }
  const fist = fistSpot(arm);
  const shaking =
    (boss.act === 'heave' && arm === boss.arms.pound) || (boss.act === 'planted' && boss.clock < PRY_TIME);
  const jolt = shaking ? Math.sin(boss.clock * 70) : 0;
  g.strokeStyle = 'rgba(79,208,245,.75)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(from.x, from.y);
  for (const link of armLinks(arm)) g.lineTo(link.x, link.y);
  g.lineTo(fist.x + jolt, fist.y);
  g.stroke();
  for (const link of armLinks(arm)) drawSprite(stone.link, link.x - 11, link.y - 10);
  if (boss.act === 'lift' && arm === boss.arms.rock) drawSprite(stone.boulder, fist.x - 17, fist.y - 40);
  drawSprite(arm.hp <= ARM_HITS / 2 ? stone.fistWorn : stone.fist, fist.x - 21 + jolt, fist.y - 17);
}

function drawGormFigure() {
  const cx = bossCenter();
  const feet = boss.y + boss.h;
  // below the ledge a slab torn from the rock holds him up
  if (feet > GORM_LEDGE + 1) {
    glow(cx, feet + 8, 46, 'rgba(79,208,245,.3)');
    drawSprite(GORM_ART.slab, cx - 37, feet - 3);
  }
  drawBody(gormPose());
  if (boss.act === 'core' && boss.clock > 0.25)
    glow(cx, boss.y + 24, 34 + Math.sin(boss.clock * 20) * 4, 'rgba(110,225,255,.55)');
  Object.values(boss.arms).forEach(drawGormArm);
}

// Where the entrance boulders stop relative to his axis, from bottom to top: [dx, height above the feet]
const HEAP_SPOTS = [
  [-24, 10],
  [22, 11],
  [-2, 12],
  [-13, 28],
  [14, 29],
  [0, 43],
  [34, 9],
];

/** The boulders fall and pile up; the runes light up; the heap shakes and becomes him */
function drawGormEntrance() {
  const { act: pose, clock } = boss;
  const cx = bossCenter();
  const feet = boss.y + boss.h;
  cover(`rgba(3,2,8,${pose === 'heap' ? Math.min(0.45, clock) : 0.45})`);
  if (pose === 'bellow') {
    glow(cx, boss.y + 20, 70, 'rgba(110,220,255,.3)');
    return drawGormFigure();
  }
  if (pose === 'assemble' && clock > 0.35) {
    // he straightens up: from the heap to the standing figure
    const k = Math.min(1, (clock - 0.35) / 0.4);
    glow(cx, boss.y + 24, 40 + 30 * k, `rgba(140,235,255,${0.8 - 0.5 * k})`);
    if (k < 0.5) return drawGorm('waking', cx, feet);
    return drawGormFigure();
  }
  const pull = pose === 'assemble' ? clock / 0.35 : 0;
  HEAP_SPOTS.forEach(([dx, up], i) => {
    const landed = pose === 'heap' ? clamp((clock - i * HEAP_EVERY) / HEAP_EVERY, 0, 1) : 1;
    if (!landed) return;
    const x = cx + dx * (1 - pull * 0.4) + (pull ? Math.sin(clock * 60 + i) : 0);
    const y = -20 + (feet - up + 20) * landed ** 2;
    drawSprite(GORM_ART[i % 2 ? 'boulderWorn' : 'boulder'], x - 17, y - 17);
    if (pose === 'heap' || clock * 7 < i) return;
    glow(x, y, 16, 'rgba(79,208,245,.6)');
    box('#4fd0f5', x - 1, y - 5, 2, 10);
    box('#dcfaff', x + 1, y - 3, 3, 2);
    box('#4fd0f5', x - 4, y, 3, 2);
  });
}

/** The fist's shadow and the dust that announces the rockslide, except in the gap */
function drawGormGround() {
  const ground = HERO_Y + 26;
  if (boss.act === 'heave' || boss.act === 'strike') {
    const k = boss.act === 'strike' ? 1 : boss.clock / HEAVE_TIME;
    const t = boss.clock + (boss.act === 'strike' ? HEAVE_TIME : 0);
    g.fillStyle = `rgba(8,4,12,${0.35 + 0.4 * k})`;
    g.strokeStyle = alarmColor(t, HEAVE_TIME + SLAM_TIME);
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(boss.mark, ground, 8 + 13 * k, 3 + 3 * k, 0, 0, 7);
    g.fill();
    g.stroke();
    drawAlarm(boss.mark, t, HEAVE_TIME + SLAM_TIME);
  }
  if (!boss.slide) return;
  const { gap } = boss.slide;
  const left = gap - ROCKFALL_GAP_W / 2;
  const right = gap + ROCKFALL_GAP_W / 2;
  const blink = Math.floor(boss.clock * 8) % 2;
  g.fillStyle = `rgba(200,70,40,${blink ? 0.5 : 0.3})`;
  g.fillRect(0, ground - 5, left, 9);
  g.fillRect(right, ground - 5, W - right, 9);
  // the gap: two posts of light and the pale ground
  g.fillStyle = `rgba(110,225,255,${blink ? 0.4 : 0.28})`;
  g.fillRect(left, ground - 5, right - left, 9);
  for (const x of [left, right]) glow(x, ground, 16, 'rgba(110,225,255,.6)');
  for (let i = 0; i < 60; i++) {
    const x = (i * 47 + 9 + (i >> 3) * 5) % W;
    if (x > left && x < right) continue;
    const y = (boss.clock * (150 + (i % 5) * 30) + i * 61) % (HERO_Y - 40);
    box(i % 3 ? '#c2b39e' : '#8d8072', x, y, i % 4 ? 2 : 4, 3 + (i % 3));
  }
}

function drawBoulders() {
  const stone = stoneArt();
  for (const { x, y, t, hp } of boss.boulders) {
    glow(x, y, 24, 'rgba(110,210,255,.35)');
    // it rolls in jerks of a quarter turn
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.rotate((Math.floor(t * 6) % 4) * (Math.PI / 2));
    g.drawImage(hp < BOULDER_HITS ? stone.boulderWorn : stone.boulder, -17, -17);
    g.restore();
  }
}

// ----- The sheet -----

const gormView = {
  glow: 'rgba(110,220,255,.28)',
  figure: (pose, cx, cy, hurt) => drawGorm(pose, cx, cy + 31 + (hurt ? 1 : 0)),
  sounds: ['golemRoar'],
  jobs: () => posesOf(GORM_ART).concat(HEARTSTONE_DEAD),
  stone: () => GORM_ART,
  floor: drawGormGround,
  fight() {
    if (GORM_ENTRANCE[boss.act] && boss.act !== 'reveal') return drawGormEntrance();
    drawHalo();
    drawGormFigure();
    if (boss.act === 'stunned') drawDaze(bossCenter(), boss.y + 2);
    drawBossBar();
  },
  air: drawBoulders,
};
