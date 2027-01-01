# Fantasy Invaders

A wave shooter in 16-bit pixel art: a lone ranger with a crossbow against the hordes that pour out of the mountains, all the way to the dragon that sent them. No libraries at run time: written in TypeScript, so build it once (`npm install`, `npm run build`), then open `index.html` in a browser.

**Play:** https://cdefrancesco87.github.io/fantasy-invaders/

![The title screen: the ranger resting by the fire in the woods at night](images/title-screen.png)

## The legend

Nobody in the valley remembers when the mountain last smoked. Then, one autumn, the volcano at the end of the world woke, and something with black wings rose out of its crater. Nyxaroth, the Wing of Night, did not come down itself. It sent its servants instead, and they came wave after wave, burning, stealing and dragging the dead out of their graves.

The lords hid behind their walls. The knights' order broke. Of the rangers who guarded the forest roads, only one is left: an old veteran in a worn green cloak, with a crossbow on his knees and a fire that he keeps small, so it cannot be seen from far away.

Tonight he puts the fire out. The road to the volcano runs through the thieves' woods, under the spiders' mountain, across the burnt fields, through a fallen castle, a graveyard that will not stay quiet, a living mountain and a lake of mirrors. Eight masters stand along it. He means to meet every one of them.

## How to play

You are the ranger at the bottom of the field. Monsters come down in rows, shooting as they go: move left and right, shoot upward, and do not let them reach you.

- **24 waves.** Every boss's land has two waves of monsters, then the boss itself in its lair (waves 3, 6, 9, 12, 15, 18, 21 and 24). Beat the last one and you win.
- **Hearts.** You start with 3 and can hold up to 5. A hit costs one heart and gives you 2 seconds of invulnerability. You also lose if a horde comes down to your height.
- **After a boss** you always have at least 3 hearts again. With 3 or 4 you gain one, and with 5 you get 500 points instead.
- **Barricades.** Two stone barricades stand just above you. They stop your arrows as well as enemy shots: every hit wears away the stone it lands on, until there is a hole. Shoot from the gaps, or open a hole of your own. What is broken comes back only at the next wave.
- **Points.** 30 for each monster. The combo multiplies everything (see below), and every wave pays a bonus at the end.
- **Saving.** The game saves by itself at the end of every wave: **Continue** on the title screen picks it up. If you fall, you restart from the wave after the last boss you beat, with 3 hearts and the score you had then. Attempts are unlimited.
- **Languages.** Italian and English, with L or the IT/EN button on the title screen.

### Controls

| Action | Keyboard | Phone |
|---|---|---|
| Move | ◀ ▶ or A / D | drag a finger |
| Shoot | Space, ▲, W or Enter | shoots by itself while you drag, or 🏹 |
| Explosive arrow | B, ▼ or S | 💣 |
| Pause | P | ❚❚ |
| Music on and off | M | ♫ |
| Title screen | Esc | ☰ |

## Power-ups: a short tutorial

### Catching a bonus
Now and then a monster drops a bonus as it dies, and every boss drops one when it is down to half health. The bonus slides into the nearest gap between the barricades and floats down slowly. **To take it, walk under it or hit it with an arrow.** Catching it with an arrow is often safer than running into the open.

| Bonus | What it does | How long |
|---|---|---|
| 🏹 **Triple arrow** (a quiver) | Every shot fires three arrows in a fan, up to 9 in the air. Each arrow counts half: a monster takes two. Your combo breaks only if all three miss. | 10 s |
| 🛡 **Magic shield** | Nothing can wound you. It also clears Vessara's webs off you. | 8 s |
| 🪨 **Stone** | Rebuilds every barricade at once. It only drops when one of them is worn. | at once |

The same bonus never falls twice within 25 seconds, and none falls while its effect is already active. Watch out for Grizzak, the Thief King: he loves bonuses as much as you do.

### The explosive arrow
Every arrow that hits a target, a boss included, charges the explosive arrow. After **30 hits** the bar at the top says *Explosive ready*. Press **B** (or 💣) to fire it.

- It bursts in a wide circle and wipes **every enemy shot on the field**, not only the nearby ones.
- It takes 4 hits off a boss, and it sweeps away eggs, small spiders, skulls, souls and shields close to where it bursts.
- Use it to get out of trouble: when a fan of blades or a rain of flames leaves you no gap, one explosive arrow clears the whole field.
- Shooting it at nothing is not a waste of time, but it is a waste of 30 hits. If it bursts while Grizzak is vanishing or roaring, you get the charge back.

