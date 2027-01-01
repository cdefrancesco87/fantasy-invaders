"use strict";
// The bosses' drawings, in the same order as roster.js.
//
// Each sheet sits at the bottom of its boss's file, in this folder:
//   glow                       the colour of its glow
//   figure(pose, cx, cy, hurt) the boss in that pose; cx, cy: centre of the hittable part
//   jobs()                     the drawings to prepare in advance, one per function
//   sounds                     its voices, to render in advance (names in CHIP_SOUNDS, js/core/audio.js)
//   sky(boss)                  changes the backdrop, even during the summary after its finale
//   floor()                    what lies on the ground, under everything else
//   fight()                    the boss, from its entrance on, with the health bar
//   air()                      what flies above the ranger
//   announce(), hud(blink)     only if the announcement or the texts at the top are not the usual ones
//   comboY                     height of the combo text, if the usual one is taken
//   finale(b, t, at)          its defeat, t seconds after the last hit, and what is left during the summary; at: its times
//   still(b)                   the backdrop stops moving
//   stone()                    the stones of its arms, for Gorm and whoever copies him
const BOSS_VIEWS = [
    grizzakView,
    vessaraView,
    kaelenView,
    dravokView,
    morvaneView,
    gormView,
    mimethView,
    nyxarothView,
];
/** Everything needed to draw a boss, one small job at a time */
function bossJobs(tier) {
    const { jobs, sounds = [] } = BOSS_VIEWS[tier];
    return [...jobs(), ...sounds.map(chipJob)];
}
