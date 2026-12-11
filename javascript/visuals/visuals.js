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

  // Added in the visuals review (2026-12): 3D scenes and new widgets for chapters 1 to 4
  w('operators', 'Comparing values', 'coercion-stepper', 'What == and + do to types', 'JavaScript quietly converts types before some operators run. Step through it and the surprises stop being surprises.');
  w('strings', 'Changing case', 'string-methods', 'Call string methods live');
  w('numbers', 'The 0.1', 'float-bits', 'Look inside a number');
  w('loops', 'break and continue', 'nested-loops-3d', 'A loop inside a loop, in 3D', 'Put one <code>for</code> loop inside another and the inner one runs completely for every turn of the outer one.');
  w('functions', 'Functions can be passed', 'call-stack-3d', 'The call stack, in 3D', 'Every time a function is called, JavaScript puts a <b>frame</b> on the call stack, and removes it when the function returns. A function can even call itself (this is called <b>recursion</b>, and you will meet it again later).');
  w('objects', 'Objects group', 'memory-shelf-3d', 'Where values live in memory', 'Primitives (numbers, strings, booleans) are stored right in the variable. Objects are stored somewhere else, and the variable holds an arrow to them.');
  w('objects', 'Changing an object', 'shared-object-3d', 'One object, two names', 'Try both buttons on the left, then change the score through each name.');
  w('array-methods', 'Finding things', 'find-race', 'Which items does each method check?');
  w('destructuring', 'Unpacking arrays', 'destructure-lab', 'Try destructuring patterns');
  w('scope-closures', 'Scope: where', 'scope-boxes-3d', 'Scopes are boxes inside boxes', 'Code inside a box can see out, but code outside can not see in. Click a name to watch the search.');
  w('higher-order', 'Compose and pipe', 'pipe-builder', 'Build a pipeline of functions');
  w('this-keyword', 'this in classes', 'this-rules', 'The rules for this, in order');
  w('errors', 'Debugging tips', 'stack-trace-reader', 'Read a stack trace');
  w('regex', 'How many times', 'regex-scan', 'Watch the regex engine scan');
  w('classes', 'Inheritance', 'super-chain', 'What new and super do, step by step');
  w('prototypes', 'Classes are the friendly', 'proto-tower-3d', 'The prototype chain is a tower', 'Every object has a hidden link to its prototype. When a property is missing, JavaScript climbs the tower until it finds it or reaches <code>null</code>.');
  w('class-features', 'Getters and setters', 'getter-setter', 'A setter that guards its value');

  // Added in the visuals review (2026-12): chapters 5 to 8
  w('event-loop', 'The event loop and the queues', 'event-loop-3d', 'The event loop, in 3D', 'The same idea as above, as a place you can walk around: the call stack, the browser\'s Web APIs, and the two queues.');
  w('promises', 'Doing many at once', 'promise-combinators', 'all, allSettled, race and any');
  w('async-await', 'Two keywords', 'await-timeline', 'Where an async function pauses');
  w('fetch-api', 'Errors: the surprise', 'fetch-inspector', 'Inside a request and a response');
  w('iterators-generators', 'Making your own iterable', 'iterator-protocol', 'Call next() by hand');
  w('dates-intl', 'Intl', 'intl-lab', 'One value, many languages');
  w('modules', 'Dynamic import', 'module-graph-3d', 'How modules load, in 3D', 'Imports form a graph. JavaScript loads each file once and runs the files a module needs before the module itself.');
  w('metaprogramming', 'Reflect and a validating proxy', 'proxy-logger', 'Watch the proxy traps fire');
  w('patterns-performance', 'Big-O', 'big-o-3d', 'Big-O in 3D', 'Drag the slider to grow the input. Each bar is how much work one kind of algorithm does.');
  w('dom', 'Finding elements', 'dom-tree-3d', 'Selectors pick nodes from the tree', 'Click a selector to see which nodes it finds in this page.');
  w('events', 'Event delegation', 'event-phases-3d', 'Capture, target, bubble', 'Every click travels down from <code>window</code> to the element you clicked, then bubbles back up. Delegation works because a parent hears its children\'s events on the way up.');
  w('browser-apis', 'localStorage', 'storage-inspector', 'localStorage only stores strings');
  w('browser-apis', 'Canvas', 'canvas-grid', 'The canvas coordinate grid');
  w('capstone-bank', 'Atomic operations', 'bank-rollback', 'A transfer that can roll back');
  w('capstone-dashboard', 'The "state and render"', 'state-render-loop', 'State in, page out');

  // New lessons: chapters 1 and 2
  w('types-coercion', 'Converting on purpose', 'typeof-explorer', 'Look at a value every way');
  w('switch-ternary', 'The fall-through trap', 'switch-stepper', 'Run a switch, with and without break');
  w('debugging', 'Step 4: use the debugger', 'debugger-sim', 'Step through a bug like a debugger', 'This is what the browser debugger shows you: the current line, every variable, and the call stack. Find the bug in <code>findMax</code>.');
  w('parameters', 'Rest parameters', 'args-mapper', 'Which argument lands where?');
  w('recursion', 'Recursion or a loop', 'recursion-tree-3d', 'The call tree of fib(n), in 3D', 'Each ball is one call. Each call (except the base cases) makes two more.');
  w('hoisting', 'Code runs in two passes', 'hoisting-passes', 'The two passes, step by step');
  w('execution-context', 'Lexical scope', 'context-chains-3d', 'Two different chains', 'Switch between the two views. Same three contexts, different links.');

  // New lessons: chapters 3 to 7
  w('copying-data', 'Shallow copies', 'deep-copy-3d', 'Shallow vs deep copy, in 3D', 'Switch between the two copies and watch which nested objects are shared.');
  w('text-unicode', 'Characters, code points', 'code-units', 'Inside a string: code units and code points');
  w('memory-gc', 'Reachability', 'mark-sweep-3d', 'Mark and sweep, in 3D', 'The garbage collector starts at the roots and follows every reference. Whatever it cannot reach gets freed.');
  w('js-engine', 'Parsing and the AST', 'ast-explorer', 'Code becomes a tree');
  w('js-engine', 'Interpreter and JIT', 'engine-pipeline-3d', 'The engine pipeline, in 3D', 'Call <code>add</code> a few times until it gets hot, then pass it a string.');
  d('composition', 'is-a and has-a', 'compose-vs-inherit', 'Inheritance vs composition', 'A class tree forces every object into one branch. Composition builds each object from the parts it needs.');
  d('oop-design', 'S and O', 'solid', 'The five SOLID principles', 'One sentence each. The examples below show S and O, then L, I and D.');
  w('async-patterns', 'Debounce and throttle', 'debounce-timeline', 'Debounce vs throttle on a timeline');
  w('async-iteration', 'The Streams API', 'stream-chunks', 'A stream delivers data in chunks');
  w('web-workers', 'Why the page freezes', 'worker-lanes-3d', 'Main thread vs worker, in 3D', 'The spinning cube stands for the page. Run the same heavy job in each place.');
  w('binary-data', 'Bitwise operators', 'bit-flipper', 'Flip bits, see the number');
  w('immutable-data', 'Structural sharing', 'structural-sharing-3d', 'Structural sharing, in 3D', 'An immutable update copies only the path to the change. Everything else is reused.');

  // New lessons: chapter 9, patterns, performance and clean code
  d('creational-structural', 'Three families', 'pattern-families', 'The three families of design patterns', 'Creational patterns make objects, structural patterns connect them, behavioral patterns organise how they cooperate.');
  w('creational-structural', 'Decorator and Proxy', 'decorator-onion-3d', 'Decorators are layers, in 3D', 'Turn wrappers on and off, then call the function. The call travels in through each layer and the result travels back out.');
  w('behavioral-patterns', 'State machines', 'fsm-explorer', 'Drive a state machine');
  w('behavioral-patterns', 'Middleware', 'middleware-3d', 'A request through the middleware, in 3D', 'Each gate is one function. A gate either calls next() to let the request through, or answers and stops it.');
  w('performance', 'The browser: rendering', 'render-pipeline-3d', 'What each change costs, in 3D', 'Pick a style change and see which stages of the rendering pipeline the browser has to run again.');
  w('performance', 'The browser: rendering', 'layout-thrash', 'Layout thrashing, side by side');
  w('clean-code', 'Refactoring safely', 'refactor-steps', 'A refactor, one safe step at a time');

  // New lessons: chapter 10, the browser
  w('forms-validation', 'Built-in validation', 'validity-lab', 'Turn validation rules on and off');
  w('canvas-animation', 'Move by time', 'fps-compare', 'Per frame vs per second');
  w('rendering', 'From HTML to pixels', 'critical-path-3d', 'From bytes to pixels, in 3D', 'Step through how the browser turns two text files into a page on screen.');
  w('rendering', 'Loading scripts', 'script-timeline', 'When does the script download and run?');
  w('accessibility', 'Semantic HTML first', 'a11y-tree', 'What a screen reader gets');
  w('accessibility', 'Color, contrast', 'contrast-checker', 'Check a color pair');
  w('web-security', 'Cross-site scripting', 'xss-sandbox', 'What innerHTML does with hostile text');
  w('web-security', 'CSRF, CORS', 'same-origin-3d', 'Cookies, CSRF and the same-origin policy, in 3D', 'Pick a SameSite setting, then let evil.com try its tricks.');

  // New lessons: chapter 11, testing and tooling
  w('unit-testing', 'Why write tests', 'test-pyramid-3d', 'The testing pyramid, in 3D', 'Click a layer to see what it tests and why there are more tests at the bottom.');
  w('unit-testing', 'Choosing good test cases', 'mutation-tester', 'Do your test cases catch bugs?');
  w('tdd-mocks', 'Red, green, refactor', 'tdd-cycle', 'One TDD cycle, step by step');
  w('node-npm', 'npm and package.json', 'dep-tree-3d', 'What npm install really installs, in 3D', 'Two dependencies in package.json can mean many packages in node_modules.');
  w('node-npm', 'Versions, ranges and lockfiles', 'semver-range', 'Which versions fit the range?');
  w('build-tools', 'How a bundler works', 'bundler-3d', 'From modules to one bundle, in 3D', 'Step through what a bundler does with four small modules.');

  // New lessons: chapter 12, capstones
  w('capstone-game', 'Moving the snake', 'snake-sim', 'Drive the game one step at a time');
  w('capstone-notes', 'Autosave with debounce', 'autosave-timeline', 'Keystrokes vs saves');
  w('capstone-spreadsheet', 'Step 3: cells, ranges and cycles', 'sheet-deps-3d', 'A sheet is a graph, in 3D', 'Formulas point at other cells. Pick a cell to see what has to be recalculated, then create a cycle.');

  // New lessons: chapter 13, review
  w('interview-prep', 'What does this print?', 'predict-output', 'Predict the output', 'Six classic "what does this print?" questions. Answer each, then read why.');
})();
