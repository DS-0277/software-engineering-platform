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
  },
  {
    id: 'aggregates',
    title: 'Aggregating Data',
    summary: 'Summaries with COUNT, SUM and AVG, groups with GROUP BY and HAVING, the order a query really runs in, and pivot tables.',
    lessons: ['aggregates', 'group-by', 'having', 'query-order', 'advanced-agg']
  },
  {
    id: 'joins',
    title: 'Joining Tables',
    summary: 'Keys and relationships, INNER and outer joins, chains of joins through junction tables, self joins, CROSS JOIN, and the traps that make totals go wrong.',
    lessons: ['keys', 'inner-join', 'outer-joins', 'many-joins', 'self-cross', 'join-pitfalls']
  },
  {
    id: 'subqueries',
    title: 'Subqueries, Sets and CTEs',
    summary: 'Queries inside queries: scalar subqueries, IN and EXISTS, correlated subqueries, derived tables, UNION and friends, and readable step-by-step queries with WITH.',
    lessons: ['subqueries', 'in-exists', 'correlated', 'derived', 'sets', 'ctes']
  },
  {
    id: 'tables',
    title: 'Creating Tables',
    summary: 'Design your own tables: types, constraints, foreign keys, tables that work together, and changing a schema safely.',
    lessons: ['create-table', 'constraints', 'foreign-keys', 'table-design', 'alter-table']
  },
  {
    id: 'changing',
    title: 'Changing Data',
    summary: 'INSERT, UPDATE and DELETE (safely), upserts with ON CONFLICT, and transactions that make several changes all-or-nothing.',
    lessons: ['insert', 'update', 'delete', 'upsert', 'transactions']
  },
  {
    id: 'advanced',
    title: 'Advanced Querying',
    summary: 'Window functions and frames, LAG and LEAD, recursive CTEs for hierarchies, views, and reading and building JSON.',
    lessons: ['windows', 'frames', 'lag-lead', 'recursive', 'views', 'json']
  },
  {
    id: 'tools',
    title: 'More SQL Tools',
    summary: 'Indexes and query plans, habits for fast SQL, triggers, generated columns and temporary tables, and SQL that is easy to read.',
    lessons: ['indexes', 'efficient', 'triggers', 'generated-temp', 'readable']
  },
  {
    id: 'real-world',
    title: 'SQL in the Real World',
    summary: 'SQL from application code, SQL injection and security, everyday analytics recipes, cleaning messy data, and how databases differ.',
    lessons: ['app-code', 'injection', 'analytics', 'cleaning', 'dialects']
  },
  {
    id: 'capstones',
    title: 'Capstone Projects',
    summary: 'Three bigger projects that use the whole course: store analytics, a library system designed from a brief, and streaming insights.',
    lessons: ['capstone-store', 'capstone-library', 'capstone-streaming']
  }
];
