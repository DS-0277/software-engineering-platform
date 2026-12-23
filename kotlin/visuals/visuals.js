/*
 * Which visual appears where in the Kotlin course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }

  // Chapter 1: Getting Started
  v('kt-start', 'One language, five targets', 'kt-targets', 'Where Kotlin runs');
  v('first-program', 'println and print', 'first-lab', 'Change it, break it', 'Pick another word in the yellow boxes and watch what the program does.');
  v('val-var', 'val fixes the name', 'two-jars-3d', 'The sealed jar and the open jar', 'Three short scenes: a val, a var, and a val that holds a list.');
  v('numbers', 'Overflow', 'overflow-dial', 'The overflow dial', 'Count up until the number runs out of bits.');
  v('strings', 'The functions you will use most', 'string-toolbox', 'Strings on one page');
  v('compiler-errors', 'The messages you will meet first', 'error-clinic', 'The error clinic', 'Four programs that will not compile. Read each message and choose the treatment.');
  v('how-it-runs', 'What the compiler does', 'compiler-workshop-3d', 'The compiler workshop', 'Follow a file through the stages, then see where two broken files stop.');
})();
