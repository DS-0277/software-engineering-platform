/*
 * The Dart course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'start',
    title: 'Getting Started',
    summary: 'What Dart is, your first program, names and values, numbers and text, how to read what the compiler tells you, and how a program is made.',
    lessons: ['dart-start', 'first-program', 'var-final-const', 'numbers', 'strings', 'compiler-errors', 'how-it-runs']
  },
  {
    id: 'functions',
    title: 'Decisions, Loops and Functions',
    summary: 'Conditions and loops, functions with named and optional parameters, cascades, exceptions, and how files share their code.',
    lessons: ['conditions', 'loops', 'functions', 'parameters', 'cascades', 'exceptions', 'libraries']
  },
  {
    id: 'null-safety',
    title: 'Null Safety',
    summary: 'Values that may be missing: how the types show them, and the right tool for each situation.',
    lessons: ['nullable', 'null-operators', 'promotion', 'late-required', 'outside-nulls']
  },
  {
    id: 'classes',
    title: 'Classes and Objects',
    summary: 'Fields, every kind of constructor, getters and setters, inheritance, interfaces, and when two objects count as equal.',
    lessons: ['classes', 'primary-constructors', 'constructors', 'const-factory', 'getters-setters', 'inheritance', 'interfaces', 'static-equality']
  },
  {
    id: 'reuse',
    title: 'Mixins, Modifiers and Extensions',
    summary: 'Sharing code without a common parent, deciding what others may do with a class, enums with abilities, and new tools for old types.',
    lessons: ['mixins', 'mixin-stack', 'class-modifiers', 'enums', 'dot-shorthands', 'extensions', 'extension-types']
  },
  {
    id: 'patterns',
    title: 'Records and Patterns',
    summary: 'Bundling values without a class, taking them apart again, and switches that the compiler checks for completeness.',
    lessons: ['records', 'destructuring', 'switch', 'pattern-kinds', 'container-patterns', 'sealed', 'if-case']
  },
  {
    id: 'functions-as-values',
    title: 'Functions as Values',
    summary: 'Passing functions around: lambdas, closures, tear-offs, callable objects and your own operators.',
    lessons: ['function-types', 'closures', 'tear-offs', 'typedefs-callables', 'operators']
  },
  {
    id: 'collections',
    title: 'Collections',
    summary: 'Lists, sets and maps, how to build and transform them, and why much of it happens only on demand.',
    lessons: ['lists', 'sets-maps', 'building', 'transforming', 'lazy', 'generators', 'unmodifiable']
  },
  {
    id: 'generics',
    title: 'Generics',
    summary: 'Code that works for every type and still checks everything, and the special types at both ends of the family.',
    lessons: ['generics', 'bounds', 'variance', 'reified', 'special-types']
  },
  {
    id: 'async',
    title: 'Futures and async',
    summary: 'Waiting without standing still: Futures, async and await, errors that arrive later, and the event loop underneath.',
    lessons: ['why-async', 'futures', 'async-await', 'async-errors', 'several-futures', 'event-loop', 'completers-zones']
  },
  {
    id: 'streams',
    title: 'Streams',
    summary: 'Values that keep coming: reading, making and transforming streams, feeding them from outside, and keeping them under control.',
    lessons: ['reading-streams', 'async-star', 'transforming-streams', 'controllers', 'broadcast', 'stream-control']
  },
  {
    id: 'isolates',
    title: 'Isolates',
    summary: 'Heavy work on a second track: how isolates run, talk to each other, and when they are worth it.',
    lessons: ['why-isolates', 'isolate-run', 'ports', 'when-isolates']
  },
  {
    id: 'packages',
    title: 'Libraries and Packages',
    summary: 'pub, your own packages, JSON, files, dates and web services: Dart meets the rest of the world.',
    lessons: ['pub', 'own-package', 'json', 'codegen', 'io', 'dates-regexp', 'web-services']
  },
  {
    id: 'quality',
    title: 'Testing and Quality',
    summary: 'Tests that run in seconds, a clock you can wind, stand-ins, tidy code, and finding the slow place.',
    lessons: ['testing', 'testing-async', 'fakes-mocks', 'style-analysis', 'performance']
  },
  {
    id: 'real',
    title: 'Dart in the Real World',
    summary: 'Tools for the terminal, a server, the browser, and libraries written in C.',
    lessons: ['cli', 'server', 'web-dart', 'ffi']
  },
  {
    id: 'capstones',
    title: 'Capstone Projects',
    summary: 'Six complete programs, built step by step.',
    lessons: ['cap-budget', 'cap-cards', 'cap-calculator', 'cap-recipes', 'cap-station', 'cap-dashboard']
  },
  {
    id: 'interview',
    title: 'Interview Preparation and Review',
    summary: 'Questions from beginner to senior, programs with a surprise, and the final exam.',
    lessons: ['interview', 'predict', 'review']
  }
];
