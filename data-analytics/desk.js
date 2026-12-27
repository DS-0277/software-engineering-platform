/*
 * desk.js: the frame around every tool of the Data Analytics course: goals with ticks, hint, solution, start again.
 *
 *   DESK.kinds[kind] = {
 *     build(spec) -> state                          a fresh state, also in Node; state.do(line) carries out one line of a solution, state.on = called after every change
 *     helpers(state) -> h                           what goals can ask: goals: [{ t, f: function (s, h) { ... }, keep }]
 *     view(host, state, spec, api) -> { show() }    draws the tool
 *   }
 *   spec: { kind, goals, ask: [{ q, options: [[text, why]], answer }], hint, solution: text (one step per line), text, done }
 *   spec.minutes shows a clock that the learner may start. Nothing is lost when it runs out.
 *   DESK.lab(name, spec) puts a tool into a lesson, EXERCISE_KINDS[kind] into an exercise.
 */
(function (root) {
  'use strict';
  var D = root.DESK = { kinds: {}, labs: {} }, doc = typeof document !== 'undefined' ? document : null;
  function el(t, a, kids) { var e = doc.createElement(t); Object.keys(a || {}).forEach(function (k) { var v = a[k]; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else if (v !== false && v !== undefined && v !== null) e.setAttribute(k, v === true ? '' : v); }); (kids || []).forEach(function (c) { if (c !== null && c !== undefined && c !== false) e.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); }); return e; }
  D.el = el; D.esc = function (s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  // long words may break after a dot or an underline
  D.ico = { undo: '\u21b6', redo: '\u21b7', down: '\u25be', up: '\u25b4', close: '\u00d7', add: '+' };

  /* questions about what the learner sees become goals too */
  D.asks = function (spec) { if (spec.ask && !spec.asked) { spec.asked = true; spec.goals = (spec.goals || []).concat(spec.ask.map(function (a, i) { return { t: a.q, ask: i, keep: true, f: function (s) { return !!((s.answers || {})[i] || s.free); } }; })); if (!spec.solution) spec.solution = ''; } return spec; };
  D.build = function (spec) { D.asks(spec); var K = D.kinds[spec.kind]; if (!K) throw Error('no tool ' + spec.kind); var s = K.build(spec); s.answers = {}; s.free = false; if (spec.play) D.play(s, spec.play); return s; };
  D.play = function (s, text, each) { if (s.play) return s.play(text || ''); String(text || '').split('\n').forEach(function (l) { if (!l.trim() || /^\s*#/.test(l)) return; try { s.do(l); } catch (e) { e.message = 'line "' + l.trim() + '": ' + e.message; throw e; } if (each) each(l); }); return s; };
  D.judge = function (s, spec, got) { var h = D.kinds[spec.kind].helpers(s); (spec.goals || []).forEach(function (g, i) { if (got[i] && !g.keep) return; var ok = false; try { ok = !!g.f(s, h); g.err = null; } catch (e) { g.err = e; } got[i] = ok; }); return got; };

  function clock(min, box) {
    var left = min * 60, t = 0, face = el('b', { text: min + ':00' }), note = el('span', { text: 'Start it when you begin to read.' }), btn = el('button', { type: 'button', class: 'btn small', text: 'Start the clock' });
    function stop() { clearInterval(t); t = 0; }
    function tick() { if (!box.isConnected) return stop(); left--; face.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); if (left <= 0) { stop(); btn.textContent = 'Once more'; note.textContent = 'Time is up. Go on in peace, and try it again in a few days.'; } }
    btn.addEventListener('click', function () { if (t) { stop(); btn.textContent = 'Go on'; note.textContent = 'Paused.'; return; } if (left <= 0) { left = min * 60; } btn.textContent = 'Pause'; note.textContent = 'Say aloud what you are doing.'; face.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); t = setInterval(tick, 1000); });
    return el('div', { class: 'dk-clock' }, [face, btn, note]);
  }

  D.mount = function (host, spec, ui) {
    ui = ui || {}; D.asks(spec); var K = D.kinds[spec.kind], box = el('div', { class: 'dk dk-' + spec.kind }), goals = el('ul', { class: 'dk-goals' }), stage = el('div', { class: 'dk-stage' }), msg = el('div', { class: 'dk-msg', 'aria-live': 'polite', hidden: true }), foot = el('div', { class: 'dk-foot' }), state, got = [], api = { spec: spec }, won = false, sure = false, view, timer = 0; host.appendChild(box);
    function say(cls, html) { msg.className = 'dk-msg ' + cls; msg.innerHTML = html; msg.hidden = !html; }
    function question(i) { var a = spec.ask[i], why = el('div', { class: 'dk-why', hidden: true }), row = el('div', { class: 'dk-opts' }); a.options.forEach(function (o, k) { row.appendChild(el('button', { type: 'button', class: 'dk-opt', html: o[0], onclick: function () { var ok = k === a.answer; [].forEach.call(row.children, function (b, n) { b.classList.toggle('yes', ok && n === k); b.classList.toggle('no', !ok && n === k); }); why.hidden = false; why.className = 'dk-why ' + (ok ? 'good' : 'bad'); why.innerHTML = (ok ? '<b>Right.</b> ' : '<b>Not this one.</b> ') + o[1]; if (ok) { state.answers[i] = true; judge(); } } })); }); return el('div', {}, [row, why]); }
    if (spec.goals && spec.goals.length) { spec.goals.forEach(function (g) { goals.appendChild(el('li', {}, [el('i'), el('div', {}, [el('span', { html: g.t }), g.ask === undefined ? null : question(g.ask)])])); }); box.appendChild(goals); }
    if (spec.minutes) box.insertBefore(clock(spec.minutes, box), box.firstChild);
    box.appendChild(stage); box.appendChild(msg); if ((spec.goals && spec.goals.length) || spec.hint) box.appendChild(foot);
    function judge() { timer = 0; D.judge(state, spec, got); got.forEach(function (g, i) { if (goals.children[i]) goals.children[i].className = g ? 'ok' : ''; }); if (got.length && got.every(Boolean) && !won) { won = true; if (ui.markDone && !state.free) ui.markDone(); say('good', '<b>' + (state.free ? 'This is one way to do it.' : 'All goals reached.') + '</b> ' + (spec.done || '')); if (ui.successLink && !state.free) { var l = ui.successLink(); if (l) msg.appendChild(l); } } }
    function reset() { state = api.state = D.build(spec); state.on = function () { if (!timer) timer = setTimeout(judge, 60); }; got = (spec.goals || []).map(function () { return false; }); won = false; goals.querySelectorAll('.dk-opt').forEach(function (b) { b.classList.remove('yes', 'no'); }); goals.querySelectorAll('.dk-why').forEach(function (w) { w.hidden = true; }); say('', ''); stage.replaceChildren(); view = api.view = K.view(stage, state, spec, api); judge(); }
    api.reset = reset; api.judge = judge; api.say = say; api.solve = function () { reset(); state.free = true; D.play(state, spec.solution); if (view && view.show) view.show(); judge(); };
    if (spec.hint) foot.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Hint', onclick: function () { say('hint', '<b>Hint.</b> ' + spec.hint); } }));
    if (spec.solution !== undefined && spec.goals && spec.goals.length) foot.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Show solution', onclick: function () { if (!sure) { sure = true; say('hint', 'This starts again and does every step for you. Press <b>Show solution</b> once more to see it.'); return; } sure = false; api.solve(); var steps = String(spec.solution).trim(); if (steps) { var p = el('details', { class: 'dk-steps' }, [el('summary', { text: 'What was done, step by step' }), el('pre', { text: steps.split('\n').filter(function (l) { return !/^\s*#/.test(l); }).join('\n') })]); msg.appendChild(p); } } }));
    foot.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: reset })); reset(); return api;
  };
  // tools are built when they come near the screen
  D.lazy = function (host, spec, ui) { var box = el('div', { class: 'dk-wait', style: 'min-height:' + ((spec.h || 380) + 160) + 'px' }), done = false, go = function () { if (done) return; done = true; box.remove(); D.last = D.mount(host, spec, ui); }; host.appendChild(box); if (!root.IntersectionObserver) return go(); var io = new IntersectionObserver(function (E) { if (E.some(function (e) { return e.isIntersecting; })) { io.disconnect(); go(); } }, { rootMargin: '500px' }); io.observe(box); };
  D.lab = function (name, spec) { D.labs[name] = spec; if (root.VIS) root.VIS.widgets[name] = function (host) { if (spec.text) host.appendChild(el('div', { class: 'dk-text', html: spec.text })); D.lazy(host, spec); }; };
  var X = root.EXERCISE_KINDS = root.EXERCISE_KINDS || {}; D.kind = function (name, K) { D.kinds[name] = K; X[name] = function (ex, body, ui) { return D.lazy(body, ex, ui); }; };

  /* small shared parts */
  D.btn = function (t, f, o) { return el('button', Object.assign({ type: 'button', class: 'btn small', text: t, onclick: f }, o)); };
  D.select = function (L, v, f, o) { var e = el('select', Object.assign({ class: 'dk-sel', onchange: function () { f(e.value); } }, o)); L.forEach(function (x) { var p = Array.isArray(x) ? x : [x, x]; e.appendChild(el('option', { value: p[0], text: p[1], selected: p[0] === v })); }); return e; };
  D.input = function (v, f, o) { var e = el('input', Object.assign({ class: 'dk-inp', type: 'text', value: v, onchange: function () { f(e.value); }, onkeydown: function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); e.blur(); } } }, o)); return e; };
  // a small window beside a button, closed by a click elsewhere or Escape
  D.pop = function (at, kids, o) { D.closePop(); var p = el('div', { class: 'dk-pop', role: 'dialog' }, kids), host = at.closest('.dk') || doc.body; host.appendChild(p); var r = at.getBoundingClientRect(), b = host.getBoundingClientRect(), w = Math.min((o && o.w) || 280, b.width - 16); p.style.width = w + 'px'; p.style.left = Math.max(8, Math.min(b.width - w - 8, r.left - b.left)) + 'px'; p.style.top = (r.bottom - b.top + 6) + 'px'; D.popup = p; var out = function (e) { if (p.contains(e.target) || at.contains(e.target)) return; D.closePop(); }, key = function (e) { if (e.key === 'Escape') { D.closePop(); at.focus(); } }; setTimeout(function () { doc.addEventListener('pointerdown', out, true); }, 0); p.addEventListener('keydown', key); p.end = function () { doc.removeEventListener('pointerdown', out, true); p.remove(); }; return p; };
  D.closePop = function () { if (D.popup) { D.popup.end(); D.popup = null; } };
  D.save = function (name, data, type) { var a = el('a', { href: URL.createObjectURL(new Blob([data], { type: type || 'text/plain' })), download: name }); doc.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
