// The bosses in the order they arrive, one every three waves; the names are in i18n.js, the drawings in render/views.js.
//
// Each sheet sits at the bottom of its boss's file:
//   w, hp, y         hittable width, hits, starting height
//   song             its piece (js/music/songs.js)
//   enter, move(dt)  the entrance and one frame of life
//   entrance         the poses of the entrance: nobody can attack. The last one is 'reveal', with announcement and music
//   absent, immune   the poses in which it is not on the field, and those in which hits do nothing to it
//   veiled           function: for now hits do nothing to it, whatever pose it is in
//   hidden           the poses in which its guards vanish with it
//   stony            function: it has stone arms
//   pardons          the poses in which a missed arrow does not cost the combo: there is nothing to aim at
//   arrowStops       what stops the arrows before it: functions that receive the arrow and say whether they stopped it
//   force(shot)            how many times an arrow counts on it (by default once)
//   bombStops        what the explosive arrow bursts on: functions that from the rectangle give the thing touched
//   blast(near, x, y)   what the blast sweeps away; blastHit(near, box) what it takes off it (by default the usual 4 hits)
//   beforeHit, onHit(hits)  before and after a hit received; onHit only if it is still alive
//   finale           its defeat scene: times, cues, shatter, scatter, clear, blow, veil (see finales.js)
// female: in Italian, its defeat is announced in the feminine.
// Only for the moves Mimeth copies: choose, dodgeChance, haunts, unshielded.

const BOSSES: readonly BossSheet[] = [
  grizzakBoss,
  vessaraBoss,
  kaelenBoss,
  dravokBoss,
  morvaneBoss,
  gormBoss,
  mimethBoss,
  nyxarothBoss,
];

// The hordes, in the same order: each boss's zone is the two waves before him. The sheets are in js/game/hordes/,
// what they draw besides the monsters in render/hordes.js:
//   rows, opening    who stands in each row, from the top; in the first of the two waves (by default without the top row)
//   moves            functions called at every frame as long as the horde stands
//   moveStrays(dt)   whoever has left the rows (strays, in enemies.js); called even when the horde is gone
//   busy             a move is under way or about to start: the others do not shoot
//   reset, drop      at the start of every wave; when the ranger is hit, to stop what was being prepared
//   warnings         who is about to attack (see warning, in enemies.js): they get the rim
//   shielded(f), shakes(f)  its shield stops the arrows; it trembles
//   onFall(f), hitStray(shot, index)  after a monster falls; an arrow on a stray, if one is not enough

const HORDES: readonly HordeSheet[] = [
  grizzakHorde,
  vessaraHorde,
  kaelenHorde,
  dravokHorde,
  morvaneHorde,
  gormHorde,
  mimethHorde,
  nyxarothHorde,
];
