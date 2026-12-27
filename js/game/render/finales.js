// The bosses' finales, drawn. The timings are in finales.js; b is the boss, or what is left of it during the summary

/** How much has passed between from and to, from 0 to 1 */
const span = (t, from, to) => clamp((t - from) / (to - from), 0, 1);

/** after: seconds of summary already passed; the darkness thins out */
function drawFinale(b, after = 0) {
  const { dawn = 1e9, day = 1e9 } = FINALES[b.tier] || {}; // it lifts with the dawn, if there is one
  const veil =
    Math.min(0.38, b.clock) * (1 - span(after, 0, 0.5)) * (dawn > b.clock ? 1 : 1 - span(b.clock, dawn, day));
  if (veil > 0) cover(`rgba(3,2,8,${veil})`);
  FINALE_ART[b.tier](b, b.clock, FINALES[b.tier]);
}

const FINALE_ART = {
  0: grizzakFinale,
  [VESSARA]: vessaraFinale,
  [KAELEN]: kaelenFinale,
  [DRAVOK]: dravokFinale,
  [GORM]: gormFinale,
  [NYXAROTH]: nyxarothFinale,
  [MIMETH]: (b) => drawMimeth('dead', b.x + b.w / 2, LEDGE_FEET),
};

/** Puffs of dust spreading on the ground; k from 0 to 1 */
function drawDust(x, y, k, wide = 26, color = '#a89a88') {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1;
    const far = ((i * 7) % 16) / 16;
    const size = Math.round((2 + ((i * 11) % 4)) * (1 - k)) + 1;
    box(
      color,
      Math.round(x + side * (4 + far * wide) * (0.4 + k)),
      Math.round(y - size - (0.35 + k) * ((i * 5) % 11)),
      size,
      size,
    );
  }
}

const dissolveCells = new WeakMap();
const CELL = 3;

/** The filled squares of a drawing, each with the moment it breaks off: the bottom ones first */
function cellsOf(sprite) {
  if (dissolveCells.has(sprite)) return dissolveCells.get(sprite);
  const { width, height } = sprite;
  const { data } = sprite.getContext('2d').getImageData(0, 0, width, height);
  const random = randomFrom(77);
  const cells = [];
  for (let y = 0; y < height; y += CELL) {
    for (let x = 0; x < width; x += CELL) {
      const when = random() * 0.45 + (1 - y / height) * 0.35;
      const middle = (Math.min(height - 1, y + 1) * width + Math.min(width - 1, x + 1)) * 4 + 3;
      if (data[middle] || data[(y * width + x) * 4 + 3]) cells.push({ x, y, when });
    }
  }
  dissolveCells.set(sprite, cells);
  return cells;
}

/** The drawing flakes away from the bottom into rising sparks; colors: from the brightest to the dullest */
function drawDissolve(sprite, left, top, k, colors) {
  const [ox, oy] = [Math.round(left), Math.round(top)];
  for (const { x, y, when } of cellsOf(sprite)) {
    const gone = k - when;
    if (gone < 0) g.drawImage(sprite, x, y, CELL, CELL, ox + x, oy + y, CELL, CELL);
    else if (gone < 0.2)
      box(
        colors[Math.min(colors.length - 1, Math.floor((gone / 0.2) * colors.length))],
        ox + x + Math.round(Math.sin(y + gone * 30) * 2),
        oy + y - Math.round(gone * 130),
        2,
        2,
      );
  }
}

// ----- Grizzak: the loot, the crown, the fall, the cloak -----

/** Where a piece of the loot is, t seconds after it started falling */
function lootSpot({ dx, deep }, { x, y }, t) {
  const k = Math.min(1, t / LOOT_FLIGHT);
  const ledge = { x: x + dx * k, y: y - 24 * (1 - k) - Math.sin(k * Math.PI) * 14 };
  if (!deep || k < 1) return ledge;
  const late = t - LOOT_FLIGHT;
  return {
    x: ledge.x + Math.sign(dx) * Math.min(10, late * 18),
    y: Math.min(GROUND, y + (FALL_PULL / 2) * late * late),
  };
}

const drawLoot = (art, x, y) =>
  drawSprite(LOOT_ART[art], x - LOOT_ART[art].width / 2, y - LOOT_ART[art].height + 1);

