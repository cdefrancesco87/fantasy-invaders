// Fantasy Invaders: movement and collisions at every frame

function update(dt) {
  moveFlakes(dt);
  wait -= dt;
  if (state === 'clear') return updateClear(dt);
  if (state === 'won') {
    fade -= dt;
    return;
  }
  if (state !== 'play') return;

  tickTimers(dt);
  moveHero(dt);
  shoot();
  if (foes.length) moveFoes(dt);
  if (foes.length) moveGoblins(dt);
  if (foes.length) moveDangle(dt);
  if (foes.length) moveAim(dt);
  if (foes.length) moveMaces(dt);
  if (foes.length) moveBarrage(dt);
  if (foes.length) moveShards(dt);
  if (foes.length) moveMimics(dt);
  moveCourt(dt);
  moveRollers(dt);
  moveBlobs(dt);
  if (state !== 'play') return;
  movePassers(dt);
  if (boss) moveBoss(dt);
  if (boss) moveImps(dt);
  if (state !== 'play') return; // last life lost: the score is already saved
  moveBomb(dt);
  moveDrops(dt);
  for (const s of shots) {
    s.x += (s.vx || 0) * dt;
    s.y -= 270 * dt;
  }
  moveFireballs(dt);

  hitWithShots();
  hitWithFireballs();
  countMisses();
  drops = drops.filter((d) => !d.dead);
  shots = shots.filter((s) => !s.dead && s.y > -10);
  fireballs = fireballs.filter((b) => !b.dead && b.y < H);
  moveParticles(dt);
  moveWalls(dt);

  if (state === 'play' && reachedGround()) {
    lives = 0;
    over();
  }
  if (
    state === 'play' &&
    !foes.length &&
    !blobs.length &&
    !rollers.length &&
    !divers.length &&
    !boss &&
    !passers.length
  )
    waveClear(); // whoever is passing by can still be hit
}

/** A shot ending in the rock or off the screen resets the combo; the triple only if it misses with all three arrows */
function countMisses() {
  for (const s of shots) {
    if (!s.dead && s.y > -10) continue;
    const { flight = { left: 1, hit: 0 } } = s;
    flight.hit ||= s.hit || pardoned();
    if (--flight.left === 0 && !flight.hit) combo = 0;
  }
}

/** The second-phase blades bounce once off the edges */
function moveFireballs(time) {
  const dt = time * PACE;
  for (const b of fireballs) {
    if (b.lob) b.vy += b.lob * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.fell = Math.max(0, b.vy * dt);
    if (!b.bounce || (b.x > 0 && b.x < W - b.w)) continue;
    b.x = clamp(b.x, 0, W - b.w);
    b.vx = -b.vx;
    b.bounce--;
  }
}

function tickTimers(dt) {
  fade -= dt;
  bannerTimer -= dt;
  dodgeNote -= dt;
  hurtTimer -= dt;
  reloadTimer -= dt * heroPace();
  dropWait.triple -= dt;
  dropWait.shield -= dt;
  dropWait.walls -= dt;
  power -= dt;
  shield -= dt;
  flash -= dt;
}

function moveHero(dt) {
  const push = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
  heroX = Math.max(0, Math.min(W - 32, heroX + push * 140 * heroPace() * dt));
  // Smoothed speed, used by the enemies to lead the movement
  const speed = dt > 0 ? Math.max(-200, Math.min(200, (heroX - lastHeroX) / dt)) : 0;
  heroSpeed += (speed - heroSpeed) * (1 - 0.8 ** (dt * 60)); // a fifth every sixtieth of a second, on any screen
  // The real movement is looked at, so it works for finger dragging too
  const moved = heroX - lastHeroX;
  walkTimer -= dt;
  if (Math.abs(moved) > 0.2) {
    walkTimer = WALK_HOLD;
    heroFacing = Math.sign(moved);
    walked += Math.abs(moved);
  }
  lastHeroX = heroX;
}

