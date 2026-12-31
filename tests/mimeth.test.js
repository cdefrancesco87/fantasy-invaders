const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

/** Mimeth at wave 21, already after the announcement unless intro; form: the form it wears at once; veiled: just put on, still protected; masqued: the masquerade is already over */
function mimeth({ intro = false, hp = 50, form = '', veiled = false, masqued = true } = {}) {
  const game = loadGame();
  const { run } = game;
  game.goto(21);
  run('walls = []');
  const until = (act, seconds = 40) => {
    for (let i = 0; i < seconds * 60; i++) {
      if (run('boss.act') === act) return;
      run(
        'hurtTimer = 1; moveBoss(1 / 60); moveFireballs(1 / 60); fireballs = fireballs.filter((b) => b.y < H)',
      );
    }
    assert.fail(`never in pose ${act}`);
  };
  const wait = (seconds) =>
    run(`hurtTimer = 99; for (let i = 0; i < ${Math.round(seconds * 60)}; i++) moveBoss(1 / 60)`);
  if (!intro) until('reveal');
  run(`boss.hp = ${hp}; boss.masqued = ${masqued}`);
  if (form) run(`swapTo('${form}'); wear(); fireballs = []`);
  if (form && !veiled) run('boss.formTime = VEIL_TIME');
  run('hurtTimer = 0');
  return { ...game, until, wait };
}

test('it enters: strings, silhouettes, bow, then "???"; meanwhile nobody attacks', () => {
  const { run, until } = mimeth({ intro: true });
  assert.equal(run('boss.hp'), 50);
  for (const act of ['strings', 'parade', 'lowered', 'bow']) {
    until(act);
    run('keys.f = 1; shoot(); damageBoss(5)');
    assert.equal(run('bossSilent()'), true, act);
    assert.equal(run('shots.length'), 0);
    assert.equal(run('boss.hp'), 50);
  }
  until('reveal');
  assert.equal(run('bossSilent()'), false);
  assert.ok(run('bannerTimer') > 0);
  until('swap');
});

test('the new form comes down in 0.8 s, and meanwhile it cannot be hit', () => {
  const { run, until, wait } = mimeth();
  until('swap');
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 50);
  wait(0.75);
  assert.equal(run('boss.act'), 'swap');
  wait(0.1);
  assert.notEqual(run('boss.act'), 'swap');
});

test('the form just lowered cannot be hit for 1 s: the arrow bounces and the combo stays', () => {
  const { run, wait } = mimeth({ form: 'kaelen', veiled: true });
  const shoot = () =>
    run(
      'combo = 7; shots = [{ x: bossCenter() - 3, y: boss.y + 10, w: 6, h: 14, vx: 0, pow: 1, flight: { left: 1, hit: 0 } }]; hitWithShots(); countMisses()',
    );
  shoot();
  assert.equal(run('boss.hp'), 50);
  assert.equal(run('boss.formHits'), 0);
  assert.ok(run('shots[0].dead'));
  assert.equal(run('combo'), 7);
  wait(0.9);
  shoot();
  assert.equal(run('boss.hp'), 50);
  wait(0.15);
  shoot();
  assert.equal(run('boss.hp'), 49);
});

test('if our explosive bursts on the form still protected, the charge comes back full', () => {
  const { run } = mimeth({ form: 'kaelen', veiled: true });
  run('charge = 0; bomb = { x: bossCenter() - 8, y: boss.y + 10, w: 16, h: 16 }; explode()');
  assert.equal(run('boss.hp'), 50);
  assert.equal(run('charge'), run('BOMB_HITS'));
});

test('each threshold has its forms: the new ones first, never the same twice in a row', () => {
  for (const [hp, wanted] of [
    [50, ['grizzak', 'vessara']],
    [37, ['dravok', 'grizzak', 'kaelen', 'vessara']],
    [25, ['dravok', 'gorm', 'grizzak', 'kaelen', 'morvane', 'vessara']],
    [20, ['lichGolem', 'spiderKnight', 'spiderRanger']],
  ]) {
    const { run } = mimeth({ hp });
    const seen = [];
    for (let i = 0; i < 40; i++) {
      run('swapTo(pickForm()); wear()');
      seen.push(run('boss.form'));
    }
    assert.deepEqual(
      [...new Set(seen.slice(0, wanted.length))].sort(),
      wanted,
      `at ${hp}: the new ones first`,
    );
    for (let i = 1; i < seen.length; i++) assert.notEqual(seen[i], seen[i - 1]);
  }
});

