# Models: one shape for every kind of thing

The sources are TypeScript, in `src/`; `npm run build` compiles them into `js/`, which the page loads. The files are plain scripts that share their globals, without modules, so that `index.html` still opens with a double click after the build. The types live in `src/models/` and disappear when compiled.

| Thing                           | Model                                          | Sheet: what is the same for all of its kind | List of sheets             |
| ------------------------------- | ---------------------------------------------- | ------------------------------------------- | -------------------------- |
| Boss                            | `Boss` (`BossBase` and the state of each boss) | `BossSheet`, `BossView`                     | `BOSSES`, `BOSS_VIEWS`     |
| Single monster                  | `Foe`, `Stray` once it leaves the rows         | in the horde it belongs to                  | `FOE_ART` for the drawings |
| Horde                           | the array `foes`                               | `HordeSheet`, `HordeView`                   | `HORDES`, `HORDE_VIEWS`    |
| Enemy shot                      | `Projectile`                                   | `ProjectileSheet`                           | `PROJECTILES`              |
| Ranger's arrow                  | `Shot`                                         |                                             |                            |
| Bonus                           | `PowerUp`                                      | `PowerUpSheet`                              | `POWER_UPS`                |
| Fairy, beetle                   | `Passer`                                       | `PasserSheet`                               | `PASSERS`                  |
| Mark on the ground that strikes | `Trap`                                         | `TrapSheet`                                 |                            |
| Who fights beside a boss        | `Guard`, `Imp`, `Minion`                       |                                             |                            |

## Rules

- A new thing of a kind is a new sheet, never a new check in the shared files.
- No `any`, no `@ts-ignore`, no `!` where a check is due. A cast (`as`) needs a comment that says why it is true.
- `boss` is typed as always present: its own code runs only with it on the field. Whoever may run without it asks first, `if (boss)`. This is the one place where the compiler does not help.
- Poses and moves are lists of names (`GrizzakPose`, `VessaraMove`…): a misspelt one does not compile.
- Every step of a pose has the same shape, `PoseStep`: `(dt, was)`, where `was` is the clock before the frame, for `passes(was, at)`.
- Flags are booleans, never `1`.
- Every horde has `drop`: what is being prepared stops when the ranger is hit.
