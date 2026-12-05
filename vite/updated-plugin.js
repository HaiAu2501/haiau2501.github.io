import { execFileSync } from 'node:child_process';

/**
 * Replaces every <!-- site:updated --> in index.html with the date of the
 * latest commit, e.g. <time datetime="2026-12-05">5 Dec 2026</time>.
 * The date is the committer's own calendar day, so a late-night commit in
 * Hanoi is not shown as the previous day by a UTC build server.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function lastCommitDay() {
    try {
        const iso = execFileSync('git', ['log', '-1', '--format=%cI'], { encoding: 'utf8' }).trim();
        if (/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso.slice(0, 10);
    } catch {
        // no git (e.g. a downloaded copy): fall back to the build day
    }
    return new Date().toISOString().slice(0, 10);
}

function stamp() {
    const day = lastCommitDay();
    const [year, month, date] = day.split('-').map(Number);
    return `<time datetime="${day}">${date} ${MONTHS[month - 1]} ${year}</time>`;
}

export default function updatedPlugin() {
    return {
        name: 'site-updated',
        transformIndexHtml: {
            order: 'pre',
            handler: html => html.replace(/<!-- site:updated -->/g, stamp),
        },
    };
}
