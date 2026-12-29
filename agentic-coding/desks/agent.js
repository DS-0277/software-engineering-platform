/*
 * agent.js: the agent workshop. The learner writes a brief, the practice agent reads, plans, edits, runs real tests and reports. It is a script, not a real AI, and the page says so.
 *
 *   spec: { kind: 'agent', task: html (what is wanted, for the learner), files: { 'src/orders.js': text, 'test/orders.test.js': text },
 *     facts: [{ id: 'until', t: 'Until when', say: 'Free until Friday 18:00.', need: [['friday'], ['18', '6 pm']] }]   a brief has the fact when every list has one word in it (small and capital letters don't matter); a RegExp works too
 *     extra: ['sentences that sound good and change nothing'], hide: true (don't show the sentences to pick), start: text already in the box, who: 'You',
 *     run: function (b, s) -> steps,      b: { text, n (which message), has(id) said in this session, now(id) in this message, file(name) }
 *     hidden: tests as text (what the client tries out afterwards; the agent never sees them), hiddenName: 'Mara tries it' }
 *   steps: ['read', file, note] ['find', text, note] ['say', html] ['plan', html] ['edit', file, newText or function (old) {}, note] ['cut', file] ['test', note] ['cmd', command, output, bad] ['mark', id]
 *     ['ask', id, question or command, { yes: [steps], no: [steps], a: 'Allow', b: 'Refuse' }] the agent waits for you      ['pick', id, question, [[answer, [steps], why], ...]]
 *     ['if', function (s) {}, [steps], [steps]]      T in a function: the last test results
 *   A file ends up the way real code would: lines with import and export are ignored when the tests run, because all files share one page.
 *   lines for solutions:  > brief      yes      no      pick 2      undo (the files of the last round come back)      fresh (new session, files stay)
 *   goals: h.sent (messages), h.has(id), h.ok (all tests of the last run green), h.T, h.hid (the hidden tests pass), h.yes(id), h.no(id), h.picked(id), h.mark(id), h.undos, h.fresh, h.file(name), h.changed (list of files), h.waiting, h.words (of the last brief)
 */
