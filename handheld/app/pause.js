// The pause screen also says what the console's buttons do. Loaded after the game's scripts

const plainPause = drawPause;

drawPause = () => {
  plainPause();
  tr('pauseHelp').forEach((line, i) => text(line, half(232) + i * 18, 13, '#cdd9ff'));
};
