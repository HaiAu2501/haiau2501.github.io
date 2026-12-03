/**
 * Academic Profile - Main JavaScript
 * Handles interactive features and utilities
 */

import { initPaperFigures } from './ongoing-visuals.js';
import smileSmall from '../assets/story/boy-smile-800.webp';
import smileLarge from '../assets/story/boy-smile.webp';
import { initStoryEffects } from './story-effects.js';
import { initCrayon } from './crayon.js';

document.addEventListener('DOMContentLoaded', () => {
    initScrollChapters();
    initMobileMenu();
    initMoreAbout();
    initGreeting();
    initNewsToggle();
    initPublicationAccordion();
    initPaperFigures();
    initPhotoLightbox();
    initCrayon();
    initStoryEffects();

    initVisitorToggle();
});

function initScrollChapters() {
    const header = document.querySelector('.story-header');
    const pages = document.querySelectorAll('#story-pages > section, .story-chapters > section');
    const navigation = document.querySelectorAll('.story-nav a[href^="#"]');

    if (!header || !pages.length) return;
    const root = document.documentElement;

    const syncHeaderHeight = () => {
        root.style.setProperty('--story-header-height', `${header.offsetHeight}px`);
    };
    syncHeaderHeight();
    new ResizeObserver(syncHeaderHeight).observe(header);

    // The current link belongs to the last menu section whose top has passed
    // a reading line a third of the way down; sections without a menu entry
    // (Prospects, Setbacks, Ongoing…) keep the one before them lit.
    const links = [...navigation].filter(link => link.hash && link.hash !== '#hello');
    const targets = links
        .map(link => ({ link, section: document.querySelector(link.hash) }))
        .filter(entry => entry.section);

    let ticking = false;
    function syncCurrent() {
        ticking = false;
        const line = window.innerHeight * 0.33;
        const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
        let current = null;
        for (const entry of targets) {
            if (entry.section.getBoundingClientRect().top <= line) current = entry;
        }
        if (atBottom) current = targets[targets.length - 1];
        for (const { link } of targets) {
            if (link === current?.link) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        }
    }

    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(syncCurrent);
    }, { passive: true });
    window.addEventListener('resize', syncCurrent);
    syncCurrent();
}

function initGreeting() {
    const mascot = document.querySelector('.hello-mascot');
    if (!mascot) return;

    // The smiling face is only needed after the welcome delay, so it stays off
    // the critical path and loads once the page has finished loading.
    const smile = mascot.querySelector('.mascot-smile');
    const loadSmile = () => {
        if (!smile || smile.getAttribute('src')) return;
        smile.src = window.matchMedia('(max-width: 700px)').matches ? smileSmall : smileLarge;
    };
    if (document.readyState === 'complete') loadSmile();
    else window.addEventListener('load', loadSmile, { once: true });

    function setSmile(smiling) {
        // never swap to a face that has not arrived yet
        if (smiling && smile && !(smile.complete && smile.naturalWidth)) {
            loadSmile();
            smile.addEventListener('load', () => setSmile(true), { once: true });
            return;
        }
        mascot.classList.toggle('is-smiling', smiling);
        mascot.setAttribute('aria-pressed', String(smiling));
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let welcome;
    const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer.disconnect();
        if (!reducedMotion.matches) welcome = window.setTimeout(() => setSmile(true), 1400);
    });
    observer.observe(mascot);

    mascot.addEventListener('click', () => {
        observer.disconnect();
        window.clearTimeout(welcome);
        setSmile(!mascot.classList.contains('is-smiling'));
    });
}

/**
 * Toggle for showing more/less news items
 * Add class 'news-expandable' to news-list and limit initial display
 */
function initNewsToggle() {
    const newsList = document.querySelector('.news-list');
    if (!newsList) return;

    const newsItems = newsList.querySelectorAll('.news-item');
    const maxVisible = 8; // Number of news items to show initially

    if (newsItems.length > maxVisible) {
        newsList.classList.add('news-expandable');
        newsItems.forEach((item, index) => {
            if (index >= maxVisible) {
                item.classList.add('news-extra', 'is-collapsed');
            }
        });

        // Create toggle button
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'news-toggle';
        toggleBtn.type = 'button';
        toggleBtn.textContent = `Show more (${newsItems.length - maxVisible} more)`;
        toggleBtn.setAttribute('aria-expanded', 'false');

        let expanded = false;
        toggleBtn.addEventListener('click', function() {
            expanded = !expanded;
            newsItems.forEach((item, index) => {
                if (index >= maxVisible) {
                    item.classList.toggle('is-collapsed', !expanded);
                }
            });
            toggleBtn.setAttribute('aria-expanded', String(expanded));
            toggleBtn.textContent = expanded 
                ? 'Show less' 
                : `Show more (${newsItems.length - maxVisible} more)`;
        });

        newsList.parentNode.appendChild(toggleBtn);
    }
}