(function (root) {
  'use strict';
  var D = root.DESK;
  function norm(t) { return String(t).toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' '); }
  function hit(w, t) { return w instanceof RegExp || (w && w.test) ? w.test(t) : t.indexOf(norm(w)) >= 0; }
  function has(f, t) { t = norm(t); return f.need.every(function (L) { return [].concat(L).some(function (w) { return hit(w, t); }); }); }
  D.factIn = has;
  function plain(t) { return t.replace(/^\s*import .*$/gm, '').replace(/^export default /gm, '').replace(/^export (?=(async )?(function|const|let|class))/gm, '').replace(/^export \{.*$/gm, ''); }
  D.runFiles = function (files, extra) { var L = Object.keys(files).filter(function (k) { return /\.js$/.test(k); }).sort(function (a, b) { return /\.test\.js$/.test(a) - /\.test\.js$/.test(b); }).map(function (k) { return [k, plain(files[k])]; }); if (extra) L.push(['yours', plain(extra)]); var r = D.codeRun({ files: L, checks: [] }); if (r.err) r.T.push({ name: 'the program starts', ok: false, err: r.err }); return r; };
  // which lines are new and which are gone
  D.lines = function (a, b) { var A = a ? a.replace(/\n$/, '').split('\n') : [], B = b ? b.replace(/\n$/, '').split('\n') : [], n = A.length, m = B.length, L = [], i, j, out = []; for (i = n; i >= 0; i--) { L[i] = []; for (j = m; j >= 0; j--) L[i][j] = i === n || j === m ? 0 : A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]); } i = j = 0; while (i < n || j < m) { if (i < n && j < m && A[i] === B[j]) { out.push([' ', A[i]]); i++; j++; } else if (i < n && (j === m || L[i + 1][j] >= L[i][j + 1])) out.push(['-', A[i++]]); else out.push(['+', B[j++]]); } return out; };
  function State(spec) { var s = this; this.spec = spec; this.files = {}; Object.keys(spec.files || {}).forEach(function (k) { s.files[k] = spec.files[k].replace(/\s+$/, '') + '\n'; }); this.first = Object.assign({}, this.files); this.log = []; this.said = []; this.queue = []; this.wait = null; this.answers0 = {}; this.marks = {}; this.undos = 0; this.freshes = 0; this.saves = []; this.last = null; this.all = 0; this.T = []; this.hid = null; }
  var S = State.prototype;
  S.has = function (id) { var f = this.fact(id); return this.said.some(function (t) { return has(f, t); }); };
  S.fact = function (id) { var f = (this.spec.facts || []).find(function (x) { return x.id === id; }); if (!f) throw Error('no fact ' + id); return f; };
  S.test = function () { this.T = D.runFiles(this.files).T; return this.T; };
  S.send = function (t) {
    if (this.wait) throw Error('The agent is waiting for your answer first.'); t = t.trim(); if (!t) return; var s = this; this.said.push(t); this.all++; this.saves.push([Object.assign({}, this.files), this.all]); this.log.push(['you', t]);
    var b = { text: t, n: this.said.length, all: this.all, has: function (id) { return s.has(id); }, now: function (id) { return has(s.fact(id), t); }, file: function (n) { return s.files[n]; }, mark: this.marks }; this.queue = this.spec.run(b, this).slice(); this.go(); return this;
  };
  S.go = function () {
    var s = this, x; while (!this.wait && (x = this.queue.shift())) {
      var k = x[0]; if (k === 'edit') { var old = this.files[x[1]] || '', nw = typeof x[2] === 'function' ? x[2](old, this) : x[2]; nw = nw.replace(/\s+$/, '') + '\n'; this.files[x[1]] = nw; this.last = x[1]; this.log.push(['edit', x[1], D.lines(old, nw), x[3]]); }
      else if (k === 'cut') { delete this.files[x[1]]; this.log.push(['cmd', 'rm ' + x[1], '']); } else if (k === 'test') { this.test(); this.log.push(['test', this.T, x[1]]); }
      else if (k === 'mark') this.marks[x[1]] = 1; else if (k === 'if') this.queue = (x[1](this) ? x[2] : x[3] || []).concat(this.queue);
      else if (k === 'ask' || k === 'pick') { this.wait = x; this.log.push(x); } else this.log.push(x);
    }
    if (!this.wait && this.spec.hidden) { var r = D.runFiles(this.files, this.spec.hidden), own = D.runFiles(this.files).T.length; this.hid = r.T.slice(r.err ? 0 : own); }
    if (this.on) this.on();
  };
  S.answer = function (v) { var x = this.wait; if (!x) throw Error('The agent isn\'t waiting for anything.'); var next; if (x[0] === 'ask') { if (typeof v !== 'boolean') throw Error('yes or no?'); next = v ? x[3].yes : x[3].no; this.log.push(['you', v ? x[3].a || 'Allow' : x[3].b || 'Refuse', 1]); } else { if (!x[3][v]) throw Error('no answer ' + (v + 1)); next = x[3][v][1]; this.log.push(['you', x[3][v][0], 1]); if (x[3][v][2]) this.log.push(['why', x[3][v][2]]); } this.answers0[x[1]] = v; this.wait = null; this.queue = (next || []).concat(this.queue); this.go(); };
  S.undo = function () { var z = this.saves.pop(); if (!z) throw Error('There is nothing to undo.'); this.files = z[0]; this.wait = null; this.queue = []; this.undos++; this.said.pop(); this.T = []; this.hid = null; this.log.push(['note', 'You went back: the files are as they were before your last message, and the message is out of the conversation.']); if (this.on) this.on(); };
  S.fresh = function () { this.said = []; this.wait = null; this.queue = []; this.freshes++; this.log = [['note', 'A new session. The agent remembers nothing of the old one. The files are still there.']]; if (this.on) this.on(); };
  S.do = function (l) { l = l.trim(); if (l[0] === '>') this.send(l.slice(1)); else if (l === 'yes' || l === 'no') this.answer(l === 'yes'); else if (/^pick \d/.test(l)) this.answer(+l.slice(5) - 1); else if (l === 'undo') this.undo(); else if (l === 'fresh') this.fresh(); else throw Error('unknown line'); return this; };
  function helpers(s) { return { sent: s.all, n: s.said.length, has: function (i) { return s.has(i); }, T: s.T, ok: s.T.length > 0 && s.T.every(function (t) { return t.ok; }), hid: !!s.hid && s.hid.length > 0 && s.hid.every(function (t) { return t.ok; }), yes: function (i) { return s.answers0[i] === true; }, no: function (i) { return s.answers0[i] === false; }, picked: function (i) { return i in s.answers0 ? s.answers0[i] + 1 : 0; }, mark: function (i) { return !!s.marks[i]; }, undos: s.undos, fresh: s.freshes, file: function (n) { return s.files[n] || ''; }, changed: Object.keys(Object.assign({}, s.first, s.files)).filter(function (k) { return s.first[k] !== s.files[k]; }), waiting: !!s.wait, words: s.said.length ? s.said[s.said.length - 1].split(/\s+/).length : 0 }; }

  function view(host, s, spec) {
    var el = D.el, log = el('div', { class: 'ag-log', 'aria-live': 'polite' }), box = el('div', { class: 'ag' }), ta = el('textarea', { class: 'ag-in', rows: 4, 'aria-label': 'Your message to the agent', placeholder: 'Write your message to the agent' }), sendB = D.btn('Send', send, { class: 'btn small ag-send' }), chips = el('div', { class: 'ag-chips' }), tools = el('div', { class: 'ag-tools' }), side = el('div', { class: 'ag-side' }), cur = null, shown = 0, timer = 0, err = el('p', { class: 'ag-err', hidden: true }); ta.value = spec.start || '';
    function diff(L, max) { var out = [], skip = 0; L.forEach(function (x, i) { var near = false; for (var k = Math.max(0, i - 2); k <= Math.min(L.length - 1, i + 2); k++) if (L[k][0] !== ' ') near = true; if (!near) { skip++; return; } if (skip) { out.push(el('span', { class: 'gap', text: '  ···' })); skip = 0; } out.push(el('span', { class: x[0] === '+' ? 'add' : x[0] === '-' ? 'del' : '', text: x[0] + ' ' + x[1] })); }); return el('pre', { class: 'ag-diff' }, out); }
    function line(ic, t, note, cls) { return el('div', { class: 'ag-l ' + (cls || '') }, [el('i', { text: ic, 'aria-hidden': 'true' }), el('div', {}, [t, note ? el('small', { html: note }) : null])]); }
    function code(t) { return el('code', { text: t }); }
    function row(x) {
      var k = x[0]; if (k === 'you') return el('div', { class: 'ag-you' + (x[2] ? ' short' : ''), text: x[1] }); if (k === 'say') return el('div', { class: 'ag-say', html: x[1] }); if (k === 'plan') return el('div', { class: 'ag-plan' }, [el('b', { text: 'Plan' }), el('div', { html: x[1] })]); if (k === 'why') return el('div', { class: 'ag-why', html: x[1] }); if (k === 'note') return el('div', { class: 'ag-note', text: x[1] });
      if (k === 'read') return line('◦', el('span', {}, ['Read ', code(x[1])]), x[2]); if (k === 'find') return line('◦', el('span', {}, ['Search ', code(x[1])]), x[2]); if (k === 'cmd') return line('$', code(x[1]), null, 'cmd' + (x[3] ? ' bad' : '')).appendChild(el('pre', { text: x[2] || '' })).parentNode;
      if (k === 'edit') return el('div', { class: 'ag-l' }, [el('i', { text: '✎' }), el('div', {}, [el('span', {}, ['Edit ', code(x[1])]), x[3] ? el('small', { html: x[3] }) : null, diff(x[2])])]);
      if (k === 'test') { var bad = x[1].filter(function (t) { return !t.ok; }); return el('div', { class: 'ag-l' }, [el('i', { text: '$' }), el('div', {}, [code('npm test'), el('small', { class: bad.length ? 'no' : 'ok', text: bad.length ? bad.length + ' of ' + x[1].length + (x[1].length === 1 ? ' test failed' : ' tests failed') : x[1].length + (x[1].length === 1 ? ' test passed' : ' tests passed') }), el('ul', { class: 'ag-t' }, x[1].map(function (t) { return el('li', { class: t.ok ? 'ok' : 'no', text: (t.ok ? '✓ ' : '✗ ') + t.name + (t.ok ? '' : ': ' + t.err) }); }))])]); }
      if (k === 'ask') return el('div', { class: 'ag-ask' }, [el('b', { text: x[3].title || 'The agent asks you' }), /^\$ /.test(x[2]) ? el('pre', { text: x[2].slice(2) }) : el('div', { html: x[2] }), x[3].note ? el('small', { html: x[3].note }) : null]);
      if (k === 'pick') return el('div', { class: 'ag-ask' }, [el('b', { text: 'The agent has a question' }), el('div', { html: x[2] })]); return el('div');
    }
    function answers() { var x = s.wait; if (!x) return null; return el('div', { class: 'ag-ans' }, x[0] === 'ask' ? [D.btn(x[3].a || 'Allow', function () { act(function () { s.answer(true); }); }, { class: 'btn small yes' }), D.btn(x[3].b || 'Refuse', function () { act(function () { s.answer(false); }); }, { class: 'btn small no' })] : x[3].map(function (o, i) { return el('button', { type: 'button', class: 'dk-opt', html: o[0], onclick: function () { act(function () { s.answer(i); }); } }); })); }
    function act(f) { err.hidden = true; try { f(); } catch (e) { err.textContent = e.message; err.hidden = false; } draw(true); }
    function send() { var t = ta.value; if (!t.trim()) { ta.focus(); return; } act(function () { s.send(t); ta.value = ''; }); }
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(); } });
    function panel() {
      var names = Object.keys(s.files), ch = helpers(s).changed; if (!cur || !(cur in s.files)) cur = s.last in s.files ? s.last : names[0]; if (!names.length) return; var L = D.lines(s.first[cur] || '', s.files[cur]);
      side.replaceChildren(el('div', { class: 'ag-tabs', role: 'group', 'aria-label': 'Files' }, names.map(function (n) { return el('button', { type: 'button', class: 'ag-tab' + (n === cur ? ' on' : ''), 'aria-pressed': String(n === cur), text: n + (ch.indexOf(n) >= 0 ? ' ●' : ''), onclick: function () { cur = n; panel(); } }); })), el('pre', { class: 'ag-file' }, L.map(function (x) { return el('span', { class: x[0] === '+' ? 'add' : x[0] === '-' ? 'del' : '', text: (ch.length ? x[0] + ' ' : '') + x[1] || ' ' }); })));
      if (s.hid && s.all) { side.appendChild(el('div', { class: 'ag-hid' }, [el('b', { text: spec.hiddenName || 'Afterwards, Mara tries it out' }), el('ul', { class: 'ag-t' }, s.hid.map(function (t) { return el('li', { class: t.ok ? 'ok' : 'no', text: (t.ok ? '✓ ' : '✗ ') + t.name + (t.ok ? '' : ': ' + t.err) }); }))])); }
    }
    function draw(slow) {
      clearTimeout(timer); if (shown > s.log.length) { shown = 0; log.replaceChildren(); } var an = log.querySelector('.ag-ans'); if (an) an.remove(); var live = root.matchMedia && !matchMedia('(prefers-reduced-motion: reduce)').matches && slow;
      (function next() { if (shown < s.log.length) { log.appendChild(row(s.log[shown++])); log.scrollTop = 1e7; if (live) { timer = setTimeout(next, 260); return; } return next(); } var a = answers(); if (a && !log.querySelector('.ag-ans')) { log.appendChild(a); log.scrollTop = 1e7; } })();
      if (!s.log.length) { log.replaceChildren(el('div', { class: 'ag-note', text: 'The agent is ready. It knows nothing yet except the files.' })); } else { var n0 = log.querySelector('.ag-note'); if (n0 && log.firstChild === n0 && s.log[0][0] !== 'note') n0.remove(); }
      sendB.disabled = ta.disabled = !!s.wait; undoB.disabled = !s.saves.length; panel();
    }
    var undoB = D.btn('Undo last round', function () { act(function () { s.undo(); }); }), freshB = D.btn('New session', function () { act(function () { s.fresh(); }); });
    var pool = (spec.hide ? [] : (spec.facts || []).filter(function (f) { return f.say; }).map(function (f) { return f.say; })).concat(spec.extra || []).sort(function (a, b) { return D.mixOf(a) - D.mixOf(b); }); pool.forEach(function (t) { chips.appendChild(el('button', { type: 'button', class: 'ag-chip', text: t, onclick: function () { if (ta.disabled) return; ta.value = (ta.value.trim() ? ta.value.trim() + ' ' : '') + t; ta.focus(); } })); });
    tools.appendChild(sendB); tools.appendChild(undoB); tools.appendChild(freshB);
    box.appendChild(el('div', { class: 'ag-main' }, [el('div', { class: 'ag-head' }, [el('b', { text: 'Practice agent' }), el('small', { text: 'a script for this exercise, not a real AI' })]), log, ta, tools, err, pool.length ? el('details', { class: 'ag-more' }, [el('summary', { text: 'Sentences you could use' }), chips]) : null])); box.appendChild(side); if (spec.task) host.appendChild(el('div', { class: 'ag-task', html: spec.task })); host.appendChild(box); draw();
    return { show: function () { ta.value = ''; draw(); } };
  }
  D.mixOf = function (t) { for (var h = 7, i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h % 9973; };
  D.kind('agent', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
})(typeof window !== 'undefined' ? window : globalThis);
