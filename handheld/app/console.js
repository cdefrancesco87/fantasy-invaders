// What changes on a console: the names of the buttons in the texts, and the help on the pause screen.
// It is loaded among the game's scripts, right after js/core/i18n.js

const twice = (text) => [text, text];

Object.assign(TEXTS.it, {
  hints: twice('Croce o levetta: muovi|A o B: scocca, X o Y: esplosiva|Start: pausa, Select: English').map(
    (t) => t.split('|'),
  ),
  wake: twice('Premi A'),
  start: twice('Premi A per cominciare'),
  proceed: twice('A per continuare'),
  skip: twice('A per saltare'),
  retry: twice('A per riprovare'),
  retryFrom: twice((n) => `A per ripartire dall'ondata ${n}`),
  replay: twice('A per rigiocare'),
  toMenu: twice('Select per la schermata iniziale'),
  bombReady: twice('Esplosiva pronta (X)'),
  choose: twice('Su e giù: scegli, A: conferma'),
  pauseHelp: [
    'Start: riprendi',
    'Select: schermata iniziale',
    'X: musica sì o no',
    'Start + Select: esci dal gioco',
  ],
});

Object.assign(TEXTS.en, {
  hints: twice('D-pad or stick: move|A or B: shoot, X or Y: explosive|Start: pause, Select: italiano').map(
    (t) => t.split('|'),
  ),
  wake: twice('Press A'),
  start: twice('Press A to start'),
  proceed: twice('A to continue'),
  skip: twice('A to skip'),
  retry: twice('A to try again'),
  retryFrom: twice((n) => `A to restart from wave ${n}`),
  replay: twice('A to play again'),
  toMenu: twice('Select for the title screen'),
  bombReady: twice('Explosive ready (X)'),
  choose: twice('Up and down: choose, A: confirm'),
  pauseHelp: ['Start: resume', 'Select: title screen', 'X: music on or off', 'Start + Select: quit the game'],
});