### The combo
Hit something with every shot and the multiplier grows:

| Hits in a row | 5 | 10 | 20 | 30 | 50 |
|---|---|---|---|---|---|
| Multiplier | ×2 | ×3 | ×4 | ×5 | ×6 |

An arrow that misses resets the combo, and so does being hit. Shooting down enemy shots counts as a hit, so with the right rhythm the combo survives even a boss fight.

### Visitors
- **The heart fairy** flies along the top of the field, above the monsters and the bosses. **Hit it and you get a heart back.** It shows up more often the fewer hearts you have (never with 4 or 5). If it flies away it returns, but only one fairy per wave can be caught.
- **The golden beetle** crosses the field from right to left, halfway down, in about one wave out of three. **Every arrow that hits it is worth 100 points**, times the combo. It is the fastest way to raise your score: let it pass with a ×6 combo going and you will see.

<h2 align="center"><img src="images/bosses/the-eight-masters.png" height="68" alt="The eight masters" /></h2>

<p align="center"><em>Eight masters guard the road to the volcano. Each one waits in its lair at the end of its land, after two waves of its servants.</em></p>

<table width="100%">
<tr><th colspan="2"><br /><img src="images/bosses/name-grizzak.png" height="52" alt="Grizzak" /><br />⚜ <em>the Thief King</em> ⚜<br /><sub>I · ⚔ wave 3 · ❤ 30 hits</sub><br /><br /></th></tr>
<tr>
<td width="340" valign="top"><img src="images/bosses/grizzak.gif" width="340" alt="Grizzak, a hooded goblin king in a black cloak, appears on the walkway of his village and throws his knives" /></td>
<td valign="top">

*The path, the woods, the village of thieves and assassins.*

Grizzak was a highway robber who never let go of anything he stole, and in the end he stole a crown, too. When the dragon's servants came he did not fight them. He sold them the roads. Now he rules a village of cutthroats in the woods, laughs from the rooftops and throws knives with both hands.

He dodges most arrows: shoot when he is busy, not when he is watching you. Later he wraps himself in his cloak and throws fans of blades, splits into **three shadows** (only one is real, and the fakes have twitching eyes), sets traps under your feet and hides behind his own men. And he is a thief to the end: he drops bonuses only to come down and **destroy the ones you have not caught yet**. Hit him on the way down and he gives up.

</td>
</tr>
<tr><th colspan="2"><br /><img src="images/bosses/name-vessara.png" height="52" alt="Vessara" /><br />⚜ <em>the Weaver Mother</em> ⚜<br /><sub>II · ⚔ wave 6 · ❤ 45 hits</sub><br /><br /></th></tr>
<tr>
<td valign="top">

*The cavern, the tunnel, the grotto.*

Under the mountain lives the spider that every spider in the valley comes from. Vessara has eight green eyes and a patience older than the mountain itself. She is in no hurry. She only takes away the space you have.

She spits venom that splits in three, throws **webs** that halve your speed and your rate of fire, and lays eggs that hatch into spiders. Behind a ring of spiders she brings down acid rain, and then the spiders come for you. When she drops on her thread, three hits **snap it** and leave her stunned. Right under her, during the drop, is the safest place on the field.

</td>
<td width="340" valign="top"><img src="images/bosses/vessara.gif" width="340" alt="Vessara, a giant spider with a pale face and eight green eyes, comes down on her web in the grotto" /></td>
</tr>
<tr><th colspan="2"><br /><img src="images/bosses/name-kaelen.png" height="52" alt="Kaelen" /><br />⚜ <em>the Fallen Ranger</em> ⚜<br /><sub>III · ⚔ wave 9 · ❤ 45 hits</sub><br /><br /></th></tr>
<tr>
<td width="340" valign="top"><img src="images/bosses/kaelen.gif" width="340" alt="Kaelen, a ranger with red eyes, turns on the castle walls and draws his bow" /></td>
<td valign="top">

*The cave exit, the burnt fields, the castle walls.*

He wears the same cloak as you, carries the same bow, and was once the best of the rangers. He went after the dragon alone, years ago. Something came back. His eyes are red now, and the arrow he plants at your feet is a greeting between old comrades.

