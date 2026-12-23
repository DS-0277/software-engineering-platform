/*
 * Which visual appears where in the Dart course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }

  // Chapter 1: Getting Started
  v('dart-start', 'One language, two ways', 'dart-targets', 'Where Dart runs');
  v('first-program', 'print writes a line', 'first-lab', 'Change it, break it', 'Pick another word in the yellow boxes and watch what the program does.');
  v('var-final-const', 'Fixed name or fixed thing', 'lockers-3d', 'Three luggage lockers', 'One locker for each word. Then try to change what is locked.');
  v('numbers', 'Same number, two platforms', 'two-platforms', 'Same number, two platforms', 'Nine lines of code. Guess first whether both sides agree, then look.');
  v('strings', 'The tools of a string', 'string-toolbox', 'Strings on one page');
  v('compiler-errors', 'The five you will meet', 'error-clinic', 'The error clinic', 'Four programs that will not compile. Read each message and choose the treatment.');
  v('how-it-runs', 'Tree shaking', 'engine-shed-3d', 'The engine shed', 'Follow a file through the shed and out onto three tracks. Then see how far a broken file gets.');

  // Chapter 2: Decisions, Loops and Functions
  v('conditions', 'What comes first', 'operator-map', 'Operators on one page');
  v('loops', 'Every round has its own', 'loop-stepper', 'Step through a loop', 'One continue, one break and four weights. Watch which names exist in which round.');
  v('functions', 'Always write the types', 'function-machine', 'Build a function', 'What goes in, what comes out? Change the yellow boxes until everything fits.');
  v('parameters', 'Which one should I use', 'ticket-form', 'Fill in the ticket form', 'The same function in three forms. Tick what you want to fill in and look at the call.');
  v('cascades', 'What you get back', 'carriage-fitting-3d', 'Fitting out a carriage', 'Paint it, add a seat, add a lamp. Then lose one dot.');
  v('exceptions', 'finally', 'emergency-brake-3d', 'The emergency brake', 'Three journeys: nothing happens, something is caught, something is not.');
  v('libraries', 'Passing things on', 'who-sees-what', 'Who can see what?');

  // Chapter 3: Null Safety
  v('nullable', 'Nullable inside collections', 'nullable-map', 'Null safety on one page');
  v('null-operators', '?? brings a spare', 'ticket-gate-3d', 'The ticket gate', 'Two gates and a desk with spares. See who gets through, and who climbs over.');
  v('promotion', 'When promotion does not work', 'promotion-tracker', 'What does the compiler know?', 'Go through the function line by line and watch the type of value change.');
  v('late-required', 'Which one', 'reserved-seat-3d', 'The reserved seat', 'Three seats, three promises. Then the guard comes too early.');
  v('outside-nulls', 'Required, optional', 'customs-check', 'The customs check', 'Five parcels of data arrive. Choose for each field what happens when it is missing.');

  // Chapter 4: Classes and Objects
  v('classes', 'Names point at objects', 'carriage-works-3d', 'The carriage works', 'One plan, two coaches. Then two names for one coach.');
  v('primary-constructors', 'Parameters without final', 'constructor-forms', 'Two forms, one class');
  v('constructors', 'Parents first', 'constructor-stepper', 'Follow a constructor', 'Three constructors take part in one line of main. Who does what, and when?');
  v('const-factory', 'factory: a constructor', 'one-mould-3d', 'One mould, many names', 'How many objects are really made? First with const, then with a factory.');
  v('getters-setters', 'Do not write them', 'getter-doors', 'Which door for which value?');
  v('inheritance', 'The object decides', 'rolling-stock-3d', 'The rolling stock family', 'A parent with a gap, two children that fill it, and one that forgets.');
  v('interfaces', 'extends or implements', 'extends-or-implements', 'extends or implements?');
  v('static-equality', 'What goes wrong', 'same-or-equal', 'Same or equal?', 'Pick what the class contains and which seats to compare.');

  // Chapter 5: Mixins, Modifiers and Extensions
  v('mixins', 'Asking for something', 'clip-on-3d', 'Clip-on equipment', 'Heating for a dining car and for a ticket office. Then equipment that only fits on coaches.');
  v('mixin-stack', 'super goes one layer', 'mixin-stacker', 'Stack the mixins', 'Add layers, move them up, and watch the price travel down and up again.');
  v('class-modifiers', 'Combining them', 'modifier-table', 'Who may do what?');
  v('enums', 'Every value covered', 'signal-switchboard', 'The signal switchboard', 'Each value has data and methods. Then the enum grows.');
  v('dot-shorthands', 'It needs a known type', 'shorten-it', 'Shorten it', 'Ten lines. Which of them can lose the name in front of the dot?');
  v('extensions', 'Decided while compiling', 'tool-belt-3d', 'The tool belt', 'A new tool for a class you cannot open.');
  v('extension-types', 'When to use one', 'wrapper-cost', 'What does a wrapper cost?');

  // Chapter 6: Records and Patterns
  v('records', 'Fields with names', 'bundled-parcel-3d', 'The bundled parcel', 'Two results in one hand. Then two bundles are compared.');
  v('destructuring', 'In loops', 'unpack-it', 'Unpack it', 'Six parcels. Which pattern opens each of them?');
  v('switch', 'Which form?', 'switch-forms', 'Steps or a value?');
  v('pattern-kinds', 'Two surroundings', 'pattern-guide', 'A field guide');
  v('container-patterns', 'Nested', 'sorting-office-3d', 'The sorting office', 'Patterns decide where each parcel goes. Then two lines swap places.');
  v('sealed', 'Result: it worked', 'missing-case', 'Who is missing?', 'Add and remove cases, let the family grow, and watch the compiler count.');
  v('if-case', 'JSON in one breath', 'json-matcher', 'Does it fit?', 'Choose data and a pattern. The checks run one after the other.');

  // Chapter 7: Functions as Values
  v('function-types', 'Functions that return', 'function-anatomy', 'How to read a function type');
  v('closures', 'The variable, not a copy', 'closure-suitcase-3d', 'The closure suitcase', 'What a function carries when it leaves home, and what two functions share.');
  v('tear-offs', 'When not to', 'tear-off-builder', 'Tear it off', 'Seven lambdas. Some of them are not needed.');
  v('typedefs-callables', 'Which one?', 'four-callables', 'Four things you can call');
  v('operators', 'The type of the right side', 'operator-bench', 'The operator bench', 'Add operators to a class, take them away, and see what the compiler says.');

  // Chapter 8: Collections
  v('lists', 'Two names, one list', 'growing-train-3d', 'The growing train', 'Add, insert and take off cars. Then somebody asks for car number 3.');
  v('sets-maps', 'Your own classes as keys', 'map-explorer', 'The map explorer', 'Choose a key and an action, and watch the entries.');
  v('building', 'Only elements, no statements', 'collection-builder', 'Build it from conditions', 'Switch the values and see which line puts which element in.');
  v('transforming', 'Questions', 'sorting-line-3d', 'The sorting line', 'Trips travel through where and map. Then many numbers become one.');
  v('lazy', 'When toList?', 'lazy-lines-3d', 'Lazy or eager?', 'The same machine twice. Count how often it runs.');
  v('generators', 'Endless is fine', 'yield-stepper', 'Step through a generator', 'Reader and generator take turns.');
  v('unmodifiable', 'A weak point', 'who-can-change', 'Who can change the list?');

  // Chapter 9: Generics
  v('generics', 'Several, and nested', 'type-slots', 'The type slot machine', 'Fill the box with a type, a value and an action. Which combinations does the compiler accept?');
  v('bounds', 'With or without null', 'bounds-sheet', 'How much may T be?');
  v('variance', 'Functions: the other way round', 'wrong-cargo-3d', 'The wrong cargo', 'A wagon for whole numbers gets a more general name. Then somebody loads a 2.5.');
  v('reified', 'Working with T', 'label-survives-3d', 'The label that survives', 'A guard reads labels while the program runs.');
  v('special-types', 'The whole family', 'type-tree', 'The family of all types');

  // Chapter 10: Futures and async
  v('why-async', 'Side by side', 'one-track-3d', 'One worker, one track', 'Tea has to be made and customers are waiting. First without, then with asynchronous code.');
  v('futures', 'Creating Futures', 'future-life', 'The life of a Future');
  v('async-await', 'Do not forget the await', 'await-stepper', 'Step through await', 'Who has the track, who is paused, and what does the clock say?');
  v('async-errors', 'Not too long', 'missed-train-3d', 'The error that comes back later', 'The same booking twice, with one word of difference.');
  v('several-futures', 'Not all at once', 'future-race', 'The race', 'Set the times, let one fail, and choose how to wait.');
  v('event-loop', 'Where await fits in', 'two-queues-3d', 'Two queues, one track', 'Who may go when the track is free? And what happens when one queue never ends?');
  v('completers-zones', 'Zones can do more', 'completer-zone', 'By hand, and as a safety net');

  // Chapter 11: Streams
  v('reading-streams', 'All at once', 'arrivals-3d', 'The arrivals platform', 'Trains come when they come. Then a second listener appears.');
  v('async-star', 'Errors', 'async-star-stepper', 'Step through a sensor', 'Generator and reader take turns, until the reader has had enough.');
  v('transforming-streams', 'Steps that take time', 'marble-board', 'The marble board', 'Seven values roll by. Add steps, change their order, and see what comes out and when.');
  v('controllers', 'Start and stop', 'signal-box-3d', 'The signal box', 'Levers on one side, a signal on the other.');
  v('broadcast', 'How do I decide', 'letter-radio', 'A letter or the radio');
  v('stream-control', 'Several into one', 'search-box', 'The patient search box', 'Type, change the waiting time, and count the requests.');

  // Chapter 12: Isolates
  v('why-isolates', 'Nothing is shared', 'two-stations-3d', 'Two stations', 'One track is not enough for heavy work. A second station helps, but it has walls.');
  v('isolate-run', 'Several at the same time', 'keep-ticking', 'Keep the clock moving', 'The same calculation in four ways. Watch the hand of the clock.');
  v('ports', 'Which messages?', 'tube-post-3d', 'The tube post', 'Baskets, openings and capsules: how two isolates talk.');
  v('when-isolates', 'Think first', 'isolate-path', 'Which tool for slow work?');

  // Chapter 13: Libraries and Packages
  v('pub', 'The lock file', 'freight-yard-3d', 'The freight yard', 'pub reads your list and loads the right containers. Then two packages want different things.');
  v('own-package', 'Several packages in one place', 'package-map', 'The map of a package');
  v('json', 'Check with a pattern', 'json-pack-3d', 'Unpack and pack', 'Text becomes a map, a map becomes an object. And back.');
  v('codegen', 'Other generators', 'codegen-sheet', 'Let a tool write it');
  v('io', 'When it goes wrong', 'file-recipes', 'Recipes for files');
  v('dates-regexp', 'Take apart and replace', 'timetable-calc', 'The timetable calculator', 'Move the departure and see where you arrive. Below, patterns search a line of text.');
  v('web-services', 'Expect trouble', 'round-trip-3d', 'There and back', 'One request that works, one that finds nothing, and one that never comes back.');
  // Chapter 14: Testing and Quality
  v('testing', 'What makes a good test', 'test-green', 'Do the tests notice?', 'Break the program, choose the tests, and see what the passengers pay.');
  v('testing-async', 'No await in fakeAsync', 'wind-clock-3d', 'Wind the clock', 'The same hour three times: really waited, wound forward, and forgotten.');
  v('fakes-mocks', 'Which one', 'stand-ins', 'Who may play the part?');
  v('style-analysis', 'Small habits', 'tidy-code', 'Tidy up', 'Click on a hint to repair it, or let the tools do it.');
  v('performance', 'Memory', 'slow-places', 'Where does the time go?');
  // Chapter 15: Dart in the Real World
  v('cli', 'Exit codes', 'station-terminal', 'The station terminal', 'A small tool to play with. Type a command or press one of the buttons.');
  v('server', 'Routes', 'request-journey-3d', 'The journey of a request', 'Through all layers and back again. Then without a ticket, and with two lines swapped.');
  v('web-dart', 'What is different on the web', 'web-bridge', 'Dart and the browser');
  v('ffi', 'Let ffigen write it', 'ffi-map', 'A call to C');
  // Chapter 16: Capstones
  v('cap-budget', 'What we are building', 'budget-lab', 'The finished report', 'Choose the receipts and change the budget. This is what your program will do.');
  v('cap-cards', 'What we are building', 'eights-table', 'The finished game', 'Watch the program play against itself.');
  v('cap-calculator', 'Three stations', 'calc-tree', 'From text to tree', 'Type a formula and look into all three stations.');
  v('cap-recipes', 'What we are building', 'recipe-shop', 'The finished box', 'Invite guests, search, and break the file.');
  v('cap-station', 'What we are building', 'station-plan', 'The finished station', 'How many platforms does this timetable need?');
  v('cap-dashboard', 'What we are building', 'sensor-board', 'The finished dashboard', 'Move the real values, cut a cable, and read the messages.');

  // Chapter 17: Interview preparation and review
  v('interview', 'Typical questions', 'question-map', 'The map of questions');
  v('predict', 'Values and objects', 'predict-values', 'Round one: values', 'Read, decide, then click. Each answer was checked by running the program.');
  v('predict', 'When does it run', 'predict-time', 'Round two: time', 'Now the order matters.');
  v('review', 'Where are your gaps', 'weak-spots', 'Find your weak spots', 'New questions each time, and a list of lessons at the end.');
})();