function grizzakFinale(b, t, at) {
  const cx = clamp(b.from.x, 40, W - 40);
  const x = b.from.x + (cx - b.from.x) * span(t, 0, 0.4);
  // if he was coming down to steal a bonus, first he climbs back onto the walkway
  const feet = b.from.y + (LEDGE_FEET - b.from.y) * span(t, 0, 0.3);
  const spot = { x, y: feet };
  const fallen = Math.max(0, t - at.fall);
  const bodyY = Math.min(GROUND, feet + (FALL_PULL / 2) * fallen * fallen);
  const bodyX = x + 14 * span(t, at.fall, at.land);

  const thief = () => {
    const shiver = Math.sin(t * 50) * (t < at.stoop ? 1.2 : 0.4);
    const reaching = t > at.stoop && t < at.slip + 0.12;
    const pose =
      t < 0.25
        ? 'ready'
        : t < at.spill
          ? 'opening'
          : t < at.stoop - 0.15
            ? 'open'
            : reaching
              ? 'stoop'
              : t < at.stoop
                ? 'closed'
                : 'teeter';
    const lean =
      pose === 'teeter'
        ? Math.round(Math.sin((t - at.slip) * 22) * 3)
        : reaching
          ? Math.round(span(t, at.stoop, at.slip) * 4)
          : 0;
    drawSprite(GRIZZAK[pose], x - 28 + shiver + lean, feet - 50);
    if (t < at.spill) drawDaze(x, feet - 54);
  };

  for (const piece of LOOT) {
    if (piece.art === 'crown' && t < at.fall) thief(); // the crown, the last one, is in front of him
    const since = t - at.spill - piece.at;
    if (since < 0) continue;
    if (piece.art !== 'crown' || t < at.slip) {
      const { x: px, y: py } = lootSpot(piece, spot, since);
      drawLoot(piece.art, px, py);
      continue;
    }
    // the crown slides over the edge as soon as he brushes it
    const late = t - at.slip;
    drawLoot(
      'crown',
      x + 15 + Math.min(22, late * 32),
      Math.min(GROUND, feet + (FALL_PULL / 2) * late * late),
    );
  }

  if (t < at.fall) return;
  if (t < at.land) {
    // it spins in jerks of a quarter turn
    g.save();
    g.translate(Math.round(bodyX), Math.round(bodyY - 24));
    g.rotate((Math.floor(fallen * 9) % 4) * (Math.PI / 2));
    g.drawImage(GRIZZAK.tumble, -28, -28);
    g.restore();
  } else if (t < at.settle) drawSprite(GRIZZAK.lying, bodyX - 28, GROUND - 52);
  drawDust(bodyX, GROUND, span(t, at.land, at.land + 0.6), 34);

  // the cloak stays behind and glides, one way and the other, until it settles on him
  if (t >= at.settle) return drawSprite(GRIZZAK.cloakDown, bodyX - 28, GROUND - 52);
  const k = span(t, at.fall, at.settle);
  const swing = Math.sin(k * Math.PI * 3);
  drawSprite(
    GRIZZAK[Math.cos(k * Math.PI * 3) > 0 ? 'cloakR' : 'cloakL'],
    x + 14 * k - 28 + swing * 20 * (1 - k * 0.6),
    feet - 46 + (GROUND - 44 - (feet - 46)) * k + Math.abs(swing) * 5,
  );
}

// ----- Vessara: the thread, the fall, the eyes, the cocoon -----

