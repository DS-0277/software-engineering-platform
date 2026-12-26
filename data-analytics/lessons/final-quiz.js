/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation)
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter }); }
  ask(1, '"How many ferns should we order for August?" What kind of question is this?', ['Descriptive', 'Diagnostic', 'Predictive', 'Prescriptive'], 3, 'It asks what to do. A forecast is needed on the way, but the answer is an order.');
  ask(1, 'Who keeps the pipelines running that bring data from the shops into the analysis database?', ['The data analyst', 'The data engineer', 'The data scientist', 'The stakeholder'], 1, 'Collecting and moving data reliably is data engineering.');
  ask(1, 'The parts of a total add up to less than the total itself. What do you check first?', ['Whether the chart starts at zero', 'Whether some rows belong to a group that you didn\'t list, or to none', 'Whether the computer is fast enough', 'Whether the numbers are formatted as dollars'], 1, 'Missing or misspelled group names are the usual reason.');
  ask(2, 'Which question can be answered with data as it stands?', ['"Are our customers happy?"', '"How is Online doing?"', '"Did more than 5% of the online orders from April to June 2026 come back, compared with 4% a year earlier?"', '"What about the returns?"'], 2, 'Measure, group, time and comparison are all named.');
  ask(2, 'Somebody asks for a weekly table with 40 columns. What do you ask first?', ['"Which colours would you like?"', '"What will you decide with it?"', '"Why don\'t you do it yourself?"', '"Can I have more time?"'], 1, 'The decision shows what is really needed, and it is usually much less.');
  ask(2, 'Sales = orders × average amount of an order. Orders are up by 10% and sales are flat. What happened to the average amount?', ['It rose by 10%', 'It stayed the same', 'It fell by about 9%', 'It can\'t be said'], 2, '1 / 1.10 = 0.91, so about 9% less.');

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
