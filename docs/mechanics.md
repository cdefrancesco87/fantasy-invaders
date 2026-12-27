# Fantasy Invaders: mechanics

What the code does, not what we would like. If you change a number in the code, update it here. Ideas not built yet are at the bottom.
Units: the playfield is 320×400; times are in seconds; speeds are units per second.
The numbers below are those of the web game. The handheld console has a field of its own: see "The console's short field".
"Claudio" is the project owner; his requests and approvals are dated.

## A run
- To try a wave: `index.html?wave=6` (barricades intact, the record is not saved).
- 24 waves: two hordes, then a boss (waves 3, 6, 9, 12, 15, 18, 21, 24). Beating the last one wins.
- Title screen, pause, in-game text and the buttons' spoken labels in Italian and English (`js/core/i18n.js`). Losing window focus pauses the game.
- 3 hearts at the start, 5 at most. Beating a boss brings you back to at least 3; with 3 or 4 you gain one; with 5 you get 500 points (Claudio, 2026-12-26, `healAfterBoss`). During hordes the heart fairy gives them back.
- After a hit: 2 s of invulnerability (Claudio, 2026-12-26), combo reset, enemy shots cleared.
- You also lose if a horde or a boss reaches the ranger's height. Bosses come down at 0.7/s, except Grizzak, Kaelen, Dravok and Gorm: they stay at their height, on the walkway, the walls, the gallery and the ledge of the backdrop, so they never seem to walk on thin air. Neither does Morvane, who teleports, or Mimeth, who hangs from strings.

### Save and continue (`js/game/savegame.js`, `js/ui/title.js`)
- **When it saves:** automatically at the end of a wave, as soon as the summary appears. Never during a wave: leave halfway and you restart it.
- **If you lose:** you restart from the wave after the last beaten boss (4, 7, 10…), with 3 hearts, the score you had right after beating that boss, combo and explosive at zero. This applies both to Space on the defeat screen and to "Continue". With no boss beaten you start over. Unlimited attempts. Decided by Claudio on 2026-12-26, hearts and score included (`fallBack`).
- **What is saved:** wave to play, score, hearts, combo, explosive charge and the score at the last boss. Enemies, bosses and barricades are rebuilt every wave. Triple arrow and shield are lost.
- **When it is erased:** on losing before the first boss, on beating the last boss, or on confirming "New game".
- **Title screen:** the camp (`js/art/scenes/camp.js`), chosen by Claudio on 2026-12-26: the ranger beside a crackling fire. On phones it fills the screen height (`view.height`). Between the title and the ranger are the wooden panels: the instructions or, with a saved game, "Continue" and "New game" (▲ ▼ and Space, or a tap), with the instructions in small print at the bottom; positions in `titleLayout` (`js/ui/title.js`).
- **Where:** `localStorage`, key `fantasySave`, as JSON with `schemaVersion`. If the data shape, or the order or number of bosses, changes, raise `SAVE_VERSION` and write the migration in `MIGRATIONS`.
- An unreadable save is reported and ignored; if the browser does not allow saving, the summary says "Game not saved" and play goes on.
- Runs started with `?wave=` do not read, write or erase the save. To test "Continue" from a wave: `saveGame.importJson('…')` in the console, then reload. `saveGame.exportJson()` gives the text to copy.
- The checks guard against broken data, not cheaters: without a server that cannot be prevented.
- The music-off setting is remembered too (`fantasyMuted`).

### Score
- Monster, minion, egg or Dravok shield destroyed: 30. Morvane's skulls, souls and skeletons: each gives 30, 23, 15, 8 and then zero (25% less every time it is taken down), so points cannot be farmed forever. Enemy shot destroyed, web in flight, egg or shield only cracked, arrow on a slash or on Kaelen's explosive: 5. Boss beaten: 500. All multiplied by the combo.
- End of wave: 50 × the wave number; after a boss also 100 per heart left (counted before the recovered ones), and 500 if you already had 5.
- Hitting a boss gives no points, but keeps the combo alive and charges the explosive arrow.
- The record is saved even if you quit halfway (not in `?wave=` runs). "New record!" appears only if the old one was beaten.
- When a run is over, only the action button restarts (Space, Enter, 🏹 or a tap), not the movement keys.

## The console's short field (`js/core/field.js`)
On the 3.5" screen of the RG35XX H the whole field was too small to see (Claudio, 2026-12-27). There the field is 360×270 (4:3) and everything looks one and a half times as big; he chose this size over a tighter one. `SMALL` is true only there; on the web nothing changes.
- **Hordes:** always 3 rows of 9 instead of 3 to 5 rows of 8 (Claudio: wider rather than more rows). With 4 or 5 kinds, two of them take turns in the same row (`formation`). They come down 6 at every edge instead of 10.
- **Heights:** what stands on the ground is 118 higher (`fromGround`), bosses and their ledges 24 higher (`fromTop`). The backdrop loses its middle: the strip with the ledge covers the cut (`ledge` in the scene, `placeScene`).
- **Pace:** the way to go is about half, so enemy shots, boulders, webs and rolling monsters move at 0.7 of their speed (`PACE`); Dravok's slash 100 instead of 180.
- **Barricades:** three gaps of 80.
- **Nyxaroth:** no column, he sits on the nest; in flight he is drawn, and hit, at 0.76 of his size, or he would touch the ranger.
- New heights and distances in the code go through the functions of `field.js`. Difficulty measured with the automatic player: close to the web one. Aimed shots lead the ranger by their slowed speed (`aimAt`, `target`).

## Backdrops (`js/art/backgrounds.js`, `js/art/scenes/`)
One scene per wave, three per boss: two on the way and the lair. Approved by Claudio on 2026-12-25.

| Boss | First | Second | Lair |
|---|---|---|---|
| Grizzak | path | woods | village of thieves and assassins |
| Vessara | cavern | tunnel | grotto |
| Kaelen | cave exit | burnt fields | castle walls |
| Dravok | courtyard | hall of armour | throne room |
| Morvane | graveyard | ruined chapel | crypt |
| Gorm | stone quarry | mine | heart of the mountain |
| Mimeth | snowy pass | frozen lake | cave of mirrors |
| Nyxaroth | volcano slopes | bridge over lava | crater |

- **In the distance you only see the place that comes right after.** What lies beyond is discovered later. Exception: the mirrors do not show the volcano (Claudio, 2026-12-26: no volcano there); the middle one holds the faceless jester.
- Graveyard, ruined chapel, crypt, mirrors and the three Nyxaroth scenes were redrawn on 2026-12-26 at Claudio's request, waiting for his approval.
- **Crater** (Claudio, 2026-12-26): no trickles of lava on the rocks; the lava behind the nest flows and boils (`craterLive`), on a strip cut out where nest and rocks cover it; rich, detailed hoard (`hoard`) from one side of the scene to the other, asymmetric, with a single sword; the five eggs huddle in one clutch (`clutch`); no giant skull. `front` draws the nest again, for what falls into the lava behind it.
- 24 waves, one scene each.
- Foot height: 118 for Grizzak's walkway, Kaelen's walls and the ledges of the throne room, crypt, heart of the mountain and mirrors. Bosses of those lairs must be drawn there. Nyxaroth's crater has no ledge.
- No decoration that could be mistaken for shots, bonuses or targets.
- The next wave's backdrop is painted in steps during the summary. To see one: `index.html?wave=8`.

