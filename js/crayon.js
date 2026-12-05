import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { hurry, keepPace } from './motion.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Crayon doodles: small hand-drawn shapes that draw themselves in, a
 * highlighter in Prospects, and tiny stars
 * that pop where the visitor taps. All of it is decoration (aria-hidden).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

const SHAPES = {
    star: ['M24 5.5 L29.3 17.6 L42.6 18.9 L32.5 27.7 L35.6 41 L24 34.1 L12.6 41.2 L15.5 27.8 L5.4 19.1 L18.8 17.4 Z'],
    heart: ['M24 40 C 9 30, 4.5 19, 11.5 11.5 C 17 6, 22.5 9.5, 24 15 C 25.8 9, 31.5 5.5, 37 10.5 C 44.5 17.5, 38.5 30, 24 40 Z'],
    cloud: ['M12 34 C 4.5 34, 3.5 25, 10.5 23.5 C 9.5 15, 20 12, 24 18.5 C 27 10.5, 39.5 11.5, 38.5 21 C 45.5 21.5, 45 33.5, 37 34 Z'],
    sparkle: ['M24 5 C 25.2 17, 30 22.6, 43 24 C 30 25.4, 25.2 31, 24 43 C 22.8 31, 18 25.4, 5 24 C 18 22.6, 22.8 17, 24 5 Z'],
    flower: [
        'M24 19 C 20 11, 28 8.5, 27 17',
        'M28.5 21.5 C 36 17, 39 25.5, 30 25.5',
        'M28 28.5 C 32 36, 24 38.5, 25 30',
        'M20 28 C 13.5 33.5, 9.5 25.5, 18.5 25',
        'M19.5 21 C 11 18.5, 14.5 10.5, 21.5 18',
        'circle:24:23.5:3.6',
    ],
    sun: [
        'circle:24:24:8.5',
        'M24 6 L24 10.5', 'M24 37.5 L24 42', 'M6 24 L10.5 24', 'M37.5 24 L42 24',
        'M11.3 11.3 L14.4 14.4', 'M33.6 33.6 L36.7 36.7', 'M36.7 11.3 L33.6 14.4', 'M14.4 33.6 L11.3 36.7',
    ],
    swirl: ['M25 24 C 25 22, 22 22, 22 24.5 C 22 28, 28 28.5, 28.5 23.5 C 29 17.5, 19.5 17, 18.5 24 C 17.5 31.5, 30 34, 33 25 C 36 15.5, 23 10, 15.5 16'],
    plane: ['M5 22 L43 8 L31 40 L23 28 Z', 'M23 28 L43 8', 'M23 28 L21.5 37 L27 31.5'],
    bulb: [
        'M24 5 C 13.5 5, 8.5 13.5, 11.5 21 C 13.5 26, 17.5 28.5, 17.5 33 L 30.5 33 C 30.5 28.5, 34.5 26, 36.5 21 C 39.5 13.5, 34.5 5, 24 5 Z',
        'M19 37.5 L29 37.5', 'M20.5 42 L27.5 42', 'M21 24 L24 28 L27 24',
    ],
};

const COLORS = {
    blue: 'var(--crayon-blue)',
    sky: 'var(--crayon-sky)',
    yellow: 'var(--crayon-yellow)',
    pink: 'var(--crayon-pink)',
    mint: 'var(--crayon-mint)',
    lilac: 'var(--crayon-lilac)',
};

function makeDoodle(shape, color, className = '') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 48 48');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('class', `doodle ${className}`.trim());
    svg.style.color = COLORS[color] || color;

    SHAPES[shape].forEach((d, index) => {
        let el;
        if (d.startsWith('circle:')) {
            const [, cx, cy, r] = d.split(':');
            el = document.createElementNS(SVG_NS, 'circle');
            el.setAttribute('cx', cx);
            el.setAttribute('cy', cy);
            el.setAttribute('r', r);
        } else {
            el = document.createElementNS(SVG_NS, 'path');
            el.setAttribute('d', d);
        }
        // closed outlines get a soft crayon fill
        if (index === 0 && /Z$/.test(d)) el.classList.add('doodle-fill');
        if (shape === 'flower' && d.startsWith('circle:')) el.classList.add('doodle-fill');
        el.setAttribute('pathLength', '1');
        svg.appendChild(el);
    });
    return svg;
}

