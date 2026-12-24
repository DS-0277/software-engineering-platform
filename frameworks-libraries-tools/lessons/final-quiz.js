// Frameworks, Libraries & Tools · final exam: the questions each chapter file adds to window.FW_FINAL (about five per chapter).

// Lessons are written with the right option first for easy authoring. Before the app starts, each
// question's options are rotated so the right answer lands in a stable, spread-out position (A to D).
(function () {
  function spot(q) {
    var s = q.q || q.id, h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h % q.options.length;
  }
  function place(q) {
    if (!q || !q.options || q.placed) return;
    var n = q.options.length, want = spot(q), shift = (want - q.answer + n) % n;
    var out = new Array(n);
    q.options.forEach(function (o, k) { out[(k + shift) % n] = o; });
    q.options = out; q.answer = want; q.placed = true;
  }
  (window.LESSONS || []).forEach(function (l) { (l.quiz || []).forEach(place); });
  // Chapter 26 also writes its choice exercises with the right option first
  (window.LESSONS || []).forEach(function (l) { if (l.id.indexOf('rn-') === 0) (l.exercises || []).forEach(function (x) { if (x.type === 'choice') place(x); }); });
  (window.FW_FINAL || []).forEach(place);
})();

window.FINAL_QUIZ = {
  title: 'Frameworks, Libraries & Tools final exam',
  summary: (window.FW_FINAL || []).length + ' questions from every chapter. Pass with 70% or more.',
  questions: window.FW_FINAL || []
};
