"use strict";
// Record, preferences and saved game, kept in the browser
function loadText(k) {
    try {
        return localStorage.getItem(k);
    }
    catch (e) {
        return null;
    }
}
const load = (k) => Number(loadText(k)) || 0;
/** Says how it went: 'ok', 'full' if the space is used up, 'blocked' if the browser does not allow it */
function save(k, v) {
    try {
        localStorage.setItem(k, String(v));
        return 'ok';
    }
    catch (e) {
        return e.name === 'QuotaExceededError' ? 'full' : 'blocked';
    }
}
function dropText(k) {
    try {
        localStorage.removeItem(k);
    }
    catch (e) { }
}
