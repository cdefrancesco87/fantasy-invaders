"use strict";
// Keyboard, on-screen buttons and touch
// The commands arrive as letters: l r u (directions), f (action), b (explosive arrow)
const KEYBOARD = {
    ArrowLeft: 'l',
    KeyA: 'l',
    ArrowRight: 'r',
    KeyD: 'r',
    ArrowUp: 'u',
    KeyW: 'u',
    Space: 'f',
    Enter: 'f',
    KeyB: 'b',
    ArrowDown: 'b',
    KeyS: 'b',
};
const SHORTCUTS = {
    KeyM: () => switchMusic(),
    KeyP: () => pauseGame(),
    KeyL: () => state === 'title' && switchLanguage(),
    Escape: () => toTitle(),
};
const releaseKeys = () => {
    // its keys are all commands
    for (const k in keys)
        keys[k] = 0;
};
function switchMusic() {
    audio();
    toggleMusic();
    showMusic();
}
const showMusic = () => (byId('btn-music').style.opacity = muted ? '0.4' : '1');
showMusic(); // last time's choice
// ----- Keyboard -----
addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey)
        return; // browser shortcuts
    if (SHORTCUTS[e.code])
        return e.repeat || SHORTCUTS[e.code]();
    const key = KEYBOARD[e.code];
    if (!key)
        return;
    e.preventDefault();
    // A button left active must not fire with Space
    document.activeElement?.blur();
    keys[key] = 1;
    if (!e.repeat)
        press(key);
});
addEventListener('keyup', (e) => {
    const released = KEYBOARD[e.code];
    if (released)
        keys[released] = 0;
});
// ----- Interruptions -----
addEventListener('blur', () => interrupt());
addEventListener('pagehide', () => saveBest());
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        interrupt();
        saveBest();
        audioCtx?.suspend();
    }
    else if (audioCtx) {
        audio();
    }
});
// With fingers the browser allows audio only on release
for (const type of ['pointerup', 'touchend', 'click'])
    addEventListener(type, () => audio(), true);
// ----- On-screen buttons -----
byId('btn-menu').addEventListener('click', () => toTitle());
byId('btn-language').addEventListener('click', () => switchLanguage());
byId('btn-pause').addEventListener('click', () => pauseGame());
byId('btn-music').addEventListener('click', switchMusic);
for (const button of document.querySelectorAll('#pad button')) {
    // data-key in index.html is always a command
    const key = button.dataset.key;
    button.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        keys[key] = 1;
        press(key);
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
        button.addEventListener(type, () => {
            keys[key] = 0;
        });
    }
}
// ----- Dragging on the field: the ranger follows the finger and shoots -----
const stage = byId('stage');
let drag = null;
stage.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    audio();
    if (state === 'title' && titleMenu()) {
        const area = canvas.getBoundingClientRect();
        const x = view.left + ((e.clientX - area.left) / area.width) * view.width;
        if (!wakeTitle())
            titleTap(x, ((e.clientY - area.top) / area.height) * view.height);
    }
    else if (state !== 'play')
        press('f');
    if (state !== 'play' && state !== 'clear')
        return;
    if (drag)
        return; // a second finger does not steal control from the first
    try {
        stage.setPointerCapture(e.pointerId);
    }
    catch {
        // The finger has already been lifted
    }
    drag = { id: e.pointerId, x: e.clientX, scale: canvas.getBoundingClientRect().width / view.width };
    keys.f = 1;
});
stage.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag?.id || (state !== 'play' && state !== 'clear'))
        return;
    heroX = clamp(heroX + ((e.clientX - drag.x) / drag.scale) * 1.4 * heroPace(), 0, W - 32);
    drag.x = e.clientX;
});
function lift(e) {
    if (e.pointerId !== drag?.id)
        return;
    drag = null;
    keys.f = 0;
}
addEventListener('pointerup', lift);
addEventListener('pointercancel', lift);
