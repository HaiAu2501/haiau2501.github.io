/**
 * Every paper on the site, newest first. This one list builds the
 * Publications cards, the paper lists under each Interest, the publication
 * counts and the search-engine data; nothing about a paper is typed anywhere
 * else. Edit here, and the page follows on the next `npm run dev` / build.
 *
 * Fields
 *   title     HTML allowed (&#8209; is a hyphen that never breaks a line).
 *             ' | ' marks where a title that needs two lines should break
 *             on a wide screen, e.g. after the colon or before 'via', 'for';
 *             ' || ' always breaks there on a wide screen, even when the
 *             whole title would fit on one line.
 *   authors   in order; a trailing * marks equal contribution. The site
 *             owner's name (ME) is set in bold automatically.
 *   tags      status chips and venue history, in the order they show:
 *               'oral' | 'spotlight' | 'poster' | 'workshop' | 'preprint' | 'under-review'
 *               anything else is a history chip with a tick, e.g. 'AAAI 2027'
 *   line      the one short line under a phone card, e.g. 'AAAI 2026 · Oral'
 *   venue     optional full venue line, HTML allowed
 *   summary   what the paper does in a few words, well under one line; it may
 *             reuse title words but never a 3-word run of the title
 *             (the TL;DR line of a card, and the third line in the CV)
 *   keywords  for search engines; shown on the card only when there is no
 *             summary yet
 *   links     [label, url] pairs; the first is the paper itself
 *   note      optional grey note after the links, e.g. '[code coming soon]'
 *   margin    optional handwritten note with a pencil arrow, written into the
 *             free space of the card: { text, after: '.pub-title' } sits
 *             right after the title's last line, { text, before: '.pub-count' }
 *             just left of the ×N. Where there is no room (phones) it sits
 *             under the card instead.
 *   interest  which Interests topic lists it: 'aad' | 'iml' | 'robotics' |
 *             'xml' | 'rl' | 'rsi'; { xml: 2 } lists it that many times
 *             as an anonymous submission
 *   astar     true for an accepted A* main-track paper (counted on the page)
 *   long, figure, clip, count, anonymous, gallery: layout details
 *             (clip is on unless set to false)
 */

export const ME = 'Nguyen Viet Tuan Kiet';