test('below 75% the forms already seen wait for the new ones', () => {
  const { run } = mimeth({ hp: 37 });
  run("boss.worn = { grizzak: true, vessara: true }; boss.lastForm = 'vessara'");
  const seen = [0, 1].map(() => run('swapTo(pickForm()); wear(); boss.form'));
  assert.deepEqual(seen.sort(), ['dravok', 'kaelen']);
});

test('nine hits cut the strings: on the ground 1.2 s, exposed, then another form', () => {
  const { run, wait } = mimeth({ form: 'kaelen' });
  run('for (let i = 0; i < 8; i++) damageBoss(1)');
  assert.equal(run('boss.form'), 'kaelen');
  run('damageBoss(1)');
  assert.equal(run('boss.act'), 'stunned');
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 40);
  wait(1.15);
  assert.equal(run('boss.act'), 'stunned');
  wait(0.1);
  assert.equal(run('boss.act'), 'swap');
});

test('after 10 s it changes by itself and throws five shards', () => {
  const { run, until } = mimeth({ form: 'vessara', veiled: true });
  let time = 0;
  while (run('boss.act') !== 'retire' && time < 20) {
    run('hurtTimer = 1; moveBoss(1 / 60)');
    time += 1 / 60;
  }
  assert.ok(time >= 10 && time < 12, `${time}`);
  until('fling');
  run('fireballs = []');
  until('swap');
  const shards = "fireballs.filter((b) => b.look === 'mask')";
  assert.equal(run(`${shards}.length`), 5);
  assert.ok(run(`${shards}.every((b) => b.force === 1)`));
});

test('the mixed forms change every 6 s, without shards', () => {
  const { run } = mimeth({ hp: 12, form: 'spiderRanger', veiled: true });
  let time = 0;
  while (run('boss.act') !== 'swap' && time < 20) {
    run('hurtTimer = 1; moveBoss(1 / 60)');
    time += 1 / 60;
    assert.notEqual(run('boss.act'), 'retire');
  }
  assert.ok(time >= 6 && time < 8.5, `${time}`);
  assert.notEqual(run('boss.form'), 'spiderRanger');
});

test('each form uses only its two copied moves', () => {
  const looks = {
    grizzak: ['knife'],
    vessara: ['blob', 'venom'],
    kaelen: ['arrow'],
    dravok: ['lance'],
    spiderRanger: ['arrow'],
    spiderKnight: ['blob', 'lance', 'venom'],
    morvane: ['soul'],
    gorm: [],
    lichGolem: [],
  };
  for (const [form, wanted] of Object.entries(looks)) {
    const { run } = mimeth({ hp: form.startsWith('spider') || form === 'lichGolem' ? 12 : 50, form });
    const seen = new Set();
    let slashes = 0;
    let webs = 0;
    let special = 0;
    let boulders = 0;
    let souls = 0;
    let pounds = 0;
    for (let i = 0; i < 60 * 60; i++) {
      run('hurtTimer = 1; boss.formTime = 0; moveBoss(1 / 60); moveFireballs(1 / 60)');
      for (const look of run('fireballs.map((b) => b.look)')) seen.add(look);
      run('fireballs = fireballs.filter((b) => b.y < H)');
      slashes += run('boss.slashes.length');
      webs += run('boss.webs.length');
      boulders += run('boss.boulders.length');
      souls += run('boss.row ? 1 : 0');
      pounds += run("boss.act === 'planted' ? 1 : 0");
      special += run("boss.act === 'burst' || boss.move === 'triple' ? 1 : 0");
      assert.equal(run('boss.form'), form);
      assert.ok(run('boss.x >= 4 && boss.x <= W - boss.w - 4'), `${form} leaves the field`);
    }
    assert.deepEqual([...seen].sort(), wanted, form);
    assert.equal(slashes > 0, form === 'dravok', `slash: ${form}`);
    assert.equal(webs > 0, form === 'vessara', `webs: ${form}`);
    assert.equal(special > 0, ['grizzak', 'kaelen', 'spiderRanger'].includes(form), `special move: ${form}`);
    assert.equal(boulders > 0, form === 'gorm' || form === 'lichGolem', `boulder: ${form}`);
    assert.equal(pounds > 0, form === 'gorm', `stomp: ${form}`);
    assert.equal(souls > 0, form === 'morvane' || form === 'lichGolem', `wall: ${form}`);
    assert.equal(run('boss.eggs.length + boss.archers.length + boss.guards.length + boss.rain.length'), 0);
  }
});

