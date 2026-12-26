const { test } = require('node:test');
const assert = require('node:assert');
const { loadGame } = require('./harness');

const NAMES = ['Grizzak', 'Vessara', 'Kaelen', 'Dravok', null, 'Gorm'];

/** The boss of that place, already on the field and one hit from the end */
function lastHit(tier, setup = '') {
  const game = loadGame();
  game.goto((tier + 1) * 3);
  game.run('walls = []; roll = () => 0');
  for (let i = 0; i < 1200 && game.run('entering()'); i++) game.run('hurtTimer = 1; update(1 / 60)');
  assert.equal(game.run('entering()'), false);
  game.run(`hurtTimer = 0; lives = 3; score = 0; fireballs = []; boss.hp = 1; ${setup}`);
  const play = (seconds) => game.run(`for (let i = 0; i < ${Math.round(seconds * 60)}; i++) update(1 / 60)`);
  return { ...game, play };
}

NAMES.forEach((name, tier) => {
  if (!name) return;
  test(`${name}: no blast, the finale goes on by itself and the victory comes at the end`, () => {
    const { run, play } = lastHit(tier);
    run('throwFireball(heroX + 13, 300, 0, 170); drops = [{}]; damageBoss(1)');
    assert.equal(run('boss.act'), 'dying');
    assert.equal(run('[fireballs.length, shots.length, drops.length, imps.length].join()'), '0,0,0,0');
    assert.equal(run('bossSilent()'), true, 'the music is silent');
    assert.equal(run('score'), 0, 'the points at the end');
    run('keys.f = 1; reloadTimer = 0; charge = BOMB_HITS; shoot(); fireBomb(); damageBoss(1)');
    assert.equal(run('shots.length'), 0);
    assert.equal(run('bomb'), null);
    const end = run(`FINALES[${tier}].end`);
    assert.ok(end >= 3 && end <= 5, `dura ${end}`);
    play(end - 0.1);
    assert.equal(run('boss?.act'), 'dying');
    assert.equal(run('[state, lives].join()'), 'play,3');
    run('keys.f = 0; particles = []; launchFirework = () => {}');
    play(0.2);
    assert.equal(run('boss'), null);
    assert.equal(run('[state, lives, fallen.tier].join()'), `clear,4,${tier}`);
    assert.equal(run('particles.length'), 0, 'no blast');
    assert.ok(run('score') >= 500);
    assert.equal(run('fallen.last.act'), 'dying', 'what is left can still be seen during the summary');
  });
});

test('what the boss had on the field disappears with it', () => {
  const grizzak = lastHit(0, 'callGuards(); boss.traps = [{ x: heroX + 16, t: 1.99 }]; boss.pending = [{}]');
  grizzak.run('damageBoss(1)');
  assert.equal(grizzak.run('[boss.guards.length, boss.traps.length, boss.pending.length].join()'), '0,0,0');
  const vessara = lastHit(
    1,
    'boss.eggs = [{ x: 100, y: 200, hp: 2, t: 2.9 }]; boss.webs = [{ x: 9, y: 9, t: 0 }]',
  );
  vessara.run('damageBoss(1)');
  assert.equal(vessara.run('[boss.eggs.length, boss.webs.length].join()'), '0,0');
  const kaelen = lastHit(2, 'throwBolt(); boss.rain = [{ x: heroX, t: 0.9 }]');
  kaelen.run('damageBoss(1)');
  assert.equal(kaelen.run('[boss.bolt, boss.rain.length].join()'), ',0');
  const dravok = lastHit(3, 'boss.slashes = [{ x: 9, y: 200, hp: 3 }]');
  dravok.run('damageBoss(1)');
  assert.equal(dravok.run('[boss.shields.length, boss.slashes.length].join()'), '0,0');
  const gorm = lastHit(5, 'tossBoulder(); boss.slide = { gap: 107.5 }');
  gorm.run('damageBoss(1)');
  assert.equal(gorm.run('[boss.boulders.length, boss.slide].join()'), '0,');
});

test('Gorm: if the last hit also breaks an arm, the finale starts anyway', () => {
  const { run } = lastHit(5, 'boss.arms.rock.hp = 1');
  run('hurtArm(boss.arms.rock, 1)');
  assert.equal(run('boss.act'), 'dying');
});

test('the placeholder dragon has no finale yet: it bursts', () => {
  const { run } = loadGame();
  run('newGame(); wave = 23; nextWave(); boss.hp = 1; damageBoss(1)');
  assert.equal(run('boss'), null);
  assert.equal(run('Boolean(fallen.last)'), false);
});