const drawables = svg => svg.querySelectorAll('path, circle');

// Hidden until drawn; the svg itself stays invisible too so round line caps
// don't leave a stray dot before the stroke starts.
function hideStrokes(svg) {
    gsap.set(svg, { autoAlpha: 0 });
    gsap.set(drawables(svg), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(svg.querySelectorAll('.doodle-fill'), { fillOpacity: 0 });
}

function drawStrokes(svg, { delay = 0, duration = 0.9 } = {}) {
    return gsap.timeline({ delay })
        .set(svg, { autoAlpha: 1 })
        .to(drawables(svg), { strokeDashoffset: 0, duration, stagger: 0.08, ease: 'power2.inOut' })
        .to(svg.querySelectorAll('.doodle-fill'), { fillOpacity: 0.32, duration: 0.5 }, '-=0.25');
}

// Doodles are kept for emphasis only: the News heading and the sea.
const EMPHASIS = {
    news: { shape: 'sparkle', color: 'yellow', anim: 'doodle-twinkle' },
    'by-the-sea': { shape: 'sun', color: 'yellow', anim: 'doodle-spin' },
};

export function initCrayon() {
    const motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    decorateEmphasis(motion);
    initIdeaSparks();
    initHighlighter(motion);
    initMarginNotes(motion);
    if (motion) initTapDoodles();
}

// Handwritten asides (.margin-note): the words are written out left to right,
// then a pencil arrow is drawn from them to what they talk about. The arrow
// runs from the note's top corner and ends in a small open head.
const ARROW = ['M44 7 C 32 3, 15 6, 7 22', 'M7 22 L14.3 16.8', 'M7 22 L6.8 13'];

// the boxes of the words inside root, line by line, leaving out `skip`;
// with `settle`, each box is moved to where its line comes to rest once an
// entrance animation inside that element has finished
function wordBoxes(root, skip = [], settle = null) {
    const boxes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.data.trim() || skip.some(el => el.contains(node))) continue;
        range.selectNodeContents(node);
        const rest = settle ? drift(node.parentElement, settle) : r => r;
        boxes.push(...[...range.getClientRects()].filter(r => r.width > 1 && r.height > 1).map(rest));
    }
    return boxes;
}

// how far el (and its parents inside the anchor) is still shifted by an
// entrance animation, so a note is placed where things come to rest
function drift(el, anchor) {
    let dx = 0;
    let dy = 0;
    for (let node = el; node && node !== anchor; node = node.parentElement) {
        const t = new DOMMatrixReadOnly(getComputedStyle(node).transform);
        dx += t.m41;
        dy += t.m42;
    }
    return (r) => DOMRect.fromRect({ x: r.x - dx, y: r.y - dy, width: r.width, height: r.height });
}

const sameBox = (a, b) => b && Math.abs(a.left - b.left) < 0.5 && Math.abs(a.top - b.top) < 0.5;

function resetArrow(svg) {
    svg.setAttribute('viewBox', '0 0 48 32');
    svg.removeAttribute('style');
    svg.querySelectorAll('path').forEach((path, i) => path.setAttribute('d', ARROW[i]));
}

