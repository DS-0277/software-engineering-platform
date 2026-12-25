/*
 * Which visual appears where in the Swift course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }

  // Chapter 1: Getting Started
  v('swift-start', 'One language', 'swift-targets', 'Where Swift runs');
  v('first-program', 'Putting values', 'first-lab', 'Change it, break it', 'Pick something else in the yellow boxes and watch what the program does.');
  v('let-var', 'The compiler helps', 'deck-lockers-3d', 'Two deck lockers', 'One locker for each word. Then try to change what is locked.');
  v('numbers', 'Too big', 'overflow-gauge', 'The overflow gauge', 'Choose a type and an operator, then push the value over the end.');
  v('strings', 'Why there is no', 'signal-line-3d', 'Signal flags on a line', 'Every flag is one character. See what counts as one, and why you cannot jump to number 2.');
  v('types-tuples', 'Tuples', 'type-map', 'Types and tuples on one page');
  v('compiler-errors', 'The ones you will meet', 'error-clinic', 'The error clinic', 'Five programs in trouble. Read each message and choose the treatment.');

  // Chapter 2: Decisions, Loops and Functions
  v('conditions', 'Comparing', 'operator-map', 'Conditions on one page');
  v('loops', 'Leaving', 'loop-stepper', 'Step through a loop', 'One continue, one break and five depths. Watch which names exist in which round.');
  v('switch-basics', 'It must cover', 'channel-3d', 'Channel markers', 'A boat arrives, and only one channel is right. Then one channel is missing.');
  v('functions', 'Labels are part', 'sentence-builder', 'The sentence builder', 'Choose the labels until the call reads like a sentence.');
  v('parameters', 'inout', 'toolbox-3d', 'The borrowed toolbox', 'Lend it, copy it, or get a new one back. Three ways to work with the same number.');
  v('guard-defer', 'Several defers', 'early-exit', 'Step through the early exits', 'The same function twice. Watch when the deferred line runs.');
  v('scope', 'Same name', 'scope-map', 'Scopes on one page');

  // Chapter 3: Optionals
  v('optionals', 'You have to open', 'maybe-crate-3d', 'The crate that may be empty', 'Fill it, empty it, try to calculate with it, and then open it properly.');
  v('if-let', 'Several at once', 'unwrap-stepper', 'Step through the unwrapping', 'Three calls: nothing, a word and a number. Watch the types on the right change.');
  v('chaining', 'The result is always', 'gate-row-3d', 'A row of harbour gates', 'Walk through two question marks. See what happens at a closed gate, and what ! does.');
  v('force-unwrap', 'Reading a crash report', 'crash-report', 'Read the crash report', 'Three programs crashed. Find the line, find the cause, choose the repair.');
  v('optional-map', 'compactMap', 'optional-tools', 'Three tools on one page');
  v('casting', 'A crate inside', 'casting-guide', 'The casting guide');

  // Chapter 4: Structs and Classes
  v('structs', 'let and var, twice', 'build-a-struct', 'Build a struct', 'Change the yellow boxes. Which boats can be built, and which can be changed?');
  v('value-reference', 'What "let" means', 'charts-and-boat-3d', 'Copied charts, one shared boat', 'The same five lines, once with a struct and once with a class.');
  v('mutating', 'Two forms', 'mutation-tracker', 'The mutation tracker', 'Two methods. One changes the tank, the other leaves it alone.');
  v('properties', 'Lazy', 'property-kinds', 'Properties on one page');
  v('observers-static', 'When it does not run', 'observer-lab', 'Watch the change', 'Fill the tank and read what the observers report. One button makes no report at all.');
  v('initializers', 'Classes', 'creation-order', 'The order of creation');
  v('inheritance', 'final', 'shipyard-3d', 'The shipyard', 'Build a ferry on top of a boat, then try to build on something final.');
  v('struct-or-class', 'The decision', 'struct-or-class', 'The decision on one page');

  // Chapter 5: Enums and Patterns
  v('enums', 'Raw values', 'switchboard', 'The signal switchboard', 'Only one lamp can be on. Then look for a flag by its letter.');
  v('associated-values', 'Only one case', 'labelled-cargo-3d', 'Labelled cargo', 'The label says what is inside. See what happens if you do not read it.');
  v('exhaustive', 'What default costs', 'missing-case', 'Find the missing case', 'Switch cases on and off, then let the enum grow.');
  v('patterns', 'if case as', 'pattern-guide', 'The field guide to patterns');
  v('recursive-enums', 'The function has', 'nested-crates-3d', 'Crates inside crates', 'Pack them, weigh them, and see why the type needs one extra word.');
  v('modelling-state', 'One enum', 'impossible-states', 'Impossible states', 'Press the three switches on the left into a state that makes no sense. Then try the same on the right.');

  // Chapter 6: Functions as Values, Closures
  v('function-values', 'Methods and init', 'function-types', 'Functions as values on one page');
  v('closure-syntax', 'Leaving things out', 'shrink-closure', 'Shrink the closure', 'The same closure in six sizes. Take one thing away at a time.');
  v('capturing', 'Take the value', 'sea-bag-3d', 'The packed sea bag', 'A closure packs its bag and leaves. Look inside, and then compare a live value with a noted one.');
  v('escaping', 'Autoclosure', 'escaping-map', 'Now, later or never');
  v('map-filter-reduce', 'One after the other', 'sorting-quay-3d', 'The sorting quay', 'Cargo runs through three stations. Then swap two of them.');
  v('key-paths', 'Writing through', 'path-finder', 'The key path finder', 'Click through the tree. The path and its type are written for you.');

  // Chapter 7: Collections
  v('arrays', 'A number that', 'array-bench', 'The array bench', 'Add, insert, remove. Watch the numbers below the boats.');
  v('dictionaries', 'A spare value', 'dictionary-explorer', 'The dictionary explorer', 'Five things you can do with a key, and what happens when it is missing.');
  v('sets', 'Two sets', 'set-map', 'Sets on one page');
  v('copy-on-write', 'When does it cost', 'cow-chart-3d', 'The chart that is copied only when marked', 'Two people read one chart. Then one of them picks up a pen.');
  v('sequence-collection', 'What for does', 'sequence-family', 'The family of sequences');
  v('lazy-collections', 'The price', 'lazy-line-3d', 'Lazy and eager lines', 'The same line twice, with one word more. Count how often the machine works.');
  v('sorting', 'Several rules', 'sort-it', 'Sort it', 'Five rules for the same four boats. Find the right one for each task.');

  // Chapter 8: Protocols and Extensions
  v('protocols', 'The compiler checks', 'mooring-ring-3d', 'The standard mooring ring', 'Very different boats, one ring. Then somebody arrives without a rope.');
  v('extensions', 'What does not work', 'extend-it', 'Extend it', 'Add things to Int, a type that is not yours. Four work, two do not.');
  v('default-implementations', 'Which one runs', 'which-runs', 'Which one runs?', 'Three switches, eight combinations. Guess before you look.');
  v('everyday-protocols', 'Values from plain', 'everyday-protocols', 'The everyday protocols on one page');
  v('associated-types', 'Extensions with the gap', 'containers-3d', 'Containers that fit one kind of cargo', 'One plan with a gap, two containers that fill it in their own way.');
  v('some-any', 'some as a result', 'some-any-3d', 'A sealed crate and a mixed one', 'Fill the open box twice, then seal the other one, and try to put two types behind some.');
  v('protocol-oriented', 'Small or large', 'protocol-design', 'Building with protocols');

  // Chapter 9: Generics
  v('generic-functions', 'The same gap', 'type-slots', 'The type slot machine', 'Choose two values and watch how the gap is filled.');
  v('constraints', 'Conditional', 'where-clause', 'Conditions on one page');
  v('primary-associated-types', 'With any too', 'simplify-signature', 'Simplify the signature', 'Three long signatures. Find the short one that loses nothing.');
  v('parameter-packs', 'Changing every type', 'pack-crane-3d', 'One crane, any number of crates', 'Three values, three types, one function. Then compare it with Int...');
  v('generic-cost', 'Across modules', 'generic-cost', 'What generics cost, on one page');

  // Chapter 10: Handling Errors
  v('throwing', 'Passing it on', 'flare-3d', 'The distress flare', 'An error rises through three functions until somebody has a net.');
  v('try-optional', 'Which one', 'try-kinds', 'Three ways to try');
  v('typed-throws', 'When a case', 'catch-cases', 'Catch every case', 'Three errors are possible. Which catch blocks are needed, and when is it enough?');
  v('result', 'There and back', 'result-converter', 'The converter', 'Three ways to say that something failed. Go from one to the other and see what gets lost.');
  v('error-or-crash', 'The path to', 'error-path', 'The decision on one page');

  // Chapter 11: Memory Management
  v('arc', 'Who ties a rope', 'ropes-3d', 'A boat and its ropes', 'Tie ropes, untie them, and see exactly when the boat goes.');
  v('retain-cycles', 'What is so bad', 'knot-3d', 'Two boats tied together', 'Let go of both, and nothing happens. Then loosen one rope and try again.');
  v('weak-unowned', 'The three compared', 'right-rope', 'Loosen the right rope', 'Three pairs that hold each other. Which rope may be thin, and how thin?');
  v('closure-cycles', 'When you do not', 'leak-finder', 'The leak finder', 'Five small classes. Which of them can never leave the memory?');
  v('exclusivity', 'The hidden conflict', 'exclusivity', 'Exclusive access on one page');
  v('memory-map', 'Order and gaps', 'memory-map', 'The memory map');

  // Chapter 12: Concurrency
  v('async-await', 'What await does not', 'harbour-moves-3d', 'The harbour keeps moving', 'A ferry waits for its cargo. Once it makes room, once it blocks the channel.');
  v('async-let', 'Only if they are', 'race-jobs', 'Race the jobs', 'Three things to load. Set the times, and compare one after the other with side by side.');
  v('task-groups', 'Results in the old', 'fleet-3d', 'The fleet goes out', 'Three boats leave together and come back when they are ready. Then a storm comes up.');
  v('tasks-cancellation', 'Looking yourself', 'cancel-lab', 'Cancel it cleanly', 'Start a job and cancel it. Whether it stops depends on the job.');
  v('actors', 'You may look', 'lock-keeper-3d', 'The lock keeper', 'One boat at a time through the lock. Then see what would happen without it.');
  v('main-actor', 'One project', 'who-runs-where', 'Who runs where');
  v('sendable', 'The ways out', 'race-clinic', 'Fix the race', 'Four programs that Swift 6 refuses. Choose the treatment that really helps.');
  v('async-sequences', 'Too many arrivals', 'arrivals-3d', 'Arrivals at the quay', 'A loop that waits for each boat, and what happens when nobody is there to receive them.');
  v('continuations', 'The remedy', 'interleaving', 'Step through the interleaving', 'Two people, one account, one await in the wrong place.');

  // Chapter 13: Ownership and Performance
  v('noncopyable', 'What it is good for', 'only-key-3d', 'The only key', 'Hand it over, reach into an empty pocket, lend it, and use it up.');
  v('borrow-consume', 'The compiler keeps', 'who-owns', 'Who owns it now?', 'Lend, change, give away. The compiler keeps the books while you click.');
  v('span', 'It cannot escape', 'span-map', 'Span and InlineArray on one page');
  v('new-in-64', 'Read this first', 'new-in-64', 'New in Swift 6.4 on one page');
  v('performance', 'Suspect 1', 'copy-counter', 'The copy counter', 'Four versions of the same loop. Count the copies as the list grows.');

  // Chapter 14: Special Tools
  v('property-wrappers', 'With settings', 'limit-gauge-3d', 'A gauge with limits', 'Set the speed and watch the machine behind the property at work.');
  v('result-builders', 'if, else', 'builder-unfolder', 'Unfold the builder', 'Switch lines on and see which methods the compiler calls for them.');
  v('macros', 'Attached', 'macro-sheet', 'Macros, before and after');
  v('subscripts', 'Your own square', 'subscript-builder', 'Build a subscript', 'Put the pieces together, and then ask for a seat that does not exist.');
  v('operators', 'Who goes first', 'operator-levels', 'Who goes first?');
  v('regex', 'The most important signs', 'regex-tester', 'The pattern tester', 'Type a pattern and see at once what it finds.');
  v('attributes', 'A small list', 'attribute-list', 'Attributes to look up');

  // Chapter 15: Swift in the Real World
  v('modules', 'Six levels', 'access-levels', 'Who may see it?');
  v('packages', 'Three words', 'container-yard-3d', 'The container yard', 'Build a package from its parts. Then see two dependencies that do not agree.');
  v('codable', 'What is missing', 'codable-pack-3d', 'Pack and unpack', 'A boat becomes text and a boat again. The second letter has something missing.');
  v('foundation', 'Texts and numbers', 'foundation-kit', 'The Foundation toolbox');
  v('testing', 'What is a good test', 'make-it-green', 'Make it green', 'Six tests, and a function written in a hurry.');
  v('testing-async', 'Time is outside', 'test-timetable', 'Test the ferry timetable', 'The code is right. Why is the test red again and again?');
  v('command-line', 'ArgumentParser does', 'terminal-lab', 'The tool in the terminal', 'Try the finished tool, also with wrong input.');
  v('servers', 'One language, many', 'server-map', 'Swift away from the iPhone');
  v('other-languages', 'C++ and Objective-C', 'language-bridges', 'Neighbours of Swift');
  v('style', 'Moving to Swift 6', 'style-map', 'Good style, and the way to Swift 6');

  // Chapter 16: Capstones
  v('cap-tickets', 'What we are building', 'ticket-office', 'The finished ticket office', 'Choose who travels. This is what your program will print.');
  v('cap-bakery', 'Allowed steps', 'order-states', 'The finished order', 'Take an order through its states, and try what is not allowed.');
  v('cap-adventure', 'What we are building', 'lighthouse-game', 'The finished game', 'Play it once before you write it.');
  v('cap-inventory', 'Filters that can', 'typed-shelves', 'The finished store', 'Mix up the identifiers, and put filters together.');
  v('cap-html', 'What we are building', 'page-builder', 'The finished page builder', 'Swift on the left, the page on the right. Try to smuggle in a tag.');
  v('cap-traffic', 'What we are building', 'traffic-control', 'The finished traffic control', 'Two berths, many ships, and some who lose patience.');

  // Chapter 17: Interview and Exam
  v('interview', 'Typical questions', 'question-map', 'The map of questions');
  v('predict', 'Values and references', 'predict-values', 'Round one: values', 'Read, decide, then click.');
  v('predict', 'Optionals, defer', 'predict-order', 'Round two: order', 'Now the order matters.');
  v('review', 'Where are your gaps', 'weak-spots', 'Where are your gaps?', 'New questions each time, and a list of lessons at the end.');
})();
