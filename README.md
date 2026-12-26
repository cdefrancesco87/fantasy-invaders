# Fantasy Invaders

A wave shooter in pixel art: a ranger against hordes of monsters, up to the **Black Dragon**. No dependencies and no build: open `index.html` in a browser.

**Play:** https://cdefrancesco87.github.io/fantasy-invaders/

## The game
- 24 waves, a boss every three: Grizzak the Thief King, Vessara the Weaver Mother, Kaelen the Fallen Ranger, Dravok the Black Shield, Morvane the Graveless, Gorm the Mountainbreaker, Mimeth the Faceless, the Black Dragon.
- The last boss is a placeholder (fire breath, dives, fury): the final one, Nyxaroth, is not programmed yet.
- Explosive arrow (charged by hits), triple arrow, magic shield.
- A heart fairy gives hearts back, a golden beetle gives points.
- Two barricades that collapse after five hits and come back after ten seconds; a bonus rebuilds them at once.
- A different backdrop for every wave, from the path to each boss's lair.
- The game saves itself at the end of each wave: "Continue" resumes it. If you lose, you restart from the wave after the last boss you beat.
- In-game text in Italian and English.

**Controls:** arrows or A/D to move, Space shoots (also Up, W or Enter), B explosive arrow (also Down or S), P pause, M music, L language (title screen), Esc menu. On phones: drag, or use the buttons.

## Development
- **Try a boss:** open `index.html?wave=6` to start from its wave (3, 6, 9, 12, 15, 18, 21, 24). Record and saved game are not touched.
- **Tests:** `node --test tests/*.test.js`
- **Rules and numbers:** [docs/mechanics.md](docs/mechanics.md).
- **Code:** `js/game/` rules, `js/art/` sprites and backdrops, `js/music/` music, `js/core/` engine, `js/ui/` screens and controls.
- **Publishing:** the site is served by GitHub Pages from the `published` branch. `tools/publish.sh` rebuilds it as `main` plus one commit that stamps the version (tests first), then returns to `main`. An open page reloads by itself on the title screen or between waves (`js/ui/refresh.js`).

The sprites are drawn pixel by pixel from code (`js/core/sculpt.js`). Engine taken from [xmas-games-2026](https://github.com/cdefrancesco87/xmas-games-2026). Jersey 10 and Jacquard 24 fonts (SIL OFL licence, in `fonts/`).
