import { gsap } from 'gsap';

/**
 * One motion system for the whole page.
 *
 * Every entrance shares the same distance, easing, duration and cascade, and
 * every one keeps pace with the reader: the faster the page moves, the quicker
 * it plays, and someone flying past simply finds the content already there.
 * Motion follows the reader; it never makes anyone wait for it.
 */
export const MOTION = {
    ease: 'power3.out',   // close to --ease-out in story.css
    duration: 0.6,
    distance: 24,         // px a block rises as it appears
    each: 0.06,           // gap between items in one cascade
    cascade: 0.3,         // the longest a whole cascade may take
    // begin as soon as a block peeks in; clamp() keeps blocks near the very
    // end of the page reachable on any screen height
    start: 'clamp(top 94%)',
};

// Below CALM px/s motion plays at its own pace; above RUSH it is skipped.
const CALM = 500;
const RUSH = 2600;

let lastY = window.scrollY;
let lastTime = performance.now();
let velocity = 0;

function trackScroll() {
    const now = performance.now();
    // A jump (a menu link, Page Down) lands in one event after a quiet spell;
    // count it as one short step so it reads as fast, not as slow.
    const dt = Math.min(now - lastTime, 100) || 16;
    const step = Math.abs(window.scrollY - lastY) / dt * 1000;
    velocity = now - lastTime > 100 ? step : velocity * 0.5 + step * 0.5;
    lastY = window.scrollY;
    lastTime = now;
}

/** 0 while the reader is still or reading, 1 when flying past. */
export function hurry() {
    const v = performance.now() - lastTime > 150 ? 0 : velocity;
    return gsap.utils.clamp(0, 1, (v - CALM) / (RUSH - CALM));
}

const running = new Set();

/**
 * Lets an entrance keep pace with the reader for as long as it plays: it
 * speeds up (never slows down) as scrolling quickens, and finishes at once
 * when the reader rushes past.
 */
export function keepPace(animation) {
    const h = hurry();
    if (h >= 1) return animation.progress(1);
    animation.timeScale(1 + h * 3);
    running.add(animation);
    return animation;
}

let queued = false;
window.addEventListener('scroll', () => {
    trackScroll();
    if (queued || !running.size) return;
    queued = true;
    requestAnimationFrame(() => {
        queued = false;
        const h = hurry();
        running.forEach(animation => {
            if (animation.progress() === 1) running.delete(animation);
            else if (h >= 1) {
                animation.progress(1);
                running.delete(animation);
            } else {
                animation.timeScale(Math.max(animation.timeScale(), 1 + h * 3));
            }
        });
    });
}, { passive: true });

/** The hidden state every block starts from. */
export function prepare(targets) {
    gsap.set(targets, { autoAlpha: 0, y: MOTION.distance });
}

/** Brings a group of blocks in as one short cascade, top to bottom. */
export function reveal(elements) {
    const items = [...elements].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    return keepPace(gsap.to(items, {
        autoAlpha: 1,
        y: 0,
        duration: MOTION.duration,
        ease: MOTION.ease,
        stagger: Math.min(MOTION.each, MOTION.cascade / items.length),
        overwrite: true,
        // hand the element back to the stylesheet, so hover lifts work again
        clearProps: 'opacity,visibility,transform',
    }));
}
