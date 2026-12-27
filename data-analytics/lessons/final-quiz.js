/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation)
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter }); }
  ask(1, '"How many ferns should we order for August?" What kind of question is this?', ['Descriptive', 'Diagnostic', 'Predictive', 'Prescriptive'], 3, 'It asks what to do. A forecast is needed on the way, but the answer is an order.');
  ask(1, 'Who keeps the pipelines running that bring data from the shops into the analysis database?', ['The data analyst', 'The data engineer', 'The data scientist', 'The stakeholder'], 1, 'Collecting and moving data reliably is data engineering.');
  ask(1, 'The parts of a total add up to less than the total itself. What do you check first?', ['Whether the chart starts at zero', 'Whether some rows belong to a group that you didn\'t list, or to none', 'Whether the computer is fast enough', 'Whether the numbers are formatted as dollars'], 1, 'Missing or misspelled group names are the usual reason.');
  ask(2, 'Which question can be answered with data as it stands?', ['"Are our customers happy?"', '"How is Online doing?"', '"Did more than 5% of the online orders from April to June 2026 come back, compared with 4% a year earlier?"', '"What about the returns?"'], 2, 'Measure, group, time and comparison are all named.');
  ask(2, 'Somebody asks for a weekly table with 40 columns. What do you ask first?', ['"Which colours would you like?"', '"What will you decide with it?"', '"Why don\'t you do it yourself?"', '"Can I have more time?"'], 1, 'The decision shows what is really needed, and it is usually much less.');
  ask(2, 'Sales = orders × average amount of an order. Orders are up by 10% and sales are flat. What happened to the average amount?', ['It rose by 10%', 'It stayed the same', 'It fell by about 9%', 'It can\'t be said'], 2, '1 / 1.10 = 0.91, so about 9% less.');
  ask(3, '"One row is one product in one order." What does this sentence describe?', ['The size of the table', 'The grain', 'The key', 'The format'], 1, 'What one row stands for decides what you may count, add up and join.');
  ask(3, 'Which column is an identifier, although it consists of digits?', ['Quantity', 'Unit price', 'Order number', 'Days until delivery'], 2, 'You can look it up and count different ones, but its sum or average has no meaning.');
  ask(3, 'A survey among people who have been customers for years shows 95% happy customers. What is the main problem?', ['95% is not enough', 'The question is too short', 'Unhappy customers have already left and couldn\'t be asked', 'Long-time customers don\'t like surveys'], 2, 'Survivorship bias: only those who are left are in the data.');
  ask(3, 'How do you make the table "shop, Jan, Feb, Mar" tidy?', ['Add a row with totals', 'Merge the cells of the months', 'One row per shop and month, with the columns shop, month and sales', 'Make one table per month'], 2, 'This step is called unpivot.');
  ask(4, 'You fill <code>=B2/B7</code> down, and from the second row on you get #DIV/0!. What is missing?', ['<code>=B2/B7*100</code>', 'A dollar sign: <code>=B2/B$7</code>', '<code>IFERROR</code>', 'A second pair of brackets'], 1, 'The total has to stay in place while the row moves along.');
  ask(4, 'Which formula adds up the May sales, if real dates stand in column A?', ['<code>=SUMIFS(B:B, A:A, "May")</code>', '<code>=SUMIFS(B:B, A:A, 5)</code>', '<code>=SUMIFS(B:B, A:A, "&gt;="&amp;DATE(2026,5,1), A:A, "&lt;"&amp;DATE(2026,6,1))</code>', '<code>=SUM(MONTH(A:A)=5)</code>'], 2, 'A period needs a beginning and an end. "Before the first of the next month" also catches times on the last day.');
  ask(4, 'You filter a list to one shop. What does <code>=SUM(C2:C500)</code> show now?', ['Only the visible rows', 'All rows, as before', '0', 'An error'], 1, '<code>SUBTOTAL(109, ...)</code> leaves out hidden rows.');
  ask(5, 'Which formula finds the discount for an order of $249, if the bands begin at 0, 100, 250 and 500?', ['<code>XLOOKUP(249, from, rate)</code>', '<code>XLOOKUP(249, from, rate, , -1)</code>', '<code>XLOOKUP(249, from, rate, , 1)</code>', '<code>COUNTIF(from, 249)</code>'], 1, '<code>-1</code> means exact or next smaller: the band from $100.');
  ask(5, 'A PivotTable has shops in columns and shows "% of column total" for sales by category. What adds up to 100%?', ['Each row', 'Each column, so each shop', 'The whole table', 'Nothing'], 1, 'The column is the whole here.');
  ask(5, 'What is the best place for an assumption such as "3% commission"?', ['In each formula', 'In your head', 'In an input cell with a name, unit and source', 'In the file name'], 2, 'Then it can be seen, checked and changed.');
  ask(5, 'What belongs on a sheet called "Checks"?', ['A list of the colleagues', 'Formulas that compare totals, count duplicates and look for errors, each with OK or "look here"', 'A copy of the data', 'The older versions'], 1, 'A failed check is visible before somebody uses the number.');
  ask(6, 'What belongs to profiling a column?', ['Correcting the typing errors', 'Number of rows, blanks, smallest and largest value, different values', 'Building a chart for the report', 'Deleting the outliers'], 1, 'First look, then decide.');
  ask(6, 'In a table of daily sales, a cell is empty because the shop was closed. What do you do for "average sales per opening day"?', ['Write 0', 'Leave it empty, so that the day doesn\'t count', 'Take the average of the neighbours', 'Delete the month'], 1, 'Nobody expected sales on this day.');
  ask(6, 'Your cleaned total is exactly $48.00 below the books. What do you look for?', ['Swapped digits', 'A single missing row with this amount', 'A wrong tax rate', 'Rounding'], 1, 'A difference that equals one single value is usually one lost row.');
  ask(6, 'Which order is right for messy town names?', ['Mapping table, capital letters, spaces', 'Spaces, capital letters, then a mapping table for the rest', 'Delete all rare ones', 'Sort, then number them'], 1, 'Every step makes the list for the mapping shorter.');
  ask(7, 'What is the main advantage of recorded steps over cleaning by hand?', ['They need no source', 'The data gets smaller', 'The same work can be repeated and checked with one click', 'Mistakes are no longer possible'], 2, 'And a mistake in step 3 is corrected in step 3.');
  ask(7, 'A budget table has one column per month. Which step makes it ready for calculating?', ['Pivot', 'Unpivot all columns except the shop', 'Append', 'Remove duplicates'], 1, 'And new months are included by themselves.');
  ask(7, 'After a left outer merge you have more rows than before. Why?', ['The types don\'t fit', 'Some keys found no partner', 'A key occurs several times in the second table', 'Left outer adds empty rows'], 2, 'Repair the second table before the merge.');
  ask(7, 'What does this line do: <code>Table.SelectRows(Typed, each [amount] &gt;= 50)</code>?', ['It adds a column', 'It sorts by the amount', 'It keeps the rows with an amount of at least 50', 'It changes 50 values'], 2, '<code>each</code> means: check this for every row.');
  ask(8, 'After a join, the target of $5,600 turns into more than a million. What happened?', ['The target is in cents', 'The target was repeated for every order line and then added up', 'The filter for the month is missing', 'The numbers are texts'], 1, 'Sum up first, then join.');
  ask(8, 'You need a row for every day, also without sales. What do you use?', ['<code>GROUP BY</code> with <code>ORDER BY</code>', '<code>INNER JOIN</code> with the orders', 'A calendar on the left and a <code>LEFT JOIN</code>', '<code>DISTINCT</code> on the date'], 2, 'A day without an order has no rows of its own.');
  ask(8, 'What does <code>LAG(sales, 12) OVER (PARTITION BY shop ORDER BY month)</code> give?', ['The sum of the last 12 months', 'The average of the last 12 months', 'The sales of the same shop 12 rows earlier', 'The 12th best month'], 2, 'With one row for each month, this is the same month last year.');
  ask(8, 'How do you get the top 3 products of each shop?', ['<code>ORDER BY sales DESC LIMIT 3</code>', '<code>RANK()</code> with <code>PARTITION BY shop</code>, and filter in an outer query', '<code>GROUP BY shop HAVING COUNT(*) = 3</code>', '<code>MAX(sales)</code> per shop'], 1, '<code>LIMIT</code> works for the whole result only.');
  ask(9, 'Orders have a mean of $27 and a median of $23. Which sentence is right?', ['Half of the customers spend more than $27', 'A few large orders pull the mean up', 'The calculation is wrong', 'The spread is 4'], 1, 'Half of the orders are below $23.');
  ask(9, '"95% of the parcels arrive within 6 days." Which number is this?', ['The average', 'The standard deviation', 'The 95th percentile', 'The longest time'], 2, 'It makes a promise that can be kept.');
  ask(9, 'The share of Online goes from 20% to 30%. Which is right?', ['10% more', '10 percentage points or 50% more', '30% more', '1.5% more'], 1, 'Best is "from 20% to 30%".');
  ask(9, 'Shop A is better than B with both kinds of products, but worse in total. Why?', ['That is impossible', 'The data is wrong', 'A sells more of the kind with the lower rate', 'B is larger'], 2, 'Simpson\'s paradox: the totals compare different mixtures.');
  ask(10, 'The usual number of orders per week is 100. This week it is 88. What is the best first reaction?', ['Look for the reason at once', 'Compare it with the usual swing of about 10: this is normal', 'Start a discount', 'Report a 12% fall'], 1, 'Only from about 80 or 120 on would it be unusual.');
  ask(10, 'What does a random sample protect against?', ['Against every mistake', 'Against asking mostly people of one kind without noticing', 'Against small numbers', 'Against bad questions'], 1, 'Everybody has the same chance of being asked.');
  ask(10, 'You want to halve the margin of error of a survey. What do you need?', ['Twice as many people', 'Four times as many people', 'Better questions', 'The same people once more'], 1, 'It shrinks with the square root of the number.');
  ask(10, 'A difference is "statistically significant". What is still open?', ['Whether the calculation is right', 'Whether it was a coincidence', 'Whether it is large enough to matter', 'Nothing'], 2, 'With enough data, even the tiniest difference becomes significant.');
  ask(11, 'r = 0.85 between the number of pavement cafés and the sales of sun cream. What is likely?', ['Coffee makes the sun shine', 'A hidden cause: warm, sunny towns', 'Sun cream makes people thirsty', 'The calculation is wrong'], 1, 'Hold the weather still, and the connection disappears.');
  ask(11, 'What does "difference in differences" compare?', ['Two averages', 'The change in the group with the measure and the change in a similar group without it', 'The first day with the last', 'Two test versions'], 1, 'What both have in common falls away.');
  ask(11, 'A line was fitted to shops of 90 to 260 m². For which size may you use it?', ['For every size', 'For sizes in this range', 'Only for the ten shops', 'Up to 2,600 m²'], 1, 'Outside, there is no data that supports it.');
  ask(12, 'What do you do first with an unfamiliar file?', ['Build a dashboard', 'Find out what one row is, and where the data comes from', 'Remove outliers', 'Calculate averages of all columns'], 1, 'Without the grain, every count is a guess.');
  ask(12, 'In a histogram of loan periods there is a spike at exactly 21 days, in one branch only. The best guess?', ['People there read at the same speed', 'The system fills in a default value, because returns aren\'t recorded', 'A mistake in the chart', 'A trend'], 1, 'The recording, not the world.');
  ask(12, 'You found a pattern after comparing 40 things. What is it?', ['A result', 'A guess that must be checked with other data', 'A mistake', 'Proof'], 1, 'Whoever looks often always finds something.');
  ask(13, 'Which comparison is read most exactly?', ['Angles in a pie', 'The ends of bars that start at the same line', 'Areas of circles', 'Shades in a heatmap'], 1, 'Position and length win.');
  ask(13, 'Bars from 95% to 100%: what is wrong?', ['Too few bars', 'The length no longer matches the value', 'Percent can\'t be shown as bars', 'Nothing'], 1, 'Take dots or a line, with a labelled scale.');
  ask(13, 'A map of complaints per town looks like a map of the population. What do you do?', ['Choose another colour', 'Show complaints per 1,000 customers', 'Leave out the largest town', 'Print it larger'], 1, 'A rate, not a total.');
  ask(13, 'One line matters, nine are for comparison. How do you draw it?', ['Ten colours', 'Nine grey, one in colour with its name at the end', 'Ten small pies', 'Two axes'], 1, 'Grey is the most important colour of an analyst.');
  ask(14, 'Price $20, cost $12. How high is the gross margin?', ['40%', '67%', '60%', '8%'], 0, '8 / 20.');
  ask(14, 'Sales = orders × average order. Orders +20%, average order −10%. And sales?', ['+10%', '+8%', '+30%', '−2%'], 1, '1.2 × 0.9 = 1.08.');
  ask(14, '300 subscribers at the start of the month, 24 leave, 40 join. The churn?', ['8%', '7%', '13%', '16%'], 0, '24 / 300. The new ones don\'t count.');
  ask(14, '"Bonus for the shortest calls." What is this an example of?', ['A good incentive', 'Goodhart\'s law: people will reach the number, but not the purpose', 'A leading metric', 'A guardrail'], 1, 'Hanging up is the shortest call.');
  ask(15, 'What is a session?', ['A person', 'A series of events of one visitor without a pause of more than 30 minutes, by an agreed rule', 'A day on the website', 'A purchase'], 1, 'Change the rule, and the number changes.');
  ask(15, 'How do you see in a cohort table whether newer customers are more loyal?', ['Along the row', 'Down one column: the same age, different groups', 'In the total', 'On the diagonal'], 1, 'The row shows how one group fades.');
  ask(15, 'A in 40% of the baskets, B in 25%, both in 20%. The lift?', ['0.5', '1', '2', '8'], 2, '20% / (40% × 25%).');
  ask(15, 'The rule has a recall of 90% and a precision of 20%. What does this mean?', ['It finds nearly everyone, but four of five alarms are false', 'It is right in 90% of the cases', 'It finds one in five', 'It is useless in any case'], 0, 'Whether that is acceptable depends on what an alarm costs.');
  ask(16, 'January sales: 11,723, seasonal factor 0.68. May: 23,635, factor 1.42. Which month was better compared with the usual?', ['January: about 17,200 against 16,600', 'May, by far', 'Both equal', 'That can\'t be compared'], 0, 'Divide by the factor.');
  ask(16, 'Which period do you go back to for comparing a single day with last year?', ['365 days', '364 days, so that the weekday is the same', '30 days', '12 months'], 1, '52 weeks.');
  ask(16, 'A narrow alarm band of ± 1 standard deviation leads to ...', ['more certainty', 'many false alarms, until nobody listens any more', 'fewer alarms', 'better numbers'], 1, 'About a third of ordinary values would ring.');
  ask(16, 'Which method must every complicated forecast beat first?', ['A coin', 'The same month of last year (plus growth)', 'The straight line', 'The feeling of the boss'], 1, 'Surprisingly often, it doesn\'t.');
  ask(17, 'Yesterday\'s sales are exactly double. The first suspicion?', ['A great day', 'The file was loaded twice', 'A new competitor', 'The weekend'], 1, 'Exact zeros and exact doubles come from machines.');
  ask(17, 'Total +8%, one shop −35%. What does this teach?', ['The total is wrong', 'Always split, even if the total looks good', 'The shop should be closed', 'Averages are forbidden'], 1, 'Good and bad parts hide each other.');
  ask(17, 'Pieces 200 to 220, price $5 to $6. How large is the price part?', ['$100', '$220', '$320', '$200'], 1, '$1 × 220 pieces. The volume part is 20 × $5 = $100.');
  ask(17, 'Which finding speaks most strongly for the roadworks as the cause?', ['Sales fell', 'Sales came back right after the end of the roadworks', 'Milo says so', 'All shops grew'], 1, 'Beginning and end fit, and no other explanation does.');

  // Before the app starts, the options of every question are rotated, always in the same way,
  // so that the right one lands in a spread-out position.
  function place(q) {
    if (q.placed) return;
    var n = q.options.length, h = 7, out = new Array(n);
    for (var i = 0; i < q.q.length; i++) h = (h * 31 + q.q.charCodeAt(i)) >>> 0;
    var want = (h >>> 5) % n;
    q.options.forEach(function (o, k) { out[(k + want - q.answer + n) % n] = o; });
    q.options = out; q.answer = want; q.placed = true;
  }
  all.forEach(place);
  (window.LESSONS || []).forEach(function (l) { (l.quiz || []).forEach(place); });

  window.FINAL_QUIZ = { title: 'Final Exam', summary: all.length + ' questions about the whole course. Pass with 70% or more.', questions: all };
})();
