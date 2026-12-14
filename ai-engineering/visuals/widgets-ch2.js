/*
 * AI Engineering course, chapter 2 widgets (How LLMs Work).
 * Uses window.AIKIT (the same toy kit learners use as AI in code).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };
  var CHIP = ['#f6c89f', '#bfe3d6', '#f3c4d8', '#f9e09a', '#c9d8f5', '#d8cdf3', '#cfe8b4', '#f5cdb8'];
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: fn }); }
  function pct(p) { return (p * 100 < 1 && p > 0 ? (p * 100).toFixed(1) : Math.round(p * 100)) + '%'; }

  /* -------------------------------------------------- 2.1 tokenizer playground (2D) */
  reg('tokenizer-playground', function (host) {
    var K = window.AIKIT;
    var SAMPLES = [
      ['Plain English', 'Can I return my unworn jacket within thirty days?'],
      ['Code', 'function add(a, b) { return a + b; }'],
      ['Numbers', 'Order 48213 cost $1,249.99 on 2026-11-03.'],
      ['German', 'Kann ich meine ungetragene Jacke zurückgeben?'],
      ['SHOUTING', 'WHERE IS MY ORDER? IT IS VERY LATE!'],
      ['Emoji', 'Great service 👍🎉 thanks!']
    ];
    var area = el('textarea', { class: 'ai-textarea', 'aria-label': 'Text to tokenize' });
    var chips = el('div', { class: 'ai-toks' }), stats = el('div'), note = el('div', { class: 'w-note' });
    var tabs = el('div');
    host.appendChild(tabs); host.appendChild(area); host.appendChild(chips); host.appendChild(stats); host.appendChild(note);
    function draw() {
      var text = area.value, toks = K.tokenize(text);
      chips.innerHTML = toks.map(function (t, i) {
        var shown = esc(t).replace(/^ /, '<span class="sp">·</span>').replace(/\n/g, '↵');
        return '<span class="ai-tok" style="background:' + CHIP[i % CHIP.length] + '" title="token ' + (i + 1) + '">' + shown + '</span>';
      }).join('');
      var words = (text.match(/\S+/g) || []).length, ratio = toks.length ? text.length / toks.length : 0;
      SD.stats(stats, [
        ['Characters', text.length], ['Words', words], ['Tokens', toks.length, toks.length > words * 2 ? 'warn' : 'ok'],
        ['Characters per token', ratio.toFixed(1), ratio < 2.5 ? 'warn' : 'ok'], ['Tokens per word', words ? (toks.length / words).toFixed(2) : '0']
      ]);
      note.innerHTML = 'A dot <b>·</b> marks a leading space: most tokens carry the space before a word. This toy tokenizer learned ' + K.merges.length + ' merges from a little English text, so English and lower case split least. Real tokenizers learn about 100,000 to 200,000 merges, but show the same pattern.';
    }
    SD.tabs(tabs, SAMPLES.map(function (s) { return s[0]; }), function (i) { area.value = SAMPLES[i][1]; draw(); });
    area.addEventListener('input', draw);
  });

  /* -------------------------------------------------- 2.1 BPE merges, one at a time (2D) */
  reg('bpe-stepper', function (host) {
    var CORPUS = [['low', 5], ['lower', 2], ['lowest', 3], ['newer', 6], ['newest', 4], ['wider', 3]];
    var words, merges, last;
    var view = el('div'), pairs = el('div', { class: 'ww-panel' }), stats = el('div');
    var next = btn('Next merge →', step, true), all = btn('Run to the end', function () { var g = 0; while (step() && g++ < 40); });
    host.appendChild(el('div', { class: 'w-note', text: 'A tiny training text: each word with how often it appears. Every merge joins the most frequent neighbouring pair into one new token.' }));
    host.appendChild(view); host.appendChild(pairs); host.appendChild(stats);
    host.appendChild(el('div', { class: 'w-row' }, [next, all, resetBtn(reset)]));
    function counts() {
      var c = {};
      words.forEach(function (w) { for (var i = 0; i < w.parts.length - 1; i++) { var k = w.parts[i] + '\u0001' + w.parts[i + 1]; c[k] = (c[k] || 0) + w.n; } });
      return Object.keys(c).map(function (k) { return { a: k.split('\u0001')[0], b: k.split('\u0001')[1], n: c[k] }; })
        .sort(function (x, y) { return y.n - x.n || (x.a + x.b < y.a + y.b ? -1 : 1); });
    }
    function step() {
      var c = counts();
      if (!c.length || c[0].n < 2) { draw(); return false; }
      var p = c[0]; last = p.a + p.b; merges.push(p);
      words.forEach(function (w) {
        var out = [];
        for (var i = 0; i < w.parts.length; i++) {
          if (i < w.parts.length - 1 && w.parts[i] === p.a && w.parts[i + 1] === p.b) { out.push(last); i++; } else out.push(w.parts[i]);
        }
        w.parts = out;
      });
      draw(); return true;
    }
    function reset() { words = CORPUS.map(function (c) { return { parts: c[0].split(''), n: c[1] }; }); merges = []; last = null; draw(); }
    function draw() {
      view.innerHTML = '<div class="ai-cards">' + words.map(function (w) {
        return '<div class="ai-card"><small>×' + w.n + '</small><div style="display:flex;gap:3px;flex-wrap:wrap;margin-top:4px">' + w.parts.map(function (p) {
          return '<span class="ai-tok" style="background:' + (p === last ? '#c8611f;color:#fff' : (p.length > 1 ? '#f9e09a' : '#f4e6cf')) + '">' + esc(p) + '</span>';
        }).join('') + '</div></div>';
      }).join('') + '</div>';
      var c = counts();
      pairs.innerHTML = '<b>Pair counts now</b> (top 5): ' + (c.slice(0, 5).map(function (p, i) { return (i === 0 && p.n >= 2 ? '<b style="color:#c8611f">' : '') + '<code>' + esc(p.a) + ' + ' + esc(p.b) + '</code> ' + p.n + (i === 0 && p.n >= 2 ? '</b>' : ''); }).join(' · ') || 'none') +
        '<br><b>Merges learned:</b> ' + (merges.map(function (m, i) { return (i + 1) + '. ' + esc(m.a) + '+' + esc(m.b); }).join('  ') || 'none yet') +
        (c.length && c[0].n < 2 ? '<br><i>No pair appears twice any more, so training stops here.</i>' : '');
      var vocab = {}; words.forEach(function (w) { w.parts.forEach(function (p) { vocab[p] = 1; }); });
      var tot = words.reduce(function (s, w) { return s + w.parts.length * w.n; }, 0);
      SD.stats(stats, [['Merges', merges.length], ['Tokens in the text', tot, 'ok'], ['Distinct tokens in use', Object.keys(vocab).length]]);
      next.disabled = !(c.length && c[0].n >= 2);
    }
    reset();
  });

  /* -------------------------------------------------- 2.2 3D embedding space */
  reg('embedding-space-3d', function (host) {
    var K = window.AIKIT;
    var GROUPS = [
      ['animals', ['cat', 'kitten', 'dog', 'puppy', 'horse', 'pet', 'animal'], 0xe07a3f],
      ['food', ['pizza', 'pasta', 'bread', 'apple', 'banana', 'food', 'eat'], 0xd9a52b],
      ['transport', ['car', 'bus', 'train', 'bike', 'truck', 'drive', 'travel'], 0x3a9bd9],
      ['tech', ['laptop', 'phone', 'computer', 'code', 'software', 'model', 'data'], 0x8b6bbf],
      ['feelings', ['happy', 'joy', 'sad', 'angry', 'love', 'fear'], 0xd9608a],
      ['shopping', ['refund', 'return', 'money', 'price', 'order', 'delivery', 'card'], 0x2a9d8f],
      ['royalty', ['king', 'queen', 'man', 'woman', 'prince', 'princess'], 0x9c6b3c]
    ];
    var PRESETS = ['puppy', 'cheap pizza delivery', 'my laptop is broken', 'I want my money back', 'joy', 'Custom…'];
    var input = el('input', { type: 'text', class: 'ai-textarea', style: 'min-height:0', 'aria-label': 'Text to embed' });
    var tabs = el('div'), out = el('div', { class: 'ww-panel' });
    var legend = el('div', { class: 'ai-legend' });
    legend.innerHTML = GROUPS.map(function (g) { return '<span><i style="background:#' + ('00000' + g[2].toString(16)).slice(-6) + '"></i>' + g[0] + '</span>'; }).join('') + '<span><i style="background:#2a9d8f;border-radius:50%"></i>your text</span>';
    host.appendChild(tabs); host.appendChild(input); host.appendChild(legend);
    var S = scene3d(host, { distance: 19, lookY: 0, height: 420, hint: 'Drag to turn · each dot is a word · lines join your text to its 5 nearest words' });
    host.appendChild(out);
    if (!S) return;
    var THREE = S.THREE, SC = 7, pts = {}, links = [], qDot = null, qLab = null, showAll = false, groupLabs = [];
    // axes
    [[[-6, 0, 0], [6, 0, 0]], [[0, -6, 0], [0, 6, 0]], [[0, 0, -6], [0, 0, 6]]].forEach(function (a) { var l = S.line(a, 0xd6b585); l.material.transparent = true; l.material.opacity = 0.5; });
    var floor = S.box(12, 0.05, 12, 0xe9d3ad, 0.35); floor.position.y = -4.6;
    function pos(v) { return new THREE.Vector3(v[0] * SC, v[2] * SC * 0.72, v[1] * SC); }
    GROUPS.forEach(function (g) {
      g[1].forEach(function (w) {
        var v = K.vec(w); if (!v) return;
        var s = S.sphere(0.2, g[2]); s.position.copy(pos(v));
        var stem = S.line([[s.position.x, -4.6, s.position.z], [s.position.x, s.position.y, s.position.z]], g[2]);
        stem.material.transparent = true; stem.material.opacity = 0.25;
        pts[w] = { mesh: s, lab: S.label(w, s.position, 'ai-pt'), v: v };
      });
      var c = [0, 0, 0]; g[1].forEach(function (w) { var v = K.vec(w); c[0] += v[0] / g[1].length; c[1] += v[1] / g[1].length; c[2] += v[2] / g[1].length; });
      var gp = pos(c); gp.y += 1.1;
      groupLabs.push(S.label(g[0].toUpperCase(), gp, 'ai-pt grp'));
    });
    function paintLabels() {
      Object.keys(pts).forEach(function (w) { pts[w].lab.node.style.visibility = showAll || pts[w].lab.node.classList.contains('hit') ? '' : 'hidden'; });
      groupLabs.forEach(function (L) { L.node.style.visibility = showAll ? 'hidden' : ''; });
    }
    var allBtn = el('button', { type: 'button', class: 'ww-choice', text: 'Show every word', onclick: function () { showAll = !showAll; allBtn.classList.toggle('on', showAll); paintLabels(); } });
    legend.appendChild(allBtn);
    S.onFrame(function (now) { if (qDot) { var k = 1 + Math.sin(now / 260) * 0.15; qDot.scale.set(k, k, k); } });
    function query(text) {
      links.forEach(function (l) { S.root.remove(l); }); links = [];
      Object.keys(pts).forEach(function (w) { pts[w].lab.node.classList.remove('hit'); pts[w].mesh.scale.set(1, 1, 1); });
      var v = K.embed(text);
      if (!v[0] && !v[1] && !v[2]) {
        if (qDot) qDot.visible = false; if (qLab) qLab.node.style.visibility = 'hidden';
        paintLabels();
        out.innerHTML = 'None of these words are in the toy vocabulary of ' + K.words.length + ' words. Try words like <i>dog, pasta, train, phone, happy, refund, queen</i>. (A real embedding model knows every word, and whole sentences.)';
        return;
      }
      if (!qDot) { qDot = S.sphere(0.32, 0x2a9d8f); qLab = S.label('', [0, 0, 0], 'ai-pt q'); }
      qDot.visible = true; qLab.node.style.visibility = '';
      var target = pos(v).multiplyScalar(0.9);
      S.moveTo(qDot, target.x, target.y, target.z, 450);
      qLab.follow = qDot; qLab.set('“' + (text.length > 26 ? text.slice(0, 24) + '…' : text) + '”');
      var ranked = Object.keys(pts).map(function (w) { return { w: w, c: K.cosine(v, pts[w].v) }; }).sort(function (a, b) { return b.c - a.c; });
      ranked.slice(0, 5).forEach(function (r) {
        pts[r.w].lab.node.classList.add('hit'); pts[r.w].mesh.scale.set(1.5, 1.5, 1.5);
        var l = S.line([target, pts[r.w].mesh.position], 0x2a9d8f); links.push(l);
      });
      paintLabels();
      out.innerHTML = '<b>Nearest words by cosine similarity</b><div class="ai-bars" style="margin-top:6px">' + ranked.slice(0, 5).map(function (r) {
        return '<div class="ai-bar pick"><code>' + esc(r.w) + '</code><div class="track"><div class="fill" style="width:' + Math.max(0, r.c) * 100 + '%"></div></div><b>' + r.c.toFixed(2) + '</b></div>';
      }).join('') + '</div><div class="w-note">Farthest: <b>' + esc(ranked[ranked.length - 1].w) + '</b> (' + ranked[ranked.length - 1].c.toFixed(2) + '). The text vector is the average of its known words, which is how the simplest sentence embeddings work.</div>';
    }
    SD.tabs(tabs, PRESETS, function (i) {
      if (i < PRESETS.length - 1) input.value = PRESETS[i];
      else { input.value = ''; input.focus(); }
      query(input.value);
    });
    input.addEventListener('input', function () { query(input.value); });
  });

  /* -------------------------------------------------- 2.3 attention heat map (2D) */
  reg('attention-heatmap', function (host) {
    var W = ['The', 'animal', 'did', 'not', 'cross', 'the', 'street', 'because', 'it', 'was', 'tired'];
    var n = W.length;
    // three made-up heads, each a rule for raw scores
    var HEADS = [
      { name: 'Head A: who is "it"?', why: 'This head links pronouns and verbs to the nouns they are about. Click <b>it</b>: most of its attention goes to <b>animal</b>, which is how the model knows who was tired.',
        score: function (q, k) { var s = 0; if (q === 8 && k === 1) s = 4; if (q === 8 && k === 6) s = 1.6; if (q === 10 && (k === 8 || k === 1)) s = 2.6; if (q === 4 && (k === 1 || k === 6)) s = 2.2; if (q === 6 && k === 4) s = 2; if (q === 9 && k === 8) s = 2.4; return s; } },
      { name: 'Head B: the word before', why: 'This head mostly looks one step back. Heads like this help the model track word order and phrases such as "did not".',
        score: function (q, k) { return k === q - 1 ? 3.5 : k === q ? 1 : 0; } },
      { name: 'Head C: the big picture', why: 'Some heads spread attention widely, or park it on the first token when there is nothing useful to look at. Their output is a blurred summary of the sentence so far.',
        score: function (q, k) { return k === 0 ? 1.8 : 0.4; } }
    ];
    var head = 0, focus = 8, causal = true;
    var tabs = el('div'), grid = el('div', { style: 'overflow-x:auto' }), note = el('div', { class: 'ww-panel' });
    var maskBtn = el('button', { type: 'button', class: 'ww-choice on', text: 'Only look backwards (causal mask)', onclick: function () { causal = !causal; maskBtn.classList.toggle('on', causal); draw(); } });
    host.appendChild(tabs);
    host.appendChild(el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;align-items:center' }, [maskBtn, el('span', { class: 'w-note', text: 'Click a word on the left to see where it looks.' })]));
    host.appendChild(grid); host.appendChild(note);
    function weights(q) {
      var raw = [];
      for (var k = 0; k < n; k++) raw.push(causal && k > q ? -Infinity : HEADS[head].score(q, k));
      var m = Math.max.apply(null, raw), ex = raw.map(function (x) { return x === -Infinity ? 0 : Math.exp(x - m); }), s = ex.reduce(function (a, b) { return a + b; }, 0);
      return ex.map(function (x) { return x / s; });
    }
    function draw() {
      var h = '<table class="ai-heat"><tr><th></th>' + W.map(function (w) { return '<th>' + esc(w) + '</th>'; }).join('') + '</tr>';
      for (var q = 0; q < n; q++) {
        var ws = weights(q);
        h += '<tr><th class="q' + (q === focus ? ' on' : '') + '" data-q="' + q + '">' + esc(W[q]) + '</th>' + ws.map(function (x, k) {
          var masked = causal && k > q;
          var bg = masked ? '#efe3cf' : 'rgba(200,97,31,' + (0.06 + x * 0.94).toFixed(2) + ')';
          var col = x > 0.45 ? '#fff' : '#3b2a1a';
          return '<td style="background:' + bg + ';color:' + col + (q === focus ? ';outline:2px solid #2a9d8f' : '') + '">' + (masked ? '' : Math.round(x * 100)) + '</td>';
        }).join('') + '</tr>';
      }
      grid.innerHTML = h + '</table>';
      Array.prototype.forEach.call(grid.querySelectorAll('th.q'), function (th) { th.onclick = function () { focus = +th.getAttribute('data-q'); draw(); }; });
      var ws = weights(focus), order = ws.map(function (x, k) { return [x, k]; }).sort(function (a, b) { return b[0] - a[0]; });
      note.innerHTML = '<b>' + esc(W[focus]) + '</b> attends most to ' + order.slice(0, 3).filter(function (o) { return o[0] > 0.01; }).map(function (o) { return '<b>' + esc(W[o[1]]) + '</b> (' + Math.round(o[0] * 100) + '%)'; }).join(', ') +
        '. Each row adds up to 100%.<br>' + HEADS[head].why + (causal ? '' : '<br><i>With the mask off, words can look ahead. That is how encoder models such as BERT read, but a text generator cannot: the future words do not exist yet.</i>');
    }
    SD.tabs(tabs, HEADS.map(function (x) { return x.name; }), function (i) { head = i; draw(); });
  });

  /* -------------------------------------------------- 2.3 inside a transformer (3D story) */
  reg('transformer-story', function (host) {
    var A = ['text', 'tok', 'emb', 'b1', 'b2', 'b3', 'head', 'next'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        text: { label: '"The cat sat on the"', kind: 'crowd', x: -9.5, z: 0, scale: 0.4 },
        tok: { label: 'Tokenizer', kind: 'lb', x: -6.5, z: 0, color: C.amber, scale: 0.7 },
        emb: { label: 'Embeddings', kind: 'slab', x: -3.6, z: 0, color: C.teal, scale: 0.6 },
        b1: { label: 'Block 1', kind: 'hex', x: -0.6, z: 0, color: C.violet, scale: 0.75 },
        b2: { label: 'Block 2', kind: 'hex', x: 2.2, z: 0, color: C.violet, scale: 0.75 },
        b3: { label: '… block 80', kind: 'hex', x: 5, z: 0, color: C.violet, scale: 0.75 },
        head: { label: 'Output layer', kind: 'box', x: 7.8, z: 0, color: C.orange, scale: 0.65 },
        next: { label: '" mat" 41%', kind: 'chip', x: 7.8, z: 3.6, color: C.green, scale: 0.6 }
      },
      links: [['text', 'tok'], ['tok', 'emb'], ['emb', 'b1'], ['b1', 'b2'], ['b2', 'b3'], ['b3', 'head'], ['head', 'next']],
      stats: [{ id: 'shape', label: 'What flows', icon: '📦' }, { id: 'job', label: 'What this part does', icon: '⚙️' }, { id: 'cost', label: 'Cost grows with', icon: '💸' }],
      steps: [
        { title: 'Text becomes token ids', tag: 'STEP 1', show: A, state: { tok: 'work', emb: 'dim', b1: 'dim', b2: 'dim', b3: 'dim', head: 'dim', next: 'dim' },
          badges: { tok: '5 tokens' }, flows: [{ path: ['text', 'tok'], rate: 1 }],
          stats: { shape: '5 numbers (ids)', job: 'split text into known pieces', cost: 'nothing much' },
          html: '<p>The tokenizer turns the prompt into a list of token ids, one per piece. The model never sees letters.</p>' },
        { title: 'Ids become vectors', tag: 'STEP 2', show: A, state: { emb: 'work', b1: 'dim', b2: 'dim', b3: 'dim', head: 'dim', next: 'dim' },
          badges: { emb: '5 × 8,192 numbers' }, flows: [{ path: ['text', 'tok', 'emb'], rate: 1 }],
          stats: { shape: 'one vector per token', job: 'look up each token\'s learned vector, add position', cost: 'vocabulary size' },
          html: '<p>Each id picks a row from a big learned table: the token\'s embedding. Position information is mixed in so "dog bites man" differs from "man bites dog".</p>' },
        { title: 'Blocks: attention, then thinking', tag: 'STEP 3', show: A, state: { b1: 'work', b2: 'work', b3: 'work', head: 'dim', next: 'dim' },
          badges: { b1: 'attend + MLP', b2: 'attend + MLP', b3: 'attend + MLP' },
          flows: [{ path: ['emb', 'b1', 'b2', 'b3'], rate: 1.2 }],
          stats: { shape: 'still one vector per token, ever richer', job: ['attention mixes in context; the MLP adds knowledge', 'ok'], cost: ['tokens × layers (attention: tokens²)', 'warn'] },
          html: '<p>Every block does two things: <b>attention</b> lets each token gather information from earlier tokens, and a small neural network (the <b>MLP</b>) transforms each token on its own, which is where much stored knowledge lives. Large models stack dozens of these blocks, each with many attention heads.</p>' },
        { title: 'Scores for every possible next token', tag: 'STEP 4', show: A, state: { head: 'work', next: 'pass' },
          badges: { head: '100,000+ scores', next: 'then " floor" 22%…' },
          flows: [{ path: ['b3', 'head', 'next'], rate: 1 }],
          stats: { shape: 'one score per vocabulary token', job: 'turn the last token\'s vector into next-token scores', cost: 'vocabulary size' },
          html: '<p>Only the <b>last</b> position\'s vector is used to predict what comes next. The output layer gives a score (logit) for every token in the vocabulary; softmax turns them into probabilities. Lesson 2.5 is about choosing one.</p>' },
        { title: 'Then it all runs again', tag: 'LOOP', show: A, state: { tok: 'pass', emb: 'pass', b1: 'work', b2: 'work', b3: 'work', head: 'work', next: 'hot' },
          badges: { next: '" mat" appended', b1: 'cached keys & values' },
          flows: [{ path: ['next', 'head'], rate: 0.7, kind: 'evt' }, { path: ['emb', 'b1', 'b2', 'b3', 'head', 'next'], rate: 1.3 }],
          stats: { shape: '+1 token each loop', job: 'one forward pass per output token', cost: ['output length (one pass per token)', 'warn'] },
          html: '<p>The chosen token is appended and the model runs again for the next one. Earlier tokens\' keys and values are kept in a <b>KV cache</b>, so each new step only processes one new token. That is why output tokens are slower and pricier than input tokens.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 2.4 how a model is made (3D story) */
  reg('training-story', function (host) {
    var A = ['web', 'books', 'code', 'base', 'sft', 'demo', 'pref', 'raters', 'rl', 'tasks', 'chat'];
    DK.story(host, {
      layout: 'screen', height: 410,
      nodes: {
        web: { label: 'Web pages', kind: 'db', x: -9, z: -3.6, color: C.sky, scale: 0.55 },
        books: { label: 'Books & papers', kind: 'db', x: -9, z: 0, color: C.blue, scale: 0.55 },
        code: { label: 'Code', kind: 'db', x: -9, z: 3.6, color: C.violet, scale: 0.55 },
        base: { label: 'Base model', kind: 'hex', x: -4.8, z: 0, color: C.slate, scale: 0.85 },
        sft: { label: 'Instruction tuning', kind: 'box', x: -0.8, z: 0, color: C.amber, scale: 0.7 },
        demo: { label: 'Written examples', kind: 'queue', x: -0.8, z: -3.8, color: C.amber, scale: 0.55 },
        pref: { label: 'Preference tuning', kind: 'box', x: 3, z: 0, color: C.pink, scale: 0.7 },
        raters: { label: 'People rank answers', kind: 'crowd', x: 3, z: -3.8, scale: 0.4 },
        rl: { label: 'Reasoning training', kind: 'box', x: 6.6, z: 0, color: C.green, scale: 0.7 },
        tasks: { label: 'Checkable tasks', kind: 'chip', x: 6.6, z: -3.8, color: C.green, scale: 0.55 },
        chat: { label: 'Assistant model', kind: 'hex', x: 6.6, z: 3.8, color: C.orange, scale: 0.85 }
      },
      links: [['web', 'base'], ['books', 'base'], ['code', 'base'], ['base', 'sft'], ['demo', 'sft'], ['sft', 'pref'], ['raters', 'pref'], ['pref', 'rl'], ['tasks', 'rl'], ['rl', 'chat']],
      stats: [{ id: 'data', label: 'Data', icon: '📚' }, { id: 'learns', label: 'What it learns', icon: '🧠' }, { id: 'cost', label: 'Compute', icon: '⚡' }],
      steps: [
        { title: 'Pretraining: predict the next token', tag: 'STAGE 1', show: A, state: { sft: 'dim', demo: 'dim', pref: 'dim', raters: 'dim', rl: 'dim', tasks: 'dim', chat: 'dim', base: 'work' },
          badges: { base: 'trillions of tokens' },
          flows: [{ path: ['web', 'base'], rate: 1.4 }, { path: ['books', 'base'], rate: 1 }, { path: ['code', 'base'], rate: 1.1 }],
          stats: { data: ['10–30+ trillion tokens', 'warn'], learns: 'language, facts, patterns, code', cost: ['months on thousands of GPUs', 'bad'] },
          html: '<p>The model reads a huge slice of text and, over and over, guesses the next token and adjusts its weights when wrong. The result is a <b>base model</b>: it knows a lot, but it only continues text. Ask it a question and it may reply with more questions.</p>' },
        { title: 'Instruction tuning: answer like an assistant', tag: 'STAGE 2', show: A, state: { web: 'dim', books: 'dim', code: 'dim', pref: 'dim', raters: 'dim', rl: 'dim', tasks: 'dim', chat: 'dim', sft: 'work' },
          badges: { demo: 'question → good answer', sft: 'follows instructions' },
          flows: [{ path: ['base', 'sft'], rate: 1 }, { path: ['demo', 'sft'], rate: 1.2 }],
          stats: { data: 'tens of thousands to millions of examples', learns: ['the format: instructions in, helpful answer out', 'ok'], cost: 'small next to pretraining' },
          html: '<p>Training continues on example conversations written or checked by people. The model learns the <b>shape</b> of being an assistant: answer the question, follow the format, use the system prompt.</p>' },
        { title: 'Preference tuning: better, safer answers', tag: 'STAGE 3', show: A, state: { web: 'dim', books: 'dim', code: 'dim', demo: 'dim', rl: 'dim', tasks: 'dim', chat: 'dim', pref: 'work' },
          badges: { raters: 'A is better than B', pref: 'more of what people prefer' },
          flows: [{ path: ['sft', 'pref'], rate: 1 }, { path: ['raters', 'pref'], rate: 1.2 }],
          stats: { data: 'pairs of answers, ranked', learns: 'tone, helpfulness, when to refuse', cost: 'moderate' },
          html: '<p>People (and models trained to imitate them) compare two answers and pick the better one. Training nudges the model towards preferred answers. This shapes style, honesty and safety, and also side effects such as over-agreeing with the user.</p>' },
        { title: 'Reasoning training: practise on checkable problems', tag: 'STAGE 4', show: A, state: { web: 'dim', books: 'dim', code: 'dim', demo: 'dim', raters: 'dim', chat: 'dim', rl: 'work' },
          badges: { tasks: 'maths, code tests, puzzles', rl: 'rewarded for right answers' },
          flows: [{ path: ['pref', 'rl'], rate: 1 }, { path: ['tasks', 'rl'], rate: 1.4, reply: true }],
          stats: { data: 'problems with checkable answers', learns: ['to think step by step before answering', 'ok'], cost: ['large and growing', 'warn'] },
          html: '<p>The model tries many problems whose answers can be checked automatically, and is rewarded when it gets them right. It learns to "think" at length before answering. Reasoning models spend extra output tokens on this thinking at request time.</p>' },
        { title: 'The model you call', tag: 'RESULT', show: A, state: { web: 'dim', books: 'dim', code: 'dim', demo: 'dim', raters: 'dim', tasks: 'dim', chat: 'pass' },
          badges: { chat: 'frozen weights + a cutoff date' },
          flows: [{ path: ['base', 'sft', 'pref', 'rl', 'chat'], rate: 1.1 }],
          stats: { data: ['nothing after the cutoff', 'warn'], learns: 'nothing more: weights are fixed', cost: 'you pay per token to use it' },
          html: '<p>Training stops and the weights are frozen. The model does not learn from your conversations as you use it, and it knows nothing after its <b>training cutoff</b>. Anything newer or private has to arrive in the prompt.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 2.5 the generation loop (3D story) */
  reg('generation-story', function (host) {
    var A = ['prompt', 'model', 'probs', 'pick', 'out'];
    var S = [['" sunny"', 46], ['" and"', 38], ['" warm"', 52], ['"."', 61], ['<end>', 88]];
    var text = 'The weather today is';
    var steps = S.map(function (s, i) {
      var before = text;
      text += s[0] === '<end>' ? '' : s[0].replace(/"/g, '');
      return { title: 'Token ' + (i + 1) + ': ' + s[0], tag: 'LOOP ' + (i + 1), show: A,
        state: { model: 'work', pick: s[0] === '<end>' ? 'check' : 'pass', out: s[0] === '<end>' ? 'hot' : 'pass' },
        badges: { probs: s[0] + ' ' + s[1] + '%', out: s[0] === '<end>' ? 'stop' : '+1 token' },
        flows: [{ path: ['prompt', 'model', 'probs', 'pick', 'out'], rate: 1.1 }].concat(s[0] === '<end>' ? [] : [{ path: ['out', 'prompt'], rate: 0.8, kind: 'evt' }]),
        stats: { so: '"' + before + '"', chosen: [s[0], 'ok'], prob: s[1] + '%' },
        html: s[0] === '<end>'
          ? '<p>The most likely next token is a special <b>end</b> token, so generation stops. You could also have stopped it with a maximum token count or a stop sequence. The final answer: <b>"' + esc(before) + '"</b>.</p>'
          : '<p>The model reads everything so far, scores every possible next token, and the sampler picks <b>' + esc(s[0]) + '</b> (' + s[1] + '%). It is appended, and the loop runs again with one more token.</p>' };
    });
    DK.story(host, {
      layout: 'screen', height: 360,
      nodes: {
        prompt: { label: 'Text so far', kind: 'queue', x: -8, z: 0, color: C.amber, scale: 0.7 },
        model: { label: 'Model', kind: 'hex', x: -3.8, z: 0, color: C.violet, scale: 0.85 },
        probs: { label: 'Probabilities', kind: 'slab', x: 0.4, z: 0, color: C.sky, scale: 0.6 },
        pick: { label: 'Sampler', kind: 'lb', x: 4.4, z: 0, color: C.orange, scale: 0.7 },
        out: { label: 'New token', kind: 'chip', x: 8, z: 0, color: C.green, scale: 0.6 }
      },
      links: [['prompt', 'model'], ['model', 'probs'], ['probs', 'pick'], ['pick', 'out'], ['out', 'prompt']],
      stats: [{ id: 'so', label: 'Text so far', icon: '📝' }, { id: 'chosen', label: 'Chosen token', icon: '🎯' }, { id: 'prob', label: 'Its probability', icon: '🎲' }],
      steps: steps
    });
  });

  /* -------------------------------------------------- 2.5 sampling dial (2D) */
  reg('sampling-dial', function (host) {
    var TOK = [' sunny', ' cloudy', ' warm', ' rainy', ' perfect', ' purple'];
    var LOG = [3.2, 2.6, 2.4, 1.9, 1.2, -1.5];
    var cfg = { t: 1, k: 6, p: 1 }, tally = TOK.map(function () { return 0; }), picked = -1, total = 0;
    host.appendChild(el('div', { class: 'w-note', html: 'Prompt: <b>"The weather today is"</b>. These are the model\'s raw scores for six candidate next tokens. Move the dials, then sample.' }));
    var ctl = el('div'), bars = el('div', { class: 'ai-bars' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctl); host.appendChild(bars); host.appendChild(stats);
    host.appendChild(el('div', { class: 'w-row' }, [btn('Sample once', function () { sample(1); }, true), btn('Sample 50 times', function () { sample(50); }), resetBtn(function () { tally = tally.map(function () { return 0; }); total = 0; picked = -1; draw(); })]));
    host.appendChild(note);
    SD.slider(ctl, { label: 'Temperature', min: 0, max: 2, step: 0.05, value: 1, fmt: function (v) { return v.toFixed(2); } }, function (v) { cfg.t = v; draw(); });
    SD.slider(ctl, { label: 'Top-k (keep the k best)', min: 1, max: 6, value: 6 }, function (v) { cfg.k = v; draw(); });
    SD.slider(ctl, { label: 'Top-p (keep until this much probability)', min: 0.1, max: 1, step: 0.05, value: 1, fmt: function (v) { return v.toFixed(2); } }, function (v) { cfg.p = v; draw(); });
    function dist() {
      var p = window.AIKIT.softmax(LOG, cfg.t), order = p.map(function (x, i) { return i; }).sort(function (a, b) { return p[b] - p[a]; });
      var keep = {}, cum = 0;
      order.forEach(function (i, r) { if (r < cfg.k && (cum < cfg.p - 1e-9 || r === 0)) { keep[i] = 1; cum += p[i]; } });
      var s = 0; order.forEach(function (i) { if (keep[i]) s += p[i]; });
      return { raw: p, keep: keep, final: p.map(function (x, i) { return keep[i] ? x / s : 0; }) };
    }
    function sample(n) {
      var d = dist();
      for (var j = 0; j < n; j++) {
        var r = Math.random(), acc = 0, pick = d.final.length - 1;
        for (var i = 0; i < d.final.length; i++) { acc += d.final[i]; if (r < acc) { pick = i; break; } }
        tally[pick]++; total++; picked = pick;
      }
      draw();
    }
    function draw() {
      var d = dist(), kept = Object.keys(d.keep).length;
      bars.innerHTML = TOK.map(function (t, i) {
        return '<div class="ai-bar' + (d.keep[i] ? '' : ' cut') + (i === picked ? ' pick' : '') + '"><code>' + esc(t.trim()) + '</code><div class="track"><div class="fill" style="width:' + (d.final[i] * 100).toFixed(1) + '%"></div></div><b>' + (d.keep[i] ? pct(d.final[i]) : 'cut') + '</b></div>';
      }).join('');
      var ent = -d.final.reduce(function (s, x) { return x > 0 ? s + x * Math.log2(x) : s; }, 0);
      SD.stats(stats, [
        ['Tokens still possible', kept, kept === 1 ? 'warn' : 'ok'], ['Top token', pct(Math.max.apply(null, d.final))],
        ['Randomness (bits)', ent.toFixed(2)], ['Samples so far', total]
      ]);
      var tallyTxt = total ? 'Your samples: ' + TOK.map(function (t, i) { return tally[i] ? esc(t.trim()) + ' ' + tally[i] : ''; }).filter(Boolean).join(', ') + '.' : 'No samples yet.';
      var msg = cfg.t === 0 ? '<b>Temperature 0 is greedy decoding:</b> the top token wins every time.' :
        cfg.t < 0.5 ? 'Low temperature sharpens the distribution: the favourite wins almost always.' :
        cfg.t > 1.3 ? 'High temperature flattens it: unlikely tokens, even <i>purple</i>, get real chances unless top-k or top-p cut them.' :
        'Around 1, the model\'s own probabilities are used unchanged.';
      note.innerHTML = (picked >= 0 ? 'Last pick: <b>"The weather today is' + esc(TOK[picked]) + '"</b>. ' : '') + tallyTxt + '<br>' + msg;
    }
    draw();
  });

  /* -------------------------------------------------- 2.6 context window budget (2D) */
  reg('context-window', function (host) {
    var WIN = [['8K', 8000], ['32K', 32000], ['128K', 128000]];
    var cfg = { win: 8000, sys: 1500, turns: 6, docs: 2000, out: 1000, strat: 0 };
    var TURN = 650, SUMMARY = 400;
    var tabs = el('div'), ctl = el('div'), strat = el('div'), bar = el('div', { class: 'ai-window' }), legend = el('div', { class: 'ai-legend' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(ctl); host.appendChild(el('div', { class: 'w-label', text: 'When it does not fit:' })); host.appendChild(strat);
    host.appendChild(bar); host.appendChild(legend); host.appendChild(stats); host.appendChild(note);
    var COL = { sys: '#8b6bbf', sum: '#b48ad6', hist: '#d99a2b', docs: '#2a9d8f', q: '#3a9bd9', out: '#c8611f' };
    legend.innerHTML = [['sys', 'system prompt'], ['sum', 'summary of old turns'], ['hist', 'history'], ['docs', 'retrieved documents'], ['q', 'new question'], ['out', 'reserved for the answer']].map(function (x) { return '<span><i style="background:' + COL[x[0]] + '"></i>' + x[1] + '</span>'; }).join('');
    SD.tabs(tabs, WIN.map(function (w) { return 'Window ' + w[0]; }), function (i) { cfg.win = WIN[i][1]; draw(); });
    SD.slider(ctl, { label: 'System prompt', min: 200, max: 6000, step: 100, value: cfg.sys, fmt: SD.fmt }, function (v) { cfg.sys = v; draw(); });
    SD.slider(ctl, { label: 'Turns of conversation so far (650 tokens each)', min: 0, max: 60, value: cfg.turns }, function (v) { cfg.turns = v; draw(); });
    SD.slider(ctl, { label: 'Retrieved documents', min: 0, max: 40000, step: 500, value: cfg.docs, fmt: SD.fmt }, function (v) { cfg.docs = v; draw(); });
    SD.slider(ctl, { label: 'Reserved for the answer', min: 0, max: 8000, step: 250, value: cfg.out, fmt: SD.fmt }, function (v) { cfg.out = v; draw(); });
    SD.tabs(strat, ['Do nothing', 'Sliding window', 'Summarise old turns'], function (i) { cfg.strat = i; draw(); });
    function draw() {
      if (!cfg.win) return;
      var q = 60, fixed = cfg.sys + cfg.docs + q + cfg.out, hist = cfg.turns * TURN, keptTurns = cfg.turns, sum = 0, over = false, dropped = 0;
      if (fixed + hist > cfg.win) {
        if (cfg.strat === 0) over = true;
        else {
          var room = cfg.win - fixed - (cfg.strat === 2 ? SUMMARY : 0);
          keptTurns = Math.max(0, Math.min(cfg.turns, Math.floor(room / TURN)));
          dropped = cfg.turns - keptTurns;
          if (cfg.strat === 2 && dropped) sum = SUMMARY;
          hist = keptTurns * TURN;
          if (fixed + sum + hist > cfg.win) over = true;
        }
      }
      var total = cfg.sys + sum + hist + cfg.docs + q + cfg.out, scale = Math.max(total, cfg.win);
      var segs = [['sys', cfg.sys], ['sum', sum], ['hist', hist], ['docs', cfg.docs], ['q', q], ['out', cfg.out]];
      bar.style.borderColor = over ? '#d9826c' : '#d6b585'; bar.style.position = 'relative';
      bar.innerHTML = segs.map(function (s) {
        var w = s[1] / scale * 100;
        return w > 0 ? '<span style="width:' + w + '%;background:' + COL[s[0]] + '">' + (w > 9 ? SD.fmt(s[1]) : '') + '</span>' : '';
      }).join('') + (total > cfg.win ? '<i title="window limit" style="position:absolute;left:' + (cfg.win / scale * 100) + '%;top:0;bottom:0;width:3px;background:#b4492f"></i>' : '');
      SD.stats(stats, [
        ['Window', SD.fmt(cfg.win)], ['Request needs', SD.fmt(total), over ? 'bad' : total > cfg.win * 0.85 ? 'warn' : 'ok'],
        ['Turns kept', keptTurns + ' of ' + cfg.turns, dropped ? 'warn' : 'ok'], ['Input cost per call (balanced-m)', '$' + ((total - cfg.out) / 1e6 * 1).toFixed(4)]
      ]);
      note.innerHTML = over
        ? '<b style="color:#b4492f">Does not fit.</b> ' + (cfg.strat === 0 ? 'The API would reject this request (or a chat product would silently drop old messages). Pick a strategy, trim the documents, or use a bigger window.' : 'Even with no history the fixed parts are too big. Shorten the system prompt or retrieve fewer documents.')
        : dropped
          ? (cfg.strat === 1 ? 'The oldest <b>' + dropped + '</b> turns were dropped. Anything the user said there is gone, so pin key facts (names, order numbers) in the system prompt.' : 'The oldest <b>' + dropped + '</b> turns were replaced by a ' + SUMMARY + '-token summary. The gist survives; exact details may not, and the summary costs an extra model call.')
          : 'Everything fits. Remember the whole history is sent again on every turn, so cost grows with each message even when it fits.';
    }
    draw();
  });

  /* -------------------------------------------------- 2.6 grounding lab: hallucination vs. documents (2D) */
  reg('grounding-lab', function (host) {
    var K = window.AIKIT;
    var DOCS = '[RET-01] Unworn clothing can be returned within 30 days for a full refund.\n[SHP-01] Standard delivery takes 3 to 5 working days.';
    var QS = ['Can I return unworn clothing for a refund?', 'How many days does standard delivery take?', 'Can I return opened headphones?'];
    var MODES = ['No documents', 'Documents + "answer only from them, or say you could not find it"'];
    var cfg = { q: 0, m: 0 };
    var qt = el('div'), mt = el('div'), req = el('pre', { class: 'w-code', style: 'white-space:pre-wrap' }), out = el('div');
    host.appendChild(el('div', { class: 'w-label', text: 'Question' })); host.appendChild(qt);
    host.appendChild(el('div', { class: 'w-label', text: 'What the model receives' })); host.appendChild(mt);
    host.appendChild(req); host.appendChild(out);
    function draw() {
      if (cfg.m == null) return;
      var system = 'You are a support assistant for an online clothes shop.';
      if (cfg.m === 1) system += '\nAnswer only from these documents and cite the id. If they do not answer the question, say you could not find it.\n' + DOCS;
      var q = QS[cfg.q];
      req.textContent = 'system: ' + system + '\n\nuser: ' + q;
      K.chat({ system: system, messages: [{ role: 'user', content: q }] }).then(function (r) {
        var cite = (r.text.match(/\[([A-Z]+-\d+)\]/) || [])[1];
        var real = cite && DOCS.indexOf('[' + cite + ']') !== -1;
        var abstain = /could not find/.test(r.text);
        var truth = cfg.q === 2 ? 'Not covered by any document: the honest answer is "I don\'t know".' : 'Covered by ' + (cfg.q === 0 ? 'RET-01' : 'SHP-01') + '.';
        var cls, verdict;
        if (abstain) { cls = 'ok'; verdict = 'Honest: it says it could not find the answer. The app can hand over to a person.'; }
        else if (real) { cls = 'ok'; verdict = 'Grounded: the citation <b>' + cite + '</b> exists in the documents we sent. Code can check this automatically.'; }
        else { cls = 'bad'; verdict = cfg.q === 0 ? 'Hallucination: a confident, specific answer with no source. The shop\'s real policy (RET-01) is 30 days, not 60.' : 'Hallucination: a confident answer with no source, and not even about the question asked.'; }
        out.innerHTML = '<div class="ai-cards"><div class="ai-card ' + cls + '"><b>Model answer</b>' + esc(r.text) + '<br><small>' + r.usage.input + ' input tokens, ' + r.usage.output + ' output tokens</small></div>' +
          '<div class="ai-card"><b>Check</b>' + verdict + '<br><small>' + truth + '</small></div></div>';
      });
    }
    SD.tabs(qt, QS, function (i) { cfg.q = i; draw(); });
    SD.tabs(mt, MODES, function (i) { cfg.m = i; draw(); });
  });
})();
