// The bosses' finales: after the last hit the scene goes on by itself, then the victory comes. Here what they share.
//
// Timings and sounds are in each boss's file, in the finale entry of its sheet:
//   times          the moments of the scene, in seconds from the last hit; end: when the victory comes
//   cues           [second, what happens]: sounds and shakes
//   scatter        what bursts at the last hit, as [x, y, colour]
//   clear          what the boss had on the field, emptied
// The drawing is in render/<boss>.js. Morvane and Mimeth have a defeat of their own, in their files.

const GROUND = 350; // where whoever falls stops: between the barricades and the ranger
const FALL_PULL = 1300;

const hasFinale = () => Boolean(bossCard().finale);

/** Everything stops: what it had on the field disappears, and nobody can wound anybody any more */
function startFinale() {
  const { finale } = bossCard();
  if (!finale) return; // whoever has none has a defeat of its own
  for (const guard of boss.guards) boom(guardBox(guard).x + 11, guardBox(guard).y + 11, '#ffd23f');
  for (const [x, y, color] of finale.scatter?.() ?? []) boom(x, y, color);
  for (const imp of imps) boom(imp.x + 11, imp.y + 11, '#ffd23f');
  passers = [];
  Object.assign(boss, {
    hp: 0,
    guards: [],
    ...finale.clear(),
    fallFrom: { x: bossCenter(), y: boss.y + boss.h }, // its axis and the height of the feet
  });
  act('dying');
  imps = [];
  fireballs = [];
  shots = [];
  bomb = null;
  drops = [];
  flash = 0.2;
  playSound(400, 0.6, 'sawtooth', 40);
}

function moveFinale(dt: number) {
  const was = boss.clock;
  const { finale } = bossCard();
  if (!finale) return;
  const { times, cues } = finale;
  boss.clock += dt;
  quake -= dt;
  for (const [at, play] of cues) if (passes(was, at)) play();
  if (boss.clock >= times.end) killBoss(true);
}
