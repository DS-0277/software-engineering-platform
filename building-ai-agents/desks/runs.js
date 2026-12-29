/*
 * runs.js: the run viewer. The learner reads finished runs of an agent, marks the step where each one went wrong, and says why.
 *
 *   spec: { kind: 'runs', task: html, runs: [{ id: 'a', t: 'Run 1', run: text for RUNVIEW.parse, cause: 'tool' }], causes: { tool: 'The tool', rules: 'The rules' }, most: 3 }
 *     In the text of a run, the faulty step ends with  ##! Title :: why, a step that only looks odd with  ##? why it is fine. A run without a fault is a good run.
 *   Without goals of its own, the desk asks for all faults, few false alarms, and the right cause of every run that has one. Without a solution, it plays the marks.
 *   lines for solutions:  open a      flag a 4      cause a tool      goals: h.found, h.faults, h.false, h.causes (right ones), h.need
 */
(function (root) {
  'use strict';
  var D = root.DESK, el = D.el;
  function prep(spec) {
    if (spec.ready) return spec; var n = 0;
    spec.runs.forEach(function (r) { r.items = root.RUNVIEW.parse(r.run); r.items.forEach(function (x) { var m = /^([\s\S]*?)\s*##([!?]) (.*)$/.exec(x.t); if (!m) return; x.t = m[1]; if (m[2] === '?') x.ok = m[3]; else { var z = m[3].split(' :: '); if (!z[1]) throw Error('fault without a why: ' + x.t); x.bad = z[0]; x.why = z[1]; n++; } }); });
    var C = spec.runs.filter(function (r) { return r.cause; }).length; if (!n && !(spec.goals && spec.goals.length)) throw Error('no faults'); spec.n = n; spec.c = C;
    if (!spec.goals || !spec.goals.length) { spec.goals = [{ t: n === 1 ? 'Mark the step where it went wrong' : 'Mark all <b>' + n + '</b> steps where a run went wrong', f: function (s, h) { return h.found === h.faults; } }, { t: 'At most ' + (spec.most || 3) + ' false alarms', keep: true, f: function (s, h) { return h.false <= (spec.most || 3); } }]; if (C) spec.goals.push({ t: C === 1 ? 'Name the cause' : 'Name the cause of every run', f: function (s, h) { return h.causes === h.need; } }); }
    if (!spec.solution) { var L = []; spec.runs.forEach(function (r) { r.items.forEach(function (x, i) { if (x.bad) L.push('flag ' + r.id + ' ' + (i + 1)); }); if (r.cause) L.push('cause ' + r.id + ' ' + r.cause); }); spec.solution = L.join('\n'); }
    return (spec.ready = true, spec);
  }
  function State(spec) { this.spec = prep(spec); this.at = spec.runs[0].id; this.seen = {}; this.cause = {}; this.no = 0; this.last = null; }
  State.prototype.run = function (id) { var r = this.spec.runs.filter(function (x) { return x.id === id; })[0]; if (!r) throw Error('no run ' + id); return r; };
  State.prototype.flag = function (id, i) { var x = this.run(id).items[i], k = id + ' ' + i; if (!x) throw Error('no step ' + (i + 1)); this.at = id; if (!this.seen[k]) { this.seen[k] = x.bad ? 'bad' : 'fine'; if (!x.bad) this.no++; } this.last = x; if (this.on) this.on(); };
  State.prototype.name = function (id, c) { if (!this.spec.causes[c]) throw Error('no cause ' + c); this.run(id); this.at = id; this.cause[id] = c; if (this.on) this.on(); };
  State.prototype.do = function (l) { var m = /^(open|flag|cause) (\S+)(?: (\S+))?$/.exec(l.trim()); if (!m) throw Error('unknown line'); if (m[1] === 'open') { this.run(m[2]); this.at = m[2]; } else if (m[1] === 'flag') this.flag(m[2], m[3] - 1); else this.name(m[2], m[3]); return this; };
  function helpers(s) { var R = s.spec.runs, f = 0; Object.keys(s.seen).forEach(function (k) { if (s.seen[k] === 'bad') f++; }); return { found: f, faults: s.spec.n, false: s.no, causes: R.filter(function (r) { return r.cause && s.cause[r.id] === r.cause; }).length, need: s.spec.c }; }
  function view(host, s, spec) {
    var tabs = el('div', { class: 'ag-tabs', role: 'group', 'aria-label': 'Runs' }), box = el('div', { class: 'rv rv-pick' }), cause = el('div', { class: 'rv-cause' }), say = el('div', { class: 'df-say', 'aria-live': 'polite' });
    if (spec.task) host.appendChild(el('div', { class: 'ag-task', html: spec.task })); if (spec.runs.length > 1) host.appendChild(tabs); host.appendChild(box); host.appendChild(cause); host.appendChild(say);
    function done(r) { return r.items.every(function (x, i) { return !x.bad || s.seen[r.id + ' ' + i]; }) && (!r.cause || s.cause[r.id] === r.cause) && (r.items.some(function (x) { return x.bad; }) || r.cause); }
    function show() {
      var r = s.run(s.at); tabs.replaceChildren(); spec.runs.forEach(function (x) { tabs.appendChild(el('button', { type: 'button', class: 'ag-tab' + (x.id === s.at ? ' on' : ''), text: (done(x) ? '✓ ' : '') + x.t, onclick: function () { s.at = x.id; s.last = null; show(); } })); });
      box.replaceChildren(); r.items.forEach(function (x, i) { var b = root.RUNVIEW.row(x, 'button'), v = s.seen[r.id + ' ' + i]; b.type = 'button'; if (v) b.classList.add(v === 'bad' ? 'hit' : 'miss'); b.addEventListener('click', function () { s.flag(r.id, i); show(); }); box.appendChild(b); });
      cause.replaceChildren(); if (spec.causes && spec.c) { cause.appendChild(el('span', { text: 'The cause: ' })); Object.keys(spec.causes).forEach(function (c) { cause.appendChild(el('button', { type: 'button', class: 'ag-tab' + (s.cause[r.id] === c ? ' on' : ''), text: spec.causes[c], onclick: function () { s.name(r.id, c); show(); } })); }); if (s.cause[r.id] && r.cause) cause.appendChild(el('b', { class: s.cause[r.id] === r.cause ? 'ok' : 'no', text: s.cause[r.id] === r.cause ? 'Yes, that is it.' : r.cause ? 'Not quite. Look at the marked step again.' : '' })); }
      var h = helpers(s), l = s.last; say.className = 'df-say ' + (l ? l.bad ? 'good' : 'bad' : ''); say.innerHTML = '<small>Found: ' + h.found + (h.faults ? ' of ' + h.faults : '') + '. False alarms: ' + h.false + '.</small>' + (l ? l.bad ? '<p><b>' + l.bad + '.</b> ' + l.why + '</p>' : '<p><b>This step is fine.</b> ' + (l.ok || 'Given what the agent knew, it is a sensible step.') + '</p>' : '<p>Click the step where the run first went wrong.</p>');
    }
    show(); return { show: show };
  }
  D.kind('runs', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
  var mount = D.mount, build = D.build; D.mount = function (h, spec, ui) { if (spec.kind === 'runs') prep(spec); return mount(h, spec, ui); }; D.build = function (spec) { if (spec.kind === 'runs') prep(spec); return build(spec); };
})(typeof window !== 'undefined' ? window : globalThis);
