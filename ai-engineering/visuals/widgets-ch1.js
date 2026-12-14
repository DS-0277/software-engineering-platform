/*
 * AI Engineering course, chapter 1 widgets (Foundations of AI Engineering).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };

  /* -------------------------------------------------- 1.1 the AI stack (3D story) */
  reg('ai-stack-story', function (host) {
    var ALL = ['user', 'ui', 'prompt', 'rag', 'tools', 'guard', 'evals', 'pick', 'tune', 'serve', 'gpu', 'store'];
    DK.story(host, {
      layout: 'screen', height: 400,
      nodes: {
        user: { label: 'User', kind: 'crowd', x: -9, z: -4, scale: 0.4 },
        ui: { label: 'App / UI', kind: 'box', x: -5.5, z: -4, color: C.orange, scale: 0.7 },
        prompt: { label: 'Prompts', kind: 'box', x: -2.5, z: -4, color: C.amber, scale: 0.6 },
        rag: { label: 'Retrieval', kind: 'db', x: 0.5, z: -4, color: C.teal, scale: 0.6 },
        tools: { label: 'Tools', kind: 'box', x: 3.5, z: -4, color: C.pink, scale: 0.6 },
        guard: { label: 'Guardrails', kind: 'lb', x: 6.5, z: -4, color: C.red, scale: 0.7 },
        evals: { label: 'Evals & monitoring', kind: 'box', x: 9.3, z: -4, color: C.violet, scale: 0.6 },
        pick: { label: 'Model choice', kind: 'hex', x: -2.5, z: 0, color: C.sky, scale: 0.75 },
        tune: { label: 'Fine-tuning', kind: 'hex', x: 1, z: 0, color: C.blue, scale: 0.75 },
        serve: { label: 'Model server', kind: 'hex', x: 4.5, z: 0, color: C.violet, scale: 0.75 },
        gpu: { label: 'GPUs', kind: 'tower', x: -0.5, z: 4, color: C.slate, scale: 0.55 },
        store: { label: 'Storage & network', kind: 'slab', x: 3.5, z: 4, color: C.slate, scale: 0.55 }
      },
      links: [['user', 'ui'], ['ui', 'prompt'], ['prompt', 'rag'], ['rag', 'tools'], ['tools', 'guard'], ['guard', 'evals'], ['prompt', 'pick'], ['pick', 'tune'], ['tune', 'serve'], ['serve', 'gpu'], ['serve', 'store'], ['pick', 'serve']],
      stats: [{ id: 'layer', label: 'Layer', icon: '🧱' }, { id: 'who', label: 'Who usually owns it', icon: '👩‍💻' }, { id: 'share', label: 'Share of AI engineering work', icon: '📊' }],
      steps: [
        { title: 'A whole AI product', tag: 'OVERVIEW', show: ALL, state: {},
          flows: [{ path: ['user', 'ui', 'prompt', 'pick', 'serve', 'gpu'], rate: 0.9, reply: true }],
          stats: { layer: 'all three', who: 'many teams', share: '100%' },
          html: '<p>A request travels down from the user, through the application, into a model running on hardware, and the answer comes back up. Three layers: <b>application</b> (top row), <b>model</b> (middle) and <b>infrastructure</b> (bottom).</p>' },
        { title: 'The application layer', tag: 'LAYER 1', show: ALL, state: { pick: 'dim', tune: 'dim', serve: 'dim', gpu: 'dim', store: 'dim' },
          badges: { prompt: 'what to ask', rag: 'what to show it', tools: 'what it may do', guard: 'what is allowed', evals: 'is it good?' },
          flows: [{ path: ['user', 'ui', 'prompt', 'rag', 'tools', 'guard', 'evals'], rate: 1.1 }],
          stats: { layer: 'application', who: ['AI engineers', 'ok'], share: ['most of it', 'ok'] },
          html: '<p>Interfaces, prompts, retrieval, tools, guardrails, evaluation and monitoring. Almost every AI feature starts and lives here. This is where <b>this course</b> spends most of its time.</p>' },
        { title: 'The model layer', tag: 'LAYER 2', show: ALL, state: { ui: 'dim', prompt: 'dim', rag: 'dim', tools: 'dim', guard: 'dim', evals: 'dim', gpu: 'dim', store: 'dim' },
          badges: { pick: 'which model?', tune: 'adapt it?', serve: 'run it' },
          flows: [{ path: ['pick', 'tune', 'serve'], rate: 0.9, kind: 'evt' }],
          stats: { layer: 'model', who: 'AI and ML engineers', share: 'some' },
          html: '<p>Choosing which model to call, adapting it (fine-tuning, distillation) when prompting is not enough, and serving it. Teams usually move down to this layer later, to cut cost or raise quality on a narrow task.</p>' },
        { title: 'The infrastructure layer', tag: 'LAYER 3', show: ALL, state: { ui: 'dim', prompt: 'dim', rag: 'dim', tools: 'dim', guard: 'dim', evals: 'dim', pick: 'dim', tune: 'dim' },
          badges: { gpu: 'thousands of chips', store: 'weights, data, logs' },
          flows: [{ path: ['serve', 'gpu'], rate: 1.4, reply: true }, { path: ['serve', 'store'], rate: 0.6, reply: true }],
          stats: { layer: 'infrastructure', who: 'model providers, cloud, platform teams', share: 'little (unless you self-host)' },
          html: '<p>GPUs, model servers, storage and networking. When you call a hosted model API, the provider runs all of this for you. You only manage it if you host your own models.</p>' },
        { title: 'Where a first feature lives', tag: 'IN PRACTICE', show: ALL, state: { pick: 'dim', tune: 'dim', gpu: 'dim', store: 'dim', serve: 'pass' },
          badges: { serve: 'a hosted API', ui: 'you build this…', guard: '…and this' },
          flows: [{ path: ['user', 'ui', 'prompt', 'rag', 'serve'], rate: 1, reply: true }],
          stats: { layer: 'application + a hosted API', who: ['one small team', 'ok'], share: 'day one' },
          html: '<p>A first version is usually an application calling someone else\'s model through an API. No training, no GPUs. You move down the stack only when you have a reason: cost, speed, privacy or quality on a narrow task.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 1.2 anatomy of a request (3D story) */
  reg('anatomy-story', function (host) {
    var A = ['user', 'intake', 'ctx', 'docs', 'model', 'check', 'fallback', 'log'];
    var L = [['user', 'intake'], ['intake', 'ctx'], ['ctx', 'docs'], ['ctx', 'model'], ['model', 'check'], ['check', 'user'], ['check', 'fallback'], ['fallback', 'user'], ['check', 'log']];
    DK.story(host, {
      layout: 'screen', height: 390,
      nodes: {
        user: { label: 'Customer', kind: 'crowd', x: -9, z: 0, scale: 0.4 },
        intake: { label: '1 Intake', kind: 'lb', x: -5.6, z: 0, color: C.blue, scale: 0.75 },
        ctx: { label: '2 Context', kind: 'box', x: -2.2, z: 0, color: C.amber, scale: 0.7 },
        docs: { label: 'Policy documents', kind: 'db', x: -2.2, z: -3.6, color: C.teal, scale: 0.6 },
        model: { label: '3 Model', kind: 'hex', x: 1.4, z: 0, color: C.violet, scale: 0.85 },
        check: { label: '4 Output checks', kind: 'lb', x: 5, z: 0, color: C.green, scale: 0.75 },
        fallback: { label: '5 Fallback', kind: 'box', x: 5, z: 3.6, color: C.orange, scale: 0.6 },
        log: { label: '6 Logs', kind: 'queue', x: 8.6, z: 0, color: C.pink, scale: 0.7 }
      },
      links: L,
      stats: [{ id: 'q', label: 'Question', icon: '💬' }, { id: 'ctx', label: 'Model received', icon: '📄' }, { id: 'out', label: 'Customer sees', icon: '👀' }],
      steps: [
        { title: 'The happy path', tag: 'NORMAL', show: A, state: { intake: 'pass', ctx: 'work', model: 'work', check: 'pass' },
          badges: { docs: 'RET-01 (v8, current)', check: 'cites RET-01 ✓' },
          flows: [{ path: ['user', 'intake', 'ctx', 'model', 'check', 'user'], rate: 1 }, { path: ['ctx', 'docs'], rate: 1, reply: true }, { path: ['check', 'log'], kind: 'evt', rate: 0.7 }],
          stats: { q: 'unworn jacket, 20 days?', ctx: ['RET-01: 30 days, unworn', 'ok'], out: ['"Yes, within 30 days." [RET-01]', 'ok'] },
          html: '<p>Intake checks the message, context assembly fetches the current returns policy, the model answers from it, and the output check confirms the citation points at a document that was actually supplied. Everything is logged.</p>' },
        { title: 'No relevant document', tag: 'FALLBACK', show: A, state: { intake: 'pass', ctx: 'check', model: 'work', check: 'bad', fallback: 'work' },
          badges: { docs: 'nothing matched', model: 'guesses "60 days"', check: 'no citation ✗' },
          flows: [{ path: ['user', 'intake', 'ctx', 'model', 'check', 'fallback', 'user'], rate: 1 }, { path: ['check', 'log'], kind: 'evt', rate: 0.7 }],
          stats: { q: 'return a jacket?', ctx: ['no documents', 'warn'], out: ['"I could not verify that…"', 'ok'] },
          html: '<p>The question was too vague to match a document, so the model received no policy and guessed. The output check sees no citation and the customer gets an honest fallback instead of a confident, wrong "60 days".</p>' },
        { title: 'A stale document', tag: 'BUG', show: A, state: { intake: 'pass', ctx: 'work', model: 'work', check: 'pass', docs: 'hot' },
          badges: { docs: 'RET-01 v7 (last year!)', check: 'cites RET-01 ✓' },
          flows: [{ path: ['user', 'intake', 'ctx', 'model', 'check', 'user'], rate: 1 }, { path: ['ctx', 'docs'], rate: 1, reply: true }],
          stats: { q: 'unworn jacket, 20 days?', ctx: ['RET-01 v7: 30 days', 'bad'], out: ['"Yes" (policy is now 14 days)', 'bad'] },
          html: '<p>The checks pass: the citation is real. But the index still holds last year\'s policy. The fix belongs in context assembly (re-index on every policy change), not in the model. Logging the document <b>version</b> is what lets you find this.</p>' },
        { title: 'The model is slow', tag: 'TIMEOUT', show: A, state: { intake: 'pass', ctx: 'work', model: 'down', fallback: 'work' },
          badges: { model: 'no reply after 8 s', fallback: 'show help links' },
          flows: [{ path: ['user', 'intake', 'ctx', 'model'], kind: 'fail', rate: 1 }, { path: ['fallback', 'user'], rate: 1 }],
          stats: { q: 'unworn jacket, 20 days?', ctx: 'RET-01', out: ['help article link + "try again"', 'warn'] },
          html: '<p>Model APIs are network calls to busy services. A time limit stops the customer from waiting forever; the fallback shows the policy article directly and offers to try again.</p>' },
        { title: 'Abuse at the door', tag: 'INTAKE', show: A, state: { intake: 'hot', ctx: 'dim', model: 'dim', check: 'dim' },
          badges: { intake: 'rejected: 40,000 characters' },
          flows: [{ path: ['user', 'intake'], kind: 'fail', rate: 1.6 }],
          stats: { q: 'a pasted book', ctx: ['nothing sent', 'ok'], out: '"Please keep questions short."' },
          html: '<p>Every token sent to a model costs money and time. Intake limits length and rate before anything expensive happens, the same as any other API.</p>' }
      ]
    });
  });
  /* -------------------------------------------------- 1.3 is AI the right tool? (2D explorer) */
  reg('ai-fit-explorer', function (host) {
    var Q = [
      { id: 'rule', q: 'Is there an exact rule or formula for the answer?', yes: 'Use plain code.', weight: -3 },
      { id: 'exact', q: 'Must every answer be exactly right and complete?', yes: 'Compute it in code; a model may only explain it.', weight: -2 },
      { id: 'messy', q: 'Is the input messy language, images or audio?', yes: 'This is where models shine.', weight: 2 },
      { id: 'check', q: 'Can a wrong output be caught, checked or undone?', yes: 'Mistakes can be contained.', weight: 1 },
      { id: 'costly', q: 'Would a wrong output be costly or harmful?', yes: 'Keep a person in the loop.', weight: 0 }
    ];
    var IDEAS = [
      { name: 'Route support emails', a: { rule: false, exact: false, messy: true, check: true, costly: false } },
      { name: 'Validate a postcode', a: { rule: true, exact: true, messy: false, check: true, costly: false } },
      { name: 'Calculate payroll tax', a: { rule: true, exact: true, messy: false, check: false, costly: true } },
      { name: 'Draft replies to complaints', a: { rule: false, exact: false, messy: true, check: true, costly: true } },
      { name: 'Summarise doctors\' notes', a: { rule: false, exact: false, messy: true, check: true, costly: true } },
      { name: 'Tag holiday photos', a: { rule: false, exact: false, messy: true, check: true, costly: false } },
      { name: 'Approve loans on its own', a: { rule: false, exact: false, messy: true, check: false, costly: true } }
    ];
    var ans = {}, verdict = el('div', { class: 'ww-panel' }), qs = el('div');
    var tabs = el('div');
    host.appendChild(el('div', { class: 'w-note', text: 'Pick an idea, or answer the five questions yourself for your own idea.' }));
    host.appendChild(tabs); host.appendChild(qs); host.appendChild(verdict);
    SD.tabs(tabs, IDEAS.map(function (i) { return i.name; }).concat(['My own idea']), function (i) {
      ans = i < IDEAS.length ? Object.assign({}, IDEAS[i].a) : { rule: false, exact: false, messy: false, check: false, costly: false };
      draw();
    });
    function draw() {
      qs.innerHTML = '';
      Q.forEach(function (q) {
        var row = el('div', { class: 'w-row', style: 'align-items:center;gap:8px;margin:5px 0;flex-wrap:wrap' });
        row.appendChild(el('span', { style: 'flex:1;min-width:240px;font-size:14.5px', text: q.q }));
        ['Yes', 'No'].forEach(function (lab) {
          var on = (lab === 'Yes') === !!ans[q.id];
          row.appendChild(el('button', { type: 'button', class: 'ww-choice' + (on ? ' on' : ''), text: lab, onclick: function () { ans[q.id] = lab === 'Yes'; draw(); } }));
        });
        qs.appendChild(row);
      });
      var v, tone, why = [];
      Q.forEach(function (q) { if (ans[q.id]) why.push(q.yes); });
      if (ans.rule) { v = 'Use plain code'; tone = 'warn'; }
      else if (ans.exact && !ans.messy) { v = 'Use plain code'; tone = 'warn'; }
      else if (!ans.messy) { v = 'Probably plain code (or a simple ML model)'; tone = 'warn'; }
      else if (ans.costly && !ans.check) { v = 'Model augments a person, who decides'; tone = 'bad'; }
      else if (ans.costly) { v = 'Model assists: it drafts, a person approves'; tone = 'warn'; }
      else { v = 'Use a model, and automate it'; tone = 'ok'; }
      var col = { ok: '#3f9a5a', warn: '#c8811f', bad: '#c2453a' }[tone];
      verdict.innerHTML = '<div style="font:800 17px var(--sans);color:' + col + '">' + esc(v) + '</div>' + (why.length ? '<ul style="margin:6px 0 0">' + why.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '');
    }
  });

  /* -------------------------------------------------- 1.3 automate, assist, augment (3D story) */
  reg('control-story', function (host) {
    var A = ['in', 'model', 'act', 'human', 'out'];
    DK.story(host, {
      layout: 'screen', height: 360,
      nodes: {
        in: { label: 'Request', kind: 'queue', x: -8, z: 0, color: C.sky, scale: 0.7 },
        model: { label: 'Model', kind: 'hex', x: -3.5, z: 0, color: C.violet, scale: 0.85 },
        human: { label: 'Person', kind: 'crowd', x: 1, z: -3, scale: 0.4 },
        act: { label: 'Action', kind: 'box', x: 4.5, z: 0, color: C.orange, scale: 0.7 },
        out: { label: 'Outcome', kind: 'box', x: 8.5, z: 0, color: C.green, scale: 0.6 }
      },
      links: [['in', 'model'], ['model', 'act'], ['model', 'human'], ['human', 'act'], ['act', 'out']],
      stats: [{ id: 'mode', label: 'Mode', icon: '🎛' }, { id: 'cost', label: 'Cost of a mistake', icon: '⚠️' }, { id: 'who', label: 'Who decides', icon: '🧑‍⚖️' }],
      steps: [
        { title: 'Automate', tag: 'MODEL ACTS', show: A, links: [0, 1, 4], state: { human: 'dim', model: 'work' }, badges: { model: 'tags the photo', act: 'saved', out: 'easy to fix' },
          flows: [{ path: ['in', 'model', 'act', 'out'], rate: 1.6 }],
          stats: { mode: 'automate', cost: ['low, reversible', 'ok'], who: 'the model' },
          html: '<p>Photo tags, email routing into queues people watch anyway, spam filtering. Mistakes are cheap and reversible, so the model acts alone, at full speed.</p>' },
        { title: 'Assist', tag: 'PERSON APPROVES', show: A, links: [0, 2, 3, 4], state: { model: 'work', human: 'check' }, badges: { model: 'drafts a reply', human: 'edits, then sends', act: 'sent' },
          flows: [{ path: ['in', 'model', 'human', 'act', 'out'], rate: 1 }],
          stats: { mode: 'assist', cost: ['costly, quick to check', 'warn'], who: 'a person, with a draft' },
          html: '<p>Customer replies, refund suggestions, code changes. The model does the slow part (writing a draft); a person checks and approves in seconds. Most new features should start here.</p>' },
        { title: 'Augment', tag: 'PERSON DECIDES', show: A, links: [0, 2, 3, 4], state: { model: 'pass', human: 'work' }, badges: { model: 'finds and summarises', human: 'weighs it and decides', act: 'decision' },
          flows: [{ path: ['in', 'model', 'human'], rate: 0.8 }, { path: ['human', 'act', 'out'], rate: 0.5 }],
          stats: { mode: 'augment', cost: ['serious', 'bad'], who: 'a person' },
          html: '<p>Medical, legal and financial decisions. The model gathers evidence and highlights what matters; the human makes the decision and owns it.</p>' },
        { title: 'Earning automation', tag: 'OVER TIME', show: A, links: [0, 1, 2, 3, 4], state: { model: 'work', human: 'check' }, badges: { model: 'confidence ≥ 0.9 → acts', human: 'the rest' },
          flows: [{ path: ['in', 'model', 'act', 'out'], rate: 1.3 }, { path: ['model', 'human', 'act'], rate: 0.4 }],
          stats: { mode: 'mixed', cost: 'measured per case type', who: 'model for proven cases' },
          html: '<p>Teams often start with "assist" and, once evaluation shows the model is reliable on a type of case, let it act alone on just those cases. The rest still go to people.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 1.4 the model landscape (3D story) */
  reg('landscape-story', function (host) {
    var M = window.AIKIT.models, nodes = {}, ids = [];
    var COL = { 'frontier-xl': C.violet, 'balanced-m': C.blue, 'fast-s': C.teal, 'open-70b': C.orange, 'open-8b': C.amber };
    M.forEach(function (m) {
      // x: price (cheapest on the left), z: quality (better = further back), scale: speed. Hand-placed so labels do not overlap.
      var POS = { 'open-8b': [-7.5, 4.2], 'fast-s': [-3.8, 1.6], 'open-70b': [0.4, -0.4], 'balanced-m': [4.2, -2.2], 'frontier-xl': [8.2, -4.4] };
      var x = POS[m.id][0], z = POS[m.id][1];
      nodes[m.id] = { label: m.id, sub: m.open ? 'open weights' : 'hosted API', kind: m.open ? 'box' : 'hex', x: x, z: z, color: COL[m.id], scale: 0.55 + m.speed / 600 };
      ids.push(m.id);
    });
    nodes.cheap = { label: '← cheaper', kind: 'chip', x: -9.5, z: 5.5, color: C.slate, scale: 0.6 };
    nodes.better = { label: 'better on our eval ↑', kind: 'chip', x: -9.5, z: -5, color: C.slate, scale: 0.6 };
    var all = ids.concat(['cheap', 'better']);
    function st(m) { return { model: m.id, price: '$' + m.inPrice + ' / $' + m.outPrice + ' per M', speed: m.speed + ' tok/s, first token ' + m.ttftMs + ' ms' }; }
    DK.story(host, {
      layout: 'screen', height: 400,
      nodes: nodes, links: [],
      stats: [{ id: 'model', label: 'Model', icon: '🤖' }, { id: 'price', label: 'Price (in / out)', icon: '💲' }, { id: 'speed', label: 'Speed', icon: '⚡' }],
      steps: [
        { title: 'Five models, three trade-offs', tag: 'THE MAP', show: all, state: {},
          stats: { model: '5 candidates', price: 'left = cheaper', speed: 'bigger block = faster' },
          html: '<p>Each block is a model from the toy catalogue. Left to right: output price (log scale). Front to back: quality on our own test set. Block size: output speed. No model wins on everything.</p>' },
        { title: 'Frontier', tag: 'MOST CAPABLE', show: all, state: { 'balanced-m': 'dim', 'fast-s': 'dim', 'open-70b': 'dim', 'open-8b': 'dim' }, badges: { 'frontier-xl': 'quality 92, reasoning' },
          stats: st(M[0]),
          html: '<p>The best quality, a reasoning mode and the longest context, at the highest price and lowest speed. Worth it for hard, multi-step problems; wasted on simple ones.</p>' },
        { title: 'Mid-size', tag: 'THE DEFAULT', show: all, state: { 'frontier-xl': 'dim', 'fast-s': 'dim', 'open-70b': 'dim', 'open-8b': 'dim' }, badges: { 'balanced-m': 'quality 85, 5× cheaper' },
          stats: st(M[1]),
          html: '<p>Most production features use a model like this: good enough for most tasks, several times cheaper and faster than the frontier tier.</p>' },
        { title: 'Small', tag: 'FAST AND CHEAP', show: all, state: { 'frontier-xl': 'dim', 'balanced-m': 'dim', 'open-70b': 'dim', 'open-8b': 'dim' }, badges: { 'fast-s': 'quality 74, 40× cheaper' },
          stats: st(M[2]),
          html: '<p>Classification, extraction, routing and short answers. Often indistinguishable from bigger models on simple tasks, at a tiny fraction of the cost.</p>' },
        { title: 'Open weights', tag: 'RUN IT YOURSELF', show: all, state: { 'frontier-xl': 'dim', 'balanced-m': 'dim', 'fast-s': 'dim' }, badges: { 'open-70b': 'can stay in your network', 'open-8b': 'fits on one GPU' },
          stats: { model: 'open-70b, open-8b', price: 'hosting cost, or a provider\'s price', speed: 'depends on your hardware' },
          html: '<p>Square blocks are open-weight models. You (or a hosting company you choose) run them, so data can stay inside your network and the model never changes under you.</p>' },
        { title: 'Pick for the task', tag: 'DECISION', show: all, state: { 'frontier-xl': 'dim', 'open-8b': 'dim', 'open-70b': 'dim' }, badges: { 'fast-s': 'router: clears bar 70', 'balanced-m': 'answers: clears bar 85' },
          stats: { model: 'two models, two jobs', price: 'cheapest that clears each bar', speed: 'fast where it matters' },
          html: '<p>A real product often uses several models: a small one to route and classify, a mid-size one to answer, a frontier one only for the hardest cases. Each is the cheapest that clears its own quality bar.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 1.4 model picker (2D) */
  reg('model-picker', function (host) {
    var M = window.AIKIT.models;
    var need = { q: 70, ttft: 1000, ctx: 32000, vision: false, open: false, inTok: 1500, outTok: 300, calls: 100000 };
    var ctl = el('div'), table = el('div'), toggles = el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' });
    host.appendChild(ctl); host.appendChild(toggles); host.appendChild(table);
    SD.slider(ctl, { label: 'Minimum quality on your eval', min: 50, max: 95, value: need.q }, function (v) { need.q = v; draw(); });
    SD.slider(ctl, { label: 'Max time to first token', min: 100, max: 1500, step: 50, value: need.ttft, fmt: function (v) { return v + ' ms'; } }, function (v) { need.ttft = v; draw(); });
    SD.slider(ctl, { label: 'Context needed (tokens)', min: 8000, max: 1000000, step: 8000, value: need.ctx, fmt: SD.fmt }, function (v) { need.ctx = v; draw(); });
    SD.slider(ctl, { label: 'Calls per month', min: 1000, max: 5000000, step: 1000, value: need.calls, fmt: SD.fmt }, function (v) { need.calls = v; draw(); });
    [['vision', 'Needs images'], ['open', 'Data must stay in our network (open weights only)']].forEach(function (t) {
      var b = el('button', { type: 'button', class: 'ww-choice', text: t[1], onclick: function () { need[t[0]] = !need[t[0]]; b.classList.toggle('on', need[t[0]]); draw(); } });
      toggles.appendChild(b);
    });
    function draw() {
      var rows = M.map(function (m) {
        var why = [];
        if (m.quality < need.q) why.push('quality ' + m.quality);
        if (m.ttftMs > need.ttft) why.push('first token ' + m.ttftMs + ' ms');
        if (m.context < need.ctx) why.push('context ' + SD.fmt(m.context));
        if (need.vision && !m.vision) why.push('no images');
        if (need.open && !m.open) why.push('hosted only');
        var month = need.calls * (need.inTok * m.inPrice + need.outTok * m.outPrice) / 1e6;
        return { m: m, why: why, month: month };
      });
      var ok = rows.filter(function (r) { return !r.why.length; }).sort(function (a, b) { return a.month - b.month; });
      var best = ok[0] ? ok[0].m.id : null;
      table.innerHTML = '<div class="ai-cards">' + rows.map(function (r) {
        var cls = r.why.length ? 'bad' : r.m.id === best ? 'ok' : '';
        return '<div class="ai-card ' + cls + '"><b>' + esc(r.m.id) + (r.m.id === best ? ' ★ pick' : '') + '</b><small>' + esc(r.m.tier) + '</small><br>quality ' + r.m.quality + ' · ' + r.m.speed + ' tok/s<br>$' + SD.fmt(Math.round(r.month)) + ' / month' +
          (r.why.length ? '<br><small>✕ ' + esc(r.why.join(', ')) + '</small>' : '') + '</div>';
      }).join('') + '</div><div class="ww-panel">' + (best ? '<b>Pick ' + esc(best) + '</b>: the cheapest model that meets every requirement (' + need.inTok + ' input and ' + need.outTok + ' output tokens per call).' : '<b>No model qualifies.</b> Relax a requirement, or split the task so a cheaper model can handle part of it.') + '</div>';
    }
    draw();
  });

  /* -------------------------------------------------- 1.5 the triangle lab (2D) */
  reg('triangle-lab', function (host) {
    var M = window.AIKIT.models, cfg = { model: 1, inTok: 3000, outTok: 300, cache: false, stream: true };
    var tabs = el('div'), ctl = el('div'), stats = el('div'), bar = el('div', { class: 'ww-panel' }), toggles = el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' });
    host.appendChild(tabs); host.appendChild(ctl); host.appendChild(toggles); host.appendChild(stats); host.appendChild(bar);
    SD.tabs(tabs, M.map(function (m) { return m.id; }), function (i) { cfg.model = i; draw(); }, 1);
    SD.slider(ctl, { label: 'Input tokens (instructions, documents, history)', min: 200, max: 20000, step: 100, value: cfg.inTok, fmt: SD.fmt }, function (v) { cfg.inTok = v; draw(); });
    SD.slider(ctl, { label: 'Output tokens (answer length)', min: 20, max: 2000, step: 10, value: cfg.outTok }, function (v) { cfg.outTok = v; draw(); });
    [['cache', 'Prompt caching (90% off repeated input)'], ['stream', 'Stream the answer']].forEach(function (t) {
      var b = el('button', { type: 'button', class: 'ww-choice' + (cfg[t[0]] ? ' on' : ''), text: t[1], onclick: function () { cfg[t[0]] = !cfg[t[0]]; b.classList.toggle('on', cfg[t[0]]); draw(); } });
      toggles.appendChild(b);
    });
    function draw() {
      if (!stats.parentNode) return;
      var m = M[cfg.model];
      var prefill = cfg.inTok / 20000 * 400 * (cfg.cache ? 0.3 : 1);   // a big prompt adds to the first-token time
      var ttft = m.ttftMs + prefill, write = cfg.outTok / m.speed * 1000, total = ttft + write;
      var inCost = cfg.inTok * m.inPrice * (cfg.cache ? 0.19 : 1), cost = (inCost + cfg.outTok * m.outPrice) / 1e6;
      var feels = cfg.stream ? ttft : total;
      SD.stats(stats, [
        ['Quality (our eval)', m.quality, m.quality >= 85 ? 'ok' : m.quality >= 72 ? 'warn' : 'bad'],
        ['First text appears', (feels / 1000).toFixed(1) + ' s', feels < 1500 ? 'ok' : feels < 4000 ? 'warn' : 'bad'],
        ['Answer complete', (total / 1000).toFixed(1) + ' s', total < 4000 ? 'ok' : total < 10000 ? 'warn' : 'bad'],
        ['Cost per call', '$' + cost.toFixed(cost < 0.01 ? 5 : 3), cost < 0.003 ? 'ok' : cost < 0.02 ? 'warn' : 'bad'],
        ['Per 1M calls', '$' + SD.fmt(cost * 1e6), cost < 0.003 ? 'ok' : cost < 0.02 ? 'warn' : 'bad']
      ]);
      var w1 = ttft / total * 100;
      bar.innerHTML = '<b>Where the time goes</b><div class="ai-window" style="margin-top:6px"><span style="width:' + w1 + '%;background:#8b6bbf">' + (w1 > 12 ? 'first token ' + (ttft / 1000).toFixed(1) + ' s' : '') + '</span><span style="width:' + (100 - w1) + '%;background:#c8611f">' + (100 - w1 > 12 ? 'writing ' + cfg.outTok + ' tokens: ' + (write / 1000).toFixed(1) + ' s' : '') + '</span></div>' +
        '<b style="display:block;margin-top:8px">Where the money goes</b><div class="ai-window" style="margin-top:6px"><span style="width:' + (inCost / (cost * 1e6) * 100) + '%;background:#2a9d8f">input</span><span style="width:' + (100 - inCost / (cost * 1e6) * 100) + '%;background:#d99a2b">output</span></div>';
    }
    draw();
  });

  /* -------------------------------------------------- 1.5 where the time goes (3D story) */
  reg('latency-story', function (host) {
    var A = ['app', 'net', 'queue', 'prefill', 'decode', 'screen'];
    DK.story(host, {
      layout: 'screen', height: 370,
      nodes: {
        app: { label: 'Your app', kind: 'box', x: -9, z: 0, color: C.orange, scale: 0.65 },
        net: { label: 'Network', kind: 'cloud', x: -5.5, z: 0, color: C.sky, scale: 0.7 },
        queue: { label: 'Provider queue', kind: 'queue', x: -2, z: 0, color: C.pink, scale: 0.75 },
        prefill: { label: 'Read input (prefill)', kind: 'hex', x: 1.6, z: 0, color: C.violet, scale: 0.8 },
        decode: { label: 'Write output (decode)', kind: 'hex', x: 5.2, z: 0, color: C.teal, scale: 0.8 },
        screen: { label: 'User\'s screen', kind: 'crowd', x: 9, z: 0, scale: 0.4 }
      },
      links: [['app', 'net'], ['net', 'queue'], ['queue', 'prefill'], ['prefill', 'decode'], ['decode', 'screen']],
      stats: [{ id: 'phase', label: 'Phase', icon: '⏱' }, { id: 'first', label: 'First text', icon: '👀' }, { id: 'done', label: 'Complete', icon: '✅' }],
      steps: [
        { title: 'Getting there', tag: 'NETWORK + QUEUE', show: A, state: { net: 'work', queue: 'work' }, badges: { net: '~50 ms', queue: '0-300 ms when busy' },
          flows: [{ path: ['app', 'net', 'queue'], rate: 1.4 }],
          stats: { phase: 'transport', first: '–', done: '–' },
          html: '<p>The request crosses the internet to the provider and may wait in a queue at busy times. A few tens to a few hundred milliseconds, and mostly out of your control.</p>' },
        { title: 'Reading the prompt', tag: 'PREFILL', show: A, state: { prefill: 'work' }, badges: { prefill: '3,000 tokens at once' },
          flows: [{ path: ['queue', 'prefill'], rate: 2.4 }],
          stats: { phase: 'prefill (parallel)', first: '≈ 0.5 s', done: '–' },
          html: '<p>All input tokens are processed in parallel, so even thousands of tokens take well under a second. Very long prompts (100,000+ tokens) do add noticeable time. Together this is the <b>time to first token</b>.</p>' },
        { title: 'Writing the answer', tag: 'DECODE', show: A, state: { decode: 'hot' }, badges: { decode: 'one token at a time: 100/s' },
          flows: [{ path: ['prefill', 'decode', 'screen'], rate: 3 }],
          stats: { phase: 'decode (one by one)', first: '0.5 s', done: ['0.5 + 300 ÷ 100 = 3.5 s', 'warn'] },
          html: '<p>Each output token depends on the ones before it, so they come one at a time. 300 tokens at 100 per second is 3 seconds. This is usually the biggest part of the wait.</p>' },
        { title: 'Streaming', tag: 'FEELS FASTER', show: A, state: { decode: 'work', screen: 'pass' }, badges: { screen: 'words appear as they are written' },
          flows: [{ path: ['decode', 'screen'], rate: 4 }],
          stats: { phase: 'streamed', first: ['0.5 s', 'ok'], done: '3.5 s (unchanged)' },
          html: '<p>With streaming, each token is sent to the screen as soon as it exists. The total time is the same, but the user starts reading after half a second instead of staring at a spinner for 3.5.</p>' },
        { title: 'A reasoning model', tag: 'THINKING', show: A, state: { decode: 'hot', prefill: 'work' }, badges: { decode: '1,500 hidden thinking tokens first' },
          flows: [{ path: ['prefill', 'decode'], rate: 3.5, kind: 'evt' }],
          stats: { phase: 'thinking, then answering', first: ['≈ 15 s (after thinking)', 'bad'], done: ['≈ 18 s', 'bad'] },
          html: '<p>Reasoning models write a long hidden chain of thought before the visible answer. Those tokens cost money and time like any other output, so use reasoning where the quality gain is worth the wait.</p>' }
      ]
    });
  });
})();
