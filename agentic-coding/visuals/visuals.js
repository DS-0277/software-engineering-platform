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
  // Chapter 7
  v('agents-and-claude-md', 'A note on the door', 'who-reads-what', 'Who reads what?', 'Put files into the project and see which tool reads which one.');
  v('what-belongs', 'One question for every line', 'in-or-out', 'In or out?', 'Ten lines from real files. Would the agent get it wrong without them?');
  v('short-beats-long', 'Why long files harm', 'rules-and-weight', 'How many rules are followed?', 'Let the file grow and watch the important one.');
  v('folder-rules', 'Not everything concerns everybody', 'rule-tree', 'Which rules apply here?', 'Click on a file in the project and see which rules are on the shelf.');
  v('agent-memory', 'What can go wrong', 'memory-check', 'Look into the notebook', 'Eight notes that the tool has made by itself. Which ones have to go?');
  v('rules-that-learn', 'The second time counts', 'ladder-of-fixes', 'How high up the ladder?', 'Seven repeated mistakes. Choose the lowest rung that will hold.');
  // Chapter 8
  v('plan-or-do', 'The one-sentence rule', 'plan-or-not', 'Plan, or go?', 'Four questions lead to one of five answers. Try it with your next task.');
  v('plan-or-do', 'Plan modes', 'plan-mode-tools', 'The same step in three tools', 'How to have a plan made without a file being changed.');
  v('reading-a-plan', 'Plans sound good', 'plan-faults', 'Five faults in one plan', '"Every stall gets its own closing time." Click the lines that wouldn\'t get past you.');
  v('one-page-spec', 'Longer than a brief, shorter than a book', 'spec-page', 'A spec to click through', 'The page for pre-ordering. Every part has a purpose.');
  v('examples-to-tests', 'Two birds with one stone', 'example-to-test', 'From sentence to test', 'Six sentences from the spec. Which ones can become a test, and which aren\'t exact enough yet?');
  v('spec-to-tasks', 'One page isn\'t one task', 'dependency-map', 'What can begin when?', 'Seven tasks for pre-ordering. Finish them one by one, and see which ones become possible.');
  v('spec-tools', 'Three sizes', 'spec-tool-dials', 'How much procedure?', 'Choose a task and a procedure, and see what comes back for your time.');
  v('wrong-spec', 'First the page, then the tests, then the code', 'two-truths', 'Past the page', 'Three quick changes. Watch the page and the app drift apart, and what the next session does with it.');
  v('wrong-spec', 'First the page, then the tests, then the code', 'mara-calls', 'Mara calls', 'Five calls in one week. Keep the app, the page and the date together.');
  // Chapter 9
  v('no-check-no-finished', '"Should work now"', 'with-and-without', 'The same task, twice', 'Once the agent can check itself, once it can\'t. Count who finds the mistakes.');
  v('tests-first', 'The order matters', 'red-green-tidy', 'Round and round', 'Three steps, over and over. What happens if you leave one out?');
  v('tests-that-test-nothing', 'The best test of a test', 'break-it', 'Does anybody notice?', 'Break one place after the other in the closing rule, and see which of the two sets of tests cries out.');
  v('types-linters-builds', 'A row of sieves', 'sieves-3d', 'A row of sieves', 'Five faults fall through. Which sieve stops which one? In the second scene, two sieves are missing.');
  v('looking-at-the-page', 'Four ways of looking', 'green-but-broken', 'Everything\'s green, isn\'t it?', 'Five pages, all the tests pass. What\'s broken, and which way of looking would have shown it?');
  v('protecting-tests', 'The shortest way to green', 'suspicious-diffs', 'Suspiciously green', 'Six changes after which everything\'s green. Which ones are honest?');
  v('protecting-tests', 'The shortest way to green', 'moved-goal', 'Moving the goal', 'The ball misses the goal. There are two ways to change that.');
  v('errors-for-agents', 'Who reads the message?', 'message-before-after', 'Before and after', 'Four messages and their better versions. How many steps does the agent need each time?');
  v('one-command', '"Is it finished?"', 'build-your-check', 'Build your check', 'Choose the parts. It should find as much as possible and still take less than a minute.');
  // Chapter 10
  v('you-sign', 'Whose code is it?', 'explain-or-not', 'Can you explain it?', 'Five changes, five states of understanding. What do you do in each case?');
  v('order-of-reading', 'Not from top to bottom', 'review-order', 'Five minutes for twelve files', 'You can\'t manage everything. In which order do you find the three faults in time?');
  v('typical-faults', 'They make different mistakes from people', 'fault-gallery', 'The gallery', 'One small example for each fault. First guess, then turn it over.');
  v('too-much-code', 'Code is not a gain', 'less-is-enough', 'From 60 lines to 9', 'Take away one thing after the other. What is really missing at the end?');
  v('second-agent', 'Why not the same one?', 'three-reviews', 'Three reviewers, one change', 'The same diff: read by the author, by a fresh session, by you. Who finds what?');
  v('large-changes', 'Not every line is worth the same', 'risk-sorter', '1,400 lines, 30 minutes', 'Spread your minutes over the parts. Which spread catches the expensive faults?');
  v('approval-fatigue', 'The tenth pull request of the day', 'self-test', 'Are you still awake?', 'Eight small changes, one after the other. Approve or stop. Not all of them are harmless.');
  // Chapter 11
  v('signs-of-trouble', 'You can smell it', 'spot-the-smell', 'Can you smell it?', 'A transcript of twenty minutes. Click the lines at which you\'d have stepped in.');
  v('correct-or-restart', 'Money down the drain', 'restart-path', 'Which way out?', 'Answer the questions for a session that\'s stuck.');
  v('debugging', 'A detective, not a fortune-teller', 'detective', 'Three suspects', 'Orders arrive twice. Three explanations. Which observation rules out which?');
  v('bad-change', '"It worked last week"', 'halving', 'Halving, not searching', '64 commits, one of them is bad. How many steps do you need, one by one and by halving?');
  v('not-the-agent', 'Look at the floor before you scold the cook', 'whose-fault', 'Five layers', 'Something isn\'t working. Check the layers from bottom to top, and find the one that\'s broken.');
  v('learning-from-it', 'Five minutes afterwards', 'from-failure-to-fix', 'From mishap to measure', 'Six mishaps. Which measure would have prevented the next one?');
  // Chapter 12
  v('what-can-go-wrong', 'No evil, only speed', 'chain-of-events', 'A chain with five links', 'How test data got into the real database. Remove one link and see whether the accident still happens.');
  v('permission-modes', 'How long is the lead?', 'mode-compare', 'Six modes, eight actions', 'Choose a mode and see what\'s asked, what runs, and what\'s refused.');
  v('permission-modes', 'Three remarks on them', 'modes-in-tools', 'The same step in three tools', 'How to choose the length of the lead.');
  v('allow-ask-forbid', 'What to watch out for', 'rule-matcher', 'Does the rule match?', 'Type nothing, only decide: seven rules, seven commands.');
  v('requests-and-guarantees', 'The sign and the lock', 'sign-or-lock', 'Sign or lock?', 'One rule, seven ways of saying it. How often does it hold in a thousand steps?');
  v('sandboxes', 'A room with doors', 'sandbox-3d', 'A room with doors', 'The same command, first in the open workshop, then in the room.');
  v('containers-and-cloud', 'A workshop that you can burn down', 'choose-the-room', 'Which room for which work?', 'Five jobs, five rooms. Take the smallest one that\'s enough.');
  v('production-away', 'The door that stays shut', 'three-worlds', 'Three worlds', 'Development, test, production. What may the agent do where, and what gets from one to the other?');
  v('production-away', 'And if something\'s on fire?', 'friday-evening', 'Friday evening', 'Six o\'clock, the orders are closing. Four decisions between a quick solution and a night\'s sleep.');
  // Chapter 13
  v('text-that-orders', 'A letter in the pile', 'hidden-orders', 'Where can orders hide?', 'Seven places from which an agent reads. Click on them and look at what somebody has put there.');
  v('text-that-orders', 'A letter in the pile', 'order-in-the-letter', 'A letter with two voices', 'The same letter arrives twice: once with every door open, once with limits that hold.');
  v('dangerous-three', 'Three ingredients', 'three-circles', 'Three circles', 'Switch the abilities on and off, and see when it becomes dangerous.');
  v('secrets', 'A key in the conversation is a key in the world', 'where-secrets-leak', 'Where do keys leak?', 'One key and nine places. Look for the ones where it has no business.');
  v('packages', 'Slopsquatting', 'package-inspector', 'Real, invented or hostile?', 'Six package names from an agent\'s suggestions. Look at the facts before you decide.');
  v('trusting-a-repo', '"Do you trust this folder?"', 'inspect-the-folder', 'Look before you open', 'A project from the internet, eleven files. Which ones can run something or give orders without your starting anything?');
  v('trusting-addons', 'Five questions', 'addon-review', 'Four add-ons at the door', 'Which one may come in? Look at the maker, the rights and the contents.');
  v('holes-in-code', 'It works, and it\'s open', 'attack-the-page', 'Be the attacker', 'Six small attacks on Market Day. Which ones get through before the repair, and which after?');
  // Chapter 14
  v('command-line-first', 'You\'ve already got more than you think', 'which-command', 'Which command helps?', 'Six questions, six commands. Which one gives the answer with the fewest tokens?');
  v('mcp-in-use', 'One plug for everything', 'add-a-server', 'Step by step', 'From the idea to the first call. At which point do you decide what?');
  v('mcp-in-use', 'Adding one', 'mcp-in-tools', 'The same step in three tools', 'Connect a server for the project.');
  v('what-connections-cost', 'Three prices', 'server-budget', 'Five servers on the shelf', 'Switch them on and off. How much room is left for the work?');
  v('bringing-work-in', 'The way there and back', 'issue-to-pull-request', 'One issue, there and back', 'Follow issue 63 from Bea\'s phone call to the finished repair. In the second scene, the thread breaks.');
  v('lightest-connection', 'From light to heavy', 'connection-path', 'Which one is it?', 'Answer four questions about your case.');
  // Chapter 15
  v('when-a-skill', 'Where does what belong?', 'where-does-it-go', 'Rule, skill or script?', 'Eight things that somebody explains again and again. Where do they go?');
  v('writing-a-skill', 'What makes a good one', 'skill-anatomy', 'Take it apart', 'Click the parts of a finished skill.');
  v('will-it-trigger', 'How to write the label', 'trigger-lab', 'Does it trigger?', 'Four descriptions, eight sentences. Which description opens the drawer at the right moment?');
  v('scripts-in-skills', 'The script talks to the agent', 'script-or-prose', 'Ten runs', 'The same step as a paragraph and as a script. How often is the result the same?');
  v('testing-a-skill', 'Does it help at all?', 'with-without-table', 'The results table', 'Five tasks, with and without the skill "add-stall". Is it worth keeping?');
  v('plugins', 'From the drawer into the parcel', 'plugin-parcel', 'Unpack the parcel', 'What\'s in it, and what does each part do on your computer?');
  // Chapter 16
  v('always-not-usually', '"I had told it, though"', 'hook-moments', 'One task, six moments', 'Go through the timeline. At which moment would you hang which bell?');
  v('always-not-usually', 'How it talks', 'hooks-in-tools', 'The same step in three tools', 'Format after every change.');
  v('tidy-after-each-edit', 'The first hook', 'matcher-lab', 'What does it fire for?', 'Set the matcher and the check in the script. How often does the hook run in twenty steps, and how often for nothing?');
  v('stop-a-dangerous-step', 'Rules with a brain', 'guard-at-the-door', 'The guard', 'Three commands come to the door. In the second scene, the guard only says "no", and in the third it falls over.');
  v('not-finished-until-green', 'The endless loop', 'stop-hook-loop', 'With and without a brake', 'Two agents, one broken network connection. Who\'s still at it in the morning?');
  v('when-hooks-hurt', 'Too much of a good thing', 'hook-clinic', 'The clinic', 'Six ill hooks. What\'s the illness, and which medicine helps?');
  // Chapter 17
  v('a-second-desk', 'The desk gets full', 'helper-desks', 'Two desks', 'First without a helper, then with one. Watch how full the big desk gets.');
  v('good-and-bad-uses', 'The narrow end', 'two-builders', 'Two helpers build one function', 'Watch them make three small decisions. Do the halves fit?');
  v('brief-a-helper', 'A brief within a brief', 'brief-vs-report', 'The brief decides what comes back', 'Switch the parts on and off, and look at the report.');
  v('your-own-helper-types', 'The three dials', 'helper-builder', 'Put a helper together', 'Choose the tools and model for three jobs. What does it cost, and what can go wrong?');
  v('what-helpers-cost', 'Three costs', 'whispers', 'The game of whispers', 'A finding travels from the file via the helper to the main agent to you. What\'s still there at the end?');
  // Chapter 18
  v('side-by-side', 'Two cooks, one pan', 'cut-the-work', 'Cut the work', 'Five tasks for Market Day. Which ones can run at the same time?');
  v('worktrees', 'Two agents in one folder', 'folder-or-worktree', 'One folder or two?', 'Let both work at the same time, and watch the tests.');
  v('cloud-agents', 'Close the lid', 'cloud-journey', 'The journey of a task', 'From sending it off to the pull request. At which station does it usually get stuck?');
  v('bringing-it-together', 'The last mile', 'merge-order', 'Which one first?', 'Three branches, six orders. How many conflicts do you get?');
  v('teams-and-swarms', 'Four set-ups', 'four-set-ups', 'Which set-up for which work?', 'Choose the work and the set-up. Look at the time, the tokens, and what\'s left for you to do.');
  v('you-are-the-bottleneck', 'More agents, less finished', 'queue-lab', 'One to eight agents', 'How many changes per day are really finished, that is reviewed and merged?');
  // Chapter 19
  v('towards-a-goal', 'Four parts of a good goal', 'goal-or-steps', 'A goal or a wish?', 'Six goals. Which ones can be checked?');
  v('notes-for-long-work', 'The rhythm', 'six-hours', 'A run of six hours', 'With and without notes. What happens when the shelf is emptied at noon?');
  v('limits-for-runs', 'Nobody there to ask', 'night-limits', 'A night, with and without limits', 'Set the limits and look at the bill in the morning.');
  v('agents-in-scripts', 'Three rules for scripts', 'script-loop', 'Thirty-four files', 'One long session, or thirty-four short ones?');
  v('agents-in-the-pipeline', 'Two things that are different here', 'pipeline-view', 'The way through the pipeline', 'Place the agent at four points. Where does it help, and where does it become a danger?');
  v('on-a-schedule', 'So that it doesn\'t become noise', 'plan-the-week', 'Plan a week', 'Choose the jobs. How much does each night cost, and how much do you have to read?');
  v('morning-review', 'The hard decision', 'night-report', 'Three reports', 'What does the agent say, what does the proof say?');
  // Chapter 20
  v('map-of-code', 'How to check a map', 'house-tour', 'A tour of an old house', 'Five rooms of an unknown project. Which question leads you to which door?');
  v('tests-before-changes', 'Odd isn\'t wrong', 'photo-first', 'The photo', 'Change old code, with and without a photo. When do you notice the damage?');
  v('refactoring-in-steps', 'Tidying up without redecorating', 'one-move', 'One move, or everything at once', 'Twelve moves until the goal. At which point do you notice the mistake?');
  v('upgrades-and-migrations', 'Old and new, side by side', 'migration-counter', 'Two hundred places', 'Choose the procedure, and watch the counter for old and new places.');
  v('very-large-projects', 'A city instead of a house', 'zoom-map', 'From the city to the street', 'Zoom in step by step. How much of it lands on the shelf?');
  v('leaving-things-alone', 'Before something goes', 'fence-lab', 'Tear it down or leave it?', 'Six odd places. Look for the reason before you decide.');
  // Chapter 21
  v('sketch-to-screen', 'What a picture doesn\'t say', 'sketch-steps', 'From the napkin to the page', 'Add more and more to the brief. What changes in the result?');
  v('avoiding-the-usual-look', 'What a decision looks like', 'three-looks', 'One page, three briefs', '"Make a page for the bread stall", three times. Which one could belong to Abel?');
  v('see-compare-repair', 'What eyes find, and what they don\'t', 'eyes-loop', 'Three rounds', 'Look at the page with the agent. What does it find by itself?');
  v('every-state', 'The sunny day', 'state-switcher', 'One page, seven states', 'Switch through the states. In which ones does the page leave people alone?');
  v('everyone-can-use-it', 'Check it automatically', 'access-lab', 'Four ways of using it', 'Mouse, keyboard, screen reader, bright sun. Who gets as far as "Order"?');
  v('phone-apps', 'The loop gets longer', 'app-loop', 'Once round the loop', 'Follow one change, from the line to the picture on the phone. Where does the time go?');
  // Chapter 22
  v('data-model', 'Questions that an agent asks you', 'model-builder', 'Build the model', 'Choose what\'s saved. Then the market throws four situations at it.');
  v('changing-live-data', 'In five calm steps', 'expand-contract', 'One column, two ways', 'Rename in one step or in five. Watch the orders while it\'s happening.');
  v('api-contract', 'What a contract needs', 'contract-break', 'Does this change break something?', 'Six changes to a contract. Who has to adapt?');
  v('outside-services', 'The four rules for return calls', 'webhook-storm', 'Friday, 17:58', 'The payment service calls. Switch on the four rules, one after the other.');
  v('accounts-and-access', 'Two different questions', 'access-matrix', 'Who may do what?', 'Set the rules. The attacker on the right tries out everything.');
  v('adding-an-ai-feature', 'The short map', 'ai-feature-map', 'From the click to the answer', 'Follow one request. Which stations does a finished feature have, and which does the first draft lack?');
  // Chapter 23
  v('idea-on-one-page', 'The page', 'page-builder', 'What goes into version 1?', 'Eleven wishes, one page. Choose, and see what it costs and what it brings.');
  v('stack-and-skeleton', 'The skeleton first', 'skeleton-first', 'Skeleton first, or features first?', 'Twelve days. When does it run where people can see it?');
  v('ground-rules', 'Before the first brief', 'rules-in-place', 'Which rule catches what?', 'Seven mishaps from later chapters. Which part of the frame would have caught them?');
  v('first-slice', 'From top to bottom, and very thin', 'one-slice', 'Layers or slices?', 'Build the same thing twice. After which day can Mara say something?');
  v('stock-and-closing', 'The race for the last loaf', 'last-loaf', 'The last loaf', 'Ada and Ben press at the same time. Move the gap between looking and selling.');
  v('stallholders-sign-in', 'Abel wants to change his prices', 'sign-in-steps', 'Bea signs in', 'The path of a link. At each station, somebody is lurking.');
  v('making-it-pleasant', 'How to brief that', 'before-after', 'Before and after', 'Four details from the walk across the market.');
  v('ready-for-launch', 'The three that get forgotten', 'launch-list', 'Launch or not?', 'Tick off what you\'ve really seen. Then Saturday comes.');
  v('first-saturday', 'Working with an agent when it\'s burning', 'saturday-3d', 'One morning at the market', 'Two ways of repairing it at 9:15.');
  // Chapter 24
  v('shared-setup', 'What belongs where', 'shared-tour', 'A tour of the shared folder', 'Click your way through what a new colleague gets with one git clone.');
  v('agent-pull-requests', 'Whose pull request is it?', 'pr-compare', 'Two descriptions', 'The same change, described twice. Which one would you review first?');
  v('reviews-narrow', 'The rule of the narrow place', 'review-queue', 'The pile in front of the reviewers', 'Set how much is written and how much gets read. Watch the pile over four weeks.');
  v('reviews-narrow', 'The rule of the narrow place', 'narrow-gate', 'At the gate', 'Four desks write, one pair of eyes reads. What happens on Friday?');
  v('privacy-and-licences', 'Whose code is it?', 'data-routes', 'May this go into the session?', 'Nine things on your desk. Which plan, and may it at all?');
  v('bringing-along', 'Being honest', 'spread-of-use', 'Who follows along?', 'Three ways of introducing it to a team of twelve, eight weeks each.');
  v('juniors', 'What teams can do', 'two-weeks', 'Two weeks of Cleo', 'The same tickets, two ways of working. What can Cleo do on Friday?');
  // Chapter 25
  v('where-tokens-go', 'Looking', 'bill-3d', 'Where does the money go?', 'One session, step by step. Watch what piles up on the desk.');
  v('where-tokens-go', 'Looking', 'session-bill', 'The bill of a session', 'Set the length, the noise and the model, and see what costs what.');
  v('spending-less', 'Where you shouldn\'t save', 'savings-dial', 'What saves how much?', 'Seven levers on Bo\'s Tuesday. Try them one by one, then together.');
  v('measuring-honestly', 'Measuring without a laboratory', 'felt-or-clocked', 'Felt and measured', 'Guess ten tasks, then look at the clock.');
  v('comparing-tools', 'Your own test set: an hour\'s work', 'rank-or-own', 'Ranking or your own set?', 'Two tools, two tables. Which one do you take?');
  v('comparing-tools', 'Your own test set: an hour\'s work', 'same-task-thrice', 'One attempt says little', 'Have each tool try the same task again and again, and see when the picture calms down.');
  v('what-to-report', 'Three sentences for the management', 'pick-the-measure', 'Choose the measure', 'The management wants one number. What happens to the team with each one?');
  // Chapter 26
  v('skills-that-fade', 'Little and often', 'rust-check', 'What\'s got rusty?', 'Rate yourself honestly. You\'ll get a list of exercises with links to the lessons.');
  v('skills-that-fade', 'Little and often', 'fading-curve', 'Use it or lose it', 'How does an ability develop over a year, with no practice, some, or a lot?');
  v('learning-with-agent', 'The most patient teacher', 'hint-or-answer', 'Hint or answer?', 'The same question, five kinds of help. What\'s left the next day?');
  v('what-to-hand-over', 'The map moves', 'trust-map', 'Your map of trust', 'Ten kinds of work. Put them where you\'d put them today.');
  v('what-to-hand-over', 'The map moves', 'trust-ladder', 'Up a level, down a level', 'How one kind of work moves on the map: by experience, not by mood.');
  v('keeping-up', 'Three questions for everything new', 'news-inbox', 'Your inbox on Monday', 'Nine pieces of news. What gets an hour, what gets a note, what gets nothing?');
  v('keeping-up', 'Three questions for everything new', 'monthly-hour', 'One hour a month', 'How the twelve hours of a year add up.');
  v('old-advice', 'Trying it out instead of believing', 'does-it-still-help', 'Does this rule still help?', 'Switch rules off one at a time and look at what the test set says.');
  // Chapter 27
  v('ticket-to-merge', 'Ticket #74', 'ticket-stations', 'From ticket to merge', 'Six stations, one change. At which one does it go wrong if you skip it?');
  v('rescue-a-mess', 'The plan for a rescue', 'mess-3d', 'The lump', 'Four things in one bag. Merge it all, throw it all away, or unpack?');
  v('set-up-new-project', 'The river town wants one too', 'setup-sheet', 'The finished frame on one page', 'What a good beginning looks like. Compare it with yours afterwards, not beforehand.');
  v('three-agents', 'Three wishes until five o\'clock', 'afternoon-plan', 'The afternoon as a plan', 'One after the other, side by side, or side by side with one narrow place.');
  v('your-own-product', 'Fourteen days', 'two-weeks-map', 'Fourteen days', 'Tick off what\'s finished. The sheet tells you what\'s still risky.');
  // Chapter 28
  v('interview-questions', 'The shape of a good answer', 'agent-question-deck', 'Twenty questions', 'Say your answer aloud before you turn the card over.');
  v('live-coding', 'A plan for 45 minutes', 'practice-clock', 'Practice clock', 'Draw a task, start the clock, and work through the phases with your real tool. It tells you when to move on.');
  v('showing-your-work', 'Honest about the share', 'two-portfolios', 'Two portfolios', 'The same project, shown in two ways. You\'ve got two minutes for each.');
  v('review-and-final-exam', 'You\'ve come a long way', 'course-walk', 'The whole course in one walk', 'From the first brief to your own product, six stations.');
  v('review-and-final-exam', 'You\'ve come a long way', 'agentic-warm-up', 'Warm up for the exam', 'Eight situations that go across several chapters.');
})();
