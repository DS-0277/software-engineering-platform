/*
 * The TypeScript course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'basics',
    title: 'TypeScript Basics',
    summary: 'What TypeScript is and how it runs, then the everyday types: primitives, any and unknown, arrays and tuples, functions and objects.',
    lessons: ['start', 'basic-types', 'special-types', 'arrays-tuples', 'functions', 'objects', 'type-inference', 'structural-typing']
  },
  {
    id: 'building-types',
    title: 'Building Types',
    summary: 'Name and combine types: type aliases and interfaces, unions and literal types, narrowing, discriminated unions, intersections, enums, and advanced function types.',
    lessons: ['aliases-interfaces', 'unions', 'narrowing', 'discriminated-unions', 'intersections', 'enums', 'advanced-functions']
  },
  {
    id: 'classes',
    title: 'Classes and Object-Oriented TypeScript',
    summary: 'Typed classes: fields, constructors and access modifiers, inheritance and abstract classes, implementing interfaces, static members, accessors and fluent APIs, mixins and advanced class patterns.',
    lessons: ['classes', 'inheritance', 'implements', 'class-features', 'advanced-classes']
  },
  {
    id: 'generics',
    title: 'Generics',
    summary: 'Write code that works for many types without losing type information: generic functions, keyof and typeof, constraints, generic classes and interfaces, the built-in utility types, variance, and steering inference.',
    lessons: ['generics-intro', 'keyof-typeof', 'generic-constraints', 'generic-classes', 'utility-types', 'variance', 'inference-tricks']
  },
  {
    id: 'type-level',
    title: 'Type-Level Programming',
    summary: 'Compute types from other types: conditional types and infer, mapped types and key remapping, template literal types, recursive types, and the tools that connect values and types (as const, satisfies, assertion functions), variadic tuples, and declaration merging.',
    lessons: ['conditional-types', 'mapped-types', 'template-literal-types', 'recursive-types', 'satisfies-assertions', 'type-challenges', 'variadic-tuples', 'declaration-merging']
  },
  {
    id: 'async-modules',
    title: 'Async Code, Errors and Modules',
    summary: 'Real programs: typed promises and async helpers, error handling with unknown and Result types, modules and type-only imports, iterators and generators, validating data that comes from outside, and typed async patterns (cancellation, concurrency limits, wrappers).',
    lessons: ['async-ts', 'error-handling', 'modules', 'iterators-generators', 'runtime-validation', 'async-patterns']
  },
  {
    id: 'practice',
    title: 'TypeScript in Practice',
    summary: 'What real projects need: tsconfig and strictness flags, typing the browser DOM and events, decorators, declaration files for JavaScript libraries, proven design patterns, moving a JavaScript codebase to TypeScript, testing TypeScript code, and building and publishing it.',
    lessons: ['tsconfig', 'dom-types', 'decorators', 'declaration-files', 'patterns', 'migrating', 'testing-ts', 'build-tools']
  },
  {
    id: 'type-design',
    title: 'Real-World Type Design',
    summary: 'Design types for real applications: model a domain so invalid data cannot be built, typed translations, dependency injection with typed tokens, and typing UI components and their props.',
    lessons: ['domain-modeling', 'typed-i18n', 'di-container', 'component-props']
  },
  {
    id: 'compiler',
    title: 'Inside the Compiler',
    summary: 'How tsc turns text into checked JavaScript (scanner, parser, binder, checker, emitter), how to read long errors, and how to keep type checking fast in big projects.',
    lessons: ['how-tsc-works', 'errors-performance']
  },
  {
    id: 'capstones',
    title: 'Capstone Projects',
    summary: 'Five bigger projects that combine everything: a type-safe state store with undo, a fully typed API client with validation, a router whose parameters are read from the route strings themselves, a form library whose values and errors are inferred from the field definitions, and a workflow engine with typed state machines and sagas.',
    lessons: ['capstone-store', 'capstone-api', 'capstone-router', 'capstone-forms', 'capstone-workflow']
  },
  {
    id: 'review',
    title: 'TypeScript Interview Prep',
    summary: 'Get ready for TypeScript interviews: "does this compile?" puzzles, rebuilding utility types, typing tricky helpers, and explaining the type system out loud.',
    lessons: ['ts-interview']
  }
];
