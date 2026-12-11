/*
 * The Python course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'basics',
    title: 'Python Basics',
    summary: 'Run your first code, then variables, numbers, text, input, decisions and loops. Everything starts here.',
    lessons: ['start', 'variables', 'numbers', 'strings', 'input-format', 'conditions', 'loops', 'match', 'debugging']
  },
  {
    id: 'data',
    title: 'Data Structures',
    summary: 'Lists, tuples, dictionaries and sets, plus comprehensions and the everyday tools for working with collections.',
    lessons: ['lists', 'tuples', 'dicts', 'sets', 'comprehensions', 'sequences', 'collections', 'nested-data']
  },
  {
    id: 'functions',
    title: 'Functions',
    summary: 'Write your own functions, master every kind of argument, understand scope and closures, pass functions around, and think recursively.',
    lessons: ['functions', 'arguments', 'scope', 'higher-order', 'recursion', 'functools', 'functional']
  },
  {
    id: 'errors-files',
    title: 'Errors, Files and Modules',
    summary: 'Handle errors gracefully, read and write files, work with JSON and CSV data, organise code into modules and packages, and match text patterns with regular expressions.',
    lessons: ['exceptions', 'files', 'json-csv', 'modules', 'regex', 'pathlib', 'logging']
  },
  {
    id: 'oop',
    title: 'Object-Oriented Python',
    summary: 'Model the world with classes: objects and methods, inheritance and composition, special methods, properties, dataclasses, abstract classes, protocols and enums.',
    lessons: ['classes', 'inheritance', 'dunder', 'properties', 'dataclasses', 'abc-protocols', 'attributes', 'design-patterns']
  },
  {
    id: 'pythonic',
    title: 'Pythonic Power Tools',
    summary: 'The features that make Python code short and elegant: iterators and generators, decorators, context managers, the best standard-library helpers, type hints, itertools, dates and times, and sorting with heapq and bisect.',
    lessons: ['iterators', 'decorators', 'context-managers', 'stdlib-tools', 'typing', 'itertools', 'dates-times', 'sorting-heapq']
  },
  {
    id: 'advanced',
    title: 'Advanced Python',
    summary: 'Look under the hood: how memory and references work, async programming, metaprogramming, performance, threads, processes and the GIL, CPython internals and packaging.',
    lessons: ['memory', 'async', 'metaprogramming', 'performance', 'concurrency', 'inside-cpython', 'packaging']
  },
  {
    id: 'working-data',
    title: 'Working with Data',
    summary: 'Real-world data work in plain Python: text and Unicode, statistics and simulations, streaming data pipelines, and the formats the web speaks (URLs, base64, XML, JSON Lines).',
    lessons: ['text-unicode', 'stats-simulation', 'data-pipelines', 'web-formats']
  },
  {
    id: 'testing',
    title: 'Testing and Code Quality',
    summary: 'Prove your code works and keep it easy to change: unittest and pytest, designing tests that catch real bugs, mocks and fakes, and clean, readable, type-checked Python.',
    lessons: ['testing', 'test-design', 'mocking', 'clean-code']
  },
  {
    id: 'capstone',
    title: 'Capstone Projects',
    summary: 'Six bigger programs that combine everything: a library management system, a sales data report, your own calculator language, a text adventure engine, a job scheduler and a mini search engine.',
    lessons: ['capstone-library', 'capstone-data', 'capstone-calc', 'capstone-adventure', 'capstone-scheduler', 'capstone-search']
  },
  {
    id: 'review',
    title: 'Python Interview Prep',
    summary: 'Pull it all together: predict the output of tricky snippets, explain how Python works, and write decorators, caches and generators yourself.',
    lessons: ['py-interview']
  }
];
