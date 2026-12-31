// The bosses in the order they arrive, one every three waves; the names are in i18n.js, the drawings in render/views.js.
//
// Each sheet sits at the bottom of its boss's file:
//   w, hp, y         hittable width, hits, starting height
//   song             its piece (js/music/songs.js)
//   enter, move(dt)  the entrance and one frame of life
//   entrance         the poses of the entrance: nobody can attack. The last one is 'reveal', with announcement and music
//   absent, immune   the poses in which it is not on the field, and those in which hits do nothing to it
//   veiled           function: for now hits do nothing to it, whatever pose it is in
//   pardons          the poses in which a missed arrow does not cost the combo: there is nothing to aim at
//   arrowStops       what stops the arrows before it: functions that receive the arrow and say whether they stopped it
//   force(shot)            how many times an arrow counts on it (by default once)
//   bombStops        what the explosive arrow bursts on: functions that from the rectangle give the thing touched
//   blast(near, x, y)   what the blast sweeps away; blastHit(near, box) what it takes off it (by default the usual 4 hits)
//   beforeHit, onHit(hits)  before and after a hit received; onHit only if it is still alive
//   defeat           what happens at the last hit (by default its finale, in finales.js)
// Only for the moves Mimeth copies: choose, dodgeChance, haunts, unshielded.

const BOSSES = [
  grizzakBoss,
  vessaraBoss,
  kaelenBoss,
  dravokBoss,
  morvaneBoss,
  gormBoss,
  mimethBoss,
  nyxarothBoss,
];
