/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('autocomplete-to-agents', 'Three kinds of help', 'who-types', 'Who types, who decides?', 'Pick a kind of help and see who does what in the same small job.');
  v('one-turn', 'The loop', 'loop-3d', 'One job goes round', 'Follow a small task through the workshop. In the second scene, one station is missing.');
  v('model-and-harness', 'Two parts', 'take-it-apart', 'Take it apart', 'Click a part. What would be missing without it?');
  v('what-evidence-says', 'Faster? It depends on who\'s holding the watch', 'felt-and-measured', 'Felt and measured', 'Three bars for the same tasks. Then the newer numbers.');
  v('vibe-or-engineering', 'What decides is the cost of being wrong', 'cost-of-wrong', 'How much do you have to check?', 'Answer the four questions for a job of your own, and see what it needs.');
  v('meet-market-day', 'Saturday at Linden Square', 'market-3d', 'A walk across the market', 'Meet the stalls, and see what one pre-order goes through.');
  v('meet-market-day', 'The rules that hurt when they\'re wrong', 'app-tour', 'The finished app', 'A small version of Market Day, just as it will be in Chapter 23. Order something, and try to break the rules.');
  // Chapter 2
  v('where-agents-live', 'Six places, one worker', 'places-3d', 'A tour of the places', 'Where does the work happen, and what can the agent reach from there? In the second scene, a laptop is closed.');
  v('claude-code', 'What it is', 'screen-claude', 'Around the screen', 'Click the numbers. What does each part tell you?');
  v('codex', 'What it is', 'screen-codex', 'Around the screen', 'Click the numbers and look for what\'s different from Claude Code.');
  v('grok-build', 'What it is', 'screen-grok', 'Around the screen', 'The window for agents. Click the numbers.');
  v('github-copilot', 'More than suggestions', 'issue-to-pr', 'One issue, from start to end', 'Follow Bea\'s problem step by step. Who does what?');
  v('wider-field', 'Four kinds', 'field-table', 'Sort the field', 'Choose what matters to you, and see which tools fit. It\'s a rough map, not a ranking.');
  v('choosing-one', 'Then weigh what\'s left', 'tool-chooser', 'The tool chooser', 'Set the weights for yourself. The scores are this course\'s opinion from December 2026. Change them when you know better.');
  v('plans-tokens-limits', 'What\'s being counted', 'week-of-work', 'A week of work', 'Move the sliders. What uses up more: many small sessions or a few endless ones?');
  // Chapter 3
  v('safe-place', 'What can happen in the first hour', 'light-the-list', 'Ready to go?', 'Take care of the points one by one. The lamp turns green when the worst case is boring.');
  v('ask-first', 'The first message is a question', 'good-questions', 'Questions that show something', 'Four questions for a project you don\'t know. What does each one bring to light?');
  v('first-change', 'Small enough to see through', 'small-or-not', 'Is that a first task?', 'Six wishes. Which ones are small enough to see through?');
  v('reading-a-diff', 'What a diff shows', 'diff-parts', 'What does the line mean?', 'Click your way through a small diff.');
  v('yes-no-always', 'Three questions, two seconds', 'approve-trainer', 'Approval trainer', 'Twelve requests, as they come in the middle of the work. Decide on each one.');
  v('stop-steer-undo', 'Three moves', 'wrong-turn', 'The price of waiting', 'The same wrong turn, stopped after one, five or thirty steps. What does it cost each time?');
  v('ending-and-returning', 'Three ways to go on', 'day-line', 'A day with an agent', 'From 9:00 to 17:30: where does a session begin, where does it end, and why?');
  // Chapter 4
  v('commit-before-asking', 'Two people at one desk', 'two-desks', 'Two desks', 'The same mistake by the agent, once on a clean desk, once on a messy one.');
  v('branch-per-task', 'The main line stays quiet', 'branches-3d', 'Three boards from one tree', 'One branch goes in, one is thrown away. In the second scene, everything happens on main.');
  v('checkpoints', 'Two safety nets', 'what-comes-back', 'What comes back?', 'Eight things have happened. Pull one rope or the other and see what returns.');
  v('small-commits', 'One reason, one commit', 'split-the-lump', 'Split the lump', 'Twelve changed files, four reasons. Put every file in the right commit.');
  v('getting-it-back', 'What reflog knows', 'which-rope', 'Which rope?', 'Six accidents. Choose the rope that does the least damage.');
  // Chapter 5
  v('result-not-steps', 'The four parts of a brief', 'four-briefs', 'One wish, four briefs', 'Add one part after the other and watch what the agent builds.');
  v('right-size', 'Cut along the use, not along the layers', 'slice-lab', 'Two ways to cut', 'The same order page in five pieces. When can you try something out for the first time, and when do you notice the mistake?');
  v('point-at-example', 'A hundred rules in one file', 'like-this-file', 'With and without an example', 'The same task, twice. Compare what comes out.');
  v('reporting-a-bug', 'The most important sentence', 'bug-report-parts', 'From complaint to report', 'Four sentences from Bea on the phone. Turn them into something that can be worked with.');
  v('pictures-logs-links', 'Not more, but the right one', 'evidence-picker', 'Pick the evidence', 'Three problems, six pieces of evidence each. Take the few that lead to the cause.');
  v('let-it-ask', 'How to answer', 'ten-questions', 'Questions worth their price', 'Eight questions that an agent asks about cancelling an order. Which would change what gets built?');
  v('model-and-effort', 'Not always the biggest one', 'model-chart', 'Time, cost and quality', 'Choose a task, a model and the effort. Where do you pay for nothing?');
  // Chapter 6
  v('what-it-sees', 'One shelf, limited space', 'shelf-3d', 'The shelf fills up', 'Watch what lands on it during one small task. In the second scene, somebody pours a whole box over it.');
  v('finding-code', 'Like you in a strange kitchen', 'find-the-closing', 'Searching for the closing time', 'Follow a search step by step. Which words lead there, and which lead astray?');
  v('full-shelf', 'What typically gets lost', 'what-falls-off', 'What falls off?', 'Ninety minutes in one session. Compress it, and check what\'s still known.');
  v('one-session', 'The urge to go on', 'two-sessions', 'Side by side', 'Four tasks: once in a single session, once in four. Compare tokens, mistakes and time.');
  v('current-docs', 'The model has a birthday', 'knowledge-timeline', 'What does the model know?', 'Move the day on which its knowledge ends, and see what it thinks of five libraries.');
  v('handover', 'What goes in', 'handover-parts', 'Good note, bad note', 'The same state, written down three ways. What does the next session do with each?');
  v('readable-project', 'What helps people helps agents', 'tidy-or-not', 'The same task, two projects', '"Show the stall\'s phone number on the order." Once in a tidy project, once in one that has grown wild.');
})();
