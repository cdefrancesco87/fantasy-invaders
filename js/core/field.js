// The playfield, in game units: x from 0 to W, y from 0 to H.
//
// It is 320x400, upright. On the handheld console (handheld/) that is too small to see on a 3.5" 4:3 screen, so there it is
// 360x270 (Claudio, 2026-12-27): everything looks one and a half times as big, the hordes are wider and shorter, and
// ranger and enemies are closer to each other. Every height and distance that has to follow goes through the functions below;
// on the web they give back what they receive.

const SMALL = Boolean(globalThis.SMALL_SCREEN);
const W = SMALL ? 360 : 320;
const H = SMALL ? 270 : 400;
const SCENE_H = 400; // the backdrops are always this tall
const LIFT = SMALL ? 24 : 0; // how much higher what stands near the top is
const RISE = SMALL ? 118 : 0; // how much higher the ground is, with all that is near it

const fromMiddle = (x) => x + (W - 320) / 2; // measured from the middle
const fromTop = (y) => y - LIFT; // bosses and their ledge
const fromGround = (y) => y - RISE; // ground, barricades, ranger
const half = (y) => Math.round(y - RISE * 0.55); // notices in the middle of the screen
const near = (d) => (SMALL ? Math.round(d * 0.6) : d); // distances between enemies and ranger

// With half the way to go, enemy shots are slower: there is still time to dodge
const PACE = SMALL ? 0.7 : 1;