function vessaraFinale(b, t, at) {
  const x = b.from.x;
  const lying = clamp(x, 52, W - 52);
  const mid = b.from.y - b.h / 2;
  const top = mid + VES_FLOOR - VES_H;
  const flat = GROUND - (VES_H - 9); // overturned, she rests on her abdomen
  if (t < at.snap) {
    // it climbs in jerks
    const pull = Math.floor(span(t, 0.15, at.snap) * 4) * 4;
    const frayed = t > at.fray;
    drawThread(x, 0, top - pull + 8);
    if (frayed) {
      for (let i = 0; i < 4; i++)
        box('#ffffff', Math.round(x) + (i % 2 ? 2 : -3), 30 + i * 5 + (Math.floor(t * 20) % 3), 2, 1);
      glow(x, 38, 16, `rgba(220,235,255,${0.4 * span(t, at.fray, at.snap)})`);
    }
    drawSprite(
      VESSARA_ART[Math.floor(t / 0.2) % 2 ? 'windup' : 'show'],
      x - VES_W / 2 + Math.sin(t * 55) * (frayed ? 1.5 : 0.8),
      top - pull,
    );
    return;
  }
  const back = span(t, at.snap, at.snap + 0.3);
  if (back < 1) drawThread(x + Math.sin(t * 60) * 3 * (1 - back), 0, 38 * (1 - back)); // the top piece flies off
  const drop = span(t, at.snap, at.land);
  const y = top - 12 + (flat - top + 12) * drop * drop;
  const bx = x + (lying - x) * drop;
  if (drop < 1) {
    if (drop > 0.1)
      for (let i = 0; i < 3; i++)
        box('rgba(232,240,255,.8)', Math.round(bx + Math.sin(i + t * 20) * 3), y - 22 + i * 8, 1, 8);
    drawSprite(VESSARA_ART[drop < 0.35 ? 'jump' : 'spray'], bx - VES_W / 2, y);
    return;
  }
  drawDust(bx, GROUND, span(t, at.land, at.land + 0.6), 54, '#8f86a8');
  const spent = Math.floor(clamp((t - at.eyes) / 0.07 + 1, 0, 8));
  const twitch = t < at.eyes ? Math.sin(t * 45) : 0;
  const bounce = t < at.land + 0.16 ? -3 : 0;
  const pose = t < at.curl - 0.08 ? 'spray' : t < at.curl + 0.1 ? 'half' : `spent${spent}`;
  const wound = span(t, at.wrap, at.wrapped);
  if (wound < 1) drawSprite(VESSARA_ART[pose], bx - VES_W / 2 + twitch, flat + bounce);
  if (!wound) return;
  // the silk rises in turns, from the bottom
  const rows = Math.floor(wound * 12) * 8;
  const from = Math.max(0, VES_H - rows);
  const cocoonTop = GROUND - 86;
  if (rows)
    g.drawImage(
      VESSARA_ART.cocoon,
      0,
      from,
      VES_W,
      VES_H - from,
      Math.round(bx - VES_W / 2),
      Math.round(cocoonTop + from),
      VES_W,
      VES_H - from,
    );
  drawSpiderlings(bx, t, at, cocoonTop + from);
}

/** They come from the sides, circle her stretching the silk, then stay to watch over her */
function drawSpiderlings(bx, t, at, edge) {
  const step = Math.floor(t / 0.09);
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1;
    const come = span(t, at.wrap - 0.2 + i * 0.06, at.wrap + 0.35 + i * 0.06);
    const home = span(t, at.wrapped - 0.1, at.end - 0.1);
    const a = t * 5 + (i * Math.PI) / 3;
    const round = {
      x: bx + Math.cos(a) * 36,
      y: clamp(edge + Math.sin(a) * 10 + (i % 3) * 8, GROUND - 82, GROUND - 6),
    };
    const outside = { x: bx + side * 190, y: GROUND - 5 };
    const watch = { x: bx + side * (42 + (i >> 1) * 14), y: GROUND - 5 };
    const x = outside.x + (round.x - outside.x) * come + (watch.x - round.x) * home;
    const y = outside.y + (round.y - outside.y) * come ** 3 + (watch.y - round.y) * home;
    if (come === 1 && home < 0.2) {
      g.strokeStyle = 'rgba(240,244,255,.8)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(Math.round(x), Math.round(y));
      g.lineTo(Math.round(bx - Math.cos(a) * 24), Math.round(edge + 4));
      g.stroke();
    }
    drawSprite(SPIDERLINGS[home === 1 ? 0 : (step + i) % 2], x - 7, y - 5);
  }
}

// ----- Kaelen: the broken bow, the eyes, the bow of the head -----

