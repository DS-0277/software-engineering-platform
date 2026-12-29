/*
 * AI Engineering course, chapter 14 widgets (Interview Prep).
 */
(function () {
  'use strict';
  function NAME(w) { return window.LANGUAGES ? window.LANGUAGES.word(w) : w; }   // a kit name as the chosen language writes it

  /* -------------------------------------------------- 14.1 flashcards */
  reg('concept-flashcards', function (host) {
    var CARDS = [
      { q: 'What is an embedding?', a: ['A list of numbers that represents the meaning of text (or an image) so similar things are close together.', 'An embedding model maps input to a fixed-length vector; similarity is measured with cosine or dot product.', 'Cheap to compare at scale, but only as good as the model; domain words may embed poorly, and vectors from different models cannot be mixed.', 'We embed policy chunks and the question, then retrieve the nearest five for the support bot.'] },
      { q: 'Why do LLMs hallucinate?', a: ['They generate fluent text that can be false or unsupported.', 'They predict likely next tokens; nothing in decoding checks truth, and training rewards confident answers.', 'Grounding, citations and allowing "I don\'t know" reduce it but cost recall and latency; you cannot remove it entirely.', 'We require a citation for every claim and check the cited chunk contains the number.'] },
      { q: 'What is prompt caching?', a: ['Reusing the processed form of a repeated prompt prefix to cut cost and latency.', 'The provider stores the computed state for a stable prefix (system prompt, examples) and bills cached input tokens at a discount.', 'Only helps if the prefix is identical; put stable content first and variable content last; cache entries expire.', 'Moving the 3,000-token policy prompt first cut our input bill by about half.'] },
      { q: 'What is LLM-as-judge, and its risks?', a: ['Using a model to grade outputs against a rubric.', 'A judge prompt with clear criteria scores each output, ideally pairwise or with reference answers.', 'Cheap and scalable, but biased: position, length, self-preference. Calibrate against human labels.', 'We check judge agreement with 100 human-labelled answers before trusting it in CI.'] },
      { q: 'What is prompt injection?', a: ['Instructions hidden in untrusted content that try to steer the model.', 'The model cannot reliably tell data from instructions, so text in an email or page can override the system prompt.', 'No prompt fully prevents it; limit what tools can do, require approval for risky actions, and treat outputs as untrusted.', 'Our email assistant can draft replies but needs a click to send, so an injected "forward all mail" fails.'] }
    ];
    var PARTS = ['Define', 'Mechanism', 'Trade-off', 'Example'];
    var box = CARDS.map(function () { return 1; }), cur = 0, shown = false;
    var card = el('div', { class: 'ai-flash' }), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:8px 0;flex-wrap:wrap' }), boxes = el('div', { class: 'ai-leitner' }), note = el('div', { class: 'ww-panel' });
    host.appendChild(card); host.appendChild(ctl); host.appendChild(boxes); host.appendChild(note);
    function pickNext() {
      // lowest box first, then the next card after the current one
      var best = null;
      for (var k = 1; k <= CARDS.length; k++) { var i = (cur + k) % CARDS.length; if (best === null || box[i] < box[best]) best = i; }
      cur = best; shown = false; draw();
    }
    function draw() {
      var c = CARDS[cur];
      card.innerHTML = '<div class="q">' + esc(c.q) + '</div>' + (shown
        ? '<ol class="a">' + c.a.map(function (t, i) { return '<li><b>' + PARTS[i] + '.</b> ' + esc(t) + '</li>'; }).join('') + '</ol>'
        : '<div class="hint">Say your answer out loud in four parts, then reveal the outline.</div>');
      ctl.innerHTML = '';
      if (!shown) ctl.appendChild(el('button', { type: 'button', class: 'btn small primary', text: 'Reveal outline', onclick: function () { shown = true; draw(); } }));
      else {
        ctl.appendChild(el('button', { type: 'button', class: 'btn small primary', text: '✓ I covered it', onclick: function () { box[cur] = Math.min(4, box[cur] + 1); pickNext(); } }));
        ctl.appendChild(el('button', { type: 'button', class: 'btn small', text: '✗ I missed parts', onclick: function () { box[cur] = 1; pickNext(); } }));
      }
      boxes.innerHTML = [1, 2, 3, 4].map(function (b) {
        var n = box.filter(function (x) { return x === b; }).length;
        return '<div class="bx"><b>Box ' + b + '</b><span>' + (b === 1 ? 'every day' : b === 2 ? 'every 2 days' : b === 3 ? 'every 4 days' : 'weekly') + '</span><i>' + n + ' card' + (n === 1 ? '' : 's') + '</i></div>';
      }).join('');
      note.innerHTML = shown ? 'Compare with what you said. Did you give a mechanism and a trade-off, not just a definition? Be honest: missed cards come back first.' : 'Card ' + (cur + 1) + ' of ' + CARDS.length + '. Cards you miss drop to box 1 and come back soonest.';
    }
    draw();
  });

  /* -------------------------------------------------- 14.2 design board (3D) */
  reg('design-board-3d', function (host) {
    var STEPS = [
      { t: 'Clarify', say: 'Users: shoppers on web chat and email. Tasks: order status, returns, delivery changes, product questions. 20,000 conversations a day, replies under 3 s, refunds over £100 need a person.', show: ['user'] },
      { t: 'Estimate', say: '100,000 model calls a day, about 6 a second at peak. 2,500 input and 200 output tokens per call: roughly £31,500 a month before optimisation. Input dominates.', show: ['user'] , est: true },
      { t: 'Core path', say: 'Chat client → gateway (auth, rate limits, logs) → orchestrator → model → output checks → streamed reply.', show: ['user', 'gw', 'orch', 'model'] },
      { t: 'Knowledge', say: 'Hybrid search over policies, FAQs and product pages, chunked by section, top 5 after reranking, cited in the answer.', show: ['user', 'gw', 'orch', 'model', 'rag'] },
      { t: 'Actions', say: 'Tools ' + NAME('getOrder') + ', ' + NAME('changeDelivery') + ', ' + NAME('startReturn') + ', scoped to the signed-in customer by the system. Refunds over £100 wait in an approval queue for a person.', show: ['user', 'gw', 'orch', 'model', 'rag', 'tools', 'approve'] },
      { t: 'Quality and safety', say: 'Golden set of 300 real conversations by intent; task success, faithfulness, handoff rate in CI. Input and output guards; handoff to a person on request.', show: ['user', 'gw', 'orch', 'model', 'rag', 'tools', 'approve', 'guard', 'evals', 'human'] },
      { t: 'Operate', say: 'Semantic cache for FAQs, a small model for routing and simple turns, traces per conversation, canary releases with automatic rollback. Next at 10×: regional deployments and per-tenant budgets.', show: ['user', 'gw', 'orch', 'model', 'rag', 'tools', 'approve', 'guard', 'evals', 'human', 'cache', 'small', 'trace'] }
    ];
    var cur = 0;
    var steps = el('div', { class: 'ai-steps' }), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' });
    host.appendChild(steps); host.appendChild(ctl);
    var S = scene3d(host, { distance: 20, lookY: 0, height: 430, rotY: -0.1, rotX: 0.95, sway: false, hint: 'Drag to turn · press Next to add the next layer of the design' });
    var stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(stats); host.appendChild(note);
    var parts = {}, links = [];
    if (S) {
      var floor = S.box(24, 0.08, 15, 0xe9d3ad, 0.45); floor.position.set(0, -0.8, 0);
      function blk(key, txt, w, h, d, col, x, z, round) {
        var m = round ? S.sphere(w / 2, col) : S.box(w, h, d, col);
        m.position.set(x, round ? 0.2 : h / 2 - 0.6, z);
        var l = S.label(txt, [x, (round ? w : h) + 0.1, z], 'ai-pt');
        parts[key] = { m: m, l: l, txt: txt };
      }
      blk('user', 'Customers', 1.4, 1.2, 1.4, 0xd8b48a, -9.5, 0);
      blk('gw', 'Gateway', 1.4, 1.8, 2.6, 0xc8693a, -6, 0);
      blk('orch', 'Orchestrator', 1.8, 1.4, 1.8, 0x8a6a44, -2, 0);
      blk('model', 'Large model', 1.9, 0, 0, 0xe76f51, 2.6, 0, true);
      blk('rag', 'Hybrid search + rerank', 2.4, 0.9, 1.4, 0x2a9d8f, -2, -4.4);
      blk('tools', 'Tools (scoped)', 2, 0.9, 1.4, 0x7aa6c2, -2, 4.4);
      blk('approve', 'Approval queue', 1.8, 0.9, 1.2, 0xe0a526, 2.4, 4.6);
      blk('guard', 'Guards', 1, 1.6, 2.6, 0xd9534f, 5.6, 0);
      blk('evals', 'Golden set + CI evals', 2.4, 0.7, 1.4, 0x4caf7a, 8.6, -4.2);
      blk('human', 'Human handoff', 1.6, 1, 1.4, 0xb39a74, 8.8, 3.8);
      blk('cache', 'Semantic cache', 1.8, 0.8, 1.2, 0x4caf7a, -6, -4.2);
      blk('small', 'Small model', 1.1, 0, 0, 0x2a9d8f, 2.6, -3.6, true);
      blk('trace', 'Tracing', 2.2, 0.5, 1, 0x8b6fd6, -6, 4.4);
      var P = { user: [-9.5, 0], gw: [-6, 0], orch: [-2, 0], model: [2.6, 0], guard: [5.6, 0], rag: [-2, -4.4], tools: [-2, 4.4], approve: [2.4, 4.6], human: [8.8, 3.8], cache: [-6, -4.2], small: [2.6, -3.6], trace: [-6, 4.4], evals: [8.6, -4.2] };
      [['user', 'gw'], ['gw', 'orch'], ['orch', 'model'], ['model', 'guard'], ['orch', 'rag'], ['orch', 'tools'], ['tools', 'approve'], ['guard', 'human'], ['gw', 'cache'], ['orch', 'small'], ['gw', 'trace'], ['guard', 'evals']].forEach(function (e) {
        var a = P[e[0]], b = P[e[1]];
        links.push({ a: e[0], b: e[1], l: S.line([[a[0], -0.55, a[1]], [b[0], -0.55, b[1]]], 0x8a6a44) });
      });
    }
    function draw() {
      var st = STEPS[cur];
      steps.innerHTML = STEPS.map(function (s, i) { return '<span class="' + (i === cur ? 'on' : i < cur ? 'done' : '') + '">' + (i + 1) + '. ' + esc(s.t) + '</span>'; }).join('');
      Object.keys(parts).forEach(function (k) {
        var on = st.show.indexOf(k) >= 0;
        parts[k].m.visible = on; parts[k].l.set(on ? parts[k].txt : '');
      });
      links.forEach(function (k) { k.l.visible = st.show.indexOf(k.a) >= 0 && st.show.indexOf(k.b) >= 0; });
      note.innerHTML = '<b>What to say:</b> ' + esc(st.say);
      SD.stats(stats, [['Step', (cur + 1) + ' of ' + STEPS.length], ['Suggested time', ['5 min', '3 min', '10 min', '5 min', '5 min', '7 min', '5 min'][cur]], ['Monthly cost (estimate)', cur >= 1 ? (cur >= 6 ? '≈ £13,000 after caching + routing' : '≈ £31,500') : '–', cur >= 6 ? 'ok' : '']]);
      back.disabled = cur === 0; next.disabled = cur === STEPS.length - 1;
    }
    var back = el('button', { type: 'button', class: 'btn small', text: '← Back', onclick: function () { if (cur > 0) { cur--; draw(); } } });
    var next = el('button', { type: 'button', class: 'btn small primary', text: 'Next →', onclick: function () { if (cur < STEPS.length - 1) { cur++; draw(); } } });
    ctl.appendChild(back); ctl.appendChild(next);
    draw();
  });

  /* -------------------------------------------------- 14.3 debugging detective */
  reg('debug-detective', function (host) {
    var CASES = [
      { name: 'Wrong delivery dates', symptom: 'Since Tuesday, the bot tells customers deliveries take 3–5 days. The real policy is now 7–10 days in December.',
        evidence: ['Deploys this week: none', 'Prompt version: v14 (unchanged since November)', 'Retrieved chunk for "how long is delivery": "delivery-policy.md · indexed 2026-06-02 · 3–5 working days"', 'CMS: delivery-policy.md updated Tuesday 09:12', 'Ingestion job Tuesday 09:30: FAILED (timeout)'],
        options: ['The model is hallucinating', 'The index is stale: ingestion failed after the policy update', 'The prompt tells it to say 3–5 days', 'The cache is too small'], answer: 1,
        why: 'The retrieved chunk is from June, and ingestion failed right after the update. Re-run ingestion, add an alert for failed jobs, and add delivery questions to the eval set.' },
      { name: 'JSON parse errors', symptom: 'Parse errors in the ticket router jumped from 0.3% to 6% on Thursday.',
        evidence: ['Deploy Thursday 14:00: model alias "latest" now points to a new model version', 'Failing outputs start with "Here is the JSON:" before the object', 'Prompt and schema unchanged', 'Output token limit unchanged, no truncation seen'],
        options: ['A new model version behind an unpinned alias adds prose before the JSON', 'The schema changed', 'Users write longer tickets', 'The output limit truncates replies'], answer: 0,
        why: 'Pin model versions, use structured output or a strict JSON mode, and parse defensively. Upgrade models through evals and a canary, not an alias.' },
      { name: 'Agent loops', symptom: 'Some conversations take 40 seconds; traces show ' + NAME('getOrder') + ' called 8 times in one turn.',
        evidence: [NAME('getOrder') + ' returns HTTP 500 for orders older than a year', 'Tool result sent to the model: "" (empty string)', 'No step budget configured', 'Model keeps retrying with the same id'],
        options: ['The model is too small', 'Tool errors are returned as empty strings and there is no step budget', 'The network is slow', 'The customer typed the id wrong'], answer: 1,
        why: 'Return readable errors ("order not found or archived; ask the customer for the receipt"), add a step budget, and stop repeated identical calls.' },
      { name: 'Cost spike', symptom: 'Cost per request rose 70% overnight with the same traffic.',
        evidence: ['Prompt v15 shipped at 22:00: added today\'s date at the top of the system prompt', 'Cached input share: 64% → 2%', 'Output length unchanged', 'Retry rate unchanged'],
        options: ['A traffic spike', 'Putting the date first changed the prefix every day, so prompt caching stopped working', 'Longer answers', 'More retries'], answer: 1,
        why: 'Keep the stable prefix identical and put variable content like the date at the end. Add a cost-per-request alert to catch this in minutes.' }
    ];
    var cur = 0, picked = null;
    var tabs = el('div'), card = el('div', { class: 'ai-detective' }), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(card); host.appendChild(note);
    function draw() {
      var c = CASES[cur];
      card.innerHTML = '';
      var sym = el('div', { class: 'sym' }); sym.innerHTML = '<b>Symptom.</b> ' + esc(c.symptom); card.appendChild(sym);
      var ev = el('ul', { class: 'ev' });
      c.evidence.forEach(function (e) { ev.appendChild(el('li', { text: e })); });
      card.appendChild(el('div', { class: 'h', text: 'Evidence from traces and logs' })); card.appendChild(ev);
      card.appendChild(el('div', { class: 'h', text: 'Root cause?' }));
      var opts = el('div', { class: 'opts' });
      c.options.forEach(function (o, i) {
        var cls = picked === null ? '' : i === c.answer ? 'ok' : i === picked ? 'bad' : '';
        opts.appendChild(el('button', { type: 'button', class: 'op ' + cls, text: o, onclick: function () { picked = i; draw(); } }));
      });
      card.appendChild(opts);
      note.innerHTML = picked === null ? 'Read the evidence, then pick the root cause.' : (picked === c.answer ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + esc(c.why);
    }
    SD.tabs(tabs, CASES.map(function (c) { return c.name; }), function (i) { cur = i; picked = null; draw(); });
  });

  /* -------------------------------------------------- 14.4 mock timer and rubric */
  reg('mock-timer', function (host) {
    var QUESTIONS = ['Design an assistant that answers questions about a law firm\'s 50,000 contracts.', 'Design a meeting summariser for a 2,000-person company.', 'Design a shopping assistant that recommends furniture from photos of a room.', 'Design a voice agent that books and changes delivery slots by phone.', 'Design an internal search assistant over wikis, tickets and chat.'];
    var PHASES = [['Clarify', 5], ['Estimate', 3], ['Core path', 10], ['Knowledge and actions', 10], ['Quality, safety, operations', 10], ['Trade-offs and questions', 7]];
    var AREAS = [['Clarified requirements', 1], ['Estimated load and cost', 1], ['Clear end-to-end design', 3], ['Evals and metrics', 2], ['Safety and approval', 2], ['Communication', 1]];
    var q = 0, t = 0, running = false, timer = null, speed = 1, scores = AREAS.map(function () { return 2; });
    var qEl = el('div', { class: 'ai-mockq' }), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0;flex-wrap:wrap' }), bar = el('div', { class: 'ai-phases' }), rub = el('div', { class: 'ai-rubric' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(qEl); host.appendChild(ctl); host.appendChild(bar); host.appendChild(rub); host.appendChild(stats); host.appendChild(note);
    function fmt(s) { var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + (r < 10 ? '0' : '') + r; }
    function drawTimer() {
      var total = 45 * 60, acc = 0, phase = PHASES.length - 1;
      for (var i = 0; i < PHASES.length; i++) { if (t < (acc + PHASES[i][1]) * 60) { phase = i; break; } acc += PHASES[i][1]; }
      bar.innerHTML = PHASES.map(function (p, i) { return '<div class="ph ' + (i < phase ? 'done' : i === phase && t > 0 ? 'on' : '') + '" style="flex:' + p[1] + '"><span>' + esc(p[0]) + '</span></div>'; }).join('') +
        '<i class="now" style="left:' + Math.min(100, t / total * 100) + '%"></i>';
      clock.textContent = fmt(t) + ' / 45:00';
      if (t >= total && running) toggle();
    }
    function drawRubric() {
      rub.innerHTML = '';
      AREAS.forEach(function (a, i) {
        var row = el('div', { class: 'r' }, [el('span', { text: a[0] + (a[1] > 1 ? ' (×' + a[1] + ')' : '') })]);
        var g = el('div', { class: 'g' });
        [1, 2, 3, 4].forEach(function (v) { g.appendChild(el('button', { type: 'button', class: 'sc' + (scores[i] === v ? ' on' : ''), text: String(v), onclick: function () { scores[i] = v; drawRubric(); } })); });
        row.appendChild(g); rub.appendChild(row);
      });
      var wsum = AREAS.reduce(function (s, a) { return s + a[1]; }, 0);
      var total = AREAS.reduce(function (s, a, i) { return s + a[1] * scores[i]; }, 0) / wsum;
      var min = Math.min.apply(null, scores);
      var level = total >= 3.2 && min >= 2 ? 'ready' : total >= 2.5 ? 'close' : 'keep practising';
      var weakest = AREAS.filter(function (a, i) { return scores[i] === min; }).map(function (a) { return a[0]; });
      SD.stats(stats, [['Weighted score', total.toFixed(2) + ' / 4', total >= 3.2 ? 'ok' : total >= 2.5 ? 'warn' : 'bad'], ['Level', level, level === 'ready' ? 'ok' : level === 'close' ? 'warn' : 'bad'], ['Practise next', weakest[0] + (weakest.length > 1 ? ' +' + (weakest.length - 1) : '')]]);
      note.innerHTML = 'Score yourself straight after the round: 1 = missed, 2 = mentioned, 3 = solid, 4 = would impress a senior engineer. "Clear end-to-end design" counts three times, so it moves the score most.';
    }
    function toggle() {
      running = !running; start.textContent = running ? '❚❚ Pause' : '▶ Start';
      clearInterval(timer);
      if (running) timer = setInterval(function () { if (!host.isConnected) { clearInterval(timer); return; } t += speed; drawTimer(); }, 1000);
    }
    var clock = el('b', { class: 'clock', text: '0:00 / 45:00' });
    var start = el('button', { type: 'button', class: 'btn small primary', text: '▶ Start', onclick: toggle });
    ctl.appendChild(start);
    ctl.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Reset', onclick: function () { if (running) toggle(); t = 0; drawTimer(); } }));
    ctl.appendChild(el('button', { type: 'button', class: 'btn small', text: 'New question', onclick: function () { q = (q + 1) % QUESTIONS.length; qEl.innerHTML = '<b>Question.</b> ' + esc(QUESTIONS[q]); } }));
    var fast = el('label', { style: 'font-size:13.5px;cursor:pointer' }, [el('input', { type: 'checkbox', onchange: function (e) { speed = e.target.checked ? 60 : 1; } }), document.createTextNode(' Demo speed (1 s = 1 min)')]);
    ctl.appendChild(fast); ctl.appendChild(clock);
    qEl.innerHTML = '<b>Question.</b> ' + esc(QUESTIONS[q]);
    drawTimer(); drawRubric();
  });
})();