function initPublicationAccordion() {
    const items = document.querySelectorAll('.pub-item');
    if (!items.length) return;

    const mobileQuery = window.matchMedia('(max-width: 900px)');

    function setDetails(details, expanded) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (expanded) details.hidden = false;
        if (reduceMotion || typeof details.animate !== 'function') {
            details.hidden = !expanded;
            return;
        }

        const height = details.scrollHeight;
        const animation = details.animate([
            { height: expanded ? '0px' : `${height}px`, opacity: expanded ? 0 : 1, transform: expanded ? 'translateY(-4px)' : 'none' },
            { height: expanded ? `${height}px` : '0px', opacity: expanded ? 1 : 0, transform: expanded ? 'none' : 'translateY(-4px)' },
        ], { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });

        details.style.overflow = 'hidden';
        animation.finished.finally(() => {
            details.style.overflow = '';
            details.hidden = !expanded;
        });
    }

    function placeDetailsForViewport(item, isMobile) {
        const content = item.querySelector('.pub-content');
        const details = item.querySelector('.pub-details') || item.nextElementSibling;
        if (!content || !details || !details.classList.contains('pub-details')) return;

        if (isMobile) {
            if (details.parentElement !== content) {
                content.appendChild(details);
            }
            details.classList.add('pub-details-mobile');
        } else {
            if (details.parentElement !== content) {
                content.appendChild(details);
            }
            details.classList.remove('pub-details-mobile');
            details.hidden = false;
        }
    }

    function syncAccordionState() {
        items.forEach(item => {
            const toggle = item.querySelector('.pub-toggle');
            const details = item.querySelector('.pub-details') || item.nextElementSibling;
            if (!toggle) return;

            if (mobileQuery.matches) {
                const expanded = item.classList.contains('pub-expanded');
                placeDetailsForViewport(item, true);
                toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
                if (details && details.classList.contains('pub-details')) {
                    details.hidden = !expanded;
                }
            } else {
                item.classList.remove('pub-expanded');
                placeDetailsForViewport(item, false);
                toggle.setAttribute('aria-expanded', 'true');
            }
        });
    }

    items.forEach(item => {
        const toggle = item.querySelector('.pub-toggle');
        if (!toggle) return;

        toggle.addEventListener('click', function() {
            if (!mobileQuery.matches) return;
            item.classList.toggle('pub-expanded');
            const expanded = item.classList.contains('pub-expanded');
            const details = item.querySelector('.pub-details') || item.nextElementSibling;
            toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            if (details && details.classList.contains('pub-details')) {
                setDetails(details, expanded);
            }
        });
    });

    syncAccordionState();

    if (typeof mobileQuery.addEventListener === 'function') {
        mobileQuery.addEventListener('change', syncAccordionState);
    } else if (typeof mobileQuery.addListener === 'function') {
        mobileQuery.addListener(syncAccordionState);
    }
}

function initVisitorMap() {
    const container = document.querySelector('[data-visitor-map-src]');
    if (!container) return;

    const script = document.createElement('script');
    script.id = 'mapmyvisitors';
    script.src = container.dataset.visitorMapSrc;
    script.async = true;
    container.replaceChildren(script);
}

/**
 * Utility: Format date
 * @param {string} dateStr - Date string (e.g., "2025-12-29")
 * @returns {string} Formatted date (e.g., "Dec 2025")
 */

/**
 * Conference photos open full size in a native <dialog>.
 */
function initPhotoLightbox() {
    const dialog = document.querySelector('.photo-lightbox');
    const image = dialog?.querySelector('img');
    if (!dialog || !image || typeof dialog.showModal !== 'function') return;

    document.querySelectorAll('.pub-gallery-item').forEach(button => {
        button.addEventListener('click', () => {
            const thumb = button.querySelector('img');
            image.src = button.dataset.full;
            image.alt = thumb?.alt || '';
            dialog.showModal();
        });
    });

    // A click on the backdrop (outside the photo) closes it.
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
}

/**
 * "Visitor map" button: shows the map under the closing block. The map's
 * script also counts the visit, so it loads for everyone once the page has
 * finished loading (off the critical path), not only when the map is opened.
 */
function initVisitorToggle() {
    const button = document.querySelector('.visitor-toggle');
    const panel = document.getElementById(button?.getAttribute('aria-controls') || '');
    if (!button || !panel) return;

    const loadMap = () => {
        if (!document.querySelector('#mapmyvisitors')) initVisitorMap();
    };
    if (document.readyState === 'complete') loadMap();
    else window.addEventListener('load', loadMap, { once: true });

    button.addEventListener('click', () => {
        const open = panel.hidden;
        panel.hidden = !open;
        button.setAttribute('aria-expanded', String(open));
        if (open) loadMap();
    });
}

/**
 * "More about me": each row's arrow folds its panel open or shut.
 * Without JS every panel simply stays open.
 */
function initMoreAbout() {
    const group = document.querySelector('.more-about');
    if (!group) return;

    group.querySelectorAll('.more-toggle').forEach(toggle => {
        const panel = document.getElementById(toggle.getAttribute('aria-controls') || '');
        if (!panel) return;
        toggle.setAttribute('aria-expanded', 'false');
        toggle.addEventListener('click', () => {
            const open = toggle.getAttribute('aria-expanded') !== 'true';
            toggle.setAttribute('aria-expanded', String(open));
            panel.classList.toggle('is-open', open);
        });
    });
}

/**
 * Phones get one compact header row; the section links open as a panel.
 */
function initMobileMenu() {
    const header = document.querySelector('.story-header');
    const toggle = header?.querySelector('.story-menu-toggle');
    const links = header?.querySelector('.story-nav-links');
    if (!header || !toggle || !links) return;

    const setOpen = open => {
        header.classList.toggle('is-menu-open', open);
        toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-menu-open')));
    links.addEventListener('click', event => {
        if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('click', event => {
        if (!header.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && header.classList.contains('is-menu-open')) {
            setOpen(false);
            toggle.focus();
        }
    });
    window.matchMedia('(min-width: 701px)').addEventListener('change', () => setOpen(false));
}
