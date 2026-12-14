/*
 * AI Engineering course, chapter 6 widgets (Retrieval-Augmented Generation).
 * Uses window.AIKIT (the same toy kit learners use as AI in code).
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };
  var CHUNKC = ['#f6c89f', '#bfe3d6', '#f3c4d8', '#f9e09a', '#c9d8f5', '#d8cdf3', '#cfe8b4', '#f5cdb8'];
  function animator(host) {
    var run = 0;
    return { start: function () { return ++run; }, alive: function (id) { return id === run && host.isConnected; }, stop: function () { run++; } };
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function doc(id) { return window.AIKIT.docs.filter(function (d) { return d.id === id; })[0]; }

  /* -------------------------------------------------- 6.1 the RAG pipeline (story) */
  reg('rag-story', function (host) {
    var ALL = ['src', 'parse', 'chunk', 'embed', 'index', 'user', 'retr', 'rerank', 'llm', 'check'];
    DK.story(host, {
      layout: 'screen', height: 420,
      nodes: {
        src: { label: 'Sources', sub: 'help centre, PDFs', kind: 'db', x: -9, z: -3.4, color: C.slate, scale: 0.6 },
        parse: { label: 'Parse + clean', kind: 'hex', x: -5, z: -3.4, color: C.amber, scale: 0.55 },
        chunk: { label: 'Chunk', kind: 'queue', x: -1.4, z: -3.4, color: C.pink, scale: 0.6 },
        embed: { label: 'Embed', kind: 'hex', x: 2.2, z: -3.4, color: C.violet, scale: 0.55 },
        index: { label: 'Vector + keyword index', kind: 'db', x: 6.4, z: -1, color: C.teal, scale: 0.75 },
        user: { label: 'Customer', kind: 'crowd', x: -9, z: 3.2, scale: 0.45 },
        retr: { label: 'Retrieve', kind: 'lb', x: -4.4, z: 3.2, color: C.sky, scale: 0.65 },
        rerank: { label: 'Rerank + select', kind: 'hex', x: -0.4, z: 3.2, color: C.orange, scale: 0.6 },
        llm: { label: 'Model', kind: 'cloud', x: 3.4, z: 3.6, color: C.blue, scale: 0.7 },
        check: { label: 'Check citations', kind: 'box', x: 7.4, z: 3.6, color: C.green, scale: 0.55 }
      },
      links: [['src', 'parse'], ['parse', 'chunk'], ['chunk', 'embed'], ['embed', 'index'], ['user', 'retr'], ['retr', 'index'], ['retr', 'rerank'], ['rerank', 'llm'], ['llm', 'check'], ['check', 'user']],
      stats: [{ id: 'phase', label: 'Phase', icon: '🧭' }, { id: 'data', label: 'What is moving', icon: '📦' }, { id: 'risk', label: 'What can go wrong here', icon: '⚠️' }],
      steps: [
        { title: 'Indexing: documents in', tag: 'INDEX', show: ALL, state: { user: 'dim', retr: 'dim', rerank: 'dim', llm: 'dim', check: 'dim', parse: 'work' },
          badges: { src: '20 articles', parse: 'menus, footers removed' }, flows: [{ path: ['src', 'parse', 'chunk'], rate: 1.4 }],
          stats: { phase: 'ahead of time (offline)', data: 'raw pages → clean text', risk: ['bad parsing, boilerplate in every chunk', 'warn'] },
          html: '<p>Long before anyone asks, a job loads every source, extracts the real text and removes menus, footers and duplicates.</p>' },
        { title: 'Chunk, embed, store', tag: 'INDEX', show: ALL, state: { user: 'dim', retr: 'dim', rerank: 'dim', llm: 'dim', check: 'dim', chunk: 'work', embed: 'work', index: 'new' },
          badges: { chunk: 'heading-aware, ~400 tokens', embed: 'model v1', index: 'id, text, vector, metadata' }, flows: [{ path: ['chunk', 'embed', 'index'], rate: 1.6 }],
          stats: { phase: 'ahead of time (offline)', data: 'chunks → vectors + metadata', risk: 'chunks that lost their context' },
          html: '<p>Text is split into passages with their headings, embedded, and stored with a stable id, source, date and permissions.</p>' },
        { title: 'A question arrives: retrieve', tag: 'ANSWER', show: ALL, state: { src: 'dim', parse: 'dim', chunk: 'dim', embed: 'dim', retr: 'work', index: 'check' },
          badges: { user: '"Can I return a mattress?"', retr: 'hybrid, region filter', index: '30 candidates' }, flows: [{ path: ['user', 'retr', 'index'], rate: 1.2, reply: true }],
          stats: { phase: 'per question (online)', data: 'question → 30 candidates', risk: ['the right passage is not among them', 'warn'] },
          html: '<p>The question is embedded with the <b>same</b> model, searched by meaning and by keyword, filtered by the customer\'s region, and fused into a candidate list.</p>' },
        { title: 'Rerank and select', tag: 'ANSWER', show: ALL, state: { src: 'dim', parse: 'dim', chunk: 'dim', embed: 'dim', rerank: 'work' },
          badges: { rerank: '30 → best 4, within budget' }, flows: [{ path: ['retr', 'rerank'], rate: 1.4 }],
          stats: { phase: 'per question (online)', data: '30 candidates → 4 passages', risk: 'duplicates crowd out the answer' },
          html: '<p>A reranker reads each candidate with the question. Duplicates go, at most two per source stay, and the best four that fit the token budget move on.</p>' },
        { title: 'Generate a grounded answer', tag: 'ANSWER', show: ALL, state: { src: 'dim', parse: 'dim', chunk: 'dim', embed: 'dim', llm: 'work' },
          badges: { llm: 'only these documents, cite ids' }, flows: [{ path: ['rerank', 'llm'], rate: 1.2 }],
          stats: { phase: 'per question (online)', data: 'prompt with [RET-02] … → answer', risk: 'the model ignores or misreads a passage' },
          html: '<p>The model gets the grounding prompt: answer only from these passages, cite each fact, say when the answer is not there.</p>' },
        { title: 'Check, then show with sources', tag: 'ANSWER', show: ALL, state: { src: 'dim', parse: 'dim', chunk: 'dim', embed: 'dim', check: 'work', user: 'new' },
          badges: { check: 'ids exist, every sentence cited', user: 'answer + "Items that cannot be returned"' }, flows: [{ path: ['llm', 'check', 'user'], rate: 1.2 }],
          stats: { phase: 'per question (online)', data: 'answer + checked citations', risk: ['an invented citation reaching the user', 'warn'] },
          html: '<p>Code checks that cited ids were actually retrieved and that every factual sentence is cited, then shows the answer with links to its sources. The whole trace is logged.</p>' },
        { title: 'A policy changes', tag: 'UPDATE', show: ALL, state: { user: 'dim', retr: 'dim', rerank: 'dim', llm: 'dim', check: 'dim', src: 'change', index: 'change' },
          badges: { src: 'RET-05 edited', embed: 'only changed chunks', index: 'old chunks deleted' }, flows: [{ path: ['src', 'parse', 'chunk', 'embed', 'index'], rate: 0.8, kind: 'evt' }],
          stats: { phase: 'nightly sync', data: '1 changed article → 2 chunks', risk: ['stale chunks left behind', 'warn'] },
          html: '<p>No retraining: the sync job notices the content hash changed, re-embeds just those chunks and deletes the old ones. The next question uses the new policy.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 6.2 chunker (2D) */
  reg('chunker', function (host) {
    var TEXT = '# Returns policy\n\nWe want you to love your furniture. If something is not right, you can send it back.\n\n## Time limits\n\nUnused items in their original packaging can be returned within 30 days of delivery for a full refund. Customers in Ireland have 45 days. The time starts on the day the item is delivered, not the day you ordered it.\n\n## Items that cannot be returned\n\nMade-to-order sofas cannot be returned unless they are faulty. Mattresses with the seal removed cannot be returned, for hygiene reasons. Gift cards cannot be returned.\n\n## How to send an item back\n\nBook a collection from your account page. The courier collects large furniture. Small items go back by post with a free label, which you can print at home.';
    var MODES = ['Fixed size', 'Fixed + overlap', 'Recursive (paragraphs)', 'By heading'];
    var cfg = { mode: 0, size: 30 };
    var tabs = el('div'), ctl = el('div'), ta = el('textarea', { class: 'ai-textarea', rows: 6, 'aria-label': 'Document to chunk' });
    var out = el('div', { class: 'ai-chunks' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    ta.value = TEXT;
    host.appendChild(tabs); host.appendChild(ctl);
    host.appendChild(el('details', null, [el('summary', { text: 'Edit the document' }), ta]));
    host.appendChild(out); host.appendChild(stats); host.appendChild(note);
    SD.slider(ctl, { label: 'Chunk size (words)', min: 10, max: 90, step: 5, value: cfg.size }, function (v) { cfg.size = v; draw(); });
    function words(t) { return t.split(/\s+/).filter(Boolean); }
    function fixed(ws, size, overlap) {
      var out2 = [];
      for (var s = 0; s < ws.length; s += size - overlap) { out2.push({ text: ws.slice(s, s + size).join(' '), ov: s ? overlap : 0 }); if (s + size >= ws.length) break; }
      return out2;
    }
    function sections(t) {
      var secs = [], cur = { head: '', paras: [] };
      t.split(/\n\s*\n/).forEach(function (b) {
        b = b.trim(); if (!b) return;
        if (/^#{1,3} /.test(b)) { if (cur.paras.length || cur.head) secs.push(cur); cur = { head: b.replace(/^#+ /, ''), paras: [] }; }
        else cur.paras.push(b);
      });
      secs.push(cur);
      return secs;
    }
    function chunks() {
      var t = ta.value;
      if (cfg.mode < 2) return fixed(words(t.replace(/^#+ /gm, '')), cfg.size, cfg.mode === 1 ? Math.round(cfg.size * 0.2) : 0);
      var out2 = [], title = '';
      sections(t).forEach(function (s, si) {
        if (si === 0 && s.head && !s.paras.length) { title = s.head; return; }
        if (si === 0 && s.head) title = s.head;
        if (cfg.mode === 2) {
          s.paras.forEach(function (p) {
            var ws = words(p);
            if (ws.length <= cfg.size) out2.push({ text: p, ov: 0 });
            else p.split(/(?<=[.!?])\s+/).reduce(function (acc, sen) {
              var last = acc[acc.length - 1];
              if (last && words(last.text).length + words(sen).length <= cfg.size) last.text += ' ' + sen; else acc.push({ text: sen, ov: 0 });
              return acc;
            }, out2);
          });
        } else {
          var body = s.paras.join(' ');
          if (!body) return;
          var prefix = (title && s.head !== title ? title + ' › ' : '') + (s.head || title) + ': ';
          var ws2 = words(body);
          for (var i = 0; i < ws2.length; i += cfg.size) out2.push({ text: ws2.slice(i, i + cfg.size).join(' '), head: prefix, ov: 0 });
        }
      });
      return out2;
    }
    function draw() {
      var cs = chunks(), cut = 0;
      out.innerHTML = cs.map(function (c, i) {
        var ws = words(c.text), ends = /[.!?]$/.test(c.text.trim());
        if (!ends) cut++;
        var ovHtml = c.ov ? '<mark>' + esc(ws.slice(0, c.ov).join(' ')) + '</mark> ' + esc(ws.slice(c.ov).join(' ')) : esc(c.text);
        return '<div class="ck" style="background:' + CHUNKC[i % CHUNKC.length] + '"><small>#' + i + ' · ' + ws.length + ' words' + (ends ? '' : ' · <b>cut mid-sentence</b>') + '</small>' + (c.head ? '<i class="hd">' + esc(c.head) + '</i>' : '') + ovHtml + '</div>';
      }).join('');
      var avg = cs.length ? Math.round(cs.reduce(function (s, c) { return s + words(c.text).length; }, 0) / cs.length) : 0;
      SD.stats(stats, [['Chunks', String(cs.length)], ['Average words', String(avg)], ['Cut mid-sentence', String(cut), cut ? 'bad' : 'ok'], ['Carry their heading', cfg.mode === 3 ? 'yes' : 'no', cfg.mode === 3 ? 'ok' : 'warn']]);
      note.innerHTML = [
        'Fixed-size chunks ignore the text: sentences and sections are cut wherever the count runs out. Find a chunk that starts with half a sentence, then try the other strategies.',
        'Overlap (the <mark>highlighted</mark> words) repeats the end of each chunk at the start of the next, so an idea cut at a boundary is whole in one of them. It costs about 20% more chunks.',
        'Recursive splitting keeps paragraphs whole and only splits long ones at sentence ends. No chunk starts mid-sentence, but "Customers in Ireland have 45 days" still does not say <i>for what</i>.',
        'Splitting by heading keeps each section together, and the heading path is added to every chunk, so even a small piece knows it is about returns time limits.'
      ][cfg.mode];
    }
    SD.tabs(tabs, MODES, function (i) { cfg.mode = i; draw(); });
    ta.addEventListener('input', draw);
  });

  /* -------------------------------------------------- 6.3 rerank funnel (2D, animated) */
  reg('rerank-funnel', function (host) {
    var K = window.AIKIT;
    var Q = [['Is the sofa frame guaranteed?', 'WAR-01'], ['The box was crushed and the lamp is broken', 'WAR-02'], ['Can I send back a mattress I opened?', 'RET-02']];
    var cfg = { qi: 0, keep: 3, ranked: false };
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0;align-items:center' }), list = el('div', { class: 'ai-funnel' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(ctl); host.appendChild(list); host.appendChild(stats); host.appendChild(note);
    var go = el('button', { type: 'button', class: 'btn small primary', text: '▶ Rerank', onclick: function () { rerank(); } });
    var back = el('button', { type: 'button', class: 'btn small', text: 'Reset', onclick: function () { load(); } });
    ctl.appendChild(go); ctl.appendChild(back);
    var rows = [], cands = [];
    // A toy cross-encoder: reads the question and the document together.
    function crossScore(q, d) {
      var qt = K.terms(q), dt = K.terms(d.title + ' ' + d.text), hit = 0;
      qt.forEach(function (w) { if (dt.some(function (x) { return x === w || (x.length > 4 && w.length > 4 && x.slice(0, 5) === w.slice(0, 5)); })) hit++; });
      return 0.55 * K.cosine(K.embedText(q), K.embedText(d.title + ' ' + d.text)) + 0.45 * (qt.length ? hit / qt.length : 0);
    }
    function load() {
      cfg.ranked = false; go.disabled = false;
      var q = Q[cfg.qi][0];
      cands = K.vectorSearch(K.docs, q, 10).map(function (r, i) { return { id: r.id, first: r.score, pos: i, cross: crossScore(q, doc(r.id)) }; });
      list.innerHTML = ''; rows = [];
      cands.forEach(function (c) {
        var r = el('div', { class: 'fr' + (c.id === Q[cfg.qi][1] ? ' want' : '') });
        r.innerHTML = '<span class="rk">' + (c.pos + 1) + '</span><code>' + c.id + '</code><span class="tt">' + esc(doc(c.id).title) + '</span><span class="sc">' + c.first.toFixed(3) + '</span>';
        list.appendChild(r); rows.push(r); c.row = r;
      });
      var w = rankOf(cands);
      SD.stats(stats, [['Stage', 'first-stage order'], ['Right passage', Q[cfg.qi][1] + ' at #' + w, w <= cfg.keep ? 'ok' : 'bad'], ['Reaches the prompt (top ' + cfg.keep + ')', w <= cfg.keep ? 'yes' : 'no', w <= cfg.keep ? 'ok' : 'bad']]);
      note.innerHTML = 'Ten candidates from vector search, in first-stage order. Only the top ' + cfg.keep + ' go into the prompt. The right passage is outlined. Press <b>Rerank</b>.';
    }
    function rankOf(arr) { for (var i = 0; i < arr.length; i++) if (arr[i].id === Q[cfg.qi][1]) return i + 1; return 0; }
    async function rerank() {
      if (cfg.ranked) return; cfg.ranked = true; go.disabled = true;
      var before = rows.map(function (r) { return r.getBoundingClientRect().top; });
      // score one by one
      for (var i = 0; i < cands.length; i++) {
        cands[i].row.classList.add('scoring');
        cands[i].row.querySelector('.sc').textContent = cands[i].cross.toFixed(3);
        await wait(110);
        if (!host.isConnected) return;
        cands[i].row.classList.remove('scoring');
      }
      var sorted = cands.slice().sort(function (a, b) { return b.cross - a.cross || a.pos - b.pos; });
      var first = {}; cands.forEach(function (c, j) { first[c.id] = before[j]; });
      sorted.forEach(function (c) { list.appendChild(c.row); });
      sorted.forEach(function (c, j) {
        var dy = first[c.id] - c.row.getBoundingClientRect().top;
        c.row.style.transition = 'none'; c.row.style.transform = 'translateY(' + dy + 'px)';
        c.row.querySelector('.rk').textContent = j + 1;
        c.row.classList.toggle('cut', j >= cfg.keep); c.row.classList.toggle('keep', j < cfg.keep);
      });
      list.getBoundingClientRect();
      sorted.forEach(function (c) { c.row.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)'; c.row.style.transform = ''; });
      var w = rankOf(sorted), was = rankOf(cands);
      SD.stats(stats, [['Stage', 'after reranking'], ['Right passage', Q[cfg.qi][1] + ': #' + was + ' → #' + w, w <= cfg.keep ? 'ok' : 'bad'], ['Reaches the prompt (top ' + cfg.keep + ')', w <= cfg.keep ? 'yes' : 'no', w <= cfg.keep ? 'ok' : 'bad']]);
      note.innerHTML = (w < was ? '<b>The right passage moved up from #' + was + ' to #' + w + '.</b> ' : w === was ? 'The right passage stayed at #' + w + '. ' : '') +
        'The reranker read each question and passage <i>together</i>, so it noticed which one actually answers the question, not just which one is about the same topic. Faded rows do not reach the prompt.';
    }
    SD.tabs(tabs, Q.map(function (x) { return x[0]; }), function (i) { cfg.qi = i; load(); });
  });

  /* -------------------------------------------------- 6.4 citation checker (2D) */
  reg('citation-checker', function (host) {
    var SOURCES = ['RET-01', 'RET-04', 'RET-05'];
    var DRAFTS = [
      ['A clean answer', 'Unused items can be returned within 30 days of delivery [RET-01]. In Ireland you have 45 days [RET-05]. Refunds reach your card within 5 working days [RET-04].'],
      ['An invented fact', 'Unused items can be returned within 30 days of delivery [RET-01]. Return shipping is always free. Refunds reach your card within 5 working days [RET-04].'],
      ['A fake citation', 'Unused items can be returned within 30 days of delivery [RET-01]. Opened items get a partial refund [RET-07].'],
      ['A wrong number', 'Unused items can be returned within 14 days of delivery [RET-01]. Refunds reach your card within 5 working days [RET-04].']
    ];
    var tabs = el('div'), src = el('div', { class: 'ai-card' }), out = el('div', { class: 'ai-sents' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs);
    src.innerHTML = '<b>Passages sent to the model</b>' + SOURCES.map(function (id) { return '<div class="src"><code>' + id + '</code> ' + esc(doc(id).text) + '</div>'; }).join('');
    host.appendChild(src);
    host.appendChild(el('div', { class: 'w-label', text: 'The draft answer, checked sentence by sentence' }));
    host.appendChild(out); host.appendChild(stats); host.appendChild(note);
    function check(s) {
      var ids = (s.match(/\[([A-Z]+-\d+)\]/g) || []).map(function (x) { return x.slice(1, -1); });
      if (!ids.length) return { cls: 'bad', why: 'No citation: nothing supports this sentence.' };
      var unknown = ids.filter(function (id) { return SOURCES.indexOf(id) === -1; });
      if (unknown.length) return { cls: 'bad', why: unknown.join(', ') + ' was never retrieved: a made-up citation.' };
      var nums = s.replace(/\[[^\]]+\]/g, '').match(/\d+/g) || [];
      var text = ids.map(function (id) { return doc(id).text; }).join(' ');
      var missing = nums.filter(function (n) { return !new RegExp('\\b' + n + '\\b').test(text); });
      if (missing.length) return { cls: 'warn', why: 'The number ' + missing.join(', ') + ' is not in ' + ids.join(', ') + '.' };
      return { cls: 'ok', why: 'Cited, and its numbers appear in ' + ids.join(', ') + '.' };
    }
    SD.tabs(tabs, DRAFTS.map(function (d) { return d[0]; }), function (i) {
      var sents = DRAFTS[i][1].split(/(?<=[.!?])\s+/), res = sents.map(check);
      out.innerHTML = sents.map(function (s, j) { return '<div class="sent ' + res[j].cls + '"><span>' + esc(s).replace(/\[([A-Z]+-\d+)\]/g, '<code>[$1]</code>') + '</span><small>' + (res[j].cls === 'ok' ? '✓ ' : res[j].cls === 'warn' ? '⚠ ' : '✕ ') + esc(res[j].why) + '</small></div>'; }).join('');
      var bad = res.filter(function (r) { return r.cls !== 'ok'; }).length;
      SD.stats(stats, [['Sentences', String(sents.length)], ['Passed', String(sents.length - bad), bad ? 'warn' : 'ok'], ['Verdict', bad ? 'do not show as is' : 'safe to show', bad ? 'bad' : 'ok']]);
      note.innerHTML = bad ? 'Choose a policy for failures: <b>drop</b> the unsupported sentence, <b>retry</b> once telling the model what failed, or show the answer with a <b>warning</b>. Never show an unchecked citation as if it were verified.'
        : 'Every sentence is cited, every id was retrieved, and every number appears in its source. These cheap checks catch most problems; a model-based support check catches subtler ones.';
    });
  });

  /* -------------------------------------------------- 6.5 rewrite lab (2D) */
  reg('rewrite-lab', function (host) {
    var K = window.AIKIT;
    var CASES = [
      ['Ireland follow-up', 'How long do I have to return a chair?', '30 days for unused items [RET-01].', 'What about in Ireland?', 'returns'],
      ['"Can I do it by post?"', 'How do I send an item back?', 'Book a collection from your account page [RET-03].', 'Can I do it by post?', 'returns'],
      ['Sofa follow-up', 'How much is express delivery?', 'Express delivery costs 12 pounds [SHP-04].', 'What about for a sofa?', 'delivery']
    ];
    var cfg = { i: 0, rewrite: false };
    var tabs = el('div'), chat = el('div', { class: 'ai-chat' }), opts = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), qbox = el('div', { class: 'ai-card' }), res = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(chat); host.appendChild(opts); host.appendChild(qbox); host.appendChild(res); host.appendChild(stats); host.appendChild(note);
    var rb = el('button', { type: 'button', class: 'ww-choice', text: 'Rewrite the follow-up before searching', onclick: function () { cfg.rewrite = !cfg.rewrite; rb.classList.toggle('on', cfg.rewrite); draw(); } });
    opts.appendChild(rb);
    function condense(last, msg) {
      var m = msg.match(/^(?:and\s+)?(?:what|how)\s+about\s+(.+?)\??$/i);
      if (m) return last.replace(/\?$/, '') + ' ' + m[1] + '?';
      if (/\b(it|that|this|they)\b/i.test(msg)) return msg + ' (context: ' + last + ')';
      return msg;
    }
    function draw() {
      var c = CASES[cfg.i];
      chat.innerHTML = '<div class="u">' + esc(c[1]) + '</div><div class="a">' + esc(c[2]) + '</div><div class="u new">' + esc(c[3]) + '</div>';
      var q = cfg.rewrite ? condense(c[1], c[3]) : c[3];
      qbox.innerHTML = '<b>Text sent to search</b><code class="q">' + esc(q) + '</code>' + (cfg.rewrite ? '<small>The model still sees the customer\'s real words; only search uses the rewrite.</small>' : '');
      var hits = K.vectorSearch(K.docs, q, 4);
      var on = hits.filter(function (h) { return doc(h.id).category === c[4]; }).length;
      res.innerHTML = '<div class="ai-bars" style="margin-top:6px">' + hits.map(function (h) {
        var d = doc(h.id), good = d.category === c[4];
        return '<div class="ai-bar' + (good ? ' pick' : ' cut') + '" style="grid-template-columns:80px 1fr 60px"><code>' + h.id + '</code><div class="track"><div class="fill" style="width:' + Math.max(0, h.score) * 100 + '%"></div><span class="lbl">' + esc(d.title) + '</span></div><b>' + h.score.toFixed(2) + '</b></div>';
      }).join('') + '</div>';
      SD.stats(stats, [['On-topic results', on + ' of 4', on >= 3 ? 'ok' : on >= 2 ? 'warn' : 'bad'], ['Best score', hits[0].score.toFixed(2), hits[0].score > 0.6 ? 'ok' : 'bad']]);
      note.innerHTML = cfg.rewrite ? 'With the rewrite, the search text carries the topic from earlier in the chat, so the results are about <b>' + c[4] + '</b> again. A small, fast model does this rewriting in real systems.'
        : 'Searching the raw follow-up: <i>"' + esc(c[3]) + '"</i> does not say what it is about, so search matches whatever its few words suggest and the results drift off topic. Switch on the rewrite.';
    }
    SD.tabs(tabs, CASES.map(function (c) { return c[0]; }), function (i) { cfg.i = i; draw(); });
  });

  /* -------------------------------------------------- 6.5 multi-hop (story) */
  reg('multihop-story', function (host) {
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        q: { label: 'Question', kind: 'crowd', x: -8.5, z: 0, scale: 0.45 },
        plan: { label: 'Decompose', kind: 'hex', x: -4.4, z: 0, color: C.violet, scale: 0.6 },
        s1: { label: 'Search 1', kind: 'lb', x: -0.4, z: -2.8, color: C.sky, scale: 0.55 },
        s2: { label: 'Search 2', kind: 'lb', x: -0.4, z: 2.8, color: C.sky, scale: 0.55 },
        index: { label: 'Index', kind: 'db', x: 3.4, z: 0, color: C.teal, scale: 0.7 },
        llm: { label: 'Model', kind: 'cloud', x: 7.6, z: 0, color: C.blue, scale: 0.65 }
      },
      links: [['q', 'plan'], ['plan', 's1'], ['plan', 's2'], ['s1', 'index'], ['s2', 'index'], ['index', 'llm'], ['q', 'index']],
      stats: [{ id: 'found', label: 'Passages found', icon: '📄' }, { id: 'answer', label: 'Answer', icon: '💬' }, { id: 'cost', label: 'Extra cost', icon: '⏱️' }],
      steps: [
        { title: 'One search for a two-part question', tag: 'SINGLE', show: ['q', 'index', 'llm'], state: { index: 'check' },
          badges: { q: '"Torn cover, 3 weeks ago: free fix?"', index: 'finds WAR-02 only' }, flows: [{ path: ['q', 'index', 'llm'], rate: 1.2 }],
          stats: { found: ['WAR-02 (damaged on arrival: report within 48 hours)', 'warn'], answer: ['"Sorry, too late to report it." (wrong)', 'bad'], cost: 'none' },
          html: '<p>The question needs two facts: the damaged-on-arrival rule <b>and</b> the fabric guarantee. One search finds only the closest match, so the answer is confidently incomplete.</p>' },
        { title: 'Split it into sub-questions', tag: 'DECOMPOSE', show: ['q', 'plan', 's1', 's2', 'index', 'llm'], state: { plan: 'work', s1: 'dim', s2: 'dim', index: 'dim', llm: 'dim' },
          badges: { plan: '1. damage rules?  2. fabric guarantee?' }, flows: [{ path: ['q', 'plan'], rate: 1.2 }],
          stats: { found: '–', answer: '–', cost: 'one small model call' },
          html: '<p>A small model writes the sub-questions: "What if an item arrives damaged?" and "What does the fabric guarantee cover?"</p>' },
        { title: 'Search for each, in parallel', tag: 'RETRIEVE', show: ['q', 'plan', 's1', 's2', 'index', 'llm'], state: { s1: 'work', s2: 'work', index: 'check', llm: 'dim' },
          badges: { s1: '→ WAR-02', s2: '→ WAR-01' }, flows: [{ path: ['plan', 's1', 'index'], rate: 1.2, reply: true }, { path: ['plan', 's2', 'index'], rate: 1.2, reply: true }],
          stats: { found: ['WAR-02 and WAR-01', 'ok'], answer: '–', cost: 'one more search (in parallel, so little extra time)' },
          html: '<p>The two independent searches run at the same time. Each finds its own passage. When the second question depends on the first answer, they run one after the other.</p>' },
        { title: 'Answer from both, citing each', tag: 'ANSWER', show: ['q', 'plan', 's1', 's2', 'index', 'llm'], state: { llm: 'work' },
          badges: { llm: 'combines WAR-01 + WAR-02' }, flows: [{ path: ['index', 'llm', 'q'], rate: 1.2 }],
          stats: { found: ['WAR-02 and WAR-01', 'ok'], answer: ['"Too late for damage on arrival [WAR-02], but fabrics have a 2-year guarantee [WAR-01]."', 'ok'], cost: 'about 0.5 s and one small call' },
          html: '<p>With both passages, the model gives the full answer and cites each part. Use decomposition only for question types that need it; for simple questions it just adds delay.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 6.6 RAG failure map (3D) */
  reg('rag-failure-3d', function (host) {
    var STAGES = [['Content', 0x9c6b3c], ['Ingestion', 0xd9a52b], ['Retrieval', 0x3a9bd9], ['Ranking', 0xe07a3f], ['Generation', 0x8b6bbf], ['Citation', 0x2a9d8f]];
    var CASES = [
      ['Healthy', -1, 'Every stage passes. The Ireland policy is in the corpus, chunked with its heading, retrieved, ranked first, used, and cited correctly.', 'Answer: "You have 45 days [RET-05]."', ''],
      ['Missing content', 0, 'Nobody wrote an article about returns in Ireland. Nothing downstream can find text that does not exist.', 'Trace: no chunk anywhere mentions Ireland.', 'Fix: write the content; make sure the prompt lets the model say it could not find it.'],
      ['Bad chunk', 1, 'The article exists, but the PDF parser split it mid-sentence: one chunk says "Customers in Ireland have", the next "45 days to send back…". Neither makes sense alone.', 'Trace: read the chunks; the answer is split across two.', 'Fix: better parsing, heading-aware chunking, overlap, context headers.'],
      ['Not retrieved', 2, 'The chunk is fine, but "Irish returns" matched general return articles by meaning; the region word carried little weight.', 'Trace: RET-05 is not among the 30 candidates.', 'Fix: hybrid search (BM25 catches "Ireland"), a region filter, query rewriting.'],
      ['Ranked too low', 3, 'RET-05 was candidate 12. Only the top 4 reached the prompt, and three of those were copies of the general policy.', 'Trace: in candidates, not in the context.', 'Fix: a reranker, deduplication, more candidates kept.'],
      ['Ignored by model', 4, 'RET-05 was in the prompt, but buried in the middle of 20 passages. The model answered "30 days" from the general policy.', 'Trace: in the context, not cited; the answer contradicts it.', 'Fix: fewer, better passages; best first; a clearer prompt about specific rules winning.'],
      ['Bad citation', 5, 'The answer said "45 days" (correct) but cited [RET-01], which says 30 days.', 'Trace: the cited passage does not contain the claim.', 'Fix: check citations in code: ids exist, numbers match, every sentence cited.']
    ];
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' });
    host.appendChild(tabs); host.appendChild(ctl);
    var S = scene3d(host, { distance: 19.5, lookY: 0.6, height: 400, rotY: -0.16, rotX: 0.42, sway: false, hint: 'Drag to turn · one question passes through six stages; a broken stage turns red and stops it' });
    var stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(stats); host.appendChild(note);
    if (!S) return;
    var floor = S.box(22, 0.08, 7, 0xe9d3ad, 0.45); floor.position.set(0, -0.6, 0);
    var X = function (i) { return -8.75 + i * 3.5; }, gates = [], labs = [], cur = 0, anim = animator(host);
    STAGES.forEach(function (s, i) {
      var g = S.box(1.9, 1.9, 1.9, s[1]); g.position.set(X(i), 0.4, 0); gates.push(g);
      labs.push(S.label(s[0], [X(i), 1.95, 0], 'ai-pt'));
      if (i) { var ln = S.line([[X(i - 1) + 0.95, 0.4, 0], [X(i) - 0.95, 0.4, 0]], 0xb59a74); ln.material.transparent = true; ln.material.opacity = 0.6; }
    });
    var start = S.box(0.8, 0.8, 0.8, 0xd8c9ab); start.position.set(-11.6, 0.1, 0);
    S.label('question', [-11.6, 1, 0], 'ai-pt q');
    var ball = S.sphere(0.34, 0x2a9d8f), done = S.label('', [9.8, 2.6, 0], 'ai-pt grp');
    function setDone(t) { done.set(t); done.node.style.visibility = t ? '' : 'hidden'; }
    setDone('');
    var pulse = -1;
    S.onFrame(function (now) { if (pulse >= 0) { var k = 1 + Math.sin(now / 160) * 0.06; gates[pulse].scale.set(k, k, k); } });
    function paint(fail, reached) {
      gates.forEach(function (g, i) {
        g.material.color.setHex(i === fail ? 0xd9534f : i <= reached ? STAGES[i][1] : 0xe7ddca);
        g.scale.set(1, 1, 1);
        labs[i].node.classList.toggle('hit', i === fail);
      });
    }
    async function run() {
      var id = anim.start(), c = CASES[cur], fail = c[1];
      pulse = -1; paint(-2, -1); setDone(''); ball.material.color.setHex(0x2a9d8f);
      ball.position.set(-11.6, 0.4, 0);
      SD.stats(stats, [['Case', c[0]], ['Stage', '…']]);
      for (var i = 0; i < STAGES.length; i++) {
        await S.moveTo(ball, X(i) - 1.3, 0.4, 0, 380);
        if (!anim.alive(id)) return;
        if (i === fail) {
          await S.moveTo(ball, X(i) - 1.05, 0.4, 0, 150);
          ball.material.color.setHex(0xd9534f); paint(i, i - 1); pulse = i;
          await S.moveTo(ball, X(i) - 1.6, -0.3, 0.9, 420);
          if (!anim.alive(id)) return;
          SD.stats(stats, [['Case', c[0]], ['First failing stage', STAGES[i][0], 'bad'], ['Stages passed', i + ' of 6', 'warn']]);
          note.innerHTML = '<b>' + esc(c[0]) + '.</b> ' + c[2] + '<br><small>' + c[3] + '</small><br><b>' + c[4] + '</b>';
          return;
        }
        await S.moveTo(ball, X(i), 1.6, 0, 260);
        await S.moveTo(ball, X(i) + 1.3, 0.4, 0, 260);
        if (!anim.alive(id)) return;
        paint(-2, i);
      }
      await S.moveTo(ball, 10.4, 0.4, 0, 400);
      setDone('✓ grounded answer');
      SD.stats(stats, [['Case', c[0]], ['Stages passed', '6 of 6', 'ok']]);
      note.innerHTML = '<b>Healthy.</b> ' + c[2] + '<br><small>' + c[3] + '</small>';
    }
    ctl.appendChild(el('button', { type: 'button', class: 'btn small primary', text: '▶ Send the question', onclick: run }));
    SD.tabs(tabs, CASES.map(function (c) { return c[0]; }), function (i) {
      cur = i; anim.stop(); pulse = -1; paint(-2, -1); setDone('');
      ball.material.color.setHex(0x2a9d8f); ball.position.set(-11.6, 0.4, 0);
      SD.stats(stats, [['Case', CASES[i][0]], ['Question', '"How long do Irish customers have to return a chair?"']]);
      note.innerHTML = 'Press <b>Send the question</b> to watch it travel through the stages.';
    });
  });
})();
