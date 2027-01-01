"use strict";
// Who passes by during the hordes, pixel art on 30x28: the heart fairy and the golden beetle
const SKIN = ['#6a3428', '#b06a50', '#f0b48c', '#ffd8b4', '#fff0dc'];
const HAIR = ['#5a2410', '#a04a18', '#e0802a', '#ffb04a', '#ffe08a'];
const LEAF = ['#0e3a30', '#1a6450', '#2ea070', '#62d090', '#b8f4bc'];
const FAIRY_WING = ['#3a6a9a', '#6cb0d8', '#a8e4f4', '#d8f8ff', '#ffffff'];
const HEART_RED = ['#4e0b14', '#8e1524', '#d8283a', '#f4586a', '#ffb0b6'];
const GOLD = ['#4a2606', '#8c5410', '#d8941c', '#ffcf3c', '#fff2a0'];
const GLASS = ['#7a5a1c', '#c89a3c', '#f4dc8a', '#fff6cc', '#ffffff'];
/** Fairy: four dragonfly wings, copper hair, a dress of leaves and a heart in her hands */
function drawFairy(p, f) {
    const up = f ? 5 : 0;
    p.mirror(15, () => {
        p.poly(`13 14L7 ${3 + up}L2 ${1 + up * 1.4}L0 ${5 + up * 1.3}L3 ${11 + up}L12 16`, FAIRY_WING, 0);
        p.poly(`13 16L4 ${16 + up * 0.4}L2 ${20 + up * 0.2}L5 ${23 - up * 0.2}L13 18`, FAIRY_WING, -0.05);
        p.line(12, 14, 3, 4 + up * 1.3, FAIRY_WING[1]);
        p.line(12, 17, 5, 20, FAIRY_WING[1]);
        p.limb(14, 22, 1, 13.4, 26, 0.7, SKIN);
    });
    p.ball(15, 9, 6.6, 6.4, HAIR);
    p.poly('12 14L18 14L20 21L18 23L16 22L15 24L14 22L12 23L10 21', LEAF, 0);
    p.poly('10 7L20 7L19.5 12L17 14L13 14L10.5 12', SKIN, 0, false);
    p.poly('9 9L9 5L12 2L18 2L21 5L21 9L18.5 6L15 7.5L12 6', HAIR, 0.1);
    p.ball(15, 1.8, 2.2, 1.8, HAIR);
    p.mirror(15, () => {
        p.line(12.5, 9, 12.5, 11, '#23405e', 2);
        p.dot(11, 12, '#f08a7a');
        p.limb(11.5, 16, 0.9, 13, 19, 0.9, SKIN);
    });
    p.line(14, 12.5, 15.5, 12.5, '#c0504a');
    p.dot(12, 9, '#ffffff');
    p.dot(17, 9, '#ffffff');
    p.poly('15 23L10.5 18.5L10.5 16.5L12.5 15.5L15 17L17.5 15.5L19.5 16.5L19.5 18.5', HEART_RED, 0.1);
    p.dot(12, 17, HEART_RED[4]);
}
/** Golden beetle: open shells, glass wings beating, a ruby on its back */
function drawGoldScarab(p, f) {
    const beat = f ? 5 : -3;
    p.mirror(15, () => {
        p.poly(`13 12L1 ${8 + beat}L0 ${13 + beat}L4 ${17 + beat * 0.6}L13 17`, GLASS, 0);
        p.line(13, 13, 2, 11 + beat, GLASS[1]);
        p.line(11, 19, 7, 23, GOLD[1]);
        p.line(12, 22, 9, 26, GOLD[1]);
        p.poly('14 9L8 7L5 12L7 18L13 15', GOLD, 0.1);
        p.line(13, 4, 9, 1, GOLD[1]);
        p.dot(9, 1, GOLD[4]);
    });
    p.ball(15, 17, 5, 7.5, GOLD);
    p.line(11, 19, 19, 19, GOLD[1]);
    p.line(12, 22, 18, 22, GOLD[1]);
    p.ball(15, 7, 4.5, 3.6, GOLD);
    p.mirror(15, () => p.dot(12.5, 7, '#2a1020', 2));
    p.ball(15, 14, 2.2, 2.4, GORE);
    p.dot(14, 13, '#ffb0b6');
}
const PASSER_ART = {
    heart: [0, 1].map((frame) => sculpt(30, 28, (p) => drawFairy(p, frame))),
    gold: [0, 1].map((frame) => sculpt(30, 28, (p) => drawGoldScarab(p, frame))),
};
