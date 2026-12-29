/*
 * setup.js: joins the parts of the bench. Python is the course's language: every run finds the practice kit as the file spoke.py (made from engine/spoke.py by
 * tools/building-ai-agents-index.js). The JavaScript versions run in runner.js with the same kit (engine/kit.js) already there.
 */
(function () {
  'use strict';
  var run = window.runCode;
  window.runCode = function (code, tests, opts) { opts = Object.assign({}, opts); opts.files = Object.assign({ 'spoke.py': window.SPOKE_PY }, opts.files); return run(code, tests, opts); };
  // lines that show(), table() and bars() print are drawn, not written: "\u2063" + kind + " " + JSON ("+" when more follows)
  var rest = '';
  window.COURSE.renderLog = function (log) {
    var m = /^\u2063(\w+)([+ ])([\s\S]*)$/.exec(log.text || ''); if (!m) return null;
    rest += m[3]; if (m[2] === '+') return document.createDocumentFragment();
    var d; try { d = JSON.parse(rest); } catch (e) { d = null; } rest = ''; return d ? window.RUNVIEW.draw(m[1], d) : null;
  };
})();