Kaelen never dodges, but he shoots back as well as you do: to hit him you have to stand in his line of fire. He fires aimed arrows, fans of three, rains of arrows from the sky (stay under a barricade) and runs across the field shooting as he goes. Watch the bar above his head: when it fills he fires his own **explosive arrow**, which flattens a barricade. Three of your arrows make it burst in the air, and if it bursts near him it costs him dearly.

</td>
</tr>
<tr><th colspan="2"><br /><img src="images/bosses/name-dravok.png" height="52" alt="Dravok" /><br />⚜ <em>the Black Shield</em> ⚜<br /><sub>IV · ⚔ wave 12 · ❤ 60 hits</sub><br /><br /></th></tr>
<tr>
<td valign="top">

*The castle courtyard, the hall of armour, the throne room.*

The castle fell, but its last knight never left the throne room. Dravok swore to defend the throne whoever sat on it, and the dragon took the oath at its word. Six shields circle him like a wall that will not break.

Arrows pass **between** the shields: aim for the gaps, or break all the shields to leave him stunned. The barrier comes back at 55% and at 25% of his health. He throws spears, sends two **crescents** after you, one after the other,, charges on his warhorse kicking up stones and throws his own shield, which bounces around the field. At the end he wakes the two **lancer knights** beside the throne.

</td>
<td width="340" valign="top"><img src="images/bosses/dravok.gif" width="340" alt="Dravok, a knight in black armour, rises from the throne, leaps onto the gallery and raises his ring of shields" /></td>
</tr>
<tr><th colspan="2"><br /><img src="images/bosses/name-morvane.png" height="52" alt="Morvane" /><br />⚜ <em>the Graveless</em> ⚜<br /><sub>V · ⚔ wave 15 · ❤ 75 hits</sub><br /><br /></th></tr>
<tr>
<td width="340" valign="top"><img src="images/bosses/morvane.gif" width="340" alt="Morvane, a crowned skeleton king, rises from his grave in the crypt with green flames and floating skulls" /></td>
<td valign="top">

*The graveyard, the ruined chapel, the crypt.*

A king of the old days, buried with his crown, who would not stay buried. Death refused him, so he decided to refuse it to everyone else. He comes out of the ground at the toll of a bell, with four skulls floating in front of him that serve him as shield and as weapon.

He never walks: he **vanishes after every attack** and reappears elsewhere, with a green flame showing where he will come back. His skulls catch your arrows, then fly off to spit flames, and that is when he is open. He sends down a **wall of souls** as wide as the field (two arrows on the same soul open a gap) and closes you in a vice of vortices where only the corridor under him is safe. Skeleton archers keep getting up as long as he lives.

</td>
</tr>
<tr><th colspan="2"><br /><img src="images/bosses/name-gorm.png" height="52" alt="Gorm" /><br />⚜ <em>the Mountainbreaker</em> ⚜<br /><sub>VI · ⚔ wave 18 · ❤ 120 hits</sub><br /><br /></th></tr>
<tr>
<td valign="top">

*The stone quarry, the mine, the heart of the mountain.*

The miners dug too deep and found the mountain's heart: a gem, and around it a guardian of boulders held together by runes. Gorm is slow, huge and does not dodge. He does not have to. He breaks barricades as if they were bread.

Take him apart piece by piece: each **arm** takes 24 hits, and losing one costs him that attack for good. The right arm throws boulders, the left one **stomps** the barricade nearest to you: when the fist comes down, get out of its shadow, then hit it while it rests on the rubble. He brings down rockslides with a single gap marked in blue, and opens his chest to throw shards. While the core is open, every hit counts double.

</td>
<td width="340" valign="top"><img src="images/bosses/gorm.gif" width="340" alt="Gorm, a golem of boulders bound by blue runes, assembles himself in the heart of the mountain and throws a boulder" /></td>
</tr>
<tr><th colspan="2"><br /><img src="images/bosses/name-mimeth.png" height="60" alt="Mimeth" /><br />⚜ <em>the Faceless</em> ⚜<br /><sub>VII · ⚔ wave 21 · ❤ 50 hits</sub><br /><br /></th></tr>
<tr>
<td width="340" valign="top"><img src="images/bosses/mimeth.gif" width="340" alt="Mimeth, a jester puppet on strings, bows in the cave of mirrors and starts wearing the forms of the other bosses" /></td>
<td valign="top">

*The snowy pass, the frozen lake, the cave of mirrors.*

At the bottom of the cave of mirrors hangs a jester puppet with a blank face. It has no name: the game calls it only **???** until the end. Whoever made it is gone. The strings are still moving.

