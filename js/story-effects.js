import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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

// Each chapter's heading rises and draws its accent line; the content
// follows in a short cascade. Runs once per element.
function initChapterReveals() {
    const intro = document.querySelector('.chapter-intro');
    if (intro) {
        gsap.from(intro.children, {
            autoAlpha: 0,
            y: 30,
            stagger: 0.1,
            duration: 0.9,
            ease: 'expo.out',
            scrollTrigger: { trigger: intro, start: 'top 85%', once: true },
        });
    }

    gsap.utils.toArray('.story-chapters .section-title').forEach(title => {
        gsap.from(title, {
            autoAlpha: 0, y: 30, duration: 0.85, ease: 'expo.out',
            scrollTrigger: { trigger: title, start: 'top 88%', once: true },
        });
    });

    const blocks = gsap.utils.toArray([
        '#about > p', '#about .about-research-label', '#about .about-research', '#prospects > p',
        '#news .news-item:not(.is-collapsed)', '#setbacks .news-item',
        '.idea-line', '.idea-quote', '.publication-metrics .metric-card', '.publications-list > *',
        '.interest',
        '.timeline-item',
    ].join(','));
    if (!blocks.length) return;

    gsap.set(blocks, { autoAlpha: 0, y: 26 });
    ScrollTrigger.batch(blocks, {
        start: 'top 92%',
        once: true,
        onEnter: batch => gsap.to(batch, {
            autoAlpha: 1, y: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out', overwrite: true,
        }),
    });

    // The closing block reveals as one short sequence when it comes into view.
    const goodbye = document.querySelector('.story-goodbye');
    if (goodbye) {
        gsap.from(goodbye.querySelectorAll(':scope > :not(svg)'), {
            autoAlpha: 0,
            y: 22,
            stagger: 0.09,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: { trigger: goodbye, start: 'top 85%', once: true },
        });
    }

    // Interest bars grow along the month axis, one after another.
    const timeline = document.querySelector('.interest-timeline');
    if (timeline) {
        gsap.from(timeline.querySelectorAll('.interest-bar'), {
            scaleX: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: timeline, start: 'top 80%', once: true },
        });
    }

    // Items revealed later by "Show more" should simply appear.
    document.querySelector('.news-toggle')?.addEventListener('click', () => {
        gsap.set('#news .news-item', { autoAlpha: 1, y: 0 });
        ScrollTrigger.refresh();
    });
}

// The sea drawing drifts a little slower than the page.
function initSea() {
    // every interlude drawing drifts a little slower than the page
    document.querySelectorAll('.story-interlude, .idea-art').forEach(figure => {
        const image = figure.querySelector('img');
        if (!image) return;

        gsap.from(figure, {
            autoAlpha: 0, y: 40, scale: 0.96, duration: 1.1, ease: 'expo.out',
            scrollTrigger: { trigger: figure, start: 'top 85%', once: true },
        });
        gsap.fromTo(image, { yPercent: -4 }, {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: { trigger: figure, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
        });
    });
}
