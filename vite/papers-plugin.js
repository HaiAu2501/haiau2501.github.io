import { fileURLToPath, pathToFileURL } from 'node:url';

/**
 * Builds every paper-shaped part of index.html from data/papers.js:
 *   <!-- papers:metrics -->          the web cards and printed CV summary
 *   <!-- papers:list -->             the Publications cards
 *   <!-- papers:interest KEY -->     the numbered list under an Interest
 *   <!-- papers:jsonld -->           structured data for search engines
 * Works the same in `vite` (dev) and `vite build`.
 */

const DATA = fileURLToPath(new URL('../data/papers.js', import.meta.url));

const STATUS = {
    oral: 'Oral',
    spotlight: 'Spotlight',
    poster: 'Poster',
    workshop: 'Workshop',
    preprint: 'Preprint',
    'under-review': 'Under review',
};

const CHECK = '<svg class="icon-check" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" width="12" height="12"><polyline points="20 6 9 17 4 12"/></svg>';
const CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

const attr = value => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const plain = html => html.replace(/ \|\|? /g, ' ').replace(/&#8209;/g, '\u2011').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

// 'Part one | part two' -> two phrases; on wide screens a two-line title
// breaks only between them (see .pub-phrase in story.css). ' || ' is a break
// that always happens on wide screens.
const titled = title => (/ \|\|? /.test(title)
    ? title.split(' || ').map(line => line.split(' | ')
        .map(part => `<span class="pub-phrase">${part}</span>`).join(' ')).join('<br class="pub-break"> ')
    : title);

function chip(tag, where) {
    if (STATUS[tag]) {
        const role = where === 'mobile' ? 'pub-mobile-status pub-tag' : 'pub-tag pub-primary-tag';
        return `<span class="${role} tag-${tag}">${STATUS[tag]}</span>`;
    }
    return `<span class="pub-tag tag-history" title="Submission History">${tag} ${CHECK}</span>`;
}

function authors(paper, me) {
    return paper.authors.map(entry => {
        const star = entry.endsWith('*');
        const name = star ? entry.slice(0, -1) : entry;
        const shown = name === me ? `<strong>${name}</strong>` : name;
        return `<span class="author-name">${shown}${star ? '<span class="equal-star">★</span>' : ''}</span>`;
    }).join('&nbsp;<span class="author-separator" aria-hidden="true">·</span> ');
}

// { text, after: '.pub-title' } or { text, before: '.pub-count' }; a plain
// string sits under the card
function marginNote(margin) {
    const { text, after, before } = typeof margin === 'string' ? { text: margin } : margin;
    const place = after ? ` data-after="${attr(after)}"` : before ? ` data-before="${attr(before)}"` : '';
    return `<span class="margin-note"${place} role="note">${text}</span>`;
}

function card(paper, me) {
    const clip = paper.clip === false ? '' : ' pub-line-clip';
    const classes = ['pub-item', paper.anonymous && 'pub-anonymous', paper.long && 'pub-long-paper'].filter(Boolean).join(' ');
    const figure = paper.figure ? ` data-figure="${paper.figure}"` : '';
    const note = paper.note ? `<span class="pub-link-note">${paper.note}</span>` : '';
    const mobileNote = paper.links.length ? '' : note;
    return `
                    <div class="${classes}"${figure}>${paper.count ? `
                        <span class="pub-count" aria-label="${paper.count} submissions">×${paper.count}</span>` : ''}
                        <div class="pub-content">
                            <button class="pub-toggle" type="button" aria-expanded="false">
                                <span class="pub-toggle-main">
                                    <h3 class="pub-title${clip}">${titled(paper.title)}</h3>
                                    <div class="pub-authors${clip}">
                                        <span class="pub-author-list">${authors(paper, me)}</span>
                                    </div>${paper.summary ? `
                                    <span class="pub-summary">${paper.summary}</span>` : ''}
                                </span>
                                <span class="pub-mobile-tags">
                                    ${paper.tags.map(tag => chip(tag, 'mobile')).join('\n                                    ')}${mobileNote}
                                </span>
                                <span class="pub-line">${paper.line}</span>
                                <span class="pub-toggle-icon" aria-hidden="true">
                                    ${CHEVRON}
                                </span>
                            </button>
                            <div class="pub-details">${paper.venue ? `
                                <div class="pub-venue">${paper.venue}</div>` : ''}
                                ${paper.summary
                                    ? `<div class="pub-keywords pub-tldr"><strong>TL;DR:</strong> ${paper.summary}</div>`
                                    : `<div class="pub-keywords"><strong>Keywords:</strong> ${paper.keywords}</div>`}
                                <div class="pub-links">
                                    ${[
                                        ...paper.tags.map(tag => chip(tag, 'links')),
                                        ...paper.links.map(([label, href]) => `<a href="${attr(href)}" class="pub-link" data-kind="${label.toLowerCase().replace(/\s+/g, '-')}">${label}</a>`),
                                        note,
                                    ].filter(Boolean).join('\n                                    ')}
                                </div>
                            </div>
                        </div>${paper.margin ? `
                        ${marginNote(paper.margin)}` : ''}
                    </div>${paper.gallery ? gallery(paper.gallery) : ''}`;
}

function gallery({ id, caption, photos }) {
    return `

                    <figure class="pub-gallery" aria-labelledby="${id}-gallery-caption">
                        <div class="pub-gallery-grid">
${photos.map(p => `                            <button class="pub-gallery-item" type="button" data-full="${p.full}"><img src="${p.thumb}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async" alt="${attr(p.alt)}"></button>`).join('\n')}
                        </div>
                        <figcaption id="${id}-gallery-caption">${caption}</figcaption>
                    </figure>`;
}

function list(papers, me) {
    let year = null;
    return papers.map(paper => {
        const heading = paper.year !== year ? `
                    <div class="pub-year-heading">${paper.year}</div>` : '';
        year = paper.year;
        return heading + card(paper, me);
    }).join('\n') + '\n';
}

function metrics(papers, me) {
    const publicPapers = papers.filter(paper => !paper.anonymous);
    const first = publicPapers.filter(paper => plain(paper.authors[0]).replace(/\*$/, '') === me).length;
    const astar = publicPapers.filter(paper => paper.astar).length;
    const oral = publicPapers.filter(paper => paper.tags.includes('oral')).length;
    const firstAuthorRatio = `${first}/${publicPapers.length}`;
    return `<div class="publication-metrics" aria-label="Publication metrics">
                    <div class="metric-card metric-card-red"><strong>${astar}</strong><span>A* papers</span></div>
                    <div class="metric-card metric-card-champagne"><strong>${firstAuthorRatio}</strong><span>First author</span></div>
                    <div class="metric-card metric-card-white"><strong>${String(oral).padStart(2, '0')}</strong><span>AAAI oral</span></div>
                </div>
                <p class="publication-print-summary"><strong>${firstAuthorRatio}</strong> first-author papers · <strong>${astar}</strong> A* papers</p>`;
}

// Oldest first, the way each topic grew.
function interest(papers, key) {
    const rows = [];
    [...papers].reverse().forEach(paper => {
        const topic = paper.interest;
        if (topic === key && paper.links.length) {
            rows.push(`<li><a href="${attr(paper.links[0][1])}">${paper.title.replace(/ \|\|? /g, ' ')}</a></li>`);
        } else if (topic && typeof topic === 'object' && topic[key]) {
            for (let i = 0; i < topic[key]; i += 1) rows.push('<li class="is-anonymous">Anonymous submission</li>');
        }
    });
    return rows.join('\n                                    ');
}

function jsonld(papers, me) {
    const site = 'https://haiau2501.github.io/';
    const graph = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Person',
                '@id': `${site}#me`,
                name: me,
                alternateName: ['Nguyễn Viết Tuấn Kiệt', 'Kiet'],
                url: site,
                affiliation: { '@type': 'CollegeOrUniversity', name: 'Hanoi University of Science and Technology' },
                sameAs: ['https://github.com/HaiAu2501', 'https://scholar.google.com/citations?user=opdHOGgAAAAJ'],
            },
            ...papers.filter(p => !p.anonymous && p.links.length).map(p => ({
                '@type': 'ScholarlyArticle',
                headline: plain(p.title),
                url: p.links[0][1],
                datePublished: String(p.year),
                keywords: plain(p.keywords),
                author: p.authors.map(entry => {
                    const name = entry.replace(/\*$/, '');
                    return name === me ? { '@id': `${site}#me` } : { '@type': 'Person', name };
                }),
                ...(p.venue ? { publication: plain(p.venue) } : {}),
            })),
        ],
    };
    return `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`;
}

export default function papersPlugin() {
    return {
        name: 'papers',
        configureServer(server) {
            server.watcher.add(DATA);
            server.watcher.on('change', file => {
                if (file === DATA) server.ws.send({ type: 'full-reload' });
            });
        },
        transformIndexHtml: {
            order: 'pre',
            async handler(html) {
                const { papers, ME } = await import(`${pathToFileURL(DATA).href}?t=${Date.now()}`);
                return html
                    .replace('<!-- papers:metrics -->', () => metrics(papers, ME))
                    .replace('<!-- papers:list -->', () => list(papers, ME))
                    .replace(/<!-- papers:interest (\w+) -->/g, (_, key) => interest(papers, key))
                    .replace('<!-- papers:jsonld -->', () => jsonld(papers, ME));
            },
        },
    };
}
