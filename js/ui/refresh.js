"use strict";
// Reloads the page by itself when there is a new version on the site. Locally the version is empty and it does nothing
const VERSION = document.querySelector('meta[name="version"]')?.content ?? '';
const CHECK_EVERY = 60000; // milliseconds
let latest = ''; // new version waiting for a good moment
/** Only when nothing is lost: title screen, or wave confirmed and already saved */
const goodMoment = () => state === 'title' || (state === 'clear' && leaving > 0 && !unsaved && firstWave === 1);
function applyUpdate() {
    if (!latest || !goodMoment())
        return;
    const query = new URLSearchParams(location.search);
    if (query.get('v') === latest)
        return; // already tried: the site is not up to date yet, no pointless rounds
    query.set('v', latest);
    location.replace(`${location.pathname}?${query}`);
}
async function checkVersion() {
    if (!VERSION)
        return;
    try {
        const answer = await fetch(`index.html?t=${Date.now()}`, { cache: 'no-store' });
        if (!answer.ok)
            return;
        const found = (await answer.text()).match(/<meta name="version" content="([^"]+)"/)?.[1];
        if (found && found !== VERSION)
            latest = found;
    }
    catch (e) { } // without network it tries again later
    applyUpdate();
}
setInterval(checkVersion, CHECK_EVERY);
setInterval(applyUpdate, 200); // the confirmation at the end of the wave lasts half a second
document.addEventListener('visibilitychange', () => document.hidden || checkVersion());
