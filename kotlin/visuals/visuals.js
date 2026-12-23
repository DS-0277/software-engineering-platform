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

  // Chapter 2: Decisions, Loops and Functions
  v('if-when', 'when must cover', 'when-board', 'The when decision board');
  v('ranges-loops', 'Ranges', 'range-ruler', 'The range ruler', 'Move the start, the end and the step. The green numbers are the rounds of the loop.');
  v('functions', 'Named arguments', 'argument-matcher', 'Which value goes where?', 'Pick a call and see how its arguments find their parameters.');
  v('function-forms', 'tailrec', 'function-forms-sheet', 'Function forms on one page');
  v('equality', 'Your own classes', 'twins-3d', 'Twins and mirrors', 'Two guests who look alike, and one guest with a mirror.');
  v('exceptions', 'finally and use', 'falling-parcel-3d', 'The falling parcel', 'An exception falls from call to call until someone catches it.');
  v('packages', 'Four levels', 'who-can-see', 'Who can see what?');

  // Chapter 3: Null Safety
  v('nullable-types', 'One direction', 'null-safety-sheet', 'Null safety on one page');
  v('safe-calls', 'Elvis', 'parcel-gate-3d', 'The parcel gate', 'Follow one chain of safe calls, with a value, without one, and with !! instead.');
  v('smart-casts', 'The compiler follows', 'smart-cast-tracker', 'The smart-cast tracker', 'Step through the function and see which type the compiler gives value on each line.');
  v('null-tools', 'lateinit', 'null-chooser', 'Which tool for a missing value?');
  v('nulls-outside', 'Data from the network', 'customs-desk-3d', 'The customs desk', 'Check data once, where it comes in.');

  // Chapter 4: Classes and Objects
  v('classes', 'init blocks', 'object-factory-3d', 'The object factory', 'Follow one constructor call along the belt, station by station.');
  v('properties', 'Setters', 'inside-property', 'Inside a property');
  v('inheritance', 'super', 'family-workshop-3d', 'The family workshop', 'A base class, a subclass, and what happens when someone calls.');
  v('interfaces', 'Interfaces can bring', 'interface-or-abstract', 'Interface or abstract class?');
  v('data-classes', 'copy is shallow', 'copy-press-3d', 'The copy press', 'A copy with one change, and a copy that shares more than you want.');
  v('destructuring', 'By name', 'unpack-box', 'Unpack the box', 'Reorder the class and see which way of unpacking still works.');
  v('enums', 'Properties and functions', 'enum-switchboard', 'The enum switchboard', 'Switch values and branches on and off, and watch what the compiler says.');
  v('objects', 'Object expressions', 'four-objects', 'Four kinds of object');

  // Chapter 5: Modelling with Types
  v('sealed', 'States of a screen', 'sealed-cabinet-3d', 'The sealed cabinet', 'A closed family, what happens when it grows, and what an else would hide.');
  v('exhaustive-when', 'else if inside', 'missing-branch', 'The missing-branch finder', 'Remove branches, swap them, and see what the compiler and the program say.');
  v('value-classes', 'When the wrapper', 'wrapper-cost', 'What does a wrapper cost?');
  v('nested-inner', 'Local and anonymous', 'reach-map', 'Who can reach what?');
  v('class-delegation', 'The delegate does not', 'delegation-desk-3d', 'The delegation desk', 'Watch which calls stop at the desk and which are passed straight on.');
  v('delegated-properties', 'lazy', 'lazy-lamp-3d', 'The lazy lamp', 'When does the work really happen?');

  // Chapter 6: Lambdas and Functional Kotlin
  v('lambdas', 'it, and the trailing', 'lambda-anatomy', 'Anatomy of a lambda');
  v('higher-order', 'Closures remember', 'closure-backpack-3d', 'The closure backpack', 'What happens to a variable when its function is over?');
  v('inline-functions', 'The price of a lambda', 'inline-lab', 'Before and after inlining', 'Switch inline on and off and count the objects.');
  v('function-references', 'Constructors and properties', 'reference-builder', 'The reference builder');
  v('extension-functions', 'What it really is', 'tool-belt-3d', 'The tool belt', 'An extension belongs to your code, not to the class.');
  v('extension-rules', 'Same name from two', 'who-wins', 'Who wins?');
  v('scope-functions', 'apply and also', 'scope-chooser', 'The scope function chooser');

  // Chapter 7: Collections and Sequences
  v('lists', 'Read-only is not', 'glass-case-3d', 'The glass case', 'One list, a view of it and a copy.');
  v('sets-maps', 'Missing keys', 'map-explorer', 'The map explorer', 'Choose a key, try every function, and watch the map.');
  v('arrays', 'List or array', 'array-sheet', 'Array or list?');
  v('transforming', 'flatMap: lists', 'sorting-line-3d', 'The sorting line');
  v('aggregating', 'groupBy: one list', 'pipeline-builder', 'The pipeline builder', 'Three choices make a report. Answer the three questions.');
  v('sequences', 'Nothing happens until', 'two-lines-3d', 'Two lines, the same task');
  v('building-collections', 'Between kinds', 'building-sheet', 'Ways to build a collection');

  // Chapter 8: Generics and the Type System
  v('generics', 'Generic functions', 'type-machine', 'The type slot machine', 'Fill in the gaps and see what the compiler says.');
  v('variance', 'in: things only', 'trays-3d', 'In and out', 'Is a box of apples a box of fruit?');
  v('projections', 'Which do I write', 'projection-sheet', 'What may I do with this list?');
  v('reified', 'inline and reified', 'label-3d', 'The label that survives');
  v('any-unit-nothing', 'The bottom of the tree', 'type-tree', 'The type tree');

  // Chapter 9: The Advanced Toolkit
  v('operators', 'Comparing and looping', 'operator-table', 'The operator table');
  v('receivers', 'Rooms inside rooms', 'whose-room-3d', 'Whose room is this?');
  v('type-safe-builders', 'DslMarker: close', 'menu-builder', 'The menu builder', 'Switch parts on and off and watch code and menu change.');
  v('context-parameters', 'Checked before', 'shared-toolbox-3d', 'The shared toolbox');
  v('annotations', 'Contracts: help', 'annotation-map', 'The annotation map');
  v('reflection', 'What it costs', 'reflection-sheet', 'What can you find out?');
  v('code-generation', 'Compiler plugins', 'code-printer-3d', 'The code printer');

  // Chapter 10: Coroutines
  v('why-coroutines', 'suspend: put it aside', 'cafe-kotlin', 'Café Kotlin', 'The barista is a thread. Each order is a coroutine. Change how an order waits and watch the whole café.');
  v('coroutine-builders', 'The order of things', 'builder-chooser', 'Which builder?');
  v('structured-concurrency', 'Cancelling goes down', 'family-tree-3d', 'The family tree', 'How finishing, cancelling and failing travel through a family.');
  v('dispatchers', 'withContext: go there', 'three-kitchens-3d', 'Three kitchens');
  v('cancellation', 'Who never suspends', 'cancel-lab', 'Cancel at any moment', 'Move the slider, change the coroutine, and read what is printed.');
  v('supervision', 'One fails, all stop', 'broken-cup-3d', 'The broken cup');
  v('shared-state', 'Channels: do not', 'one-till-3d', 'One till, two baristas');
  v('coroutines-inside', 'The state machine', 'state-machine', 'A suspend function, unrolled');

  // Chapter 11: Flow
  v('cold-flows', 'Cold: nothing runs', 'cold-tap-3d', 'The tap');
  v('flow-operators', 'Time: debounce', 'marble-board', 'The marble board', 'Put marbles on the upper track and watch what an operator lets through, and when.');
  v('flow-context', 'conflate and collectLatest', 'belt-3d', 'The belt that backs up', 'The same plates, four ways to deal with a slow collector.');
  v('hot-flows', 'Which one?', 'hot-or-cold', 'Hot or cold?');
  v('combining-flows', 'All together', 'search-box', 'The search box', 'Type fast without any operator first. Then switch them on one by one.');

  // Chapter 12: Java interop and libraries
  v('calling-java', 'Names, nulls', 'java-side', 'Java and Kotlin, side by side');
  v('called-from-java', 'More things to know', 'jvm-switchboard', 'The annotation switchboard', 'Switch the annotations on and watch what a Java programmer has to write.');
  v('gradle-kotlin', 'Tasks: only', 'build-line-3d', 'The build line');
  v('serialization', 'Sealed types', 'pack-3d', 'Pack and unpack');
  v('files', 'Folders', 'file-recipes', 'File recipes');
  v('time', 'Taking apart', 'duration-lab', 'The duration calculator', 'Turn the knobs and watch the same duration in different clothes.');

  // Chapter 13: Testing and quality
  v('kotlin-test', 'What should I test', 'green-lab', 'All green, and still wrong', 'Three tests are green. Find out what they do not see.');
  v('coroutine-tests', 'Your hand on the clock', 'fast-clock-3d', 'The fast-forward clock');
  v('kotest-mockk', 'Stand-ins', 'testing-toolbox', 'The testing toolbox');
  v('style', 'From correct', 'idiom-makeover', 'The makeover');
  v('performance', 'Lambdas: free', 'allocation-lab', 'The object counter', 'Four ways to add up the doubled multiples of three. How many objects does each one create?');

  // Chapter 14: Kotlin in the real world
  v('android-compose', 'State goes down', 'annotated-screen', 'A screen, annotated', 'Press any part of the phone to see the Kotlin behind it. Then switch the state above.');
  v('ktor', 'One coroutine per request', 'request-journey-3d', 'The journey of a request');
  v('multiplatform', 'expect and actual', 'one-kitchen-3d', 'One kitchen, many shops');
  v('scripts-cli', 'Good manners', 'terminal-lab', 'The terminal lab', 'A tool called sum, with good manners. Try to make it fail.');

  // Chapter 15
  v('cap-splitter', 'What we are building', 'plan-splitter', 'The plan', 'The steps on the way, and what the checks will ask for.');
  v('cap-adventure', 'What we are building', 'plan-adventure', 'The plan', 'The steps on the way, and what the checks will ask for.');
  v('cap-recipes', 'What we are building', 'plan-recipes', 'The plan', 'The steps on the way, and what the checks will ask for.');
  v('cap-library', 'What we are building', 'plan-library', 'The plan', 'The steps on the way, and what the checks will ask for.');
  v('cap-cafe', 'What we are building', 'plan-cafe', 'The plan', 'The steps on the way, and what the checks will ask for.');
  v('cap-dashboard', 'What we are building', 'plan-dashboard', 'The plan', 'The steps on the way, and what the checks will ask for.');
  v('cap-splitter', 'Settling', 'settle-lab', 'Settle up', 'Choose the receipts, then press until nobody owes anything.');
  v('cap-adventure', 'The state is one value', 'adventure-lab', 'Play the finished game', 'On the left the game, on the right the one value behind it.');
  v('cap-recipes', 'Build, then freeze', 'recipe-lab', 'Speak the language', 'Tick lines and see what the program makes of them.');
  v('cap-library', 'Saying no politely', 'library-desk-3d', 'At the library desk');
  v('cap-cafe', 'Patience and closing time', 'shift-lab', 'How many baristas?', 'Your finished program calculates exactly this.');
  v('cap-dashboard', 'State or event?', 'greenhouse-lab', 'The greenhouse', 'Two sensors, one state. Break something.');

  // Chapter 16
  v('kt-interview', 'What they want to know', 'question-map', 'The map of questions', 'What is asked at which level.');
  v('kt-interview', 'The classics', 'card-box', 'The card box', '28 questions with short answers. Aloud first, then turn.');
  v('kt-interview', 'When you have to write code', 'interview-3d', 'Half an hour at the whiteboard');
  v('kt-predict', 'Types and objects', 'predict-values', 'Round 1: values', 'Eight programs. Decide before you click.');
  v('kt-predict', 'When does it run?', 'predict-time', 'Round 2: time', 'Eight more. Who starts what, and when?');
  v('kt-review', 'The whole course', 'course-on-a-page', 'Kotlin on one page');
  v('kt-review', 'Where are your gaps?', 'weak-spots', 'The gap finder', 'New questions every time, and a report at the end.');
})();
