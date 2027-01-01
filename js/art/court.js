"use strict";
// Nyxaroth's court: drake guard, cultist, dragon egg, wyrmling and ember armour, pixel art on
// 30x28 (approved by Claudio on 2026-12-26)
(() => {
    // the dragon's own tones, one step lighter to stand out from the backdrop
    const SCALE = ['#15121f', '#2e2a42', '#4a4566', '#726c94', '#9a94bc'];
    const HORN = ['#6e6250', '#a09276', '#cdc0a0', '#f0e6cc'];
    const ROBE = ['#2a050c', '#560c18', '#8a1626', '#bc2c36', '#e8564a'];
    const STEEL = ['#2c2a3a', '#55536a', '#83819c', '#c4c2da'];
    const EGG = ['#241c2c', '#453650', '#6c5874', '#988298'];
    const DARK = '#07060c', EYE = '#ffb12a', PUPIL = '#fff0a0';
    const GOLD = ['#6e4a0c', '#a87616', '#e0b030', '#ffe27a'], FIRE = ['#a02c08', '#e8641a', '#ffb12a', '#fff0a0'], RUBY = ['#5e0c18', '#a81c2c', '#ff4b55'];
    const slit = (p, x, y, s) => {
        p.line(x - 2 * s, y - 1.5, x + 2 * s, y + 0.5, DARK, 3);
        p.line(x - 1.5 * s, y - 0.5, x + 1 * s, y + 0.5, EYE, 2);
        p.dot(x, y, PUPIL);
    };
    const horns = (p, y) => p.mirror(15, () => {
        p.limb(11, y, 2.2, 6, y - 3, 1.7, HORN);
        p.limb(6, y - 3, 1.7, 4.5, y + 1, 1.2, HORN);
        p.limb(4.5, y + 1, 1.2, 7, y + 3, 0.5, HORN);
        p.dot(7, y - 2, GOLD[2], 2);
    });
    const snout = (p, y, m) => {
        p.ball(15, y, 4.6, 3, m);
        p.dot(13, y - 0.5, FIRE[1]);
        p.dot(17, y - 0.5, FIRE[1]);
        for (const x of [12, 17])
            p.poly(`${x} ${y + 2}L${x + 2} ${y + 2}L${x + 1} ${y + 4}`, ['#f0e6cc'], 0, false);
    };
    const legs = (p, f, m) => {
        for (const s of [-1, 1]) {
            const up = s < 0 === !f ? 1 : 0;
            p.limb(15 + s * 3, 19, 2.4, 15 + s * 4.5, 24 - up, 1.9, m);
            p.ball(15 + s * 5, 25.5 - up, 2.8, 1.6, m);
            for (const d of [-1.5, 1])
                p.dot(15 + s * 5 + d, 27 - up, HORN[2]);
        }
    };
    // 1: the drake guard: scales, breastplate, shield with the ruby and scimitar
    const guard = twoFrames((p, f) => {
        p.limb(20, 21, 2.4, 27, 24 - f, 1.2, SCALE);
        p.limb(27, 24 - f, 1.2, 28, 20 - f, 0.5, SCALE);
        legs(p, f, SCALE);
        p.poly('9 13L21 13L20 22L10 22', STEEL, 0);
        p.line(10, 21, 20, 21, GOLD[2]);
        p.ball(15, 17, 2, 2.2, RUBY);
        p.mirror(15, () => {
            p.ball(8.5, 14, 3.2, 2.8, GOLD);
        });
        horns(p, 6 + f);
        p.ball(15, 8 + f, 6, 5.6, SCALE);
        p.poly(`13 ${2 + f}L15 ${f}L17 ${2 + f}L15 ${5 + f}`, GOLD, 0);
        slit(p, 12, 7.5 + f, 1);
        slit(p, 18, 7.5 + f, -1);
        snout(p, 11.5 + f, SCALE);
        p.line(25, 17 - f, 26, 4 - f, STEEL[2], 3);
        p.poly(`24 ${5 - f}L28 ${f ? 0 : 1}L29 ${7 - f}L26 ${9 - f}`, STEEL, 0.2);
        p.line(22, 17 - f, 28, 17 - f, GOLD[2]);
        p.ball(25, 19 - f, 1.9, 1.9, SCALE);
        const y = 14 - f;
        p.poly(`1 ${y}L13 ${y}L13 ${y + 7}L7 ${y + 13}L1 ${y + 7}`, GOLD, 0);
        p.poly(`3 ${y + 2}L11 ${y + 2}L11 ${y + 6}L7 ${y + 10}L3 ${y + 6}`, ROBE.slice(1, 4), 0.1);
        p.ball(7, y + 5, 2.2, 2.4, FIRE);
        p.dot(6.5, y + 4, PUPIL);
    });
    // 2: the cultist: crimson hood with horns, ember eyes, staff with the flame
    const cultist = twoFrames((p, f) => {
        p.poly(`9 13L21 13L${25 - f} 27L${5 + f} 27`, ROBE, 0);
        p.line(5 + f, 26, 25 - f, 26, GOLD[1]);
        p.line(15, 15, 15, 26, GOLD[2]);
        p.ball(15, 9 + f, 7.6, 7.2, ROBE);
        p.poly(`9 ${5 + f}L15 ${f}L21 ${5 + f}`, ROBE, 0.1);
        p.mirror(15, () => {
            p.limb(9, 5 + f, 1.7, 5, 2 + f, 1.1, HORN);
            p.limb(5, 2 + f, 1.1, 6, f - 1, 0.4, HORN);
        });
        p.ball(15, 10.5 + f, 5, 4.6, [DARK], false);
        for (const x of [12.5, 17.5]) {
            p.dot(x, 10 + f, EYE, 2);
            p.dot(x, 10 + f, PUPIL);
        }
        p.ball(15, 16, 1.8, 2, RUBY);
        p.line(25, 7, 25, 27, '#8f5524', 2);
        p.ball(25, 7, 2.2, 1.6, GOLD);
        p.poly(`23 ${6}L${22 + f} ${2}L24 ${3}L${25 + f} 0L27 ${3}L${28 - f} ${2}L27 6`, FIRE.slice(0, 3), 0.1);
        p.dot(25, 4, FIRE[3], 2);
        p.limb(19, 16, 2, 24, 17, 1.6, ROBE);
        p.ball(24.5, 17, 1.8, 1.8, SCALE);
        p.limb(11, 16, 2, 7, 19 - f, 1.6, ROBE);
        p.ball(6.5, 19.5 - f, 1.8, 1.8, SCALE);
    });
    // 3: the dragon egg: scales, cracks of fire, a peeping eye
    const egg = twoFrames((p, f) => {
        const x = 15 + (f ? 1 : -1);
        p.poly('5 25L9 21L21 21L25 25L22 27L8 27', ['#2a1a16', '#4c3026', '#70503c'], 0);
        p.ball(x, 14, 9.4, 12, EGG);
        for (const [dx, dy] of [
            [-4, 7],
            [3, 6],
            [-6, 13],
            [6, 12],
            [-2, 20],
            [4, 19],
        ])
            p.poly(`${x + dx - 2} ${dy}L${x + dx + 2} ${dy}L${x + dx} ${dy + 2.5}`, EGG.slice(1), 0.2);
        p.poly(`${x - 6} 13L${x - 2} 11L${x + 1} 13L${x + 5} 11L${x + 7} 15L${x + 3} 17L${x} 16L${x - 4} 17`, [DARK], 0, false);
        p.line(x - 1, 14, x + 3, 14, EYE, 3);
        p.dot(x + 1, 14, DARK, 2);
        p.dot(x, 13, PUPIL);
        for (const [a, b, c, d] of [
            [-6, 13, -9, 17],
            [7, 15, 8, 20],
            [1, 11, 0, 5],
            [0, 5, 3, 3],
        ])
            p.line(x + a, b, x + c, d, FIRE[2]);
        for (const [a, b] of [
            [-11, 24],
            [11, 24],
        ])
            p.ball(15 + a, b, 2, 2.4, FIRE);
    });
    // 4: the wyrmling: a head as big as the boss's, wings open
    const wyrmling = twoFrames((p, f) => {
        const tip = f ? 16 : 3;
        p.mirror(15, () => {
            p.poly(`11 15L1 ${tip}L1 ${tip + 7}L4 ${tip + 6}L5 ${tip + 10}L8 ${tip + 8}L11 20`, ['#231f3d', '#453c74', '#6a5ea8'], 0);
            p.line(11, 15, 1, tip, HORN[2]);
        });
        p.limb(17, 22, 2.4, 22, 26 - f, 1.3, SCALE);
        p.limb(22, 26 - f, 1.3, 25, 23 - f, 0.6, SCALE);
        p.ball(15, 19 - f, 4.8, 5.4, SCALE);
        p.ball(15, 20 - f, 2.8, 3.8, ['#75625c', '#a08a78', '#d0b8a0']);
        p.line(13, 19 - f, 17, 19 - f, '#4a3d42');
        p.line(13, 22 - f, 17, 22 - f, '#4a3d42');
        for (const s of [-1, 1])
            p.ball(15 + s * 3.5, 25 - f, 2, 1.5, SCALE);
        horns(p, 6 - f);
        p.ball(15, 9 - f, 6.8, 6, SCALE);
        p.poly(`13 ${3 - f}L15 ${2 - f}L17 ${3 - f}L15 ${7 - f}`, GOLD, 0);
        p.dot(15, 4 - f, RUBY[2]);
        slit(p, 11.8, 8.5 - f, 1);
        slit(p, 18.2, 8.5 - f, -1);
        snout(p, 13 - f, SCALE);
    });
    // 5: the ember knight: an empty suit of armour with fire inside (wave 23 only)
    const ember = twoFrames((p, f) => {
        for (const s of [-1, 1])
            p.poly(`${15 + s * 2} ${20}L${15 + s * 7} ${20}L${15 + s * 8} ${27 - (s < 0 === !f ? 1 : 0)}L${15 + s * 2} ${27 - (s < 0 === !f ? 1 : 0)}`, STEEL, 0);
        p.poly('8 13L22 13L19 22L11 22', STEEL, 0);
        p.poly(`12 15L15 ${13 + f}L18 15L17 20L15 21L13 20`, FIRE.slice(0, 3), 0, false);
        p.dot(15, 18, FIRE[3], 2);
        p.mirror(15, () => {
            p.ball(7.5, 14, 4, 3.4, STEEL);
            p.poly('4 12L2 6L8 11', HORN, 0.1);
            p.ball(5, 20, 2.4, 2.4, FIRE);
            p.ball(5, 20, 1.2, 1.2, ['#fff0a0'], false);
        });
        p.poly(`10 ${7 + f}L${11 - f} ${2}L13 ${4}L${15 + f} 0L17 ${4}L${19 + f} ${2}L20 ${7 + f}`, FIRE.slice(0, 3), 0.1);
        p.ball(15, 9 + f, 5.8, 5.4, STEEL);
        p.line(10, 9 + f, 20, 9 + f, DARK, 3);
        for (const x of [12.5, 17.5])
            p.dot(x, 9 + f, EYE, 2);
        p.line(15, 11 + f, 15, 14 + f, DARK);
        p.line(10, 6 + f, 20, 6 + f, GOLD[2]);
    });
    Object.assign(FOE_ART, { drakeguard: guard, cultist, dragonegg: egg, wyrmling, emberarmor: ember });
})();
