// The drawings of the horde monsters, by name (see waveRows): each zone's file in art/ adds its own

const LEATHER = ['#1d100d', '#38201a', '#553024', '#754532', '#9a6244'];
const GORE = ['#2a0508', '#4e0b10', '#7c141a', '#b0242a', '#e0484a'];
const HIDE = ['#150c22', '#2a1a40', '#45306a', '#624894', '#8a6cc0'];
const IRON = ['#181a22', '#323846', '#545e72', '#8490a6', '#c0cade'];

/** Two frames on 30x28 */
const FOE_ART: Record<string, Sprite[]> = {};
/** Which drawing to use for the minions summoned by bosses */
const IMP_LOOKS = { spider: 'weaver', goblin: 'cutthroat' } as const;
