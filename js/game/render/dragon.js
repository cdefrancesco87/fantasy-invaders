// The placeholder dragon, drawn

const dragonOpen = () => boss.t < 0.35 || boss.burst > 0 || boss.dive !== null;

const dragonView = {
  glow: 'rgba(255,60,20,.4)',
  figure: (pose, cx, cy, hurt) => drawDragon(cx, cy, boss.w * 1.3, dragonOpen(), hurt),
  jobs: () => dragonJobs(Math.round(BOSSES[DRAGON].w * 1.3)),
  fight() {
    drawHalo();
    if (boss.dive !== null) {
      // Trail of the dive
      g.globalAlpha = 0.3;
      drawDragon(bossCenter(), boss.y + boss.h / 2 - 18, boss.w * 1.3, true);
      g.globalAlpha = 1;
    }
    drawBody('');
    drawBossBar({ marks: [1, 2].map((k) => 60 + (200 * k) / 3) }); // the thresholds of the phases
  },
  hud(blink) {
    if (dragonPhase() > 1) text(tr('phase')[dragonPhase()], 52 + 14, 11, blink ? '#ff8a1e' : '#ffd23f');
  },
};
