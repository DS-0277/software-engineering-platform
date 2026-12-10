/*
 * The SQL course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'foundations',
    title: 'Foundations',
    summary: 'What a database is, your first queries, filtering with WHERE, sorting and limiting, calculated columns, and the truth about NULL.',
    lessons: ['databases', 'select', 'where', 'order-limit', 'expressions', 'null']
  },
  {
    id: 'values',
    title: 'Working with Values',
    summary: 'Text functions and pattern matching, numbers and rounding, dates and times, choosing with CASE, and data types with CAST.',
    lessons: ['text', 'numbers', 'dates', 'case', 'types']
  }
];
