# Fantasy Invaders: design

> Starting document of 2026-12-24, kept as history. The game has changed: for the current state see `docs/mechanics.md`.

**Intent:** a game built like "Krampus Night", with a fantasy theme. A ranger shoots arrows at hordes of monsters up to the final boss, a black dragon.

**Approaches:** (a) a fourth game inside Natale Arcade: less code, but it clashes with Christmas; (b) a separate project that reuses the engine. Chose (b).

**Rules**
- Ranger at the bottom, arrows upward; keyboard and touch. Three lives, rock barricades rebuilt after each boss.
- 15 waves: two hordes, then a boss. Bosses in order: Goblin King, Spider Queen, Stone Troll, Necromancer, Black Dragon.
- Black Dragon, three phases by remaining health: >2/3 fire breath; >1/3 dives; the rest fury (both, faster).
- Explosive arrow (charged by hits), triple arrows and magic shield (dropped by monsters).
- Combo, score, record, end-of-wave summary, pause, music, Italian and English.

**Non-goals:** free aiming, build or dependencies, animated rule slides (the instructions on the title screen remain).
