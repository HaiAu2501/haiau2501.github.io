const VIEW_W = 480;
const CY = 34;

const rider = (path, { dur = 1.8, begin = 0, cls = 'ov-fill-red', r = 2.6 } = {}) => `
    <circle r="${r}" class="${cls}" opacity="0">
        <animateMotion dur="${dur}s" begin="${-begin}s" repeatCount="indefinite" path="${path}"/>
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur="${dur}s" begin="${-begin}s" repeatCount="indefinite"/>
    </circle>`;

const text = (x, y, value, cls = 'ov-label') => `<text x="${x}" y="${y}" class="${cls}">${value}</text>`;

/* ========================================================================
 * Paper figures: two-row method diagrams placed as a card under a paper.
 * Rows sit in dashed frames with a legend; stages share four fixed columns
 * so both rows line up, and arrows only ever run between stages or frames.
 * ===================================================================== */

const FIG_H = 244;
const COLS = [76, 186, 296, 406];

const hArrow = (from, to, y, { ride = true, begin = 0 } = {}) => {
    const dir = Math.sign(to - from);
    return `<path d="M${from} ${y} L${to} ${y}" class="ov-line"/>
        <path d="M${to - dir * 5} ${y - 4} L${to} ${y} L${to - dir * 5} ${y + 4}" class="ov-line"/>
        ${ride ? rider(`M${from} ${y} L${to - dir * 4} ${y}`, { dur: 1.6, begin }) : ''}`;
};

const vArrow = (x, from, to, caption) => `
    <path d="M${x} ${from} L${x} ${to}" class="ov-line"/>
    <path d="M${x - 4} ${to - Math.sign(to - from) * 5} L${x} ${to} L${x + 4} ${to - Math.sign(to - from) * 5}" class="ov-line"/>
    ${rider(`M${x} ${from} L${x} ${to - Math.sign(to - from) * 4}`, { dur: 1.4, cls: 'ov-fill-champ' })}
    ${text(x - 10, (from + to) / 2 + 4, caption, 'ov-label ov-label-sm ov-anchor-end')}`;

// Row legend only: the figure blends into the page instead of being boxed.
const frame = (y, h, legend) => text(240, y + 4, legend, 'ov-legend ov-anchor-middle');

