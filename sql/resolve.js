/*
 * resolve.js: gets the lessons ready for the engine the learner picked.
 *
 * Where SQLite and PostgreSQL need different SQL, a lesson gives both:
 *   starter: { sqlite: '...', postgres: '...' }
 * Any value shaped like that (anywhere in a lesson) becomes the one for the
 * current engine. Exercises that differ get their own id on PostgreSQL
 * ('id@pg'), so saved code for one engine never lands in the other.
 * In checks, expectSolution(opts) compares the learner's result with the
 * task's own solution. It also copies each lesson's practice database (lesson.db) down to its
 * examples, exercises and project, unless they name their own.
 *
 * Loaded after the lessons and before ../app.js. tests/verify-sql.js uses it too.
 */
function __sqlResolve(lessons, finalQuiz, engine) {
  'use strict';
  function isVariant(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    var k = Object.keys(v);
    return k.length > 0 && k.every(function (x) { return x === 'sqlite' || x === 'postgres'; });
  }
  // a plain { } object (works across realms, e.g. lessons loaded in a Node vm context)
  function isPlain(v) { var p = Object.getPrototypeOf(v); return p === null || Object.getPrototypeOf(p) === null; }
  var touched = false;
  function pick(v) {
    if (isVariant(v)) { touched = true; return v[engine] !== undefined ? v[engine] : v.sqlite; }
    if (Array.isArray(v)) return v.map(pick);
    if (v && typeof v === 'object' && isPlain(v)) {
      Object.keys(v).forEach(function (k) { v[k] = pick(v[k]); });
    }
    return v;
  }
  function task(t, db) {
    if (!t) return;
    touched = false;
    pick(t);
    if (touched && engine === 'postgres') t.id = t.id + '@pg';
    if (!t.db) t.db = db;
    // expectSolution(opts) in the checks = expect(<this task's solution>, opts)
    if (typeof t.tests === 'string' && typeof t.solution === 'string') {
      var ref = 'expect(' + JSON.stringify(t.solution) + ', ';
      t.tests = t.tests.replace(/expectSolution\(/g, function () { return ref; });
    }
  }
  lessons.forEach(function (l) {
    var db = l.db || 'bookshop';
    (l.sections || []).forEach(function (s) {
      pick(s);
      // an example marked only: 'postgres' (or 'sqlite') is shown on that engine only
      if (s.examples) s.examples = s.examples.filter(function (ex) { return !ex.only || ex.only === engine; });
      (s.examples || []).forEach(function (ex) { if (!ex.db) ex.db = s.db || db; });
    });
    ['summary', 'title', 'mistakes', 'recap', 'quiz'].forEach(function (k) { if (l[k] !== undefined) l[k] = pick(l[k]); });
    (l.exercises || []).forEach(function (ex) { task(ex, db); });
    task(l.project, db);
  });
  if (finalQuiz) pick(finalQuiz);
  return lessons;
}
if (typeof window !== 'undefined' && window.LESSONS) __sqlResolve(window.LESSONS, window.FINAL_QUIZ, window.SQL_ENGINE || 'sqlite');
