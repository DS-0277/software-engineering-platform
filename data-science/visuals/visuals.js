/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('four-kinds', 'Four questions, four kinds of proof', 'four-benches-3d', 'Four benches in the trial garden', 'Take the same seedlings to each bench, then see what happens when one bench is asked another bench\'s question.');
  v('project-loop', 'A project is a loop', 'project-loop', 'The project loop', 'Seven stations, what you hold in your hand at each, and the way back.');
  v('no-model-needed', 'The cheapest thing that works', 'model-rule-talk', 'Model, rule or talk?', 'Eight requests from Fern & Field. Take the cheapest step that would do.');
  v('trial-garden', 'The notebook in this page', 'tour-notebook', 'A short tour', 'Run the three cells from top to bottom. Then change something: another number, another column. You can\'t break anything.');
  // Chapter 2
  v('cells-memory', 'The page is not the memory', 'cells-3d', 'Cells on the potting table', 'The table is the page, the shelf behind it is the memory. Run the cells in order, then out of order.');
  v('long-errors', 'Read from the bottom', 'error-clinic', 'Error clinic', 'Six real error messages. Find out what each of them wants to tell you.');
  v('seeds-repeat', 'Random on demand', 'same-garden', 'Same seed, same garden', 'Run it twice: the same bed. Then change the seed, and another garden grows.');
  v('packages-versions', 'Why "it works on my computer" happens', 'what-goes-where', 'What goes where', 'Your computer, the environments, and the files that belong into the project folder.');
  // Chapter 3
  v('arrays', 'A tray, not a bag', 'tray-3d', 'The seed tray grid', 'From a bag of numbers to a tray with rows and columns.');
  v('picking-values', 'Three ways to pick', 'light-cells', 'Light up the cells', 'Choose an expression and guess which cells it picks, before you look.');
  v('whole-array', 'Infinity, and tiny errors', 'convert-sensors', 'Convert the sensors', 'The light sensor gives volts. Change the numbers in the formula and watch the whole day change.');
  v('along-axis', 'Which direction disappears?', 'fold-3d', 'Folding the tray', 'Fold the tray in both directions and see what is left.');
  v('broadcasting', 'The rule, from the right', 'shapes-fit', 'Will these shapes fit?', 'Choose two shapes. See how they line up, and what comes out.');
  v('random-numbers', 'Playing a question through', 'thousand-scoops', 'A thousand scoops', 'Change the size of the scoop and the share of red seeds. When do the bars get narrow?');
  v('linear-algebra', 'Arrows', 'arrows-3d', 'Arrows on the lawn', 'Add two arrows, measure one, and see what the dot product tells you.');
})();
