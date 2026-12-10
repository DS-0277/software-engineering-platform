/*
 * The table of contents. Each chapter lists its lessons by id, in order.
 * A lesson's id is the `id:` at the top of its file.
 */
window.CHAPTERS = [
  {
    id: 'basics',
    title: 'JavaScript Basics',
    summary: 'Variables, data types, operators, text, numbers, decisions, and loops. Everything starts here.',
    lessons: ['start', 'variables', 'operators', 'strings', 'numbers', 'conditions', 'loops']
  },
  {
    id: 'data',
    title: 'Functions & Data',
    summary: 'Package code into functions, and organize information with arrays, objects, Maps, and Sets.',
    lessons: ['functions', 'arrays', 'objects', 'array-methods', 'destructuring', 'maps-sets-json']
  },
  {
    id: 'core',
    title: 'Under the Hood',
    summary: 'Scope, closures, this, errors, and regular expressions: the ideas that make you a confident developer.',
    lessons: ['scope-closures', 'higher-order', 'this-keyword', 'errors', 'regex']
  },
  {
    id: 'oop',
    title: 'Object-Oriented JavaScript',
    summary: 'Classes, prototypes, and the advanced features of classes.',
    lessons: ['classes', 'prototypes', 'class-features']
  },
  {
    id: 'async',
    title: 'Asynchronous JavaScript',
    summary: 'Timers, the event loop, promises, async/await, and talking to servers with fetch.',
    lessons: ['event-loop', 'promises', 'async-await', 'fetch-api']
  },
  {
    id: 'modern',
    title: 'Modern & Advanced JavaScript',
    summary: 'Modern syntax, generators, functional programming, dates, modules, Proxy, design patterns, and performance.',
    lessons: ['modern-syntax', 'iterators-generators', 'functional', 'dates-intl', 'modules', 'metaprogramming', 'patterns-performance']
  },
  {
    id: 'browser',
    title: 'JavaScript in the Browser',
    summary: 'Change web pages, react to clicks and typing, and use the features built into the browser.',
    lessons: ['dom', 'events', 'browser-apis']
  },
  {
    id: 'capstone',
    title: 'Capstone Projects',
    summary: 'Three bigger programs that combine everything you have learned.',
    lessons: ['capstone-tasks', 'capstone-bank', 'capstone-dashboard']
  }
];