// Write the note into the free space next to what it talks about:
//   data-after   right after the last line of that element
//   data-before  just left of that element
//   data-to      in the free band under the section's title, ending where
//                that element's sentence ends, with a short stroke down onto it
// If it would run past the edge, or the note or its arrow would touch other
// words, it goes back to its quiet place under the card (or out of sight,
// for data-narrow="hide").
function placeNote(note) {
    const anchor = note.parentElement;
    const svg = note.querySelector('.margin-arrow');
    const mode = ['after', 'before', 'to'].find(key => note.dataset[key]);
    const target = mode && anchor.querySelector(note.dataset[mode]);
    note.classList.remove('is-placed', 'is-pointing');
    note.style.left = '';
    note.style.top = '';
    if (svg) resetArrow(svg);
    if (!target) return;

    note.classList.add('is-placed');
    if (mode === 'to') note.classList.add('is-pointing');
    const fail = () => {
        note.classList.remove('is-placed', 'is-pointing');
        if (svg) resetArrow(svg);
    };
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const reach = 2.66 * rem;   // short arrow: from the note's side to its tip
    const drop = 1 * rem;       // short arrow: from the note's top down to its tip
    const box = anchor.getBoundingClientRect();
    const style = getComputedStyle(anchor);
    const inner = { left: box.left + parseFloat(style.paddingLeft), right: box.right - parseFloat(style.paddingRight) };
    const width = note.offsetWidth;
    const height = note.offsetHeight;
    const clear = 12;

    let x;
    let y;
    let skip = null;       // the word box the arrow lands on
    let curve = null;
    if (mode === 'after') {
        const raw = wordBoxes(target).at(-1);
        if (!raw) return fail();
        skip = raw;
        const last = drift(target, anchor)(raw);
        x = last.right + 6 + reach;
        y = last.top + last.height * 0.5 - drop;
    } else if (mode === 'before') {
        const t = target.getBoundingClientRect();
        x = t.left - 6 - reach - width;
        y = t.top + t.height * 0.35 - drop;
    } else {
        const title = anchor.querySelector('.section-title');
        const titleLine = title && wordBoxes(title).at(-1);
        const lines = wordBoxes(target);
        if (!titleLine || !lines.length) return fail();
        const head = drift(title, anchor)(titleLine);
        const rest = drift(target, anchor);
        // the words sit in the free band between the title and the first
        // line under it, ending where the target sentence ends; a short
        // pencil stroke drops from them onto that sentence's last words
        // (or, on a narrow screen where that would cross other lines, onto
        // the end of its first line)
        const below = wordBoxes(anchor, [note, title], anchor).filter(r => r.top > head.bottom - 2);
        if (!below.length) return fail();
        // measured on the ink, not the font boxes: from the title's baseline
        // (a fifth of its box above the bottom) to the tops of the capitals
        // on the first line below (a fifth of that box below its top)
        const first = below.reduce((a, b) => (b.top < a.top ? b : a));
        const gapTop = head.bottom - head.height * 0.2;
        const gapBottom = first.top + first.height * 0.2;
        if (gapBottom - gapTop < height + 4) return fail();
        y = (gapTop + gapBottom) / 2 - height / 2;
        curve = [];
        for (const raw of [...new Set([lines.at(-1), lines[0]])]) {
            const land = rest(raw);
            const to = { x: land.right - 14, y: land.top - 4 };
            for (const shift of [0, 16, 32, 48, 64]) {
                const nx = Math.min(inner.right, land.right + shift) - width;
                const from = { x: nx + width - 12, y: y + height + 5 };
                const fall = to.y - from.y;
                if (fall < 14) continue;
                const bend = Math.min(16, fall * 0.25);
                curve.push(Object.assign(
                    [from, { x: from.x + bend, y: from.y + fall * 0.4 }, { x: to.x + bend, y: to.y - fall * 0.45 }, to],
                    { x: nx, land },
                ));
            }
        }
    }

    // the note (and a short arrow) must stay inside and clear of other words
    const words = wordBoxes(anchor, mode === 'before' ? [note, target] : [note], anchor)
        .filter(r => !sameBox(r, skip && drift(target, anchor)(skip)));
    const touches = (l, t, r, b, except = null) => words.some(w => !sameBox(w, except)
        && w.right > l && w.left < r && w.bottom > t && w.top < b);
    const placeable = nx => {
        const left = mode === 'after' ? nx - reach : nx;
        const right = mode === 'before' ? nx + width + reach : nx + width;
        return left >= inner.left && right <= inner.right
            && !touches(left - clear, y + 6, right + clear, y + height - 6);
    };
    if (!curve && !placeable(x)) return fail();

    if (curve) {
        // a long pencil arrow, checked point by point so it never crosses
        // words or leaves the column
        const point = ([p0, p1, p2, p3], t) => {
            const u = 1 - t;
            return {
                x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
                y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
            };
        };
        const free = c => Array.from({ length: 33 }, (_, i) => point(c, i / 32))
            .every(p => p.x < inner.right - 4 && !touches(p.x - 6, p.y - 6, p.x + 6, p.y + 6, c.land));
        const chosen = curve.find(c => (c.x === undefined || placeable(c.x)) && free(c));
        if (!chosen) return fail();
        if (chosen.x !== undefined) x = chosen.x;
        const [p0, p1, p2, p3] = chosen;
        const back = { x: p2.x - p3.x, y: p2.y - p3.y };
        const n = Math.hypot(back.x, back.y) || 1;
        const wing = angle => {
            const c = Math.cos(angle);
            const s = Math.sin(angle);
            return { x: p3.x + 10 * (back.x * c - back.y * s) / n, y: p3.y + 10 * (back.x * s + back.y * c) / n };
        };
        const [w1, w2] = [wing(0.5), wing(-0.5)];
        const xs = [p0.x, p1.x, p2.x, p3.x, w1.x, w2.x];
        const ys = [p0.y, p1.y, p2.y, p3.y, w1.y, w2.y];
        const pad = 6;
        const bx = Math.min(...xs) - pad;
        const by = Math.min(...ys) - pad;
        const bw = Math.max(...xs) + pad - bx;
        const bh = Math.max(...ys) + pad - by;
        const f = v => v.toFixed(1);
        svg.setAttribute('viewBox', `${f(bx)} ${f(by)} ${f(bw)} ${f(bh)}`);
        Object.assign(svg.style, { left: `${bx - x}px`, top: `${by - y}px`, width: `${bw}px`, height: `${bh}px` });
        const [stem, wingA, wingB] = svg.querySelectorAll('path');
        stem.setAttribute('d', `M${f(p0.x)} ${f(p0.y)} C ${f(p1.x)} ${f(p1.y)}, ${f(p2.x)} ${f(p2.y)}, ${f(p3.x)} ${f(p3.y)}`);
        wingA.setAttribute('d', `M${f(p3.x)} ${f(p3.y)} L${f(w1.x)} ${f(w1.y)}`);
        wingB.setAttribute('d', `M${f(p3.x)} ${f(p3.y)} L${f(w2.x)} ${f(w2.y)}`);
    }

    note.style.left = `${x - box.left - anchor.clientLeft}px`;
    note.style.top = `${y - box.top - anchor.clientTop}px`;
}

