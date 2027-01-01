"use strict";
// Fantasy Invaders: drawing of who passes by during the hordes and of the texts it leaves
function drawPassers(kind, T) {
    for (const o of passers) {
        if (o.kind !== kind)
            continue;
        const cx = o.x + 11;
        const cy = o.y + 11;
        glow(cx, cy, 24, kind === 'gold' ? 'rgba(255,210,63,.45)' : 'rgba(255,90,110,.4)');
        drawSprite(PASSER_ART[kind][Math.floor(T / (kind === 'gold' ? 70 : 140)) % 2], o.x - 4, o.y - 3 - (o.hurt > 0 ? 2 : 0));
    }
}
function drawNotes() {
    for (const n of notes) {
        if (n.text)
            text(n.text, n.y, 13, '#ffe98a', clamp(n.x, 24, W - 24));
        else
            drawSprite(HEART, n.x - 6, n.y - 6);
    }
}
