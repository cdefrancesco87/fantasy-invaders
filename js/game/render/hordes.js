"use strict";
// What each zone's horde draws besides its monsters, in the same order as HORDES (js/game/roster.js):
//   under     beneath the rows
//   among(T)  above the rows, beneath the rim of whoever is about to attack
//   over      above everything of the horde
/** The widow's thread */
function drawDangle() {
    g.fillStyle = '#d4d2e0';
    for (const f of foes)
        if (f.drop)
            g.fillRect(f.x + 10, f.y - f.drop, 1, f.drop + 2);
}
/** They roll in quarter turns, so the pixels stay crisp */
function drawRollers(T) {
    for (const r of strays) {
        g.save();
        g.translate(Math.round(r.x + 10), Math.round(r.y + 10));
        g.rotate((Math.floor(T / 110) % 4) * (Math.PI / 2) * (r.vx < 0 ? -1 : 1));
        drawSprite(FOE_ART.boulder[0], -15, -15);
        g.restore();
    }
}
function drawBlobs() {
    for (const b of strays)
        drawSprite(FOE_ART.blob[walkFrame], b.x - 2, b.y - 3);
}
function drawCourt() {
    for (const d of strays)
        drawSprite(FOE_ART.wyrmling[walkFrame], d.x - 5, d.y - 5);
    if (breath)
        drawBreath();
}
/** The wyrmling's breath: first the strip on the ground, then the same fire as Nyxaroth's, which bends down onto the strip */
function drawBreath() {
    if (!breath)
        return;
    const { f, x, t } = breath;
    const middle = Math.round(x + BREATH_W / 2);
    if (t < BREATH_WARN) {
        // the jaws light up and, on the ground, the strip heats up (Claudio, 2026-12-27)
        const k = t / BREATH_WARN;
        if (foes.includes(f))
            glow(f.x + 11, f.y + 16, 8 + 12 * k, 'rgba(255,110,30,.85)');
        drawScorch(middle, HERO_Y + 26, t, k);
        drawAlarm(middle, t, BREATH_WARN);
        return;
    }
    const since = t - BREATH_WARN;
    const [mouthX, mouthY] = [f.x + 11, f.y + 17];
    const straight = WALL_Y - 30; // from here down it is over the strip
    drawBreathArt({
        top: mouthY,
        floor: breathFloor() > HERO_Y ? HERO_Y + 28 : breathFloor(),
        grow: since / 0.12,
        girth: clamp((BREATH_TIME - since) / 0.12, 0.15, 1),
        axis(y) {
            const k = clamp((y - mouthY) / Math.max(1, straight - mouthY), 0, 1);
            return mouthX + (middle - mouthX) * k * (2 - k);
        },
    });
}
/** The crossbowman's aim: the same line as Dravok's lancers (Claudio, 2026-12-26) */
function drawAim() {
    if (!aimer || !foes.includes(aimer.f))
        return;
    const { f, x, t } = aimer;
    drawAimLine(f.x + 11, f.y + 26, x, HERO_Y + 26, t, BOLT_AIM);
    drawAlarm(x, t, BOLT_AIM);
}
const HORDE_VIEWS = [
    {}, // Grizzak
    { under: drawDangle }, // Vessara
    { under: drawAim }, // Kaelen
    {}, // Dravok
    { over: drawBlobs }, // Morvane
    { among: drawRollers }, // Gorm
    { under: drawAim }, // Mimeth
    { over: drawCourt }, // Nyxaroth
];
const hordeView = () => HORDE_VIEWS[HORDES.indexOf(horde())] ?? {};
