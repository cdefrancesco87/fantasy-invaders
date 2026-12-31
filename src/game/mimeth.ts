// Mimeth, the Faceless: a puppet. The strings pull it up into the dark and lower the form of a boss already beaten,
// which moves and attacks like that boss. The moves are those of their files: here only the form and the move are decided

const MIMETH = 6; // its place in BOSSES

// Entrance: the strings come down, the bosses' silhouettes take turns, then the puppet bows
const STRINGS_TIME = 0.5;
const PARADE: readonly MimethForm[] = ['grizzak', 'vessara', 'kaelen', 'dravok', 'morvane', 'gorm'];
const PARADE_STEP = 0.45;
const LOWER_TIME = 0.6;
const BOW_TIME = 1.1;
const CURTAIN_TIME = 1.2; // flash, "???" and music

const HOIST_TIME = 0.35; // up in the dark
const SWAP_TIME = 0.8; // the new form coming down included: that is the warning
const VEIL_TIME = 1; // the form just lowered cannot be hit
const HASTE = 2; // between one attack and the next it waits half as long as the bosses it copies
const FORM_TIME = 10;
const MIXED_TIME = 6;
const FORM_HITS = 9; // hits that cut the strings
const LIMP_TIME = 1.2; // on the ground, exposed
const RETIRE_TIME = 0.7; // time is up: up goes the form, down the puppet
const FLING_TIME = 0.7;
const FLING_AT = 0.2;
const MASK_SPEED = 130;
const MASK_FAN = [-90, -45, 0, 45, 90];
const COPIED_SHIELDS = 3; // one arrow each
const COPIED_DODGE = 0.4;
const COPIED_HAUNTS = [34, 160, 286]; // where it vanishes and reappears: only on the ledge, where the strings reach
const SECOND_BOULDER = 0.35; // Morvane with Gorm's hands: how long after the first
const STONE_REACH = 27; // how far its stone hands sit from the axis

// Finale: it goes mad from one form to another, the strings snap, it collapses and its name appears

// The masquerade, once at 40%: the strings leave the stage and the silhouettes of the beaten bosses come down one at
// a time. In the dark nothing touches them; they light up to strike, and until they go back up they can be hit
const EXIT_TIME = 0.6;
const MASQUE_AT = 0.4;
const SHADE_TIME = 0.55; // coming down in the dark: that is the warning
const MASQUE_AGAIN = 0.35; // the second volley
const BARE_TIME = 1.6; // lit up: it strikes, then it stays exposed
const MASQUE_SPOTS = [60, 160, 260];
/** What each one throws: look, speed and how far the shots spread, volley by volley */
// a blow is thrown with its look and speed; without them it is a boulder
type MasqueBlow = { volleys: number[][] } & (
  { look: ProjectileKind; speed: number } | { look?: undefined; speed?: undefined }
);
const MASQUE_BLOWS: Partial<Record<MimethForm, MasqueBlow>> = {
  grizzak: {
    look: 'knife',
    speed: 170,
    volleys: [
      [-60, -20, 20, 60],
      [-40, 0, 40],
    ],
  },
  vessara: { look: 'blob', speed: VENOM_SPEED, volleys: [[0], [0]] },
  kaelen: { look: 'arrow', speed: 220, volleys: [[-55, 0, 55], [0]] },
  dravok: { look: 'lance', speed: LANCE_SPEED, volleys: [[-110, -55, 0, 55, 110], [0]] },
  morvane: { look: 'soul', speed: 150, volleys: [[-30, 30], [0]] },
  gorm: { volleys: [[0], [0]] }, // two boulders
};

const UNRAVEL = { frenzy: 1.6, snap: 2.3, heap: 3.6, end: 6 };
const FRENZY_STEP = 0.1;

/** The spider forms are tall: they hang from the strings lower than the ledge, or they would cover name and health */
const SPIDER_HANG = 22;

