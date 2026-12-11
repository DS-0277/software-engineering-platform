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

  // Chapter 2: Building Types
  d('aliases-interfaces', 'Extending', 'ts-extends', 'Extending interfaces');
  w('unions', 'You can only use', 'union-cards', 'What can you do with a union?');
  w('narrowing', 'What is narrowing?', 'narrowing-stepper', 'Step through: the type changes line by line', 'Press <b>Next step</b>. The coloured chips show which types <code>value</code> can still be at the highlighted line.');
  w('narrowing', 'Narrowing by assignment', 'narrowing-lab', 'The narrowing lab', 'The real compiler shows the type each name ends up with.');
  d('discriminated-unions', 'A union with a tag', 'ts-tagged-union', 'A discriminated union');
  w('discriminated-unions', 'Make impossible states', 'state-machine', 'A request as a state machine', 'Each circle is one member of the union. Move between them and watch the object change shape.');
  w('intersections', 'More properties, fewer values', 'venn-3d', 'Union versus intersection', 'Switch between <code>|</code> and <code>&amp;</code>. Count the values that fit, and the properties you can use.');
  w('enums', 'What enums compile to', 'compile-lab-enum', 'What does an enum turn into?', 'Compare the JavaScript made for the enums with the one for the const object (and the type, which makes nothing).');

  // Chapter 3: Classes
  d('classes', 'A class is also a type', 'ts-class-two-things', 'One class, two things');
  w('classes', 'public, private and protected', 'access-cards', 'Who may use it?');
  w('inheritance', 'Polymorphism', 'class-tree-3d', 'Method lookup in a class tree', 'Pick an object and a method. The ball starts at the object\'s class and climbs the <code>extends</code> chain until it finds the method. The first one found wins: that is how overriding works.');
  d('implements', 'Dependency injection', 'ts-di', 'Swapping real helpers for fakes');
  d('class-features', 'static members', 'ts-static-instance', 'Static versus instance members');
  w('class-features', 'Fluent APIs', 'fluent-stepper', 'Step through a fluent chain');

  // Chapter 4: Generics
  d('generics-intro', 'Type parameters', 'ts-generic-link', 'A type parameter links input and output');
  w('generics-intro', 'Generics keep the link', 'generic-machine', 'The generic machine', 'Pick an argument and a version of the function. Only the generic version passes the argument\'s type through to the result.');
  w('generics-intro', 'Inference and explicit', 'generics-lab', 'Watch the type parameters being filled in');
  d('keyof-typeof', 'Indexed access types', 'ts-keyof-map', 'keyof and indexed access');
  w('keyof-typeof', 'Indexed access types', 'keyof-picker', 'Pick keys, read types');
  w('keyof-typeof', 'Putting them together', 'keyof-lab', 'Derive types from values');
  w('generic-constraints', 'Constraining to an interface', 'constraint-cards', 'Does it satisfy the constraint?');
  w('generic-classes', 'Generic methods inside', 'generic-class-cards', 'Generic classes: will it type-check?');
  w('utility-types', 'Pick and Omit', 'utility-3d', 'Utility types, block by block', 'Each block is one property of <code>User</code>. Apply a utility type and see which properties stay, which become optional (pale) or read-only (locked), and which disappear.');
  w('utility-types', 'ReturnType, Parameters', 'utility-lab', 'Utility types on real code');

  // Chapter 5: Type-Level Programming
  d('conditional-types', 'An if-statement for types', 'ts-conditional', 'A conditional type');
  w('conditional-types', 'Distribution over unions', 'distribution-3d', 'Distribution: one member at a time', 'Pick a conditional type and run it. Each member of the union goes through the test on its own; results of <code>never</code> drop out of the final union.');
  w('conditional-types', 'infer with constraints', 'infer-lab', 'The infer lab');
  w('mapped-types', 'Renaming keys with as', 'mapped-stepper', 'A mapped type, key by key', 'Press <b>Next step</b> to watch TypeScript loop over the keys and build the new type.');
  w('template-literal-types', 'Template strings, but for types', 'template-combos', 'Unions multiply', 'Switch members on and off. Every combination becomes one member of the result.');
  w('recursive-types', 'Loops at the type level', 'recursion-stepper', 'A type-level loop, step by step');
  d('satisfies-assertions', 'Annotation, assertion, satisfies', 'ts-three-ways', 'Three ways to connect a value and a type');
  w('satisfies-assertions', 'Type assertions with as', 'satisfies-cards', 'Annotation, satisfies or as: will it type-check?');
  w('type-challenges', 'Worked puzzle: union to', 'puzzle-lab', 'Type puzzle scratchpad');

  // Chapter 6: Async Code, Errors and Modules
  d('async-ts', 'Promise<T>', 'ts-promise-states', 'The life of a Promise<User>');
  w('async-ts', 'Running things in parallel', 'await-timeline', 'One after another, or all at once?', 'Compare three awaits in a row with one <code>Promise.all</code>. Press Play for each.');
  w('error-handling', 'never: code that cannot finish', 'catch-cards', 'Will it type-check?');
  w('modules', 'import type', 'module-graph-3d', 'Imports before and after compiling', 'Switch between the TypeScript you write and the JavaScript that runs, and watch the type-only imports disappear.');
  w('iterators-generators', 'Generators: iterators made easy', 'generator-stepper', 'A generator pauses at every yield');
  d('runtime-validation', 'Types do not exist at run time', 'ts-boundary', 'Validate at the boundary');
  w('runtime-validation', 'Building a mini schema', 'schema-lab', 'A schema infers its type');

  // Chapter 7: TypeScript in Practice
  w('tsconfig', 'Extra safety beyond strict', 'flags-lab', 'Flip the compiler flags', 'This is the real compiler. Every line of this code hides a bug; switch flags on and off to see which ones catch it.');
  w('dom-types', 'The DOM has types', 'dom-tree-3d', 'The DOM element types', 'Element types form a family tree. Pick one to see everything it inherits.');
  w('decorators', 'Order and when to use them', 'decorator-stepper', 'Two decorators on one method');
  d('declaration-files', '.d.ts files', 'ts-dts', 'A JavaScript file and its declaration file');
  w('patterns', 'Branded types', 'brand-cards', 'Aliases or brands: will it type-check?');
  d('migrating', 'A step-by-step plan', 'ts-migration', 'Migrating in five steps');

  // Chapter 8: Capstones
  w('capstone-store', 'The store', 'store-loop', 'Dispatch actions, watch the store', 'Press the buttons in any order. Each action goes through the reducer, which returns a new state (or the same one when nothing changes).');
  d('capstone-api', 'Validating responses', 'ts-api-client', 'How one request travels through the client');
  w('capstone-router', 'Matching at run time', 'router-lab', 'Which route matches?', 'Type a URL. Routes are tried in order, segment by segment.');

  // Expansion: Chapter 1
  w('type-inference', 'Types you never wrote', 'inference-deep-lab', 'The inference lab', 'This is the real compiler. It shows the type it infers for every name, like hovering in an editor.');
  w('structural-typing', 'Assignability is about shape', 'shape-fit-3d', 'Does it fit the shape?', 'TypeScript only asks: does the value have every property the type needs, each with the right type?');
  w('structural-typing', 'The surprising {} and object', 'assign-cards', 'Will it be assignable?');
  // Expansion: Chapter 2
  w('advanced-functions', 'Call signatures and functions with properties', 'fn-types-lab', 'The function type lab', 'The real compiler shows the type of every name.');
  w('advanced-functions', 'void is not undefined', 'fn-advanced-cards', 'Does this function type check?');
  // Expansion: Chapter 3
  w('advanced-classes', 'Naming the type a mixin makes', 'mixin-stack-3d', 'Stacking mixins', 'Each mixin wraps the class below it. The constraint on a mixin is checked against everything under it.');
  // Expansion: Chapter 4
  w('variance', 'Subtypes, quickly', 'variance-3d', 'Which way does the arrow point?', 'The arrow means "can be used as". Wrapping a type can keep the arrow, flip it, or remove it.');
  w('inference-tricks', 'NoInfer: check here', 'inference-steer-lab', 'The inference lab', 'The real compiler shows what each T became.');
  // Expansion: Chapter 5
  w('variadic-tuples', 'First, last and the rest', 'tuple-lab', 'The tuple lab', 'The real compiler shows every derived type.');
  w('declaration-merging', 'One name, three meanings', 'merge-3d', 'Three layers of one name', 'Pick a declaration. Each layer lights up when the name lives there: values exist at run time, types and namespaces only for the compiler (namespaces with code also make a value).');
  // Expansion: Chapter 6
  w('async-patterns', 'Mapping with a concurrency limit', 'concurrency-lanes', 'Watch the workers share the jobs');
  // Expansion: Chapter 7
  w('testing-ts', 'Type tests from scratch', 'type-test-cards', 'Does this type test compile?');
  w('build-tools', 'Two separate jobs', 'build-terminal', 'Run the tools', 'Each button runs a real-world command on the same small project. Only tsc reports type errors.');
  // Expansion: Chapter 8
  w('domain-modeling', 'Fields that come together', 'model-cards', 'Can this value exist?');
  w('typed-i18n', 'Placeholders read from the text', 'i18n-lab', 'The placeholder lab', 'The real compiler reads the placeholders out of each message.');
  w('di-container', 'Lifetimes and cycles', 'di-graph-3d', 'Watch a container resolve', 'Each box is a service. The container builds what a service needs before the service itself.');
  w('component-props', 'Props that depend on each other', 'props-cards', 'Will these props type-check?');
  // Expansion: Chapter 9
  w('how-tsc-works', 'The pipeline', 'compiler-pipeline-3d', 'Send a program through the compiler', 'Five stages, each producing something new. Only the checker needs the whole program.');
  w('errors-performance', 'What makes checking slow', 'union-multiplier', 'Union sizes multiply');
  // Expansion: Chapter 10
  w('capstone-forms', 'Values, errors and touched', 'form-preview', 'A live typed form', 'One description of the fields drives the values, the errors and submit.');
  w('capstone-workflow', 'Compensation: undoing on failure', 'saga-runner', 'Run a saga', 'Pick the step that fails and watch the finished steps being undone in reverse.');
})();