function kaelenFinale(b, t, at) {
  const { x, y: feet } = b.from;
  const top = feet - KAE_FEET;
  const left = x - KAE_W / 2;
  // the two halves of the bow fly off and stay there as long as he does
  if (t >= at.snap && t < at.gone) {
    const k = span(t, at.snap, at.snap + 0.45);
    g.globalAlpha = 1 - span(t, at.fade + 0.3, at.gone);
    for (const side of [-1, 1]) {
      const px = x + side * (8 + 22 * k);
      const py = feet - 9 - 14 * (1 - k) - Math.sin(k * Math.PI) * 16;
      g.save();
      g.translate(Math.round(px), Math.round(py));
      g.scale(side, 1);
      g.rotate((k < 1 ? Math.floor(k * 5) : 1) * (Math.PI / 2));
      g.drawImage(HALF_BOW, -8, -9);
      g.restore();
    }
    g.globalAlpha = 1;
  }
  // the arrow, planted in front of him as he kneels
  if (t >= at.kneel)
    drawSprite(
      DARK_ARROWS[4],
      x + 17 - 10,
      feet - 17 - Math.round(10 * (1 - span(t, at.kneel, at.kneel + 0.12))),
    );
  if (t >= at.gone) {
    glow(x + 17, feet - 8, 20, 'rgba(190,225,255,.3)');
    return;
  }
  // the red light gives way to a pale one
  const freed = span(t, at.calm, at.human + 0.3);
  if (freed < 1) glow(x, top + 28, 34, `rgba(255,60,50,${0.35 * (1 - freed)})`);
  if (freed > 0) glow(x, top + 28, 46, `rgba(190,225,255,${0.4 * freed * (1 - span(t, at.fade, at.gone))})`);
  if (t < at.kneel)
    return drawSprite(KAELEN_ART[t < at.snap ? 'draw' : 'reel'], left + Math.sin(t * 55) * 1.2, top);
  const flicker = Math.floor(t * 16) % 2;
  const pose =
    t < at.calm
      ? 'kneel'
      : t < at.human
        ? flicker
          ? 'kneel'
          : 'kneelHollow'
        : t < at.bow
          ? 'kneelHuman'
          : 'kneelBow';
  if (t < at.fade) return drawSprite(KAELEN_ART[pose], left, top);
  drawDissolve(KAELEN_ART.kneelBow, left, top, span(t, at.fade, at.gone), [
    '#ffffff',
    '#dff0ff',
    '#a9c8e8',
    '#6f8fb8',
  ]);
}

// ----- Dravok: kneeling, the warhorse -----

function dravokFinale(b, t, at) {
  const { y: feet } = b.from;
  const x = clamp(b.from.x, 40, W - 40);
  const jolt = t < at.kneel ? Math.sin(t * 50) * 1.5 : 0;
  // the red light of the slit flickers and dies
  const lit = t < at.dim ? 1 : t < at.dark ? (Math.floor(t * 18) % 3 ? 0.5 : 0) : 0;
  if (lit) glow(x, feet - 38, 44, `rgba(255,60,40,${0.3 * lit})`);

  const dir = x > W / 2 ? 1 : -1; // it arrives from the side with more room
  const stand = x - dir * 74;
  if (t >= at.steed && t < at.gone) {
    const come = span(t, at.steed, at.halt);
    const from = dir > 0 ? view.left - RIDE_W / 2 : view.right + RIDE_W / 2;
    const px = from + (stand - from) * (1 - (1 - come) ** 2);
    const gait = come < 0.92 ? Math.floor((t - at.steed) / 0.09) % 4 : t < at.nod ? 'still' : 'bow';
    const pose = `steed${dir > 0 ? 'R' : 'L'}${gait}`;
    if (t < at.ash) drawDravok(pose, px, feet);
    else {
      const k = span(t, at.ash, at.gone);
      glow(px, feet - 24, 50, `rgba(255,110,40,${0.45 * Math.sin(k * Math.PI)})`);
      drawDissolve(DRAVOK_ART[pose], px - RIDE_W / 2, feet - RIDE_FEET, k, [
        '#fff0a0',
        '#ffc04a',
        '#ff5a26',
        '#a32030',
      ]);
    }
  }
  const pose =
    t < 0.25 ? 'thrown' : t < at.kneel ? 'rise' : t < at.dim ? 'kneel' : lit ? 'kneelLow' : 'dazed';
  drawDravok(pose, x + jolt, feet);
  drawDust(x, feet, span(t, at.kneel, at.kneel + 0.45), 26, '#8d8798');
}

