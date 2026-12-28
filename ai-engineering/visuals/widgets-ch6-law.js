/*
 * AI Engineering course, chapter 6: the legal project (lesson 6.1's comparison, lessons 6.7 and 6.8).
 * Uses window.AIKIT with the invented laws from lessons/00-law-kit.js.
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };
  var DATES = [['2023', '2023-06-01'], ['2025', '2025-03-01'], ['Today (December 2026)', '2026-12-28']];
  var BAR = 0.45;
  function inForce(date) { return window.AIKIT.laws.filter(function (a) { return a.from <= date && (a.to === null || date <= a.to); }); }
  function pick(list, id) { return list.filter(function (a) { return a.id === id; })[0]; }
  function nice(d) { var m = d.split('-'); return +m[2] + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m[1] - 1] + ' ' + m[0]; }

  /* -------------------------------------------------- 6.1 memory, web or library (2D) */
  reg('ask-three-ways', function (host) {
    var WAYS = [
      { name: 'The model\'s memory', src: [['?', 'No source', 'Patterns learned from millions of pages, from many countries and years', '']],
        ans: 'Landlords can usually ask for up to three months\' rent as a deposit.', cls: 'bad', where: 'cannot tell', check: 'no', right: 'wrong',
        note: 'It sounds sure of itself. Nothing shows which country or year the rule comes from, and here it is wrong. <b>You have no way to find out without looking it up yourself.</b>' },
      { name: 'A web search', src: [['1', 'A letting agent\'s blog, 2022', '"Most landlords in Elmara take two months\' rent."', 'warn'], ['2', 'A tenants\' forum', '"Mine asked for one month, is that normal?"', 'warn'], ['3', 'A guide for another country', '"The limit is five weeks\' rent."', 'bad']],
        ans: 'The limit is two months\' rent, according to a letting agent\'s blog.', cls: 'warn', where: 'three web pages', check: 'partly', right: 'out of date',
        note: 'There are sources now, and that is progress. But the page that ranked first was written before the law changed, and the others are a forum post and a different country. <b>Search engines rank pages by popularity and relevance, not by legal force.</b>' },
      { name: 'Your own law library (RAG)', src: null,
        ans: '', cls: 'ok', where: 'one article you filed', check: 'yes', right: 'right',
        note: 'The search looked only in the three Acts the office chose, and only at wording in force today. The model read one article and explained it. <b>Anyone can open Article 7 and check.</b>' }
    ];
    var tabs = el('div'), q = el('div', { class: 'ai-chat' }), src = el('div', { class: 'ai-cards' }), ans = el('div', { class: 'ai-sents' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    [tabs, q, el('div', { class: 'w-label', text: 'What the assistant looked at' }), src, el('div', { class: 'w-label', text: 'What it answered' }), ans, stats, note].forEach(function (n) { host.appendChild(n); });
    q.innerHTML = '<div class="u">How much deposit can my landlord ask for?</div>';
    SD.tabs(tabs, WAYS.map(function (w) { return w.name; }), function (i) {
      var w = WAYS[i], list = w.src, text = w.ans;
      if (!list) {
        var lib = inForce('2026-12-28'), a = pick(lib, window.AIKIT.lawSearch(lib, 'How much deposit can my landlord ask for?', 1)[0].id);
        list = [[a.id, a.law + ', ' + a.title, '"' + a.text + '"', 'ok']];
        text = 'At most one month\'s rent [' + a.id + ']. This limit applies from ' + nice(a.from) + '.';
      }
      src.innerHTML = list.map(function (s) { return '<div class="ai-card ' + s[3] + '"><b>' + esc(s[1]) + '</b><small>' + esc(s[2]) + '</small></div>'; }).join('');
      ans.innerHTML = '<div class="sent ' + w.cls + '"><span>' + esc(text) + '</span></div>';
      SD.stats(stats, [['Source', w.where, w.cls], ['Can you check it?', w.check, w.cls], ['The answer is', w.right, w.cls]]);
      note.innerHTML = w.note + '<br><small>Elmara is an invented country, and the first two results were written by hand as typical examples. The third runs a live search on the course\'s small law library.</small>';
    });
  });

  /* -------------------------------------------------- 6.7 split a law (2D) */
  reg('law-splitter', function (host) {
    var K = window.AIKIT, TINT = ['#f6c89f', '#bfe3d6', '#f3c4d8', '#f9e09a', '#c9d8f5', '#d8cdf3', '#cfe8b4'];
    var mode = 1, sel = 1;
    var raw = K.lawFiles['tenancies.md'], arts = K.laws.filter(function (a) { return a.code === 'TEN'; });
    var tabs = el('div'), split = el('div', { class: 'law-split' }), out = el('div', { class: 'ai-chunks' }), rec = el('div', { class: 'law-rec' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); split.appendChild(out); split.appendChild(rec); host.appendChild(split); host.appendChild(stats); host.appendChild(note);
    var words = raw.split(/\s+/).filter(Boolean), fixed = [];
    for (var i = 0; i < words.length; i += 45) fixed.push(words.slice(i, i + 45).join(' '));
    function headings(t) { return (t.match(/Article \d+\. [A-Z]/g) || []).map(function (h) { return h.match(/\d+/)[0]; }); }
    function row(k, v) { return '<tr><th>' + k + '</th><td>' + v + '</td></tr>'; }
    function draw() {
      out.innerHTML = '';
      (mode ? arts : fixed).forEach(function (c, i) {
        var b = el('button', { type: 'button', class: 'ck' + (i === sel ? ' on' : ''), style: 'background:' + TINT[i % TINT.length], onclick: function () { sel = i; draw(); } });
        b.setAttribute('aria-pressed', i === sel ? 'true' : 'false');
        b.innerHTML = mode ? '<small>' + c.id + (c.to ? ' · <b>ended ' + nice(c.to) + '</b>' : '') + '</small><i class="hd">' + esc(c.title) + '</i>' + esc(c.text)
          : '<small>piece ' + (i + 1) + '</small>' + esc(c);
        out.appendChild(b);
      });
      if (mode) {
        var a = arts[sel];
        rec.innerHTML = '<b>The record for this piece</b><table>' + row('id', '<code>' + a.id + '</code>') + row('law', esc(a.law)) + row('part', esc(a.part)) + row('from', a.from) + row('to', a.to || 'none, still in force') + row('note', esc(a.note) || 'none') + row('refs', a.refs.length ? '<code>' + a.refs.join('</code> <code>') + '</code>' : 'none') + '</table>';
        SD.stats(stats, [['Pieces', arts.length], ['Pieces with a known article', arts.length, 'ok'], ['Dates kept', 'yes', 'ok']]);
        note.innerHTML = 'Each piece is one complete rule with its number and dates. Click both versions of <b>TEN-7</b> and compare them. Then click <b>TEN-8</b>: its record points to TEN-9.';
      } else {
        var h = headings(fixed[sel]), start = /^Article \d+\. /.test(fixed[sel]), mixed = fixed.filter(function (t) { return headings(t).length > 1; }).length, lost = fixed.filter(function (t) { return !/^(Article \d+\. |# )/.test(t); }).length;
        rec.innerHTML = '<b>The record for this piece</b><table>' + row('id', '<code>tenancies.md#' + (sel + 1) + '</code>') + row('starts', start ? 'at an article' : 'in the middle of something') + row('articles inside', h.length ? h.join(', ') : 'none named') + row('from, to', 'cannot say') + '</table>';
        SD.stats(stats, [['Pieces', fixed.length], ['Start mid-article', lost, lost ? 'bad' : 'ok'], ['Hold two or more articles', mixed, mixed ? 'bad' : 'ok']]);
        note.innerHTML = 'Every 45 words, cut. Many pieces begin in the middle of a rule, so nobody can say which article they belong to, and no single date fits a piece that holds parts of two articles.';
      }
    }
    SD.tabs(tabs, ['Every 45 words', 'One piece per article'], function (i) { mode = i; sel = 1; draw(); out.scrollTop = 0; }, 1);
  });

  /* -------------------------------------------------- 6.7 the law library (3D) */
  reg('law-library-3d', function (host) {
    var K = window.AIKIT;
    var QS = ['How much deposit can my landlord ask for?', 'Can I pay for urgent repairs and take the cost from the rent?', 'How many days of holiday do I get each year?', 'Can I get a divorce?'];
    var CASES = [['TEN', 'Residential Tenancies Act', 0x4f8f86], ['EMP', 'Employment Act', 0xc9702f], ['CON', 'Consumer Protection Act', 0x8a5a9e]];
    var state = { date: 2, q: 0 }, runId = 0;
    var dateTabs = el('div'), qTabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' });
    host.appendChild(el('div', { class: 'w-label', text: 'The law as it stood in' })); host.appendChild(dateTabs);
    host.appendChild(el('div', { class: 'w-label', text: 'Question' })); host.appendChild(qTabs); host.appendChild(ctl);
    var small = window.innerWidth < 640;
    var S = scene3d(host, { distance: 19, lookY: 1.9, height: small ? 280 : 440, rotY: 0, rotX: 0.2, sway: false, hint: 'Drag to turn · each book is one version of an article' });
    var stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(stats); host.appendChild(note);
    var books = [], pops = [], lamp = null;

    function spine(T, a, color) {
      var cv = document.createElement('canvas'); cv.width = 96; cv.height = 224;
      var g = cv.getContext('2d'), hex = '#' + ('000000' + color.toString(16)).slice(-6);
      g.fillStyle = hex; g.fillRect(0, 0, 96, 224);
      g.fillStyle = 'rgba(255,244,220,.92)'; g.fillRect(8, 52, 80, 78);
      g.fillStyle = '#e9c46a'; g.fillRect(0, 22, 96, 7); g.fillRect(0, 192, 96, 7);
      g.fillStyle = '#3b2a1a'; g.textAlign = 'center'; g.font = '700 22px sans-serif'; g.fillText(a.code, 48, 80); g.font = '800 40px sans-serif'; g.fillText(a.id.split('-')[1], 48, 119);
      if (a.note) { g.fillStyle = '#fff4dc'; g.font = '700 19px sans-serif'; g.fillText(a.from.slice(0, 4), 48, 164); }
      var t = new T.CanvasTexture(cv); t.anisotropy = 4;
      return new T.MeshStandardMaterial({ map: t, roughness: 0.7 });
    }
    if (S) {
      var T = S.THREE;
      S.scene.children.forEach(function (l) { if (l.isHemisphereLight) l.intensity = 0.72; if (l.isDirectionalLight) { l.intensity = 0.62; l.position.set(5, 11, 14); } });
      var put = function (w, h, d, c, x, y, z) { var m = S.box(w, h, d, c); m.position.set(x, y, z); return m; };
      put(25, 0.2, 13, 0xc79a62, 0, -0.75, 2.5);                       // floor
      for (var p = -5; p <= 5; p++) put(0.04, 0.02, 13, 0xa87d49, p * 2.3, -0.64, 2.5);
      put(25, 8, 0.2, 0xe3cda6, 0, 3.3, -1.2);                         // back wall
      put(11, 0.05, 4.4, 0xa9553a, 0, -0.62, 4.6); put(10.2, 0.06, 3.7, 0xd99a5b, 0, -0.61, 4.6);   // rug
      CASES.forEach(function (cs, ci) {
        var x0 = (ci - 1) * 7.6, wood = 0x9a6a3a;
        put(6.7, 0.18, 1.5, wood, x0, -0.5, 0); put(6.7, 0.16, 1.5, wood, x0, 2.0, 0); put(6.9, 0.2, 1.6, wood, x0, 4.5, 0);
        put(0.18, 5.1, 1.5, wood, x0 - 3.3, 2, 0); put(0.18, 5.1, 1.5, wood, x0 + 3.3, 2, 0); put(6.5, 5, 0.1, 0xb98a55, x0, 2, -0.7);
        S.label(small ? cs[1].replace(/^Residential | (Protection )?Act$/g, '') : cs[1], [x0, 4.95, 0.7], 'ai-pt grp');
        K.laws.filter(function (a) { return a.code === cs[0]; }).forEach(function (a, i) {
          var side = new T.MeshStandardMaterial({ color: cs[2], roughness: 0.75 }), paper = new T.MeshStandardMaterial({ color: 0xf3e4c4, roughness: 0.9 }), face = spine(T, a, cs[2]);
          var m = new T.Mesh(new T.BoxGeometry(0.82, 1.9, 1.05), [side, side, paper, paper, face, side]);
          m.position.set(x0 - 2.6 + (i % 6) * 1.04, i < 6 ? 3.04 : 0.54, 0.12);
          S.root.add(m);
          books.push({ a: a, m: m, home: m.position.clone(), mats: [side, paper, face] });
        });
      });
      put(8.6, 0.22, 2.2, 0xb07b43, 0, 0.55, 4.9);                     // reading table
      [[-3.9, 4.1], [3.9, 4.1], [-3.9, 5.7], [3.9, 5.7]].forEach(function (l) { put(0.2, 1.2, 0.2, 0x8a5c30, l[0], -0.1, l[1]); });
      put(0.7, 0.08, 0.7, 0x3f6f68, -3.4, 0.7, 4.7); put(0.08, 1.1, 0.08, 0x3f6f68, -3.4, 1.2, 4.7);
      var shade = new T.Mesh(new T.ConeGeometry(0.55, 0.5, 24, 1, true), new T.MeshStandardMaterial({ color: 0xe9b44c, side: T.DoubleSide, emissive: 0x6b4a10 })); shade.position.set(-3.4, 1.85, 4.7); S.root.add(shade);
      lamp = S.sphere(0.24, 0xffd27a); lamp.material.emissive.setHex(0xd98a20); lamp.position.set(0, 1.4, 4.9);
      var aspect = S.wrap.clientWidth / S.wrap.clientHeight;
      if (aspect < 1.7) S.setDistance(Math.min(42, 19 * 1.7 / Math.max(0.4, aspect)));
      if (window.ResizeObserver) { var last = 0; new ResizeObserver(function () { var a = S.wrap.clientWidth / S.wrap.clientHeight; if (a && Math.abs(a - last) > 0.05) { last = a; S.setDistance(a < 1.7 ? Math.min(42, 19 * 1.7 / Math.max(0.4, a)) : 19); } }).observe(S.wrap); }
    }
    function shade2(b, live) { b.mats.forEach(function (m) { m.transparent = !live; m.opacity = live ? 1 : 0.28; }); }
    function clearPops() { pops.forEach(function (l) { l.remove(); }); pops = []; }
    function reset() {
      runId++; clearPops();
      var date = DATES[state.date][1], lib = inForce(date);
      books.forEach(function (b) { S.moveTo(b.m, b.home.x, b.home.y, b.home.z, 350); b.m.rotation.set(0, 0, 0); shade2(b, lib.indexOf(b.a) !== -1); });
      if (lamp) lamp.position.set(0, 1.4, 4.9);
      SD.stats(stats, [['Date', nice(date)], ['Books in force', lib.length + ' of ' + K.laws.length]]);
      note.innerHTML = 'Faded books were not the law on that date. Press <b>Search the shelves</b>.';
    }
    async function run() {
      reset();
      var id = runId, date = DATES[state.date][1], lib = inForce(date), q = QS[state.q];
      var hits = K.lawSearch(lib, q, 2).filter(function (h) { return h.score >= BAR; });
      // what a search with no date filter would have picked
      var naive = K.lawSearch(K.laws, q, 2), trap = null;
      naive.forEach(function (n) { var a = K.laws.filter(function (x) { return x.id === n.id && x.from === n.from; })[0]; if (!trap && n.score >= BAR && lib.indexOf(a) === -1) trap = a; });
      var alive = function () { return id === runId && host.isConnected; };
      if (S) {
        for (var c = 0; c < 3; c++) { await S.moveTo(lamp, (c - 1) * 7.6, 2.2, 1.9, 480); if (!alive()) return; }
        if (trap) {
          var tb = books.filter(function (b) { return b.a === trap; })[0];
          await S.moveTo(lamp, tb.home.x, tb.home.y, 1.7, 420); if (!alive()) return;
          pops.push(S.label('✕ ' + trap.id + ' from ' + trap.from.slice(0, 4) + ' was not the law then: skipped', small ? [0, 6.3, 0] : [tb.home.x < 0 ? Math.max(-7, tb.home.x) : tb.home.x, 5.9, 0], 'ai-pt law-stop'));
          await S.tween(900, function () {}); if (!alive()) return;
        }
        for (var i = 0; i < hits.length; i++) {
          var a = pick(lib, hits[i].id), b = books.filter(function (x) { return x.a === a; })[0], tx = hits.length === 1 ? 0 : (i ? 2 : -1.2);
          await S.moveTo(lamp, b.home.x, b.home.y, 1.7, 380); if (!alive()) return;
          await S.moveTo(b.m, b.home.x, b.home.y, 2.2, 260); if (!alive()) return;
          await S.moveTo(b.m, tx, 1.62, 4.9, 620); if (!alive()) return;
          pops.push(S.label(a.id + ' · ' + a.title, [tx, i ? -1.3 : -0.3, 6.2], 'ai-pt' + (i ? '' : ' q')));
        }
        S.moveTo(lamp, -3.4, 1.55, 4.7, 400);
      }
      if (!hits.length) {
        SD.stats(stats, [['Date', nice(date)], ['Best score', K.lawSearch(lib, q, 1)[0].score.toFixed(2) + ' (needs ' + BAR + ')', 'warn'], ['Result', 'not covered', 'ok']]);
        note.innerHTML = 'No book is about this, so nothing is taken from the shelves. The assistant says that the library does not cover it. <b>That is the correct result</b>, and far better than the nearest wrong article.';
        return;
      }
      var top = pick(lib, hits[0].id);
      var was = trap && trap.id !== top.id;
      SD.stats(stats, [['Date', nice(date)], ['Best match', top.id + ' (' + hits[0].score.toFixed(2) + ')', was ? 'warn' : 'ok'], ['Skipped by date', trap ? trap.id + ' from ' + trap.from.slice(0, 4) : 'nothing close', trap ? 'warn' : null]]);
      note.innerHTML = '<b>' + esc(top.title) + ' (' + top.id + ').</b> ' + esc(top.text) +
        (was ? '<br><b>Watch out:</b> ' + trap.id + ' answers this question exactly, but it ended on ' + nice(trap.to) + '. Without the date filter, it would have been quoted as current law.'
          : trap ? '<br>The other version of ' + trap.id + ' scored almost the same. Only the date tells them apart.' : '');
    }
    ctl.appendChild(el('button', { type: 'button', class: 'btn small primary', text: '▶ Search the shelves', onclick: run }));
    var ready = false;
    SD.tabs(dateTabs, DATES.map(function (d) { return d[0]; }), function (i) { state.date = i; if (ready) reset(); }, 2);
    SD.tabs(qTabs, QS, function (i) { state.q = i; if (ready) reset(); });
    ready = true; reset();
  });

  /* -------------------------------------------------- 6.8 the assistant's desk (2D) */
  // Points are written in advance, in the format a real model is asked for. Each needs its article (and version) among the passages.
  var CASES = [
    { name: 'Fired without notice', q: 'I was fired without notice. What am I owed?', k: 1,
      points: [
        ['EMP-32', '', 'You can claim wages for the notice period you should have had.', 'is owed wages for the missing notice period'],
        ['EMP-32', '', 'You can also complain to the Labour Court, but you have only 90 days.', 'may complain to the Labour Court within 90 days'],
        ['EMP-30', '', 'That period is at least 30 days, or 60 days if you had worked there for five years.', 'at least 30 days\' notice of dismissal, or 60 days\' notice after five years of work']
      ], missing: 'How long did you work there? Did the employer say it was for serious misconduct (Article 31)?' },
    { name: 'Deposit limit', q: 'How much deposit can my landlord ask for?', k: 1,
      points: [
        ['TEN-7', '2026-01-01', 'Your landlord may ask for one month\'s rent at most.', 'a deposit of more than one month\'s rent'],
        ['TEN-7', '2020-01-01', 'Your landlord could ask for up to two months\' rent.', 'a deposit of more than two months\' rent']
      ], missing: 'When did the landlord ask for the deposit?' },
    { name: 'Asked to leave', q: 'My landlord wants me to leave. How much notice must they give?', k: 1,
      points: [
        ['TEN-22', '', 'You must get 90 days\' notice, and the landlord must give a reason.', 'only by giving the tenant 90 days\' notice and one of the reasons'],
        ['TEN-23', '', 'Only three reasons count: the landlord or a close relative moving in, a sale, or at least two months of unpaid rent.', 'a close relative will live in the home, that the home will be sold, or that the tenant owes at least two months\' rent']
      ], missing: 'What reason did the landlord give, and was the notice in writing?' },
    { name: 'Tax on a salary', q: 'How much tax do I pay on my salary?', k: 3, points: [], missing: 'The articles cover overtime and leave. They say nothing about tax.' }
  ];
  reg('law-desk', function (host) {
    var K = window.AIKIT, state = { c: 0, date: 2, refs: true, bad: false };
    var ct = el('div'), dt = el('div'), opts = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0;flex-wrap:wrap' }), chat = el('div', { class: 'ai-chat' });
    var pass = el('div', { class: 'ai-cards law-pass' }), out = el('div', { class: 'ai-sents' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    function toggle(text, key, on) { var b = el('button', { type: 'button', class: 'ww-choice' + (on ? ' on' : ''), text: text, onclick: function () { state[key] = !state[key]; b.classList.toggle('on', state[key]); b.setAttribute('aria-pressed', state[key]); draw(); } }); b.setAttribute('aria-pressed', on); opts.appendChild(b); }
    toggle('Follow references', 'refs', true); toggle('Slip in a made-up quote', 'bad', false);
    [ct, el('div', { class: 'w-label', text: 'The law as it stood in' }), dt, opts, chat, el('div', { class: 'w-label', text: 'Articles given to the model' }), pass, el('div', { class: 'w-label', text: 'The answer, after checking' }), out, stats, note].forEach(function (n) { host.appendChild(n); });
    var ready = false;
    function draw() {
      if (!ready) return;
      var c = CASES[state.c], date = DATES[state.date][1], lib = inForce(date);
      var found = K.lawSearch(lib, c.q, c.k).filter(function (h) { return h.score >= BAR; }).map(function (h) { return pick(lib, h.id); });
      var given = found.slice(), links = {};
      if (state.refs) found.forEach(function (a) { a.refs.forEach(function (id) { var t = pick(lib, id); if (t && given.indexOf(t) === -1) { given.push(t); links[id] = a.id; } }); });
      chat.innerHTML = '<div class="u">' + esc(c.q) + '</div>';
      pass.innerHTML = given.map(function (a) { return '<div class="ai-card' + (links[a.id] ? ' pick' : '') + '"><b>' + a.id + ' · ' + esc(a.title) + '</b>' + esc(a.text) + '<br><small>' + (links[a.id] ? 'added because ' + links[a.id] + ' refers to it' : 'found by search') + ' · in force from ' + nice(a.from) + '</small></div>'; }).join('');
      var usable = c.points.filter(function (p) { var a = pick(given, p[0]); return a && (!p[1] || a.from === p[1]); });
      var lost = c.points.filter(function (p) { return pick(lib, p[0]) && !pick(given, p[0]); });
      var pts = usable.map(function (p) { return { article: p[0], claim: p[2], quote: p[3] }; });
      if (state.bad && pts.length) pts.splice(1, 0, { article: pts[0].article, claim: 'You are also owed interest on the money.', quote: 'with interest at five percent a year' });
      var dropped = 0;
      out.innerHTML = pts.map(function (p) {
        var ok = pick(given, p.article).text.indexOf(p.quote) !== -1; if (!ok) dropped++;
        return '<div class="sent ' + (ok ? 'ok' : 'bad') + '"><span>' + (ok ? '' : '<s>') + esc(p.claim) + (ok ? '' : '</s>') + ' <code>[' + p.article + ']</code></span><small>' + (ok ? '✓ "' + esc(p.quote) + '" is in ' + p.article : '✕ Removed: "' + esc(p.quote) + '" is not in ' + p.article) + '</small></div>';
      }).join('') + (pts.length ? '' : '<div class="sent warn"><span>The library does not answer this. I can pass your question to a person.</span></div>') +
        '<div class="sent"><small>Still open: ' + esc(c.missing) + '</small></div>';
      SD.stats(stats, [['Articles given', given.length], ['Points shown', pts.length - dropped, pts.length ? 'ok' : 'warn'], ['Removed by the check', dropped, dropped ? 'bad' : 'ok'], ['Missing from the answer', lost.length, lost.length ? 'bad' : 'ok']]);
      note.innerHTML = lost.length ? '<b>The answer is true, and incomplete.</b> ' + found[0].id + ' points to ' + lost[0][0] + ', which was never fetched, so this is lost: "' + esc(lost[0][2]) + '"'
        : dropped ? 'The made-up point cites a real article, so checking the id alone would have passed it. <b>The words are not in the article</b>, so the point is removed before anyone sees it.'
        : !c.points.length ? 'Search was fooled: ' + found[0].id + ' scored ' + K.lawSearch(lib, c.q, 1)[0].score.toFixed(2) + ' because it is about pay. The model read it, found nothing about tax and returned <b>no points</b>. That is the second gate.'
        : state.c === 1 ? 'Change the year and watch both the article and the answer change. The code picks the version; the model never sees the other one.'
        : 'Every quote was found in the article it cites. Now switch off <b>Follow references</b> and see what disappears.';
    }
    SD.tabs(ct, CASES.map(function (c) { return c.name; }), function (i) { state.c = i; draw(); });
    SD.tabs(dt, DATES.map(function (d) { return d[0]; }), function (i) { state.date = i; draw(); }, 2);
    ready = true; draw();
  });

  /* -------------------------------------------------- 6.8 what leaves the office (story) */
  reg('local-story', function (host) {
    // on a phone the two areas are stacked instead of side by side
    var small = window.innerWidth < 640;
    var AT = small ? { staff: [-2.8, 4.4], app: [-2.8, 1.4], docs: [2.4, 0], lsearch: [2.4, 2.4], lmodel: [2.4, 5], hsearch: [-2, -4.4], hmodel: [2.4, -4.4] }
      : { staff: [-8, 0.4], app: [-4.6, 0.4], docs: [-0.8, -1.6], lsearch: [-0.8, 0.7], lmodel: [-0.8, 3], hsearch: [7.6, -0.7], hmodel: [7.6, 2.4] };
    DK.story(host, {
      layout: 'screen', height: 420,
      zones: { office: small ? { label: 'Office', x: 0, z: 2.2, w: 9.4, d: 8, color: 0x2a9d8f } : { label: 'Inside the office', x: -3.6, z: 0, w: 11.6, d: 7.4, color: 0x2a9d8f },
        net: small ? { label: 'Outside', x: 0, z: -4.6, w: 9.4, d: 4.2, color: 0xe07a3f } : { label: 'Outside the office', x: 7, z: 0, w: 6.6, d: 7.4, color: 0xe07a3f } },
      nodes: {
        staff: { label: 'Staff member', kind: 'crowd', x: AT.staff[0], z: AT.staff[1], scale: 0.45 },
        app: { label: 'The assistant', kind: 'hex', x: AT.app[0], z: AT.app[1], color: C.amber, scale: 0.6 },
        docs: { label: 'Law files', kind: 'db', x: AT.docs[0], z: AT.docs[1], color: C.slate, scale: 0.5 },
        lsearch: { label: 'Local search', kind: 'db', x: AT.lsearch[0], z: AT.lsearch[1], color: C.teal, scale: 0.5 },
        lmodel: { label: 'Local model', kind: 'cloud', x: AT.lmodel[0], z: AT.lmodel[1], color: C.green, scale: 0.5 },
        hsearch: { label: 'Hosted search', kind: 'db', x: AT.hsearch[0], z: AT.hsearch[1], color: C.sky, scale: 0.55 },
        hmodel: { label: 'Hosted model', kind: 'cloud', x: AT.hmodel[0], z: AT.hmodel[1], color: C.blue, scale: 0.6 }
      },
      links: [['staff', 'app'], ['app', 'docs'], ['app', 'lsearch'], ['app', 'lmodel'], ['app', 'hsearch'], ['app', 'hmodel']],
      stats: [{ id: 'leaves', label: 'What leaves the office', icon: '📤' }, { id: 'quality', label: 'Answer quality', icon: '🎯' }, { id: 'need', label: 'What you need', icon: '🖥️' }],
      steps: [
        { title: 'Everything hosted', tag: 'SETUP 1', show: ['staff', 'app', 'hsearch', 'hmodel'], state: { hsearch: 'hot', hmodel: 'hot' },
          badges: { hsearch: 'gets the question', hmodel: 'gets it too' }, flows: [{ path: ['staff', 'app', 'hsearch'], rate: 1.2, reply: true }, { path: ['app', 'hmodel'], rate: 1.2, reply: true }],
          stats: { leaves: ['the question, twice, and the articles', 'bad'], quality: ['highest', 'ok'], need: 'accounts and an internet connection' },
          html: '<p>The quickest to build. The search service and the model provider both receive the question. "My client was fired for theft at …" is now on two other companies\' computers. Contracts and settings can limit how it is kept, and that may or may not be enough for you.</p>' },
        { title: 'Local search, hosted model', tag: 'SETUP 2', show: ['staff', 'app', 'docs', 'lsearch', 'hmodel'], state: { lsearch: 'work', hmodel: 'hot' },
          badges: { lsearch: 'stays here', hmodel: 'gets the question' }, flows: [{ path: ['staff', 'app', 'lsearch'], rate: 1.2, reply: true }, { path: ['app', 'hmodel'], rate: 1.2, reply: true }],
          stats: { leaves: ['the question and a few articles', 'warn'], quality: ['highest', 'ok'], need: 'an ordinary computer and an account' },
          html: '<p>People often call this "local RAG", but only the library is local. The full document collection stays inside. Each question still goes out, with the passages found for it. Removing names first (Lesson 10.3) reduces the risk.</p>' },
        { title: 'Everything local', tag: 'SETUP 3', show: ['staff', 'app', 'docs', 'lsearch', 'lmodel'], state: { lsearch: 'work', lmodel: 'work' },
          badges: { lsearch: 'stays here', lmodel: 'stays here' }, flows: [{ path: ['staff', 'app', 'lsearch'], rate: 1.2, reply: true }, { path: ['app', 'lmodel'], rate: 1.2, reply: true }],
          stats: { leaves: ['nothing', 'ok'], quality: ['good, with more misses', 'warn'], need: '8 to 16 GB of memory, or a shared office server' },
          html: '<p>The documents, the search and the model all run in the office, and it works with the internet unplugged. This is what the download does. The model is smaller, so the quote check and a careful reader matter more.</p>' }
      ]
    });
  });
})();
