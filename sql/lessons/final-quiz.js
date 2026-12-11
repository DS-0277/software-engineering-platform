/*
 * The SQL course's final exam: 35 questions from every chapter.
 */
window.FINAL_QUIZ = {
  title: 'SQL Final Exam',
  summary: '35 questions from every chapter. Score 70% or more to pass.',
  questions: [
    // Chapter 1: Foundations
    { q: 'Which clause picks the rows to keep?', options: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'], answer: 2, explain: 'WHERE keeps the rows where its condition is true.' },
    { q: 'How do you find rows where <code>email</code> is missing?', options: ['email = NULL', 'email IS NULL', "email = ''", 'email == NULL'], answer: 1, explain: '= NULL is never true. IS NULL is the right test.' },
    { q: 'Which query returns the 3 most expensive books?', options: ['SELECT * FROM books LIMIT 3', 'SELECT * FROM books ORDER BY price DESC LIMIT 3', 'SELECT TOP 3 FROM books', 'SELECT * FROM books ORDER BY price LIMIT 3'], answer: 1, explain: 'Sort from most to least expensive, then keep 3.' },
    { q: "<code>WHERE genre = 'Fantasy' OR genre = 'Mystery' AND price &lt; 10</code> keeps…", options: ['Cheap Fantasy and cheap Mystery books', 'All Fantasy books, plus Mystery books under 10', 'Only books under 10', 'Nothing'], answer: 1, explain: 'AND binds tighter than OR. Use brackets to say what you mean.' },
    // Chapter 2: Values
    { q: "What does <code>name LIKE 'A%'</code> match?", options: ['Names that contain A', 'Names that start with A', 'Names that end with A', 'Only the name A'], answer: 1, explain: '% stands for any number of characters.' },
    { q: 'What does <code>COALESCE(city, \'unknown\')</code> return when city is NULL?', options: ['NULL', "'unknown'", 'An error', "''"], answer: 1, explain: 'COALESCE returns its first non-NULL argument.' },
    { q: 'Which CASE gives "cheap" below 10 and "regular" otherwise?', options: ["CASE price < 10 THEN 'cheap' END", "CASE WHEN price < 10 THEN 'cheap' ELSE 'regular' END", "IF price < 10 'cheap' ELSE 'regular'", "CASE WHEN price < 10 'cheap' OTHERWISE 'regular'"], answer: 1, explain: 'CASE WHEN … THEN … ELSE … END.' },
    // Chapter 3: Aggregates
    { q: 'COUNT(*) and COUNT(email) differ when…', options: ['Never', 'Some emails are NULL', 'Emails repeat', 'The table is empty'], answer: 1, explain: 'COUNT(column) skips NULLs; COUNT(*) counts rows.' },
    { q: 'Where does a condition on <code>COUNT(*)</code> go?', options: ['WHERE', 'HAVING', 'ORDER BY', 'FROM'], answer: 1, explain: 'WHERE runs before grouping; HAVING filters groups.' },
    { q: 'In which order does the database really run these?', options: ['SELECT, FROM, WHERE, GROUP BY', 'FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY', 'WHERE, FROM, SELECT, ORDER BY', 'ORDER BY, SELECT, FROM'], answer: 1, explain: 'That is why a SELECT alias can be used in ORDER BY but not in WHERE (in standard SQL).' },
    // Chapter 4: Joins
    { q: 'Customers with no orders disappear from the result. Which join keeps them?', options: ['INNER JOIN', 'customers LEFT JOIN orders', 'orders LEFT JOIN customers', 'CROSS JOIN'], answer: 1, explain: 'LEFT JOIN keeps every row of the left table.' },
    { q: 'After a LEFT JOIN, you add <code>WHERE o.status = \'shipped\'</code>. What happens to customers with no orders?', options: ['They stay, with NULLs', 'They disappear: NULL = \'shipped\' is not true', 'They become shipped', 'An error'], answer: 1, explain: 'Put conditions on the right table in the ON clause to keep them.' },
    { q: 'Joining a table to itself (employees to their managers) is called…', options: ['A cross join', 'A self join', 'A natural join', 'A union'], answer: 1, explain: 'Give the two copies different aliases.' },
    { q: 'Joining customers to both orders and reviews at once makes totals too big because…', options: ['Joins are slow', 'Each order row is repeated for every review (fan-out)', 'NULLs are counted', 'Of rounding'], answer: 1, explain: 'Aggregate each "many" side separately first.' },
    // Chapter 5: Subqueries and CTEs
    { q: '<code>NOT IN (SELECT author_id FROM books)</code> returns nothing at all. Most likely cause?', options: ['The table is empty', 'The subquery returns a NULL', 'NOT IN is not allowed', 'Missing DISTINCT'], answer: 1, explain: 'Any NULL in the list makes NOT IN unknown. Use NOT EXISTS.' },
    { q: 'What does UNION do that UNION ALL does not?', options: ['Sorts the rows', 'Removes duplicate rows', 'Joins tables', 'Keeps NULLs'], answer: 1, explain: 'UNION ALL keeps every row and is faster.' },
    { q: 'A CTE (WITH name AS (…)) is…', options: ['A stored table', 'A named step that lives for one query', 'An index', 'A trigger'], answer: 1, explain: 'It makes long queries read top to bottom.' },
    // Chapter 6: Tables
    { q: 'Which constraint stops two customers sharing an email?', options: ['NOT NULL', 'CHECK', 'UNIQUE', 'DEFAULT'], answer: 2, explain: 'UNIQUE refuses duplicates.' },
    { q: 'A foreign key on <code>orders.customer_id</code> guarantees that…', options: ['Every customer has an order', 'Each order points at a customer that exists', 'customer_id is unique', 'Orders are sorted'], answer: 1, explain: 'It refuses ids that are not in customers.' },
    { q: 'Students and courses are many-to-many. How is that stored?', options: ['A list of course ids in a text column', 'A junction table with student_id and course_id', 'One table with both', 'It cannot be'], answer: 1, explain: 'Each enrollment row links one student and one course.' },
    // Chapter 7: Changing data
    { q: 'What does <code>UPDATE books SET price = 0;</code> change?', options: ['Nothing without WHERE', 'Every row in books', 'The first row', 'Only NULL prices'], answer: 1, explain: 'No WHERE means every row. Preview with SELECT first.' },
    { q: "In <code>ON CONFLICT (id) DO UPDATE SET stock = excluded.stock</code>, <code>excluded</code> is…", options: ['The old row', 'The row you tried to insert', 'A deleted row', 'A table name'], answer: 1, explain: 'It holds the values of the attempted insert.' },
    { q: 'Halfway through a money transfer the second UPDATE fails. With a transaction you…', options: ['COMMIT anyway', 'ROLLBACK, so the first change is undone too', 'Run the second UPDATE twice', 'Nothing can be done'], answer: 1, explain: 'All or nothing: that is the A in ACID.' },
    // Chapter 8: Advanced querying
    { q: 'How is <code>SUM(salary) OVER (PARTITION BY dept)</code> different from GROUP BY dept?', options: ['It is the same', 'It keeps every row and adds the department total to each', 'It only works on one department', 'It sorts the rows'], answer: 1, explain: 'Window functions keep the rows.' },
    { q: 'Three books tie for first place. RANK() gives the next book…', options: ['2', '3', '4', '1'], answer: 2, explain: 'RANK skips: 1, 1, 1, 4. DENSE_RANK would give 2.' },
    { q: 'Which gives last month\'s revenue on each month\'s row?', options: ['LEAD(revenue) OVER (ORDER BY month)', 'LAG(revenue) OVER (ORDER BY month)', 'FIRST_VALUE(revenue)', 'MAX(revenue)'], answer: 1, explain: 'LAG looks back; LEAD looks ahead.' },
    { q: 'A recursive CTE stops when…', options: ['It reaches 100 rows', 'The recursive part returns no new rows', 'The anchor runs', 'You press Stop'], answer: 1, explain: 'Always make sure it can end.' },
    { q: "<code>settings -&gt;&gt; 'device'</code> returns…", options: ['JSON', 'A plain value such as text', 'The key name', 'An array'], answer: 1, explain: '-> keeps JSON; ->> unwraps the value.' },
    // Chapter 9: Tools
    { q: 'An index on <code>(customer_id, order_date)</code> helps most with…', options: ["WHERE order_date > '2024-06-01'", 'WHERE customer_id = 3', 'WHERE status = \'pending\'', 'ORDER BY price'], answer: 1, explain: 'Composite indexes work from the leftmost column.' },
    { q: "Why can't an index on order_date help <code>WHERE strftime('%Y', order_date) = '2024'</code>?", options: ['Indexes only work on numbers', 'The column is wrapped in a function, so its sorted order cannot be used', 'strftime is slow', 'It can'], answer: 1, explain: 'Compare the bare column to a range instead.' },
    { q: 'In a trigger, <code>OLD.price</code> means…', options: ['The new price', 'The price before the change', 'The average price', 'The first price ever'], answer: 1, explain: 'OLD is the row before; NEW is the row after.' },
    // Chapter 10: Real world
    { q: 'What actually prevents SQL injection?', options: ['Removing spaces from input', 'Placeholders (parameterized queries)', 'Upper-case SQL', 'Hiding table names'], answer: 1, explain: 'The values travel separately from the SQL text.' },
    { q: "How do you write the name O'Brien inside a SQL string?", options: ["'O\\'Brien'", "'O''Brien'", '"O\'Brien"', "'O'Brien'"], answer: 1, explain: 'Two single quotes mean one quote character.' },
    { q: 'To keep one row per email and drop the copies, number them with…', options: ['RANK() OVER (ORDER BY email)', 'ROW_NUMBER() OVER (PARTITION BY email ORDER BY id)', 'COUNT(*) OVER ()', 'DISTINCT id'], answer: 1, explain: 'Then keep the rows numbered 1.' },
    { q: 'Which is the portable way to replace NULL?', options: ['IFNULL', 'ISNULL', 'NVL', 'COALESCE'], answer: 3, explain: 'COALESCE is standard SQL and works everywhere.' }
  ]
};
