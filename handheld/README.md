# Fantasy Invaders on a handheld console

A port for the Anbernic RG35XX H with Knulli, built to work also on other PortMaster systems with a 64-bit ARM processor and SDL2. It is **the same game as the site**: the scripts in `js/` run unchanged, without a browser.

## Install
Unzip `fantasyinvaders.zip` into `roms/ports` on the SD card (over the network: `\\KNULLI\share\roms\ports`, after turning on System Settings, Services, SAMBA). You must end up with `Fantasy Invaders.sh` and the folder `fantasyinvaders` side by side. Then, on the console: Start, Game settings, Update gamelists. The game is under Ports.

With PortMaster instead: copy the zip, still closed, into its `autoinstall` folder (Knulli: `/userdata/system/.local/share/PortMaster/autoinstall`, over the network `\\KNULLI\share\system\.local\share\PortMaster\autoinstall`) and open PortMaster.

## Buttons
| Button | What it does |
|---|---|
| D-pad, left stick | move, choose on the title screen |
| A, B | shoot (hold), confirm |
| X, Y, L1, R1 | explosive arrow; music on or off while paused |
| Start | pause |
| Select | title screen: Italian or English; while paused or at the end of a wave: back to the title screen |
| Start + Select | quit |

Saves are in `fantasyinvaders/saves.json`, what went wrong in `fantasyinvaders/log.txt`, with one line per wave on how many milliseconds a picture took and which moments were the slowest (16 is full speed, above 33 the game slows down).

## How it works (`app/`)
- `main.js`: loop, picture, buttons to keys. `sdl.js` calls the console's own SDL2 through koffi; `buttons.js` reads the pad.
- `browser.js`: the little of a browser the game needs. The canvas is Skia (`@napi-rs/canvas`).
- `audio.js`, `speaker.js`, `mixer.js`: the piece of Web Audio the game uses, computed at 32 kHz in its own thread. If the game starts using a new kind of node, add it there. Tests in `tests/mixer.test.js`.
- `console.js` (names of the buttons in the texts), `pause.js`: loaded among the game's scripts. Moving backdrops are those of the site (`js/art/plate.js`), up to 20 times a second, less if the console is slow.
- 640x480 has a field of its own, 360x270 units at 1.8 pixels each, so that everything can be seen on a 3.5" screen: `SMALL_SCREEN` in `app/browser.js`, rules in `js/core/field.js` and `docs/mechanics.md`. Title and victory screens use the full height, 400 units. It draws at 1 pixel per unit, or 2 if the console is fast enough (`FI_SCALE` forces it).

Build with `handheld/build.sh`. To try it on a computer with SDL2: `npm ci` in `handheld`, copy or link `node_modules` into `app`, then `FI_WINDOW=1 node handheld/app/main.js` (arrows, Space, B, P, Esc).

Thanks to PortMaster and Knulli, and to the authors of Node.js, SDL, Skia, @napi-rs/canvas and koffi.
