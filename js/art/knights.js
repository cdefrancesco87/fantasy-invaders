"use strict";
// Dravok's zone: squire, greatsword, maceman, halberdier and standard-bearer, pixel art on 30x28
// (approved by Claudio on 2026-12-26)
(() => {
    const DARK = '#07060c', SLIT = '#ff3326';
    const STEEL = ['#2c3040', '#4c5266', '#7c8498', '#b4bccc', '#eef4ff'];
    const BLACK = ['#12121e', '#23263a', '#3c4260', '#66709a', '#9aa4cc'];
    const RED = ['#3d0a16', '#6f1322', '#a32030', '#cc3a44', '#e8605a'];
    const GOLD = ['#6b3f12', '#b87c22', '#f0c64a'];
    const BONE = ['#5b5148', '#a3957f', '#e4d9bd'];
    const WOOD = '#8f5524';
    const legs = (p, f, m) => {
        for (const side of [-1, 1]) {
            const up = side < 0 === !f ? 1 : 0;
            p.limb(15 + side * 2.6, 20, 2.1, 15 + side * 3.6, 24 - up, 1.7, m);
            p.poly(`${15 + side * 1.6} ${24 - up}L${15 + side * 5.4} ${24 - up}L${15 + side * 7} ${27 - up}L${15 + side * 1.6} ${27 - up}`, m, -0.1);
            p.dot(15 + side * 3.4, 22 - up, GOLD[2]);
        }
    };
    /** Torso with a red surcoat edged with gold and round pauldrons */
    function body(p, f, m, { tabard = true, pauldron = 3.4 } = {}) {
        p.poly('9 13L21 13L20 21L10 21', m, 0);
        if (tabard) {
            p.poly('12 14L18 14L18 22L15 24L12 22', RED.slice(0, 3), 0, false);
            p.line(12, 14, 12, 21, GOLD[1]);
            p.line(18, 14, 18, 21, GOLD[1]);
            p.dot(15, 17, GOLD[2], 2);
        }
        p.line(10, 20, 20, 20, GOLD[1]);
        p.mirror(15, () => {
            p.ball(8.5, 14, pauldron, pauldron - 0.6, m);
            p.line(6, 15.5, 11, 15.5, GOLD[1]);
        });
    }
    const eyes = (p, y) => {
        p.line(10, y, 20, y, DARK, 3);
        p.mirror(15, () => p.dot(12.8, y, SLIT, 2));
    };
    const glove = (p, x, y, m) => p.ball(x, y, 1.8, 1.8, m);
    // 1: the squire: bucket helm, red plume, big throne shield
    const shield = twoFrames((p, f) => {
        legs(p, f, STEEL);
        body(p, f, STEEL);
        p.ball(15, 8 + f, 6, 6, STEEL);
        p.poly(`9 ${8 + f}L21 ${8 + f}L20 ${13 + f}L15 ${14 + f}L10 ${13 + f}`, STEEL, 0);
        eyes(p, 9 + f);
        p.line(15, 3 + f, 15, 7 + f, GOLD[2]);
        p.line(15, 11 + f, 15, 13 + f, DARK);
        p.poly(`14 ${2 + f}L17 ${f}L24 ${1 + f}L27 ${6 + f}L22 ${4 + f}L18 ${3 + f}`, RED, 0);
        p.line(25, 18 - f, 25, 6 - f, STEEL[3], 2);
        p.line(23, 18 - f, 28, 18 - f, GOLD[2]);
        glove(p, 25, 20 - f, STEEL);
        const y = 13 - f;
        p.poly(`1 ${y}L15 ${y}L14 ${y + 9}L8 ${y + 15}L2 ${y + 9}`, GOLD, 0);
        p.poly(`3 ${y + 2}L13 ${y + 2}L12 ${y + 8}L8 ${y + 12}L4 ${y + 8}`, RED.slice(0, 3), 0.1);
        p.poly(`8 ${y + 3}L11 ${y + 7}L8 ${y + 11}L5 ${y + 7}`, BLACK, 0);
        p.dot(8, y + 7, GOLD[2], 2);
    });
    // 2: the swordsman: pointed helm, two-handed greatsword
    const sword = twoFrames((p, f) => {
        legs(p, f, STEEL);
        body(p, f, STEEL);
        p.ball(15, 9 + f, 5.6, 5.4, STEEL);
        p.poly(`10 ${6 + f}L15 ${f}L20 ${6 + f}`, STEEL, 0.1);
        eyes(p, 9 + f);
        p.line(15, 1 + f, 15, 7 + f, STEEL[4]);
        for (const x of [13, 15, 17])
            p.line(x, 11 + f, x, 13 + f, DARK);
        p.line(21, 20 - f, 27, 3 - f, STEEL[3], 3);
        p.line(22, 18 - f, 27, 4 - f, STEEL[4]);
        p.line(18, 17 - f, 25, 21 - f, GOLD[2], 2);
        p.line(20, 21 - f, 18, 26 - f, WOOD, 2);
        p.dot(18, 26 - f, GOLD[2], 2);
        p.limb(8, 15, 1.8, 17, 21 - f, 1.5, STEEL);
        glove(p, 20, 20 - f, STEEL);
        glove(p, 19, 23 - f, STEEL);
    });
    // 3: the maceman: black horned knight, swinging flail
    const flail = twoFrames((p, f) => {
        legs(p, f, BLACK);
        body(p, f, BLACK, { pauldron: 4 });
        p.mirror(15, () => {
            p.limb(10, 7 + f, 1.8, 5, 6 + f, 1.3, BONE);
            p.limb(5, 6 + f, 1.3, 5.5, 1 + f, 0.4, BONE);
        });
        p.ball(15, 9 + f, 5.6, 5.6, BLACK);
        eyes(p, 9 + f);
        p.line(15, 4 + f, 15, 8 + f, GOLD[1]);
        p.line(12, 12.5 + f, 18, 12.5 + f, DARK);
        const [bx, by] = f ? [3, 21] : [5, 25];
        glove(p, 6, 18, BLACK);
        p.line(6, 18, 4, 20, BONE[1]);
        p.line(4, 20, bx, by, STEEL[2]);
        p.ball(bx + 0.5, by, 2.8, 2.8, STEEL);
        for (const [dx, dy] of [
            [-3, 0],
            [3, -1],
            [0, 3],
            [0, -3],
        ])
            p.dot(bx + dx, by + dy, STEEL[4]);
        p.line(23, 16 - f, 25, 24 - f, WOOD, 2);
        glove(p, 23.5, 18 - f, BLACK);
    });
    // 4: the halberdier: beaked visor, golden feathers, halberd
    const halberd = twoFrames((p, f) => {
        legs(p, f, STEEL);
        body(p, f, STEEL);
        p.ball(15, 8 + f, 5.4, 5.4, STEEL);
        p.poly(`10 ${9 + f}L20 ${9 + f}L17 ${13 + f}L15 ${15 + f}L13 ${13 + f}`, STEEL, 0.1);
        eyes(p, 8 + f);
        p.poly(`13 ${3 + f}L8 ${f}L5 ${4 + f}L10 ${4 + f}`, GOLD, 0);
        p.poly(`16 ${3 + f}L12 ${f}L18 ${f}L19 ${3 + f}`, GOLD, 0);
        p.line(25, 2, 25, 27, WOOD, 2);
        p.poly('26 2L29 4L29 10L26 9', STEEL, 0.2);
        p.poly('23 6L25 4L25 9', STEEL, 0.1);
        p.poly('24 3L25.5 0L27 3', STEEL, 0.2);
        p.poly(`24 11L20 ${12 + f}L22 ${14 + f}L20 ${16 + f}L24 15`, RED.slice(0, 3), 0, false);
        p.limb(21, 15, 1.7, 25, 18 - f, 1.3, STEEL);
        glove(p, 25, 18 - f, STEEL);
        p.limb(9, 15, 1.7, 7, 20 + f, 1.3, STEEL);
        glove(p, 7, 20 + f, STEEL);
    });
    // 5: the standard-bearer: black and gold, Dravok's coat of arms fluttering
    const banner = twoFrames((p, f) => {
        p.line(5, 0, 5, 27, GOLD[1], 2);
        p.ball(5.5, 1.5, 1.6, 1.6, GOLD);
        p.poly(`6 2L${20 - f} ${3 + f}L${18 + f} 8L${20 - f} ${14 - f}L13 ${12 + f}L6 13`, RED.slice(0, 4), 0);
        p.poly('11 5L15 7L13 11L11 9L9 11L8 7', GOLD, 0, false);
        legs(p, f, BLACK);
        body(p, f, BLACK);
        p.ball(16, 14 + f, 5.4, 5, BLACK);
        eyes(p, 14 + f);
        p.line(16, 10 + f, 16, 12 + f, GOLD[2]);
        p.poly(`17 ${10 + f}L21 ${7 + f}L27 ${9 + f}L28 ${14 + f}L23 ${11 + f}`, RED.slice(0, 3), 0);
        glove(p, 5.5, 18, BLACK);
    });
    Object.assign(FOE_ART, { squire: shield, greatsword: sword, maceman: flail, halberdier: halberd, banner });
})();
