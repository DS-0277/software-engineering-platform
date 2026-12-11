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

  // Chapter 4: Joining tables
  w('keys', 'Primary keys and foreign keys', 'key-follow', 'Follow the keys', 'Click an order. Its customer_id points at one customer; order_items rows point back at it.');
  d('keys', 'Many-to-many and junction tables', 'sql-junction', 'A junction table links two tables', 'Each enrollments row pairs one student with one course, and holds facts about that pairing.');
  w('inner-join', 'Matching rows with JOIN', 'join-animator', 'Watch a join happen', 'Step through the books; each finds its author by id.');
  w('outer-joins', 'RIGHT and FULL OUTER JOIN', 'join-compare', 'Four joins, side by side', 'Pick a join type. Green rows matched; blue rows were kept with NULLs.');
  w('self-cross', 'A table that points at itself', 'org-chart', 'The org chart inside one table', 'Every line in the tree is one manager_id pointing at another row of employees.');
  w('join-pitfalls', 'Two "many" sides at once', 'fanout-lab', 'Fan-out makes totals wrong', 'Tick and untick the projects join and watch the salary totals.');

  // Chapter 5: Subqueries, sets and CTEs
  w('subqueries', 'A query inside a query', 'subquery-nest', 'Inside out', 'The inner box runs first; its value drops into the outer query. These are real queries on your engine.');
  w('in-exists', 'EXISTS', 'exists-stepper', 'EXISTS, one customer at a time', 'Step through the outer loop. Tick NOT EXISTS to flip the test.');
  w('sets', 'INTERSECT and EXCEPT', 'set-venn', 'Set operations, live', 'Pick an operation; the shaded area is what you get. The rows below come from the real engine.');
  w('ctes', 'Several steps', 'cte-flow', 'A CTE is a recipe of named steps', 'Click each step to see the table it produces.');

  // Chapter 6: Creating tables
  w('constraints', 'Watching constraints say no', 'constraint-tester', 'Try to sneak in a bad row', 'Pick a row to insert. The real database engine accepts or refuses it.');
  w('foreign-keys', 'Deleting a parent row', 'cascade-lab', 'What happens to the children?', 'Pick an ON DELETE rule and delete Ada.');
  w('table-design', 'Many-to-many in SQL', 'er-diagram', 'The practice databases as diagrams', 'Pick a database to see its tables, keys and the links between them.');
  w('alter-table', 'Dropping a column', 'alter-diff', 'Before and after ALTER TABLE', 'Pick a change to see how the customers table would look afterwards.');

  // Chapter 7: Changing data
  w('update', 'The forgotten WHERE', 'update-preview', 'Which rows will this UPDATE touch?', 'Pick a condition, then tick "forget the WHERE".');
  w('delete', 'Removing rows', 'delete-preview', 'Preview a DELETE', 'Red rows would be deleted. Preview with SELECT before you delete.');
  w('upsert', 'Insert or update?', 'upsert-resolver', 'Conflicts, one row at a time', 'Send the incoming rows. Blue rows are new; highlighted rows were updated.');
  w('transactions', 'SAVEPOINT', 'tx-timeline', 'A money transfer, as a transaction', 'Press the buttons in different orders and watch what everyone else can see.');

  // Chapter 8: Advanced querying
  w('windows', 'Aggregates that keep the rows', 'window-partition', 'Windows with and without partitions', 'Pick a function and a window. These are real queries on your engine.');
  w('frames', 'The window frame', 'frame-slider', 'The frame slides down the rows', 'Move the current row and the frame size. Green rows are inside the frame.');
  w('lag-lead', 'Looking at the previous row', 'lag-lead-arrows', 'Where does LAG look?', 'Click a row. The yellow row borrows the price from the green one.');
  w('recursive', 'Walking a hierarchy', 'recursion-rounds', 'A recursive CTE, round by round', 'Each round feeds only its new rows into the next one.');
  w('views', 'Views on views', 'view-layers', 'Views stacked in layers', 'Pick a layer to run it. Only the bottom layer stores rows.');
  w('json', 'Getting a value out', 'json-explorer', 'Find your way into JSON', 'Pick a profile and click into its settings.');

  // Chapter 9: More SQL tools
  w('indexes', 'The index at the back of the book', 'index-race', 'Full scan vs index lookup', 'Pick an id and press Race. The scan reads rows one by one; the index jumps around a sorted list.');
  w('efficient', 'Keep indexed columns bare', 'plan-compare', 'Before and after, as query plans', 'Pick a pair. Both plans come from the real engine, with the index shown at the top.');
  w('triggers', 'Keeping totals in sync', 'trigger-chain', 'One INSERT, three changes', 'Step through the chain: each trigger sets off the next.');
  w('generated-temp', 'Columns that calculate themselves', 'generated-live', 'A generated column, live', 'Move the sliders. Only quantity and unit_price are written; line_total follows by itself.');
  w('readable', 'Same query, two ways', 'messy-clean', 'Clean up a query, one habit at a time', 'Tick the fixes. The answer stays the same; the query gets easier to read.');

  // Chapter 10: SQL in the real world
  d('app-code', 'The round trip', 'sql-round-trip', 'From your app to the database and back', 'The driver sends the SQL text and the values separately, then turns the rows into objects your code can use.');
  w('injection', 'The fix: placeholders', 'injection-lab', 'Try to break a login form', 'Type a username or pick one of the tries, then switch between the unsafe and the safe app. The queries run on the real engine.');
  w('analytics', 'Funnels', 'funnel-cohort', 'A funnel and a cohort grid', 'Both are drawn from real query results on the streaming database.');
  w('cleaning', 'Look before you fix', 'clean-steps', 'From messy to clean, one fix at a time', 'Tick the fixes in any order and watch the table change.');
  w('dialects', 'One language, four accents', 'dialect-switcher', 'One task, four dialects', 'Pick a task to see how each database writes it. Your engine is outlined.');
})();