/** The hittable part of each form; gap: how far the bottom sits above the feet; hang: how far it hangs below the ledge */
const FORM_SHAPES: Record<MimethShape, { w: number; h: number; gap: number; hang?: number }> = {
  doll: { w: 30, h: 56, gap: 0 },
  limp: { w: 40, h: 44, gap: 0 },
  grizzak: { w: 48, h: 46, gap: 4 },
  vessara: { w: 62, h: 60, gap: 8, hang: SPIDER_HANG },
  kaelen: { w: 30, h: 36, gap: 0 },
  dravok: { w: 34, h: 48, gap: 0 },
  spiderRanger: { w: 62, h: 60, gap: 8, hang: SPIDER_HANG },
  morvane: { w: 34, h: 48, gap: 0 },
  gorm: { w: 52, h: 62, gap: 0 },
  spiderKnight: { w: 44, h: 48, gap: 0 },
  lichGolem: { w: 34, h: 48, gap: 0 },
};

/** Weight of each form by health left */
const FORM_TABLE: readonly WeightRow<MimethForm>[] = [
  { above: 0.75, grizzak: 50, vessara: 50 },
  { above: 0.5, grizzak: 15, vessara: 15, kaelen: 35, dravok: 35 },
  { above: 0.4, grizzak: 10, vessara: 10, kaelen: 15, dravok: 15, morvane: 25, gorm: 25 },
  { above: -1, spiderRanger: 34, spiderKnight: 33, lichGolem: 33 },
];
const CRAWL_SPEED = 45; // the mixed form of Dravok and Vessara
const MIXED: readonly (MimethForm | '')[] = ['spiderRanger', 'spiderKnight', 'lichGolem'];

/** The moves it copies; the first is the normal one, the others never come out twice in a row */
const COPIED_MOVES: Partial<Record<MimethForm, Weights<BossMove>>> = {
  grizzak: { knife: 60, cloak: 40 },
  vessara: { venom: 60, web: 40 },
  kaelen: { aimed: 60, triple: 40 },
  dravok: { lance: 60, slash: 40 },
  morvane: { flames: 60, souls: 40 },
  gorm: { rock: 60, pound: 40 },
  lichGolem: { boulders: 100 },
};

const isMimeth = () => boss?.tier === MIMETH;
const isMixed = () => MIXED.includes(boss.form);
/** The copied wall of souls is still up high: no other attacks */
const rowHigh = () => boss.row !== null && boss.row.y < ROW_CLEAR;

function enterMimeth() {
  bannerTimer = 0; // the announcement comes after the bow
  quake = 0;
  Object.assign(boss, {
    form: '', // the one it wears; empty: the puppet
    before: '', // the one the strings are pulling up
    lastForm: '',
    worn: {}, // forms already seen
    formTime: 0,
    formHits: 0,
    masqued: false, // the masquerade has already been
    spot: 0, // where the silhouette under way comes down
    shade: 0, // which one it is, in the order of the parade
    // what the copied moves need
    v: STALK_SPEED,
    hand: -1,
    rage: 0,
    dodgeWait: 0,
    dodgeDir: 1,
    dir: 1,
    area: 1,
    leapFrom: 0,
    treadFrom: 0,
    webs: [],
    webQueue: [],
    webClock: 0,
    eggs: [],
    quiver: [],
    fuse: 0,
    rain: [],
    shields: [],
    spin: 0,
    slashes: [],
    lances: [],
    swings: [],
    lancers: [], // it does not call them: the suits of armour are in Dravok's hall
    called: true,
    next: '',
    skulls: [],
    skullIn: 0,
    guardX: 0,
    spits: [],
    archers: [],
    fallenFor: 0,
    row: null,
    vise: null,
    haunt: [0, 0],
    arms: { rock: { side: -1, hp: ARM_HITS }, pound: { side: 1, hp: ARM_HITS } },
    boulders: [],
    mark: 0,
    to: 0,
    trail: [],
  });
  takeShape('doll');
  act('strings');
  playSound(1200, STRINGS_TIME, 'triangle', 500);
}

/** Changes the hittable silhouette keeping the centre and the feet still */
function takeShape(shape: MimethShape) {
  const { w, h, gap, hang = 0 } = FORM_SHAPES[shape];
  const center = bossCenter();
  boss.w = w;
  boss.h = h;
  boss.x = clamp(center - w / 2, 4, W - w - 4);
  boss.y = boss.base = LEDGE_FEET + hang - gap - h;
}

