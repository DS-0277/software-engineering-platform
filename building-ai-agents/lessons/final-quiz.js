/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation)
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter }); }


  // Before the app starts, the options of every question are rotated, always in the same way,
  // so that the right one lands in a spread-out position.
  function place(q) {
    if (q.placed) return;
    var n = q.options.length, h = 7, out = new Array(n);
    for (var i = 0; i < q.q.length; i++) h = (h * 31 + q.q.charCodeAt(i)) >>> 0;
    var want = (h >>> 5) % n;
    q.options.forEach(function (o, k) { out[(k + want - q.answer + n) % n] = o; });
    q.options = out; q.answer = want; q.placed = true;
  }
  all.forEach(place);
  (window.LESSONS || []).forEach(function (l) { (l.quiz || []).forEach(place); });

  window.FINAL_QUIZ = { title: 'Final Exam', summary: all.length + ' questions about the whole course. Pass with 70% or more.', questions: all };
})();