// ----- Gorm: the runes, the collapse, the mountain's gem -----

/** Is the gem in the backdrop already dark? */
const heartSpent = () => {
  const b = isGorm() ? boss : fallen?.last;
  return b?.tier === GORM && b.act === 'dying' && b.clock > FINALES[GORM].cracked;
};

// Each boulder, from where it is in the slumped figure to where it stops, relative to the axis and the feet: [dx, height]
const RUBBLE = [
  [
    [-13, 10],
    [-20, 10],
  ],
  [
    [13, 10],
    [18, 10],
  ],
  [
    [-12, 27],
    [-13, 25],
  ],
  [
    [12, 27],
    [9, 26],
  ],
  [
    [0, 18],
    [-1, 11],
  ],
  [
    [-23, 39],
    [-37, 9],
  ],
  [
    [23, 39],
    [36, 9],
  ],
];

function gormFinale(b, t, at) {
  const { x } = b.from;
  const sunk = gormDrop(b);
  const feet = b.from.y + sunk;
  inScene(() =>
    drawHeartstone(
      span(t, at.crack, at.cracked),
      span(t, at.cracked, at.out),
      t < at.cracked ? Math.sin(span(t, at.beat, at.beat + 0.5) * Math.PI) : 0,
    ),
  );

  if (b.from.y > GORM_LEDGE + 1 && feet < GROUND) drawSprite(GORM_ART.slab, x - 37, feet - 3);
  // the arms he had left fall first
  for (const arm of Object.values(b.arms)) {
    if (arm.hp <= 0) continue;
    const k = span(t, at.arms, at.arms + 0.3) ** 2;
    const shoulder = b.from.y - b.h + 16;
    const loose = t >= at.arms;
    const fist = { x: x + arm.side * 47, y: feet - 17 + (loose ? 4 * k : 0) };
    for (const share of [0.3, 0.62]) {
      const hung = shoulder + (feet - 17 - shoulder) * share;
      drawSprite(
        GORM_ART.link,
        x + arm.side * (31 + 14 * share + 20 * k * (1 - share)) - 11,
        hung + (feet - 9 - hung) * k - 10,
      );
    }
    drawSprite(t < at.dim ? GORM_ART.fist : GORM_ART.fistDead, fist.x - 21, fist.y - 17);
  }
  if (t < at.crumble) {
    const flicker = t > at.dim && t < at.dark && Math.floor(t * 18) % 2;
    const pose = t < at.dim || flicker ? 'strainWorn' : t < at.dark ? 'fadingWorn' : 'asleepWorn';
    drawGorm(pose, x + Math.sin(t * 60) * (t > at.dark ? 1.6 : 0.8), feet);
    return;
  }
  drawRubble(x, feet, t, at);
  drawDust(x, feet, span(t, at.crumble + 0.1, at.crumble + 0.8), 48, '#868c98');
  if (sunk) drawDust(x, GROUND, span(t, at.rest - 0.1, at.rest + 0.6), 60, '#a89a88');
}

/** The boulders slide down one after another; the core stays in the middle */
function drawRubble(x, feet, t, at) {
  const fall = (i) => span(t, at.crumble + i * 0.09, at.crumble + i * 0.09 + 0.28) ** 2;
  RUBBLE.forEach(([[fx, fup], [dx, up]], i) => {
    const k = fall(i);
    drawSprite(
      GORM_ART[i % 2 ? 'boulderWorn' : 'boulder'],
      x + fx + (dx - fx) * k - 17,
      feet - fup - (up - fup) * k - 17,
    );
  });
  // the last beat, then it is a stone like the others
  const beat = Math.sin(span(t, at.beat, at.beat + 0.5) * Math.PI);
  if (beat > 0) glow(x, feet - 24, 26 + 34 * beat, `rgba(110,225,255,${0.8 * beat})`);
  drawSprite(t < at.beat + 0.5 ? GORM_ART.crystal : GORM_ART.crystalDead, x - 12, feet - 34);
  // the head rolls down from the heap and stops in front
  const roll = span(t, at.crumble + 0.25, at.crumble + 0.85);
  drawSprite(GORM_ART.head, x - 18 + 41 * roll, feet - 62 + 27 * roll ** 2 - Math.sin(roll * Math.PI) * 5);
}
