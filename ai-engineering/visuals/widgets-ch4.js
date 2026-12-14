/*
 * AI Engineering course, chapter 4 widgets (Prompt and Context Engineering).
 * Uses window.AIKIT (the same toy kit learners use as AI in code).
 */
(function () {
  'use strict';
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: fn }); }
  function animator(host) {
    var run = 0;
    return { start: function () { return ++run; }, alive: function (id) { return id === run && host.isConnected; }, stop: function () { run++; } };
  }
  function hex(n) { return '#' + ('00000' + n.toString(16)).slice(-6); }

  /* -------------------------------------------------- 4.1 prompt workbench (2D) */
  reg('prompt-workbench', function (host) {
    var K = window.AIKIT;
    var PRESETS = [
      ['Vague', 'You are a helpful assistant. Answer questions about our products. Don\'t be too long and don\'t make stuff up!'],
      ['Better', 'You are the support assistant for Oak & Linen, a furniture shop. Answer the customer\'s question using the product details below. Keep answers short.\n\nProduct details:\n{{details}}\n\nQuestion: {{question}}'],
      ['Strong', 'You are the support assistant for Oak & Linen, a furniture shop. Customers write from their phones, often before buying, so your goal is a correct answer they can act on.\n\nAnswer only from the product details inside <product> tags, because sizes and materials change between batches. If the answer is not there, reply exactly: "I\'m not sure, so I\'ve passed this to our team." \n\nWrite at most 3 short sentences of plain text, because replies appear in a small chat bubble.\n\n<product>\n{{details}}\n</product>\n\n<question>\n{{question}}\n</question>']
    ];
    var CHECKS = [
      ['Role and goal', 'Says who the assistant is, for whom, and what success means.', function (p) { return /\byou (are|help)\b/i.test(p) && /(goal|so that|so your|in order to|for [A-Z][a-z]+|shop|company|team)/i.test(p) && !/you are a helpful assistant\./i.test(p); }],
      ['Context about users', 'Describes who writes in and their situation.', function (p) { return /(customers?|users?|guests?|staff|readers?)\b[^.]{0,60}\b(write|use|ask|are|from|often)/i.test(p); }],
      ['Rules with reasons', 'Gives a reason (because, so that) for at least one rule.', function (p) { return /\b(because|so that|since)\b/i.test(p); }],
      ['Specific format', 'A concrete length or structure: a number of sentences, words or bullets, or a schema.', function (p) { return /(\b\d+|one|two|three|four|five)\s+(short\s+)?(sentences?|words|bullets?|lines|paragraphs?)/i.test(p) || /json|schema/i.test(p); }],
      ['Data in tags', 'Documents and user input are inside clearly marked tags.', function (p) { return /<([a-z_]+)>[\s\S]*<\/\1>/i.test(p); }],
      ['A way out', 'Says exactly what to do when the answer is unknown.', function (p) { return /\bif\b[^.]{0,80}\b(not|no|missing|unsure|cannot|can't)\b[^.]{0,80}\b(say|reply|answer|respond|return)/i.test(p); }],
      ['Positive phrasing', 'Mostly says what to do, rather than only what not to do.', function (p) { var neg = (p.match(/\b(don't|do not|never|not)\b/gi) || []).length; var pos = (p.match(/\b(answer|write|reply|use|give|keep|say|list|include)\b/gi) || []).length; return pos > 0 && neg <= pos; }]
    ];
    var tabs = el('div'), area = el('textarea', { class: 'ai-textarea', style: 'min-height:190px;font-family:var(--mono);font-size:13.5px', 'aria-label': 'Prompt' });
    var meter = el('div', { class: 'ai-bars' }), list = el('div', { class: 'ai-cards' }), stats = el('div');
    host.appendChild(tabs); host.appendChild(area); host.appendChild(meter); host.appendChild(list); host.appendChild(stats);
    function draw() {
      var p = area.value, res = CHECKS.map(function (c) { return c[2](p); }), score = res.filter(Boolean).length;
      meter.innerHTML = '<div class="ai-bar' + (score >= 6 ? ' pick' : '') + '" style="grid-template-columns:110px 1fr 64px"><code>checklist</code><div class="track"><div class="fill" style="width:' + (score / CHECKS.length * 100) + '%"></div></div><b>' + score + ' / ' + CHECKS.length + '</b></div>';
      list.innerHTML = CHECKS.map(function (c, i) { return '<div class="ai-card ' + (res[i] ? 'ok' : 'warn') + '"><b>' + (res[i] ? '✓ ' : '○ ') + c[0] + '</b><small>' + c[1] + '</small></div>'; }).join('');
      SD.stats(stats, [['Prompt tokens', K.countTokens(p)], ['Variables', (p.match(/\{\{\w+\}\}/g) || []).length], ['Verdict', score >= 6 ? 'ready to test' : score >= 4 ? 'getting there' : 'too vague', score >= 6 ? 'ok' : score >= 4 ? 'warn' : 'bad']]);
    }
    SD.tabs(tabs, PRESETS.map(function (x) { return x[0]; }), function (i) { area.value = PRESETS[i][1]; draw(); });
    area.addEventListener('input', draw);
    host.appendChild(el('div', { class: 'w-note', text: 'These are simple text checks, a reminder of the parts of a good prompt, not a quality score. The real test is running the prompt on real inputs.' }));
  });

  /* -------------------------------------------------- 4.2 few-shot lab (2D) */
  reg('fewshot-lab', function (host) {
    var LABELS = ['billing', 'delivery', 'returns', 'other'], COL = { billing: '#e07a3f', delivery: '#4f8fcf', returns: '#2a9d8f', other: '#8b6bbf' };
    var POOL = [
      { t: 'You charged me twice for order 5521', l: 'billing' },
      { t: 'My card was declined but money left my account', l: 'billing' },
      { t: 'Can I pay by bank transfer?', l: 'billing' },
      { t: 'Invoice shows the wrong VAT number', l: 'billing' },
      { t: 'The courier left my parcel in the rain', l: 'delivery' },
      { t: 'Refund the delivery fee, it came 2 weeks late', l: 'delivery', edge: true },
      { t: 'I want to send back a lamp I don\'t like', l: 'returns' },
      { t: 'Do you sell gift cards?', l: 'other' },
      { t: 'Sofa arrived torn, I want my money back', l: 'billing', wrong: true }
    ];
    var on = [true, true, true, true, false, false, false, false, false];
    var grid = el('div', { class: 'ai-cards' }), bars = el('div', { class: 'ai-bars' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(el('div', { class: 'w-label', text: 'Click examples to put them in the prompt' }));
    host.appendChild(grid);
    host.appendChild(el('div', { class: 'w-label', text: 'How the pretend classifier labels 200 test tickets (true mix: 30% billing, 35% delivery, 25% returns, 10% other)' }));
    host.appendChild(bars); host.appendChild(stats); host.appendChild(note);
    var TRUE = { billing: 0.3, delivery: 0.35, returns: 0.25, other: 0.1 };
    function model() {
      var ex = POOL.filter(function (_, i) { return on[i]; }), n = ex.length;
      var count = { billing: 0, delivery: 0, returns: 0, other: 0 };
      ex.forEach(function (e) { count[e.l]++; });
      var covered = LABELS.filter(function (l) { return count[l]; }).length;
      var acc = 0.68 + 0.05 * Math.min(n, 4) + 0.03 * (covered - 1) + (ex.some(function (e) { return e.edge; }) ? 0.05 : 0) - (ex.some(function (e) { return e.wrong; }) ? 0.12 : 0);
      var bias = n ? LABELS.map(function (l) { return count[l] / n - 0.25; }) : [0, 0, 0, 0];
      var imbalance = bias.reduce(function (s, b) { return s + Math.abs(b); }, 0);
      acc -= imbalance * 0.12;
      if (n === 0) acc = 0.7;
      var pred = {};
      LABELS.forEach(function (l, i) { pred[l] = Math.max(0.02, TRUE[l] + bias[i] * 0.45 + (l === 'billing' && ex.some(function (e) { return e.wrong; }) ? 0.08 : 0)); });
      var sum = LABELS.reduce(function (s, l) { return s + pred[l]; }, 0);
      LABELS.forEach(function (l) { pred[l] /= sum; });
      return { ex: ex, n: n, count: count, acc: Math.max(0.4, Math.min(0.96, acc)), pred: pred, imbalance: imbalance, covered: covered };
    }
    function draw() {
      grid.innerHTML = '';
      POOL.forEach(function (e, i) {
        var c = el('button', { type: 'button', class: 'ai-card', style: 'text-align:left;cursor:pointer;' + (on[i] ? 'outline:2.5px solid ' + COL[e.l] + ';' : 'opacity:.55;') });
        c.innerHTML = '<b style="color:' + COL[e.l] + '">' + e.l + (e.edge ? ' · boundary case' : '') + '</b>' + esc(e.t) + (e.wrong ? '<br><small>⚠ this label looks wrong: torn sofa is a return</small>' : '');
        c.onclick = function () { on[i] = !on[i]; draw(); };
        grid.appendChild(c);
      });
      var m = model();
      bars.innerHTML = LABELS.map(function (l) {
        return '<div class="ai-bar"><code style="color:' + COL[l] + '">' + l + '</code><div class="track"><div class="fill" style="width:' + (m.pred[l] * 100) + '%;background:' + COL[l] + '"></div></div><b>' + Math.round(m.pred[l] * 100) + '%</b></div>';
      }).join('');
      SD.stats(stats, [['Examples', m.n], ['Labels covered', m.covered + ' / 4', m.covered < 4 ? 'warn' : 'ok'], ['Accuracy', Math.round(m.acc * 100) + '%', m.acc > 0.85 ? 'ok' : m.acc > 0.75 ? 'warn' : 'bad'], ['Extra tokens per call', m.ex.reduce(function (s, e) { return s + window.AIKIT.countTokens(e.t) + 12; }, 0)]]);
      var wrong = m.ex.some(function (e) { return e.wrong; });
      note.innerHTML = wrong ? '<b>A wrong example hurts.</b> The mislabelled torn-sofa ticket teaches the model to call damage complaints "billing".'
        : m.n === 0 ? 'Zero-shot: instructions only. Decent, but the boundary between categories is fuzzy.'
          : m.imbalance > 0.6 ? '<b>Label imbalance.</b> Most examples are ' + LABELS.filter(function (l) { return m.count[l] === Math.max.apply(null, LABELS.map(function (x) { return m.count[x]; })); })[0] + ', so the model over-predicts it. Balance the labels.'
            : m.ex.some(function (e) { return e.edge; }) ? '<b>Good set.</b> Balanced, covers every label, and includes a boundary case (a late delivery refund counts as delivery).'
              : 'Balanced. Now add a <b>boundary case</b>: the examples near the line between two labels teach the most.';
    }
    draw();
  });

  /* -------------------------------------------------- 4.3 constrained decoding (2D) */
  reg('constrained-decoding', function (host) {
    // Each step: text so far is built from the chosen tokens; cands are [token, probability, allowedBySchema].
    var STEPS = [
      { why: 'The schema says the output is an object, so it must start with {.', cands: [['Sure', 0.46, false], ['{', 0.38, true], ['Here', 0.12, false], ['```', 0.04, false]] },
      { why: 'The first required property is "category".', cands: [['"category"', 0.71, true], ['"type"', 0.2, false], ['"label"', 0.09, false]] },
      { why: 'After a key comes a colon.', cands: [[': ', 0.98, true], [' = ', 0.02, false]] },
      { why: 'category is an enum: only the four allowed strings can start here.', cands: [['"shipping"', 0.41, false], ['"delivery"', 0.37, true], ['"returns"', 0.12, true], ['"late order"', 0.1, false]] },
      { why: 'Next property, in order.', cands: [[', "urgent"', 0.9, true], ['}', 0.06, false], [', "mood"', 0.04, false]] },
      { why: 'A colon again.', cands: [[': ', 1, true]] },
      { why: 'urgent is a boolean: only true or false.', cands: [['"yes"', 0.52, false], ['true', 0.4, true], ['false', 0.05, true], ['1', 0.03, false]] },
      { why: 'order_id may be a string or null.', cands: [[', "order_id": ', 1, true]] },
      { why: 'The email had no order number. null is allowed, so the model is not forced to invent one.', cands: [['null', 0.55, true], ['"A-1234"', 0.3, true], ['"unknown"', 0.15, true]] },
      { why: 'additionalProperties is false, so the object must close.', cands: [['}', 0.7, true], [', "note"', 0.3, false]] }
    ];
    var strict = true, k = 0;
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), schema = el('pre', { class: 'w-code', style: 'margin:0;font-size:12.5px' }), out = el('pre', { class: 'w-code', style: 'white-space:pre-wrap;min-height:44px' }), cands = el('div', { class: 'ai-bars' }), note = el('div', { class: 'ww-panel' });
    schema.textContent = '{ "category": enum ["billing", "delivery", "returns", "other"],\n  "urgent": boolean,\n  "order_id": string or null }   required: all · no extra keys';
    host.appendChild(tabs); host.appendChild(schema); host.appendChild(ctl);
    host.appendChild(el('div', { class: 'w-label', text: 'Output so far' })); host.appendChild(out);
    host.appendChild(el('div', { class: 'w-label', text: 'Candidates for the next token (highest probability wins)' })); host.appendChild(cands); host.appendChild(note);
    ctl.appendChild(btn('Next token', function () { if (k < STEPS.length) { k++; draw(); } }, true));
    ctl.appendChild(btn('All the way', function () { k = STEPS.length; draw(); }));
    ctl.appendChild(btn('Start again', function () { k = 0; draw(); }));
    function pickAt(i) {
      var c = STEPS[i].cands.filter(function (x) { return !strict || x[2]; });
      return c.sort(function (a, b) { return b[1] - a[1]; })[0];
    }
    function draw() {
      var text = '', broke = false;
      for (var i = 0; i < k; i++) { var p = pickAt(i); text += p[0]; if (!p[2]) broke = true; if (!strict && i === 0) { text = 'Sure! Here is the JSON: {'; } }
      out.textContent = text + (k < STEPS.length ? '▌' : '');
      if (k >= STEPS.length) {
        cands.innerHTML = '';
        var valid = true; try { JSON.parse(text); } catch (e) { valid = false; }
        note.innerHTML = strict ? '<b>Valid by construction.</b> Every token that would have broken the schema was removed before sampling. Note the values can still be wrong: you still check them in code.'
          : '<b>Broken.</b> ' + (valid ? '' : 'It is not even parseable JSON, ') + 'with a chatty preamble, an invented category "shipping" and "yes" instead of true. This is what "please reply in JSON" can give you.';
        return;
      }
      var st = STEPS[k], total = st.cands.reduce(function (s, c) { return s + (!strict || c[2] ? c[1] : 0); }, 0), win = pickAt(k);
      cands.innerHTML = st.cands.map(function (c) {
        var blocked = strict && !c[2];
        var share = blocked ? 0 : c[1] / total;
        return '<div class="ai-bar' + (c === win ? ' pick' : '') + (blocked ? ' cut' : '') + '" style="grid-template-columns:150px 1fr 96px"><code' + (blocked ? ' style="text-decoration:line-through"' : '') + '>' + esc(c[0]) + '</code><div class="track"><div class="fill" style="width:' + (share * 100) + '%"></div></div><b>' + (blocked ? 'blocked' : Math.round(share * 100) + '%') + '</b></div>';
      }).join('');
      note.innerHTML = strict ? st.why + (st.cands.some(function (c) { return !c[2]; }) ? ' The blocked tokens get probability 0; the rest are renormalised.' : '') : 'No schema: the model simply picks its most likely token, even when it breaks the format.' + (broke ? ' <b>Already off the rails.</b>' : '');
    }
    SD.tabs(tabs, ['With a strict schema', '"Please reply in JSON" only'], function (i) { strict = i === 0; k = 0; draw(); });
  });

  /* -------------------------------------------------- 4.4 thinking race (2D) */
  reg('thinking-race', function (host) {
    var K = window.AIKIT;
    var QS = [
      { name: 'Easy lookup', q: 'What is the capital of France?', ans: 120, fast: [true, 'Paris.'], think: [800, true, 'Paris.'] },
      { name: 'Multi-step sum', q: 'An order has 3 chairs at £45, one table at £210, 15% off the table only, and £12 delivery. What is the total?', ans: 60, fast: [false, '£357.'], think: [2600, true, '£325.50 (135 + 178.50 + 12).'] },
      { name: 'Rules puzzle', q: 'Five staff, three shifts, each shift needs a first-aider, Ana cannot work nights, Ben and Chen cannot share a shift. Is this rota valid? …', ans: 160, fast: [false, 'Yes, the rota is valid.'], think: [5200, true, 'No: Tuesday night has no first-aider (rule 1).'] }
    ];
    var EFF = [['low', 0.35], ['medium', 0.7], ['high', 1]];
    var qi = 0, ei = 2, anim = animator(host);
    var tabs = el('div'), eff = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), qbox = el('div', { class: 'w-note' }), lanes = el('div', { class: 'ai-cards' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    var A = el('div', { class: 'ai-card' }), B = el('div', { class: 'ai-card' });
    lanes.appendChild(A); lanes.appendChild(B);
    host.appendChild(tabs); host.appendChild(qbox);
    host.appendChild(el('div', { class: 'w-label', text: 'Thinking effort for the reasoning model' })); host.appendChild(eff);
    host.appendChild(ctl); host.appendChild(lanes); host.appendChild(stats); host.appendChild(note);
    ctl.appendChild(btn('▶ Race', race, true));
    function plan() {
      var Q = QS[qi], fs = K.model('fast-s'), bm = K.model('balanced-m');
      var thinkTok = Math.round(Q.think[0] * EFF[ei][1]);
      var enough = thinkTok >= Q.think[0] * 0.6;
      return {
        fast: { tok: Q.ans, think: 0, time: fs.ttftMs + Q.ans * 1000 / fs.speed, cost: K.cost('fast-s', { input: 200, output: Q.ans }), ok: Q.fast[0], text: Q.fast[1] },
        slow: { tok: Q.ans, think: thinkTok, time: bm.ttftMs + (thinkTok + Q.ans) * 1000 / bm.speed, cost: K.cost('balanced-m', { input: 200, output: thinkTok + Q.ans }), ok: Q.think[1] && (enough || qi === 0), text: enough || qi === 0 ? Q.think[2] : Q.fast[1] }
      };
    }
    function lane(card, title, p, t) {
      var think = p.think, thinkDone = Math.min(1, t / (p.time * (think / (think + p.tok)) || 1));
      var done = t >= p.time;
      card.className = 'ai-card' + (done ? (p.ok ? ' ok' : ' bad') : '');
      card.innerHTML = '<b>' + title + '</b>' +
        (think ? '<div class="ai-bar" style="grid-template-columns:70px 1fr 70px"><code>thinking</code><div class="track"><div class="fill" style="width:' + (thinkDone * 100) + '%;background:#b9a2dc"></div></div><b>' + Math.round(thinkDone * think) + '</b></div>' : '') +
        '<div class="ai-bar" style="grid-template-columns:70px 1fr 70px"><code>answer</code><div class="track"><div class="fill" style="width:' + (done ? 100 : t > p.time * (think / (think + p.tok)) ? (t - p.time * think / (think + p.tok)) / (p.time * p.tok / (think + p.tok)) * 100 : 0) + '%"></div></div><b>' + p.tok + '</b></div>' +
        '<div style="margin-top:6px;min-height:22px">' + (done ? (p.ok ? '✓ ' : '✗ ') + esc(p.text) : '<span style="color:#9c7b55">' + (t / 1000).toFixed(1) + ' s…</span>') + '</div>';
    }
    function idle() {
      anim.stop();
      qbox.innerHTML = '<b>Question:</b> ' + esc(QS[qi].q);
      var p = plan();
      lane(A, 'fast-s, thinking off', p.fast, 0); lane(B, 'balanced-m, thinking ' + EFF[ei][0], p.slow, 0);
      A.className = B.className = 'ai-card';
      stats.innerHTML = ''; note.innerHTML = 'Press <b>Race</b>.';
    }
    function race() {
      var id = anim.start(), p = plan(), t0 = performance.now(), end = Math.max(p.fast.time, p.slow.time), speed = Math.max(1, end / 7000);
      note.innerHTML = 'Racing… shown at ' + (speed > 1.05 ? speed.toFixed(1) + '× speed' : 'real speed') + ' so the race takes a few seconds.';
      function tick() {
        if (!anim.alive(id)) return;
        var t = (performance.now() - t0) * speed;
        lane(A, 'fast-s, thinking off', p.fast, t); lane(B, 'balanced-m, thinking ' + EFF[ei][0], p.slow, t);
        if (t < end) { requestAnimationFrame(tick); return; }
        SD.stats(stats, [['Fast: time · cost', (p.fast.time / 1000).toFixed(1) + ' s · $' + p.fast.cost.toFixed(5)], ['Thinking: time · cost', (p.slow.time / 1000).toFixed(1) + ' s · $' + p.slow.cost.toFixed(5), p.slow.time > 20000 ? 'warn' : null], ['Cost ratio', (p.slow.cost / p.fast.cost).toFixed(0) + '×', 'warn'], ['Thinking tokens (billed as output)', p.slow.think]]);
        note.innerHTML = qi === 0 ? '<b>Thinking was wasted here.</b> Both are right; the reasoning model took longer and cost far more. Keep easy lookups on a fast model.'
          : p.slow.ok ? '<b>Thinking paid off.</b> The fast model answered confidently and wrongly; the reasoning model worked through the steps. Worth it when a wrong answer is costly.'
            : '<b>Not enough thinking.</b> With a low budget the reasoning model stopped before finishing the steps and made the same mistake. Raise the effort for problems like this.';
      }
      requestAnimationFrame(tick);
    }
    SD.tabs(eff, EFF.map(function (e) { return e[0]; }), function (i) { ei = i; if (tabs.children.length) idle(); }, 2);
    SD.tabs(tabs, QS.map(function (q) { return q.name; }), function (i) { qi = i; idle(); });
  });

  /* -------------------------------------------------- 4.5 the context shelf (3D) */
  reg('context-shelf-3d', function (host) {
    var K = window.AIKIT;
    var WIN = [['8K', 8000], ['16K', 16000], ['32K', 32000]];
    var cfg = { win: 16000, docs: 6, turns: 8, summarise: false, budget: false };
    var PARTS = [
      ['sys', 'Instructions', 2200, 0x8b6bbf], ['tools', 'Tools', 900, 0x6f7fbf], ['ex', 'Examples', 1300, 0xd9608a], ['facts', 'User facts', 300, 0xd9a52b],
      ['docs', 'Documents', 0, 0x2a9d8f], ['hist', 'History', 0, 0xe07a3f], ['msg', 'New message', 150, 0x4f8fcf], ['out', 'Reply reserve', 1500, 0x6fa35a]
    ];
    var tabs = el('div'), ctl = el('div'), opts = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0;flex-wrap:wrap' });
    host.appendChild(tabs); host.appendChild(ctl); host.appendChild(opts);
    var S = scene3d(host, { distance: 15, lookY: 1, height: 400, rotY: -0.12, rotX: 0.3, hint: 'Drag to turn · the oak shelf is the working budget · blocks are the parts of the context' });
    var legend = el('div', { class: 'ai-legend' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(legend); host.appendChild(stats); host.appendChild(note);
    legend.innerHTML = PARTS.map(function (p) { return '<span><i style="background:' + hex(p[3]) + '"></i>' + p[1] + '</span>'; }).join('') + '<span><i style="background:#3f9a5a;opacity:.4"></i>cacheable prefix</span>';
    SD.slider(ctl, { label: 'Retrieved documents (900 tokens each)', min: 0, max: 16, value: cfg.docs }, function (v) { cfg.docs = v; draw(); });
    SD.slider(ctl, { label: 'Conversation turns (450 tokens each)', min: 0, max: 30, value: cfg.turns }, function (v) { cfg.turns = v; draw(); });
    var sb = el('button', { type: 'button', class: 'ww-choice', text: 'Summarise turns older than the last 4', onclick: function () { cfg.summarise = !cfg.summarise; sb.classList.toggle('on', cfg.summarise); draw(); } });
    var bb = el('button', { type: 'button', class: 'ww-choice', text: 'Enforce budgets (docs ≤ 40% of the room left)', onclick: function () { cfg.budget = !cfg.budget; bb.classList.toggle('on', cfg.budget); draw(); } });
    opts.appendChild(sb); opts.appendChild(bb);
    if (!S) return;
    var LEN = 15, X0 = -LEN / 2, blocks = {}, labs = {}, target = {};
    var shelf = S.box(1, 0.3, 2.6, 0xc9a06a);
    var leg1 = S.box(0.3, 2, 2.2, 0xb88c55);
    var leg2 = S.box(0.3, 2, 2.2, 0xb88c55);
    var end = S.box(0.12, 3.4, 2.8, 0xb4492f, 0.55);
    var spill = S.box(1, 0.06, 2.6, 0xd9826c, 0.4);
    var cache = S.box(1, 2.9, 2.5, 0x3f9a5a, 0.18);
    var cacheLab = S.label('cacheable prefix', [0, 4.1, 0], 'ai-pt q');
    var winLab = S.label('', [0, 4.1, 0], 'ai-pt grp');
    PARTS.forEach(function (p, i) {
      var b = S.box(1, 1, 2, p[3]); b.position.set(0, 0.5, 0); blocks[p[0]] = b; target[p[0]] = { x: 0, w: 1, h: 1 };
      labs[p[0]] = S.label(p[1], [0, 0, 0], 'ai-pt'); labs[p[0]].follow = b; labs[p[0]].offset = new S.THREE.Vector3(0, 1.3 + (i % 3) * 0.75, 0);
    });
    S.onFrame(function () {
      PARTS.forEach(function (p) {
        var b = blocks[p[0]], t = target[p[0]], k = 0.18;
        b.scale.x += (t.w - b.scale.x) * k; b.scale.y += (t.h - b.scale.y) * k;
        b.position.x += (t.x - b.position.x) * k; b.position.y = b.scale.y / 2;
      });
    });
    function sizes() {
      var fixed = { sys: 2200, tools: 900, ex: 1300, facts: 300, msg: 150, out: 1500 };
      var hist = cfg.turns * 450, keptTurns = cfg.turns;
      if (cfg.summarise && cfg.turns > 4) { keptTurns = 4; hist = 4 * 450 + 350; }
      var docs = cfg.docs * 900, keptDocs = cfg.docs;
      var fixedSum = 2200 + 900 + 1300 + 300 + 150 + 1500;
      if (cfg.budget) {
        var room = cfg.win - fixedSum - Math.min(hist, (cfg.win - fixedSum) * 0.6);
        var docRoom = Math.max(0, Math.min(room, (cfg.win - fixedSum) * 0.4));
        keptDocs = Math.min(cfg.docs, Math.floor(docRoom / 900)); docs = keptDocs * 900;
        var histRoom = cfg.win - fixedSum - docs;
        if (hist > histRoom) { var t = Math.max(0, Math.floor((histRoom - (cfg.summarise ? 350 : 0)) / 450)); keptTurns = Math.min(keptTurns, t); hist = keptTurns * 450 + (cfg.summarise && cfg.turns > 4 ? 350 : 0); }
      }
      fixed.docs = docs; fixed.hist = hist;
      return { s: fixed, keptDocs: keptDocs, keptTurns: keptTurns };
    }
    function draw() {
      var r = sizes(), s = r.s, total = 0;
      PARTS.forEach(function (p) { total += s[p[0]]; });
      var scale = LEN / Math.max(cfg.win, total), shelfLen = cfg.win * scale, x = X0;
      shelf.scale.x = shelfLen + 0.3; shelf.position.set(X0 + shelfLen / 2, -0.15, 0);
      leg1.position.set(X0 + 0.1, -1.2, 0); leg2.position.set(X0 + shelfLen - 0.1, -1.2, 0);
      end.position.set(X0 + shelfLen + 0.06, 1.7, 0);
      winLab.pos.set(X0 + shelfLen, 4.1, 0); winLab.set('budget ' + SD.fmt(cfg.win) + ' tokens');
      spill.visible = total > cfg.win; spill.scale.x = Math.max(0.01, LEN - shelfLen); spill.position.set(X0 + shelfLen + (LEN - shelfLen) / 2, -0.25, 0);
      PARTS.forEach(function (p, i) {
        var w = Math.max(0.001, s[p[0]] * scale), b = blocks[p[0]];
        b.visible = s[p[0]] > 0; labs[p[0]].node.style.visibility = s[p[0]] > 0 ? '' : 'hidden';
        var over = x + w > X0 + shelfLen + 0.01;
        target[p[0]] = { x: x + w / 2, w: w, h: 0.9 + (i % 3) * 0.25 };
        b.material.opacity = over ? 0.4 : 1; if (b.material.transparent !== over) { b.material.transparent = over; b.material.needsUpdate = true; }
        labs[p[0]].set(p[1] + ' ' + SD.fmt(s[p[0]]));
        labs[p[0]].node.style.background = over ? '#b4492f' : ''; labs[p[0]].node.style.color = over ? '#fff' : '';
        x += w;
      });
      var prefix = (s.sys + s.tools + s.ex) * scale;
      cache.scale.set(prefix + 0.05, 1, 1); cache.position.set(X0 + prefix / 2, 1.45, 0);
      cacheLab.pos.set(X0 + prefix / 2, 4.1, 0);
      var over = total > cfg.win;
      SD.stats(stats, [['Context size', SD.fmt(total) + ' / ' + SD.fmt(cfg.win), over ? 'bad' : total > cfg.win * 0.9 ? 'warn' : 'ok'], ['Documents kept', r.keptDocs + ' / ' + cfg.docs, r.keptDocs < cfg.docs ? 'warn' : 'ok'], ['Turns kept verbatim', r.keptTurns + ' / ' + cfg.turns], ['Cacheable prefix', SD.fmt(s.sys + s.tools + s.ex) + ' tokens']]);
      note.innerHTML = over ? '<b>Overflow.</b> The faded blocks past the red end of the shelf do not fit. Without budgets, whatever comes last (the new message and the reply room!) is what gets pushed out. Turn on budgets or summarising.'
        : r.keptDocs < cfg.docs ? 'Budgets kept the <b>' + r.keptDocs + '</b> best documents and left room for the conversation and the reply. Instructions and the new message are never cut.'
          : 'Everything fits. Stable parts sit at the left, so the green prefix can be cached; changing parts (documents, history, the new message) come after it.';
    }
    SD.tabs(tabs, WIN.map(function (w) { return 'Working budget ' + w[0]; }), function (i) { cfg.win = WIN[i][1]; if (S) draw(); }, 1);
  });

  /* -------------------------------------------------- 4.6 the prompt cache (3D) */
  reg('cache-prefix-3d', function (host) {
    var MODES = ['Stable prefix', 'Timestamp in the first line', 'Tools reordered each call'];
    var SEG = [['time', 1, 'timestamp'], ['sys', 6, 'instructions'], ['tools', 3, 'tools'], ['docs', 4, 'manual']];
    var mode = 0, rows = [];
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' });
    host.appendChild(tabs); host.appendChild(ctl);
    var S = scene3d(host, { distance: 15, lookY: 0, height: 380, rotY: -0.35, rotX: 0.55, hint: 'Drag to turn · each row is one request · green = read from cache, amber = written to cache, blue = processed normally' });
    var legend = el('div', { class: 'ai-legend' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    legend.innerHTML = '<span><i style="background:#3f9a5a"></i>cache read (0.1×)</span><span><i style="background:#e0a64f"></i>cache write (1.25×)</span><span><i style="background:#4f8fcf"></i>normal input (1×)</span>';
    host.appendChild(legend); host.appendChild(stats); host.appendChild(note);
    ctl.appendChild(btn('Send next request', send, true));
    ctl.appendChild(btn('Start again', reset));
    if (!S) return;
    var tiles = [], rowLabs = [];
    function layout(n) {
      // tokens of request n: [time?][sys][tools][docs][history n turns][message]
      var segs = [];
      if (mode === 1) segs.push({ k: 'time', len: 1, id: 'time' + n });
      segs.push({ k: 'sys', len: 6, id: 'sys' });
      segs.push({ k: 'tools', len: 3, id: mode === 2 ? 'tools' + (n % 2) : 'tools' });
      segs.push({ k: 'docs', len: 4, id: 'docs' });
      for (var i = 0; i < n; i++) segs.push({ k: 'turn', len: 2, id: 'turn' + i });
      segs.push({ k: 'msg', len: 1, id: 'msg' + n });
      var flat = [];
      segs.forEach(function (s) { for (var j = 0; j < s.len; j++) flat.push(s.id + ':' + j); });
      return flat;
    }
    var cached = [];
    function reset() {
      tiles.forEach(function (t) { S.root.remove(t); }); tiles = []; rows = []; cached = [];
      rowLabs.forEach(function (L) { L.remove(); }); rowLabs = [];
      draw();
    }
    function send() {
      var n = rows.length;
      if (n >= 7) return;
      var toks = layout(n);
      var hit = 0; while (hit < cached.length && hit < toks.length - 1 && cached[hit] === toks[hit]) hit++;
      var kinds = toks.map(function (_, i) { return i < hit ? 'read' : i < toks.length - 1 ? 'write' : 'fresh'; });
      cached = toks.slice(0, toks.length - 1);
      rows.push({ kinds: kinds, n: toks.length, hit: hit });
      var z = -4 + n * 1.25;
      rowLabs.push(S.label('request ' + (n + 1), [-9.6, 0.3, z], 'ai-pt'));
      kinds.forEach(function (k, i) {
        var t = S.box(0.42, 0.42, 0.9, k === 'read' ? 0x3f9a5a : k === 'write' ? 0xe0a64f : 0x4f8fcf);
        var x = -8 + i * 0.5;
        t.position.set(x, 6, z); tiles.push(t);
        setTimeout(function () { if (host.isConnected) S.moveTo(t, x, 0.25, z, 380); }, i * 25);
      });
      draw();
    }
    function draw() {
      var base = 0, cost = 0;
      rows.forEach(function (r) { base += r.n; r.kinds.forEach(function (k) { cost += k === 'read' ? 0.1 : k === 'write' ? 1.25 : 1; }); });
      var reads = rows.reduce(function (s, r) { return s + r.hit; }, 0);
      SD.stats(stats, [['Requests', rows.length], ['Cache hit rate', base ? Math.round(reads / base * 100) + '%' : '–', base && reads / base > 0.5 ? 'ok' : base ? 'bad' : null], ['Input cost vs no caching', base ? Math.round(cost / base * 100) + '%' : '–', base && cost / base < 0.7 ? 'ok' : base ? 'warn' : null]]);
      note.innerHTML = !rows.length ? ['Each request starts with the same instructions, tools and manual, then the growing chat. Press <b>Send next request</b>.', 'A timestamp is the very first line. It changes on every request…', 'The same tools are sent, but in a different order every other call…'][mode]
        : mode === 0 ? (rows.length === 1 ? 'The first request <b>writes</b> the prefix to the cache: slightly more expensive.' : 'Every later request <b>reads</b> the whole earlier prefix from cache (green), and only writes the newest turn. Cost falls with each call.')
          : mode === 1 ? '<b>Every request misses.</b> The first token differs each time, so nothing after it can match. You pay the write premium every time: worse than no caching. Move the time to the end.'
            : '<b>Partial hits.</b> The instructions before the tools are cached, but everything after the reordered tools misses. Keep tool order fixed.';
    }
    SD.tabs(tabs, MODES, function (i) { mode = i; if (S) reset(); });
  });
})();