function moveMimeth(dt: number) {
  const was = boss.clock;
  boss.hurt -= dt;
  boss.clock += dt;
  quake -= dt;
  if (boss.act === 'dying') return unravel(was);
  if (MIMIC_ENTRANCE[boss.act]) return (MIMIC_ENTRANCE[boss.act] as PoseStep)(was);
  boss.dodgeWait -= dt;
  boss.spin += (dt * Math.PI * 2) / SHIELD_TURN;
  for (const iron of boss.shields) iron.t += dt;
  // what is already in flight carries on even if the form has changed
  splitVenom();
  moveWebs(dt);
  moveSlashes(dt);
  moveRow(dt);
  moveBoulders(dt);
  boss.y = boss.base;
  if (MIMIC_STAGE[boss.act]) return (MIMIC_STAGE[boss.act] as PoseStep)(was);
  boss.formTime += dt;
  if (boss.form === 'morvane') moveSkulls(dt);
  // in a fighting pose it wears a form, and the form has that step
  (FORM_ACTS[boss.form as MimethForm][boss.act] as PoseStep)(dt, was);
  // it does not interrupt an attack halfway
  const calm = ['stalk', 'rest', 'walk', 'hover'].includes(boss.act) && !rowHigh();
  if (calm) boss.clock += dt * (HASTE - 1);
  if (calm && masqueDue()) return startMasque();
  if (calm && boss.formTime >= (isMixed() ? MIXED_TIME : FORM_TIME)) timeUp();
}

const MIMIC_ENTRANCE: PoseTable = {
  strings() {
    if (boss.clock >= STRINGS_TIME) act('parade');
  },
  parade(was: number) {
    const turn = Math.floor(boss.clock / PARADE_STEP);
    if (was === 0 || turn > Math.floor(was / PARADE_STEP))
      playSound([330, 220, 440, 165, 280, 110][turn % 6], 0.3, 'square', 90);
    if (turn >= PARADE.length) act('lowered');
  },
  lowered() {
    if (boss.clock < LOWER_TIME) return;
    act('bow');
    playSound(660, 0.5, 'triangle', 990);
  },
  bow() {
    if (boss.clock < BOW_TIME) return;
    act('reveal');
    bannerTimer = 1.8;
    flash = 0.2;
    playSound(120, 0.7, 'sawtooth', 640);
  },
  reveal() {
    if (boss.clock >= CURTAIN_TIME) swapTo(pickForm());
  },
};

const MIMIC_STAGE: PoseTable = {
  swap() {
    if (boss.clock >= SWAP_TIME) wear();
  },
  retire() {
    if (boss.clock < RETIRE_TIME) return;
    act('fling');
  },
  fling(was: number) {
    if (was < FLING_AT && boss.clock >= FLING_AT) flingShards();
    if (boss.clock >= FLING_TIME) nextForm();
  },
  stunned() {
    if (boss.clock >= LIMP_TIME) nextForm();
  },
  exit() {
    if (boss.clock < EXIT_TIME) return;
    boss.before = '';
    boss.shade = 0;
    lowerShade();
  },
  shade() {
    if (boss.clock < SHADE_TIME) return;
    act('bare');
    strikeFromShade(0);
  },
  bare(was: number) {
    if (was < MASQUE_AGAIN && boss.clock >= MASQUE_AGAIN) strikeFromShade(1);
    if (boss.clock < BARE_TIME) return;
    if (++boss.shade < PARADE.length) return lowerShade();
    nextForm();
  },
};

// ----- The masquerade -----

/** The wall of souls has to be broken with arrows: first it must be over */
const masqueDue = () => !boss.masqued && life() <= MASQUE_AT && !boss.row;

const nextForm = () => (masqueDue() ? startMasque() : swapTo(pickForm()));

