/*
 * notebook.js: the notebook of the Data Science course: cells of real Python or R, with goals that look at what the cells made.
 *
 *   spec: { kind: 'nb', lang: 'py' | 'r', cells: ['code', ...], setup: 'hidden code that runs first', data: ['light_trial', ...] listed under Files,
 *           goals: [{ t, py: 'assert ...' (R: an expression that must be TRUE) }], ask, hint, solution: 'cells, separated by lines that start with # %%' }
 *   A check may use the notebook's own names and: near(a, b, tol), same(table, table), used('merge'), text (all that was printed), figs, axes, shown (values of last lines), src.
 */
(function (root) {
  'use strict';
  var D = root.DESK || require('../../data-analytics/desk.js'), el = D.el, count = 0;
  function split(t) { return String(t).split(/^# %%.*\n?/m).map(function (c) { return c.replace(/^\n+|\s+$/g, ''); }).filter(function (c) { return c; }); }
  function State(spec) { this.spec = spec; this.id = 'nb' + (++count); this.cells = (spec.cells && spec.cells.length ? spec.cells : ['']).slice(); this.passed = []; this.why = []; this.fresh = true; }
  State.prototype.play = function (t) { this.cells = split(t); this.auto = true; this.fresh = true; return this; };
  State.prototype.do = function (l) { throw Error('not a step: ' + l); };
  State.prototype.job = function (which) { var s = this, fresh = this.fresh; this.fresh = false; return { lang: this.spec.lang || 'py', nb: this.id, setup: this.spec.setup || '', fresh: fresh, cells: (which || this.cells.map(function (_, i) { return i; })).map(function (i) { return { i: i, code: s.cells[i] }; }).filter(function (c) { return c.code.trim(); }), checks: (this.spec.goals || []).map(function (g) { return g.py || ''; }) }; };
  State.prototype.take = function (r) { var s = this; this.out = r; this.why = []; (r.checks || []).forEach(function (c, i) { if (!c) return; if (c.ok) s.passed[i] = true; else { s.passed[i] = false; s.why[i] = c.msg || ''; } }); if (this.on) this.on(); return this; };

  function output(o) {
    if (o.k === 'text') return el('pre', { class: 'nb-text', text: o.v.replace(/\n$/, '') });
    if (o.k === 'warn') return el('pre', { class: 'nb-warn', text: o.v.replace(/\n$/, '') });
    if (o.k === 'html') return el('div', { class: 'nb-html', tabindex: '0', html: o.v });
    if (o.k === 'img') return el('img', { class: 'nb-img', src: 'data:image/png;base64,' + o.v, alt: o.alt || 'Chart' });
    if (o.k === 'svg') return el('img', { class: 'nb-img', src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.v), alt: 'Plot drawn by R' });
    return el('div', { class: 'nb-err' }, [el('b', { text: o.v })].concat((o.lines || []).slice(-3).map(function (l) { return el('p', {}, [l.cell + ', line ' + l.n + ': ', el('code', { text: l.code })]); }), o.full ? [el('details', {}, [el('summary', { text: 'The whole error' }), el('pre', { text: o.full })])] : []));
  }
  function ipynb(st, lang) { return JSON.stringify({ nbformat: 4, nbformat_minor: 5, metadata: { kernelspec: lang === 'r' ? { name: 'ir', display_name: 'R', language: 'R' } : { name: 'python3', display_name: 'Python 3', language: 'python' } }, cells: st.cells.map(function (c, i) { return { cell_type: 'code', id: 'c' + i, metadata: {}, execution_count: null, outputs: [], source: c.split(/(?<=\n)/) }; }) }, null, 1); }

  function view(host, st, spec, api) {
    var lang = spec.lang || 'py', K = root.KERNEL, box = el('div', { class: 'nb' }), bar = el('div', { class: 'bi-top' }), list = el('div', { class: 'nb-cells' }), files = el('div', { class: 'nb-files', hidden: true }), note = el('span', { class: 'nb-state', role: 'status' }), eds = [], outs = [], nums = [], busy = false, gen = K.gen(lang), names = []; host.appendChild(box); box.appendChild(bar); box.appendChild(files); box.appendChild(list);
    var off = K.on(function (s) { if (!box.isConnected && box.dataset.was) return off(); box.dataset.was = 1; if (busy) note.textContent = s; });
    var all = D.btn('Run all', function () { run(null, true); }, { class: 'btn small primary' }), stop = D.btn('Stop', function () { K.stop(lang); }, { hidden: true });
    bar.appendChild(all); bar.appendChild(stop); bar.appendChild(D.btn('Clear memory', function () { st.fresh = true; outs.forEach(function (o) { o.replaceChildren(); }); nums.forEach(function (n) { n.textContent = '[ ]'; }); note.textContent = 'Everything is forgotten. Run the cells again from the top.'; }));
    bar.appendChild(D.btn('+ Cell', function () { st.cells.push(''); add(st.cells.length - 1); eds[eds.length - 1].focus(); })); if (spec.files !== false) bar.appendChild(D.btn('Files', function () { files.hidden = !files.hidden; if (!files.hidden) showFiles(); })); bar.appendChild(note);
    function known() { var t = st.cells.concat(spec.solution || '', spec.setup || '').join('\n'), m, re = /data\/([\w-]+)\.csv/g, L = (spec.data || []).slice(); while ((m = re.exec(t))) if (L.indexOf(m[1]) < 0) L.push(m[1]); return L; }
    function showFiles() { var L = known(); files.replaceChildren(el('p', { text: L.length ? 'Files this notebook can read. You can also save them and work in Jupyter on your computer.' : 'This notebook needs no files.' })); var row = el('div', { class: 'dk-row' }); L.forEach(function (n) { row.appendChild(D.btn('data/' + n + '.csv', function () { K.file(n).then(function (t) { D.save(n + '.csv', t, 'text/csv'); }); })); }); row.appendChild(D.btn('Save as .ipynb', function () { D.save('notebook.ipynb', ipynb(st, lang), 'application/json'); })); files.appendChild(row); }
    function add(i) {
      var num = el('span', { class: 'nb-num', text: '[ ]' }), go = el('button', { type: 'button', class: 'nb-run', 'aria-label': 'Run cell ' + (i + 1), title: 'Run this cell (Ctrl or Cmd with Enter)', text: '\u25b6', onclick: function () { run([i]); } }), eh = el('div', { class: 'nb-ed' }), out = el('div', { class: 'nb-out', 'aria-live': 'polite' });
      list.appendChild(el('div', { class: 'nb-cell' }, [el('div', { class: 'nb-side' }, [go, num]), el('div', { class: 'nb-main' }, [eh, out])])); nums[i] = num; outs[i] = out;
      eds[i] = root.createEditor(eh, { lang: 'python', value: st.cells[i], minLines: st.cells[i].trim() ? 1 : 3, maxLines: 40, label: 'Cell ' + (i + 1), onRun: function () { run([i]); }, onChange: function (v) { st.cells[i] = v; } });
    }
    function draw() { list.replaceChildren(); eds = []; outs = []; nums = []; st.cells.forEach(function (_, i) { add(i); }); }
    function run(which, fresh) {
      if (busy) return; if (fresh || gen !== K.gen(lang)) { if (!fresh && which && gen !== K.gen(lang)) which = st.cells.map(function (_, i) { return i; }).filter(function (i) { return i <= which[0]; }); st.fresh = true; gen = K.gen(lang); }
      busy = true; all.disabled = true; stop.hidden = false; note.textContent = 'Waiting\u2026'; var L = which || st.cells.map(function (_, i) { return i; }); L.forEach(function (i) { outs[i].replaceChildren(); nums[i].textContent = '[*]'; });
      K.run(st.job(which)).then(function (r) { r.cells.forEach(function (c) { nums[c.i].textContent = '[' + c.n + ']'; c.out.forEach(function (o) { outs[c.i].appendChild(output(o)); }); }); done(''); st.take(r); why(r); }, function (e) { gen = -1; done(/stopped/.test(e.message) ? 'Stopped. The memory is empty now.' : ''); if (!/stopped/.test(e.message)) outs[L[0]].appendChild(output({ k: 'err', v: e.message })); });
      function done(t) { busy = false; all.disabled = false; stop.hidden = true; note.textContent = t; nums.forEach(function (n) { if (n.textContent === '[*]') n.textContent = '[ ]'; }); }
    }
    var tell = el('div', { class: 'sh-why bad', hidden: true }); box.appendChild(tell);
    // the first goal that is not reached says what is missing, once there is something to look at
    function why(r) { var bad = r.cells.some(function (c) { return !c.ok; }), i = -1; (r.checks || []).some(function (c, k) { if (c && !c.ok && !st.passed[k] && c.msg) { i = k; return true; } return false; }); tell.hidden = bad || i < 0 || st.free; if (!tell.hidden) tell.innerHTML = '<b>Not yet.</b> ' + r.checks[i].msg; }
    draw(); K.warm(lang); if (st.auto) { st.auto = false; setTimeout(function () { run(null, true); }, 0); }
    return { show: function () { if (st.auto) { st.auto = false; draw(); tell.hidden = true; if (busy) K.stop(lang); setTimeout(function () { run(null, true); }, busy ? 60 : 0); } }, state: st, run: run };
  }
  D.kind('nb', { build: function (spec) { (spec.goals || []).forEach(function (g, i) { if (!g.f) g.f = function (s) { return !!s.passed[i]; }; }); return new State(spec); }, helpers: function (s) { return { out: s.out }; }, view: view });
  root.NOTEBOOK = { State: State, split: split, ipynb: ipynb, output: output };
})(typeof window !== 'undefined' ? window : globalThis);
