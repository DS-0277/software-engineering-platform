/*
 * The table of contents. Each chapter lists its lessons by id, in order.
 * A lesson's id is the `id:` at the top of its file.
 */
window.CHAPTERS = [
  {
    id: 'basics',
    title: 'JavaScript Basics',
    summary: 'Variables, types, operators, text, numbers, decisions, loops and debugging. Everything starts here.',
    lessons: ['start', 'variables', 'operators', 'strings', 'numbers', 'conditions', 'loops', 'types-coercion', 'switch-ternary', 'debugging']
  },
  {
    id: 'functions',
    title: 'Functions',
    summary: 'Package code into functions, master parameters, see how the call stack and recursion work, and look inside hoisting and execution contexts.',
    lessons: ['functions', 'parameters', 'recursion', 'hoisting', 'execution-context']
  },
  {
    id: 'data',
    title: 'Working with Data',
    summary: 'Organize information with arrays, objects, Maps, Sets and JSON, copy it safely, and handle text the way Unicode really works.',
    lessons: ['arrays', 'objects', 'array-methods', 'destructuring', 'maps-sets-json', 'copying-data', 'text-unicode']
  },
  {
    id: 'core',
    title: 'Under the Hood',
    summary: 'Scope, closures, this, errors, regular expressions, memory and the engine itself: the ideas that make you a confident developer.',
    lessons: ['scope-closures', 'higher-order', 'this-keyword', 'errors', 'regex', 'memory-gc', 'js-engine']
  },
  {
    id: 'oop',
    title: 'Object-Oriented JavaScript',
    summary: 'Classes, prototypes, advanced class features, composition, and the design principles behind good objects.',
    lessons: ['classes', 'prototypes', 'class-features', 'composition', 'oop-design']
  },
  {
    id: 'async',
    title: 'Asynchronous JavaScript',
    summary: 'Timers, the event loop, promises, async/await, fetch, real-world async patterns, streams and web workers.',
    lessons: ['event-loop', 'promises', 'async-await', 'fetch-api', 'async-patterns', 'async-iteration', 'web-workers']
  },
  {
    id: 'modern',
    title: 'Modern & Advanced JavaScript',
    summary: 'Modern syntax, generators, functional programming, dates, modules, metaprogramming, binary data and immutable data.',
    lessons: ['modern-syntax', 'iterators-generators', 'functional', 'dates-intl', 'modules', 'metaprogramming', 'binary-data', 'immutable-data']
  },
  {
    id: 'patterns',
    title: 'Design Patterns & Clean Code',
    summary: 'Creational, structural and behavioral patterns, state machines and middleware, real-world performance work, and clean code and refactoring.',
    lessons: ['patterns-performance', 'creational-structural', 'behavioral-patterns', 'performance', 'clean-code']
  },
  {
    id: 'browser',
    title: 'JavaScript in the Browser',
    summary: 'Change web pages, react to events, handle forms, draw and animate on a canvas, understand rendering, and build pages that are accessible and secure.',
    lessons: ['dom', 'events', 'browser-apis', 'forms-validation', 'canvas-animation', 'rendering', 'accessibility', 'web-security']
  },
  {
    id: 'testing',
    title: 'Testing & Tooling',
    summary: 'Unit tests, test-driven development and test doubles, Node.js and npm, and the build tools, linters and CI that professional projects run on.',
    lessons: ['unit-testing', 'tdd-mocks', 'node-npm', 'build-tools']
  },
  {
    id: 'capstone',
    title: 'Capstone Projects',
    summary: 'Bigger programs that combine everything you have learned.',
    lessons: ['capstone-tasks', 'capstone-bank', 'capstone-dashboard', 'capstone-game', 'capstone-notes', 'capstone-spreadsheet']
  },
  {
    id: 'review',
    title: 'JavaScript Interview Prep',
    summary: 'Pull it all together: predict the output of tricky snippets, build bind, debounce, Promise.all and an event emitter yourself, and explain how JavaScript works.',
    lessons: ['interview-prep']
  }
];