test('the three copied shields hold one arrow: all broken, the form breaks', () => {
  const { run, wait } = mimeth({ form: 'dravok' });
  wait(0.5);
  assert.equal(run('boss.shields.length'), 3);
  const strike =
    '(() => { const { x, y } = shieldSpot(boss.shields[0]); shots = [{ x: x - 3, y: y - 7, w: 6, h: 14, pow: 1 }]; hitWithShots(); })()';
  run(strike);
  run(strike);
  assert.equal(run('boss.form'), 'dravok');
  run(strike);
  assert.equal(run('boss.act'), 'stunned');
  assert.equal(run('boss.hp'), 50);
});

test('the copied web slows the ranger down and is destroyed in flight', () => {
  const { run } = mimeth({ form: 'vessara' });
  run('boss.webs = [{ x: heroX + 16, y: WEB_FLOOR, vx: 0, t: 0, stuck: true }]');
  assert.equal(run('heroPace()'), 0.5);
  run(
    'boss.webs = [{ x: 100, y: 200, vx: 0, t: 0, stuck: false }]; shots = [{ x: 97, y: 195, w: 6, h: 14, pow: 1 }]; hitWithShots()',
  );
  assert.equal(run('boss.webs.length'), 0);
});

test('the venom already in flight splits even if the form has changed', () => {
  const { run, wait } = mimeth({ form: 'vessara' });
  run("cutStrings(); throwFireball(100, 250, 0, 95, 'blob')");
  wait(0.05);
  assert.equal(run("fireballs.filter((b) => b.look === 'venom').length"), 3);
});

test('our explosive takes 4 hits off and does not skip the break', () => {
  const { run } = mimeth({ form: 'kaelen' });
  run('damageBoss(5); bomb = { x: bossCenter() - 8, y: boss.y + 10, w: 16, h: 16 }; explode()');
  assert.equal(run('boss.hp'), 41);
  assert.equal(run('boss.act'), 'stunned');
});

test('beaten, it falls apart by itself: nobody wounds, then the victory comes and you go on to the dragon', () => {
  const { run, wait } = mimeth({ hp: 1, form: 'spiderKnight' });
  run('lives = 2; damageBoss(1)');
  assert.equal(run('boss.act'), 'dying');
  assert.equal(run('fireballs.length'), 0);
  assert.equal(run('entering()'), true);
  wait(5.9);
  assert.equal(run('boss.act'), 'dying');
  wait(0.05);
  run('moveBoss(0.1)');
  assert.equal(run('boss'), null);
  assert.equal(run('fallen.tier'), 6);
  assert.equal(run('fallen.last.act'), 'dying', 'the pieces stay on the ground during the summary');
  assert.equal(run('lives'), 3);
  run('nextWave(); nextWave(); nextWave()');
  assert.equal(run('boss.tier'), run('NYXAROTH'));
});

test('it copies Morvane: skulls as shield, it vanishes staying up high, the wall stays even without it', () => {
  const { run, wait, until } = mimeth({ form: 'morvane' });
  assert.equal(run('boss.skulls.length'), 4);
  run(
    'boss.skulls[0].x = 100; boss.skulls[0].y = 160; shots = [{ x: 97, y: 153, w: 6, h: 14, pow: 1 }]; hitWithShots()',
  );
  assert.equal(run('boss.skulls.length'), 3);
  assert.equal(run('boss.formHits'), 0);
  until('gone');
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 50);
  until('hover');
  assert.equal(run('boss.y + boss.h'), run('LEDGE_FEET'));
  run('callRow(); cutStrings()');
  wait(0.5);
  assert.equal(run('boss.skulls.length'), 0);
  assert.ok(run('boss.row.y > SOUL_TOP'));
});

