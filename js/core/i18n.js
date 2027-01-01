"use strict";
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
            (n) => `Spazio per ripartire dall'ondata ${n}`,
            (n) => `Tocca per ripartire dall'ondata ${n}`,
        ],
        replay: ['Spazio per rigiocare', 'Tocca per rigiocare'],
        toMenu: ['Esc per la schermata iniziale', '☰ per la schermata iniziale'],
        bombReady: ['Esplosiva pronta (B)', 'Esplosiva pronta 💣'],
        bombCharge: (n, of) => `Esplosiva ${n}/${of}`,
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
        bossComes: (name) => `Arriva: ${name}!`,
        dodge: 'Schiva!',
        bossBeaten: (female) => (female ? 'sconfitta!' : 'sconfitto!'),
        wave: (n) => `Ondata ${n}`,
        waveCleared: 'completata',
        hearts: (n) => `Cuori rimasti: ${n}`,
        heartsBack: 'Cuori recuperati',
        fullHearts: 'Cuori al massimo',
        hits: (n) => `${n} di fila`,
        triple: 'Freccia tripla',
        shield: (s) => `Scudo ${s}`,
        record: (n) => `Record: ${n}`,
        newRecord: 'Nuovo record!',
        points: (n) => `Punti: ${n}`,
        lost: 'I mostri hanno vinto',
        won: 'Vittoria!',
        pause: 'Pausa',
        resume: (n) => `Continua: ondata ${n}`,
        resumeNote: (points, hearts) => `Punti: ${points}, cuori: ${hearts}`,
        fresh: 'Nuova partita',
        keep: 'Annulla',
        keepNote: (n) => `La partita all'ondata ${n} resta salvata`,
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
            (n) => `Space to restart from wave ${n}`,
            (n) => `Tap to restart from wave ${n}`,
        ],
        replay: ['Space to play again', 'Tap to play again'],
        toMenu: ['Esc for the title screen', '☰ for the title screen'],
        bombReady: ['Explosive ready (B)', 'Explosive ready 💣'],
        bombCharge: (n, of) => `Explosive ${n}/${of}`,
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
        bossComes: (name) => `Here comes: ${name}!`,
        dodge: 'Dodge!',
        bossBeaten: () => 'defeated!',
        wave: (n) => `Wave ${n}`,
        waveCleared: 'cleared',
        hearts: (n) => `Hearts left: ${n}`,
        heartsBack: 'Hearts recovered',
        fullHearts: 'Full hearts',
        hits: (n) => `${n} in a row`,
        triple: 'Triple arrow',
        shield: (s) => `Shield ${s}`,
        record: (n) => `Best: ${n}`,
        newRecord: 'New record!',
        points: (n) => `Score: ${n}`,
        lost: 'The monsters won',
        won: 'Victory!',
        pause: 'Paused',
        resume: (n) => `Continue: wave ${n}`,
        resumeNote: (points, hearts) => `Score: ${points}, hearts: ${hearts}`,
        fresh: 'New game',
        keep: 'Cancel',
        keepNote: (n) => `Your game at wave ${n} stays saved`,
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
/** Both languages say the same things */
const UI = TEXTS;
// whatever is kept under 'lang' was written by switchLanguage
let language = loadText('lang') || (navigator.language.startsWith('it') ? 'it' : 'en');
/** Text in the chosen language; functions receive the arguments */
function tr(key, ...args) {
    return say(UI[language][key], args);
}
/** A text is what is written, or a function that writes it from the arguments: the casts follow that */
function say(value, args) {
    return (typeof value === 'function' ? value(...args) : value);
}
/** Different texts for keyboard and touch */
const trInput = (key, ...args) => say(UI[language][key][TOUCH ? 1 : 0], args);
function applyLanguage() {
    document.documentElement.lang = language;
    for (const el of document.querySelectorAll('[data-label]')) {
        // data-label in index.html is always one of the labels
        el.setAttribute('aria-label', UI[language].labels[el.dataset.label]);
    }
    for (const span of document.querySelectorAll('[data-language]')) {
        span.classList.toggle('active', span.dataset.language === language);
    }
}
function switchLanguage() {
    language = language === 'it' ? 'en' : 'it';
    save('lang', language);
    applyLanguage();
}
