/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation)
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter }); }
  ask(1, 'A model predicts well which customers will leave. What does this tell you about stopping them?', ['What to change, namely the strongest predictor', 'Nothing yet, because a good sign need not be a cause', 'That they can\'t be stopped', 'That the hotline should be closed'], 1, 'Prediction and cause need different proof.');
  ask(1, 'Which request is about a cause?', ['"How many orders came in on Monday?"', '"Which subscribers will leave next month?"', '"Would free delivery make people order more?"', '"Which shop had the most visitors?"'], 2, 'It asks what a change would do.');
  ask(1, 'When should you prefer a simple rule to a model?', ['When the data is large', 'When the rule is good enough for the decision', 'When the boss prefers it', 'Never'], 1, 'A rule is cheaper to build, to explain and to look after.');
  ask(2, 'You delete the cell that made a variable. When does the variable disappear?', ['At once', 'When you save', 'When the memory is restarted', 'Never'], 2, 'Page and memory are separate.');
  ask(2, 'What is the main reason for a fixed seed?', ['Better results', 'Others can repeat your result exactly', 'Faster code', 'Truly random numbers'], 1, 'It makes a result repeatable, not right.');
  ask(2, 'Which file makes a Python setup repeatable down to the last version?', ['<code>README.md</code>', '<code>.gitignore</code>', '<code>requirements.txt</code> with only names in it', '<code>uv.lock</code>'], 3, 'A list of names without versions installs whatever is newest today.');
  ask(3, 'A table has the shape (365, 24): days and hours. What does <code>mean(axis=0)</code> give?', ['365 daily means', '24 hourly means', 'One number', 'An error'], 1, 'The days are folded up, the hours remain.');
  ask(3, '<code>a</code> has the shape (50,), <code>b</code> the shape (50, 1). What is the danger in <code>a - b</code>?', ['An error stops the notebook', 'The result is rounded', 'It silently becomes a table of 50 by 50', 'b is changed'], 2, 'Broadcasting combines every value with every value.');
  ask(3, 'You change <code>part = a[:10]</code> with <code>part[0] = 0</code>. What about <code>a</code>?', ['Its first value is 0 as well', 'It stays the same', 'It becomes shorter', 'It becomes a list'], 0, 'A slice is a window into the same array.');
  ask(3, 'Which operator multiplies place by place and adds up?', ['<code>*</code>', '<code>+</code>', '<code>@</code>', '<code>**</code>'], 2, 'It is the dot product, and the prediction of every linear model.');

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
