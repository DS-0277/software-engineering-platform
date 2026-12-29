/*
 * diff.js: the diff desk. The learner reads a change and marks the lines that must not go in.
 *
 *   spec: { kind: 'diff', brief: html (what was asked for), files: { 'src/orders.js': text }, most: 3 (false alarms allowed), ask/verdict through spec.ask }
 *     Every line starts with a space, + or -. A fault ends with  ##! Title :: why it is one      A line that only looks odd ends with  ##? why it is fine
 *     Faults with the same title count as one: any of their lines will do. A line that starts with @@ is shown as a divider.
 *   Without goals of its own, the desk asks for all faults and for few false alarms. Without a solution, it marks them all.
 *   lines for solutions:  flag src/orders.js 12      goals: h.found, h.faults, h.false
 */
(function (root) {
  'use strict';
  var D = root.DESK;
  function parse(spec) {
    if (spec.parsed) return spec.parsed; var F = {}, names = {}, n = 0; Object.keys(spec.files).forEach(function (f) { F[f] = spec.files[f].replace(/\s+$/, '').split('\n').map(function (l) { var m = /^(.*?)\s*##([!?]) (.*)$/.exec(l), x = m ? m[1] : l, o = { k: x[0] === '+' ? '+' : x[0] === '-' ? '-' : x.slice(0, 2) === '@@' ? '@' : ' ', t: x[0] === '@' ? x : x.slice(1) }; if (m && m[2] === '!') { var z = m[3].split(' :: '); if (!z[1]) throw Error('fault without a why: ' + l); o.bad = z[0]; o.why = z[1]; if (!names[z[0]]) { names[z[0]] = 1; n++; } } else if (m) o.ok = m[3]; return o; }); });
    if (!n) throw Error('no faults'); return (spec.parsed = { F: F, n: n });
  }
  D.diffSpec = function (spec) {   // called when the lesson is loaded: goals and solution come from the marks
    var P = parse(spec), done = {}; if (!spec.goals || !spec.goals.length) spec.goals = [{ t: P.n === 1 ? 'Mark the line that must not go in' : 'Mark all <b>' + P.n + '</b> faults', f: function (s, h) { return h.found === h.faults; } }, { t: 'At most ' + (spec.most || 3) + ' false alarms', keep: true, f: function (s, h) { return h.false <= (spec.most || 3); } }];
    if (!spec.solution) spec.solution = Object.keys(P.F).reduce(function (a, f) { P.F[f].forEach(function (l, i) { if (l.bad && !done[l.bad]) { done[l.bad] = 1; a.push('flag ' + f + ' ' + (i + 1)); } }); return a; }, []).join('\n'); return spec;
  };
  function State(spec) { D.diffSpec(spec); this.spec = spec; this.P = parse(spec); this.got = {}; this.seen = {}; this.no = 0; this.last = null; }
  State.prototype.flag = function (f, i) { var l = (this.P.F[f] || [])[i], k = f + ' ' + i; if (!l || l.k === '@') throw Error('no line ' + (i + 1) + ' in ' + f); if (this.seen[k]) { this.last = [l, f, i]; return; } this.seen[k] = l.bad ? 'bad' : 'fine'; if (l.bad) this.got[l.bad] = 1; else if (!l.soft) this.no++; this.last = [l, f, i]; if (this.on) this.on(); };
  State.prototype.do = function (l) { var m = /^flag (\S+) (\d+)$/.exec(l.trim()); if (!m) throw Error('unknown line'); this.flag(m[1], m[2] - 1); return this; };
  function helpers(s) { return { found: Object.keys(s.got).length, faults: s.P.n, false: s.no, got: s.got }; }
  function view(host, s, spec) {
    var el = D.el, box = el('div', { class: 'df' }), say = el('div', { class: 'df-say', 'aria-live': 'polite' }), rows = {}; if (spec.brief) host.appendChild(el('div', { class: 'ag-task', html: spec.brief })); host.appendChild(box); host.appendChild(say);
    Object.keys(s.P.F).forEach(function (f) { var L = s.P.F[f], add = L.filter(function (l) { return l.k === '+'; }).length, del = L.filter(function (l) { return l.k === '-'; }).length; box.appendChild(el('section', { class: 'df-f' }, [el('div', { class: 'df-h' }, [el('b', { text: f }), el('small', { text: '+' + add + '  −' + del })]), el('div', { class: 'df-l' }, L.map(function (l, i) { if (l.k === '@') return el('div', { class: 'df-gap', text: l.t.replace(/@/g, '').trim() || '···' }); var b = el('button', { type: 'button', class: 'df-x ' + (l.k === '+' ? 'add' : l.k === '-' ? 'del' : ''), 'aria-label': (l.k === '+' ? 'added: ' : l.k === '-' ? 'removed: ' : '') + l.t, onclick: function () { s.flag(f, i); show(); } }, [el('i', { text: l.k }), el('code', { text: l.t || ' ' })]); rows[f + ' ' + i] = b; return b; }))])); });
    function show() { Object.keys(rows).forEach(function (k) { rows[k].classList.toggle('bad', s.seen[k] === 'bad'); rows[k].classList.toggle('fine', s.seen[k] === 'fine'); }); var h = helpers(s), l = s.last && s.last[0]; say.className = 'df-say ' + (l ? l.bad ? 'good' : 'bad' : ''); say.innerHTML = '<small>Found: ' + h.found + ' of ' + h.faults + '. False alarms: ' + h.false + '.</small>' + (l ? l.bad ? '<p><b>' + l.bad + '.</b> ' + l.why + '</p>' : '<p><b>This line is fine.</b> ' + (l.ok || 'It does what was asked for.') + '</p>' : '<p>Click a line that you would not let in.</p>'); }
    show(); return { show: show };
  }
  D.kind('diff', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
  // goals must be known before the page draws them
  var mount = D.mount, build = D.build; D.mount = function (host, spec, ui) { if (spec.kind === 'diff') D.diffSpec(spec); return mount(host, spec, ui); }; D.build = function (spec) { if (spec.kind === 'diff') D.diffSpec(spec); return build(spec); };
})(typeof window !== 'undefined' ? window : globalThis);
