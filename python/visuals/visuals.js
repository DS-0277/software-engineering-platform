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

  // Chapter 2: Data Structures
  w('lists', 'Adding and removing', 'list-lab-3d', 'The 3D list lab', 'Press the buttons. Watch which end changes, how the other items shift, and how every index updates.');
  d('lists', 'Copies and nested', 'py-list-trap', 'The [[0] * 3] * 3 trap', 'On the left, three names for one row. On the right, three separate rows.');
  d('tuples', 'Star unpacking', 'py-unpack', 'Unpacking with a star');
  d('dicts', 'Keys and values', 'py-dict-model', 'How a dict finds a value');
  w('dicts', 'How dicts are so fast', 'dict-hash-lab', 'The hash table lab', 'Store and look up keys. Each key\'s hash picks its bucket, so a look-up checks one bucket instead of every key.');
  w('sets', 'Set operations', 'set-venn', 'Venn diagram lab');
  w('comprehensions', 'Filtering with if', 'comp-pipeline', 'Watch a comprehension work', 'Pick an expression and a filter, then press <b>Run it</b>.');
  w('comprehensions', 'Nested comprehensions', 'matrix-3d', 'A nested list in 3D', 'A list of lists of lists is a cube. Move the sliders to index it.');
  d('sequences', 'enumerate and zip', 'py-zip', 'zip pairs items by position');
  w('sequences', 'Sorting with key', 'sort-key-lab', 'The sort key lab', 'Each word is turned into its key, and the keys are compared.');

  // Chapter 3: Functions
  w('functions', 'What is a function?', 'function-machine', 'A function is a machine', 'Pick a machine, type an argument, and call it.');
  d('functions', 'print versus return', 'py-print-return', 'print shows, return gives back');
  w('arguments', 'Keyword-only and positional-only', 'args-binder', 'How arguments bind to parameters', 'This uses real Python (<code>inspect.signature</code>) to show which value lands in which parameter. Try the calls, or type your own.');
  w('scope', 'The LEGB rule', 'legb-lookup', 'Watch the name search');
  d('scope', 'Closures', 'py-closure', 'A closure carries its variables with it');
  d('higher-order', 'map and filter', 'py-map-filter', 'map transforms every item; filter keeps some');
  w('recursion', 'The call stack', 'call-stack', 'Step through the call stack');
  w('recursion', 'Memoization', 'fib-tree-3d', 'The Fibonacci call tree in 3D', 'Every ball is one call. Play it without the cache, then tick <b>use @cache</b> and compare.');

  // Chapter 4: Errors, Files and Modules
  w('exceptions', 'else and finally', 'try-flow', 'Which blocks run?', 'Call the function with different arguments and watch the path through try, except, else and finally.');
  w('exceptions', 'Raising exceptions', 'exception-bubble-3d', 'An exception climbs the call stack', 'Choose which function has a <code>try/except</code>, then raise the error. Every function without a handler ends at once.');
  d('exceptions', 'Custom exceptions', 'py-exc-tree', 'Part of the exception family tree');
  w('files', 'Opening a file with with', 'file-modes', 'What each mode does to a file', 'Each button really runs Python on a file that starts with two lines.');
  w('json-csv', 'What JSON is', 'json-mirror', 'Python to JSON and back', 'Edit the Python value, then convert it. Watch what changes on the way back.');
  d('json-csv', 'CSV files', 'py-csv-dict', 'csv.DictReader turns rows into dicts');
  d('modules', 'Ways to import', 'py-import-flow', 'What happens on import');
  w('regex', 'The building blocks', 'regex-tester', 'Live regex tester', 'Type a pattern and some text. Matches light up, worked out by Python\'s real <code>re</code> module.');

  // Chapter 5: Object-Oriented Python
  w('classes', 'Defining a class', 'class-objects-3d', 'One blueprint, many objects', 'Create a few dogs from the same class, then give the newest one a birthday.');
  d('classes', 'Class attributes', 'py-attr-lookup', 'Where Python looks for an attribute');
  d('inheritance', 'Subclasses', 'py-inherit-tree', 'A small class family');
  w('inheritance', 'Multiple inheritance', 'mro-explorer', 'Which method runs?', 'Real Python works out the MRO. Edit the classes and run it again.');
  w('dunder', 'Python calls them for you', 'dunder-spy', 'Spy on the special methods', 'The <code>Spy</code> class logs every dunder method Python calls. Pick an expression or type your own.');
  d('properties', '@property', 'py-property-flow', 'What happens behind t.celsius');
  w('dataclasses', 'Less boilerplate', 'dataclass-builder', 'What does @dataclass write for you?', 'Tick the options and see which methods appear, worked out by real Python.');
  d('abc-protocols', 'Abstract base classes', 'py-abc', 'An abstract class enforces the contract');

  // Chapter 6: Pythonic Power Tools
  w('iterators', 'Generators: functions that yield', 'generator-stepper', 'Step through a generator');
  w('iterators', 'Lazy is efficient', 'pipeline-3d', 'A lazy pipeline in 3D', 'Each value travels through the whole pipeline before the next one is even read.');
  d('decorators', 'Functions wrapping functions', 'py-decorator-wrap', 'A decorator puts a wrapper around your function');
  d('context-managers', 'Set up, then always clean up', 'py-with-flow', 'What the with statement does');
  w('stdlib-tools', 'itertools: combining iterables', 'itertools-lab', 'itertools playground', 'Pick a tool, change the inputs, and run it with real Python.');
  d('typing', 'Why add types?', 'py-type-check', 'Who reads type hints?');

  // Chapter 7: Advanced Python
  w('memory', 'Copying: shallow and deep', 'copy-lab-3d', 'Shallow and deep copies in 3D', 'Change one cell of the original and see which copies follow.');
  d('memory', 'Reference counting', 'py-refcount', 'Three names, one object');
  w('async', 'Why async?', 'async-timeline', 'Awaiting in turn versus together');
  d('metaprogramming', 'Descriptors', 'py-descriptor', 'How Python looks up b.width');
  d('testing', 'Mocks', 'py-tdd', 'The test-driven development cycle');
  w('performance', 'Big-O', 'bigo-chart', 'How the work grows with n', 'Turn curves on and off, and drag n. Switch on O(2ⁿ) to see why exponential algorithms are hopeless.');
  w('concurrency', 'The GIL', 'gil-timeline', 'Threads, processes and the GIL');

  // Chapter 8: Capstone Projects
  d('capstone-library', 'Step 3: Put the rules', 'py-library-layers', 'How the library system fits together');
  d('capstone-data', 'The task', 'py-data-pipeline', 'The data pipeline');
  d('capstone-calc', 'How languages work', 'py-calc-stages', 'Text to tokens to tree to answer');
  w('capstone-calc', 'Step 2: Parse with recursion', 'calc-tree-3d', 'Watch an expression become a tree', 'Type any expression. Real Python tokenizes and parses it with the grammar above, then you can evaluate the tree from the leaves up.');

  // Expansion: new Chapter 1 lessons
  w('match', 'Capturing values', 'match-stepper', 'Which case matches?', 'Pick a command and try the cases one by one, the way Python does.');
  w('debugging', 'Reading a traceback', 'traceback-reader', 'Read a traceback, bottom-up');

  // Expansion: new Chapter 2 lessons
  w('collections', 'deque: a double-ended queue', 'deque-3d', 'A deque in 3D', 'Add and remove at both ends. Turn on <code>maxlen</code> and watch the oldest item fall out.');
  w('nested-data', 'Data inside data', 'nested-path', 'Find the path to any value', 'Click a value in this nested data and see the indexing that reaches it.');

  // Expansion: new Chapter 3 lessons
  w('functools', 'cache and lru_cache', 'lru-lab', 'Watch an LRU cache fill and evict', 'Call the function with different numbers and see hits, misses and evictions.');
  w('functional', 'Building pipelines', 'pipe-builder', 'A pipeline of pure steps');

  // Expansion: new Chapter 4 lessons
  w('pathlib', 'Looking inside folders', 'folder-tree-3d', 'A folder tree in 3D', 'Compare <code>glob</code>, <code>rglob</code>, <code>iterdir</code> and <code>walk</code> on the same folder.');
  w('logging', 'Loggers, handlers and formatters', 'log-levels', 'One logger, two handlers', 'Each handler has its own level. Change them and see which messages reach the screen and the file.');

  // Expansion: new Chapter 5 lessons
  w('attributes', 'The lookup order', 'attr-lookup-3d', 'Attribute lookup in 3D', 'Each shelf is one dictionary. Pick an attribute and watch Python search down the shelves.');
  w('design-patterns', 'Command: actions as objects', 'undo-stacks', 'Undo and redo with two stacks');

  // Expansion: new Chapter 6 lessons
  w('itertools', 'groupby: runs of equal keys', 'groupby-viz', 'groupby, sorted and unsorted');
  w('dates-times', 'Time zones', 'tz-slider', 'One moment, seven local times', 'Slide through a day in UTC and watch the local clocks.');
  w('sorting-heapq', 'heapq: a priority queue', 'heap-lab', 'A heap, as a tree and as a list', 'Push and pop and watch the sift-up and sift-down paths (gold).');
  w('sorting-heapq', 'bisect: working with a sorted list', 'bisect-steps', 'How bisect_left finds its spot', 'Change x, then step. Each step throws away half of what is left.');

  // Expansion: new Chapter 7 lessons
  w('inside-cpython', 'Reading bytecode with dis', 'bytecode-stack-3d', 'The value stack in 3D', 'Step through CPython-style bytecode (slightly simplified) and watch values go on and off the stack.');
  w('packaging', 'pip and version specifiers', 'version-spec', 'Which versions does pip pick?');

  // Expansion: new Chapter 8, working with data
  w('text-unicode', 'Bytes and UTF-8', 'utf8-viewer', 'Code points and UTF-8 bytes', 'Type anything, or pick an example, and see what Python stores and what goes into a file.');
  w('data-pipelines', 'Read, clean, transform, aggregate', 'pipeline-flow', 'One row at a time through the pipeline', 'Press next and follow a single row through every stage. Rows that fail or are filtered stop early.');
  w('web-formats', 'Taking a URL apart', 'url-parts', 'What urlsplit sees', 'Edit the URL or pick an example. Each coloured part is one field of the result.');
  w('test-design', 'Arrange, act, assert', 'test-pyramid-3d', 'The test pyramid, in 3D', 'Pick a layer to see how many tests of that kind a typical project has, and why.');
  w('mocking', 'Why replace things in tests?', 'mock-recorder', 'What a Mock remembers');
  w('clean-code', 'Refactoring safely', 'refactor-steps', 'A refactor, one safe step at a time');
  w('capstone-adventure', 'Engine and data, kept apart', 'rooms-3d', 'The sample world, in 3D', 'Play the game with the buttons. The engine only knows the rules; the rooms are data.');
  w('capstone-scheduler', 'What a scheduler does', 'scheduler-timeline', 'The job queue, step by step');
  w('capstone-search', 'How search engines find things fast', 'index-explorer', 'Query an inverted index');
  w('py-interview', 'What Python interviews test', 'py-predict', 'Predict the output', 'Six classic "what does this print?" questions. Answer each, then read why.');
  w('stats-simulation', 'Simulate it: the Monte Carlo method', 'dice-3d', 'Rolling two dice, in 3D', 'Roll and watch the totals pile up. The more rolls, the closer to the exact shape.');
})();