## Memory and smoothness
- What is made of hundreds of dots or rows at every frame (shards of armour, the breath of the dragons) goes through `pixelSheet` (`js/core/sheet.js`): one drawing instead of hundreds. A moving backdrop must use only flat rectangles and whole drawings, or the console draws it the slow way (`RectPen` in `handheld/app/backdrop.js`).
- **End of the game** (`js/art/scenes/feast.js`, asked by Claudio on 2026-12-27): once Nyxaroth's summary is confirmed you are back at the camp of the title screen, among heaps of the dragon's gold (`js/art/scenes/hoard.js`, the same pieces as the crater) and the villagers celebrating (`js/art/villagers.js`). Above, the title and the score, with the record. It is painted during the summary. No fireworks and no panel.
- **Backdrops:** 2 MB each. `keepScenes` keeps only the title one, the current one and the next. The next is prepared during the summary in steps of about 5 ms: inside scenes, `layer`, `trail` and every function that uses them are called with `yield*`.
- **Boss voices:** computed in advance in small steps, together with the sprites (`sounds` in the drawing sheet, `CHIP_SOUNDS` in `js/core/audio.js`).
- **Window (asked by Claudio, 2026-12-27):** on wide screens the field is seen through a slender window of ebony between two threads of gold (`js/art/window.js`, look chosen by Claudio), the same in every scene: a frame 8 wide just outside the field, the scene at the sides in the shade. The game is drawn about 4% smaller to make room. Not on phones held upright, nor on the title screen. It does not shake with the scene.
- **Canvas:** 2 or 3 pixels per game unit, depending on how many the screen shows (`fit` in `js/core/screen.js`).
- **Slow devices (Claudio, 2026-12-31):** the sharpness comes down by itself (`js/core/pace.js`). It looks at the time between pictures during play: over 22 ms it goes from 3 to 2 pixels per unit, over 36 ms (the game in slow motion) down to 1. A cut that saves less than a tenth of the time is undone and tried again at the next wave, three times at most.
- **Moving backdrops:** those made of more than 500 rectangles (Kaelen's smoke, Vessara's lair) are written into memory by `RectPen` (`js/art/plate.js`) and shown with one drawing; on a slow device they are renewed less often, never less than about 5 times a second. They must use only flat hex colours, rectangles and whole drawings, or they are drawn the slow way. What is off the screen is skipped (`outOfView` in `js/art/scenes/kit.js`).
- **Loose dots and rows:** what is made of hundreds of them at every frame (shards of armour, the breath of the dragons) goes through `pixelSheet` (`js/core/sheet.js`).
- **Never draw the game's canvas onto itself:** the browser copies it whole. The window's edges go through a small canvas (`js/art/window.js`).
- **Every frame:** no repainting and no per-object text building: what does not change is painted once and reused (like `barrierArt`).
- **Time:** anything that fades or accumulates is computed with `dt`, never per frame: screens run from 30 to 120 Hz and beyond.

