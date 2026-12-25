/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }

  // Chapter 1: Thinking in Algorithms
  v('what-is-dsa', 'Two words, one idea', 'two-ways-3d', 'Two ways to find a parcel', 'The same eight parcels, stored twice. Watch how many doors have to open.');
  v('python-you-need', 'What you should already know', 'python-page', 'The Python of this course on one page');
  v('counting-steps', 'Why not just use a stopwatch?', 'step-counter', 'The step counter', 'Use your own list. Look for the first item, the last item and one that is not there.');
  v('problem-to-plan', 'Five questions before the first line', 'plan-builder', 'The plan builder', 'Put the steps of a plan in order, then test the plan against strange inputs.');
  v('is-it-correct', 'A fact that never breaks', 'invariant-checker', 'The invariant checker', 'One loop is right, and one has a small mistake. Watch the invariant to catch it.');

  // Chapter 2: Big-O: How Cost Grows
  v('growth', 'The question behind Big-O', 'growth-hills-3d', 'The growth hills', 'Six algorithms get the same input. Make the input bigger and watch the towers.');
  v('reading-cost', 'Four patterns', 'cost-reader', 'The cost reader', 'Read each program and choose its Big-O. Then see the steps for real.');
  v('logarithms', 'Halving', 'halving-3d', 'Halving the pile', 'Sixteen parcels, one is the right one. Every question removes half of them.');
  v('memory-cost', 'Extra space', 'space-map', 'Time and space on one page');
  v('bounds', 'Three ways to ask', 'which-bound', 'Which bound is it?');
  v('measuring', 'Time it with growing inputs', 'timing-bench', 'The timing bench', 'Choose two programs and an input size. Where is the point at which the clever one wins?');
})();
