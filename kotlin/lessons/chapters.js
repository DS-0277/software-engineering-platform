/*
 * The Kotlin course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'start',
    title: 'Getting Started',
    summary: 'What Kotlin is, your first program, names and types, numbers and text, and how to read what the compiler tells you.',
    lessons: ['kt-start', 'first-program', 'val-var', 'numbers', 'strings', 'compiler-errors', 'how-it-runs']
  },
  {
    id: 'functions',
    title: 'Decisions, Loops and Functions',
    summary: 'Branches that give values, ranges and loops, every form of function, equality, exceptions, and who can see what.',
    lessons: ['if-when', 'ranges-loops', 'functions', 'function-forms', 'equality', 'exceptions', 'packages']
  },
  {
    id: 'null-safety',
    title: 'Null Safety',
    summary: 'Values that may be missing: how the types show them, and the right tool for each situation.',
    lessons: ['nullable-types', 'safe-calls', 'smart-casts', 'null-tools', 'nulls-outside']
  },
  {
    id: 'classes',
    title: 'Classes and Objects',
    summary: 'Constructors, properties, inheritance and interfaces, plus the short forms Kotlin is known for: data classes, enums and objects.',
    lessons: ['classes', 'properties', 'inheritance', 'interfaces', 'data-classes', 'destructuring', 'enums', 'objects']
  },
  {
    id: 'types',
    title: 'Modelling with Types',
    summary: 'Sealed families, exhaustive when, value classes and delegation: making wrong states impossible to write.',
    lessons: ['sealed', 'exhaustive-when', 'value-classes', 'nested-inner', 'class-delegation', 'delegated-properties']
  }
];
