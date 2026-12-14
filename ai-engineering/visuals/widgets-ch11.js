/*
 * AI Engineering course, chapter 11 widgets (Production and LLMOps).
 */
(function () {
  'use strict';
  function animator(host) {
    var run = 0;
    return { start: function () { return ++run; }, alive: function (id) { return id === run && host.isConnected; }, stop: function () { run++; } };
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* -------------------------------------------------- 11.1 gateway under load (3D) */
  reg('gateway-load-3d', function (host) {
    var SCEN = [
      { name: 'A normal day', rate: 3, mix: { cached: 0.35, easy: 0.4, hard: 0.2, bulk: 0.05 }, outage: false, limited: 0,
        stats: { rps: '120 req/s', hit: '35%', p95: '2.1 s' },
        msg: 'About a third of requests are answered from the semantic cache without calling a model. The router sends easy ones to the small model and hard ones to the large model. Bulk jobs wait on the queue and drain steadily.' },
      { name: 'Traffic spike', rate: 7, mix: { cached: 0.4, easy: 0.33, hard: 0.17, bulk: 0.1 }, outage: false, limited: 0.08,
        stats: { rps: '390 req/s', hit: '40%', p95: '3.4 s' },
        msg: 'A sale starts. The cache absorbs more (people ask the same things), one tenant scripting requests hits its quota and bounces at the gateway (red), and bulk work piles up on the queue instead of competing with live chat.' },
      { name: 'Provider outage', rate: 3, mix: { cached: 0.3, easy: 0.3, hard: 0.35, bulk: 0.05 }, outage: true, limited: 0,
        stats: { rps: '120 req/s', hit: '30%', p95: '2.6 s' },
        msg: 'Provider A starts timing out. After three failures in a row its circuit opens, and the gateway sends hard requests to the fallback provider B. Customers see slightly slower answers, not errors.' }
    ];
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' });
    host.appendChild(tabs); host.appendChild(ctl);
    var S = scene3d(host, { distance: 21, lookY: 0, height: 460, rotY: -0.12, rotX: 1.0, sway: false, hint: 'Drag to turn · each dot is a request; colour shows its path' });
    var legend = el('div', { class: 'ai-legend' }, []);
    legend.innerHTML = '<span class="gw-c">cache hit</span><span class="gw-e">easy → small model</span><span class="gw-h">hard → large model</span><span class="gw-b">bulk → queue</span><span class="gw-r">rate limited</span>';
    var stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(legend); host.appendChild(stats); host.appendChild(note);
    var cur = 0, anim = animator(host), queueN = 0, providerFails = 0, served = { cached: 0, easy: 0, hard: 0, bulk: 0, limited: 0 };
    if (!S) return;
    var floor = S.box(22, 0.08, 14, 0xe9d3ad, 0.45); floor.position.set(0, -0.7, 0.8);
    var users = S.box(1.4, 1.2, 1.4, 0xd8b48a); users.position.set(-9, 0, 0); S.label('Customers', [-9, 1.3, 0], 'ai-pt');
    var gw = S.box(1.6, 2, 3.2, 0xc8693a); gw.position.set(-5, 0.3, 0); S.label('Gateway', [-5, 1.5, 1.9], 'ai-pt');
    var cache = S.box(1.8, 1, 1.2, 0x4caf7a); cache.position.set(-5, 0, -4.2); S.label('Semantic cache', [-5, 1.1, -4.6], 'ai-pt');
    var router = S.box(1, 1.2, 1, 0x8a6a44); router.position.set(-0.6, 0, 0); S.label('Router', [-0.6, 1.3, 0], 'ai-pt');
    var small = S.sphere(0.8, 0x2a9d8f); small.position.set(4.6, 0.1, -3.2); S.label('Small model', [4.6, 1.3, -3.2], 'ai-pt');
    var bigA = S.sphere(1, 0xe76f51); bigA.position.set(4.6, 0.2, 0); var labA = S.label('Large model · provider A', [4.6, 1.6, 0], 'ai-pt');
    var bigB = S.sphere(1, 0xb39a74); bigB.position.set(8.4, 0.2, 1.8); S.label('Fallback · provider B', [8.4, 1.6, 1.8], 'ai-pt');
    var queue = S.box(4, 0.5, 1, 0xd8c8ae); queue.position.set(-0.6, -0.3, 4.2); S.label('Queue → workers', [-0.6, 0.8, 4.2], 'ai-pt');
    var qfill = S.box(4, 0.52, 1.02, 0xa78bfa); qfill.position.set(-0.6, -0.3, 4.2); qfill.scale.x = 0.01;
    [[[-8.3, -0.5, 0], [-5.8, -0.5, 0]], [[-5, -0.5, -0.8], [-5, -0.5, -3]], [[-4.2, -0.5, 0], [-1.1, -0.5, 0]], [[-0.1, -0.5, -0.2], [3.8, -0.5, -3]], [[-0.1, -0.5, 0], [3.6, -0.5, 0]], [[-0.1, -0.5, 0.3], [7.4, -0.5, 1.8]], [[-0.6, -0.5, 0.5], [-0.6, -0.5, 3.6]], [[1.4, -0.5, 4], [4, -0.5, -2.6]]]
      .forEach(function (p) { S.line(p, 0xb59a74); });
    var COL = { cached: 0x4caf7a, easy: 0x2a9d8f, hard: 0xe76f51, bulk: 0x8b6fd6, limited: 0xd9534f };
    var pool = [];
    for (var i = 0; i < 70; i++) { var p = S.sphere(0.18, 0xffffff); p.visible = false; pool.push(p); }
    function grab(kind) {
      for (var i = 0; i < pool.length; i++) if (!pool[i].visible) { var p = pool[i]; p.visible = true; p.material.color.setHex(COL[kind]); p.position.set(-9, 0.2, (Math.random() - 0.5) * 0.8); return p; }
      return null;
    }
    function pick(mix) { var r = Math.random(), acc = 0; for (var k in mix) { acc += mix[k]; if (r < acc) return k; } return 'easy'; }
    async function travel(id, kind, sc) {
      var p = grab(kind); if (!p) return;
      var z = p.position.z;
      await S.moveTo(p, -5.6, 0.2, z, 500);
      if (!anim.alive(id)) { p.visible = false; return; }
      if (kind === 'limited') { await S.moveTo(p, -8.5, 0.6, z, 500); served.limited++; p.visible = false; return; }
      if (kind === 'cached') { await S.moveTo(p, -5, 0.4, -3.9, 300); await S.moveTo(p, -8.6, 0.4, -0.4, 500); served.cached++; p.visible = false; return; }
      await S.moveTo(p, -0.6, 0.3, z * 0.4, 600);
      if (!anim.alive(id)) { p.visible = false; return; }
      if (kind === 'bulk') { await S.moveTo(p, -2.2 + Math.random() * 3, 0.1, 4.2, 500); queueN++; p.visible = false; return; }
      if (kind === 'easy') { await S.moveTo(p, 4.2, 0.3, -3, 700); served.easy++; p.visible = false; return; }
      if (sc.outage && providerFails < 3) {
        await S.moveTo(p, 3.8, 0.3, 0, 700);
        bigA.material.color.setHex(0xd9534f); providerFails++;
        p.material.color.setHex(COL.limited);
        await S.moveTo(p, -0.4, 0.5, 0.4, 500);
        p.material.color.setHex(COL.hard);
      }
      if (sc.outage && providerFails >= 3) { labA.set('Provider A · circuit open'); await S.moveTo(p, 7.6, 0.3, 1.8, 900); }
      else await S.moveTo(p, 3.8, 0.3, 0, 700);
      served.hard++; p.visible = false;
    }
    function drawStats() {
      var sc = SCEN[cur];
      SD.stats(stats, [['Traffic', sc.stats.rps], ['Cache hit rate', sc.stats.hit, 'ok'], ['Queue depth', String(queueN), queueN > 12 ? 'warn' : ''], ['Provider A', sc.outage ? (providerFails >= 3 ? 'circuit open → B' : 'timing out') : 'healthy', sc.outage ? 'bad' : 'ok'], ['Latency p95', sc.stats.p95, sc.outage || cur === 1 ? 'warn' : 'ok']]);
      qfill.scale.x = Math.min(1, Math.max(0.01, queueN / 20));
      qfill.position.x = -2.6 + 2 * qfill.scale.x;
    }
    async function run() {
      var id = anim.start(), sc = SCEN[cur];
      queueN = 0; providerFails = 0; bigA.material.color.setHex(0xe76f51); labA.set('Large model · provider A');
      pool.forEach(function (p) { p.visible = false; });
      note.innerHTML = sc.msg;
      var tick = 0;
      while (anim.alive(id)) {
        var kind = Math.random() < sc.limited ? 'limited' : pick(sc.mix);
        travel(id, kind, sc);
        if (++tick % 4 === 0 && queueN > 0 && Math.random() < (cur === 1 ? 0.35 : 0.9)) queueN--;
        drawStats();
        await wait(1000 / sc.rate);
      }
    }
    var playing = true;
    var btn = el('button', { type: 'button', class: 'btn small', text: '❚❚ Pause', onclick: function () { playing = !playing; btn.textContent = playing ? '❚❚ Pause' : '▶ Play'; if (playing) run(); else anim.stop(); } });
    ctl.appendChild(btn);
    SD.tabs(tabs, SCEN.map(function (s) { return s.name; }), function (i) { cur = i; if (playing) run(); else { anim.stop(); drawStats(); note.innerHTML = SCEN[i].msg; } });
  });

  /* -------------------------------------------------- 11.2 perceived speed */
  reg('perceived-speed', function (host) {
    var TEXT = 'Your sofa cover left our Galway warehouse this morning. It should arrive on Tuesday 16 December. You will get a text with a 2-hour slot the day before.';
    var STEPS = ['Checking your order…', 'Looking up the courier…', 'Writing a reply…'];
    var ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), grid = el('div', { class: 'ai-speed' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctl); host.appendChild(grid); host.appendChild(stats); host.appendChild(note);
    var anim = animator(host);
    var panes = ['Spinner, then all at once', 'Streamed text', 'Progress steps, then streamed text'].map(function (t) {
      var body = el('div', { class: 'b' }), clock = el('em');
      var box = el('div', { class: 'p' }, [el('b', { text: t }), body, clock]);
      grid.appendChild(box);
      return { body: body, clock: clock, first: null };
    });
    function reset() { anim.stop(); panes.forEach(function (p) { p.body.innerHTML = '<span class="muted">Press Play</span>'; p.clock.textContent = ''; p.first = null; }); SD.stats(stats, [['Total time (all three)', '6.0 s'], ['First useful text: spinner', '–'], ['First useful text: streamed', '–']]); note.innerHTML = 'The same 6-second reply, the same model, shown three ways.'; }
    async function play() {
      reset();
      var id = anim.start(), t0 = performance.now(), words = TEXT.split(' ');
      while (anim.alive(id)) {
        var t = (performance.now() - t0) / 1000;
        if (t > 6.6) break;
        // 1: spinner until 6 s
        panes[0].body.innerHTML = t < 6 ? '<span class="spin">⏳</span> <span class="muted">Waiting…</span>' : esc(TEXT);
        if (t >= 6 && panes[0].first == null) panes[0].first = 6;
        // 2: silent 1.5 s (retrieval + tool), then stream
        var n2 = t < 1.5 ? 0 : Math.min(words.length, Math.round((t - 1.5) / 4.5 * words.length));
        panes[1].body.innerHTML = n2 ? esc(words.slice(0, n2).join(' ')) + (n2 < words.length ? '<span class="cur">▍</span>' : '') : '<span class="muted">…</span>';
        if (n2 && panes[1].first == null) panes[1].first = t;
        // 3: progress steps during the first 1.5 s, then stream
        panes[2].body.innerHTML = t < 1.5 ? '<span class="step">✓ ' + STEPS.slice(0, Math.min(3, 1 + Math.floor(t / 0.5))).join('<br>✓ ') + '</span>' : esc(words.slice(0, n2).join(' ')) + (n2 < words.length ? '<span class="cur">▍</span>' : '');
        if (panes[2].first == null && t > 0.05) panes[2].first = t;
        panes.forEach(function (p) { p.clock.textContent = Math.min(t, 6).toFixed(1) + ' s'; });
        SD.stats(stats, [['Total time (all three)', '6.0 s'], ['First useful text: spinner', panes[0].first != null ? '6.0 s' : '…', panes[0].first != null ? 'bad' : ''], ['First useful text: streamed', panes[1].first != null ? panes[1].first.toFixed(1) + ' s' : '…', 'ok'], ['First feedback: progress', panes[2].first != null ? '0.1 s' : '…', 'ok']]);
        await wait(60);
      }
      if (anim.alive(id)) note.innerHTML = 'All three took 6 seconds. The spinner felt like 6 seconds of nothing; streaming put words on screen at 1.5 s; progress steps explained the wait from the first moment, using the real steps the system took.';
    }
    ctl.appendChild(el('button', { type: 'button', class: 'btn small primary', text: '▶ Play', onclick: play }));
    reset();
  });

  /* -------------------------------------------------- 11.3 cost levers */
  reg('cost-levers', function (host) {
    // monthly bill £12,000: input 7,200, output 3,600, embeddings and retrieval 1,200
    var LEVERS = [
      { name: 'Route 60% of requests to a small model', apply: function (b) { b.input *= 0.46; b.output *= 0.46; }, risk: 'Check per-slice evals: routing mistakes hurt hard questions.' },
      { name: 'Prompt caching for the stable system prompt', apply: function (b) { b.input *= 0.55; }, risk: 'Low risk: put stable text first.' },
      { name: 'Semantic cache (30% hit rate)', apply: function (b) { b.input *= 0.7; b.output *= 0.7; b.other += 300; }, risk: 'Never cache personal answers; clear on policy changes.' },
      { name: 'Retrieve 4 chunks instead of 10', apply: function (b) { b.input *= 0.75; }, risk: 'Rerank first, and check retrieval recall.' },
      { name: 'Ask for answers under 120 words', apply: function (b) { b.output *= 0.6; }, risk: 'Check helpfulness: some answers need more.' },
      { name: 'Overnight tagging through a batch API', apply: function (b) { b.other *= 0.6; b.input *= 0.93; }, risk: 'Only for work that can wait hours.' }
    ];
    var on = LEVERS.map(function () { return false; });
    var list = el('div', { class: 'ai-levers' }), bars = el('div', { class: 'ai-wide' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(list); host.appendChild(bars); host.appendChild(stats); host.appendChild(note);
    LEVERS.forEach(function (L, i) {
      var cb = el('input', { type: 'checkbox' });
      cb.addEventListener('change', function () { on[i] = cb.checked; draw(); });
      list.appendChild(el('label', {}, [cb, el('span', { text: ' ' + L.name })]));
    });
    function bar(label, v, max, cls) { return '<div class="ai-bar ' + (cls || '') + '"><span>' + label + '</span><div class="track"><div class="fill" style="width:' + (v / max * 100) + '%"></div></div><b>£' + Math.round(v).toLocaleString('en-GB') + '</b></div>'; }
    function draw() {
      var b = { input: 7200, output: 3600, other: 1200 };
      LEVERS.forEach(function (L, i) { if (on[i]) L.apply(b); });
      var total = b.input + b.output + b.other;
      bars.innerHTML = bar('Input tokens', b.input, 7200) + bar('Output tokens', b.output, 7200) + bar('Embeddings, retrieval, cache', b.other, 7200) + bar('Total per month', total, 12000, 'pick');
      var saved = 12000 - total, n = on.filter(Boolean).length;
      SD.stats(stats, [['Before', '£12,000'], ['After', '£' + Math.round(total).toLocaleString('en-GB'), saved > 6000 ? 'ok' : ''], ['Saved', Math.round(saved / 120) + '%', saved > 0 ? 'ok' : ''], ['Levers on', String(n)]]);
      var risks = LEVERS.filter(function (L, i) { return on[i]; }).map(function (L) { return '<li>' + esc(L.risk) + '</li>'; });
      note.innerHTML = n ? 'Savings combine by multiplying, so each extra lever saves less than it would alone. Before shipping each one:<ul>' + risks.join('') + '</ul>' : 'A support assistant\'s monthly bill. Input tokens dominate because a long system prompt and retrieved policies are sent on every turn. Switch on levers to see what each one saves.';
    }
    draw();
  });

  /* -------------------------------------------------- 11.4 trace viewer */
  reg('trace-viewer', function (host) {
    var TRACES = [
      { name: '"Where is my sofa?" — slow', total: 9200, spans: [['guard.input', 0, 15, 0], ['retrieval', 15, 300, 0], ['llm.chat #1 (large)', 315, 1800, 0], ['tool get_order', 2115, 5900, 1], ['llm.chat #2 (large)', 8015, 1150, 0], ['guard.output', 9165, 10, 0]],
        q: 'Which step made it slow?', a: 'tool get_order', why: 'The order service took 5.9 s, two thirds of the request. The model is not the problem: add a timeout and a cache in front of the order service, and show "Checking your order…" while it runs.' },
      { name: '"Can I return a mattress?" — wrong answer', total: 3400, spans: [['guard.input', 0, 12, 0], ['retrieval: sofa-returns, delivery-zones, warranty', 12, 320, 1], ['llm.chat (large)', 332, 3000, 0], ['guard.output', 3332, 9, 0]],
        q: 'Which step caused the wrong answer?', a: 'retrieval: sofa-returns, delivery-zones, warranty', why: 'The mattress returns policy (100 nights) was never retrieved, so the model answered from the sofa policy. The model did what it was given: fix retrieval (Lesson 6.6) and add this as an eval case.' },
      { name: 'Long chat — expensive', total: 4100, spans: [['guard.input', 0, 10, 0], ['history: 24 turns, 18,400 tokens', 10, 5, 1], ['retrieval', 15, 280, 0], ['llm.chat (large) in=21,900 out=110', 295, 3700, 0], ['guard.output', 3995, 9, 0]],
        q: 'Why does this request cost 6× a normal one?', a: 'history: 24 turns, 18,400 tokens', why: 'The full history is resent on every turn, so input tokens grow each turn. Trim or compact the history (Lesson 8.4) and the cost per turn stops climbing.' }
    ];
    var tabs = el('div'), head = el('div', { class: 'ww-panel' }), wf = el('div', { class: 'ai-wf' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(head); host.appendChild(wf); host.appendChild(stats); host.appendChild(note);
    var cur = 0;
    function draw(picked) {
      var tr = TRACES[cur];
      head.innerHTML = '<b>' + esc(tr.q) + '</b> Click a span.';
      wf.innerHTML = tr.spans.map(function (s, i) {
        var cls = picked == null ? '' : s[0] === tr.a ? 'hit' : i === picked ? 'miss' : '';
        return '<button type="button" class="row ' + cls + '" data-i="' + i + '"><span class="n">' + esc(s[0]) + '</span><span class="t"><i style="left:' + (s[1] / tr.total * 100) + '%;width:' + Math.max(0.6, s[2] / tr.total * 100) + '%"></i></span><span class="ms">' + s[2] + ' ms</span></button>';
      }).join('');
      wf.querySelectorAll('.row').forEach(function (b) { b.addEventListener('click', function () { draw(+b.dataset.i); }); });
      var ok = picked != null && tr.spans[picked][0] === tr.a;
      SD.stats(stats, [['Trace total', (tr.total / 1000).toFixed(1) + ' s'], ['Spans', String(tr.spans.length)], ['Your pick', picked == null ? '–' : ok ? 'right' : 'not this one', picked == null ? '' : ok ? 'ok' : 'warn']]);
      note.innerHTML = picked == null ? 'Each bar starts when the step started and is as long as it took.' : ok ? tr.why : 'Look again: which span explains the problem in the question? ' + (cur === 1 ? 'Hint: read what was retrieved.' : cur === 2 ? 'Hint: what is sent on every turn?' : 'Hint: find the longest bar.');
    }
    SD.tabs(tabs, TRACES.map(function (t) { return t.name; }), function (i) { cur = i; draw(null); });
  });

  /* -------------------------------------------------- 11.5 canary rollout */
  reg('canary-rollout', function (host) {
    var STAGES = [1, 5, 25, 50, 100];
    var VERS = [
      { name: 'v13: shorter replies (healthy)', m: [[1.02, 0.95, 0.98], [1.0, 0.92, 1.01], [0.99, 0.93, 1.0], [1.01, 0.93, 1.01], [1.0, 0.93, 1.0]], bad: -1,
        msg: 'At every stage the canary stays within its limits, and is a little cheaper. It is promoted step by step to 100%, with v12 kept deployable.' },
      { name: 'v13: "be more generous" (harmful)', m: [[1.05, 1.0, 1.4], [1.03, 1.01, 3.1]], bad: 1,
        msg: 'At 5%, guard trips on the canary reach 3.1× the control, over the 2× limit. The rollout rolls back automatically: the flag goes to 0% and everyone is on v12 within seconds. Only 5% of users for a short time ever saw v13.' }
    ];
    var LIM = ['p95 latency ≤ 1.5×', 'cost per request ≤ 1.2×', 'guard trips ≤ 2×'];
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), share = el('div', { class: 'ai-canary' }), table = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(ctl); host.appendChild(share); host.appendChild(table); host.appendChild(stats); host.appendChild(note);
    var cur = 0, anim = animator(host);
    function drawShare(pct, state) {
      share.innerHTML = '<div class="track"><div class="c ' + state + '" style="width:' + pct + '%"></div></div><div class="lab"><span>v13 canary: <b>' + pct + '%</b></span><span>v12 control: <b>' + (100 - pct) + '%</b></span></div>';
    }
    function reset() { anim.stop(); drawShare(0, ''); table.innerHTML = ''; SD.stats(stats, [['Stage', '–'], ['Decision', 'waiting']]); note.innerHTML = 'Press <b>Start rollout</b>. Each stage runs until it has enough data, then the canary judge compares it with the control.'; }
    async function go() {
      reset();
      var id = anim.start(), v = VERS[cur], rows = [];
      for (var s = 0; s < STAGES.length; s++) {
        drawShare(STAGES[s], 'run');
        SD.stats(stats, [['Stage', STAGES[s] + '% of users'], ['Decision', 'collecting data…', 'warn']]);
        await wait(900);
        if (!anim.alive(id)) return;
        var m = v.m[s], lim = [1.5, 1.2, 2], breach = m.map(function (x, k) { return x > lim[k]; });
        rows.push('<tr><td>' + STAGES[s] + '%</td>' + m.map(function (x, k) { return '<td class="' + (breach[k] ? 'bad' : 'ok') + '">' + x.toFixed(2) + '×</td>'; }).join('') + '<td><b>' + (breach.some(Boolean) ? 'rollback' : s === STAGES.length - 1 ? 'done' : 'promote') + '</b></td></tr>');
        table.innerHTML = '<table class="tbl ai-guardtab"><tr><th>Stage</th>' + LIM.map(function (l) { return '<th>' + l + '</th>'; }).join('') + '<th>Judge</th></tr>' + rows.join('') + '</table>';
        if (breach.some(Boolean)) {
          await wait(500);
          if (!anim.alive(id)) return;
          drawShare(0, 'bad');
          SD.stats(stats, [['Stage', 'rolled back at ' + STAGES[s] + '%'], ['Decision', 'rollback: guard trips ' + m[2].toFixed(1) + '×', 'bad']]);
          note.innerHTML = v.msg;
          return;
        }
        SD.stats(stats, [['Stage', STAGES[s] + '% of users'], ['Decision', s === STAGES.length - 1 ? 'fully rolled out' : 'promote', 'ok']]);
      }
      note.innerHTML = v.msg;
    }
    ctl.appendChild(el('button', { type: 'button', class: 'btn small primary', text: '▶ Start rollout', onclick: go }));
    SD.tabs(tabs, VERS.map(function (v) { return v.name; }), function (i) { cur = i; reset(); });
  });

  /* -------------------------------------------------- 11.6 batch size trade-off */
  reg('batch-tradeoff', function (host) {
    var b = 8, ctl = el('div'), bars = el('div', { class: 'ai-wide' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctl); host.appendChild(bars); host.appendChild(stats); host.appendChild(note);
    SD.slider(ctl, { label: 'Requests decoded together (batch size)', min: 1, max: 96, value: b }, function (v) { b = v; draw(); });
    function perUser(n) { return 95 / (1 + 0.045 * (n - 1)); }
    function draw() {
      var pu = perUser(b), thr = pu * b, util = Math.min(100, Math.round(thr / (perUser(96) * 96) * 100));
      bars.innerHTML = '<div class="ai-bar ' + (pu < 30 ? 'bad' : 'pick') + '"><span>Tokens/s per user</span><div class="track"><div class="fill" style="width:' + (pu / 95 * 100) + '%"></div><i class="mark" style="left:' + (30 / 95 * 100) + '%" title="chat target 30 tok/s"></i></div><b>' + pu.toFixed(0) + '</b></div>' +
        '<div class="ai-bar"><span>Total tokens/s (throughput)</span><div class="track"><div class="fill" style="width:' + (thr / (perUser(96) * 96) * 100) + '%"></div></div><b>' + Math.round(thr).toLocaleString('en-GB') + '</b></div>' +
        '<div class="ai-bar"><span>GPU busy</span><div class="track"><div class="fill" style="width:' + util + '%"></div></div><b>' + util + '%</b></div>';
      var replyS = 300 / pu;
      SD.stats(stats, [['Concurrent users', String(b)], ['300-token reply takes', replyS.toFixed(1) + ' s', replyS > 10 ? 'bad' : replyS > 6 ? 'warn' : 'ok'], ['Chat target (30 tok/s)', pu >= 30 ? 'met' : 'missed', pu >= 30 ? 'ok' : 'bad'], ['Cost per million tokens', '£' + (3 / (thr * 3600 / 1e6)).toFixed(2)]]);
      note.innerHTML = b <= 4 ? 'Each user gets fast tokens, but the GPU is mostly idle, so every token is expensive.'
        : pu >= 30 ? 'A good range for chat: each user still reads faster than they can, and the GPU is well used. The dashed mark on the first bar is the 30 tokens per second target.'
        : 'Throughput keeps rising, but each user now waits too long for a reply. Fine for an overnight batch job, wrong for live chat: run the two on separate deployments.';
    }
    draw();
  });
})();
