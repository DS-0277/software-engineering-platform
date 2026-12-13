/*
 * Software Architecture course, chapter 12 widgets (capstone projects).
 * All three are DK.story scenes in the warm, colourful style.
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };

  /* -------------------------------------------------- 12.1 Fernbrook over five years */
  reg('evolution-story', function (host) {
    var MODS = ['mCat', 'mSrch', 'mCart', 'mOrd', 'mFul', 'mCust'];
    var EDGE = ['shop', 'cdn'];
    DK.story(host, {
      layout: 'screen', height: 410,
      zones: { modz: { label: 'Modular monolith', x: 1.4, z: -0.9, w: 6.8, d: 6.4, color: C.amber } },
      nodes: {
        shop: { label: 'Shoppers', kind: 'crowd', x: -9.6, z: 0, scale: 0.55 },
        cdn: { label: 'CDN', kind: 'cloud', x: -6.6, z: 0, color: C.sky },
        facade: { label: 'Routing facade', kind: 'lb', x: -3.6, z: 0, color: C.violet },
        mono: { label: 'Fernbrook shop', sub: 'one big monolith', x: 1.4, z: 0, color: C.orange, scale: 1.3 },
        db: { label: 'Shop DB', kind: 'db', x: 7.6, z: 0 },
        mCat: { label: 'Catalogue', kind: 'box', x: -0.6, z: -1.1, color: C.green, scale: 0.6 },
        mSrch: { label: 'Search', kind: 'box', x: 1.4, z: -1.1, color: C.sky, scale: 0.6 },
        mCart: { label: 'Cart + checkout', kind: 'box', x: 3.4, z: -1.1, color: C.orange, scale: 0.6 },
        mOrd: { label: 'Orders', kind: 'box', x: -0.6, z: 1.1, color: C.pink, scale: 0.6 },
        mFul: { label: 'Fulfilment', kind: 'box', x: 1.4, z: 1.1, color: C.teal, scale: 0.6 },
        mCust: { label: 'Customers', kind: 'box', x: 3.4, z: 1.1, color: C.blue, scale: 0.6 },
        srch: { label: 'Search service', x: 0.4, z: 4.8, color: C.sky, scale: 0.75 },
        idx: { label: 'Search index', kind: 'cache', x: 3.6, z: 4.8, scale: 0.8 },
        ev: { label: 'Product events', kind: 'queue', x: 7, z: 3.6 },
        chk: { label: 'Checkout service', x: -1.6, z: -6.6, color: C.orange, scale: 0.75 },
        pay: { label: 'Payments', x: 4.4, z: -6.6, color: C.violet, scale: 0.75 }
      },
      links: [['shop', 'cdn'], ['cdn', 'mono'], ['mono', 'db'], ['cdn', 'mCat'], ['mCat', 'db'], ['cdn', 'facade'], ['facade', 'mCat'], ['facade', 'srch'], ['srch', 'idx'], ['mCat', 'ev', 'async'], ['ev', 'srch', 'async'], ['facade', 'chk'], ['chk', 'pay'], ['chk', 'mOrd', 'async']],
      stats: [{ id: 'year', label: 'Year', icon: '📅' }, { id: 'teams', label: 'Teams', icon: '👥' }, { id: 'deploy', label: 'Deploys', icon: '🚀' }],
      steps: [
        { title: 'One tangled monolith', tag: 'YEAR 0', show: EDGE.concat(['mono', 'db']), links: [0, 1, 2], zones: [], state: { mono: 'hot' }, badges: { mono: 'a change to search breaks checkout' },
          flows: [{ path: ['shop', 'cdn', 'mono', 'db'], rate: 1.2, reply: true }],
          stats: { year: '0', teams: '1 (8 devs)', deploy: ['weekly, often broken', 'warn'] },
          html: '<p>Eight developers, one codebase, one database. Every part reaches into every other, so a change to search can break checkout. There is no reason to split it up, but there is every reason to give it structure.</p>' },
        { title: 'Make module boundaries real', tag: 'YEAR 1 · ADR-001', show: EDGE.concat(MODS, ['db']), links: [0, 3, 4], zones: ['modz'], state: { mCat: 'new', mSrch: 'new', mCart: 'new', mOrd: 'new', mFul: 'new', mCust: 'new' },
          badges: { mCat: '', mSrch: '', mCart: '', mOrd: '', mFul: '', mCust: 'own tables, no cross-imports' },
          flows: [{ path: ['shop', 'cdn', 'mCat', 'db'], rate: 1.1, reply: true }],
          stats: { year: '1', teams: '2', deploy: ['daily, one deployable', 'ok'] },
          html: '<p>Event storming finds six contexts; the code moves into modules, each owning its tables. A pipeline check fails any import across module internals. Still <b>one deployable</b>, but now with seams where it could be cut.</p>' },
        { title: 'Extract Search, which earned it', tag: 'YEARS 2-3 · ADR-007', show: EDGE.concat(['facade', 'mCat', 'mCart', 'mOrd', 'mFul', 'mCust', 'db', 'srch', 'idx', 'ev']), links: [0, 4, 5, 6, 7, 8, 9, 10], zones: ['modz'], state: { srch: 'new', facade: 'new' },
          badges: { srch: 'own index, own team', ev: 'ProductChanged', facade: 'can flip back', mCat: '', mCust: '' },
          flows: [{ path: ['shop', 'cdn', 'facade', 'srch', 'idx'], rate: 1.2, reply: true }, { path: ['mCat', 'ev', 'srch'], kind: 'evt', rate: 0.6 }, { path: ['facade', 'mCat', 'db'], rate: 0.6, reply: true }],
          stats: { year: '3', teams: '4 (30 devs)', deploy: ['Search deploys alone', 'ok'] },
          html: '<p>Search needs a special index and gets 20× more reads, and its team is stuck on the monolith\'s release train. Behind a <b>routing facade</b> it moves to its own service, fed by product events, after four weeks in shadow mode. Everything else stays modular.</p>' },
        { title: 'Checkout and Payments for the peaks', tag: 'YEARS 4-5 · ADR-012', show: EDGE.concat(['facade', 'mCat', 'mOrd', 'mFul', 'mCust', 'db', 'srch', 'idx', 'ev', 'chk', 'pay']), links: [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], zones: ['modz'], state: { chk: 'new', pay: 'new' },
          badges: { chk: 'daily deploys', pay: 'only home of card data', mOrd: '', facade: '', ev: '' },
          flows: [{ path: ['shop', 'cdn', 'facade', 'chk', 'pay'], rate: 1.2, reply: true }, { path: ['chk', 'mOrd'], kind: 'evt', rate: 0.7 }, { path: ['facade', 'srch', 'idx'], rate: 0.6, reply: true }],
          stats: { year: '5', teams: '5 (40 devs)', deploy: ['each team at its own pace', 'ok'] },
          html: '<p>Spring sales and a checkout team that wants daily deploys justify extracting <b>Checkout</b>; card-compliance rules justify a small <b>Payments</b> service, the only place card data exists. Catalogue, Orders, Fulfilment and Customers stay in the modular monolith: no driver asked them to move.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 12.2 Riverside: from events to contexts */
  reg('hospital-story', function (host) {
    var CH = ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8', 'e9'];
    var SV = ['sAdm', 'sClin', 'sPh', 'sBill', 'sLab', 'ev'];
    var INZ = { e1: [-6, -4], e2: [-6, -2.8], e3: [-6, -1.6], e8: [-6, -0.4], e4: [0, -3.4], e5: [0, -1.6], e6: [6, -3.4], e7: [6, -1.6], e9: [3.6, 4.8] };
    DK.story(host, {
      layout: 'screen', height: 410,
      zones: {
        zAdm: { label: 'Admissions', x: -6, z: -2.4, w: 4.8, d: 5.6, color: C.sky },
        zClin: { label: 'Clinical records', x: 0, z: -2.4, w: 4.8, d: 5.6, color: C.orange },
        zPh: { label: 'Pharmacy', x: 6, z: -2.4, w: 4.8, d: 5.6, color: C.green },
        zLab: { label: 'Laboratory (ACL)', x: -2.6, z: 4.6, w: 4.6, d: 3.2, color: C.violet },
        zBill: { label: 'Billing (ACL)', x: 3.6, z: 4.6, w: 4.6, d: 3.2, color: C.slate }
      },
      nodes: {
        e1: { label: 'Patient referred', kind: 'chip', x: -8, z: -1.2, color: C.amber, scale: 1.3 },
        e2: { label: 'Appointment booked', kind: 'chip', x: -6, z: 1.2, color: C.amber, scale: 1.3 },
        e3: { label: 'Patient admitted', kind: 'chip', x: -4, z: -1.2, color: C.amber, scale: 1.3 },
        e4: { label: 'Observation recorded', kind: 'chip', x: -2, z: 1.2, color: C.amber, scale: 1.3 },
        e5: { label: 'Diagnosis made', kind: 'chip', x: 0, z: -1.2, color: C.amber, scale: 1.3 },
        e6: { label: 'Medication prescribed', kind: 'chip', x: 2, z: 1.2, color: C.amber, scale: 1.3 },
        e7: { label: 'Medication dispensed', kind: 'chip', x: 4, z: -1.2, color: C.amber, scale: 1.3 },
        e8: { label: 'Patient discharged', kind: 'chip', x: 6, z: 1.2, color: C.amber, scale: 1.3 },
        e9: { label: 'Claim sent', kind: 'chip', x: 8, z: -1.2, color: C.amber, scale: 1.3 },
        staff: { label: 'Clinical staff', kind: 'crowd', x: -11.4, z: -3, scale: 0.4, color: C.teal },
        idp: { label: 'Identity + audit', kind: 'tower', x: -11.4, z: 1.8, color: C.violet, scale: 0.55 },
        sAdm: { label: 'Admissions', x: -6, z: -1.8, color: C.sky, scale: 0.75 },
        sClin: { label: 'Clinical records', x: 0, z: -1.8, color: C.orange, scale: 0.75 },
        sPh: { label: 'Pharmacy', x: 6, z: -1.8, color: C.green, scale: 0.75 },
        sLab: { label: 'Lab systems', kind: 'box', x: -2.6, z: 5, color: C.violet, scale: 0.65 },
        sBill: { label: 'Billing vendor', kind: 'box', x: 3.6, z: 5, color: C.slate, scale: 0.65 },
        ev: { label: 'Patient events', kind: 'queue', x: 0, z: 1.8 }
      },
      links: [['sAdm', 'ev', 'async'], ['sClin', 'ev', 'async'], ['ev', 'sPh', 'async'], ['ev', 'sBill', 'async'], ['sLab', 'sClin'], ['staff', 'idp'], ['idp', 'sAdm'], ['idp', 'sClin'], ['idp', 'sPh']],
      stats: [{ id: 'stage', label: 'Stage', icon: '🧭' }, { id: 'parts', label: 'On the board', icon: '🗂' }, { id: 'guard', label: 'Guard rails', icon: '🛡' }],
      steps: [
        { title: 'The patient journey on a wall', tag: 'EVENT STORMING', show: CH, links: [], zones: [],
          stats: { stage: 'big-picture storming', parts: '9 domain events', guard: '–' },
          html: '<p>Doctors, nurses, pharmacists, billing staff and engineers put orange sticky notes on a wall: everything that <b>happens</b> to a patient, in time order. Arguments about wording ("admitted" or "registered"?) are where the real domain knowledge appears.</p>' },
        { title: 'Clusters become bounded contexts', tag: 'CONTEXTS', show: CH, links: [], zones: ['zAdm', 'zClin', 'zPh', 'zBill'], at: INZ,
          stats: { stage: 'finding boundaries', parts: '4 contexts + 1 external', guard: '–' },
          html: '<p>Events that belong together, and the people who care about them, form clusters: <b>Admissions</b>, <b>Clinical records</b>, <b>Pharmacy</b> and <b>Billing</b>. "Patient" means a bed occupant in one, a clinical subject in another, and an account in Billing.</p>' },
        { title: 'One service per context, events between', tag: 'CONTEXT MAP', show: SV, links: [0, 1, 2, 3, 4], zones: ['zAdm', 'zClin', 'zPh', 'zLab', 'zBill'], state: { sClin: 'new' },
          badges: { sClin: 'core, built in-house', sAdm: '', sPh: 'listens for events', sBill: '', sLab: '', ev: '' },
          flows: [{ path: ['sAdm', 'ev', 'sPh'], kind: 'evt', rate: 0.7 }, { path: ['sClin', 'ev', 'sBill'], kind: 'evt', rate: 0.6 }, { path: ['sLab', 'sClin'], rate: 0.5, reply: true }],
          stats: { stage: 'service-based style', parts: '3 services + 2 integrations', guard: '–' },
          html: '<p>A <b>service-based</b> style fits a 30-person IT team: one coarse service per context, linked by a shared patient id and events. Billing and lab systems stay external, each behind an anti-corruption layer, so their models never leak into the core.</p>' },
        { title: 'Identity, access and audit around everything', tag: 'SECURITY', show: SV.concat(['staff', 'idp']), links: [0, 1, 2, 3, 4, 5, 6, 7, 8], zones: ['zAdm', 'zClin', 'zPh', 'zLab', 'zBill'], state: { idp: 'work' },
          badges: { idp: 'SSO + MFA', staff: '', sClin: 'encrypted', sAdm: '', sPh: '', sBill: '', sLab: '', ev: '' },
          flows: [{ path: ['staff', 'idp', 'sClin'], rate: 1, reply: true }, { path: ['staff', 'idp', 'sPh'], rate: 0.6, reply: true }],
          stats: { stage: 'security + compliance', parts: '+ identity, audit', guard: 'break-glass, audited' },
          html: '<p>Every request passes single sign-on with MFA and attribute rules ("a nurse on Ward 4 sees Ward 4 patients"). Emergencies use <b>break-glass</b> access: allowed, reasoned and always audited. Records are encrypted and stay in the country.</p>' },
        { title: 'Fitness functions keep it honest', tag: 'GUARD RAILS', show: SV.concat(['staff', 'idp']), links: [0, 1, 2, 3, 4, 5, 6, 7, 8], zones: ['zAdm', 'zClin', 'zPh', 'zLab', 'zBill'], state: { sClin: 'check', sPh: 'check', idp: 'check' },
          badges: { sClin: 'only writer ✓', sPh: 'p99 < 500 ms ✓', idp: 'reads audited ✓', ev: 'no data in logs ✓', staff: '', sAdm: '', sBill: '', sLab: '' },
          flows: [{ path: ['staff', 'idp', 'sClin'], rate: 0.8, reply: true }, { path: ['sAdm', 'ev', 'sPh'], kind: 'evt', rate: 0.6 }],
          stats: { stage: 'evolving safely', parts: 'checked in CI and production', guard: ['5 fitness functions', 'ok'] },
          html: '<p>Automated checks guard what matters most: only Clinical records writes records, every read is audited, prescribing stays fast, no patient data reaches logs, and failover drills pass. Teams can change anything else freely.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 12.3 how a learning platform like this one works */
  reg('platform-story', function (host) {
    var BASE = ['learner', 'browser', 'cdn'];
    DK.story(host, {
      layout: 'screen', height: 400,
      zones: {
        dev: { label: 'In the browser', x: 2.8, z: -0.6, w: 11.6, d: 8.2, color: C.amber },
        cz: { label: 'Courses (content)', x: 5.2, z: -2.8, w: 7.6, d: 3.4, color: C.pink }
      },
      nodes: {
        learner: { label: 'Learner', kind: 'crowd', x: -10, z: 0, scale: 0.45 },
        browser: { label: 'Course app', kind: 'box', x: -2, z: 0, color: C.blue, scale: 0.8 },
        cdn: { label: 'Static files', sub: 'website or folder', kind: 'cloud', x: -6.4, z: 3.6, color: C.sky },
        engine: { label: 'Lesson engine', x: 1.6, z: 0, color: C.orange, scale: 0.8 },
        c1: { label: 'JavaScript', kind: 'box', x: 2.6, z: -2.4, color: C.amber, scale: 0.55 },
        c2: { label: 'Python', kind: 'box', x: 5.2, z: -2.4, color: C.green, scale: 0.55 },
        c3: { label: 'Architecture', kind: 'box', x: 7.8, z: -2.4, color: C.violet, scale: 0.55 },
        kit: { label: 'Design kit', sub: '2D + 3D visuals', x: 6, z: 1.4, color: C.teal, scale: 0.7 },
        store: { label: 'Local progress', kind: 'db', x: 1.6, z: 2.8, scale: 0.65, color: C.pink },
        ci: { label: 'CI checks', kind: 'tower', x: -7.6, z: -3.4, color: C.slate, scale: 0.55 },
        sync: { label: 'Sync service', sub: 'optional, later', x: 6, z: 5.6, color: C.violet, scale: 0.7 }
      },
      links: [['learner', 'browser'], ['browser', 'cdn'], ['browser', 'engine'], ['engine', 'c1'], ['engine', 'c2'], ['engine', 'c3'], ['engine', 'kit'], ['engine', 'store'], ['ci', 'cdn', 'async'], ['store', 'sync', 'async']],
      stats: [{ id: 'server', label: 'Servers to run', icon: '🖥' }, { id: 'offline', label: 'Works offline', icon: '📴' }, { id: 'cost', label: 'Running cost', icon: '💰' }],
      steps: [
        { title: 'Just files', tag: 'STATIC', show: BASE, links: [0, 1], zones: [], minSpan: 12, badges: { cdn: 'HTML, CSS, JS', browser: 'opens index.html' },
          flows: [{ path: ['learner', 'browser', 'cdn'], rate: 1, reply: true }],
          stats: { server: ['0', 'ok'], offline: 'after first load', cost: ['≈ 0', 'ok'] },
          html: '<p>The whole platform is static files: HTML, CSS and JavaScript. A free static host serves them online, or the learner opens them from a folder. No server and no database: nothing costs money or breaks at night.</p>' },
        { title: 'One engine, courses as content', tag: 'MICROKERNEL', show: BASE.concat(['engine', 'c1', 'c2', 'c3']), links: [0, 1, 2, 3, 4, 5], zones: ['dev', 'cz'], state: { engine: 'work' },
          badges: { engine: 'renders any lesson', c3: 'lessons as data', cdn: '' },
          flows: [{ path: ['browser', 'engine', 'c3'], rate: 0.9, reply: true }],
          stats: { server: ['0', 'ok'], offline: 'yes', cost: ['≈ 0', 'ok'] },
          html: '<p>One shared <b>lesson engine</b> renders lessons, quizzes and exercises from data. Each course is a folder of content. A new course adds content, not engine code: the microkernel idea from chapter 4.</p>' },
        { title: 'Visuals plug in by name', tag: 'PLUG-INS', show: BASE.concat(['engine', 'c1', 'c2', 'c3', 'kit']), links: [0, 2, 3, 4, 5, 6], zones: ['dev', 'cz'], state: { kit: 'new' },
          badges: { kit: 'reg(name, fn)', engine: 'places visuals by heading', c3: '' },
          flows: [{ path: ['engine', 'kit'], rate: 0.9, reply: true }],
          stats: { server: ['0', 'ok'], offline: 'yes', cost: ['≈ 0', 'ok'] },
          html: '<p>Interactive 2D and 3D visuals register themselves by name, and lessons place them under a heading. A visual that fails shows a friendly message instead of breaking the lesson. This scene is one of them.</p>' },
        { title: 'Progress stays on the device', tag: 'OFFLINE', show: BASE.concat(['engine', 'c1', 'c2', 'c3', 'kit', 'store']), links: [0, 2, 3, 4, 5, 6, 7], zones: ['dev', 'cz'], state: { cdn: 'down', store: 'new' },
          badges: { cdn: 'no network', store: 'stable lesson ids', browser: 'still works', kit: '' },
          flows: [{ path: ['learner', 'browser', 'engine', 'store'], rate: 1, reply: true }],
          stats: { server: ['0', 'ok'], offline: ['yes', 'ok'], cost: ['≈ 0', 'ok'] },
          html: '<p>Progress is saved in the browser under a key per course. Lesson ids never change, so progress survives every update. With the network gone, everything still works.</p>' },
        { title: 'Checks before anything is published', tag: 'FITNESS FUNCTIONS', show: BASE.concat(['engine', 'c1', 'c2', 'c3', 'kit', 'store', 'ci']), links: [0, 1, 2, 3, 4, 5, 6, 7, 8], zones: ['dev', 'cz'], state: { ci: 'check' },
          badges: { ci: 'ids, widgets, solutions ✓', cdn: 'publish only if green', store: '' },
          flows: [{ path: ['ci', 'cdn'], kind: 'evt', rate: 0.8 }, { path: ['learner', 'browser', 'cdn'], rate: 0.6, reply: true }],
          stats: { server: ['0', 'ok'], offline: 'yes', cost: ['≈ 0', 'ok'] },
          html: '<p>Every change runs automated checks: lesson structure, unique ids, a visual for every lesson, and every exercise solution passing its tests. Only then are the files published. These checks are the platform\'s fitness functions.</p>' },
        { title: 'Later: optional sync', tag: 'EVOLUTION', show: BASE.concat(['engine', 'c1', 'c2', 'c3', 'kit', 'store', 'ci', 'sync']), links: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], zones: ['dev', 'cz'], state: { sync: 'new' },
          badges: { sync: 'only if signed in', store: 'syncs in the background', ci: '' },
          flows: [{ path: ['store', 'sync'], kind: 'evt', rate: 0.7 }, { path: ['learner', 'browser', 'engine', 'store'], rate: 0.8, reply: true }],
          stats: { server: '1 (optional)', offline: ['still yes', 'ok'], cost: 'small' },
          html: '<p>If learners later want progress on several devices, an <b>optional sync service</b> copies the local store in the background. The app never waits for it, so the offline promise holds. That is the design doc you write in this capstone.</p>' }
      ]
    });
  });
})();