const figGlyphs = {
    // Program graph: the selected parent pulses, a new child keeps appearing.
    graph: (cx, cy, { pick = true } = {}) => {
        const n = [[cx, cy - 16], [cx - 18, cy - 2], [cx + 18, cy - 2], [cx - 26, cy + 14], [cx - 9, cy + 14], [cx + 12, cy + 14]];
        const child = [cx + 28, cy + 14];
        const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]];
        return `${edges.map(([a, b]) => `<line x1="${n[a][0]}" y1="${n[a][1]}" x2="${n[b][0]}" y2="${n[b][1]}" class="ov-edge"/>`).join('')}
            <line x1="${n[2][0]}" y1="${n[2][1]}" x2="${child[0]}" y2="${child[1]}" class="ov-edge ov-red-line ov-grow"/>
            ${n.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" class="${pick && i === 2 ? 'ov-box ov-red ov-solid ov-pick' : 'ov-node'}"/>`).join('')}
            <circle cx="${child[0]}" cy="${child[1]}" r="4" class="ov-fill-red ov-pop" style="transform-origin:${child[0]}px ${child[1]}px"/>`;
    },

    // UCB selection: the highlight walks over the tree.
    ucb: (cx, cy) => {
        const n = [[cx, cy - 16], [cx - 18, cy - 2], [cx + 18, cy - 2], [cx - 26, cy + 14], [cx - 9, cy + 14], [cx + 12, cy + 14], [cx + 26, cy + 14]];
        const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
        return `${edges.map(([a, b]) => `<line x1="${n[a][0]}" y1="${n[a][1]}" x2="${n[b][0]}" y2="${n[b][1]}" class="ov-edge"/>`).join('')}
            ${n.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" class="ov-node"/>`).join('')}
            <circle r="6.5" class="ov-ring-static">
                <animate attributeName="cx" values="${[0, 2, 5, 0, 1, 4].map(i => n[i][0]).join(';')}" dur="4.2s" calcMode="discrete" repeatCount="indefinite"/>
                <animate attributeName="cy" values="${[0, 2, 5, 0, 1, 4].map(i => n[i][1]).join(';')}" dur="4.2s" calcMode="discrete" repeatCount="indefinite"/>
            </circle>`;
    },

    // Preference reversals between the synthetic ranking and the oracle.
    reversal: (cx, cy) => {
        const left = [cy - 14, cy, cy + 14];
        return `${left.map(y => `<rect x="${cx - 26}" y="${y - 3}" width="14" height="6" rx="2" class="ov-fill-champ"/><rect x="${cx + 12}" y="${y - 3}" width="14" height="6" rx="2" class="ov-fill-white"/>`).join('')}
            <line x1="${cx - 10}" y1="${cy + 14}" x2="${cx + 10}" y2="${cy + 14}" class="ov-edge"/>
            <line x1="${cx - 10}" y1="${cy - 14}" x2="${cx + 10}" y2="${cy}" class="ov-path ov-red ov-blink"/>
            <line x1="${cx - 10}" y1="${cy}" x2="${cx + 10}" y2="${cy - 14}" class="ov-path ov-red ov-blink"/>
            ${text(cx - 19, cy - 22, 'f̃', 'ov-label ov-label-xs')}${text(cx + 19, cy - 22, 'f', 'ov-label ov-label-xs')}`;
    },

    llm: (cx, cy) => `
        <rect x="${cx - 24}" y="${cy - 18}" width="48" height="36" rx="9" class="ov-box ov-red ov-solid"/>
        ${[-10, -1, 8].map((dx, i) => `<rect x="${cx + dx - 1}" y="${cy - 8}" width="5" height="16" rx="2.5" class="ov-fill-red ov-think" style="animation-delay:${i * 0.18}s"/>`).join('')}`,

    // Novelty gate: candidates fall into a funnel; redundant ones are rejected.
    gate: (cx, cy) => `
        <path d="M${cx - 24} ${cy - 16} L${cx + 24} ${cy - 16} L${cx + 6} ${cy + 4} L${cx + 6} ${cy + 18} L${cx - 6} ${cy + 18} L${cx - 6} ${cy + 4} Z" class="ov-box ov-champ ov-solid"/>
        ${[[-12, 'ov-fill-red', 0], [4, 'ov-fill-champ', 0.7], [14, 'ov-fill-muted', 1.4]].map(([dx, cls, b], i) => i === 2
            ? `<circle r="2.6" class="${cls}" opacity="0"><animateMotion dur="2.1s" begin="${-b}s" repeatCount="indefinite" path="M${cx + dx} ${cy - 24} L${cx + 12} ${cy - 10} L${cx + 30} ${cy - 2}"/><animate attributeName="opacity" values="0;1;1;0" dur="2.1s" begin="${-b}s" repeatCount="indefinite"/></circle>`
            : `<circle r="2.6" class="${cls}" opacity="0"><animateMotion dur="2.1s" begin="${-b}s" repeatCount="indefinite" path="M${cx + dx} ${cy - 24} L${cx} ${cy + 2} L${cx} ${cy + 24}"/><animate attributeName="opacity" values="0;1;1;0" dur="2.1s" begin="${-b}s" repeatCount="indefinite"/></circle>`).join('')}`,

    // Frozen portfolio of objectives.
    portfolio: (cx, cy) => `${[-19, 0, 19].map((dx, i) => `
        <rect x="${cx + dx - 8}" y="${cy - 16}" width="16" height="32" rx="4" class="ov-box ov-solid ${i === 1 ? 'ov-red' : 'ov-champ'}"/>
        ${[0, 1, 2].map(r => `<rect x="${cx + dx - 4}" y="${cy - 9 + r * 7}" width="${[8, 6, 7][(i + r) % 3]}" height="2.4" rx="1.2" class="ov-fill-muted"/>`).join('')}`).join('')}`,

    // Thompson sampling: Beta posteriors sharpen, a sample marks the winner.
    thompson: (cx, cy) => {
        const bell = (mu, s, h) => `M${cx - 28} ${cy + 16} C${mu - s} ${cy + 16} ${mu - s * 0.5} ${cy + 16 - h} ${mu} ${cy + 16 - h} S${mu + s} ${cy + 16} ${cx + 28} ${cy + 16}`;
        return `<line x1="${cx - 28}" y1="${cy + 16}" x2="${cx + 28}" y2="${cy + 16}" class="ov-edge"/>
            <path class="ov-path ov-champ" d="${bell(cx - 10, 16, 18)}"><animate attributeName="d" dur="4s" repeatCount="indefinite" values="${bell(cx - 10, 16, 14)};${bell(cx - 12, 12, 22)};${bell(cx - 10, 16, 14)}"/></path>
            <path class="ov-path ov-red" d="${bell(cx + 8, 14, 20)}"><animate attributeName="d" dur="4s" repeatCount="indefinite" values="${bell(cx + 6, 18, 16)};${bell(cx + 10, 8, 30)};${bell(cx + 6, 18, 16)}"/></path>
            <circle r="2.8" class="ov-fill-red"><animate attributeName="cx" dur="1.3s" repeatCount="indefinite" calcMode="discrete" values="${cx + 9};${cx - 11};${cx + 12};${cx + 8}"/><animate attributeName="cy" dur="4s" repeatCount="indefinite" values="${cy - 2};${cy - 14};${cy - 2}"/></circle>`;
    },

    // Persistent workers running in parallel lanes.
    workers: (cx, cy) => [-12, 0, 12].map((dy, i) => `
        <line x1="${cx - 28}" y1="${cy + dy}" x2="${cx + 28}" y2="${cy + dy}" class="ov-edge"/>
        <circle r="3.2" cy="${cy + dy}" class="${i === 1 ? 'ov-fill-red' : 'ov-fill-champ'}">
            <animate attributeName="cx" values="${cx - 26};${cx + 26}" dur="${[2.2, 1.6, 2.8][i]}s" repeatCount="indefinite"/>
        </circle>`).join(''),

    // Best-so-far objective value steps down; the shared incumbent is starred.
    incumbent: (cx, cy) => {
        const steps = `M${cx - 28} ${cy - 14} H${cx - 14} V${cy - 4} H${cx - 2} V${cy + 2} H${cx + 12} V${cy + 10} H${cx + 26}`;
        return `<path d="M${cx - 30} ${cy - 20} V${cy + 18} H${cx + 30}" class="ov-line"/>
            <path d="${steps}" pathLength="1" class="ov-path ov-red ov-draw ov-thick"/>
            <path d="M${cx + 26} ${cy + 3} l1.8 3.8 4.2 .6 -3 2.9 .7 4.1 -3.7 -2 -3.7 2 .7 -4.1 -3 -2.9 4.2 -.6 z" class="ov-fill-champ ov-twinkle" style="transform-origin:${cx + 26}px ${cy + 9}px"/>`;
    },

    // A new task batch slides in on top of the replayed ones.
    batch: (cx, cy) => `
        <rect x="${cx - 14}" y="${cy - 18}" width="34" height="26" rx="4" class="ov-box ov-ghost"/>
        <rect x="${cx - 18}" y="${cy - 13}" width="34" height="26" rx="4" class="ov-box ov-solid ov-ghost"/>
        <g class="ov-slide">
            <rect x="${cx - 22}" y="${cy - 8}" width="34" height="26" rx="4" class="ov-box ov-solid ov-champ"/>
            ${[0, 1, 2].map(r => `<circle cx="${cx - 15}" cy="${cy - 1 + r * 6}" r="1.6" class="ov-fill-champ"/><rect x="${cx - 11}" y="${cy - 2 + r * 6}" width="${[16, 12, 18][r]}" height="2.4" rx="1.2" class="ov-fill-muted"/>`).join('')}
        </g>`,

    // LLM with its three operators: Lift, Bridge, Reflect take turns.
    operators: (cx, cy, { keys = ['L', 'B', 'R'] } = {}) => `
        <rect x="${cx - 28}" y="${cy - 18}" width="56" height="36" rx="9" class="ov-box ov-red ov-solid"/>
        ${keys.map((k, i) => `
            <rect x="${cx - 22 + i * 16}" y="${cy - 8}" width="13" height="16" rx="4" class="ov-op" style="animation-delay:${i * 0.8}s"/>
            ${text(cx - 15.5 + i * 16, cy + 4, k, 'ov-glyph-text ov-glyph-sm')}`).join('')}`,

    // Team execution: three heterogeneous agents and the marginal gain.
    team: (cx, cy) => `
        <circle cx="${cx - 22}" cy="${cy - 6}" r="6" class="ov-box ov-solid ov-red"/>
        <path d="M${cx - 8} ${cy - 13} L${cx - 1} ${cy - 1} L${cx - 15} ${cy - 1} Z" class="ov-box ov-solid ov-champ"/>
        <rect x="${cx + 3}" y="${cy - 12}" width="12" height="12" rx="2.5" class="ov-box ov-solid ov-white"/>
        <line x1="${cx - 22}" y1="${cy + 12}" x2="${cx + 26}" y2="${cy + 12}" class="ov-edge"/>
        <rect x="${cx - 22}" y="${cy + 9}" width="40" height="6" rx="3" class="ov-fill-red ov-gain"/>
        ${text(cx + 25, cy - 2, 'Δ', 'ov-glyph-text ov-glyph-sm')}`,

    // Distil: executable code becomes a short textual principle.
    distill: (cx, cy) => `
        <rect x="${cx - 24}" y="${cy - 18}" width="48" height="36" rx="6" class="ov-box ov-solid ov-white"/>
        <g class="ov-swap-a">${text(cx, cy + 5, '{ }', 'ov-glyph-text')}</g>
        <g class="ov-swap-b">${[0, 1, 2].map(r => `<rect x="${cx - 15}" y="${cy - 8 + r * 7}" width="${[30, 22, 26][r]}" height="3" rx="1.5" class="ov-fill-champ"/>`).join('')}</g>`,

    // Reveal: a principle is broadcast to every teammate's archive.
    reveal: (cx, cy) => {
        const targets = [[cx - 22, cy - 14], [cx + 22, cy - 14], [cx, cy + 16]];
        return `<rect x="${cx - 6}" y="${cy - 6}" width="12" height="12" rx="3" class="ov-fill-champ"/>
            ${targets.map(([x, y], i) => `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="ov-edge"/>
                ${rider(`M${cx} ${cy} L${x} ${y}`, { dur: 1.5, begin: i * 0.5, cls: 'ov-fill-champ', r: 2 })}
                <circle cx="${x}" cy="${y}" r="5" class="ov-box ov-solid ${['ov-red', 'ov-champ', 'ov-white'][i]}"/>`).join('')}`;
    },

    // Outer controller: UCB picks which strategy tree to grow next.
    trees: (cx, cy) => {
        const roots = [-22, 0, 22].map(dx => [cx + dx, cy - 11]);
        return `${roots.map(([x, y], i) => `
            <line x1="${x}" y1="${y}" x2="${x - 6}" y2="${y + 16}" class="ov-edge"/>
            <line x1="${x}" y1="${y}" x2="${x + 6}" y2="${y + 16}" class="ov-edge"/>
            <circle cx="${x}" cy="${y}" r="4" class="ov-node"/>
            <circle cx="${x - 6}" cy="${y + 16}" r="3" class="ov-fill-champ"/>
            <circle cx="${x + 6}" cy="${y + 16}" r="3" class="ov-fill-champ"/>
            ${text(x, y + 32, `π${['₁', '₂', '₃'][i]}`, 'ov-label ov-label-xs')}`).join('')}
            <circle r="7" cy="${cy - 11}" class="ov-ring-static">
                <animate attributeName="cx" values="${roots.map(([x]) => x).join(';')};${roots[1][0]}" dur="3.6s" calcMode="discrete" repeatCount="indefinite"/>
            </circle>`;
    },

    // Two players take turns; the move token passes back and forth.
    players: (cx, cy) => `
        <line x1="${cx - 14}" y1="${cy}" x2="${cx + 14}" y2="${cy}" class="ov-edge ov-dashed"/>
        <circle cx="${cx - 20}" cy="${cy}" r="10" class="ov-box ov-solid ov-red"/>
        <circle cx="${cx + 20}" cy="${cy}" r="10" class="ov-box ov-solid ov-champ"/>
        ${text(cx - 20, cy + 4, 'A', 'ov-glyph-text ov-glyph-sm')}${text(cx + 20, cy + 4, 'B', 'ov-glyph-text ov-glyph-sm')}
        <circle r="3" cy="${cy}" class="ov-fill-white">
            <animate attributeName="cx" values="${cx - 8};${cx + 8};${cx - 8}" dur="1.8s" repeatCount="indefinite" calcMode="spline" keySplines="0.6 0 0.4 1;0.6 0 0.4 1"/>
        </circle>`,

    // Reward: improvement over the baseline and over the rival.
    duel: (cx, cy) => `
        <line x1="${cx - 24}" y1="${cy + 18}" x2="${cx + 24}" y2="${cy + 18}" class="ov-edge"/>
        <line x1="${cx - 26}" y1="${cy}" x2="${cx + 26}" y2="${cy}" class="ov-line ov-dashed"/>
        <rect x="${cx - 16}" y="${cy - 16}" width="12" height="34" rx="2" class="ov-fill-red ov-bar"/>
        <rect x="${cx + 4}" y="${cy - 6}" width="12" height="24" rx="2" class="ov-fill-champ ov-bar" style="animation-delay:0.3s"/>
        ${text(cx - 10, cy - 20, 'A', 'ov-label ov-label-xs')}${text(cx + 10, cy - 10, 'B', 'ov-label ov-label-xs')}`,

    // The full solver: K strategy components wired together.
    solver: (cx, cy, { sweep = false } = {}) => `
        <rect x="${cx - 30}" y="${cy - 14}" width="60" height="28" rx="6" class="ov-frame"/>
        ${[-18, 0, 18].map((dx, i) => `
            ${i < 2 ? `<line x1="${cx + dx + 6}" y1="${cy}" x2="${cx + dx + 12}" y2="${cy}" class="ov-line"/>` : ''}
            <rect x="${cx + dx - 6}" y="${cy - 6}" width="12" height="12" rx="3" class="${sweep ? 'ov-box ov-solid ov-champ ov-sweep' : 'ov-fill-champ'}" style="animation-delay:${i * 0.8}s"/>
            ${text(cx + dx, cy + 24, `π${['₁', '₂', '₃'][i]}`, 'ov-label ov-label-xs')}`).join('')}`,

    // Accept only if the update beats both the baseline and the rival.
    accept: (cx, cy) => `
        <line x1="${cx - 26}" y1="${cy - 4}" x2="${cx + 26}" y2="${cy - 4}" class="ov-line ov-dashed"/>
        <line x1="${cx - 26}" y1="${cy + 6}" x2="${cx + 26}" y2="${cy + 6}" class="ov-line ov-red-line ov-dashed"/>
        <line x1="${cx - 24}" y1="${cy + 18}" x2="${cx + 24}" y2="${cy + 18}" class="ov-edge"/>
        <rect x="${cx - 18}" y="${cy - 14}" width="14" height="32" rx="2" class="ov-fill-champ ov-bar"/>
        <path d="M${cx + 4} ${cy - 10} L${cx + 10} ${cy - 4} L${cx + 22} ${cy - 18}" pathLength="1" class="ov-path ov-red ov-draw ov-thick"/>`,

    // Synergy: components reinforce each other once tuned together.
    synergy: (cx, cy) => {
        const n = [[cx, cy - 15], [cx - 18, cy + 12], [cx + 18, cy + 12]];
        const ring = `M${n[0][0]} ${n[0][1]} L${n[2][0]} ${n[2][1]} L${n[1][0]} ${n[1][1]} Z`;
        return `<path d="${ring}" class="ov-edge"/>
            ${[0, 0.9, 1.8].map(b => rider(ring, { dur: 2.7, begin: b, cls: 'ov-fill-red', r: 2 })).join('')}
            ${n.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" class="ov-box ov-solid ${['ov-red', 'ov-champ', 'ov-white'][i]}"/>`).join('')}`;
    },

    // Endorse: principles that help downstream gain support in public memory.
    endorse: (cx, cy) => {
        const n = [[cx, cy - 16], [cx - 18, cy - 1], [cx + 18, cy - 1], [cx - 26, cy + 14], [cx - 9, cy + 14], [cx + 10, cy + 14], [cx + 26, cy + 14]];
        const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
        return `${edges.map(([a, b]) => `<line x1="${n[a][0]}" y1="${n[a][1]}" x2="${n[b][0]}" y2="${n[b][1]}" class="ov-edge"/>`).join('')}
            ${n.map(([x, y], i) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" rx="2" class="${[2, 4].includes(i) ? 'ov-fill-red ov-endorse' : 'ov-fill-champ'}" style="transform-origin:${x}px ${y}px;animation-delay:${i * 0.3}s"/>`).join('')}`;
    },

    // Prune: low-utility leaves fade out to keep the memory compact.
    prune: (cx, cy) => {
        const n = [[cx, cy - 16], [cx - 18, cy - 1], [cx + 18, cy - 1], [cx - 26, cy + 14], [cx - 9, cy + 14], [cx + 10, cy + 14], [cx + 26, cy + 14]];
        const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
        const cut = new Set([3, 6]);
        return `${edges.map(([a, b]) => `<line x1="${n[a][0]}" y1="${n[a][1]}" x2="${n[b][0]}" y2="${n[b][1]}" class="ov-edge${cut.has(b) ? ' ov-prune' : ''}"/>`).join('')}
            ${n.map(([x, y], i) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" rx="2" class="${cut.has(i) ? 'ov-fill-muted ov-prune' : 'ov-fill-champ'}"/>`).join('')}
            ${[...cut].map(i => `<path d="M${n[i][0] - 5} ${n[i][1] - 9} L${n[i][0] + 5} ${n[i][1] - 3}" class="ov-path ov-red ov-blink"/>`).join('')}`;
    },
};

function twoRow({ rows, between }) {
    const ROW1 = 22;
    const ROW2 = 160;
    let out = frame(8, 114, rows[0].legend) + frame(146, 104, rows[1].legend);

    rows.forEach((row, r) => {
        const cy = (r ? ROW2 : ROW1) + CY;
        const placed = row.stages.map(stage => ({ ...stage, cx: COLS[stage.col] }));
        placed.forEach(stage => {
            out += figGlyphs[stage.g](stage.cx, cy, stage);
            out += text(stage.cx, cy + 44, stage.label, 'ov-label ov-fig-label');
        });
        for (let i = 0; i < placed.length - 1; i++) {
            const a = placed[i];
            const b = placed[i + 1];
            const dir = Math.sign(b.cx - a.cx);
            out += hArrow(a.cx + dir * (a.w / 2 + 8), b.cx - dir * (b.w / 2 + 8), cy, { begin: i * 0.45 });
        }
        if (row.loop) {
            const first = placed[0];
            const last = placed[placed.length - 1];
            const y = cy + 56;
            const xr = 460;
            const xl = 20;
            const midL = 196;
            const midR = 284;
            const path = `M${last.cx + last.w / 2 + 6} ${cy} H${xr} V${y} H${xl} V${cy} H${first.cx - first.w / 2 - 6}`;
            out += `<path d="M${last.cx + last.w / 2 + 6} ${cy} H${xr} V${y} H${midR}" class="ov-line ov-dashed"/>
                <path d="M${midL} ${y} H${xl} V${cy} H${first.cx - first.w / 2 - 6}" class="ov-line ov-dashed"/>
                <path d="M${first.cx - first.w / 2 - 11} ${cy - 4} L${first.cx - first.w / 2 - 6} ${cy} L${first.cx - first.w / 2 - 11} ${cy + 4}" class="ov-line"/>
                ${text(240, y + 4, row.loop, 'ov-label ov-fig-label')}
                ${rider(path, { dur: 5, cls: 'ov-fill-champ', r: 2.4 })}`;
        }
    });

    out += vArrow(COLS[between.col], 8 + 114 + 2, 146 - 2, between.label, between.side);
    return out;
}

const paperFigures = {
    scope: {
        rows: [
            {
                legend: 'DISCOVERY',
                loop: 'expand graph',
                stages: [
                    { g: 'graph', col: 0, w: 60, label: 'program graph' },
                    { g: 'reversal', col: 1, w: 56, label: 'reversals' },
                    { g: 'llm', col: 2, w: 48, label: 'LLM revise' },
                    { g: 'gate', col: 3, w: 52, label: 'novelty gate' },
                ],
            },
            {
                legend: 'DEPLOYMENT',
                stages: [
                    { g: 'portfolio', col: 3, w: 56, label: 'portfolio' },
                    { g: 'thompson', col: 2, w: 58, label: 'Thompson' },
                    { g: 'workers', col: 1, w: 58, label: 'M workers' },
                    { g: 'incumbent', col: 0, w: 62, label: 'incumbent' },
                ],
            },
        ],
        between: { col: 3, label: 'validate · freeze' },
    },
    motif: {
        rows: [
            {
                legend: 'ROUND 1 · COMPETITION',
                loop: 'backpropagate',
                stages: [
                    { g: 'trees', col: 0, w: 64, label: 'UCB pick πₖ' },
                    { g: 'players', col: 1, w: 60, label: 'two players' },
                    { g: 'operators', col: 2, w: 56, label: 'LLM moves', keys: ['C', 'L', 'I'] },
                    { g: 'duel', col: 3, w: 52, label: 'Δ vs rival' },
                ],
            },
            {
                legend: 'ROUND 2 · SYSTEM REFINEMENT',
                stages: [
                    { g: 'solver', col: 3, w: 60, label: 'full solver' },
                    { g: 'solver', col: 2, w: 60, label: 'revisit πₖ', sweep: true },
                    { g: 'accept', col: 1, w: 52, label: 'dual accept' },
                    { g: 'synergy', col: 0, w: 48, label: 'synergy' },
                ],
            },
        ],
        between: { col: 3, label: 'new baseline' },
    },
    relic: {
        rows: [
            {
                legend: 'PRIVATE SEARCH · PER AGENT',
                loop: 'next batch',
                stages: [
                    { g: 'batch', col: 0, w: 46, label: 'task batch' },
                    { g: 'ucb', col: 1, w: 60, label: 'UCB select' },
                    { g: 'operators', col: 2, w: 56, label: 'LLM operators' },
                    { g: 'team', col: 3, w: 56, label: 'team gain' },
                ],
            },
            {
                legend: 'SHARED PRINCIPLES',
                stages: [
                    { g: 'distill', col: 3, w: 48, label: 'distill' },
                    { g: 'reveal', col: 2, w: 56, label: 'reveal' },
                    { g: 'endorse', col: 1, w: 60, label: 'endorse' },
                    { g: 'prune', col: 0, w: 60, label: 'prune' },
                ],
            },
        ],
        between: { col: 3, label: 'credit' },
    },
};

export function initPaperFigures() {
    const items = document.querySelectorAll('.pub-item[data-figure]');
    if (!items.length) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const observer = 'IntersectionObserver' in window
        ? new IntersectionObserver(entries => entries.forEach(entry => {
            const svg = entry.target;
            svg.parentElement.classList.toggle('is-playing', entry.isIntersecting);
            if (entry.isIntersecting) svg.unpauseAnimations?.();
            else svg.pauseAnimations?.();
        }), { rootMargin: '60px 0px' })
        : null;

    items.forEach(item => {
        const spec = paperFigures[item.dataset.figure];
        if (!spec) return;
        const figure = document.createElement('div');
        figure.className = 'ongoing-visual pub-figure';
        figure.setAttribute('aria-hidden', 'true');
        figure.innerHTML = `<svg viewBox="0 0 ${VIEW_W} ${FIG_H}" xmlns="http://www.w3.org/2000/svg">${twoRow(spec)}</svg>`;
        // Keep the figure outside the card so opening it preserves the card's size.
        const wrap = document.createElement('div');
        wrap.className = 'pub-figure-wrap';
        wrap.id = `pub-figure-${item.dataset.figure}`;
        const inner = document.createElement('div');
        inner.className = 'pub-figure-inner';
        inner.appendChild(figure);
        wrap.appendChild(inner);
        item.after(wrap);

        // The Method button opens the figure on demand.
        item.classList.add('has-figure');
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'pub-figure-chip';
        chip.setAttribute('aria-controls', wrap.id);
        chip.setAttribute('aria-expanded', 'false');
        chip.setAttribute('aria-label', 'Toggle method figure');
        chip.innerHTML = 'Method<svg viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="2 2 6 6 10 2"/></svg>';
        chip.addEventListener('click', () => {
            const open = wrap.classList.toggle('is-open');
            chip.setAttribute('aria-expanded', String(open));
        });
        item.querySelector('.pub-links')?.prepend(chip);

        const svg = figure.firstElementChild;
        if (reduceMotion) {
            svg.pauseAnimations?.();
            svg.setCurrentTime?.(1.6);
        } else if (observer) {
            svg.pauseAnimations?.();
            observer.observe(svg);
        } else {
            figure.classList.add('is-playing');
        }
    });
}
