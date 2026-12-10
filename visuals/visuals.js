/*
 * Which picture or widget appears where.
 *   lesson: lesson id        after: the start of a section heading
 *   kind:   'widget' (interactive) or 'diagram' (a picture)
 *   name:   a key in VIS.widgets or VIS.diagrams
 */
(function () {
  function w(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  function d(lesson, after, name, title, caption) { VIS.list.push({ lesson: lesson, after: after, kind: 'diagram', name: name, title: title, caption: caption }); }

  // Chapter 1
  d('start', 'What is JavaScript?', 'run-flow', 'What happens when code runs', 'You write the code, the browser reads it, and you see the result.');
  d('variables', 'A variable is a labeled box', 'var-box', 'Variables are labeled boxes', '<code>let</code> boxes can be changed. <code>const</code> boxes are locked.');
  w('variables', 'Kinds of values', 'types-sorter', 'Sort the values by type');
  w('operators', 'Comparing values', 'compare-lab', '== or ===? See the difference');
  w('strings', 'Cutting', 'string-slice', 'Cut text with slice');
  d('numbers', 'The 0.1', 'float-sum', 'Why 0.1 + 0.2 is odd');
  d('conditions', 'Making decisions', 'if-flow', 'An if is a fork in the road');
  w('conditions', 'Comparing values', 'truthy-sorter', 'Truthy or falsy?');
  w('loops', 'Why loops?', 'loop-stepper', 'Step through a loop');

  // Chapter 2
  w('functions', 'What is a function?', 'function-machine', 'A function is a machine');
  w('arrays', 'Adding and removing items', 'array-lab', 'Play with an array');
  w('arrays', 'map, filter, and reduce', 'pipeline', 'Watch map, filter and reduce work');
  d('objects', 'Objects group', 'obj-drawers', 'An object is a set of labeled drawers');
  w('objects', 'Changing an object', 'reference-demo', 'Shared or copied?', 'This surprises almost everyone at first. Try it.');
  w('array-methods', 'Sorting', 'sort-compare', 'The sort() surprise');
  d('destructuring', 'Unpacking objects', 'destructure-flow', 'Unpacking in one line');
  d('maps-sets-json', 'JSON', 'json-flow', 'JSON: from object to text and back');
  w('maps-sets-json', 'What JSON cannot hold', 'json-lab', 'Test some JSON');

  // Chapter 3
  w('scope-closures', 'Looking up variables', 'scope-lookup', 'Watch the name search');
  w('scope-closures', 'Closures', 'closure-counter', 'Closures remember');
  d('higher-order', 'Functions are values', 'callback-pass', 'Passing a function in');
  w('this-keyword', 'When this goes missing', 'this-matcher', 'Match each call to its this');
  d('errors', 'try, catch, finally', 'try-flow', 'The path through try, catch, finally');
  w('errors', 'try, catch, finally', 'try-order', 'Put the output in order');
  w('regex', 'Building blocks', 'regex-lab', 'Try a pattern live');

  // Chapter 4
  w('classes', 'A class is a blueprint', 'class-blueprint', 'Build objects from a blueprint');
  d('classes', 'Inheritance', 'class-tree', 'Children inherit from a parent class');
  w('prototypes', 'Objects can have a parent', 'proto-chain', 'Walk up the prototype chain');
  d('class-features', 'Private fields', 'private-wall', 'Private means "inside the class only"');

  // Chapter 5
  w('event-loop', 'The event loop and the queues', 'event-loop-sim', 'Step through the event loop', 'The best way to understand it is to watch it. Use <b>Next step</b> and read the message under the code.');
  w('promises', 'A promise is an IOU', 'promise-states', 'Settle a promise');
  d('promises', 'Chaining with then', 'promise-chain', 'Results flow down the chain');
  w('async-await', 'One after another', 'parallel-timeline', 'One by one, or all together?');
  w('fetch-api', 'How web apps get data', 'fetch-flow', 'Follow a fetch request');

  // Chapter 6
  w('iterators-generators', 'Generators', 'generator-stepper', 'Pause and resume a generator');
  w('functional', 'Immutability', 'reference-demo', 'Change the original, or make a copy?');
  d('modules', 'export and import', 'modules-files', 'Files share through export and import');
  d('dates-intl', 'Time zones', 'utc-world', 'One moment, many clocks');
  w('patterns-performance', 'Observer and Factory', 'observer-demo', 'The Observer pattern');
  w('patterns-performance', 'Big-O', 'big-o', 'Feel how work grows');
  d('metaprogramming', 'Proxy', 'proxy-middle', 'A proxy sits in the middle');

  // Chapter 7
  w('dom', 'What is the DOM?', 'dom-tree', 'The page is a tree');
  w('events', 'Listening for events', 'bubbling', 'Click and watch events bubble');
  d('browser-apis', 'localStorage', 'local-storage', 'Saving data in the browser');

  // Chapter 8
  d('capstone-bank', 'Atomic operations', 'atomic-transfer', 'All or nothing');
  d('capstone-dashboard', 'The "state and render"', 'state-render', 'The state and render loop');
})();
