/*
 * The course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'analyst',
    title: 'What an analyst does',
    summary: 'The way from a question to a decision, four kinds of question, the people around the data, and the company this course follows.',
    lessons: ['question-to-decision', 'four-questions', 'people-around-data', 'meet-fern-and-field', 'first-analysis']
  },
  {
    id: 'questions',
    title: 'Asking the right question',
    summary: 'Turning a vague wish into a question that data can answer, finding the decision behind it, breaking it into parts, and writing it all on one page.',
    lessons: ['vague-to-answerable', 'decision-behind', 'question-tree', 'one-page-brief']
  },
  {
    id: 'data',
    title: 'Data and where it comes from',
    summary: 'What one row stands for, which kinds of columns there are, how data is collected, what goes wrong in files, who is missing, and what a tidy table looks like.',
    lessons: ['grain', 'kinds-of-data', 'collecting-data', 'files', 'who-is-missing', 'tidy-tables']
  },
  {
    id: 'sheets',
    title: 'Spreadsheet foundations',
    summary: 'Cells, formulas and references, sorting and filtering, sums with conditions, decisions, text and dates, and the errors that nobody sees.',
    lessons: ['cells-and-tables', 'formulas-references', 'sort-and-filter', 'sums-with-conditions', 'decisions', 'text-and-dates', 'numbers-and-errors', 'sheet-tickets']
  },
  {
    id: 'sheet-analysis',
    title: 'Spreadsheets for analysis',
    summary: 'Lookups, formulas that spill, PivotTables, newer functions such as GROUPBY and LET, what-if questions, and workbooks that others can trust.',
    lessons: ['lookups', 'spill', 'pivot-tables', 'pivot-depth', 'newer-formulas', 'what-if', 'trusted-workbooks', 'analysis-tickets']
  },
  {
    id: 'cleaning',
    title: 'Cleaning data',
    summary: 'Looking before you clean, missing values, duplicates, messy text, disguised numbers and dates, outliers, matching without a key, and proving that everything still adds up.',
    lessons: ['look-first', 'missing-values', 'duplicates', 'messy-text', 'disguised-values', 'outliers', 'matching', 'reconcile', 'cleaning-tickets']
  },
  {
    id: 'power-query',
    title: 'Power Query',
    summary: 'Cleaning that you record once and repeat with one click: types, pivot and unpivot, merge and append, the M language, a folder of monthly files, and queries that survive a changed file.',
    lessons: ['repeatable-steps', 'load-and-type', 'pivot-unpivot', 'merge-append', 'm-language', 'folder-of-files', 'query-tickets']
  },
  {
    id: 'sql-analysis',
    title: 'SQL for analysis',
    summary: 'Questions to a database you did not design: joins that don\'t double, calendars, comparisons over time, running totals, shares and ranks, bands, and queries that others can check.',
    lessons: ['know-the-database', 'totals-that-double', 'calendars-gaps', 'this-and-last', 'running-totals', 'shares-ranks', 'bands-buckets', 'checkable-queries', 'sql-tickets']
  },
  {
    id: 'describing',
    title: 'Describing data',
    summary: 'Typical values, spread, shapes, percentiles, rates and weights, growth, and groups that hide the truth.',
    lessons: ['typical-value', 'spread', 'shapes', 'percentiles-boxes', 'rates-weights', 'growth', 'groups-hide']
  },
  {
    id: 'certainty',
    title: 'How sure are we?',
    summary: 'Noise, samples, margins of error, comparing two groups, small numbers and reading surveys.',
    lessons: ['noise', 'samples', 'margins', 'real-difference', 'small-numbers', 'surveys']
  },
  {
    id: 'causes',
    title: 'Relationships and causes',
    summary: 'Scatter plots and correlation, a line through the points, hidden causes, before and after with a comparison, and reading an A/B test.',
    lessons: ['correlation', 'trend-line', 'not-because', 'before-after', 'ab-test']
  },
  {
    id: 'exploring',
    title: 'Exploring a new dataset',
    summary: 'A plan for the first hour, one column at a time, several columns together, following a surprise, and three case files.',
    lessons: ['first-hour', 'one-column', 'many-columns', 'follow-surprise', 'case-files']
  },
  {
    id: 'charts',
    title: 'Charts that work',
    summary: 'How eyes read a chart, choosing the right one, comparisons, time, spread, parts, maps, tables, colour, tricks, and five charts to rebuild.',
    lessons: ['reading-eyes', 'which-chart', 'comparing', 'over-time', 'spread-charts', 'parts-steps', 'maps', 'tables', 'colour', 'misleading', 'fix-charts']
  },
  {
    id: 'metrics',
    title: 'Business metrics',
    summary: 'Good metrics, money basics, metric trees, sales, marketing, customers, operations, targets, and a dictionary that ends arguments.',
    lessons: ['good-metrics', 'money-basics', 'metric-trees', 'sales-metrics', 'marketing-metrics', 'customer-metrics', 'operations-metrics', 'targets', 'metric-dictionary']
  },
  {
    id: 'customers',
    title: 'Customers and products',
    summary: 'From clicks to visits, funnels, cohorts, segments, baskets, warning signs, and what a customer is worth.',
    lessons: ['events-sessions', 'funnels', 'cohorts', 'segments', 'baskets', 'about-to-leave', 'customer-worth']
  },
  {
    id: 'forecasts',
    title: 'Time and simple forecasts',
    summary: 'Trend, season and noise, fair comparisons, alarm limits, simple forecasts, and how wrong they will be.',
    lessons: ['trend-season', 'fair-comparisons', 'real-change', 'simple-forecasts', 'forecast-errors']
  },
  {
    id: 'why-moved',
    title: 'Why did the number move?',
    summary: 'Is it real, taking a change apart, price and volume and mix, ruling things out, and five cases.',
    lessons: ['is-it-real', 'take-apart', 'price-volume-mix', 'rule-out', 'case-set']
  },
  {
    id: 'bi-model',
    title: 'Data models for reports',
    summary: 'What a BI tool does, stars, relationships, date tables, harder shapes, where the data lives, and five broken models.',
    lessons: ['bi-tools', 'star-model', 'relationships', 'date-table', 'harder-shapes', 'storage-modes', 'fix-models']
  },
  {
    id: 'dax',
    title: 'DAX, the language of Power BI',
    summary: 'Measures, filter context, CALCULATE, row by row, time, shares and stock, cleaner code, visual calculations, and five lying measures.',
    lessons: ['columns-measures', 'filter-context', 'calculate', 'row-by-row', 'time-intelligence', 'shares-and-stock', 'cleaner-dax', 'visual-calculations', 'fix-dax']
  },
  {
    id: 'dashboards',
    title: 'Dashboards',
    summary: 'Readers, layout, number cards, filters, interaction, phones, speed, testing with people, and three pages to repair.',
    lessons: ['who-looks', 'layout', 'number-cards', 'filters-drill', 'interaction', 'phones-access', 'fast-dashboards', 'test-with-people', 'fix-dashboards']
  },
  {
    id: 'tableau-views',
    title: 'Tableau: building views',
    summary: 'Blue and green, relationships, the Marks card, dates, sets, two measures, and maps.',
    lessons: ['think-in-tableau', 'connect-relate', 'first-views', 'marks-card', 'tableau-dates', 'sort-sets-bins', 'two-measures', 'fix-views']
  },
  {
    id: 'tableau-calcs',
    title: 'Tableau: calculations',
    summary: 'Calculated fields, the order of filters, table calculations, FIXED, INCLUDE and EXCLUDE, parameters, and a comparison with DAX.',
    lessons: ['calculated-fields', 'filter-order', 'table-calcs', 'compute-using', 'lod-fixed', 'lod-include', 'parameters', 'tableau-and-dax', 'fix-calcs']
  },
  {
    id: 'tableau-dashboards',
    title: 'Tableau: dashboards and sharing',
    summary: 'Layout, actions, tooltips, access, Tableau Prep, speed, other tools, and how to choose one.',
    lessons: ['tableau-dashboard', 'tableau-actions', 'detail-on-demand', 'publish-access', 'tableau-prep', 'fast-workbooks', 'one-report-two-tools', 'other-tools', 'choosing-a-tool', 'fix-tableau-dashboards']
  },
  {
    id: 'story',
    title: 'Telling the story',
    summary: 'From a finding to a suggestion, titles that say something, charts with one message, short reports, talks, and bad news.',
    lessons: ['so-what', 'say-it-in-the-title', 'one-message', 'written-report', 'presenting', 'doubt-bad-news']
  },
  {
    id: 'trust',
    title: 'Trust, privacy and sharing',
    summary: 'Publishing and refreshing a report, who may see which rows, one version of the numbers, personal data, fairness, and checking each other\'s work.',
    lessons: ['publishing', 'row-security', 'one-version', 'personal-data', 'fairness', 'checking-work']
  },
  {
    id: 'ai',
    title: 'Working with AI',
    summary: 'Where AI assistants help an analyst, how to ask well, how to check what they write, AI inside Excel, Power BI and Tableau, private data, and five confident mistakes.',
    lessons: ['ai-good-at', 'asking-well', 'checking-ai', 'ai-in-tools', 'ai-private-data', 'fix-ai']
  },
  {
    id: 'working',
    title: 'The working analyst',
    summary: 'Too many requests, notes for your future self, a portfolio that shows how you think, and what comes after this course.',
    lessons: ['too-many-requests', 'notes-for-later', 'portfolio', 'where-next']
  },
  {
    id: 'capstones',
    title: 'Capstone projects',
    summary: 'Five complete jobs, from the first message to the recommendation.',
    lessons: ['messy-handover', 'spring-question', 'company-dashboard', 'leaving-subscribers', 'board-meeting']
  },
  {
    id: 'interviews',
    title: 'Interview prep and final exam',
    summary: 'Clear short answers, tasks against the clock, case interviews, certifications, and 100 questions at the end.',
    lessons: ['concept-questions', 'against-the-clock', 'case-interviews', 'certifications', 'review-exam']
  }
];
