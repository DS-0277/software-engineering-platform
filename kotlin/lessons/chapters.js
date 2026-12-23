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
  },
  {
    id: 'lambdas',
    title: 'Lambdas and Functional Kotlin',
    summary: 'Functions as values, closures, inlining, extension functions, and the five scope functions.',
    lessons: ['lambdas', 'higher-order', 'inline-functions', 'function-references', 'extension-functions', 'extension-rules', 'scope-functions']
  },
  {
    id: 'collections',
    title: 'Collections and Sequences',
    summary: 'Lists, sets, maps and arrays, and the functions that turn one collection into another without a single loop.',
    lessons: ['lists', 'sets-maps', 'arrays', 'transforming', 'aggregating', 'sequences', 'building-collections']
  },
  {
    id: 'generics-chapter',
    title: 'Generics and the Type System',
    summary: 'Code for any type that still knows its type: bounds, in and out, types that survive, and the edges of the type tree.',
    lessons: ['generics', 'variance', 'projections', 'reified', 'any-unit-nothing']
  },
  {
    id: 'toolkit',
    title: 'The Advanced Toolkit',
    summary: 'Operators, receivers, builders, contexts, annotations, reflection and generated code: how Kotlin libraries get their charm.',
    lessons: ['operators', 'receivers', 'type-safe-builders', 'context-parameters', 'annotations', 'reflection', 'code-generation']
  },
  {
    id: 'coroutines',
    title: 'Coroutines',
    summary: 'Doing many things at once without blocking anybody: suspending, scopes, cancellation, failures and shared state.',
    lessons: ['why-coroutines', 'coroutine-builders', 'structured-concurrency', 'dispatchers', 'cancellation', 'supervision', 'shared-state', 'coroutines-inside']
  },
  {
    id: 'flow-chapter',
    title: 'Flow',
    summary: 'Values that keep coming: cold and hot flows, operators that know about time, and a search box built like in a real app.',
    lessons: ['cold-flows', 'flow-operators', 'flow-context', 'hot-flows', 'combining-flows']
  },
  {
    id: 'java-libraries',
    title: 'Java Interop and Libraries',
    summary: 'Work with Java in both directions, build with Gradle, and use the libraries every project needs: JSON, files and time.',
    lessons: ['calling-java', 'called-from-java', 'gradle-kotlin', 'serialization', 'files', 'time']
  },
  {
    id: 'testing',
    title: 'Testing and Quality',
    summary: 'Write tests that catch mistakes, move the clock in tests of coroutines, keep code tidy, and make it fast where it counts.',
    lessons: ['kotlin-test', 'coroutine-tests', 'kotest-mockk', 'style', 'performance']
  },
  {
    id: 'real-world',
    title: 'Kotlin in the Real World',
    summary: 'An Android screen, a server, one core for many apps, and small tools for the terminal, each explained by the language features behind it.',
    lessons: ['android-compose', 'ktor', 'multiplatform', 'scripts-cli']
  },
  {
    id: 'capstones',
    title: 'Capstone Projects',
    summary: 'Six complete programs, each in two milestones and a final build: money, a game, a language of your own, a library, a café and a live dashboard.',
    lessons: ['cap-splitter', 'cap-adventure', 'cap-recipes', 'cap-library', 'cap-cafe', 'cap-dashboard']
  },
  {
    id: 'interview',
    title: 'Interview Prep and Final Exam',
    summary: 'The questions that are really asked, programs with a surprise, a check for weak spots, and 60 questions about everything.',
    lessons: ['kt-interview', 'kt-predict', 'kt-review']
  }
];