function initMarginNotes(motion) {
    const notes = document.querySelectorAll('.margin-note');
    const placeAll = () => notes.forEach(placeNote);
    const resized = new ResizeObserver(entries => entries.forEach(entry =>
        entry.target.querySelectorAll(':scope > .margin-note').forEach(placeNote)));
    notes.forEach(note => resized.observe(note.parentElement));
    document.fonts?.ready.then(placeAll);
    document.fonts?.addEventListener('loadingdone', placeAll);

    notes.forEach(note => {
        const text = document.createElement('span');
        text.className = 'margin-note-text';
        text.append(...note.childNodes);

        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 48 32');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        svg.setAttribute('class', 'margin-arrow');
        const strokes = ARROW.map(d => {
            const path = document.createElementNS(SVG_NS, 'path');
            path.setAttribute('d', d);
            path.setAttribute('pathLength', '1');
            svg.appendChild(path);
            return path;
        });
        note.append(svg, text);

        if (!motion) return;
        const hidden = { clipPath: 'inset(-30% 100% -30% 0)' };
        const shown = { clipPath: 'inset(-30% 0% -30% 0)' };
        gsap.set(text, hidden);
        gsap.set(strokes, { strokeDasharray: 1, strokeDashoffset: 1 });

        ScrollTrigger.create({
            trigger: note.parentElement,
            start: 'top 80%',
            once: true,
            onEnter: () => {
                // a note this screen does not show is simply left finished
                if (!note.getClientRects().length) {
                    gsap.set(text, { clearProps: 'clipPath' });
                    gsap.set(strokes, { strokeDashoffset: 0 });
                    return;
                }
                keepPace(gsap.timeline({
                    delay: 0.35,
                    onStart: () => placeNote(note),
                    onComplete: () => gsap.set(text, { clearProps: 'clipPath' }),
                })
                    .fromTo(text, hidden, { ...shown, duration: 0.8, ease: 'power1.inOut' })
                    .to(strokes[0], { strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut' }, '-=0.1')
                    .to(strokes.slice(1), { strokeDashoffset: 0, duration: 0.16, stagger: 0.07, ease: 'power1.out' }));
            },
        });
    });
}

function decorateEmphasis(motion) {
    Object.entries(EMPHASIS).forEach(([id, spec]) => {
        const title = document.querySelector(`#${id} .section-title`);
        if (!title) return;

        const doodle = makeDoodle(spec.shape, spec.color, `doodle-emphasis ${spec.anim}`);
        title.append(doodle);

        if (!motion) return;
        hideStrokes(doodle);
        ScrollTrigger.create({
            trigger: title,
            start: 'top 85%',
            once: true,
            onEnter: () => keepPace(drawStrokes(doodle, { delay: 0.2, duration: 0.9 })),
        });
    });
}

// In the empty space above the words next to the ideas drawing, a little
// constellation is sketched in the drawing's own pencil blue: stars mixed with
// short curves. It stays a moment, fades, and is drawn again a little
// differently. Only on wide screens, where that space exists.

// Above the words next to the ideas drawing: a little pencil sketch of stars
// and waves, traced from the owner's own drawing. Left to right it reads:
// a rising stroke, a scribbled star, a wave, a star below, a star, a wave with
// a small loop, and the biggest star. Drawn once when it comes into view, in
// that order; then the stars only twinkle. Wide screens only.
const STAR_SKETCH = {
    box: [160, 110, 950, 300],
    parts: [
    ['star', 'M153.6 401.1 L156.2 411.3 L165.9 413.0 L157.8 418.6 L159.9 429.6 L151.3 422.3 L142.0 427.1 L146.1 417.2 L138.3 409.9 L148.8 410.5 Z'],
    ['line', 'M180 385 C 195 345, 215 325, 240 322 S 290 315, 315 278 q 5 -8, 12 -9'],
    ['star', 'M316.1 174.5 L346.5 231.6 L288.3 203.3 L352.0 192.0 L307.1 238.6 L316.1 174.5'],
    ['line', 'M400 283 C 405 262, 425 252, 445 262 S 485 282, 530 258 q 9 -4, 15 1'],
    ['star', 'M450.8 312.2 L463.4 337.5 L489.7 336.5 L472.3 355.7 L481.8 381.7 L456.7 367.9 L434.0 388.4 L439.7 358.8 L419.8 344.5 L443.8 339.5 Z'],
    ['star', 'M593.5 186.0 L602.9 214.1 L634.4 215.8 L608.6 234.0 L613.6 260.0 L591.4 245.6 L566.1 261.1 L574.2 233.1 L552.5 213.6 L582.6 214.1 Z'],
    ['line', 'M700 220 C 722 210, 742 228, 765 244 C 784 257, 806 250, 800 240 C 793 229, 779 246, 796 262 C 822 279, 870 268, 902 264 q 8 -2, 11 -8'],
    ['star', 'M1018.8 115.7 L1029.6 179.3 L1077.9 194.5 L1037.3 223.2 L1039.8 280.5 L996.9 239.6 L936.5 269.2 L966.4 210.1 L934.8 168.7 L986.5 171.1 Z'],
    ],
};

// outline of a tapered stroke along the guide path, `width` thick at most
function taper(guide, width) {
    const length = guide.getTotalLength();
    const steps = 48;
    const left = [];
    const right = [];
    for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const p = guide.getPointAtLength(t * length);
        const a = guide.getPointAtLength(Math.max(0, t * length - 1));
        const b = guide.getPointAtLength(Math.min(length, t * length + 1));
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const n = Math.hypot(dx, dy) || 1;
        // pointed ends, a full belly: sin^0.7 rises fast and tapers at the tips
        const half = (width / 2) * Math.max(0.04, Math.sin(Math.PI * t) ** 0.7);
        left.push(`${(p.x - dy / n * half).toFixed(1)} ${(p.y + dx / n * half).toFixed(1)}`);
        right.push(`${(p.x + dy / n * half).toFixed(1)} ${(p.y - dx / n * half).toFixed(1)}`);
    }
    return `M${left.join(' L')} L${right.reverse().join(' L')} Z`;
}

function initIdeaSparks() {
    const section = document.querySelector('.story-idea');
    const frame = section?.querySelector('.idea-art');
    const copy = section?.querySelector('.idea-copy');
    if (!section || !frame || !copy) return;

    const [bx, by, bw, bh] = STAR_SKETCH.box;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `${bx} ${by} ${bw} ${bh}`);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'idea-sketch');
    // Stars are plain strokes. Lines are drawn like a real pen stroke: a filled
    // shape that is thin at both ends and fuller in the middle, revealed by a
    // mask that runs along the line.
    const defs = document.createElementNS(SVG_NS, 'defs');
    svg.appendChild(defs);
    const lines = [];
    const paths = STAR_SKETCH.parts.map(([kind, d], k) => {
        if (kind === 'star') {
            const path = document.createElementNS(SVG_NS, 'path');
            path.setAttribute('d', d);
            path.setAttribute('pathLength', '1');
            path.classList.add('idea-sketch-star');
            svg.appendChild(path);
            return path;
        }
        const id = `idea-ink-${k}`;
        const mask = document.createElementNS(SVG_NS, 'mask');
        mask.setAttribute('id', id);
        mask.setAttribute('maskUnits', 'userSpaceOnUse');
        // the default mask region ignores the viewBox origin and would clip the
        // lower-left line; cover the whole sketch, with room for the pen width
        mask.setAttribute('x', String(bx - 40));
        mask.setAttribute('y', String(by - 40));
        mask.setAttribute('width', String(bw + 80));
        mask.setAttribute('height', String(bh + 80));
        const reveal = document.createElementNS(SVG_NS, 'path');
        reveal.setAttribute('d', d);
        reveal.setAttribute('pathLength', '1');
        reveal.setAttribute('class', 'idea-sketch-reveal');
        mask.appendChild(reveal);
        defs.appendChild(mask);

        const ink = document.createElementNS(SVG_NS, 'path');
        ink.setAttribute('class', 'idea-sketch-ink');
        ink.setAttribute('mask', `url(#${id})`);
        svg.appendChild(ink);
        lines.push({ guide: reveal, ink });
        return reveal;
    });


    // fit the sketch into the space right of the drawing and above the words
    function layout() {
        const box = section.getBoundingClientRect();
        const f = frame.getBoundingClientRect();
        const text = copy.getBoundingClientRect();
        const area = { left: f.right + 30, right: box.right - 12, top: f.top - 100, bottom: text.top - 20 };
        if (text.left < f.right || area.right - area.left < 200 || area.bottom - area.top < 70) {
            svg.remove();
            return false;
        }
        const width = Math.min(area.right - area.left, (area.bottom - area.top) * bw / bh, 400);
        const height = width * bh / bw;
        Object.assign(svg.style, {
            left: `${area.left - box.left}px`,
            top: `${area.bottom - height - box.top}px`,
            width: `${width}px`,
            height: `${height}px`,
        });
        const unit = bw / width;                                  // sketch units per screen pixel
        svg.style.setProperty('--sketch-stroke', String(2.6 * unit));   // stars: ~2.6px on screen
        if (!svg.isConnected) section.appendChild(svg);
        lines.forEach(({ guide, ink }) => {
            ink.setAttribute('d', taper(guide, 3.4 * unit));             // lines: ~3.4px at the widest
            guide.style.strokeWidth = String(8 * unit);
        });
        return true;
    }

    // every star breathes bigger and smaller, each on its own beat
    paths.filter(path => path.classList.contains('idea-sketch-star'))
        .forEach((star, i) => star.style.setProperty('--twinkle-delay', `${(-i * 0.6).toFixed(2)}s`));

    let shown = false;
    const motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const observer = new IntersectionObserver(entries => {
        if (shown || !entries.some(entry => entry.isIntersecting)) return;
        if (!layout()) return;
        shown = true;
        observer.disconnect();
        if (!motion) {
            svg.classList.add('is-twinkling');
            return;
        }
        // each part draws in quickly out of a soft blur, like ink settling
        const unit = bw / svg.getBoundingClientRect().width;
        const blurs = paths.map((path, k) => {
            const filter = document.createElementNS(SVG_NS, 'filter');
            filter.setAttribute('id', `idea-soft-${k}`);
            ['x', 'y'].forEach(a => filter.setAttribute(a, '-50%'));
            ['width', 'height'].forEach(a => filter.setAttribute(a, '200%'));
            const blur = document.createElementNS(SVG_NS, 'feGaussianBlur');
            blur.setAttribute('stdDeviation', String(5 * unit));
            filter.appendChild(blur);
            defs.appendChild(filter);
            const target = lines.find(line => line.guide === path)?.ink || path;
            target.setAttribute('filter', `url(#idea-soft-${k})`);
            return { blur, target };
        });
        const targets = blurs.map(b => b.target);
        gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(targets, { opacity: 0 });
        const timing = { duration: 0.4, stagger: 0.14 };
        keepPace(gsap.timeline({
            delay: 0.1,
            onComplete: () => {
                blurs.forEach(({ target }) => target.removeAttribute('filter'));
                svg.classList.add('is-twinkling');
            },
        })
            .to(paths, { strokeDashoffset: 0, ease: 'power1.out', ...timing }, 0)
            .to(targets, { opacity: 1, ease: 'power1.out', ...timing, duration: 0.6 }, 0)
            .to(blurs.map(b => b.blur), { attr: { stdDeviation: 0 }, ease: 'power2.out', ...timing, duration: 0.9 }, 0));
    }, { threshold: 0.4 });
    observer.observe(frame);

    let pending;
    window.addEventListener('resize', () => {
        if (!shown) return;
        window.clearTimeout(pending);
        pending = window.setTimeout(layout, 150);
    });
}

