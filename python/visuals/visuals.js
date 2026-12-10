/*
 * Which picture or widget appears where in the Python course.
 *   lesson: lesson id        after: the start of a section heading
 *   kind:   'widget' (interactive) or 'diagram' (a picture)
 */
(function () {
  function w(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  function d(lesson, after, name, title, caption) { VIS.list.push({ lesson: lesson, after: after, kind: 'diagram', name: name, title: title, caption: caption }); }

  // Chapter 1: Python Basics
  d('start', 'How Python runs', 'py-run-flow', 'From your file to the result', 'The parser checks the grammar first, then the Python virtual machine runs simple bytecode steps.');
  d('start', 'Indentation matters', 'py-indent-blocks', 'Indentation makes blocks', 'Lines with the same indentation belong to the same block.');
  w('variables', 'Names are tags', 'name-tags', 'Step through: names and objects', 'Press <b>Next step</b> and watch where each name points.');
  w('variables', 'The basic data types', 'py-types-sorter', 'Sort the values by type');
  w('numbers', 'Floor division', 'divmod-sweets', 'Share the sweets: // and %', 'Move the sliders. <code>//</code> is how many each child gets, <code>%</code> is what is left over.');
  d('numbers', 'The 0.1 + 0.2', 'py-float-binary', 'Why 0.1 + 0.2 is not exactly 0.3');
  d('strings', 'Indexing', 'py-str-index', 'Every character has two addresses', 'Count from 0 at the front, or from -1 at the back.');
  w('strings', 'Slicing', 'slice-lab', 'The slice lab', 'Change the numbers and watch which characters are picked. Leave a box empty to use the default.');
  w('input-format', 'Format specs', 'format-lab', 'The format lab');
  d('conditions', 'if, elif and else', 'py-if-flow', 'if / elif / else is a chain of questions');
  w('conditions', 'Truthy and falsy', 'py-truthy-sorter', 'Truthy or falsy?');
  w('loops', 'for with range', 'range-lab', 'The range lab', 'Move the sliders to see which numbers <code>range(start, stop, step)</code> gives.');
  w('loops', 'for with range', 'loop-stepper', 'Step through a for loop');
  w('loops', 'Nested loops', 'loop-grid-3d', 'Nested loops in 3D', 'Each cube is one run of the innermost <code>print</code>. Press <b>Play</b> and watch the inner loop finish a whole row before the outer loop moves on.');
})();
