/*
 * The Swift course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'start',
    title: 'Getting Started',
    summary: 'What Swift is, your first program, constants and variables, numbers and text, types and tuples, and how to read what the compiler tells you.',
    lessons: ['swift-start', 'first-program', 'let-var', 'numbers', 'strings', 'types-tuples', 'compiler-errors']
  },
  {
    id: 'flow',
    title: 'Decisions, Loops and Functions',
    summary: 'Conditions that give a value, loops, switch, functions whose calls read like a sentence, guard and defer, and where a name is known.',
    lessons: ['conditions', 'loops', 'switch-basics', 'functions', 'parameters', 'guard-defer', 'scope']
  },
  {
    id: 'optionals',
    title: 'Optionals',
    summary: 'A type for a value that may be missing, and every good way to open it: if let, guard let, chaining, defaults and casting.',
    lessons: ['optionals', 'if-let', 'chaining', 'force-unwrap', 'optional-map', 'casting']
  },
  {
    id: 'structs',
    title: 'Structs, Classes and Properties',
    summary: 'Your own types: structs that are copied, classes that are shared, properties that calculate or watch, initializers, and inheritance.',
    lessons: ['structs', 'value-reference', 'mutating', 'properties', 'observers-static', 'initializers', 'inheritance', 'struct-or-class']
  },
  {
    id: 'enums',
    title: 'Enums and Pattern Matching',
    summary: 'Types with a fixed list of cases, data that travels with a case, patterns in every corner of the language, and states that cannot go wrong.',
    lessons: ['enums', 'associated-values', 'exhaustive', 'patterns', 'recursive-enums', 'modelling-state']
  },
  {
    id: 'closures',
    title: 'Closures and Functional Style',
    summary: 'Functions as values, the many short forms of a closure, what it packs into its bag, and lists handled with map, filter, reduce and key paths.',
    lessons: ['function-values', 'closure-syntax', 'capturing', 'escaping', 'map-filter-reduce', 'key-paths']
  },
  {
    id: 'collections',
    title: 'Collections',
    summary: 'Arrays, dictionaries and sets, copies that cost nothing until you write, your own sequences, lazy work and sorting.',
    lessons: ['arrays', 'dictionaries', 'sets', 'copy-on-write', 'sequence-collection', 'lazy-collections', 'sorting']
  },
  {
    id: 'protocols',
    title: 'Protocols and Extensions',
    summary: 'Abilities instead of family trees: protocols, extensions, default implementations, associated types, and the difference between some and any.',
    lessons: ['protocols', 'extensions', 'default-implementations', 'everyday-protocols', 'associated-types', 'some-any', 'protocol-oriented']
  },
  {
    id: 'generics',
    title: 'Generics',
    summary: 'Code that is written once and works for every type: gaps, conditions, short signatures, parameter packs, and what it all costs.',
    lessons: ['generic-functions', 'constraints', 'primary-associated-types', 'parameter-packs', 'generic-cost']
  },
  {
    id: 'errors',
    title: 'Errors',
    summary: 'Throwing and catching, optional results, typed errors, Result, and when stopping the program is the right answer.',
    lessons: ['throwing', 'try-optional', 'typed-throws', 'result', 'error-or-crash']
  },
  {
    id: 'memory',
    title: 'Memory',
    summary: 'How Swift counts who holds an object, knots that never open, weak and unowned references, exclusive access, and where values live.',
    lessons: ['arc', 'retain-cycles', 'weak-unowned', 'closure-cycles', 'exclusivity', 'memory-map']
  },
  {
    id: 'concurrency',
    title: 'Concurrency',
    summary: 'Waiting without blocking, several jobs at once, stopping politely, actors that guard their data, and a compiler that finds data races.',
    lessons: ['async-await', 'async-let', 'task-groups', 'tasks-cancellation', 'actors', 'main-actor', 'sendable', 'async-sequences', 'continuations']
  },
  {
    id: 'ownership',
    title: 'Ownership and Speed',
    summary: 'Things that exist only once, lending and handing over, safe windows into memory, what Swift 6.4 adds, and how to find slow code.',
    lessons: ['noncopyable', 'borrow-consume', 'span', 'new-in-64', 'performance']
  },
  {
    id: 'special',
    title: 'Special Syntax',
    summary: 'The tools behind the at signs and braces: property wrappers, result builders, macros, subscripts, operators, regular expressions and availability.',
    lessons: ['property-wrappers', 'result-builders', 'macros', 'subscripts', 'operators', 'regex', 'attributes']
  },
  {
    id: 'real',
    title: 'Swift in the Real World',
    summary: 'Modules and packages, JSON and Foundation, tests, command-line tools, servers, other languages, and good style.',
    lessons: ['modules', 'packages', 'codable', 'foundation', 'testing', 'testing-async', 'command-line', 'servers', 'other-languages', 'style']
  },
  {
    id: 'capstones',
    title: 'Capstone Projects',
    summary: 'Six programs from beginning to end: tickets, bakery orders, a text adventure, a typed inventory, an HTML builder and harbour traffic control.',
    lessons: ['cap-tickets', 'cap-bakery', 'cap-adventure', 'cap-inventory', 'cap-html', 'cap-traffic']
  },
  {
    id: 'interview',
    title: 'Interview Prep and Final Exam',
    summary: 'Questions from beginner to senior, programs that trip people up, a check that finds your gaps, and the final exam.',
    lessons: ['interview', 'predict', 'review']
  }
];