// The finger does not send a movement at every frame: the step lasts a moment longer
const WALK_HOLD = 0.12;

const RELOAD = 0.34; // seconds between one shot and the next
const TWANG_TIME = 0.07; // how long the bow stays moved after the shot

/** 1 for a moment after the shot, then 0 */
const twang = () => (RELOAD - reloadTimer < TWANG_TIME ? 1 : 0);

const AIM_HOLD = 0.12;

/** view: 'aim' while shooting (or just after a shot), 'side' while walking, 'front' when still */
function heroPose() {
  const shake = twang();
  return {
    view:
      !entering() && (keys.f || keys.u || RELOAD - reloadTimer < AIM_HOLD)
        ? 'aim'
        : walkTimer > 0
          ? 'side'
          : 'front',
    facing: heroFacing,
    frame: Math.floor(walked / 6) % 4,
    twang: shake,
  };
}

function shoot() {
  const triple = power > 0;
  if (entering() || !(keys.f || keys.u) || reloadTimer > 0 || shots.length >= (triple ? 9 : 3)) return;
  const spread = triple ? [-TRIPLE_SPREAD, 0, TRIPLE_SPREAD] : [0];
  const flight = { left: spread.length, hit: 0 }; // the arrows of the same shot count together for the combo
  for (const vx of spread) {
    shots.push({ x: heroX + 13, y: HERO_Y - 8, w: 6, h: 14, vx, pow: triple ? TRIPLE_POW : 1, flight });
  }
  reloadTimer = RELOAD;
  playSound(520, 0.08, 'square', 900);
}

const DESCENT = SMALL ? 6 : 10; // at every edge

function moveFoes(dt) {
  stepTimer -= dt;
  if (stepTimer <= 0) {
    stepTimer = foeStep();
    walkFrame ^= 1;
    const atEdge = foes.some((f) => (direction > 0 ? f.x + f.w + 6 > W - 4 : f.x - 6 < 4));
    for (const f of foes) {
      if (atEdge) f.y += DESCENT;
      else f.x += 6 * direction;
    }
    if (atEdge) {
      direction = -direction;
      descents++;
    }
    playSound(walkFrame ? 90 : 70, 0.06, 'triangle');
  }
  minionFire(dt);
}

function moveBomb(dt) {
  if (!bomb) return;
  bomb.y -= 220 * dt;
  razeStones(bomb); // it opens its own way through the barricade
  if (
    bomb.y < fromTop(40) ||
    [...foes, ...blobs, ...rollers, ...divers, ...imps, ...passers].some((f) => hit(bomb, f)) ||
    stopsBomb(bomb)
  )
    explode();
}

/** Each arrow hits at most one thing per frame, in the order written here. */
function hitWithShots() {
  for (const s of shots) {
    const d = drops.find((o) => !o.dead && hit(s, o));
    if (d) {
      collect(d);
      s.hit = 1;
      s.dead = 1;
      continue;
    }
    const fireball = fireballs.find((b) => !b.dead && hit(s, { x: b.x - 2, y: b.y - 2, w: 10, h: 10 }));
    if (fireball) {
      fireball.dead = 1;
      s.dead = 1;
      good(s, 5);
      boom(fireball.x + 3, fireball.y + 3, '#ff8a1e');
      playSound(500, 0.07, 'square', 150);
      continue;
    }
    const wall = standing(s);
    if (wall) {
      chipWall(s, wall);
      continue;
    }
    if (stopsArrow(s)) continue;
    const foe = foes.findIndex((f) => hit(s, f));
    const imp = imps.findIndex((o) => hit(s, o));
    const passer = passers.find((o) => !o.dead && hit(s, o));
    const blob = blobs.findIndex((o) => hit(s, o));
    const roller = rollers.findIndex((o) => hit(s, o));
    const diver = divers.findIndex((o) => hit(s, o));
    if (foe >= 0 && shielded(foes[foe])) blockArrow(s);
    else if (foe >= 0) hitFoe(s, foes, foe);
    else if (diver >= 0) hitFoe(s, divers, diver);
    else if (roller >= 0) hitRoller(s, roller);
    else if (blob >= 0) hitFoe(s, blobs, blob);
    else if (passer) hitPasser(s, passer);
    else if (imp >= 0) hitFoe(s, imps, imp);
    else if (boss && !untouchable() && hit(s, boss)) hitBoss(s);
  }
}

