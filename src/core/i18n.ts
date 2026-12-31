// Texts in Italian and in English

const TEXTS = {
  it: {
    title: ['Fantasy', 'Invaders'],
    hints: [
      ['◀ ▶ muovi, Spazio scocca', 'B freccia esplosiva', 'P pausa, M musica, Esc menu'],
      ['Trascina per muoverti e scoccare', '💣 freccia esplosiva', 'Ogni 3 ondate arriva un boss'],
    ],
    wake: ['Premi Spazio', 'Tocca lo schermo'],
    start: ['Premi Spazio per cominciare', 'Tocca per cominciare'],
    proceed: ['Spazio per continuare', 'Tocca per continuare'],
    skip: ['Spazio per saltare', 'Tocca per saltare'],
    retry: ['Spazio per riprovare', 'Tocca per riprovare'],
    retryFrom: [
      (n: number) => `Spazio per ripartire dall'ondata ${n}`,
      (n: number) => `Tocca per ripartire dall'ondata ${n}`,
    ],
    replay: ['Spazio per rigiocare', 'Tocca per rigiocare'],
    toMenu: ['Esc per la schermata iniziale', '☰ per la schermata iniziale'],
    bombReady: ['Esplosiva pronta (B)', 'Esplosiva pronta 💣'],
    bombCharge: (n: number, of: number) => `Esplosiva ${n}/${of}`,
    bosses: [
      'Grizzak, il Re Ladro',
      'Vessara, la Madre Tessitrice',
      'Kaelen, il Ranger Caduto',
      'Dravok, lo Scudo Nero',
      'Morvane, il Senza Tomba',
      'Gorm Spaccamonti',
      'Mimeth, il Senza Volto',
      "Nyxaroth, l'Ala della Notte",
    ],
    bossComes: (name: string) => `Arriva: ${name}!`,
    dodge: 'Schiva!',
    bossBeaten: (tier: number): string => (tier === 1 ? 'sconfitta!' : 'sconfitto!'),
    wave: (n: number) => `Ondata ${n}`,
    waveCleared: 'completata',
    hearts: (n: number) => `Cuori rimasti: ${n}`,
    heartsBack: 'Cuori recuperati',
    fullHearts: 'Cuori al massimo',
    hits: (n: number) => `${n} di fila`,
    triple: 'Freccia tripla',
    shield: (s: number) => `Scudo ${s}`,
    record: (n: number | string) => `Record: ${n}`,
    newRecord: 'Nuovo record!',
    points: (n: number) => `Punti: ${n}`,
    lost: 'I mostri hanno vinto',
    won: 'Vittoria!',
    pause: 'Pausa',
    resume: (n: number) => `Continua: ondata ${n}`,
    resumeNote: (points: number, hearts: number) => `Punti: ${points}, cuori: ${hearts}`,
    fresh: 'Nuova partita',
    keep: 'Annulla',
    keepNote: (n: number) => `La partita all'ondata ${n} resta salvata`,
    erase: 'Cancella e ricomincia',
    eraseNote: "Si riparte dall'ondata 1",
    choose: ['▲ ▼ scegli, Spazio conferma', 'Tocca per scegliere'],
    unreadable: 'Salvataggio illeggibile',
    notSaved: 'Partita non salvata',
    // what screen readers say for the page's buttons (data-label in index.html)
    labels: {
      language: 'Lingua: italiano o inglese',
      pause: 'Pausa',
      music: 'Musica sì o no',
      pad: 'Comandi di gioco',
      left: 'Sinistra',
      right: 'Destra',
      bomb: 'Freccia esplosiva',
      shoot: 'Scocca',
    },
  },
  en: {
    title: ['Fantasy', 'Invaders'],
    hints: [
      ['◀ ▶ move, Space shoots', 'B explosive arrow', 'P pause, M music, Esc menu'],
      ['Drag to move and shoot', '💣 explosive arrow', 'A boss every 3 waves'],
    ],
    wake: ['Press Space', 'Tap the screen'],
    start: ['Press Space to start', 'Tap to start'],
    proceed: ['Space to continue', 'Tap to continue'],
    skip: ['Space to skip', 'Tap to skip'],
    retry: ['Space to try again', 'Tap to try again'],
    retryFrom: [
      (n: number) => `Space to restart from wave ${n}`,
      (n: number) => `Tap to restart from wave ${n}`,
    ],
    replay: ['Space to play again', 'Tap to play again'],
    toMenu: ['Esc for the title screen', '☰ for the title screen'],
    bombReady: ['Explosive ready (B)', 'Explosive ready 💣'],
    bombCharge: (n: number, of: number) => `Explosive ${n}/${of}`,
    bosses: [
      'Grizzak, the Thief King',
      'Vessara, the Weaver Mother',
      'Kaelen, the Fallen Ranger',
      'Dravok, the Black Shield',
      'Morvane, the Graveless',
      'Gorm the Mountainbreaker',
      'Mimeth, the Faceless',
      'Nyxaroth, the Wing of Night',
    ],
    bossComes: (name: string) => `Here comes: ${name}!`,
    dodge: 'Dodge!',
    bossBeaten: () => 'defeated!',
    wave: (n: number) => `Wave ${n}`,
    waveCleared: 'cleared',
    hearts: (n: number) => `Hearts left: ${n}`,
    heartsBack: 'Hearts recovered',
    fullHearts: 'Full hearts',
    hits: (n: number) => `${n} in a row`,
    triple: 'Triple arrow',
    shield: (s: number) => `Shield ${s}`,
    record: (n: number | string) => `Best: ${n}`,
    newRecord: 'New record!',
    points: (n: number) => `Score: ${n}`,
    lost: 'The monsters won',
    won: 'Victory!',
    pause: 'Paused',
    resume: (n: number) => `Continue: wave ${n}`,
    resumeNote: (points: number, hearts: number) => `Score: ${points}, hearts: ${hearts}`,
    fresh: 'New game',
    keep: 'Cancel',
    keepNote: (n: number) => `Your game at wave ${n} stays saved`,
    erase: 'Erase and restart',
    eraseNote: 'Start again from wave 1',
    choose: ['▲ ▼ choose, Space confirms', 'Tap to choose'],
    unreadable: 'Unreadable save',
    notSaved: 'Game not saved',
    labels: {
      language: 'Language: Italian or English',
      pause: 'Pause',
      music: 'Music on or off',
      pad: 'Game controls',
      left: 'Left',
      right: 'Right',
      bomb: 'Explosive arrow',
      shoot: 'Shoot',
    },
  },
};