function startMasque() {
  dropMoves();
  boss.masqued = true;
  boss.before = boss.form;
  boss.form = '';
  takeShape('doll');
  act('exit');
  dodgeNote = DODGE_NOTE;
  playSound(900, EXIT_TIME, 'triangle', 200);
}

/** The next one, never twice in a row from the same place */
function lowerShade() {
  const others = MASQUE_SPOTS.filter((x) => x !== boss.spot);
  boss.spot = others[(Math.random() * others.length) | 0];
  boss.x = boss.spot - boss.w / 2;
  takeShape(PARADE[boss.shade]);
  act('shade');
  playSound([330, 220, 440, 165, 280, 110][(Math.random() * 6) | 0], 0.3, 'square', 90);
}

function strikeFromShade(volley: number) {
  // every form of the parade has its blow
  const { look, speed, volleys } = MASQUE_BLOWS[PARADE[boss.shade]] as NonNullable<
    (typeof MASQUE_BLOWS)['grizzak']
  >;
  const [x, y] = [boss.spot, LEDGE_FEET - 14];
  if (!look) return tossBoulder({ x, y });
  const aim = aimAt(x - 3, y, speed) * speed;
  for (const off of volleys[volley]) throwFireball(x - 3, y, aim + off, speed, look);
  playSound(420, 0.15, 'sawtooth', 130);
}

// ----- The forms -----

/** First those never seen, then at random; never the same one twice in a row */
function pickForm() {
  const { above, ...table } = FORM_TABLE.find((r) => life() > r.above) as WeightRow<MimethForm>; // the last row is above nothing
  delete table[boss.lastForm as MimethForm];
  const fresh = Object.fromEntries(Object.entries(table).filter(([form]) => !boss.worn[form as MimethForm]));
  return weighted((Object.keys(fresh).length ? fresh : table) as Weights<MimethForm>);
}

/** The strings pull up the previous one and lower the new one */
function swapTo(form: MimethForm) {
  boss.before = boss.form;
  boss.form = boss.lastForm = form;
  takeShape(form);
  act('swap');
  playSound(300, SWAP_TIME, 'triangle', 1100);
}

function wear() {
  boss.worn[boss.form as MimethForm] = true; // it has just put it on
  Object.assign(boss, { before: '', formTime: 0, formHits: 0, last: '', next: '' });
  if (boss.form === 'dravok' || boss.form === 'spiderKnight') {
    raiseBarrier(COPIED_SHIELDS);
    for (const iron of boss.shields) iron.hp = 1;
  }
  if (boss.form === 'morvane') {
    boss.guardX = bossCenter();
    callSkulls();
  }
  // it starts again from the area nearest to where it came down
  const far = (x: number) => Math.abs(x - bossCenter());
  boss.area = AREAS.indexOf([...AREAS].sort((a, b) => far(a) - far(b))[0]);
  boss.haunt = [bossCenter(), boss.base];
  Object.assign(boss, { home: bossCenter(), dir: 1, leapStep: leapStep() });
  if (boss.form === 'morvane') boss.next = copyMove();
  if (boss.form === 'gorm') startWalk();
  else
    act(
      (
        {
          grizzak: 'stalk',
          vessara: 'rest',
          spiderRanger: 'rest',
          morvane: 'hover',
          lichGolem: 'hover',
        } as Partial<Record<string, BossPose>>
      )[boss.form] || 'walk',
    );
  playSound(140, 0.2, 'square', 70);
}

/** It stops doing what it was doing; the shots already fired stay */
function dropMoves() {
  Object.assign(boss, {
    shields: [],
    quiver: [],
    lances: [],
    swings: [],
    webQueue: [],
    spitsLeft: 0,
    spits: [],
    volley: [],
    skulls: [],
  });
}

/** Time is up: the puppet goes back to throwing the shards. The mixed forms take turns at once */
function timeUp() {
  dropMoves();
  if (isMixed()) return nextForm();
  boss.before = boss.form;
  boss.form = '';
  takeShape('doll');
  act('retire');
  playSound(900, RETIRE_TIME, 'triangle', 260);
}

