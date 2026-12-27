/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('question-to-decision', 'The six steps', 'potting-bench-3d', 'The potting bench', 'Follow one question over the bench, then see what happens when somebody skips a step.');
  v('four-questions', 'From looking back to looking ahead', 'sort-the-questions', 'Sort the questions', 'Twelve questions from one week at the company. Which kind is each of them?');
  v('people-around-data', 'One order, many hands', 'four-jobs', 'Four jobs around the data', 'What each of them builds, uses and answers for. Most job ads mix two of these.');
  v('meet-fern-and-field', 'Three shops, a website and a box', 'data-tour', 'A walk through the data', 'Five tables, and what one row of each of them stands for.');
  v('first-analysis', 'The data', 'first-look', 'Look before you count', 'A few sales from June. Seven cells can\'t be right. Click them.');
  // Chapter 2
  v('vague-to-answerable', '"How are we doing?"', 'sharpen-request', 'Sharpen the request', 'Fill the gaps one by one and watch how many different answers are still possible.');
  v('decision-behind', 'How to ask without sounding rude', 'manager-talk', 'A talk with the manager', 'Two conversations. Choose what you say and see what the other person makes of it.');
  v('question-tree', 'Too big for one bite', 'question-tree-3d', 'The question tree', 'Let the numbers cut off branches until one is left, then see what a tree with a gap does.');
  v('one-page-brief', 'Before you start, write it down', 'write-the-brief', 'Write the brief', 'Choose one card for each part. Watch what a colleague would misunderstand.');
  // Chapter 3
  v('grain', 'Finish this sentence', 'grain-3d', 'Seedlings in trays', 'The same three orders, once as orders and once as order lines. Count the pots in each view.');
  v('kinds-of-data', 'Not every number is a number', 'label-the-columns', 'Label the columns', 'Twelve columns of Fern & Field. What kind is each one?');
  v('collecting-data', 'Somebody or something wrote it down', 'four-doors-3d', 'Four doors into the greenhouse', 'Each door lets another kind of data in, and each has a gap.');
  v('files', 'A CSV file is only text', 'repair-the-import', 'Repair the import', 'A file from a supplier in Austria. Set the import until every column makes sense.');
  v('who-is-missing', 'The rows that aren\'t there', 'missing-customers', 'Find the missing customers', 'Decide who is asked about the plant box, and watch what the average rating does.');
  v('tidy-tables', 'Three rules', 'wide-and-long', 'Wide and long', 'The same nine numbers in two shapes. See which questions become easy.');
  // Chapter 4
  v('cells-and-tables', 'Turn a list into a table', 'first-workbook', 'Your first workbook', 'A list of all orders of June. Make it a table, name it, and ask it two questions.');
  v('formulas-references', 'The dollar sign holds on', 'copied-formula-3d', 'The copied formula', 'The same formula walks down the bed, once without and once with a dollar sign.');
  v('sort-and-filter', 'Sorting changes the sheet', 'sort-one-column', 'One column sorted alone', 'Watch what happens to four orders.');
  v('sort-and-filter', 'Filtering hides, it doesn\'t delete', 'find-ten-orders', 'Find the ten orders', '650 orders of June. Which were the largest, and which shop did they come from?');
  v('sums-with-conditions', 'How to write conditions', 'sales-by-shop', 'Sales by shop', 'Build the report from the list: one row per shop, one column per question.');
  v('decisions', 'Empty isn\'t zero', 'order-of-rules', 'The order of the rules', 'The same rules in another order put the same orders into other groups.');
  v('decisions', 'Empty isn\'t zero', 'flag-late-orders', 'Flag the late orders', 'Online orders of the first days of June. Which ones were late, and which are still on the way?');
  v('text-and-dates', 'A date is a number', 'day-counter', 'Count the days', 'Choose two dates and compare calendar days with working days.');
  v('numbers-and-errors', 'Don\'t sweep it under the carpet', 'error-clinic', 'The error clinic', 'Eight broken cells. What does each one need?');
  v('sheet-tickets', 'How to search', 'five-suspects', 'Five suspects', 'Click every cell in the report that you would check first.');
  // Chapter 5
  v('lookups', 'Two lists, one question', 'seed-drawers-3d', 'The seed drawers', 'A lookup walks along the drawers. See what it does with a missing name, and with the same name twice.');
  v('spill', 'Several conditions, and the #', 'living-list', 'A list that updates itself', 'Build a list of late parcels that needs no button.');
  v('pivot-tables', 'Turn the table until the answer shows', 'turning-table-3d', 'The turning table', 'The same twelve sales, sorted into trays in three ways.');
  v('pivot-depth', 'Dates and calculated fields', 'monthly-review', 'The monthly review', 'One PivotTable answers three questions of Rosa. Change it step by step.');
  v('newer-formulas', 'LAMBDA: your own function', 'pivot-in-one-formula', 'A pivot in one formula', 'The same report as in the last lesson, without a single click on PivotTable.');
  v('what-if', 'A model instead of a number', 'price-the-box', 'Price the plant box', 'Turn the inputs of the model and find out what matters most.');
  v('trusted-workbooks', 'Checks that work by themselves', 'review-the-model', 'Review a colleague\'s model', 'Click on everything you would ask about before you trust the result.');
  v('analysis-tickets', 'Before you begin', 'what-broke-it', 'What broke it?', 'Match each symptom with its cause before you open the tickets.');
  // Chapter 6
  v('look-first', 'First know what you have', 'column-profiler', 'The column profiler', 'A delivery list with 400 rows. Look at each column and decide what is suspicious.');
  v('missing-values', 'Empty has many meanings', 'empty-pots-3d', 'The empty pots', 'Five shelves, two empty. What happens to the average, depending on what you do with the gaps?');
  v('duplicates', 'Exact copies and near copies', 'which-row-stays', 'Which row stays?', 'Choose the key and the rule, and see which rows survive.');
  v('messy-text', 'The mapping table', 'city-map', 'One town, many spellings', 'Switch on one step after the other and count how many different towns are left.');
  v('disguised-values', 'Which date is 03/04/2026?', 'which-date', 'Which date is it?', 'Five columns of dates from five files. Decide how each one has to be read.');
  v('outliers', 'One value far from the others', 'giant-sunflower-3d', 'The giant sunflower', 'One plant is far taller than the others. Is it a mistake, something else, or news?');
  v('matching', 'A key made of several parts', 'match-customers', 'Match two customer lists', 'Move the limit for "similar enough", and watch both kinds of mistakes.');
  v('reconcile', 'What if it doesn\'t fit?', 'bridge-builder', 'Build the bridge', 'Explain the difference between the raw file and the books, step by step.');
  v('cleaning-tickets', 'Five files, five kinds of damage', 'damage-report', 'Read the damage report', 'Seven symptoms from a profile. What is behind each one?');
  // Chapter 7
  v('repeatable-steps', 'The second month', 'watering-line-3d', 'The watering line', 'Water runs from the tank through a pipe to the bed. Along the pipe stand the stations that clean it. The water changes, the pipe stays.');
  v('load-and-type', 'The first three steps are always the same', 'first-steps', 'Three steps to a clean table', 'A stock list from the supplier. Bring it into shape: headers, types, and the way Austria writes numbers.');
  v('load-and-type', 'The way of writing: the locale', 'first-steps', '', '');
  v('pivot-unpivot', 'Wide and long', 'unpivot-budget', 'Unpivot the budget', 'One row per shop with six months beside each other. Turn it into one row per shop and month.');
  v('pivot-unpivot', 'And back: pivot', 'unpivot-budget', '', '');
  v('merge-append', 'Beside each other or on top of each other', 'three-shops', 'Three shops, one table', 'Three files with the same columns, but one manager has his own words for them. Append them and see what happens.');
  v('merge-append', 'Merge: which rows may stay?', 'three-shops', '', '');
  v('m-language', 'Every click writes a line', 'read-the-m', 'Edit the code', 'The query has five lines. Change them so that the result fits the question.');
  v('m-language', 'Functions and parameters', 'read-the-m', '', '');
  v('folder-of-files', 'Point at the folder, not at the files', 'folder-january', 'January to June', 'Six files in one folder, one function for all. Then July arrives.');
  v('folder-of-files', 'Checks that run along', 'folder-january', '', '');
  v('query-tickets', 'How to read a failed refresh', 'refresh-detective', 'What does the message mean?', 'Six messages from real refreshes. Where do you look first?');
  // Chapter 8
  v('know-the-database', 'The first hour with a new database', 'shop-map', 'Map the shop\'s data', 'Eight tables of Fern & Field. Find out what one row is in each, and how they hang together.');
  v('totals-that-double', 'The most expensive mistake in SQL', 'doubled-tray-3d', 'The doubled tray', 'A tray with two orders meets a table with their lines. Watch what the join does to the shipping costs.');
  v('calendars-gaps', 'What isn\'t there doesn\'t show up', 'fill-the-gaps', 'Fill the gaps', 'Station Road in the first two weeks of June. Two days are missing. Make them visible.');
  v('calendars-gaps', 'Time zones', 'fill-the-gaps', '', '');
  v('this-and-last', 'Compared with what?', 'lag-machine', 'One row looks back at another', 'How `LAG` brings the value of an earlier row into this row.');
  v('running-totals', 'Two lines that calm things down', 'smooth-the-week', 'Smooth the week', 'Orders per day in May and June. Choose how many days the average covers.');
  v('running-totals', 'Read it correctly', 'smooth-the-week', '', '');
  v('shares-ranks', 'Share of the total', 'eighty-twenty', 'The 80/20 check', 'How many of the 37 products bring in 80% of the sales?');
  v('shares-ranks', 'The median and the percentiles', 'eighty-twenty', '', '');
  v('bands-buckets', 'From a number to a group', 'basket-sizes', 'Basket sizes', 'Move the limits of the bands and see how the message changes with them.');
  v('checkable-queries', 'A query is a text for people', 'review-the-pull', 'Review the pull', 'A colleague wants to send this query to Tess. It runs. Find what you would say about it.');
  v('sql-tickets', 'No error, wrong answer', 'wrong-number-cards', 'What went wrong?', 'Six short queries. Choose the reason before you look at the data.');
  // Chapter 9
  v('typical-value', 'Three answers to one question', 'balance-beam-3d', 'The balance beam', 'Eight orders sit on a beam. The mean is the point where the beam is level. The median counts heads.');
  v('spread', 'The same average, two different shops', 'stretch-the-data', 'Stretch the data', 'Twenty days with the same average. Pull them apart and watch what the measures of spread do.');
  v('shapes', 'Look before you calculate', 'growing-histogram-3d', 'The growing histogram', 'Forty orders arrive one after the other, and each goes to its place.');
  v('percentiles-boxes', 'The box plot', 'delivery-boxes', 'Read the boxes', 'Sales per day in the four shops. What do the boxes say?');
  v('rates-weights', 'The average of averages', 'wrong-average', 'The wrong average', 'Three shops with their share of visitors who buy. Change the number of visitors and compare the two averages.');
  v('growth', 'Index numbers: the same start for everybody', 'same-start-line', 'Two shops, one start line', 'Switch between dollars, index and a log scale.');
  v('groups-hide', 'Better in every part, worse in total', 'two-greenhouses-3d', 'Two greenhouses', 'The same seeds, once in total and once sorted by kind. Who gardens better?');
  // Chapter 10
  v('noise', 'The same week, a hundred times', 'same-week', 'The same week, a hundred times', 'Nothing changes in this shop: the same people, the same chance to come in. Watch the number anyway.');
  v('samples', 'One spoon is enough', 'scoop-3d', 'A scoop of seeds', 'In the crate lie 1,000 seeds, 30% of them red. Take a scoop, and compare what comes out.');
  v('margins', 'A number with a range', 'hundred-scoops', 'A hundred scoops', 'Each line is a sample with its range. How many of the hundred catch the true value?');
  v('real-difference', 'Two shelves', 'two-shelves', 'Two shelves', 'Shuffle the customers many times and see how large a gap chance makes by itself.');
  v('small-numbers', 'The best and the worst are always small', 'funnel-dots', 'Rates and sizes', 'Each dot is a product. All have the same true return rate of 5%. Where do the extreme ones lie?');
  v('small-numbers', 'The way back to the middle', 'lucky-pot-3d', 'The lucky pot', 'Ten equal pots, ten equal seeds. The tallest one gets a gold label. What does it do in the next round?');
  v('surveys', 'Four questions before the result', 'judge-the-survey', 'Judge the survey', 'Five surveys that somebody wants to make a decision with.');
  // Chapter 11
  v('correlation', 'Two numbers per point', 'guess-correlation', 'Guess the correlation', 'Look at the cloud first, then at the number.');
  v('correlation', 'What r doesn\'t see', 'anscombe', 'Four times the same number', 'Change the data set. Watch the cards, then the picture.');
  v('trend-line', 'The line in words', 'fit-by-hand', 'Fit it by hand', 'Move the line until the leftovers are as small as possible.');
  v('not-because', 'Ice cream and sunburn', 'behind-both-3d', 'Sunshine behind both', 'Two things rise and fall together. Pull at one of them, and see whether the other follows.');
  v('before-after', '"Since the new sign, we sell more"', 'new-sign', 'Did the new sign work?', 'One shop got a sign, the other didn\'t. Work out what is left for the sign.');
  v('ab-test', 'The strongest of all comparisons', 'ship-or-not', 'Ship it or not?', 'Five test results land on your desk. Decide what happens next.');
  // Chapter 12
  v('first-hour', 'Neither diving in nor staring', 'first-hour', 'The first hour', 'Seven stations, in this order.');
  v('one-column', 'Two kinds of columns, two pictures', 'bikes-one-column', 'The explorer: one column', 'Rides of the bike rental. Draw the shape of the ride times and find what is wrong at the left edge.');
  v('many-columns', 'Pairs of columns', 'bikes-heatmap', 'The explorer: many columns', 'Weekday against hour: when is the bike rental busy?');
  v('follow-surprise', 'The footprints', 'footprints-3d', 'The footprints', 'A strange number in the café. Follow the tracks to the end.');
  v('case-files', 'How a case works', 'case-board', 'Three findings, three headlines', 'Which sentence can be sent like this?');
  // Chapter 13
  v('reading-eyes', 'A chart is a code', 'which-bigger', 'Which is bigger?', 'The same two numbers, shown in five ways. Estimate first, then look at the answer.');
  v('which-chart', 'First the sentence', 'chart-chooser', 'The chart chooser', 'From the question to the picture.');
  v('comparing', 'The bar', 'compare-things', 'The chart maker: bars', 'This chart breaks every rule of the lesson. Repair it.');
  v('over-time', 'The line', 'lines-over-time', 'The chart maker: lines', 'From a saw to a season to a trend: change the step.');
  v('spread-charts', 'Show all, not only the middle', 'spread-makers', 'The chart maker: spread', 'One table of orders, four ways to see its spread.');
  v('parts-steps', 'Parts of a whole', 'waterfall-3d', 'The waterfall', 'From last year\'s sales to this year\'s: each step is a block that floats at the height of the last one.');
  v('maps', 'Does the place matter?', 'population-map', 'The map that shows population', 'Totals, or per 1,000 inhabitants: the same towns, two different stories.');
  v('tables', 'When a table is right', 'calm-the-table', 'Calm the table', 'The same table, three steps later.');
  v('colour', 'Three jobs of colour', 'colour-checker', 'The colour checker', 'Choose two colours and see what other eyes see, and whether text on them can be read.');
  v('misleading', 'Lying without a wrong number', 'catch-the-trick', 'Catch the trick', 'Six charts with right numbers. What is wrong with each?');
  v('fix-charts', 'Five tickets', 'chart-review', 'Read before you rebuild', 'What is the main problem with each chart?');
  // Chapter 14
  v('good-metrics', 'A number that leads to action', 'repair-metric', 'Repair the metric', 'Five metrics from real meetings. Choose the better version.');
  v('money-basics', 'From the price tag to profit', 'sale-3d', 'Where a sale goes', 'Take $100 of price tags and look what is left at each step.');
  v('metric-trees', 'Large numbers have branches', 'metric-tree-3d', 'The metric tree', 'Pull at one leaf and watch the trunk.');
  v('sales-metrics', 'Size isn\'t quality', 'shop-scorecard', 'The shop scorecard', 'One table that makes four shops comparable.');
  v('marketing-metrics', 'Who gets the credit?', 'move-credit', 'Move the credit', 'The same six customers, four rules. Which channel would you save on?');
  v('customer-metrics', 'Coming, staying, going', 'three-churns', 'Three ways to count churn', 'The same month, three results between 10% and 13%. All are in use.');
  v('operations-metrics', 'Money on the shelf', 'too-much-too-little', 'Too much, too little', 'Set the order point for geraniums, and watch what a year costs.');
  v('targets', 'A good target', 'watered-target-3d', 'The watered-down target', 'A gauge measures the water. Somebody finds a way to fill it without watering a single plant.');
  v('metric-dictionary', 'Three numbers for one word', 'settle-argument', 'Settle the argument', 'Each time, two people have different numbers. Find out why.');
  // Chapter 15
  v('events-sessions', 'One row per action', 'event-tape', 'From tape to visits', 'The same twelve clicks. Move the limit, and watch how many visits come out.');
  v('events-sessions', 'What is a visit?', 'build-visits', 'Build the visits', 'A week of events on the website, 8 to 14 June 2026, in the table `events`.');
  v('funnels', 'The way to the till', 'garden-path-3d', 'The garden path', 'Follow twenty visitors to the till. Somewhere there is a gate that sticks.');
  v('cohorts', 'Those who started together', 'read-triangle', 'How to read the triangle', 'Three directions, three different questions.');
  v('cohorts', 'Three directions', 'retention-triangle', 'The retention triangle', 'Customers of Fern & Field by the quarter of their first purchase.');
  v('segments', 'Not everyone gets the same letter', 'sort-the-customers', 'Sort the customers', 'Set the limits, and see how many end up in each group. The dots are real customers.');
  v('baskets', 'Three numbers for a pair', 'lift-lab', 'Coffee and cake', 'Set the numbers. When does a pair only look like one?');
  v('baskets', 'The great misunderstanding', 'pots-with-plants', 'Pots with plants', 'Does it hold at Fern & Field?');
  v('about-to-leave', 'Seeing it earlier', 'warning-light', 'The warning light', '240 subscribers. From how many silent days should the light go on?');
  v('customer-worth', 'The question behind it', 'ltv-dials', 'Worth it?', 'Turn the dials of a customer, and see when the advertising has paid for itself.');
  // Chapter 16
  v('trend-season', 'Three layers in one line', 'soil-layers-3d', 'Three layers of soil', 'Twelve months, lifted apart into trend, season and noise.');
  v('fair-comparisons', 'Not every month is alike', 'really-better', 'Is April really better?', 'Take out one thing after the other and see what remains of the growth.');
  v('real-change', 'The daily question', 'ring-the-bell', 'Ring the bell', 'Station Road, week by week, compared with last year. When should somebody have noticed the roadworks?');
  v('simple-forecasts', 'Everyone forecasts', 'four-methods', 'Four methods, one future', 'Which one would you have trusted on 31 December 2025?');
  v('forecast-errors', 'Pretending', 'hide-six-months', 'Hide the last six months', 'Choose a method, then uncover what really happened.');
  // Chapter 17
  v('is-it-real', 'The morning call', 'vanished-tuesday', 'The vanished Tuesday', 'Five alarms in five minutes. Business or data?');
  v('take-apart', 'Where is it?', 'follow-branch-3d', 'Follow the branch', 'Spring 2026 at Fern & Field: from the total down to the place where it happened.');
  v('price-volume-mix', 'Three reasons at once', 'price-volume', 'Two squares', 'Price is the height, pieces are the width, sales are the area. Pull at both.');
  v('price-volume-mix', 'The calculation per product', 'build-the-bridge', 'Build the bridge', 'Five pots, two springs, three reasons.');
  v('rule-out', 'Not the first story', 'evidence-board', 'The evidence board', 'Station Road, spring 2026. Which explanation does each finding speak for?');
  v('case-set', 'Five cases on your desk', 'case-overview', 'What the five callers say', 'Choose the best first question for each case.');
  // Chapter 18
  v('bi-tools', 'From file to conversation', 'glasshouse-3d', 'The glasshouse', 'Five stations from the crate to the visitor, and what happens if one is skipped.');
  v('star-model', 'Two kinds of tables', 'build-the-star', 'Build the star', 'Four tables lie next to each other. The chart shows nonsense. Connect them.');
  v('relationships', 'Water flows downhill', 'channels-3d', 'Water down the channels', 'Open the tap at Shops. Which tables get wet?');
  v('date-table', 'A list of all days', 'proper-calendar', 'A proper calendar', 'Build it, connect it, and put the months into order.');
  v('harder-shapes', 'Two dates', 'orders-and-deliveries', 'Orders and deliveries', 'The second relationship is dashed, until a measure asks for it.');
  v('storage-modes', 'Three ways', 'three-ways', 'Three ways to the data', 'What is copied, how old it is, and when to choose what.');
  v('fix-models', 'Five tickets', 'ticket-signs', 'Read the signs', 'What do you suspect when a table looks like this?');
  // Chapter 19
  v('columns-measures', 'Which one when?', 'first-measures', 'First measures', 'Write five and watch them under every filter.');
  v('filter-context', 'The most important idea in DAX', 'coloured-glass-3d', 'Panes of coloured glass', 'Each filter is a pane. You only see what gets through all of them.');
  v('calculate', 'Adding, replacing, removing', 'change-the-glass', 'Change the glass', 'One table, four measures, and each treats the filter differently.');
  v('row-by-row', 'First multiply, then add up', 'walking-counter-3d', 'The walking counter', 'Row by row through the bed. And what happens if you first add up and then multiply.');
  v('time-intelligence', 'Moving the window', 'compare-the-seasons', 'Compare the seasons', 'Last year, growth, since January, last twelve months.');
  v('shares-and-stock', 'Stock can\'t be added up', 'stock-on-the-shelf', 'Stock on the shelf', 'One number for each month, one for the year. But which?');
  v('cleaner-dax', 'Variables', 'tidy-the-measure', 'Tidy the measure', 'It is right, but nobody can read it.');
  v('visual-calculations', 'A calculation that lives in the chart', 'running-total', 'A running total in a chart', 'Add calculations to the table behind the chart.');
  v('fix-dax', 'They all run', 'five-liars', 'Which measure is it?', 'Five numbers that can\'t be right. Find the cause.');
  // Chapter 20
  v('who-looks', 'Three kinds of looking', 'three-readers', 'Three readers', 'Rosa, Omar and Tess ask for "a dashboard". What do they really need?');
  v('layout', 'Four rules for order', 'arrange-the-page', 'Arrange the page', 'All the parts are there, but thrown in. Bring order into them.');
  v('number-cards', 'Which direction is good?', 'cards-that-speak', 'Cards that speak', 'From a bare number to a statement.');
  v('filters-drill', 'Slicers', 'summary-to-detail', 'From summary to detail', 'Category, product, and a page of its own for each shop.');
  v('interaction', 'Bookmarks', 'connect-the-page', 'Connect the page', 'Selections, tooltips and a way back.');
  v('phones-access', 'For everyone', 'shop-floor-phone', 'The shop-floor phone', 'Milo reads it standing up, with one hand.');
  v('fast-dashboards', 'First measure, then repair', 'performance-check', 'Performance check', 'Find the brake and release it.');
  v('test-with-people', 'You are the worst tester', 'watch-someone', 'Watch someone use it', 'Milo looks for a number. You sit beside. What do you do?');
  v('fix-dashboards', 'Three patients', 'page-doctor', 'The page doctor', 'What would you change first?');
  // Chapter 21
  v('think-in-tableau', 'Blue and green', 'blue-green-3d', 'Blue pots, green pots', 'The same fields, once as separate pots, once on a scale.');
  v('connect-relate', 'Why not simply join?', 'relate-tables', 'Relate the tables', 'Sales on one side, monthly targets on the other.');
  v('first-views', 'Totals', 'six-views', 'Six quick views', 'From an empty sheet to six answers.');
  v('marks-card', 'Six places for a field', 'paint-table-3d', 'The paint table', 'One bar, and what happens to it when a field lands on Colour, Size, Label or Detail.');
  v('tableau-dates', 'The same date, two meanings', 'two-months', 'Two kinds of month', '12 points or 30 points?');
  v('sort-sets-bins', 'Sets are more than filters', 'best-ten', 'The best ten plants', 'A set that updates itself.');
  v('two-measures', 'The danger of a dual axis', 'sales-target', 'Sales against target', 'Bars for what is, a line for what should be.');
  v('fix-views', 'Five tickets', 'pill-detective', 'Pill detective', 'Read the shelves, before you see the picture.');
  // Chapter 22
  v('calculated-fields', '"Cannot mix aggregate and non-aggregate"', 'profit-done-right', 'Profit, done right', 'One difference, one ratio, one condition.');
  v('filter-order', 'A row of gates', 'gate-row-3d', 'The row of gates', 'Every row of data walks through the gates. Look at where "top N" stands.');
  v('filter-order', 'The classic trap', 'top-in-context', 'The missing products', 'Ten were ordered, two arrive.');
  v('table-calcs', 'The quick way', 'on-the-view', 'Calculate on the view', 'Three questions, three table calculations.');
  v('compute-using', 'Two words', 'across-or-down', 'Across or down?', 'One formula, four truths.');
  v('lod-fixed', 'A question on two levels', 'new-or-returning', 'New or returning?', 'Give each customer their first day.');
  v('lod-include', 'Why `AVG(sales)` isn\'t enough', 'one-step-finer', 'One step finer', 'From the line to the day to the average.');
  v('parameters', 'Three classics', 'reader-dial', 'A dial for the reader', 'Three parameters, three effects.');
  v('tableau-and-dax', 'Two languages, one idea', 'two-languages', 'Two languages', 'Ten questions, in DAX and in Tableau.');
  v('fix-calcs', 'Five tickets', 'which-calculation', 'Which kind of calculation?', 'Six questions. Decide before you type.');
  // Chapter 23
  v('tableau-dashboard', 'Size and phone', 'lay-out-the-page', 'Lay out the page', 'Three sheets are ready. Make a page out of them.');
  v('tableau-actions', 'Without actions, nothing happens', 'click-to-explore', 'Click to explore', 'Give the page three reactions.');
  v('detail-on-demand', 'Detail on demand', 'on-demand', 'Detail on demand', 'A chart in the tooltip, and a table that comes when called.');
  v('publish-access', 'Projects and permissions', 'who-can-see', 'Who can see it?', 'Six situations from one week. Who sees what?');
  v('tableau-prep', 'Cleaning as a flow', 'build-the-flow', 'Build the flow', 'Switch the steps on and off, and see what arrives at the end.');
  v('fast-workbooks', 'Where does the time go?', 'slow-sheet', 'Find the slow sheet', 'A performance recording. Turn the right screws until the page opens in under 3 seconds.');
  v('one-report-two-tools', 'The same page again', 'monday-again', 'The same page again', 'Rosa\'s Monday page, this time from sheets.');
  v('other-tools', 'Four more names from job ads', 'four-more-tools', 'Four more tools', 'What each is good at, and how it thinks.');
  v('choosing-a-tool', 'Lock-in', 'choose-for-three', 'Choose for three companies', 'Three talks. Ask, before you recommend.');
  v('fix-tableau-dashboards', 'Three tickets', 'tableau-page-doctor', 'Four letters from readers', 'What is behind each complaint?');
  // Chapter 24
  v('so-what', 'The step that is missing', 'climb-the-ladder', 'Climb the ladder', 'Seven sentences from reports. On which step does each one stand?');
  v('say-it-in-the-title', 'Titles that hide the point', 'rewrite-the-title', 'Rewrite ten titles', 'A chart, a tired title. Which new title is right, and says something?');
  v('one-message', 'Every line costs attention', 'strip-it-down', 'Strip it down', 'One chart, six switches. Bring it to the point without lying.');
  v('written-report', 'Shortening', 'shorten-the-report', 'Shorten the report', 'A page with 14 sentences. Click on everything that can go.');
  v('presenting', 'The structure', 'meeting-room', 'The meeting room', 'You present the half-year. Three conversations, each with a trap.');
  v('doubt-bad-news', 'Your own mistake', 'write-the-correction', 'Write the correction', 'Your number was wrong, and Rosa has already passed it on. Sentence by sentence.');
  // Chapter 25
  v('publishing', 'From your computer to everyone', 'shop-window-3d', 'The shop window', 'Workshop, window, nightly delivery. And what happens if the van doesn\'t come.');
  v('row-security', 'One report, several pairs of eyes', 'three-managers', 'Three managers', 'One page, one role for each shop. Look at it through their eyes.');
  v('one-version', 'Four meetings, four numbers', 'one-well-3d', 'One well, many taps', 'Everyone digs for themselves, or everyone draws from the same well.');
  v('personal-data', 'Removing the name isn\'t enough', 'who-is-in-the-table', 'Who is in the table?', 'Twelve people without names. How coarse must it be until nobody can be recognised?');
  v('fairness', '"Can\'t you calculate it a bit more nicely?"', 'five-hard-choices', 'Five hard choices', 'Somebody wants something from you. What do you do?');
  v('checking-work', 'What the second person looks at', 'the-final-check', 'The final check', 'The page goes to Rosa in ten minutes. Seven things in it aren\'t right.');
  // Chapter 26
  v('ai-good-at', 'What it is good at, and what not', 'trust-or-check', 'Trust it or check it?', 'Eight answers from an assistant. How much checking does each one need?');
  v('asking-well', 'What it can\'t know, it guesses', 'improve-the-prompt', 'Improve the prompt', 'Add one part after the other, and watch what the assistant no longer has to guess.');
  v('checking-ai', 'It runs. So what?', 'find-the-ai-mistake', 'Find the AI\'s mistake', 'A tidy query, a friendly explanation, and a stock that doesn\'t exist.');
  v('ai-in-tools', 'It answers from your model', 'name-it-for-ai', 'Name it so that AI understands', 'A model full of riddles. Turn it into one that can be asked.');
  v('ai-private-data', 'What doesn\'t belong in the window', 'may-i-paste', 'May I paste this?', 'Eight texts, one window. In, out, or changed first?');
  v('fix-ai', 'They sound so sure', 'five-ai-claims', 'Five claims', 'Before you repair: what is behind each sentence?');
  // Chapter 27
  v('too-many-requests', 'Two questions sort nearly everything', 'monday-inbox', 'Monday\'s inbox', 'Seven messages. What do you do with each one?');
  v('notes-for-later', 'Order that lasts', 'tidy-the-project', 'Tidy the project', 'Twelve files lie on the desktop. Where does each one belong?');
  v('portfolio', 'Where to find public data', 'one-good-project', 'One good project', 'What belongs on the page, and in which order.');
  v('where-next', 'What you can do now', 'open-door-3d', 'The open door', 'Four signs that you need another tool, and what lies behind the door.');
  // Chapter 28
  v('messy-handover', 'Look first, then clean', 'three-tills-3d', 'Three tills, one table', 'What happens if you simply pour the three files together, and what each one needs first.');
  v('spring-question', 'From the remark to the plan', 'next-question', 'What do you ask next?', 'After each result, choose the next question. A good choice makes the rest shorter.');
  v('company-dashboard', 'The plan on one sheet', 'dashboard-plan', 'The plan on one sheet', 'Definitions, model, page and rights, before the first click.');
  v('leaving-subscribers', 'A fair measure', 'leaking-tank-3d', 'Where does the tank leak?', 'Follow the subscribers from the door to the sixth month. And watch what a lower price does.');
  v('board-meeting', 'The question behind the forecast', 'board-room', 'In the meeting room', 'Mr. Hale and Rosa ask. Choose your answers.');
  // Chapter 29
  v('concept-questions', 'Cards to practise with', 'answer-deck', 'Twenty questions', 'Say your answer aloud, then compare.');
  v('against-the-clock', 'With the clock', 'warm-up-clock', 'Warm-up: the best of each category', 'Eight minutes. Say aloud what you do.');
  v('case-interviews', 'The frame', 'interview-room', 'The interview room', 'Three cases. Choose what you say next.');
  v('certifications', 'Three exams in comparison', 'chapter-to-exam-map', 'From chapter to exam', 'What each exam tests, with its weight, and where you\'ve learned it.');
  v('review-exam', 'The whole course in fifteen sentences', 'gap-finder', 'The gap finder', 'Rate yourself honestly, and get a list with links.');
})();