/** The ranger's own arrow wears the barricade like a monster's shot: a way to open a hole, not a missed shot */
function chipWall(shot, wall) {
  shot.dead = 1;
  shot.hit = 1;
  boom(shot.x + 3, shot.y, '#8a93aa');
  damageWall(wall, shot.pow, shot.x + shot.w / 2);
}

/** The raised shield stops the arrow: it is not a missed shot */
function blockArrow(shot) {
  shot.dead = 1;
  shot.hit = 1;
  boom(shot.x + 3, shot.y + 4, '#cfd8e8');
  playSound(1100, 0.05, 'square', 500);
}

/** Monsters and minions fall to one arrow, or to two of the triple: does this one hold out? */
function holdsOut(who, shot) {
  who.hp = (who.hp ?? 1) - (shot.pow ?? 1);
  if (who.hp <= 0) return false;
  shot.dead = 1;
  shot.hit = 1; // not a missed shot, but combo and points come when he falls
  chargeBomb(shot);
  boom(shot.x + 3, shot.y, '#ffd23f');
  playSound(300, 0.06, 'square', 150);
  return true;
}

/** It hits one of the horde's monsters or of the boss's minions */
function hitFoe(shot, group, index) {
  if (holdsOut(group[index], shot)) return;
  const [f] = group.splice(index, 1);
  shot.dead = 1;
  good(shot, FOE_POINTS);
  if (Math.random() < DROP_CHANCE) drop(f.x + 11, f.y);
  else if (Math.random() < SHIELD_CHANCE) drop(f.x + 11, f.y, 'shield');
  else if (Math.random() < WALLS_CHANCE) drop(f.x + 11, f.y, 'walls');
  if (f.kind === 'slime') splitSlime(f);
  boom(f.x + 11, f.y + 11, '#ffd23f');
  playSound(220, 0.12, 'square', 60);
}

function hitBoss(shot) {
  shot.dead = 1;
  good(shot, 0);
  boom(shot.x + 4, shot.y, '#ff6b7a');
  playSound(160, 0.08);
  damageBoss(shot.pow * (bossCard().force?.(shot) ?? 1));
}

function hitWithFireballs() {
  for (const b of fireballs) {
    if (b.dead) continue; // already destroyed by an arrow in this frame
    // the stretch just covered counts too: the fastest shots would skip a thin barricade
    const { fell = 0 } = b;
    const wall = !b.lob && standing({ ...b, y: b.y - fell, h: b.h + fell }); // the stone clears them
    if (wall) {
      damageWall(wall, b.force, b.x + b.w / 2);
      boom(b.x, b.y, '#8a93aa');
      b.dead = 1;
      continue;
    }
    if (hurtTimer > 0 && shield <= 0) continue;
    if (!hit(b, { x: heroX + 6, y: HERO_Y + 2, w: 20, h: 22 })) continue;
    b.dead = 1;
    if (shield <= 0) {
      hurt();
      break;
    }
    boom(b.x, b.y, '#8fe3ff');
    playSound(900, 0.08, 'sine', 1400);
  }
}

function reachedGround() {
  return foes.some((f) => f.y + f.h >= HERO_Y) || (boss && boss.y + boss.h >= HERO_Y);
}

function moveParticles(dt) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.t -= dt;
  }
  particles = particles.filter((p) => p.t > 0);
}
