import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION, keepPace, prepare, reveal } from './motion.js';

gsap.registerPlugin(ScrollTrigger);

const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Motion for the story pages. Everything here is optional decoration:
 * visitors who ask for reduced motion get the same page without it.
 */
export function initStoryEffects() {
    initHeaderState();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    initProgress();
    initHello();
    initChapterReveals();
    initSea();

    // Fonts, images and the news toggle shift the layout after start-up;
    // re-measure so nothing near the bottom stays hidden.
    window.addEventListener('load', () => ScrollTrigger.refresh());
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

// The header picks up a soft shadow once the page has moved.
function initHeaderState() {
    const header = document.querySelector('.story-header');
    if (!header) return;
    let ticking = false;
    const sync = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
        ticking = false;
    };
    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(sync);
    }, { passive: true });
    sync();
}

// A thin reading bar along the top edge.
function initProgress() {
    gsap.to('.story-progress span', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    });
}

// Hello: words rise in, the drawing pops onto the page, then floats and
// leans gently towards the pointer.
function initHello() {
    const hello = document.querySelector('.story-hello');
    if (!hello) return;
    const art = hello.querySelector('.hello-art');

    // The block itself and the drawing never fade: they are the first things a
    // visitor should see, so only a quick lift and pop play over them.
    gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from('.story-greeting', { autoAlpha: 0, y: 12, duration: 0.5 })
        .from('#hello-title', { autoAlpha: 0, y: 24, duration: 0.7 }, '-=0.35')
        .from('.hello-description', { autoAlpha: 0, y: 14, duration: 0.6 }, '-=0.45')
        .from('.story-scroll-cue', { autoAlpha: 0, y: 10, duration: 0.5 }, '-=0.4')
        .from(art, { scale: 0.92, rotation: -4, duration: 1.1, ease: 'elastic.out(1, 0.65)' }, 0)
        .from('.hello-photo', { autoAlpha: 0, x: 24, duration: 0.7, ease: 'back.out(1.8)' }, 0.5);

    // yPercent for the float, x/y for the pointer: separate channels, no tug of war.
    const float = gsap.to(art, { yPercent: -2.5, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true });
    gsap.delayedCall(1.1, () => float.play());

    if (finePointer() && art) {
        const moveX = gsap.quickTo(art, 'x', { duration: 0.9, ease: 'power3.out' });
        const moveY = gsap.quickTo(art, 'y', { duration: 0.9, ease: 'power3.out' });
        hello.addEventListener('pointermove', event => {
            const box = hello.getBoundingClientRect();
            moveX(((event.clientX - box.left) / box.width - 0.5) * 24);
            moveY(((event.clientY - box.top) / box.height - 0.5) * 16);
        });
        hello.addEventListener('pointerleave', () => { moveX(0); moveY(0); });
    }
}

// Every block on the page comes in the same way: it rises a little and fades
// in, as part of one short cascade with whatever else entered at the same
// moment. Headings, paragraphs, cards and drawings all share that one rhythm,
// and it keeps pace with the reader (see motion.js). Runs once per element.
function initChapterReveals() {
    const figures = gsap.utils.toArray('.story-interlude, .idea-art')
        .filter(figure => figure.querySelector('img'));
    const blocks = gsap.utils.toArray([
        '.chapter-intro > *', '.story-chapters .section-title',
        '#about > p', '#about .more-about', '#prospects > p',
        '#news .news-list:not(.news-more .news-list) > .news-item', '#setbacks .news-item',
        '.idea-line', '.idea-quote', '.publication-metrics .metric-card', '.publications-list > *',
        '.interest',
        '.timeline-item:not(.more-panel .timeline-item)',
        '.story-goodbye > :not(svg)',
    ].join(',')).concat(figures);
    if (blocks.length) {
        prepare(blocks);
        ScrollTrigger.batch(blocks, { start: MOTION.start, once: true, onEnter: reveal });
    }

    // Interest bars grow along the month axis, one after another.
    const bars = gsap.utils.toArray('.interest-timeline .interest-bar');
    if (bars.length) {
        gsap.set(bars, { scaleX: 0 });
        ScrollTrigger.create({
            trigger: '.interest-timeline',
            start: 'top 80%',
            once: true,
            onEnter: () => keepPace(gsap.to(bars, {
                scaleX: 1,
                duration: MOTION.duration * 1.4,
                ease: MOTION.ease,
                stagger: Math.min(0.1, 0.5 / bars.length),
                clearProps: 'transform',
            })),
        });
    }

    // "Show more" changes the page height: re-measure once the fold settles.
    document.querySelector('.news-toggle')?.addEventListener('click', () => {
        document.getElementById('news-more')?.addEventListener('transitionend', () => ScrollTrigger.refresh(), { once: true });
    });
}

// Every interlude drawing drifts a little slower than the page. This one is
// tied to the scroll itself, so it can never fall behind.
function initSea() {
    document.querySelectorAll('.story-interlude img, .idea-art img').forEach(image => {
        gsap.fromTo(image, { yPercent: -4 }, {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: { trigger: image.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
        });
    });
}