## Barricades (`js/game/barriers.js`)
Two (asked by Claudio on 2026-12-26: with three you could not attack), 60×8, centres 97 and 223, at height 320: just above the ranger's head. That leaves three equal gaps, 67 at the sides and 66 in the middle (Claudio, 2026-12-26). Drawing in `js/art/barrier.js`: the usual mossy stone, refined. They give no points.
Rules asked by Claudio on 2026-12-26 and 2026-12-31:
- **Two-way** (Claudio, 2026-12-31; since 2026-12-26 the ranger's shots went through): his arrows stop on them and wear them like a monster's shot, 0.5 for those of the triple. It is not a missed shot: the combo stays. The explosive brings down the stones it touches and flies on.
- **They wear away where they are hit:** each is a row of 5 stones 12 wide, 2 hits each (10 in all). The first hit cracks a stone, the second breaks it and opens a hole that shots pass through. What one stone cannot take falls on the nearest one still up.
- **No return during the wave.** At every wave, boss waves included, they are all whole. Only the Stone bonus rebuilds them earlier.

| What hits | Strength removed |
|---|---|
| Monster shot; each shot of a boss's special move; the ranger's arrow (0.5 with the triple) | 1 |
| Normal boss shot: Grizzak's knife, Kaelen's aimed arrow, Dravok's spear, Morvane's skull flame; splash of Vessara's drop (one spit makes three) | 2: a stone |
| Dravok's slash, Gorm's boulder, Nyxaroth's breath | 4: two stones |
| Morvane's wall of souls | 1, however many souls hit it |
| Minion walking through it | 1, once only |
| Horde or boss touching it, Nyxaroth's dive | the stones touched |
| Kaelen's explosive arrow, Gorm's stomp | the whole barricade |

## Ranger (`js/game/update.js`)
- Moves at 140/s. One arrow every 0.34 s, at most 3 in flight (9 with triple arrow), 270/s.
- Arrows also destroy enemy shots and pick up bonuses.
- **Triple arrow:** 10 s. Each arrow wounds half as much (Claudio, 2026-12-31; `TRIPLE_POW`), on bosses and on whatever takes more than one hit or guards them: shields, eggs, souls, arms, boulders, slashes. The monsters of the hordes and the bosses' minions, who fall to one normal arrow, take two (Claudio, same day; `holdsOut`): the first stays stuck in them (`drawStuck`), and combo and points come when they fall. Each arrow also charges the explosive by half. **Magic shield:** 8 s of invulnerability.
- **Stone:** rebuilds all barricades at once. It only drops if at least one is worn.
- The three bonuses drop from monsters (1.2% each, never two of the same kind within 25 s) and from a boss at half health (one at random), but not if the effect is already active or the same one is on the field. Those of the thief Grizzak follow their own rules.
- **Where bonuses fall:** all of them, including boss and Grizzak ones, slide quickly (160/s) to the nearest gap between barricades and fall there at 35/s, swaying without ever ending up above a barricade, standing or collapsed (Claudio, 2026-12-26; `dropLane`).
- **Explosive arrow:** charged by 30 hits. Radius 70, clears all enemy shots, takes 4 hits off a boss. It also bursts on minions, eggs and shield spiders, and sweeps away those nearby. If it bursts near Grizzak while he is vanishing, reappearing or roaring, the charge comes back full.
- **Combo:** multiplier ×2 from 5 hits in a row, ×3 from 10, ×4 from 20, ×5 from 30, ×6 from 50. It resets if a shot misses or the ranger is hit. With triple arrow a shot misses only if all three arrows miss.

## Hordes (`js/game/enemies.js`)
- Rows of 8 monsters (`waveRows`): 3 at wave 1, 4 at wave 2; then 4 in the wave after a boss and 5 in the following one; 5 beyond wave 24. Approved by Claudio on 2026-12-26.
- **Waves 1 and 2 (Grizzak's zone):** from the front row up, lair guards, cutthroats, slingers and, at wave 2, purple gargoyles (`js/art/goblins.js`). The cutthroat also serves as Grizzak's minion.
  - **Sling stone** (`moveGoblins`, asked by Claudio on 2026-12-26): the first after 5 s, then 7 s after the previous move started. A slinger lights up 0.6 s, then lobs a stone that flies over the barricades and lands after 2.4 s where the ranger stood at launch. It waits for shots in flight to end and the ranks do not fire while it lasts. An arrow breaks it; killing the slinger during the warning cancels it; barricades are not damaged.
  - **Raised shields** (wave 2 only, in turn with the stone): all lair guards raise their shields for 1.5 s. Arrows stop on them: no points, the combo is kept. The ranks keep shooting. The explosive arrow still works.
- **Waves 4 and 5 (Vessara's zone):** from the front row up, armoured spiders, widows, venom spitters, silk-wrapped ones and, at 5, bats (`js/art/spiders.js`).
  - **Widow on a thread** (`moveDangle`): the first after 5 s, then 7 s after the previous one; one at a time. It descends at 90/s to height 230, after 0.6 s spits aimed venom (130/s), at 1.2 s climbs back. If she is the last one left, nobody else shoots while she hangs. It can be shot like the others (30 points).
- **Waves 7 and 8 (Kaelen's zone):** from the front row up, pavise squires, ashen wolves, crossbowmen, burnt scarecrows and, at 8, crows (`js/art/burnt.js`).
  - **Aiming crossbowman** (`moveAim`): the first after 4 s, then 5 s after the previous one; one at a time. The dashed line of aim, as for Dravok's lancers, for 0.7 s toward where the ranger is (it does not correct), then a bolt at 240/s. Killing him cancels the shot.
- **Waves 10 and 11 (Dravok's zone):** from the front row up, squires, greatswords, macemen, halberdiers and, at 11, standard-bearers (`js/art/knights.js`).
  - **Spiked balls** (`moveMaces`): the first volley after 6 s, then 9 s after the previous one; it waits for shots in flight to end. The maces flash 0.6 s, then **each maceman throws a single ball** (Claudio, 2026-12-26: no bursts), straight down its column, one every 0.1 s, as a wave, from the left or from the right (100/s, half a point to barricades). Arrows break them. Fewer macemen, fewer balls. While any are still coming nobody makes other attacks. If the ranger is hit, the rest is not thrown.
- **Waves 13 and 14 (Morvane's zone):** from the front row up, skeleton warriors, skeleton archers, spirit skulls and black bats; at 14, slimes between archers and skulls (`js/art/crypt.js`).
  - **Flame fans** (`moveBarrage`, the "bullet hell" asked by Claudio): the first after 4 s, then 7 s after the previous one. An archer lights up 0.6 s, then 3 volleys of 11 green flames at 85/s, every 0.45 s, staggered, toward the ranger. Only while there are archers and at least one barricade standing; it waits for shots in flight to end and, while it lasts, nobody makes other attacks. Arrows destroy them; barricades stop them without damage (Claudio, 2026-12-26).
  - **Splitting slime** (`splitSlime`): when hit, it becomes two small slimes that fall at 30/s drifting apart (they bounce off the edges). One arrow kills them (30 points); touching the ranger wounds him, a barricade loses 1. The wave ends when none are left. The explosive does not split them.
- **Waves 16 and 17 (Gorm's zone):** from the front row up, guardians, brawlers, crystal golems, living boulders and, at 17, stone gargoyles (`js/art/golems.js`).
  - **Shard rain** (`moveShards`): the first after 4 s, then 6 s after the previous one. A crystal golem lights up 0.6 s and throws 3 crystals at 95/s that split into 3 shards each at height 230 (9 in all); 0.5 to barricades.
  - **Rolling boulders** (`moveRollers`): once the first three rows are down, boulders break loose one every 2.5 s, after shaking 0.6 s, in column order 1, 3, 8, 2, 4, 7, 5, 6. They fall toward where the ranger was (up to 130/s), bounce off the edges, take 3 arrows, shatter on barricades (1 hit). The wave ends when none are left.
  - While shards or boulders are in flight the horde does not shoot.
- **Waves 19 and 20 (Mimeth's zone):** from the front row up, false squires, false goblins, false crossbowmen, false skeletons and, at 20, false spiders: copies of the other zones' monsters (`js/art/copies.js`).
  - **Two moves, in turn** (`moveMimics`), never together: the first after 5 s, then 7 s after the previous one started; each waits for shots in the air, and the ranks do not fire meanwhile. If the move in turn cannot start, the other one does.
  - **Echo:** a copy glows white for 0.6 s, then pink ghost arrows fall straight down (150/s, half a point to barricades) in the columns the ranger fired from in the last 2.5 s (at most 5, one every 0.2 s).
  - **Mask change:** a copy uses its zone's attack, with that warning: false squires throw one spiked ball each; a false crossbowman aims and fires one bolt; a false skeleton fires the flame fan (only with a barricade standing).
- **Waves 22 and 23 (Nyxaroth's zone):** from the front row up, drake guards, cultists, dragon eggs, wyrmlings and, at 23, ember armours: the dragon's court (`js/art/court.js`).
  - **Two moves, in turn** (`moveCourt`), never together: the first after 5 s, then 6 s after the previous one started; each waits for shots in the air, and the ranks do not fire meanwhile. If the move in turn cannot start, the other one does.
  - **Hatching:** an egg shakes and glows for 1.2 s (breaking it stops it), then a wyrmling dives at where the ranger stands (120/s). One arrow kills it; it breaks on barricades (1 hit). The wave ends only when no diver is left.
  - **Breath:** a wyrmling's jaws light up and a 40 wide strip under the ranger heats up for 1 s, from dark to white-hot, then a column of fire burns it for 0.6 s. Killing it during the warning stops it. A standing barricade shelters the ranger and takes no damage.
- Beyond wave 24, the old monsters from the top: gargoyle, undead, ghoul, widow and butcher. They speed up with the wave and every 3 descents.
- They shoot more often as you advance; they aim more over time and from wave 5 lead your movement.

### Heart fairy and golden beetle (`js/game/passers.js`)
Asked by Claudio on 2026-12-26. With bosses only the fairy shows up. Drawings in `js/art/passers.js`. The wave does not end while either is on the field; the horde shields them from arrows.
- **Heart fairy:** flies at 55/s along the top corridor (Claudio, 2026-12-26: "there must be a corridor above the bosses"), at height 32–54: above are the name and health bar, below the bosses' heads (the tallest, Gorm, starts at 56) and the first horde row (59, `FOES_Y`; it used to be 44, so it reaches the ground one and a half descents earlier). A new boss must stay below height 54. Hitting it gives back a heart (and 30 points). Chance that it shows up in a wave: 70% with one heart, 30% with 2, 25% with 3, never with 4 or 5. The die is rolled once per wave: losing hearts raises the threshold and can bring it halfway through. First appearance after 4 s (with bosses, from the end of the entrance); if it leaves unharmed it comes back after 8 s, until you hit it. Only one can be hit per wave. When the boss falls it leaves.
- **How much it helps against bosses** (100 duels per level, automatic player that chases it; without → with): Dravok 62 → 70, 72 → 80, 86 → 91%; Kaelen 76 → 79, 72 → 90, 75 → 84%.
- **Golden beetle:** 30% of waves, once only, between 4 and 12 s from the start. It crosses the field right to left at 45/s (about 7.5 s), halfway between horde and barricades, bobbing by 8. The random 3 s flight was rejected by Claudio: it stayed hidden behind the barricades and could never be hit. Each arrow on target gives 100 points times the combo. If the horde is too low (less than 70 of room) it does not come.
- The explosive frees the heart, and counts as one arrow on target for the beetle.
- An automatic shooter that does not dodge takes the fairy almost every time it sees it and hits the beetle 5 to 12 times, that is 550–1900 points: almost as much as a whole wave (40 waves per case). If that is too much, lower the 100 points: `simulazione-passanti.js` in the project files.

## Boss code
- Rules: one file per boss in `js/game/`; what they share is in `bosses.js`.
- On-field drawing: one file per boss in `js/game/render/`; poses (sprites) in `js/art/`.
- At the bottom of each file is the boss **sheet**: everything the rest of the game needs to know about it. The order is in `roster.js` (rules) and `render/views.js` (drawing), which also explain each entry.
- **To add or replace a boss:** write the two files with their sheets, put them in the two lists at the same position, add the scripts to `index.html`, the name in `i18n.js`, the finale in `finales.js`. `state.js`, `update.js`, `powerups.js` and `render.js` must not be touched.

### Strike, dodge, window; and total guards
Asked by Claudio on 2026-12-31, on the model of the souls-like games: the boss strikes from where no arrow reaches it, the ranger dodges, then there is a short window to hit it. No long stuns: the health would drop too fast. Once per duel each, on four bosses: Kaelen (the storm) and Mimeth (the masquerade) are dodged; Vessara (the cocoon) and Dravok (the closed barrier) are broken. Grizzak, Morvane, Gorm and Nyxaroth have none.
- **The ranger can always shoot** (Claudio), also to break the shots coming at him. "Dodge!" appears at the start; while there is nothing to aim at, a missed arrow does not cost the combo (`pardons` in the sheet).
- **Total guard:** arrows bounce off (`bounceArrow`): no damage, the combo is kept.

## Boss 1: Grizzak, the Thief King (`js/game/grizzak.js`, wave 3)
**30 hits.**

### Entrance
Shadow with eyes (2.4 s) → laugh (1.5 s) → cloak opens, flash and announcement (1 s).
The ranger cannot attack; Grizzak cannot be hit. Music starts with the announcement.
The laugh (`laughScore`, 1.45 s) has six beats: it starts clean and turns raspy. It must end within the pose.

### Moves by health left
After each running pause (0.85 s; 0.7 below 50%; 0.5 when furious) he draws a move:

| Health | Knife | Fan | Shadows | Traps | Shield |
|---|---|---|---|---|---|
| above 60% (30–19) | 100 | - | - | - | - |
| 60–50% (18–16) | 65 | 35 | - | - | - |
| 50–25% (15–8) | 45 | 35 | 20 | - | - |
| 25–20% (7) | 35 | 25 | 15 | 25 | - |
| below 20% (6–1) | 30 | 25 | 10 | 20 | 15 |

- Each new move debuts as soon as he passes the threshold (shadows at 50%), then it is random.
- Never the same special move twice in a row; no traps or shield if they are already on the field.
- When furious: knife 60, fan 40 (plus traps if below 25%).

### Attacks
- **Knife:** two in a row from the same hand (0.22 s), alternating hands. 170/s; the second aims again and leads your movement (0.7). When furious the first one is double.
- **Cloak fan:** closes and trembles 0.9 s, then 17 blades: a sweep of 6, a wall of 5, a fast sweep of 6 the other way.
- **Below 50%:** blades bounce once off the edges.
- **Traps:** three, placed where the ranger is with a random rhythm 0-1-2 or 0-1-1. Each warns 2 s and stays 0.35 s. The ground splits and lifts, three tips come up in jerks, then the blades shoot out (Claudio, 2026-12-26).
- **Minion shield:** three in front of him; each stops an arrow and dies. He calls them again only when they are all gone.

### Dodge
He decides once for every incoming arrow: 60% (75% below half health). Then he stays exposed 1.6 s (1.1).
Below half health the sidestep is faster (330 instead of 230). From 60% down, after the sidestep he may answer
with a fan of 5 blades: 40% (60% below half health).
Below 25% he walks 1.7 times faster.

### Three shadows
1. He vanishes; arrows in flight disappear.
2. Three shadows appear for 3 s, centred at 40, 160 and 280: each in front of a gap. The two fakes have a slight twitch of the eyes.
3. **The real one:** stunned 1.1 s, takes 3 more hits, roars (cannot be hit), then is **furious for 6 s** (does not vanish).
4. **A fake, or time out:** the fake you hit (both, if time runs out) bursts into 3 blades; he reappears above the ranger and throws.

### Bonus thief
The first time after 5 s, then every 20, if no other bonus is on the field, he drops a quiver, a shield or, if needed, a stone. For each bonus on the field he decides once (50%) whether to come down and
destroy it. He never uses it. Hit him while he comes down and he gives up on that bonus for good. Below height 250 he stops chasing it. The ranger can get there first.

## Boss 2: Vessara, the Weaver Mother (`js/game/vessara.js`, wave 6)
**45 hits.** She does not dodge: she takes away space and makes you choose your target.

### Entrance
A silhouette descends from the ceiling (1.8 s) → the eight green eyes light up, then the roar (2.2 s) → she shows herself: flash and announcement (1 s).
Nobody can strike. Music starts with the announcement.

### Movement
Walks left and right at 70/s (half the ranger's speed), up to 40 from where she arrived, while that point drifts back to the centre at 20/s; she stops only during the warning and the drop.
She jumps in an arc (0.5 s) only at every 20% of health lost (4 jumps), to another of the three areas, centred at 52, 160 and 268. Several thresholds passed at once make one jump. After the drop she climbs back and walks from there.
The form copied by Mimeth moves the same way (thresholds on Mimeth's health).
Between attacks there are 0.8 s plus a rest of 0.8 s (0.6 from 50%; 0.45 from 25%), then a 0.4 s warning.
Simulation after the sidestep was added (2026-12-26): wins 86 / 95 / 100%, about 50 s (before 98 / 100 / 100%, about 70 s).

### Moves by health left
| Health | Venom | Web | Eggs | Drop |
|---|---|---|---|---|
| above 75% (45–34) | 65 | 35 | - | - |
| 75–50% (33–23) | 45 | 25 | 30 | - |
| 50–25% (22–12) | 35 | 20 | 25 | 20 |
| below 25% (11–1) | 30 | 20 | 20 | 30 |

- Eggs and drop debut as soon as she passes their threshold, then they are random.
- Never the same special move twice in a row. No eggs while eggs or spiders are around; no webs while there are webs; no drop with the shield up or webs in flight.

### Attacks
- **Venom:** a big drop, 110/s, aimed. At height 240 it splits in three (145/s, ±45). Hit before that, it disappears entirely. From 25% she spits two.
- **Webs:** three at a time, each toward where the ranger is, with the rhythm of Grizzak's traps (0-1-2 or 0-1-1 s). 190/s, can be destroyed in flight. On the ground they last 4 s; within 36 of the centre your speed and rate of fire are halved. They do not wound; the magic shield cancels them.
- **Eggs:** 4 (5 from 25%), large, scattered in mid-air, 2 arrows each. After 3 s they open: an aimed drop (115/s) and a spider that climbs to her in 0.8 s.
- **Spider shield:** a half circle around her, on the ranger's side; each spider stops one arrow and dies. For 5 s acid rains: a drop every 0.7 s at a random point, 105/s.
- **Assault:** after those 5 s the rain stops and the remaining spiders set off toward the ranger, one every 1.4 s, nearest first, at 110/s. One arrow kills them; touching one wounds.
- The explosive arrow sweeps away nearby eggs and spiders.
- **Cocoon, once, from 50%:** as soon as she rests she wraps herself in silk in the middle (0.9 s) and the eggs and spiders she had give way to four eggs that hold the cocoon with their threads, 3 arrows each. They do not open: one at a time lights up for 0.4 s and spits an aimed drop (115/s), every 0.75 s. Nothing wounds her until all four are broken: then she falls and stays stunned 1.2 s. An explosive wasted on the silk comes back charged.
- **Drop:** the thread and her shadow, which spreads its legs, mark the ranger's position for 0.9 s, then she plunges to just above the barricades (0.4 s) and stays 1.4 s. After 0.6 s four drops to the sides (right under her you are safe), after 1.15 s three in the middle. Three hits while she hangs snap the thread: stunned 1.5 s. Then she climbs back: in 0.4 s after a stun, otherwise in 1 s.

## Boss 3: Kaelen, the Fallen Ranger (`js/game/kaelen.js`, wave 9)
**45 hits.** An even duel: he never dodges, but to hit him you must be in his line of fire.

### Entrance
The ranger's silhouette, seen from behind (1.7 s) → he turns, two red eyes light up, he plants an arrow in the ground in front of the ranger (1.7 s) → flash and announcement (1 s).
Nobody can strike and the planted arrow does not wound. Music starts with the announcement.

### Movement
Walks at 120/s (the ranger 140) back and forth across the ranger's line: he overshoots by 30, then returns.
After 0.6 s (0.45 from 50%; 0.3 from 25%), when in line (within 24) or at the latest after another 0.8 s, he stops, draws the bow for 0.5 s and shoots. He sets off again after 0.3 s.

### Moves by health left
| Health | Aimed | Triple | Rain | Run |
|---|---|---|---|---|
| above 75% (45–34) | 65 | 35 | - | - |
| 75–50% (33–23) | 45 | 25 | 30 | - |
| 50–25% (22–12) | 35 | 20 | 25 | 20 |
| below 25% (11–1) | 25 | 20 | 25 | 30 |

- Rain and run debut as soon as he passes their threshold, then they are random.
- Never the same special move twice in a row.

### Attacks
- **Aimed:** 270/s, like the ranger's arrows; leads your movement. From 50% a second one after 0.25 s, which aims again.
- **Triple:** three arrows in a fan (±55), 220/s.
- **Rain:** five archery targets painted on the ground, one where the ranger is; after 1 s the arrows come from above at 460/s. Barricades give cover.
- **Run:** to the far edge at 260/s, five arrows at equal distances, half of them aimed. Then 1.2 s standing, out of breath.
- **Explosive arrow:** not random. The bar above his head fills in 12 s; when full, he shoots it as soon as the current move ends. 110/s, aimed. It brings down the barricade it hits; wounds the ranger within 34. Three arrows make it burst in flight without harming the ranger; within 70 of Kaelen it takes 4 hits off him. Our explosive cancels it.

- **Storm, once, from 50%:** three times in a row he drops behind the wall (0.4 s), two rows of arrows as wide as the field come down 0.9 s apart, at 170/s, each with a gap 76 wide, and he climbs back above the last gap: whoever went through it is under him. He stays there 1.4 s, exposed, and after 0.8 s looses the triple. Each storm is 15% faster than the first. The first gap is near the ranger, then it moves by 40 to 70. The ranger's arrows break those of the rows; the rows wear the barricades, so cover does not last. His explosive does not charge meanwhile. Then he starts walking again at once.

## Boss 4: Dravok, the Black Shield (`js/game/dravok.js`, wave 12)
**60 hits** (it was 70: the duel was the longest one; Claudio, 2026-12-26). A barrier of shields circles him: break them all and he is stunned.

### Entrance
On the throne, head bowed (1.5 s) → he looks up, the slit of the helm lights (1.1 s) → stands (0.7 s) → laughs (1.9 s) → leaps onto the gallery (0.75 s) → sword to the sky: flash, announcement and shields (1.1 s).
Nobody can strike. Music starts with the announcement. The laugh (`knightLaughScore`, 1.77 s) must end within the pose.

### Barrier
- 6 shields, one turn every 3 s, 2 arrows each. Arrows pass between them and wound him.
- **All broken:** stunned 3 s, still and exposed. Then he fights without shields until the next threshold.
- **It regenerates** whole twice: at 55% (33 hits) with 6 shields, at 25% (15 hits) with 10. If he is stunned, only when the 3 s end.
- The explosive arrow bursts on the shields and breaks at most 3; if close enough it takes the usual 4 hits off Dravok.
- **The last one is closed** (Claudio, 2026-12-31): one arrow per shield, but nothing wounds him until all ten are broken; a red ring ties them. After it the stun lasts 1.5 s instead of 3. Arrows that slip between two shields bounce off.
- The two notches on the health bar mark the thresholds.

### Movement
Back and forth on the gallery: he overshoots the ranger's line by 30 and turns. 80/s, 100 from 55%, 120 from 25% (80 while the lancers are there). He keeps moving during pauses; he stands still only while preparing or delivering a blow, and when stunned.

Pause between attacks: 0.7 s (0.5 from 55%; 0.3 from 25%; 1.2 with the lancers), but 1.3 s after slashes. Warning 0.45 s; fan 0.6.

### Moves by health left
| Health | Spear | Fan | Slash | Charge | Thrown shield |
|---|---|---|---|---|---|
| above 75% (60–46) | 60 | - | 40 | - | - |
| 75–55% (45–34) | 45 | - | 25 | 30 | - |
| 55–25% (33–16) | 20 | 10 | 20 | 25 | 25 |
| 25% and below (15–1) | 20 | 10 | 20 | 30 | 20 |

- With the lancers on the field, no slashes and no charge.
- Fan, charge and thrown shield debut as soon as he passes their threshold, then they are random.
- Never the same special move twice in a row. With no shields, the spear replaces the thrown shield.

### Attacks
- **Spear:** 230/s, leads your movement. Two in a row, 0.35 s apart; each aims again.
- **Fan:** raises three spears together (0.6 s), then five fly at 230/s. The middle one aims, the others spread by 55/s: on the ground they are about 58 apart and you can pass between them.
- **Slash:** a crescent 70 wide, 180/s. Two in a row, 0.9 s apart, each toward where the ranger is when it sets off, without correcting its aim (Claudio, 2026-12-26; before, one for each barricade). Five arrows break it (the more damaged, the more it fades). The first barricade it touches stops it whole and loses two stones.
- **Charge:** the horse arrives at a gallop (0.9 s), Dravok mounts and rides to the far edge at 230/s. The hooves knock flakes of plaster and brick off the gallery every 48, one in line with the ranger (150/s): you are safe between one and the next. From 55% there and back. It only starts on a clear field.
- **Thrown shield:** he detaches the lowest shield and throws it (190/s). For 2.5 s it bounces off the edges, the ground and the tops of barricades, then returns. Broken in flight, it is lost.

### The lancer knights
At 25%, once only (if stunned, when he recovers). Dravok raises his sword (1.4 s): the eyes of the two suits of armour beside the throne light up, they leap onto the gallery and stand still at both sides, 38 from the edges. The pedestal stays in the backdrop.
- 3 arrows each (100 points for the last one); the explosive brings them down. They do not come back.
- They take turns, one every 1.5 s: a dashed line of aim from the spear marks the column where the ranger is (0.75 s), then throw a spear there that does not correct its aim.
- Mimeth does not call them.

## Boss 5: Morvane, the Graveless (`js/game/morvane.js`, wave 15)
**75 hits.** He neither walks nor dodges: he vanishes after every attack. The skulls are his shield and his weapon.

### Entrance
A gravestone on the ledge and three tolls (3 s) → the bones rise and reassemble (1.6 s) → the green eyes light up (0.9 s) → flash, announcement and skulls (1 s).
Nobody can strike. Music starts with the announcement.

### Teleport
After each attack he fades (0.3 s) and reappears at another of five points: centres 34, 160 and 286 high up, 144 and 176 lower. From each he can be hit through a gap.
A green flame shows where he will return 0.7 s early; while vanished he cannot be hit. Then he stands for 1 s (0.8 from 50%; 0.6 from 25%).

### Skulls
- Four, in front of him. They move at 40/s onto the ranger's line of fire; each stops one arrow and breaks.
- Every 10 s he summons the missing ones.

### Moves by health left
| Health | Skull flames | Wall | Vice |
|---|---|---|---|
| above 75% (75–57) | 100 | - | - |
| 75–50% (56–38) | 65 | 35 | - |
| 50–25% (37–19) | 45 | 30 | 25 |
| below 25% (18–1) | 35 | 30 | 35 |

- Wall and Vice debut as soon as he passes their threshold, then they are random. Never twice in a row, never together.

### Attacks
- **Skull flames:** 0.45 s warning, then the skulls break away and he is exposed. Each spits an aimed flame (150/s), one every 0.25 s; from 25% two each. With no skulls he throws a single one himself, at 110/s.
- **Wall of souls:** nine souls as wide as the field descend at 60/s. Two arrows on the same one open a gap. A barricade stops the souls that touch it and loses 1 in all. While the wall is above height 300 Morvane does not attack.
- **Vice:** he reappears in one of the three gaps (centres 34, 160 and 286) and a single crack opens in the ground over green fire exactly as far as the flames will reach, with the sign over each side. After 0.8 s two vortices of souls close from the edges in 1.8 s and stay 1.5 s: only the corridor 68 wide under him is safe. The skulls move to the sides and a straight flame falls every 0.6 s (0.42 from 25%; 0.96 with no skulls). It only starts on a clear field and does not touch the barricades.
  - **How many in a row** (asked by Claudio on 2026-12-26): the first time just one, to learn it; the second time two; then 1 to 3 at random. Between one and the next 1 s passes: he vanishes, the flame and two lines of lights mark the new corridor, at a different point, and it closes again at once. The skeletons get up at the end of the series.

### Skeleton archers
- Two from 50%, three from 25%. They patrol the ledge at 30/s and take turns shooting an arrow every 2 s (170/s).
- One arrow reduces them to bones. 5 s after the first one falls Morvane raises his staff for 0.8 s and revives them all: meanwhile he does not attack and the skulls move aside.
- During the Vice they collapse; they get up when it ends.

The explosive arrow sweeps away nearby skulls, souls and skeletons.

### Finale (5.6 s, nothing can wound)
The shots disappear, the skeletons collapse, the music stops. The skull remains: it lights up again in a green aura and two vortices of souls rise from the edges; then everything flickers out, the skull falls onto the ledge and crumbles. Only then comes the victory.

## Boss 6: Gorm the Mountainbreaker, the Golem (`js/game/gorm.js`, wave 18)
**120 hits** (the proposal had 60: he fell in about half a minute). Slow, huge, does not dodge: he crushes barricades, and meanwhile you take him apart piece by piece.

### Entrance
Seven boulders fall and pile up (2 s) → the runes light up (0.9 s) → the boulders join and he stands (0.8 s) → roar (1.4 s) → flash and announcement (1 s).
Nobody can strike. Music starts with the announcement.

### Arms
- Each takes 24 hits, which also count toward the 120. Right (on the left of the screen): boulder. Left: stomp.
- Break an arm: stunned 1.5 s, he loses that attack for good, and pauses shrink to 0.8 times.
- The explosive arrow takes 4 hits off the arm it touches, otherwise off the chest.

### Movement
One step of 30 after each attack. He stays over the middle gap, shifted 18 toward the standing barricade nearest the ranger, so the chest stays in range (if none are standing, he moves toward the ranger). Pause 1 s; 0.8 from 50%; 0.6 from 25%.
From 25% he comes down 14 at every attack, on a slab of rock held up by the runes; he stops with his feet at 216, above the barricades.

### Moves by health left
| Health | Boulder | Stomp | Rockslide | Core |
|---|---|---|---|---|
| above 75% (120–91) | 60 | 40 | - | - |
| 75–50% (90–61) | 40 | 30 | 30 | - |
| 50–25% (60–31) | 30 | 25 | 25 | 20 |
| 25% and below (30–1) | 25 | 20 | 25 | 30 |

- Rockslide and core debut as soon as he passes their threshold; earlier, if he has only one move left.
- A lost arm's percentage is shared among the other moves, in proportion. Never the same move three times in a row.

### Attacks
- **Boulder:** lifts it 0.7 s, then throws it aimed, 105/s. Three arrows crumble it. It stops on a barricade.
- **Stomp:** fist raised 0.9 s while its shadow, knuckles and all, grows on the ground, over the standing barricade nearest the ranger (once he has crushed one, always where the ranger is). It brings the whole barricade down until the next wave and wounds whoever is underneath. The fist stays 1.2 s at rubble height: that is the moment to hit it.
- **Rockslide:** 1.4 s of gravel falling and piling up with the sign over each side, then rocks over the whole field (260/s) except a gap 69 wide, one of the three gaps, which stays clean. It can be reached from any point. The stones of a barricade give cover.
- **Core:** opens his chest for 1.5 s; after 0.6 he throws a fan of 11 shards (125/s) with two holes. While it is open, hits to the chest count double.

## Boss 7: Mimeth, the Faceless (`js/game/mimeth.js`, wave 21)
**50 hits** (Claudio, 2026-12-31, with the masquerade; it was 60). A puppet hanging from strings: it wears the forms of the beaten bosses and uses their movement and moves. The move code is the one in their files: if it changes there, it changes here too.
The announcement and the bar say "???". The name appears only in the finale.

### Entrance
The strings come down (0.5 s) → the black silhouettes of the six bosses pass by (0.45 s each) → the puppet is lowered (0.6 s) and bows (1.1 s) → flash and "???" (1.2 s).
Nobody can strike. Music starts with the announcement.

### Forms
- The strings pull the old one up and lower the new one: 0.8 s, and that is the warning. It cannot be hit meanwhile.
- **Just lowered** it stays protected 1 s more (asked by Claudio on 2026-12-26): it flashes white, already moves and attacks, arrows bounce off without wounding it and without resetting the combo. An explosive wasted this way comes back charged. Shields and skulls can be broken.
- **9 hits cut the strings:** it falls, stunned 1.2 s, then changes. These hits count against its health too.
- **After 10 s it changes on its own:** first it turns back into the puppet and throws 5 shards in a fan (130/s, 1 to barricades). It does not interrupt an attack halfway.
- Forms never seen come first, then at random. Never the same one twice in a row. What is already in flight stays when the form changes.
- Between attacks it waits half as long as the bosses it copies (`HASTE`).

| Health | Grizzak | Vessara | Kaelen | Dravok | Morvane | Gorm |
|---|---|---|---|---|---|---|
| above 75% (50–38) | 50 | 50 | - | - | - | - |
| 75–50% (37–26) | 15 | 15 | 35 | 35 | - | - |
| 50–40% (25–21) | 10 | 10 | 15 | 15 | 25 | 25 |

| Form | Moves | Particulars |
|---|---|---|
| Grizzak | knife 60, fan 40 | dodges 40% |
| Vessara | venom 60, webs 40 | walks, and jumps every 20% |
| Kaelen | aimed 60, triple 40 | |
| Dravok | spear 60, slash 40 | 3 one-arrow shields; break them all and the strings are cut |
| Morvane | skull flames 60, wall of souls 40 | 4 skulls as a shield; vanishes only on the ledge (34, 160, 286). With the wall above height 300 it does not attack and does not change form |
| Gorm | boulder 60, stomp 40 | hits to the arms count; they do not come off |

The second move never comes twice in a row.

### Masquerade, once, at 40%
As soon as a move is over (and no wall of souls is on the field) the strings leave the stage (0.6 s) and the silhouettes of the six bosses come down one at a time, on the left, in the middle or on the right, never twice in a row in the same place. For 0.55 s each is dark and nothing touches it; then it lights up for 1.6 s: it strikes at once and again after 0.35 s, and until it goes back up it can be hit. Knives (170/s), venom (110/s), arrows (220/s), spears (230/s), soul flames (150/s), two boulders (105/s). Then the mixed forms start, with no stun.

### Mixed forms, from 40% (20–1)
One every 6 s, without shards. Here too 9 hits cut the strings.

| Form | Weight | What it does |
|---|---|---|
| Vessara and Kaelen | 34 | jumps and shoots the aimed or the triple |
| Dravok and Vessara | 33 | marches with 3 shields, spits a venom and opens the spear fan |
| Morvane and Gorm | 33 | vanishes and throws two boulders, one per hand, 0.35 s apart; half the time it then calls the wall of souls, and does not attack while it is above height 300 |

### Finale (6 s, nothing can wound)
It goes mad from one form to another (1.6 s), the strings snap, it collapses in pieces and you can read its name. Only then comes the victory.

## Boss finales (`js/game/finales.js`, drawing in `js/game/render/finales.js`)
On the last hit everything on the field disappears (shots, shields, eggs, traps, bonuses), the music stops and nothing can wound any more. Points, heart and victory come at the end. What is left of the boss is still visible during the summary. Morvane has his own, above; Nyxaroth's is described with his moves, below.

| Boss | Length | What happens |
|---|---|---|
| Grizzak | 4.8 s | His loot spills from the cloak; he bends for the crown, which slides down, and plunges. The cloak glides down and covers him. |
| Vessara | 4.6 s | The thread snaps, she falls upside down, her legs curl, the eight eyes go out one at a time; the little spiders wrap her in silk. |
| Kaelen | 4.5 s | The bow breaks; on his knees, the red eyes turn human again, he bows his head and fades. A planted arrow remains. |
| Dravok | 4.5 s | Kneeling on his sword, the slit goes dark; the warhorse arrives, lowers its head and dissolves into embers. He stays there. |
| Gorm | 4.6 s | The runes go out, the arms fall, he collapses into a heap of boulders (if on the slab, down to the ground). The core beats one last time and the gem at the centre of the backdrop cracks and goes dark. |

## Simulations
Win rates of the automatic player, with 3 hearts and, except where written, the earlier three barricades. Except in the table right below (after), the barricades still stopped the ranger's arrows and came back after 10 s. The levels are rough estimates: they serve to compare bosses and versions, not to say how often a person will win.
The automatic players differ: **the tables cannot be compared with each other**.

**Barricades that wear away** (40 duels per level, 2026-12-26). Average wounds, beginner / average / expert, before and after; same player for both, who afterwards also shoots from under cover. Script: `difficolta-boss-barricate.js`, same folder. Nyxaroth is missing: this player does not know his moves.

| Boss | Wounds before | Wounds after | Length before | after |
|---|---|---|---|---|
| Grizzak | 0.7 / 0.2 / 0.1 | 0.2 / 0.1 / 0.0 | 32–43 s | 25–33 s |
| Vessara | 1.1 / 0.8 / 0.4 | 0.9 / 0.7 / 0.2 | 46–50 s | 41–43 s |
| Kaelen | 1.6 / 0.9 / 0.5 | 1.4 / 0.8 / 0.4 | 66–89 s | 55–84 s |
| Dravok | 1.2 / 0.6 / 0.5 | 1.0 / 0.6 / 0.4 | 88–96 s | 77–82 s |
| Morvane | 1.7 / 0.6 / 0.3 | 1.5 / 0.6 / 0.3 | 74–77 s | 72–79 s |
| Gorm | 1.1 / 0.7 / 1.1 | 1.1 / 0.7 / 0.9 | 61–67 s | 56–61 s |
| Mimeth | 1.1 / 0.5 / 0.1 | 0.8 / 0.4 / 0.1 | 90–93 s | 80–83 s |

Duels are up to a quarter shorter and wounds stay the same or drop a little: Grizzak gets the easiest.

**Dodging and total guards** (60 duels per level, 2026-12-31), same player as the table above, who knows the new phases. Average wounds, beginner / average / expert.

| Boss | Wounds before | after | Length before | after | Length of the phase |
|---|---|---|---|---|---|
| Vessara | 0.9 / 0.7 / 0.1 | 0.8 / 0.5 / 0.2 | 42–47 s | 50–54 s | 9.5 s |
| Kaelen | 1.3 / 0.7 / 0.4 | 1.9 / 1.0 / 0.5 | 55–79 s | 68–91 s | 13.5 s |
| Dravok | 1.1 / 0.7 / 0.4 | 1.7 / 0.7 / 0.6 | 77–81 s | 85–89 s | 10 s |
| Mimeth | 0.9 / 0.3 / 0.1 | 0.9 / 0.4 / 0.2 | 80–85 s | 78–79 s | 13.5 s |

During the storm Kaelen loses 3 to 5 hits, during the masquerade Mimeth 5 to 6.

**Hordes with the half-strength triple** (12 games per wave, 16 waves, average player, triple always on, 2026-12-31): a wave lasts 19 s on average (from 16 to 27); 14 when one arrow was enough, about 24 without the bonus.

**Half-strength triple and two-way barricades** (40 duels per level, 2026-12-31), same player, who now shoots from the gaps. Before → after; wounds and length, beginner / average.

| Boss | Wounds before | after | Length before | after | With the triple always on |
|---|---|---|---|---|---|
| Grizzak | 0.2 / 0.1 | 0.5 / 0.2 | 33 / 30 s | 43 / 37 s | 14 → 28 s |
| Vessara | 1.0 / 0.4 | 1.4 / 0.8 | 54 / 52 s | 57 / 58 s | 20 → 38 s |
| Kaelen | 1.9 / 1.1 | 2.2 / 1.1 | 68 / 80 s | 70 / 77 s | 33 → 56 s |
| Dravok | 1.6 / 0.5 | 2.0 / 1.0 | 85 / 85 s | 89 / 96 s | 35 → 68 s |
| Morvane | 1.5 / 0.9 | 1.6 / 1.1 | 79 / 78 s | 79 / 78 s | 57 → 95 s |
| Gorm | 1.1 / 0.9 | 1.1 / 0.7 | 56 / 57 s | 59 / 64 s | 27 → 51 s |
| Mimeth | 0.9 / 0.4 | 1.2 / 0.5 | 80 / 79 s | 82 / 84 s | 40 → 75 s |

The last column (20 duels, average) keeps the bonus on for the whole duel: a limit case, to see how strong it is. Nyxaroth is missing.

**All bosses together** (2026-12-26, two barricades, rules of then). This is the table to compare them: the same player for all, who knows every move. Script: `difficolta-boss.js` in the project files, folder `simulazione`.
The duel is played to the end counting wounds; with 3 hearts you win with fewer than 3. The index is the average number of wounds over the three levels and over two ways of seeing shots (200 and 100 duels per level). Wins: first / second way. Length: medians, without entrance or finale.

| Boss | Index | Beginner | Average | Expert | Length |
|---|---|---|---|---|---|
| Grizzak | 0.5 | 99 / 88% | 99 / 100% | 100 / 100% | 35–43 s |
| Vessara | 0.5 | 96 / 97% | 99 / 99% | 99 / 99% | 67–74 s |
| Kaelen | 1.1 | 81 / 84% | 93 / 91% | 97 / 89% | 57–79 s |
| Dravok | 1.2 | 85 / 58% | 98 / 86% | 99 / 85% | 95–110 s |
| Morvane | 1.1 | 70 / 81% | 95 / 83% | 99 / 95% | 76–83 s |
| Gorm | 1.1 | 91 / 77% | 96 / 83% | 97 / 95% | 62–63 s |
| Mimeth | 0.2 | 99 / 100% | 100 / 100% | 100 / 99% | 61–66 s |

Kaelen, Dravok, Morvane and Gorm are on a par: their order changes with the way of seeing shots. Mimeth is the easiest in both: for 29% of the duel it is changing form or stunned.

**After the tweaks** (Claudio, 2026-12-26; only 40 duels per level and way, with the fairy): index of Vessara 0.7, Dravok 1.1 (80–95 s), Mimeth 0.6 (94–100 s).

**The four bosses together** (250 duels per level, 2026-12-25). Length: median of the wins, entrance excluded.

| Boss | Beginner | Average | Expert | Length |
|---|---|---|---|---|
| Grizzak | 88% | 97% | 98% | 33–39 s |
| Vessara | 78% | 91% | 94% | 74–76 s |
| Kaelen | 78% | 80% | 93% | 66–91 s |
| Dravok | 99% | 98% | 99% | 58–60 s |

Grizzak giving up on the bonus does not change difficulty measurably (without it: 90, 94 and 95%).

**Earlier player, without Grizzak** (150 duels per level). On Dravok the result is very different: his difficulty must be judged by hand.

| Boss | Beginner | Average | Expert | Length |
|---|---|---|---|---|
| Vessara | 66% | 82% | 84% | 60–70 s |
| Kaelen | 75% | 81% | 87% | 50–90 s |
| Dravok | 81% | 75% | 94% | 65–75 s |

**Morvane** (150 duels per level, 2026-12-26), with a third automatic player that knows the wall and the Vice. For comparison, the same player on Dravok (100 duels).

| Boss | Beginner | Average | Expert | Mean length |
|---|---|---|---|---|
| Morvane | 72% | 69% | 73% | 79–80 s |
| Dravok | 97% | 100% | 100% | 65–67 s |

Almost half of the wounds come from the wall of souls. Slowing it down makes it harder, because it overlaps the next attack.

**Gorm** (250 duels per level, 2026-12-26), with the player of the first table who also knows boulders, stomp and rockslide.

| Play style | Beginner | Average | Expert | Length |
|---|---|---|---|---|
| Arms first | 85% | 92% | 98% | 56–57 s |
| Always the chest | 80% | 89% | 96% | 47 s |

Almost all wounds come from the stomp.

**Mimeth** (120 duels per level, 2026-12-26), with the player of the first table who also knows boulders, stomp and wall. Length without the finale. The same player wins 97–100% against Dravok.

| Boss | Beginner | Average | Expert | Length |
|---|---|---|---|---|
| Mimeth | 92% | 95% | 97% | 68–71 s |

**Strengthened Dravok** (150 duels per level, 2026-12-26), same player as for Mimeth: stun from 5 to 3 s, two spears, slashes that bring down barricades with 2 s of breathing room. Kaelen with the same player: 79, 86 and 86%.

| Dravok | Beginner | Average | Expert | Length |
|---|---|---|---|---|
| Before | 99% | 97% | 99% | 63–64 s |
| Without fan, lancers and new pace | 99% | 98% | 98% | 65–69 s |
| Now (150 duels) | 69% | 82% | 89% | 98–104 s |

With the new pace duels last longer because the automatic player misses him more often: by hand it may differ. Hearts lost on average: 1.1, 0.7 and 0.3.

With three slashes in a row toward the ranger, followed by spears, the beginner dropped to 69%: too much for Claudio, who tried it.

**Two barricades 60 wide instead of three of 36** (60 duels per level, 2026-12-26, same player as for Mimeth): wins before → after. With so few duels only gaps over 10 points count. Morvane is missing: this player does not know the wall of souls.

| Boss | Beginner | Average | Expert |
|---|---|---|---|
| Grizzak | 87 → 97% | 92 → 98% | 100 → 98% |
| Vessara | 77 → 88% | 83 → 98% | 92 → 98% |
| Kaelen | 88 → 80% | 85 → 82% | 88 → 72% |
| Dravok | 98 → 93% | 98 → 98% | 98 → 97% |
| Gorm | 72 → 78% | 82 → 93% | 90 → 88% |
| Mimeth | 97 → 98% | 98 → 95% | 98 → 97% |

## Music (`js/music/`)
All synthesised: public-domain pieces and original themes. It is silent during boss entrances and speeds up with the horde or as a boss loses health.

| Where | Piece |
|---|---|
| Title screen | "The ranger's march" (`TITLE_THEME` in `theme.js`), chosen by Claudio on 2026-12-26 |
| Waves, in rotation | `march`, `ruins`, `greensleeves` |
| Grizzak | `ruins` |
| Vessara | `march` |
| Kaelen | `fallen` (provisional) |
| Dravok | `throne` (provisional) |
| Morvane | `dies` |
| Gorm | `king` |
| Mimeth | `clown`, chosen by Claudio on 2026-12-26 |
| Nyxaroth | `king`, borrowed from Gorm (provisional) |

`clown` has a band of its own (`js/music/circus.js`): out-of-tune reeds, oom-pah, a wobbling tape. The drums get denser at 50 and 25% health. When the strings are cut, the piece drops seven semitones and climbs back before the stun ends.

Title screen: the theme has an intro that does not repeat, then loops; it starts over at every return to the menu. Browsers keep the page mute until the first touch: if so, the first touch starts the theme and the second starts the game (`wakeTitle`).

Notes are prepared 1 s ahead, so a momentary freeze of the phone leaves no holes.

## Sounds (`js/core/audio.js`, `js/core/chip.js`, `js/core/beast.js`)
- Short effects: `playSound`, one oscillator. Boss voices: `chipSteps`, which imitates the NES chip (two square waves, a triangle, a noise). Nyxaroth's: `beastSteps`, in the manner of the SNES (moving filters, 16 kHz, 8 bits, short echo): Claudio rejected the chip ones on 2026-12-26 and asked for a roar halfway between "Titan" and "Predator" and a burst of fire halfway between "Flamethrower" and "Dragon's breath"; both approved by him the same day.
- Voices in the game: Grizzak's laugh (`playLaugh`), Vessara's roar (`playRoar`), Dravok's laugh (`playKnightLaugh`), the toll for Morvane (`playToll`), Gorm's roar (`playGolemRoar`), Nyxaroth's roar, breath and fireballs (`playDragonRoar`, `playBlaze`, `playPuff`). Kaelen has none of his own.

## Boss 8: Nyxaroth, the Wing of Night (`js/game/nyxaroth.js`)
**48 hits of armour, then 90 of health.** Does not dodge. The only boss with real armour, which breaks piece by piece (Claudio). Every attack is announced. Drawing in `js/art/nyxaroth.js`, in layers (wings, tail, body, head) painted on first use; shards in `js/art/shards.js`, the fire on the screen in `js/art/blaze.js`.

**Agreed with Claudio (2026-12-26):** armour that falls apart under the hits; damage only where there is no armour; half damage on the wings; first phase standing still on a column at the centre of the arena; without armour he flies and lets out all his fury; in flight the wings beat and the hind legs are stretched; the tail hangs behind him, never to one side, and swings like a pendulum (seated it shows on either side of the column); legs close together, one paw more bent than the other, both seated and in flight (in flight the bent one comes forward, knee toward us; the arms are both folded against the chest). When he draws breath the glow climbs in one go from the belly to the throat, plate by plate, and reaches the mouth last. His roars shake the arena: no rings of air. The rest is Claude's proposal, still to be tried by Claudio.

- **Revised by Claudio after reading the rules (2026-12-26):** one armour bar, thin and grey under the health, that any arrow lowers wherever it lands; the second phase starts when it is empty. Lava jets from half health, easier to see coming. Before the darkness the eggs open and the young help him. (Before: four pieces with their own hits.)
- **Entrance:** the music stops, a shadow of wings crosses the field twice; he lands on the column, closes the wings and roars. Then announcement and music. Nobody can strike.
- **Skipping** (Claudio, 2026-12-26): once seen whole, the entrance and the wrath can each be cut with the shot (`SCENES_SEEN`, kept in the browser); a line at the bottom says so. Whoever was already shooting must let go first.
- **The throat rule, valid throughout:** while he charges the breath, belly and throat glow; arrows on the chest count double.

#### Phase 1: the column
He does not move. **Armour: 48 hits, a single reserve** (Claudio asked for more on 2026-12-26; it was 32). Every arrow that touches him, folded wings included, lowers it by one and keeps the combo; his health cannot go down yet. The explosive arrow takes 4.
- Every 12 hits a piece falls, in this order (Claudio): helm, one shoulder with its greave, the other, breastplate. From the first arrow all of them crack little by little, the next to fall faster than the others; then the piece breaks into shards and the shards crumble into grains (Claudio: no piece may fall whole or split in two).
- **A heart back** when the armour is finished, only to whoever has 1 or 2 (Claudio, 2026-12-26).
- **The wrath (asked by Claudio, about 5.5 s, nobody can strike):** when the armour is finished. His health is still full. Arrows in flight vanish and the ranger cannot shoot. He lowers his head on his bare chest, roars with open wings while the arena shakes, draws in his breath with belly and throat glowing, and spits fire at the screen, with its own burst of sound: wreaths of flame tongues, drawn one by one, born in the throat and growing until they fill it (a single blaze with all its licks climbing was tried and rejected: it did not come at us). The tongues part from the centre and he is in flight; under him the column cracks and collapses block by block into the lava.
- Pauses 1 s. Fireballs 55, breath 45.

#### Phase 2: the fury
Flies in a wide figure eight, wings beating (six frames). Body full damage, wings half. Pauses 0.7 s; 0.5 in the dark.

| Health | Fireballs | Breath | Wind | Dive | Lava jets |
|---|---|---|---|---|---|
| 90–46 | 30 | 25 | 20 | 25 | |
| 45–1 | 25 | 25 | 10 | 20 | 20 |

- **The young, at 70 hits** (Claudio, 2026-12-26; it was 60: too many new things in 15 seconds)**:** he roars and three eggs of the nest open, one after the other (2 s). Three wyrmlings, 2 hits each, hover at height 224, in the way of the arrows, and each spits an aimed ember every 3.6 s; their jaws glow 0.6 s before. Only once per duel; the explosive arrow burns those nearby; they vanish with him.
- **Lava jets, from 45 hits:** they debut at once.
- Wind debuts right after the take-off, then the dive. Never the same move twice in a row, except fireballs.
- **Darkness, from 30 hits to the end:** the crater goes dark; eyes, throat, fire and the cracks in the eggs of the nest remain, and his silhouette for an instant when he is hit. Ranger, barricades, shots and warnings are always visible: the standing stones have a pale halo, and rubble shows where one has fallen. Of the young, only the eyes (Claudio). The explosive arrow lights everything for 2 s.

#### Attacks
| Move | What it does | To barricades |
|---|---|---|
| Fireballs | three in sequence, aimed, 130/s; where they land the ground burns 1.5 s, 24 wide. An arrow puts them out | 2 each |
| Breath | inhales 1.2 s turning his head to the starting side, then a column of fire sweeps three quarters of the field at 100/s (120 in flight). The stones still up shelter; through the holes it wounds | 4, once per sweep |
| Lava jets (from half health) | he slams his wings down: three jets, 0.6 s apart, each where the ranger is. For 1.2 s the lane lights up to the sky between two dashed lines, with a sign above the barricades, and the ground swells and boils; then the lava erupts for 0.8 s and thins out in 0.45 s without wounding | 0 |
| Wind (flight only) | for 2.5 s pushes the ranger sideways (60/s) and bends his arrows, while about twenty embers fall (one every 0.13 s, 190/s, drifting 95/s with the wind; Claudio, 2026-12-26: they were few and slow) | 0.5 per ember |
| Dive (flight only) | leaves the screen, his shadow warns for 1 s, then he swoops where the ranger was. Then he glides 1.5 s without attacking | the stones touched |

**One alarm for the whole game (Claudio, 2026-12-26, `js/game/alarm.js`):** every trap and every attack aimed at a spot has an exclamation mark above the place, over the barricades. It goes from yellow to red faster and faster (from 3 to 16 changes a second) and is red when it strikes. Used by Grizzak's traps, Vessara's drop, Kaelen's rain, Dravok's lancers, Morvane's Vice, Gorm's fist and rockslide, Nyxaroth's geysers, dive and breath, the crossbowman and the wyrmling's breath. The drawing on the ground belongs to each attack, all chosen by Claudio (closed on 2026-12-27):

| Attack | Its mark |
|---|---|
| Grizzak's traps | broken ground, the blades poking out |
| Vessara's drop | the spider's shadow |
| Kaelen's rain | archery targets |
| Dravok's lancers, crossbowmen | dashed line of aim (`drawAimLine`) |
| Morvane's Vice | one thin crack that opens over green fire, as far as the flames will reach |
| Gorm's fist | the shadow of the fist |
| Gorm's rockslide | gravel that piles up; the gap stays clean |
| Nyxaroth's jets | lane lit up to the sky between dashed lines (steam, lava thread and cinders rejected) |
| Nyxaroth's dive | the dragon's shadow |
| Nyxaroth's breath, wyrmlings | the ground heats up (`drawScorch`) |
| Monsters of the hordes | a rim around whoever is about to attack |

**Who is about to attack (Claudio, 2026-12-27, `drawWindups`):** in the hordes slingers, macemen, archers, crystal golems, boulders, Mimeth's copies and eggs all warn the same way: a rim around the monster in the colours of the alarm, yellow to red faster and faster.

**One fire for the whole game (Claudio, 2026-12-26):** every fire shot is a comet and every breath the same flame, all in `js/art/flames.js`: the shots of the hordes in every wave, the wyrmling's column in waves 22-23 (it leaves its jaws and bends down onto the marked strip), Nyxaroth's own. The green fire of Morvane and of his archers stays apart: it is made of souls.

**No shot is a plain ball (Claudio, 2026-12-27, `js/art/items.js`):** what falls turns over as it does: squared rocks in Gorm's rockslide, flakes of plaster and brick under Dravok's horse, small stones from the goblins' slings. Venom is a drop with its tail.

**Look of the attacks (Claudio, 2026-12-26):** fireballs are comets with three tongues streaming behind, slanting the way they fly, and the wind's embers are small ones (`js/art/flames.js`); the burning ground is a pool of melted earth with hooked flames that catch and die out; the jets are geysers (`js/art/lava.js`): lava runs over a mound of earth and shoots up to the sky in climbing gobs, in one mass with its foot and as wide as the lane that wounds, the same width all the way; at the end it gets thinner until it is gone. Rejected: trickles running down, a stem that frays at the top, twisted strands, glossy lava with bubbles. The dive has its own pose: wings gathered and both paws thrown forward with the claws open, wings wide over the prey, then hard beats to climb back; he leans along the way. On the ground his shadow (neck, horns, wings, curled tail) grows as wide as the blow, its rim in the colours of the alarm; the claws leave hot furrows, only to look at. The breath leaves the jaws narrow and opens on the way down, with tongues of flame running along its edges; it breaks on the ground or on the barricade, and leaves the ground black for 1.4 s, harmless. Its warning: the whole stretch it will sweep heats up from the edge where it starts, as for the wyrmlings, with a sign there. The wyrmlings spit the same small comets as the hordes.

**Finale (asked by Claudio, about 9 s, nothing can wound):** he backs away, smaller in the distance; tries to light the fire in his chest, but it flickers and dies in puffs of smoke; roars in pain; slumps with his eyes closed and falls into the lava behind the nest, which rises in a crown. Then dawn breaks: the colours of the night sky change into those of the morning.

If the duel drags, the first lever is the hits of the armour, then the health.

**Automatic player** (2026-12-26, 100 duels per level; `simulazione-nyxaroth.js` in the project files): wins 53% as a beginner, 72% average, 74% expert, about 80 s, before the embers were thickened (after: about 8–17 points fewer for average players in `profili-nyxaroth.js`), wrath included, entrance excluded: the hardest boss.
