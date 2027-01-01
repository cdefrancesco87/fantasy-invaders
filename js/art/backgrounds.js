"use strict";
// The journey: one backdrop per wave, three per boss. Two scenes on the way, then the lair.
//
// In the distance you only see the place that comes right after. The last three await the eight bosses.
/**
 * paint draws the scene in steps (a generator), live adds what moves, front draws again what stands before the boss, glow is the colour of fireflies and embers.
 * step takes one step and says whether the scene is finished; image completes it if needed and returns it; release throws it away.
 */
function makeScene({ paint, live = () => { }, front = () => { }, glow }) {
    const { WIDE, OFF } = SceneKit;
    let canvas = null;
    let steps = null;
    let ready = false;
    function step() {
        if (ready)
            return true;
        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.width = WIDE;
            canvas.height = H;
            penOf(canvas).translate(OFF, 0);
            steps = paint();
        }
        const main = g;
        g = penOf(canvas);
        // the two are made together, here above
        ready = Boolean(steps.next().done);
        g = main;
        return ready;
    }
    function image() {
        while (!step())
            ;
        return canvas; // the steps have made it
    }
    /** Frees the canvas, 2 MB; if the scene is needed again it is redrawn */
    function release() {
        cool(step);
        if (canvas)
            canvas.width = 0;
        canvas = null;
        steps = null;
        ready = false;
    }
    const held = () => canvas !== null;
    return { step, image, release, held, live, front, glow };
}
const SCENES = [
    ROAD_TO_GRIZZAK,
    ROAD_TO_VESSARA,
    ROAD_TO_KAELEN,
    ROAD_TO_KNIGHT,
    ROAD_TO_MORVANE,
    ROAD_TO_GORM,
    ROAD_TO_MIMETH,
    ROAD_TO_NYXAROTH,
]
    .flat()
    .map(makeScene);
/** Draws a scene in idle moments, one step at a time */
function warmScene(scene) {
    if (scene)
        warm([scene.step]);
}
/** Keeps only the backdrops that are needed: the wave's one (0: title screen), the next one and the first, which is always returned to */
function keepScenes(wave) {
    SCENES.forEach((scene, i) => {
        const needed = i === 0 || (wave > 0 && (i === wave - 1 || i === wave));
        if (!needed)
            scene.release();
    });
}
