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
})();
