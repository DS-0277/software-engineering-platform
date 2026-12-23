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
})();
