/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation)
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter }); }
  ask(1, 'What does SDLC stand for?', ['Software development life cycle', 'Secure data and logic control', 'System design and launch checklist', 'Software delivery and license contract'], 0, 'The whole life of a product, from the first idea to the end.');
  ask(1, 'Which statement about the six phases is true?', ['Every team goes through them exactly once', 'Only large companies need them', 'Nearly every team does all six kinds of work, but in steps of very different size', 'Testing can be left out if the code is good'], 2, 'The size of the steps is the difference between ways of working.');
  ask(1, 'Which mistake gets most expensive if it\'s found late?', ['A wrong word on a button', 'A wrong idea of who uses the product, because very much is built on it', 'A logo in the wrong place', 'A reminder that comes an hour early'], 1, 'What counts is how much has been built on top.');
  ask(2, 'In which model does every step of the design have its own test level?', ['Spiral', 'V-model', 'Code and fix', 'Waterfall'], 1, 'The left side goes down, the right side checks it.');
  ask(2, 'What is special about the spiral model?', ['Every round begins with the greatest risk', 'It has no end', 'It\'s made for beginners', 'There are no prototypes in it'], 0, 'Barry Boehm described it in 1986.');
  ask(2, '"First sending photos, finished. Then booking, finished." What is that?', ['Iterative', 'Incremental', 'Waterfall', 'Code and fix'], 1, 'Finished parts are added. Iterative means doing the whole again, better.');
  ask(3, 'What is a good must when choosing a tool?', ['"It should be modern"', '"The front desk works on for four hours without internet"', '"Everybody uses it"', '"It should be good"'], 1, 'A must can rule something out.');
  ask(3, 'What does the picture of the "three coins" say?', ['Every tool should cost at most three dollars', 'A team should have three languages', 'You can only stand a few new, unproven things at once, so spend them where the product is special', 'Every decision needs three votes'], 2, 'The rest may be boring.');
  ask(3, 'A tool is free, but needs six hours of care a month. What does it cost?', ['Nothing', 'Six hours of somebody\'s time, every month, for years', 'Only the electricity', 'That can\'t be known'], 1, 'People\'s time is usually the largest part.');
  ask(3, 'Which decision is a one-way door?', ['The tool for formatting code', 'The colour of a button', 'The way in which 40,000 customers sign in', 'The program for drawing sketches'], 2, 'Every single account would have to move.');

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
