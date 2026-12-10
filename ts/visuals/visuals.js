/*
 * Which picture or widget appears where in the TypeScript course.
 *   lesson: lesson id        after: the start of a section heading
 *   kind:   'widget' (interactive) or 'diagram' (a picture)
 */
(function () {
  function w(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  function d(lesson, after, name, title, caption) { VIS.list.push({ lesson: lesson, after: after, kind: 'diagram', name: name, title: title, caption: caption }); }

  // Chapter 1: TypeScript Basics
  d('start', 'How TypeScript runs', 'ts-pipeline', 'From .ts file to running program', 'The checker reports errors; the emitter throws the types away. Only JavaScript ever runs.');
  w('start', 'How TypeScript runs', 'compile-lab-start', 'TypeScript in, JavaScript out', 'Edit the left side. Add a type annotation, an interface or a type alias, and see that none of it reaches the JavaScript.');
  w('basic-types', 'The primitive types', 'primitive-sorter', 'Sort the values by type');
  w('basic-types', 'Literal types', 'inference-lab', 'What does TypeScript infer?', 'This is the real compiler. Edit the code and the table shows the type of every name, the same thing your editor shows when you hover.');
  w('special-types', 'unknown: the safe', 'any-unknown-cards', 'any or unknown: will it type-check?');
  w('special-types', 'The family of types', 'type-universe-3d', 'The type universe', 'Every bubble is a type, the set of values it allows. Pick two types: a value can be assigned when its bubble sits inside the other one.');
  w('arrays-tuples', 'Array methods know', 'array-types-lab', 'What type does each array method give?');
  d('arrays-tuples', 'Tuples', 'ts-array-tuple', 'Arrays and tuples');
  d('functions', 'Parameters and return', 'ts-function-anatomy', 'The parts of a typed function');
  w('functions', 'Optional and default', 'fn-cards', 'Will it type-check?');
  w('objects', 'Structural typing', 'shape-fit-3d', 'Does it fit the shape?', 'TypeScript only asks: does the value have every property the type needs, each with the right type?');
  w('objects', 'Excess property', 'excess-cards', 'Fresh literals versus variables');
})();
