// The drawings of the horde monsters, by name (see waveRows): each zone's file in art/ adds its own

const LEATHER = ['#1d100d', '#38201a', '#553024', '#754532', '#9a6244'];
const GORE = ['#2a0508', '#4e0b10', '#7c141a', '#b0242a', '#e0484a'];
const HIDE = ['#150c22', '#2a1a40', '#45306a', '#624894', '#8a6cc0'];
const IRON = ['#181a22', '#323846', '#545e72', '#8490a6', '#c0cade'];

/** Two frames on 30x28 */
const FOE_ART: Record<string, Sprite[]> = {};
/** The two frames of a monster; look paints frame f (0 or 1) */
const twoFrames = (look: (p: Pen, f: number) => void, options?: SculptOptions) =>
  [0, 1].map((f) => sculpt(30, 28, (p) => look(p, f), options));

/** A gargoyle's wing, raised or lowered */
function gargoyleWing(p: Pen, up: number, skin: Ramp, bone: Ramp, claw: string) {
  const t = up ? -7 : 5;
  p.poly(
    `12 12L7 ${6 + t / 2}L1 ${7 + t}L1 ${15 + t * 0.6}L4 ${14 + t * 0.5}L5 ${19 + t * 0.4}L8 ${17 + t * 0.2}L10 21L13 18`,
    skin,
    -0.2,
  );
  p.line(12, 12, 7, 6 + t / 2, bone[3], 2);
  p.line(7, 6 + t / 2, 1, 7 + t, bone[3]);
  p.line(7, 6 + t / 2, 4, 14 + t * 0.5, bone[2]);
  p.line(7, 6 + t / 2, 8, 17 + t * 0.2, bone[2]);
  p.dot(7, 5 + t / 2, claw);
}

/** Which drawing to use for the minions summoned by bosses */
const IMP_LOOKS = { spider: 'weaver', goblin: 'cutthroat' } as const;