test('with the wall still up the form does not change when time is up', () => {
  const { run, wait } = mimeth({ form: 'morvane' });
  run('callRow(); boss.formTime = 11');
  wait(0.5);
  assert.equal(run('boss.form'), 'morvane');
});

test('it copies Gorm: the arms can be hit and count for the strings, the boulders crumble', () => {
  const { run } = mimeth({ form: 'gorm' });
  const strike =
    '{ const { x, y } = fistSpot(boss.arms.rock); shots = [{ x: x - 3, y: y - 7, w: 6, h: 14, pow: 1 }]; hitWithShots(); }';
  run(
    'boss.boulders = [{ x: 60, y: 250, vx: 0, hp: 1, t: 0 }]; shots = [{ x: 57, y: 245, w: 6, h: 14, pow: 1 }]; hitWithShots()',
  );
  assert.equal(run('boss.boulders.length'), 0);
  assert.equal(run('boss.hp'), 50);
  for (let i = 0; i < 9; i++) run(strike);
  assert.equal(run('boss.hp'), 41);
  assert.equal(run('boss.act'), 'stunned');
});

test('the copied stomp crushes the barricade', () => {
  const { run, until } = mimeth({ form: 'gorm' });
  run("walls = [newWall(heroX)]; startGormMove('pound')");
  until('planted');
  assert.equal(run('walls[0].hp === 0'), true);
});

test("Morvane with Gorm's hands: two boulders at a time, then it vanishes", () => {
  const { run, until } = mimeth({ hp: 12, form: 'lichGolem' });
  until('fade');
  assert.equal(run('boss.boulders.length'), 2);
  assert.ok(run('boss.boulders[0].x < boss.boulders[1].x'));
});

test("Morvane with Gorm's hands: with the wall of souls still up it does not attack", () => {
  const { run, wait } = mimeth({ hp: 12, form: 'lichGolem' });
  run('callRow()');
  wait(2);
  assert.equal(run('boss.act'), 'hover');
  assert.equal(run('boss.boulders.length'), 0);
});

test('strings cut, the music sags for the whole stun', () => {
  const { run, ctx } = mimeth({ form: 'kaelen' });
  const sags = [];
  ctx.sagMusic = (seconds) => sags.push(seconds);
  run('cutStrings()');
  assert.deepEqual(sags, [run('LIMP_TIME')]);
});

test('at 40%, once, the silhouettes of the six bosses strike in turn and the ranger can only dodge; then it falls, exposed', () => {
  const { run, until, wait } = mimeth({ hp: 20, form: 'kaelen', masqued: false });
  run('combo = 8');
  until('masque');
  run('keys.f = 1; reloadTimer = -1; charge = BOMB_HITS; shoot(); fireBomb(); damageBoss(4)');
  assert.equal(run('shots.length'), 0);
  assert.equal(run('bomb'), null);
  assert.equal(run('boss.hp'), 20);
  run('fireballs = []; boss.boulders = []; var spots = [], looks = new Set(), rocks = 0; hurtTimer = 99');
  run(
    'const pick1 = pickSpot; pickSpot = () => { pick1(); spots.push(boss.spot); }; const toss = tossBoulder; tossBoulder = (o) => { rocks++; toss(o); }',
  );
  run("while (boss.act === 'masque') { moveBoss(1 / 60); for (const b of fireballs) looks.add(b.look); }");
  assert.deepEqual(JSON.parse(run('JSON.stringify([...looks].sort())')), [
    'arrow',
    'blob',
    'knife',
    'lance',
    'soul',
  ]);
  assert.equal(run('rocks'), 2);
  const spots = JSON.parse(run('JSON.stringify(spots)'));
  assert.ok(spots.length >= 5);
  spots.slice(1).forEach((x, i) => assert.notEqual(x, spots[i]));
  assert.equal(run('boss.act'), 'stunned');
  wait(2.4);
  assert.equal(run('boss.act'), 'stunned');
  run('damageBoss(1)');
  assert.equal(run('boss.hp'), 19);
  until('swap');
  assert.ok(run('isMixed()'), 'then the mixed forms, without another masquerade');
});

test('the masquerade waits for the wall of souls to be over', () => {
  const { run } = mimeth({ hp: 20, masqued: false });
  run('boss.row = { y: 200, souls: [] }; nextForm()');
  assert.equal(run('boss.act'), 'swap');
});
