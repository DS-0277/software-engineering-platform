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

  // Chapter 2: Working with values
  w('text', 'LIKE: matching', 'like-lab', 'The LIKE pattern tester', 'Type a pattern or pick one. Green titles match.');
  w('numbers', 'Rounding', 'division-lab', 'Division and rounding explorer', 'Change a and b. Red means the fraction was thrown away.');
  d('dates', 'Filtering by date', 'sql-half-open', 'A half-open range catches the whole month', 'BETWEEN stops at midnight on the 31st; >= the 1st AND < the next 1st catches every moment.');
  w('dates', 'Adding and subtracting time', 'date-shift', 'Move a date', 'Pick a date, a unit and an amount. Switch engines to compare month arithmetic.');
  w('case', 'Order matters', 'case-stepper', 'Step through a CASE', 'Slide the price. Tick "wrong order" to see why the narrow condition goes first.');
  w('types', 'Relaxed vs strict typing', 'type-compare', 'Same SQL, two engines', 'Pick an expression. Your current engine is highlighted.');

  // Chapter 3: Aggregating data
  w('aggregates', 'Many rows in, one row out', 'agg-collapse', 'Rows collapse into one value', 'Pick a function and a column. Faded rows hold NULL and are skipped.');
  w('group-by', 'One summary row per group', 'group-buckets', 'Rows sorted into buckets', 'Pick what to group by and which aggregate to run in each bucket.');
  w('having', 'WHERE and HAVING together', 'where-having', 'A two-stage filter', 'WHERE drops rows first; HAVING drops whole groups after counting.');
  w('query-order', 'Written order vs running order', 'query-pipeline', 'Step through a query', 'Press Next to watch the database work through the query in its real order.');
  w('advanced-agg', 'Conditional aggregation', 'pivot-builder', 'Pivot table builder', 'Each status you pick becomes a column, counted with SUM(CASE ...).');
})();
