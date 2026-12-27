/*
 * cells.js: the code in the lesson texts. Every block was run while the course was built, and its real output stands below it.
 * "Change it" turns a block into an editor; a run first repeats the earlier blocks of the lesson, so that everything it needs is there.
 */
(function () {
  'use strict';
  var D = window.DESK, el = D.el, K = window.EXAMPLE_KINDS = window.EXAMPLE_KINDS || {};
  function lessonOf(ex) { return (window.LESSONS || []).find(function (l) { return l.sections.some(function (s) { return (s.examples || []).indexOf(ex) >= 0; }); }); }
  function put(box, L) { box.replaceChildren(); L.forEach(function (o) { box.appendChild(window.NOTEBOOK.output(o)); }); }
  function small(t, f, o) { return D.btn(t, f, o); }
  K.cell = function (ex) {
    var r = ex.lang === 'r', runs = !!ex.out, box = el('div', { class: 'ds-cell' }), code = el('div', { class: 'ds-code' }), out = el('div', { class: 'nb-out', 'aria-live': 'polite' }), bar = el('div', { class: 'ds-bar' }), note = el('span', { class: 'nb-state', role: 'status' }), ed = null, go, back;
    if (ex.caption) box.appendChild(el('div', { class: 'ds-cap', html: ex.caption }));
    function still() { var pre = el('pre'); pre.innerHTML = window.highlightCode(ex.code, r ? 'python' : ex.lang); code.replaceChildren(el('div', { class: 'static-code' }, [pre])); }
    still(); box.appendChild(code); box.appendChild(bar); box.appendChild(out); put(out, ex.out || []);
    bar.appendChild(small('Copy', function () { var b = this; if (navigator.clipboard) navigator.clipboard.writeText(ed ? ed.getValue() : ex.code); b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1200); }));
    if (runs) {
      go = small('Change it', function () { if (!ed) { code.replaceChildren(); ed = window.createEditor(code, { lang: 'python', value: ex.code, minLines: 2, maxLines: 30, label: 'Example code', onRun: run }); go.textContent = '\u25b6 Run'; go.classList.add('run'); back.hidden = false; window.KERNEL.warm(r ? 'r' : 'py'); ed.focus(); } else run(); });
      back = small('Back to the original', function () { ed = null; still(); put(out, ex.out); go.textContent = 'Change it'; go.classList.remove('run'); back.hidden = true; }, { hidden: true }); bar.appendChild(go); bar.appendChild(back); bar.appendChild(note);
    }
    function run() {
      if (go.disabled) return; var l = lessonOf(ex), before = []; if (l) l.sections.some(function (s) { return (s.examples || []).some(function (x) { if (x === ex) return true; if (x.out && x.lang === ex.lang) before.push(x.code); return false; }); });
      go.disabled = true; var off = window.KERNEL.on(function (s) { note.textContent = s; }); note.textContent = 'Waiting\u2026';
      window.KERNEL.run({ lang: r ? 'r' : 'py', nb: 'learn-' + (l ? l.id : '') + ex.lang, fresh: true, cells: before.concat(ed.getValue()).map(function (c, i) { return { i: i, code: c }; }), checks: [] }).then(function (x) { put(out, x.cells[x.cells.length - 1].out); }, function (e) { put(out, [{ k: 'err', v: e.message }]); }).then(function () { off(); note.textContent = ''; go.disabled = false; });
    }
    // the block moves to its place in the text once the card stands
    queueMicrotask(function () { var card = box.parentNode, i = card && [].indexOf.call(card.querySelectorAll(':scope > .ds-cell, .prose .ds-cell'), box), slot = card && card.querySelector('.ds-slot:empty'); if (slot && i >= 0) slot.appendChild(box); });
    return box;
  };
})();
