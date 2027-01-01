"use strict";
// Fantasy Invaders: the two barricades. Each is a row of stones that wear away where they are hit, from either side; they come back at the next wave
const STONE_COUNT = 5; // stones side by side in a barricade
const STONE_HP = 2; // shots each stone withstands, the ranger's too: the first cracks it
const WALL_HP = STONE_COUNT * STONE_HP;
const WALL_W = 60;
const WALL_H = 8;
const STONE_W = WALL_W / STONE_COUNT;
const WALL_X = [67, 193]; // three equal gaps: 67, 66, 67
const WALL_Y = 320; // just above the ranger's head
// How much strength a shot removes; where nothing else is written it is 1
const BOSS_FORCE = STONE_HP; // the bosses' normal shots: a whole stone
const HEAVY_FORCE = 2 * STONE_HP; // Dravok's slash, Gorm's boulder, Nyxaroth's breath
/** hp is the strength of all the stones together */
const newWall = (x) => ({
    x,
    y: WALL_Y,
    w: WALL_W,
    h: WALL_H,
    stones: Array(STONE_COUNT).fill(STONE_HP),
    crushed: false, // by Gorm's fist
    get hp() {
        return this.stones.reduce((sum, stone) => sum + stone, 0);
    },
});
/** All whole: at every wave, or with their bonus */
function buildWalls() {
    walls = WALL_X.map(newWall);
}
const stoneBox = (wall, i) => ({
    x: wall.x + i * STONE_W,
    y: wall.y,
    w: STONE_W,
    h: wall.h,
});
const stoneHit = (wall, box) => wall.stones.some((stone, i) => stone > 0 && hit(box, stoneBox(wall, i)));
/** The barricade of which box touches a stone, if any: through the holes you pass */
const standing = (box) => walls.find((wall) => stoneHit(wall, box));
/** The barricade with a stone above x, or within reach of it */
const coverAt = (x, reach = 1) => standing({ x: x - reach, y: WALL_Y, w: reach * 2, h: WALL_H });
const wallsWorn = () => walls.some((k) => k.hp < WALL_HP);
/** It wears away from x outward: what one stone cannot take falls on the nearest one still up */
function damageWall(wall, force, x = wall.x + wall.w / 2) {
    if (wall.hp <= 0)
        return;
    const far = (i) => Math.abs(wall.x + (i + 0.5) * STONE_W - x);
    const order = wall.stones.map((_, i) => i).sort((a, b) => far(a) - far(b));
    let broken = false;
    for (const i of order) {
        const taken = Math.min(force, wall.stones[i]);
        if (!taken)
            continue;
        force -= taken;
        wall.stones[i] -= taken;
        if (wall.stones[i] > 0)
            continue;
        broken = true;
        boom(wall.x + (i + 0.5) * STONE_W, wall.y + 4, '#8a93aa');
    }
    if (broken)
        playSound(120, wall.hp > 0 ? 0.2 : 0.4, 'sawtooth', 40);
    else
        playSound(140, 0.06, 'square', 90);
}
/** Every stone touched by box falls, the others stay */
function razeStones(box) {
    for (const wall of walls)
        wall.stones.forEach((stone, i) => {
            if (stone > 0 && hit(box, stoneBox(wall, i)))
                damageWall(wall, stone, wall.x + (i + 0.5) * STONE_W);
        });
}
/** Hordes and bosses bring down the stones they touch; a minion passing through counts as one hit */
function moveWalls() {
    for (const crusher of boss ? [...foes, boss] : foes)
        razeStones(crusher);
    for (const imp of imps) {
        const wall = standing(imp);
        if (!wall || imp.gnawed === wall)
            continue;
        imp.gnawed = wall;
        damageWall(wall, 1, imp.x + imp.w / 2);
    }
}
