"use strict";
// A sheet of loose pixels as big as the field in view: what is made of hundreds of dots or rows changing at every frame is
// written straight into memory and shown with a single drawing. Asking the canvas for them one by one is too slow on
// phones and on the handheld console
const pixelSheet = (() => {
    let canvas = null;
    let sheet;
    let ink;
    let wide = 0;
    let [left, top, right, bottom] = [0, 0, 0, 0]; // the part in use
    /** Empties it: only what was used the last time */
    function open() {
        if (wide !== view.width) {
            canvas ??= document.createElement('canvas');
            wide = canvas.width = view.width;
            canvas.height = H;
            sheet = penOf(canvas).createImageData(wide, H);
            ink = new Uint32Array(sheet.data.buffer);
        }
        else
            for (let y = top; y < bottom; y++)
                ink.fill(0, y * wide + left, y * wide + right);
        [left, top, right, bottom] = [wide, H, 0, 0];
    }
    /** A rectangle in whole game units; tone: from pack() */
    function fill(x, y, w, h, tone) {
        const from = Math.max(0, x - view.left);
        const to = Math.min(wide, x - view.left + w);
        const [first, last] = [Math.max(0, y), Math.min(H, y + h)];
        if (from >= to || first >= last)
            return;
        for (let row = first; row < last; row++)
            ink.fill(tone, row * wide + from, row * wide + to);
        left = Math.min(left, from);
        right = Math.max(right, to);
        top = Math.min(top, first);
        bottom = Math.max(bottom, last);
    }
    function show() {
        const [w, h] = [right - left, bottom - top];
        if (w <= 0)
            return;
        const image = canvas; // made by prepare, which runs first
        penOf(image).putImageData(sheet, 0, 0, left, top, w, h);
        g.drawImage(image, left, top, w, h, view.left + left, top, w, h);
    }
    return { open, fill, show };
})();