/** Strings cut, it falls to the ground and stays exposed */
function cutStrings() {
  dropMoves();
  boss.form = '';
  takeShape('limp');
  act('stunned');
  flash = 0.15;
  for (const dx of [-12, 0, 12]) boom(bossCenter() + dx, boss.y + 12, '#e9e4ee');
  playSound(1500, 0.35, 'square', 150);
  sagMusic(LIMP_TIME);
}

function flingShards() {
  const [x, y] = [bossCenter() - 3, boss.y + 30];
  const aim = aimAt(x, y, MASK_SPEED) * MASK_SPEED;
  for (const off of MASK_FAN) throwFireball(x, y, aim + off, MASK_SPEED, 'mask');
  playSound(1300, 0.3, 'square', 400);
}

/** Hit: it counts only if it wears a form */
function mimethHit(damage: number) {
  if (!boss.form) return;
  boss.formHits += damage;
  if (boss.formHits >= FORM_HITS) cutStrings();
}

/** The form just lowered is still wrapped in the strings: no hit wounds it */
const veiled = () => Boolean(boss.form) && !absent() && !isDying() && boss.formTime < VEIL_TIME;

/** The arrow bounces: it does not wound, but the combo is not lost */
function glance(shot: Shot) {
  if (!veiled() || !hit(shot, boss)) return false;
  return bounceArrow(shot);
}

// ----- The copied moves -----

function copyMove() {
  const table: Weights<BossMove> = { ...COPIED_MOVES[boss.form as MimethForm] };
  const [plain] = Object.keys(table);
  if (boss.last !== plain) delete table[boss.last as BossMove];
  if (boss.webs.length || boss.webQueue.length) delete table.web;
  if (boss.row) delete table.souls;
  return weighted(table);
}

const FORM_ACTS: Record<MimethForm, PoseTable> = {
  grizzak: {
    stalk(dt: number) {
      const step = boss.v * SLIDE_SPEED * dt;
      boss.walked += step;
      slide(step * direction);
      if (dodge() || boss.clock < stalkTime()) return;
      perform(copyMove() as GrizzakMove); // the thief king's moves
    },
    dodge(dt: number) {
      slide(DODGE_SPEED * boss.dodgeDir * dt);
      if (boss.clock >= DODGE_TIME) act('stalk');
    },
    shroud() {
      if (boss.clock < SHROUD_TIME) return;
      act('burst');
      startVolley(CLOAK_VOLLEY);
    },
    burst: () => finishVolley(),
    windup() {
      if (boss.clock < WINDUP_TIME) return;
      act('throw');
      grizzakStrike();
    },
    throw: () => finishVolley(),
    recover() {
      if (boss.clock >= RECOVER_TIME) act('stalk');
    },
  },
  vessara: WEAVER_ACTS,
  kaelen: ARCHER_ACTS,
  dravok: KNIGHT_ACTS,
  morvane: NECRO_ACTS,
  gorm: { ...GORM_ACTS, walk: (dt: number, was?: number) => (GORM_ACTS.walk as PoseStep)(was as number) },
  // jumps like Vessara, shoots Kaelen's aimed or triple
  spiderRanger: {
    rest() {
      if (boss.clock >= restTime()) bend(roll() < 0.5 ? 'aimed' : 'triple');
    },
    draw: ARCHER_ACTS.draw,
    loose: ARCHER_ACTS.loose,
    walk: () => leap(), // done shooting, instead of walking
    jump: WEAVER_ACTS.jump,
  },
  // marches with Dravok's shields, spits Vessara's venom and then opens the spear fan
  spiderKnight: {
    walk(dt: number) {
      const gap = heroX + 16 - bossCenter();
      if (Math.abs(gap) > 2) march(Math.sign(gap), CRAWL_SPEED * dt);
      if (boss.clock < marchTime()) return;
      act('windup');
      playSound(260, 0.3, 'triangle', 620);
    },
    windup() {
      if (boss.clock < AIM_TIME) return;
      act('strike');
      spitVenom();
      boss.spitsLeft = 1;
    },
    strike() {
      if (boss.spitsLeft && boss.clock >= SECOND_SPIT) {
        boss.spitsLeft = 0;
        throwFan();
      }
      if (boss.clock >= SECOND_SPIT + FOLLOW_TIME) act('walk');
    },
  },
  // vanishes like Morvane, throws Gorm's boulders, one per hand; every other time it then calls the wall of souls
  lichGolem: {
    hover() {
      // while the wall is up it waits, like Morvane
      if (boss.clock < hoverTime() || rowHigh()) return;
      act('lift');
      playSound(90, LIFT_TIME, 'square', 200);
    },
    lift() {
      if (boss.clock < LIFT_TIME) return;
      act('toss');
      tossBoulder(stoneHand(-1));
    },
    toss(dt: number, was = 0) {
      if (was < SECOND_BOULDER && boss.clock >= SECOND_BOULDER) tossBoulder(stoneHand(1));
      if (boss.clock < SECOND_BOULDER + TOSS_TIME) return;
      if (!boss.row && roll() < 0.5) callRow();
      leaveFor();
    },
    fade: NECRO_ACTS.fade,
    gone: NECRO_ACTS.gone,
  },
};

