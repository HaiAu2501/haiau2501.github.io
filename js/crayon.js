import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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
    initHighlighter(motion);
    if (motion) initTapDoodles();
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
            onEnter: () => {
                drawStrokes(doodle, { delay: 0.35, duration: 1.1 });
            },
        });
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
            onEnter: () => mark.classList.add('is-lit'),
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
