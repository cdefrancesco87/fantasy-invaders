/* eslint no-undef: 'off' -- it uses the game's globals */
// The part of tools/play.mjs that runs inside the page, after the game's scripts: it plays the waves in window.WAVES and
// leaves the errors in the page. The clock and the chance are its own, so every run is the same
(() => {
  const STEP = 1 / 30;
  const LONGEST = 240; // seconds of play for one wave
  let clock = 1.7e12;
  let seed = 7;
  Date.now = () => clock;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const picture = () => {
    startFrame();
    draw();
    drawWindow();
  };
  /** The ranger cannot be wounded, follows the nearest thing to hit and never stops shooting */
  const frame = (n) => {
    clock += STEP * 1000;
    shield = 5;
    lives = 3;
    keys.f = true;
    const knot = boss?.eggs?.find((egg) => egg.knot); // while they stand nothing else wounds Vessara
    const prey =
      (knot && aroundPoint(knot, 0)) || boss || foes[0] || divers[0] || rollers[0] || blobs[0] || passers[0];
    if (prey) heroX = clamp(prey.x + prey.w / 2 - 16 + Math.sin(n / 20) * 30, 0, W - 32);
    if (n % 200 === 0) fireBomb();
    update(STEP);
    if (n % 3 === 0) picture();
  };
  const problems = [];
  const attempt = (place, job) => {
    try {
      job();
    } catch (e) {
      problems.push(`${place()}: ${e.stack}`);
    }
  };
  for (const n of window.WAVES) {
    let seconds = 0;
    attempt(
      () => `wave ${n}, second ${Math.round(seconds)}${boss ? `, boss pose "${boss.act}"` : ''}`,
      () => {
        firstWave = n;
        newGame();
        for (let i = 0; state === 'play' && seconds < LONGEST; i++, seconds += STEP) frame(i);
        if (state !== 'clear') throw new Error(`the wave does not end: ${state}`);
        for (let i = 0; i < 90; i++) frame(i); // the summary
        confirmNextWave();
        for (let i = 0; i < 30; i++) frame(i); // the next wave, or the feast
        const after = n === BOSSES.length * BOSS_EVERY ? 'won' : 'play';
        if (state !== after) throw new Error(`after the summary: ${state}`);
        if (state !== 'play') return;
        pauseGame();
        picture();
        pauseGame();
        over();
        picture();
      },
    );
  }
  attempt(
    () => 'title screen',
    () => {
      toTitle();
      picture();
    },
  );
  attempt(
    () => 'main loop',
    () => {
      let booked = 0;
      window.requestAnimationFrame = () => ++booked;
      const right = drawWindow;
      drawWindow = () => {
        g = document.createElement('canvas').getContext('2d'); // as when a drawing fails halfway
        throw new Error('on purpose');
      };
      try {
        loop(performance.now());
      } catch (e) {}
      drawWindow = right;
      if (!booked) throw new Error('one error stops the game for good');
      loop(performance.now());
      if (g.canvas !== canvas) throw new Error('after an error the game no longer draws on the screen');
    },
  );
  const report = document.createElement('pre');
  report.id = 'report';
  report.textContent = JSON.stringify(problems);
  document.body.replaceChildren(report);
})();
