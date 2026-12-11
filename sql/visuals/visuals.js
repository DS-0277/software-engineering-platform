/*
 * Which picture or widget appears where in the SQL course.
 *   lesson: lesson id        after: the start of a section heading
 *   kind:   'widget' (interactive) or 'diagram' (a picture)
 */
(function () {
  function w(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  function d(lesson, after, name, title, caption) { VIS.list.push({ lesson: lesson, after: after, kind: 'diagram', name: name, title: title, caption: caption }); }

  // Chapter 1: Foundations
  d('databases', 'Tables, rows and columns', 'sql-table-anatomy', 'The parts of a table', 'Every row has the same columns. The primary key picks out one row; a foreign key points at a row in another table.');
  w('databases', 'The Bookshop database', 'db-room-3d', 'The bookshop, table by table', 'Each block is a table; the lines are foreign keys. Pick a table to see its first rows.');
  d('databases', 'From your query to the answer', 'sql-query-trip', 'What happens when you press Run');
  w('select', 'SELECT ... FROM', 'select-picker', 'Build a SELECT list');
  w('where', 'WHERE keeps the rows', 'where-gate', 'WHERE as a gate', 'Change the condition. Green rows pass; faded rows are dropped.');
  w('where', 'Brackets and precedence', 'and-or-lab', 'Where do the brackets go?');
  w('order-limit', 'Sorting by several columns', 'sort-lab', 'The sorting lab', 'Pick the sort keys and the direction, then slide LIMIT to keep only the top rows.');
  w('expressions', 'Naming columns with AS', 'expr-builder', 'A calculated column, live');
  d('null', 'NULL means', 'sql-null-not-zero', 'Zero, empty, and NULL');
  w('null', 'TRUE, FALSE and UNKNOWN', 'null-logic', 'Three-valued logic', 'Pick A, an operator and B. Yellow means UNKNOWN.');
})();
