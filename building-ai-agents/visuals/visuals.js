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
})();
