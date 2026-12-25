/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation, program): a program is shown
 * under the question, and tests/verify-dsa.js runs it and compares what it prints with the right option.
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain, code) {
    if (code) q += '<pre class="kl-code">' + (window.highlightCode ? window.highlightCode(code, 'python') : code) + '</pre>';
    all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter, run: code });
  }
  ask(1, 'Why does this course count steps and not seconds?', ['Seconds are too short to measure', 'The number of steps does not depend on the computer', 'Steps are always smaller than seconds', 'Python cannot measure time'], 1, 'The same code takes different times on different machines, but it always does the same work.');
  ask(1, 'A loop of n rounds contains another loop of n rounds. How often does the inner line run?', ['2 × n times', 'n + 2 times', 'n × n times', 'n times'], 2, 'Loops inside loops multiply. Loops one after the other add.');
  ask(1, 'What is a loop invariant?', ['A fact that is true at the start of every round', 'A variable that may not change', 'The number of rounds', 'A test that runs once at the end'], 0, 'When the last round is over, the fact is still true, and it tells you that the answer is right.');
  ask(1, 'You wrote a fast version of a function. What is the best way to look for mistakes in it?', ['Run it once with a big list', 'Read it aloud', 'Make it even faster', 'Compare it with a slow, simple version on many small random inputs'], 3, 'A disagreement gives you a mistake and a tiny example of it at the same time.');
  ask(2, 'Which list is ordered from the slowest growth to the fastest?', ['<code>O(n)</code>, <code>O(log n)</code>, <code>O(n²)</code>', '<code>O(1)</code>, <code>O(n log n)</code>, <code>O(n)</code>', '<code>O(log n)</code>, <code>O(n log n)</code>, <code>O(n²)</code>', '<code>O(2ⁿ)</code>, <code>O(n²)</code>, <code>O(n)</code>'], 2, 'Logarithmic, then a little more than linear, then quadratic.');
  ask(2, 'What does this program print?', ['4', '7', 'None', '2'], 0, 'It prints 4, the first item that appears twice. count is a hidden loop, so the worst case is O(n²).', py`
def f(items):
    for x in items:
        if items.count(x) > 1:
            return x

print(f([4, 7, 4, 7]))
`);
  ask(2, 'A search that halves needs 20 steps for a million items. How many for 4 million?', ['80', '40', '21', '22'], 3, 'Four times as many items are two doublings, so two more steps.');
  ask(2, '<code>append</code> on a dynamic array is amortized <code>O(1)</code>. What does that mean?', ['A single append can be slow, but many appends together cost a constant amount each', 'Every append takes the same time', 'Appends are only quick for small lists', 'The average over random lists is constant'], 0, 'Moving to a bigger place is expensive but rare.');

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
