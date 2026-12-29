/*
 * languages.js: a course whose code can be read, written and checked in two languages.
 *
 * The first language in window.COURSE.languages is the default; the learner's choice is remembered.
 * The lesson files in lessons/ hold the words and the JavaScript. Next to them, one file per lesson says
 * what is different in Python:
 *
 *   window.PY_LESSON('lesson-id', {
 *     text:     [['stopReason', 'stop_reason'], ...],     // words that change anywhere in the lesson's text
 *     examples: [py`...`, ...],                           // one per example, in the order they appear
 *     tasks:    { 'task-id': { instructions, hint, starter, solution, demo, tests } }
 *   });                                                    // demo: lines added under both starter and solution
 *
 * Choosing a language puts its words and code into window.LESSONS, its settings into window.COURSE and its
 * engine behind window.runCode, so app.js draws the page as it would for a course in one language.
 *
 * Load order: runner.js, then <script>window.runJs = window.runCode;</script>, python/sandbox.js,
 * python/pyrunner.js, languages.js, the lessons, the PY_LESSON files, app.js.
 */
(function () {
  'use strict';
  var COURSE = window.COURSE;
  var twins = {}, swaps = null, current = null;
  var engines = { python: window.runCode, js: window.runJs };
  var KEY = COURSE.storeKey + '.language';

  // Code as py`...`: backslashes stay exactly as typed (like String.raw), and \${ becomes ${.
  window.py = function () {
    return String.raw.apply(null, arguments).replace(/\\\$\{/g, '${').replace(/\\`/g, '`').replace(/^\n/, '').replace(/\s+$/, '');
  };
  window.PY_LESSON = function (id, twin) { twins[id] = twin; };

  function isCode(task) { return !task.kind || task.kind === 'code'; }
  function tasksOf(lesson) { return (lesson.exercises || []).concat(lesson.project || []); }

  // one pass over the text, longest words first, so a replacement is never replaced again
  function rewriter(pairs) {
    var map = {};
    pairs.forEach(function (p) { map[p[0]] = p[1]; });
    var words = Object.keys(map).sort(function (a, b) { return b.length - a.length; });
    if (!words.length) return function (s) { return s; };
    var re = new RegExp(words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g');
    return function (s) { return s.replace(re, function (w) { return map[w]; }); };
  }

  // every place where the two languages differ: [object, key, { js, python }]
  function findSwaps() {
    var out = [];
    function swap(obj, key, python) { if (obj[key] !== python) out.push([obj, key, { js: obj[key], python: python }]); }
    function words(o, rewrite, skip) {
      Object.keys(o).forEach(function (k) {
        var v = o[k];
        if (k.charAt(0) === '_' || k === 'id' || skip.indexOf(k) >= 0) return;
        if (typeof v === 'string') swap(o, k, rewrite(v));
        else if (v && typeof v === 'object') words(v, rewrite, skip);
      });
    }
    window.LESSONS.forEach(function (lesson) {
      var twin = twins[lesson.id];
      if (!twin) return;
      var rewrite = rewriter(twin.text || []);
      words(lesson, rewrite, ['examples', 'exercises', 'project']);
      tasksOf(lesson).forEach(function (task) {
        if (!isCode(task)) return words(task, rewrite, []);
        var t = twin.tasks[task.id];
        if (!t) return;
        var demo = t.demo ? '\n\n' + t.demo : '';
        swap(task, 'title', rewrite(task.title));
        swap(task, 'instructions', t.instructions);
        swap(task, 'hint', t.hint);
        swap(task, 'starter', t.starter + demo + '\n');
        swap(task, 'solution', t.solution + demo + '\n');
        swap(task, 'tests', t.tests);
      });
      var n = 0;
      lesson.sections.forEach(function (s) {
        (s.examples || []).forEach(function (ex) {
          swap(ex, 'code', twin.examples[n++]);
          if (ex.caption) swap(ex, 'caption', rewrite(ex.caption));
        });
      });
    });
    if (window.FINAL_QUIZ && twins.final) words(window.FINAL_QUIZ, rewriter(twins.final.text), []);
    return out;
  }

  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function known(id) { return COURSE.languages.some(function (l) { return l.id === id; }); }

  function use(id) {
    swaps = swaps || findSwaps();
    current = id;
    swaps.forEach(function (s) { s[0][s[1]] = s[2][id]; });
    COURSE.languages.forEach(function (l) { if (l.id === id) Object.assign(COURSE, l.course); });
    COURSE.lang = id;
    window.runCode = engines[id];
  }

  window.LANGUAGES = {
    start: function () { var id = saved(); use(known(id) ? id : COURSE.languages[0].id); },
    choose: function (id) {
      use(id);
      try { localStorage.setItem(KEY, id); } catch (e) { /* storage not available */ }
    },
    current: function () { return current; },
    engine: function () { return current === 'python' ? window.PY : null; },
    // saved code: JavaScript keeps the plain id (the course had only JavaScript first)
    draftKey: function (id) { return current === 'js' ? id : id + '@' + current; },
    // a name in the toy kit as this language writes it, for widgets: stopReason or stop_reason
    word: function (name) { return current === 'python' ? name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase() : name; }
  };
})();