type Language = keyof typeof TEXTS;
type Texts = (typeof TEXTS)['it'];
type TextKey = keyof Texts;
type TextArgs<T> = T extends (...args: infer A) => unknown ? A : [];
type Said<T> = T extends (...args: never[]) => infer R ? R : T;

/** Both languages say the same things */
const UI: Record<Language, Texts> = TEXTS;

// whatever is kept under 'lang' was written by switchLanguage
let language: Language =
  (loadText('lang') as Language | null) || (navigator.language.startsWith('it') ? 'it' : 'en');

/** Text in the chosen language; functions receive the arguments */
function tr<K extends TextKey>(key: K, ...args: TextArgs<Texts[K]>): Said<Texts[K]> {
  return say(UI[language][key], args);
}

/** A text is what is written, or a function that writes it from the arguments: the casts follow that */
function say<T>(value: T, args: unknown[]): Said<T> {
  return (typeof value === 'function' ? value(...args) : value) as Said<T>;
}

/** The texts that differ between keyboard and touch */
type PairKey = { [K in TextKey]: Texts[K] extends readonly unknown[] ? K : never }[TextKey];
type Pair<K extends PairKey> = Texts[K] extends readonly (infer One)[] ? One : never;

/** Different texts for keyboard and touch */
const trInput = <K extends PairKey>(key: K, ...args: TextArgs<Pair<K>>): Said<Pair<K>> =>
  say(UI[language][key][TOUCH ? 1 : 0] as Pair<K>, args);

function applyLanguage() {
  document.documentElement.lang = language;
  for (const el of document.querySelectorAll<HTMLElement>('[data-label]')) {
    // data-label in index.html is always one of the labels
    el.setAttribute('aria-label', UI[language].labels[el.dataset.label as keyof Texts['labels']]);
  }
  for (const span of document.querySelectorAll<HTMLElement>('[data-language]')) {
    span.classList.toggle('active', span.dataset.language === language);
  }
}

function switchLanguage() {
  language = language === 'it' ? 'en' : 'it';
  save('lang', language);
  applyLanguage();
}