export const papers = [
    {
        year: 2026,
        anonymous: true,
        count: 3,
        clip: false,
        title: 'Anonymous title',
        authors: [ME, 'Anonymous authors'],
        tags: ['under-review'],
        line: 'Under review',
        summary: 'To be updated after the review',
        keywords: 'Anonymous keyword',
        links: [],
        note: '[paper, code coming soon]',
        margin: { text: 'third try, fingers crossed', before: '.pub-count' },
        interest: { xml: 2 },
    },
    {
        year: 2026,
        title: 'Learn With Many, Act With One: || Exploration Under a Broadcast Action',
        authors: [ME],
        tags: ['preprint'],
        line: 'Preprint',
        summary: "Training one robot from a swarm that shares every action",
        keywords: 'Broadcast Exploration, Swarm Reinforcement Learning, Shared-Action Planning',
        links: [['Paper', 'https://www.alphaxiv.org/abs/2612.broadcast-exploration-swarm-learning']],
        interest: 'rl',
    },
    {
        year: 2026,
        title: 'Keep What Can Fail: | Storing Digital Twins as Minimal World Models for Contingencies',
        authors: [`${ME}*`, 'Bui Dinh Pham*', 'Tran Cong Dao'],
        tags: ['preprint'],
        line: 'Preprint',
        summary: "Digital twins that keep only the junctions where routes split",
        keywords: 'Digital Twins, World Models, Contingency Planning',
        links: [
            ['Paper', 'https://www.alphaxiv.org/abs/2612.keep-what-can-fail'],
            ['Code', 'https://github.com/HaiAu2501/FORKS'],
        ],
        interest: 'rl',
    },
    {
        year: 2026,
        long: true,
        figure: 'scope',
        title: 'SCOPE: Synthetic Conditional Objectives for | Policy Evolution in Black&#8209;Box Combinatorial Optimization',
        authors: [`${ME}*`, 'Nguyen Huu Duc*', 'Le Cong Bang*', 'Tran Cong Dao', 'Huynh Thi Thanh Binh'],
        tags: ['preprint'],
        line: 'Preprint',
        venue: 'Rejected at AAAI 2027',
        summary: "Learned search objectives that guide solvers under tight budgets",
        keywords: 'LLMs for Code Generation, Black-Box Optimization, Novelty Search',
        links: [['Paper', 'https://arxiv.org/abs/2607.27630']],
        note: '[code coming soon]',
        interest: 'aad',
    },
    {
        year: 2026,
        astar: true,
        title: 'Diagnose, Recover, Certify: | Task Readiness under Hidden Dynamics Changes',
        authors: [ME, 'Huynh Thi Thanh Binh'],
        tags: ['AAAI 2027'],
        line: 'AAAI 2027',
        venue: 'AAAI Conference on Artificial Intelligence, AAAI 2027',
        summary: "Finding dormant actuator faults before the robot's next task",
        keywords: 'Reinforcement Learning, Policy Adaptation, Fault Detection',
        links: [['Paper', 'https://www.alphaxiv.org/abs/2608.diagnose-recover-certify-task-readiness']],
        note: '[code coming soon]',
        interest: 'rl',
    },
    {
        year: 2026,
        title: 'Automated Neurosymbolic World Modeling | via Law Evolution and Neural Correction',
        authors: [`${ME}*`, 'Duong Quoc Chinh*', 'Nguyen Huu Duc', 'Bui Dinh Pham', 'Tran Cong Dao', 'Huynh Thi Thanh Binh'],
        tags: ['workshop', 'RSSW 2026'],
        line: 'RSS 2026 Workshop',
        venue: 'Workshop on Robot World Models, RSS 2026',
        summary: "Symbolic dynamics laws refined by neural corrections for control",
        keywords: 'Neuro-Symbolic AI, World Models, Continuous Control, Robotics',
        links: [['Paper', 'https://openreview.net/forum?id=92yyPZivbN']],
        note: '[code coming soon]',
        interest: 'robotics',
    },
    {
        year: 2026,
        title: 'SLEEP: Simulated Future Learning Environments | for Automated Evolution of Heuristic Portfolios',
        authors: [`${ME}*`, 'Nguyen Huu Duc*', 'Tran Cong Dao*', 'Bui Trong Duc', 'Huynh Thi Thanh Binh'],
        tags: ['workshop', 'ICMLW 2026'],
        line: 'ICML 2026 Workshop',
        venue: 'Workshop on Deep Learning for Code, ICML 2026',
        summary: "Heuristic portfolios that keep learning as instances drift",
        keywords: 'LLMs for Code Generation, Automatic Heuristic Design, Continual Learning',
        links: [['Paper', 'https://openreview.net/forum?id=sVYB5IihO2']],
        note: '[code coming soon]',
        interest: 'aad',
    },
    {
        year: 2026,
        long: true,
        figure: 'relic',
        clip: false,
        astar: true,
        title: 'RELIC: Revealed Principles for Learning | Interpretable Composable Skills in Multi&#8209;Agent Planning',
        authors: [`${ME}*`, 'Bui Dinh Pham*', 'Duong Quoc Chinh*', 'Dao Van Tung', 'Tran Cong Dao', 'Huynh Thi Thanh Binh'],
        tags: ['AAAI 2027', 'workshop', 'ICMLW 2026'],
        line: 'AAAI 2027',
        venue: 'AAAI Conference on Artificial Intelligence, AAAI 2027 — Earlier version at Workshop on Planning in the Era of LLMs, ICML 2026',
        summary: "Agents share principles instead of code while planning together",
        keywords: 'Multi-Agent Planning, Robotics, Program Synthesis, Skill Discovery',
        links: [
            ['Paper', 'https://arxiv.org/abs/2607.16745v2'],
            ['Workshop Version', 'https://arxiv.org/abs/2607.16745v1'],
        ],
        note: '[code coming soon]',
        interest: 'aad',
    },
    {
        year: 2026,
        long: true,
        title: 'Back to the Beginning of Heuristic Design: | Bridging Code and Knowledge with LLMs',
        authors: [ME, 'Bui Dinh Pham', 'Dao Van Tung', 'Tran Cong Dao', 'Huynh Thi Thanh Binh'],
        tags: ['preprint', 'workshop', 'ICMLW 2026'],
        line: 'ICML 2026 Workshop',
        venue: 'Rejected at NeurIPS 2026 — Early version at Workshop on Deep Learning for Code, ICML 2026',
        summary: "Searching over knowledge first, with code as its test",
        keywords: 'Automatic Heuristic Design, Combinatorial Optimization, Large Language Models',
        links: [
            ['Paper', 'https://arxiv.org/abs/2605.06123'],
            ['Workshop Version', 'https://openreview.net/forum?id=wmZ4KA2l8x'],
        ],
        note: '[code coming soon]',
        interest: 'aad',
    },
    {
        year: 2026,
        clip: false,
        title: 'Predictive Spectral Calibration | for Source&#8209;Free Test&#8209;Time Regression',
        authors: [ME, 'Huynh Thanh Trung', 'Pham Huy Hieu'],
        tags: ['workshop', 'CVPRW 2026'],
        line: 'CVPR 2026 Workshop',
        venue: 'Workshop on Test-Time Scaling for Computer Vision, CVPR 2026',
        summary: "Adapting image regressors to new domains without source data",
        keywords: 'Test-Time Adaptation, Image Regression, Feature Alignment',
        links: [['Paper', 'https://arxiv.org/abs/2603.09338']],
        note: '[code coming soon]',
    },
    {
        year: 2026,
        clip: false,
        title: 'MAPLE: Multi&#8209;Agent Prior Learning | for Constructing Tree Ensembles',
        authors: [ME, 'Nguyen Ba Thinh', 'Huynh Thanh Trung', 'Pham Huy Hieu'],
        tags: ['workshop', 'ICLRW 2026'],
        line: 'ICLR 2026 Workshop',
        venue: 'Workshop on Multi-Agent Learning and Its Opportunities in the Era of Generative AI, ICLR 2026',
        summary: "LLM feature priors that make tree ensembles more robust",
        keywords: 'Tabular Learning, Large Language Models, Multi-Agent Learning',
        links: [
            ['Paper', 'https://openreview.net/forum?id=bBIA4TVEBG'],
            ['Code', 'https://github.com/HaiAu2501/MAPLE'],
        ],
        interest: 'iml',
    },
    {
        year: 2025,
        long: true,
        figure: 'motif',
        clip: false,
        astar: true,
        title: 'MOTIF: Multi&#8209;Strategy Optimization | via Turn&#8209;Based Interactive Framework',
        authors: [ME, 'Dao Van Tung', 'Tran Cong Dao', 'Huynh Thi Thanh Binh'],
        tags: ['oral', 'AAAI 2026'],
        line: 'AAAI 2026 · Oral',
        margin: { text: 'my first oral talk!', after: '.pub-title' },
        venue: 'AAAI Conference on Artificial Intelligence, AAAI 2026',
        summary: "Two LLM agents take turns improving solver components with MCTS",
        keywords: 'Combinatorial Optimization, Automatic Algorithm Design, Multi-Agent Prompting',
        links: [
            ['Paper', 'https://arxiv.org/abs/2508.03929'],
            ['Code', 'https://github.com/HaiAu2501/MOTIF'],
            ['Poster', 'https://github.com/HaiAu2501/MOTIF/blob/main/assets/poster.pdf'],
            ['Slides', 'https://github.com/HaiAu2501/MOTIF/blob/main/assets/slides.pdf'],
        ],
        interest: 'aad',
        gallery: {
            id: 'motif',
            caption: 'MOTIF at AAAI 2026 in Singapore: the oral talk and the poster session. (I couldn’t attend because I had a final exam that day.)',
            photos: [
                { full: '/gallery/motif-1.webp', thumb: '/assets/gallery/web/motif-1-thumb.webp', width: 560, height: 420, alt: 'Presenting MOTIF as an oral talk at AAAI 2026' },
                { full: '/gallery/motif-3.webp', thumb: '/assets/gallery/web/motif-3-thumb.webp', width: 560, height: 466, alt: 'In front of the AAAI sign in Singapore' },
                { full: '/gallery/motif-2.webp', thumb: '/assets/gallery/web/motif-2-thumb.webp', width: 420, height: 560, alt: 'The MOTIF poster at AAAI 2026' },
                { full: '/gallery/motif-4.webp', thumb: '/assets/gallery/web/motif-4-thumb.webp', width: 420, height: 560, alt: 'Beside the MOTIF poster at AAAI 2026' },
            ],
        },
    },
];
