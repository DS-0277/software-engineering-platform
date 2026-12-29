/*
 * SCREENS: small helpers for the pictures of this course.
 *
 *   SCREENS.tool(name, { title, intro, date, cols: [[part, ...], [part, ...]] })      a drawn screen of a tool. part: [text on the screen, label, explanation, colour, 'lite']; a click explains it
 *   SCREENS.same(name, { what, claude: [text, note], codex: [...], grok: [...] })     the same step in three tools, with a switch
 *   SCREENS.script(name, { text, lines: [[line, why or null, fine]], end })           click the lines of a transcript that should worry you
 *   SCREENS.cards(name, { text, items: [[label, html, colour]] })                     one card after the other, chosen with buttons
 */
(function () {
  'use strict';
  var COL = { teal: '#17807a', persimmon: '#b04a1c', mustard: '#8f6207', lake: '#2f6791', rose: '#a34a61', moss: '#4d6b2b', plum: '#7a4b78', walnut: '#6b4a30' }, ORD = Object.keys(COL), S = window.SCREENS = {};
  function tool(name, spec) {
    window.KTLAB.custom(name, function (box) {
      var n = 0, all = [], say = el('div', { class: 'sc-say', 'aria-live': 'polite', html: spec.intro || 'Click a numbered part.' });
      var cols = spec.cols.map(function (C) { return el('div', { class: 'sc-col' }, C.map(function (p) { var k = ++n, c = COL[p[3]] || COL[ORD[(k - 1) % 8]], b = el('button', { type: 'button', class: 'sc-p' + (p[4] ? ' lite' : ''), style: '--c:' + c, 'aria-label': k + ': ' + p[1], onclick: function () { all.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); say.style.setProperty('--c', c); say.innerHTML = '<b>' + k + '. ' + p[1] + '</b><p>' + p[2] + '</p>'; } }, [el('i', { text: k }), el('span', { text: p[0] })]); all.push(b); return b; })); });
      box.appendChild(el('div', { class: 'sc' }, [el('div', { class: 'sc-win' }, [el('div', { class: 'sc-bar' }, [el('b', { text: spec.title }), el('span', { text: 'a drawing, not the real program' })]), el('div', { class: 'sc-body' + (cols.length > 1 ? ' two' : '') }, cols)]), say, el('p', { class: 'sc-date', text: 'Checked in ' + (spec.date || 'December 2026') + '. These tools change every month.' })]));
    });
  }
  function same(name, spec) {
    window.KTLAB.custom(name, function (box) {
      var T = [['claude', 'Claude Code'], ['codex', 'Codex'], ['grok', 'Grok Build']].filter(function (t) { return spec[t[0]]; }), pre = el('pre'), note = el('p'), seg = el('div', { class: 'tw-seg', role: 'group', 'aria-label': 'Tool' }, T.map(function (t, i) { return el('button', { type: 'button', text: t[1], onclick: function () { pick(i); } }); }));
      function pick(i) { [].forEach.call(seg.children, function (b, k) { b.setAttribute('aria-pressed', String(k === i)); }); pre.textContent = spec[T[i][0]][0]; note.innerHTML = spec[T[i][0]][1] || ''; }
      box.appendChild(el('div', { class: 'tw' }, [el('p', { html: '<b>' + spec.what + '</b>' }), seg, pre, note, el('p', { class: 'sc-date', text: 'Checked in December 2026.' })])); pick(0);
    });
  }
  function script(name, spec) {
    window.KTLAB.custom(name, function (box) {
      var bad = spec.lines.filter(function (l) { return l[1]; }).length, got = 0, seen = {}, say = el('div', { class: 'df-say', 'aria-live': 'polite', html: '<small>Found: 0 of ' + bad + '.</small><p>' + (spec.text || 'Click every line that should worry you.') + '</p>' });
      box.appendChild(el('div', { class: 'tr-s' }, spec.lines.map(function (l, i) { return el('button', { type: 'button', text: l[0], onclick: function (e) { if (l[1] && !seen[i]) got++; seen[i] = 1; e.currentTarget.classList.add(l[1] ? 'bad' : 'fine'); say.className = 'df-say ' + (l[1] ? 'good' : ''); say.innerHTML = '<small>Found: ' + got + ' of ' + bad + '.</small><p>' + (l[1] || l[2] || 'Nothing wrong with this one.') + '</p>' + (got === bad ? '<p>' + (spec.end || 'You found them all.') + '</p>' : ''); } }); }))); box.appendChild(say);
    });
  }
  function cards(name, spec) {
    window.KTLAB.custom(name, function (box) {
      var out = el('div', { class: 'sc-say', 'aria-live': 'polite' }), seg = el('div', { class: 'tw-seg', role: 'group', 'aria-label': 'Choose' }, spec.items.map(function (t, i) { return el('button', { type: 'button', text: t[0], onclick: function () { pick(i); } }); }));
      function pick(i) { [].forEach.call(seg.children, function (b, k) { b.setAttribute('aria-pressed', String(k === i)); }); out.style.setProperty('--c', COL[spec.items[i][2]] || COL[ORD[i % 8]]); out.innerHTML = spec.items[i][1]; }
      box.appendChild(el('div', { class: 'tw' }, [spec.text ? el('p', { html: spec.text }) : null, seg, out].filter(Boolean))); pick(0);
    });
  }
  S.tool = tool; S.same = same; S.script = script; S.cards = cards;
})();
