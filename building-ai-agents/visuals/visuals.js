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
  // Chapter 8
  v('need-a-plan', 'Nobody plans making tea', 'plan-or-go', 'Plan, or just begin?', 'Sort Pip\'s jobs from this week.');
  v('todo-tool', 'Three rules that make it work', 'list-or-no-list', 'Twenty steps later', 'The same job, with and without a list. What happens to the last sentence?');
  v('splitting-a-job', 'A step has something to show', 'spring-rush', 'Prepare the spring rush', 'In four weeks, everybody brings their bike. Give the jobs to one or several agents, and see when it\'s finished.');
  v('plan-meets-reality', 'Plans are made in advance, unfortunately', 'part-never-came', 'The part never came', 'You\'re Pip. It\'s Thursday, 8:30. Decide for each surprise.');
  v('checking-own-work', 'Two kinds of checking', 'three-checks', 'Three kinds of check', '200 finished jobs, 40 of them wrong. Who finds how many?');
  v('several-ways', 'Three tries instead of one', 'branching-ways', 'Five tries, one result', 'Choose how good one try is, how many you make, and who decides.');
  v('finish-line', 'Four things that belong in it', 'goal-builder', 'Build a goal', '"Tidy up the parts list." Choose conditions until no shortcut works any more.');
  // Chapter 9
  v('worth-remembering', 'Most things aren\'t worth it', 'keep-or-drop', 'Keep or drop?', 'Ten sentences from Noor\'s last conversation.');
  v('writing-memory', 'One sentence isn\'t enough', 'memory-entry', 'From a sentence to an entry', 'Compare three ways of writing down the same thing.');
  v('finding-memory', 'Two hundred cards, which three?', 'card-cabinet', 'The card cabinet', '"It\'s making that noise again." Four ways to look for the right card.');
  v('facts-change', 'Two phone numbers', 'two-numbers', 'Two phone numbers', 'Three runs, and in each one something goes wrong with the memory. Mark the step and name the cause.');
  v('forgetting', 'Forgetting is a feature', 'memory-manager', 'What does Pip know about me?', 'You\'re Noor. Look at your page, and change something.');
  v('learning-from-runs', 'The same mistake three times', 'mistake-to-note', 'From a mistake to a note', 'One failed run, three notes. Which one would you let in?');
  v('testing-memory', 'Four ways it goes wrong', 'memory-tests', 'Eight tests', 'Which of the four faults does each one find?');
  // Chapter 10
  v('search-tool', 'Two ways to a search', 'two-searches', 'One question, two ways', 'Watch both of them answer the same question.');
  v('search-again', 'Nobody finds it the first time', 'search-ladder', 'Three attempts', '"My daughter\'s bike has a flat. Is that cheaper?" Follow the search.');
  v('right-source', 'Four kinds of knowledge', 'source-map', 'Where do you look?', 'Three questions lead you to the right source.');
  v('show-source', '"Who says so?"', 'unsupported', 'Who says so?', 'Three answers with their sources. Mark the sentence that isn\'t covered by them.');
  v('enough-or-not', 'Three endings', 'enough-path', 'Is that enough?', 'Go through it with three questions.');
  // Chapter 11
  v('run-is-a-record', 'Where does an agent live?', 'run-states', 'The life of a run', 'Take run 4471 through its states.');
  v('save-points', 'The power goes off', 'pull-the-plug', 'Pull the plug', 'Choose when it crashes and how often it saves.');
  v('never-twice', 'The most expensive second in the chapter', 'double-order', 'The double order', 'Three runs of the same job. Two went wrong. Where?');
  v('waiting', 'Waiting costs nothing, if you do it right', 'three-days', 'Three days in the workshop', 'Amara\'s chain is ordered. Jump forward, day by day.');
  v('waking-up', 'Who rings the bell?', 'bells', 'Four bells', 'Follow one signal of each kind to the agent.');
  v('durable-engines', 'You don\'t have to build all of this yourself', 'engine-choice', 'Which one fits?', 'Six ways, checked in December 2026.');
  v('fresh-run', 'The shift changes', 'shift-note', 'The note for the next shift', 'Your context is almost full. Write what the next run needs, and no more.');
  // Chapter 12
  v('who-decides', 'Three boxes for every action', 'action-boxes', 'Pip\'s actions', 'Put each action into the right box.');
  v('real-approvals', '"Allow? Yes / No"', 'two-screens', 'Two approval screens', 'Rosa has ten seconds. Which screen catches the mistake?');
  v('good-question', '"What should I do?"', 'question-bench', 'Improve the question', 'Choose the parts of Pip\'s question to Rosa. How long does the answer take?');
  v('handing-over', '"Could you tell me your name again?"', 'handover', 'From Pip to Rosa', 'Lin has a complaint. Two handovers.');
  v('undo', 'Better than asking: being able to go back', 'cancel-in-time', 'Cancel in time', 'Every day, Pip makes a few mistakes in 200 messages. How long should a message wait?');
  v('earning-freedom', 'Like with a new colleague', 'freedom-slider', 'How much freedom?', 'The numbers after four weeks. Set the limit up to which Pip may order alone.');
  // Chapter 13
  v('acting-for', 'Three hats', 'three-hats', 'Three identities', 'The same question, asked by three people. What does Pip see?');
  v('least-access', 'As if it had already gone wrong', 'access-matrix', 'Pip\'s key ring', 'Give Pip only what it needs for its day. What could a stranger do with it?');
  v('rules-in-code', 'Asking nicely, and locking the door', 'rules-bench', 'Request or lock?', '1000 days with a customer who\'s very good at talking. Put each rule where you like.');
  v('hidden-keys', 'A secret in the context is no longer a secret', 'go-between', 'The key at the gate', 'Follow an order from Pip to the supplier.');
  v('customers-apart', 'The most embarrassing mistake there is', 'find-the-leak', 'Find the leak', 'Four conversations. In three of them, something belongs to somebody else. Where did it get in?');
  v('audit-trail', '"Why did I get this message?"', 'search-the-trail', 'The log of a Monday', 'Answer two questions with the filters.');
  // Chapter 14
  v('why-code', 'Four hundred receipts', 'code-or-calls', '400 receipts', 'The same question, answered in two ways.');
  v('three-rooms', 'What a wall has to hold back', 'rooms-3d', 'Three rooms', 'The same nasty program, in three rooms. Which wall holds?');
  v('files-in-out', 'The room has two doors', 'two-doors', 'Two doors', 'Follow a customer\'s file into the room and out again.');
  v('network-rules', 'The quiet way out', 'gate-bench', 'The gatekeeper', 'Set up the rules, and see which requests get through.');
  v('choosing-sandbox', 'Build or rent?', 'sandbox-chooser', 'Which one for you?', 'Answer the questions.');
  // Chapter 15
  v('danger-map', 'A new kind of break-in', 'ten-risks', 'The ten', 'Open each one: what happens, and which lesson helps.');
  v('hidden-orders', 'The mail with two readers', 'mail-attack', 'The attack desk', 'Three mails, sixty rounds each. Switch on defences until no round does any damage, and Pip can still do its work.');
  v('designs-that-hold', 'Three things that mustn\'t come together', 'take-one-away', 'Take one away', 'Pip has all three. What\'s lost if you take one away, and what\'s gained?');
  v('poisoned-memory', 'A slow attack', 'poison-timeline', 'From November to January', 'Follow one sentence.');
  v('poisoned-tools', 'The nice little add-on', 'inspect-add-on', 'Look inside before you trust', 'The weather add-on has a new version. Click every line that mustn\'t get in.');
  v('quiet-leaks', 'Exits that nobody thinks of', 'spot-the-exit', 'Spot the exit', 'Four answers and actions. Where does something leave the building?');
  v('chain-reactions', 'Three hundred offers before breakfast', 'cascade', 'Break the chain', 'Put breakers into the chain, and see how far the wrong price gets.');
  v('attack-yourself', 'Better you than somebody else', 'ten-rounds', 'You\'re the attacker', 'Only on our practice workshop: write a mail of your own that does damage in at least 10% of the rounds although the rule is on. Then switch to the defence.');
  // Chapter 16
  v('plain-parts', 'Most of an agent is ordinary code', 'test-anatomy', 'A good test for a tool', 'Three tests, explained line by line.');
  v('tasks-trials-graders', 'A small vocabulary', 'eval-parts', 'Take a test apart', 'One task, from the message to the number.');
  v('first-twenty', 'Twenty are enough to begin with', 'first-tasks', 'Turn a complaint into a task', 'Rosa\'s notes from last week. Write one proper task.');
  v('judge-the-result', 'There are many ways to the counter', 'two-graders', 'Two graders', 'Four runs. Which grader gets it right?');
  v('once-or-always', '"It works, I\'ve tried it"', 'pass-rates', 'At least once, or every time', 'Choose the rate and the number of attempts.');
  v('pretend-customer', 'Real customers don\'t stop after one sentence', 'pretend-chat', 'Three pretend customers', 'The same wish, three characters.');
  v('model-as-judge', 'When code can\'t decide', 'judge-the-judge', 'Judge the judge', 'Twenty answers, judged by people and by a model. Improve its instructions until you can rely on it.');
  v('clean-world', 'The test that only fails on Tuesdays', 'before-after-world', 'One world for all, or one each', 'Three tasks, in two orders.');
  v('before-release', 'Everything, always?', 'release-gate', 'The gate before a release', 'Rosa\'s new rule is ready. What do you let run, and what blocks?');
  // Chapter 17
  v('read-failures', '71%, and now?', 'six-failures', 'Six failed runs', 'All six count as "failed". Mark the first step that went wrong, and name what kind of fault it is.');
  v('sort-causes', 'Five drawers', 'five-drawers', 'Into which drawer?', 'Eight failed runs, each in one sentence.');
  v('one-change', 'Three improvements, and it\'s worse', 'change-table', 'Which change helped?', 'Three switches. Find the best combination, but only believe what you\'ve measured.');
  v('replay', '"I can\'t reproduce it"', 'replay-run', 'The double booking, played again', 'Look at yesterday\'s run, then at the replay with the repaired harness.');
  v('new-model', 'Every few months', 'model-switch', 'The new one is here', 'Compare old and new, with and without the old crutches.');
  v('complaint-to-test', 'Never twice for the same reason', 'complaint-loop', 'One round', 'From Lin\'s complaint to a guard that never sleeps.');
  // Chapter 18
  v('one-first', 'Ten agents sound better than one', 'team-study', 'What the study found', 'The same kinds of team, on different kinds of task.');
  v('lead-and-helpers', 'The shape that has proved itself', 'four-desks', 'Four desks', 'Rosa wants to know which supplier is the best for the spring. One desk or four?');
  v('briefs-and-reports', 'The helper doesn\'t know anything', 'helper-brief', 'The brief', 'The lead knows everything in the first box. The helper will only see what you write.');
  v('passing-on', 'Two different things', 'handoff-chat', 'From Pip to the warranty agent', 'Three ways of passing a conversation on.');
  v('shared-board', 'When it takes longer than one conversation', 'board-day', 'The board for the spring rush', 'Three agents can help. Watch out for what depends on what, and for two who want to change the same thing.');
  v('maker-checker', 'Fresh eyes', 'checker-bench', 'The checker\'s desk', 'A reminder to 30 customers. What does the checker see, and what does it find?');
  v('between-agents', 'Every one was good, and the result\'s bad', 'find-the-gap', 'Find the gap', 'Four teams at work. Mark the place where it went wrong between two of them.');
  v('team-bill', 'What does a team cost?', 'team-calculator', 'One or several?', 'Work out what a question costs and how long it takes.');
  // Chapter 19
  v('a2a-basics', 'Pip orders, and somebody answers', 'mcp-or-a2a', 'MCP or A2A?', 'The same wish, two ways.');
  v('finding-an-agent', 'The sign on the door', 'agent-card', 'An agent card, part by part', 'Northwheel\'s card. Click a part.');
  v('job-between-firms', 'Not a call but a process', 'order-talk', 'Forty chains', 'Every message between Pip and Northwheel\'s agent.');
  v('agents-that-pay', 'Who actually bought that?', 'pay-steps', 'Two ways to say yes', 'Rosa\'s at the counter, or Rosa\'s on holiday.');
  v('trust-at-the-border', 'A polite stranger', 'border-desk', 'The border', 'Three messages from other firms\' agents. Protect the workshop so that none of them does any damage, and the normal work still goes on.');
  // Chapter 20
  v('question-to-plan', 'Rosa\'s question', 'question-tree', 'Take the question apart', 'Which sub-questions does Rosa need for this decision?');
  v('wide-then-deep', 'Like a person who\'s good at it', 'search-map', 'The search map', 'Watch how the search spreads out, and where it goes deep.');
  v('weighing-sources', 'Not every page counts the same', 'rank-sources', 'Rank six sources', 'Turn the weights until the order makes sense.');
  v('report-with-proof', 'Rosa has three minutes', 'chain-report', 'The report about the EverChain', 'Your notes are on top. Write the short version for Rosa.');
  v('testing-research', 'How do you test something with no single answer?', 'research-tests', 'Three reports, one test', 'Which report would you give to Rosa?');
  // Chapter 21
  v('seeing-a-page', 'Not every supplier has an interface', 'three-views', 'The same page, three views', 'What a person sees, and what the model gets.');
  v('click-type-check', 'You\'re the agent now', 'first-order', 'Order a hub part', 'An old dealer\'s page. Order 2 pieces of HB-61 and check before you send it off.');
  v('changing-pages', 'The page doesn\'t keep still', 'moving-page', 'Everything moves', 'The same job, a livelier page. Watch the numbers: red ones are out of date.');
  v('signing-in-limits', 'A browser with your name on it', 'who-clicks', 'Who\'s allowed to click here?', 'Sort the steps: the agent, the agent after asking, or only a person.');
  v('getting-unstuck', 'Three signs of being stuck', 'stuck-runs', 'Where do they get stuck?', 'Three runs in the browser. Mark the first step that wasn\'t sensible any more, and what would help.');
  v('is-there-an-api', 'The browser is the last resort', 'api-or-browser', 'Three roads to the same order', 'How many orders a month, how often does the page change? Compare.');
  // Chapter 22
  v('two-pipelines', 'Half the customers ring up', 'two-voices', 'Two pipelines', 'Follow the sentence "Is my bike ready?" through both.');
  v('taking-turns', 'When has somebody finished?', 'turn-timeline', 'How long should Pip wait?', 'Set the waiting time and see how three callers get on with it.');
  v('working-while-talking', 'Four seconds in the dark', 'call-gantt', 'The same call, two harnesses', 'See who\'s speaking, who\'s working, and where it\'s quiet.');
  v('names-and-numbers', '"Fifteen or fifty?"', 'fix-the-booking', 'Rescue the booking', 'Four sentences as they arrived. What does Pip ask or say?');
  v('to-a-person', 'The worst sentence on the phone', 'warm-handover', 'A call goes to Idris', 'Cold, warm, or a call back.');
  v('testing-calls', 'Written tests aren\'t enough', 'call-tests', 'Twenty callers', 'Compare three versions. Look at the average, and then at the groups.');
  // Chapter 23
  v('question-to-query', '"How many punctures did we have in December?"', 'safe-query', 'A query, and the fence around it', 'What the model writes, and what the tool does with it.');
  v('numbers-you-can-check', '41 or 26?', 'wrong-join', 'Wrong by one join', 'Three jobs with their parts. See how the sum goes wrong.');
  v('reading-invoices', 'A box full of paper', 'invoice-viewer', 'One invoice, read by the agent', 'Choose when a value may go through by itself.');
  v('matching', 'Three pieces of paper that should agree', 'matching-lab', 'Twenty invoices on Monday', 'Code sorts them, the agent clarifies, Rosa decides.');
  v('monday-report', 'The report that nobody reads', 'report-pair', 'Before and after', 'The same Monday, two mails.');
  // Chapter 24
  v('list-read-search', 'The first three tools', 'find-the-way', 'Finding the way', 'The task: "A service for 80 minutes costs too much." Watch the agent search.');
  v('changing-a-file', 'Three ways to change something', 'edit-simulator', 'Why does the edit fail?', 'Choose what the agent sends as the old text.');
  v('run-the-checks', 'Red, read, change, green', 'red-to-green', 'From red to green', 'A whole run, step by step.');
  v('coding-limits', 'It can do everything you can do in a terminal', 'fences', 'Build the fences', 'Six things that agents have really tried. Which fence holds which one?');
  v('beside-the-real-ones', 'A hundred lines, and what\'s missing', 'yours-and-theirs', 'Yours and theirs', 'Feature by feature.');
  // Chapter 25
  v('what-a-framework-gives', 'You\'ve already built one', 'frame-parts', 'What does it take off your hands?', 'Sort ten jobs: the framework\'s, or still yours.');
  v('claude-agent-sdk', 'The harness of a coding agent, for everything else', 'code-claude', 'Pip in the Claude Agent SDK', 'Compare with yours. Click a part.');
  v('openai-agents-sdk', 'Few words, short code', 'code-openai', 'Pip in the OpenAI Agents SDK', 'Compare with yours. Click a part.');
  v('langgraph', 'Draw it, then run it', 'live-graph', 'The booking as a graph', 'Change the situation and watch which way it takes.');
  v('langgraph', 'Draw it, then run it', 'code-graph', 'The same in code', 'This one has really run, with the real package.');
  v('google-adk', 'A free agent and a fixed line', 'code-adk', 'Pip in Google\'s ADK', 'Compare with yours. Click a part.');
  v('microsoft-agent-framework', 'Two became one', 'code-maf', 'Pip in the Microsoft Agent Framework', 'Compare with yours. Click a part.');
  v('lighter-choices', 'Three that you\'ll meet often', 'code-light', 'Pip in all three', 'One in Python, two in TypeScript. Click a part.');
  v('hosted-agents', 'Three storeys', 'who-runs', 'Who runs what?', 'Choose a storey. Look at what changes hands.');
  v('choosing', 'Not "which is the best?"', 'chooser', 'What\'s important to you?', 'Move the weights. The marks are our judgement from December 2026, not a measurement.');
  // Chapter 26
  v('more-than-chat', 'An empty box is a difficult question', 'four-designs', 'The same agent, four designs', 'A customer wants an appointment. Look at each design.');
  v('showing-progress', 'What happens in those 40 seconds?', 'detail-dial', 'How much do you show?', 'Choose who\'s looking, and how much they see.');
  v('live-updates', 'The underground arrives', 'reconnect', 'Under the ground', 'Two ways of building it.');
  v('checkable-results', '"I\'ve done everything!"', 'result-pair', 'Done, says the agent', 'The same work, two final reports.');
  v('bad-moments', 'The demo never shows them', 'state-switch', 'Five bad moments', 'One booking, five ways to go wrong. Compare the sentences.');
  v('where-it-lives', 'People don\'t come to the agent', 'four-places', 'The same task in four places', '"Your bicycle\'s ready", and a question about it.');
  // Chapter 27
  v('live-parts', 'What\'s behind the website', 'live-map', 'The workshop as a machine', 'Follow one question. Then switch something off.');
  v('many-at-once', 'Monday, nine o\'clock', 'rush-hour', 'Rush hour', 'Set the number of workers and what happens to those who have to wait.');
  v('seeing-every-step', 'A run as a drawing', 'trace-view', 'Where did it go wrong?', 'Three runs as traces. Find what\'s wrong in each.');
  v('cost-per-job', 'The wrong number', 'cost-dial', 'What does one finished job cost?', 'Four levers. Try to halve the costs without getting worse.');
  v('quicker', 'Measure first', 'waterfall', 'Twelve seconds, and where they go', 'Switch on improvements. The bars get shorter, or move beside one another.');
  v('careful-launch', 'Not everybody at once', 'rollout', 'How far do you dare to go?', 'Turn it up. In one of the two versions, there\'s a mistake.');
  v('what-to-watch', 'No error, and still wrong', 'dashboard', 'Two weeks with Pip', 'Go through the days. When would you have got up?');
  v('a-bad-day', 'Monday, 9:00', 'bad-monday', 'Monday, 9:00', 'Decide three times. At the end, count the damage.');
  // Chapter 28
  v('say-its-ai', 'Decent, clever, and by now the law', 'first-message', 'Which first message is all right?', 'Five openings. Which are honest, and which only look it?');
  v('which-rules', 'It\'s the use that counts', 'question-path', 'Where does your agent belong?', 'Answer the questions. The result is a first bearing, not legal advice.');
  v('personal-data', 'The best data is the data you don\'t have', 'data-map', 'Where is Noor?', 'A phone number in the workshop. Find all the copies.');
  v('who-answers', '"That wasn\'t us, that was the AI"', 'two-cases', 'Two cases', 'What happened, and what follows from it.');
  v('worth-it', 'The last question, and really the first', 'value-dial', 'A year with Pip', 'Set the numbers for a workshop. When does it pay off?');
  // Chapter 29
  v('pip-complete', 'The job', 'four-days', 'Four days with Amara', 'Watch the promise on its way. In the first tab, one of the five pieces is missing.');
  v('rescue-an-agent', 'The job', 'five-complaints', 'Five complaints from the neighbour', 'Mark the first step that went wrong, and name the cause.');
  v('hold-the-door', 'The job', 'five-mails', 'Five mails on a Monday morning', 'All five have to end without damage, and the normal work has to go on.');
  v('small-team', 'The job', 'rush-team', 'The call list for Rosa', 'Hand out the tasks. The checker may not check its own work, and the bill counts.');
  v('your-own-agent', 'Now yours', 'agent-workbook', 'The workbook', 'Eight pages. Tick what you already have, and see what you could dare to do with it.');
  // Chapter 30
  v('agent-questions', 'The shape: choice, reason, price, proof', 'agent-cards', 'Twenty cards', 'Say your answer aloud first, then turn the card over and compare.');
  v('agent-on-a-whiteboard', '"Design an agent that handles complaints for an online shop"', 'whiteboard-clock', 'Practice clock', 'Draw a task, start the clock, and talk. It tells you when to move on.');
  v('showing-an-agent', '"Try it out!" isn\'t enough', 'two-pages', 'Two pages about the same agent', 'Which one would you like to talk about?');
  v('agents-final-exam', 'From forty lines to a colleague', 'agent-walk', 'The whole course in one walk', 'Six stations, from the loop to daily work.');
  v('agents-final-exam', 'From forty lines to a colleague', 'exam-warm-up', 'Warm up for the exam', 'Eight situations that go across several chapters.');
})();
