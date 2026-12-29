/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('answering-to-acting', 'Two ways to help', 'one-request', 'Pip handles one request', 'Step through it. The same question, first with words only, then with tools.');
  v('agent-or-workflow', 'Three kinds of machine', 'simplest-that-works', 'Which one does this job need?', 'Think of a real job and answer. Seven ends.');
  v('agents-today', 'Where they already work', 'agent-gallery', 'Eight agents and what they need', 'Sort them by what they may change. That\'s what decides how much care they need.');
  v('the-evidence', 'Three honest numbers', 'demo-and-daily', 'Demo and daily use', 'Change how often one step succeeds, and how many steps a job has.');
  v('spoke-and-bell', 'A small workshop with a loud phone', 'workshop-tour', 'A tour of the workshop', 'Click through what Pip can see and touch.');
  v('agent-card', 'One page before the first line', 'card-parts', 'Read Pip\'s card', 'Click the parts. One of them saves you the most trouble later.');
  // Chapter 2
  v('what-an-agent-needs', 'A different kind of good', 'model-parts', 'Six things to look for', 'Click each one to see how it goes wrong, and how you\'d test it.');
  v('one-request', 'Four things go in', 'request-parts', 'One request, labelled', 'This is what really goes over the line in step 2 of Pip\'s run.');
  v('thinking-effort', 'Paper for the sums', 'effort-slider', 'How much effort does this step need?', 'Three jobs, three levels. An invented example, with the usual pattern.');
  v('big-and-small', 'A workshop has more than one pair of hands', 'day-at-the-desk', 'One day at the front desk', 'Forty conversations. Choose a model for each kind of step, and watch the bill.');
  v('who-keeps-it', 'Everything, again, every time', 'who-holds-it', 'Two ways to keep it', 'The same conversation in three steps, twice.');
  v('changing-provider', 'A socket, not a wall', 'two-dialects', 'The same step in two dialects', 'Compare how two providers want to have it. Click the coloured parts.');
  // Chapter 3
  v('the-loop', 'Four verbs', 'the-loop-turns', 'The loop, turn by turn', 'Predict what happens next, then look.');
  v('second-tool', 'The model chooses by the words', 'which-tool', 'Which one will it take?', 'Two tools, four questions. Change the descriptions and watch what the practice model picks in 60 tries.');
  v('when-to-stop', 'Three endings', 'three-endings', 'Three endings', 'The same agent on three different days.');
  v('when-a-call-fails', 'Three kinds of errors', 'unreliable-calendar', 'The unreliable calendar', 'Choose what the code does with errors, and send 200 conversations through.');
  v('events', 'Twenty seconds of nothing', 'event-strip', 'One run, four listeners', 'Press play and see who takes which event.');
  v('reading-a-run', 'The answer is wrong. Where did it begin?', 'which-step', 'Three runs from last week', 'Click the step where it went wrong. Then name the cause.');
  v('the-harness', 'What\'s the thing around the loop called?', 'machine-room', 'The machine room', 'Follow one step through the harness. Then take one part out.');
  // Chapter 4
  v('tools-for-tasks', 'Two kinds of users', 'endpoints-or-tasks', 'The same job, two sets of tools', '"Can I come on Friday for a new chain?" Look at how many steps it takes, and how much text.');
  v('fewer-tools', 'Every tool costs twice', 'merge-nine', 'From nine to four', 'Every tool goes into one of the new ones. Reading and changing stay apart.');
  v('result-size', 'A result stays for ever', 'big-result', 'One big result', 'Pip wants to know when Lin was last here. Decide what the tool gives back.');
  v('helpful-errors', 'Whom are you writing for?', 'two-error-texts', 'Same mistake, two texts', 'The same agent, the same wrong input. Only the error text differs.');
  v('hundreds-of-tools', 'The catalogue doesn\'t fit on the desk', 'tool-search', 'The desk and the catalogue', '180 tools. Compare what lies on the desk.');
  v('parallel-tools', 'Waiting together', 'at-once', 'Three lookups', 'One after the other, all at once, and once too often.');
  v('tools-from-code', 'Forty steps for one sum', 'calls-or-script', 'Forty calls or one script', 'The same question, twice.');
  v('testing-tools', 'Two tests, not one', 'rewrite-round', 'Three rounds of rewriting', 'Watch what the runs say, and what was changed because of it.');
  // Chapter 5
  v('when-a-server', 'A plug for tools', 'server-or-not', 'Do you need a server?', 'Answer for a tool you have in mind.');
  v('first-server', 'What goes over the line', 'over-the-line', 'Message by message', 'An agent uses the calendar server. Watch the three exchanges.');
  v('more-than-tools', 'Who\'s allowed to start it?', 'server-parts', 'Take a server apart', 'Click the parts.');
  v('no-sessions', 'A server that forgets', 'old-and-new', 'Old and new, side by side', 'Three copies of the server, one of them breaks down.');
  v('asking-back', '"Which Friday do you mean?"', 'ask-back', 'One booking with a question', 'Watch who starts each exchange.');
  v('signing-in', 'How it works, without the small print', 'sign-in-steps', 'From "who are you?" to the first call', 'Five steps, and what each side knows afterwards.');
  v('publish-a-server', 'Somebody depends on it now', 'release-list', 'Ready to publish?', 'Tick what\'s done, and see what would happen without the rest.');
  // Chapter 6
  v('writing-instructions', 'Reasons work better than capital letters', 'pips-rules', 'Pip\'s rules', 'Write the page for the new colleague. Rosa\'s notes stand beside it.');
  v('strict-or-vague', 'Two ways to get it wrong', 'three-heights', 'Three versions of the same page', 'Try out what each one leads to in four situations.');
  v('showing-a-run', 'One example says more than ten rules', 'example-effect', 'With and without an example', 'The same task. Look at the order of the steps.');
  v('skills', 'Not everybody needs the whole folder', 'skill-shelf', 'Five folders, one question', '"I had an accident. Can you write something for my insurance?" What lies in front of Pip?');
  v('tone-and-honesty', 'The kindest sentence can cost the most', 'honest-or-nice', 'Friendly and honest', 'Choose Pip\'s answer in four conversations.');
  v('changing-rules', 'One word, a different agent', 'rule-timeline', 'Four versions of Pip\'s rules', 'Go through the weeks. Which one would you have let through?');
  // Chapter 7
  v('where-the-room-goes', 'The model sees one shelf', 'filling-shelf', 'The shelf fills up', 'Pip works for one hour. Watch what takes the room.');
  v('keep-the-start-still', 'Read once, remembered cheaply', 'cache-bill', 'One line in the wrong place', 'Move the time of day around and watch the bill.');
  v('fetch-when-needed', 'A list instead of a suitcase', 'suitcase-or-list', 'Everything at once, or on demand', 'Forty jobs. Two are stuck.');
  v('clearing-results', 'The rubbish after the work', 'clear-out', 'Make room for the next hour', 'The shelf is almost full. What goes, what stays, what gets a short line?');
  v('summarising', 'When tidying isn\'t enough', 'what-got-lost', 'What got lost?', 'One conversation, three summaries. Look at which question can still be answered.');
  v('files-as-a-desk', 'A place to put things down', 'agent-folder', 'Pip\'s folder during a long job', '"Compare our three suppliers." Look into the files after each stage.');
  v('measuring-context', '"It fits" isn\'t a measurement', 'quality-curve', 'Where does it bend?', 'Choose a kind of job and look at the curve. The numbers are invented, the shapes are typical.');
})();