function initHighlighter(motion) {
    const marks = document.querySelectorAll('.scroll-highlight');
    if (!motion) {
        marks.forEach(mark => mark.classList.add('is-lit'));
        return;
    }
    marks.forEach(mark => {
        ScrollTrigger.create({
            trigger: mark,
            start: 'top 80%',
            once: true,
            onEnter: () => {
                // the stroke keeps pace with the reader, like every entrance
                const h = hurry();
                mark.style.transitionDuration = h >= 1 ? '0s' : `${(1.1 / (1 + h * 3)).toFixed(2)}s`;
                mark.classList.add('is-lit');
            },
        });
    });
}

// A tap on the page pops a few tiny crayon shapes.
function initTapDoodles() {
    const shapes = ['star', 'heart', 'sparkle'];
    const colors = ['blue', 'yellow', 'pink', 'mint', 'lilac', 'sky'];
    let last = 0;

    document.addEventListener('pointerdown', event => {
        if (event.button !== 0 || event.target.closest('input, textarea, select, canvas')) return;
        const now = performance.now();
        if (now - last < 120) return;
        last = now;

        for (let i = 0; i < 4; i += 1) {
            const doodle = makeDoodle(
                shapes[(i + Math.floor(now)) % shapes.length],
                colors[Math.floor(Math.random() * colors.length)],
                'tap-doodle',
            );
            doodle.style.left = `${event.clientX}px`;
            doodle.style.top = `${event.clientY}px`;
            document.body.appendChild(doodle);

            const angle = (Math.PI * 2 * i) / 4 + Math.random() * 0.8;
            const distance = 26 + Math.random() * 22;
            gsap.fromTo(doodle,
                { scale: 0.2, rotation: -30, opacity: 1 },
                {
                    x: Math.cos(angle) * distance,
                    y: Math.sin(angle) * distance - 10,
                    scale: 0.7 + Math.random() * 0.5,
                    rotation: Math.random() * 80 - 40,
                    opacity: 0,
                    duration: 0.9,
                    ease: 'power2.out',
                    onComplete: () => doodle.remove(),
                });
        }
    });
}