/** Morvane's stone hands, still at his sides or raised with the boulder; side: -1 or 1 */
function stoneHand(side: number) {
  const { act: pose, clock } = boss;
  const thrown = side < 0 ? 0 : SECOND_BOULDER;
  const up =
    pose === 'lift'
      ? Math.min(1, clock / 0.35)
      : pose === 'toss'
        ? 1 - clamp((clock - thrown) / TOSS_TIME, 0, 1)
        : 0;
  return { x: bossCenter() + side * STONE_REACH, y: boss.y + 34 - up * 26 };
}

function finishVolley() {
  fireVolley();
  if (!boss.volley.length && boss.clock > THROW_TIME) act('recover');
}

// ----- Finale -----

function startUnravel() {
  dropMoves();
  Object.assign(boss, { hp: 0, form: '', webs: [], slashes: [], row: null, boulders: [] });
  takeShape('doll');
  act('dying');
  fireballs = [];
  shots = [];
  bomb = null;
  drops = [];
  flash = 0.35;
  playSound(300, UNRAVEL.frenzy, 'sawtooth', 1400);
}

function unravel(was: number) {
  const passed = (at: number) => was < at && boss.clock >= at;
  if (passed(UNRAVEL.snap)) {
    flash = 0.15;
    playSound(1500, 0.4, 'square', 120);
  }
  if (passed(UNRAVEL.heap)) {
    flash = 0.3;
    for (const dx of [-24, 0, 24]) boom(bossCenter() + dx, LEDGE_FEET - 12, '#e9e4ee');
    playSound(220, 0.5, 'square', 45);
  }
  if (boss.clock < UNRAVEL.end) return;
  killBoss(true);
}

// ----- The sheet -----

const mimethBoss: BossSheet = {
  w: 30,
  hp: 50,
  y: 62,
  song: 'clown',
  enter: enterMimeth,
  move: moveMimeth,
  entrance: ['strings', 'parade', 'lowered', 'bow', 'reveal'],
  veiled,
  pardons: ['exit', 'shade'],
  absent: ['swap', 'retire', 'gone', 'exit', 'shade'], // above the screen while the strings change the form, or vanished like Morvane
  choose: copyMove,
  dodgeChance: () => COPIED_DODGE,
  haunts: () => COPIED_HAUNTS.map((x): Haunt => [x, boss.base]).filter(([x]) => x !== boss.haunt[0]),
  arrowStops: [hitSilk, hitIron, hitBones, glance, hitStone],
  bombStops: [shieldAt, boneAt, armAt],
  blast(near, x, y) {
    blastBarrier(x, y);
    blastBones(near);
  },
  blastHit(near, box) {
    // wasted on the form just lowered: the charge is not spent
    if (veiled() && near(boss)) charge = BOMB_HITS;
    if (isStone()) return blastGorm(box, near);
    boss.boulders.forEach(shatter);
    blastBody(near);
  },
  onHit: mimethHit,
  unshielded: cutStrings,
  defeat: startUnravel,
};
