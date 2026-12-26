// Fantasy Invaders: hits in a row and multiplier

// Every monster is worth the same: the multiplier makes the difference
const FOE_POINTS = 30;

// Combo: hits in a row -> multiplier
const COMBO = [
  [50, 6],
  [30, 5],
  [20, 4],
  [10, 3],
  [5, 2],
];

let combo = 0;

const mult = () => (COMBO.find((c) => combo >= c[0]) || [0, 1])[1];

function good(sh, pts) {
  sh.hit = 1;
  if (charge < BOMB_HITS && ++charge === BOMB_HITS) playSound(400, 0.6, 'triangle', 1600);
  const m = mult();
  combo++;
  if (mult() > m) playSound(800 + mult() * 150, 0.25, 'square', 2000);
  score += pts * mult();
}