Mimeth **wears the forms of the six masters you have beaten**, with their moves, and changes form every few seconds. Right after a change it flashes white and arrows bounce off it, so wait one moment. Nine hits **cut its strings** and send it crashing down. From 40% of its health it mixes two forms at once. Its hordes are copies, too: monsters that fire back the arrows you shot a moment ago.

</td>
</tr>
<tr><th colspan="2"><br /><img src="images/bosses/name-nyxaroth.png" height="60" alt="Nyxaroth" /><br />⚜ <em>the Wing of Night</em> ⚜<br /><sub>VIII · ⚔ wave 24 · ❤ 90 hits</sub><br /><br /></th></tr>
<tr>
<td valign="top">

*The slopes of the volcano, the bridge over the lava, the crater.*

The end of the road. The dragon waits on a column over the lava, the only master in real **armour**: wear it down arrow by arrow, wherever they land, and watch it go to pieces. When it all falls, so does his patience. He fills the sky with fire and takes flight, dives on you and raises a wind that bends your arrows. Then the eggs in his nest hatch, and jets of lava burst from the ground under your feet. While he draws breath his throat glows, and arrows on his chest **count double**. When he is badly wounded, the night swallows everything: only his eyes stay visible, and your explosive arrow is the only light left. Bring him down and the sun rises over the valley again.

</td>
<td width="340" valign="top"><img src="images/bosses/nyxaroth.gif" width="340" alt="Nyxaroth, a black dragon in steel armour, lands on a column in the volcano crater, roars and attacks" /></td>
</tr>
</table>

<p align="center"><sub>Every picture is taken from the game itself: the boss's entrance and its first moves, in the frame of the title-screen panels.</sub></p>

## Development
- **Try a wave:** open `index.html?wave=6` to start from it, for example a boss (3, 6, 9, 12, 15, 18, 21, 24). The record and the saved game are not touched.
- **Build:** `npm run build` compiles `src/` into `js/` (not in git), which the page loads; the types are checked there. `npm test`, `npm run lint` and `npm run play` build first.
- **Checks:** `npm install` once, then `npm test` (Node's test runner) and `npm run lint` (ESLint and Prettier; `npm run format` fixes the formatting). `npm run play` plays all 24 waves (`npm run play -- 4 5`: only those) in a real Chrome and reports any error, drawings included (`CHROME=<path>` if it is not `google-chrome`). GitHub Actions runs all three on every push and pull request.
- **Rules and numbers:** [docs/mechanics.md](docs/mechanics.md).
- **What changed, day by day:** [CHANGELOG.md](CHANGELOG.md).
- **Code:** `src/game/` rules, `src/art/` sprites and backdrops, `src/music/` music, `src/core/` engine, `src/ui/` screens and controls, `src/models/` the types ([docs/models.md](docs/models.md)).
- **Publishing:** the site is served by GitHub Pages from the `published` branch. `tools/publish.sh` starts the Publish workflow: it runs the checks on `main` and, only if they pass, rebuilds `published` as `main` plus one commit that stamps the version. Only that workflow can write to `published` (a ruleset that lets through only its deploy key). An open page reloads by itself on the title screen or between waves (`src/ui/refresh.ts`).
- **Link preview:** `index.html` carries Open Graph tags, so a pasted link shows the title screen. The two pictures in `images/` (`preview.png` in Italian for the link, `title-screen.png` in English for this page) are taken with `tools/preview.sh`, which needs Google Chrome: run it again when the title screen changes.
- **Boss pictures:** the GIFs and the gothic names in `images/bosses/` come from the real game: `tools/boss-gif.sh` (all of them) or `tools/boss-gif.sh gorm` (one), with Google Chrome, ffmpeg and ImageMagick. `tools/capture.mjs` runs the game on a fake clock and saves frames: handy for any GIF of a visual change.
- **History:** linear, with no merge commits. Rebase a branch onto `main` and merge it with `--ff-only`. `main` cannot be force-pushed or deleted.

The sprites are drawn pixel by pixel from code (`src/core/sculpt.ts`) and the sounds are synthesised like on the NES (`src/core/chip.ts`) and, for the dragon, the SNES (`src/core/beast.ts`). Engine taken from [xmas-games-2026](https://github.com/cdefrancesco87/xmas-games-2026). Jersey 10 and Jacquard 24 fonts (SIL OFL licence, in `fonts/`).
