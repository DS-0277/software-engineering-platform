/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('project-or-not', 'Three kinds of work', 'sort-the-work', 'Sort the work', 'Twelve things that people do at Fern & Field this year. What is each of them?');
  v('what-a-pm-does', 'Not the boss of everything', 'project-room-3d', 'A morning in the project room', 'Follow one small problem through the room, once with a project manager and once without.');
  v('what-a-pm-does', 'The roles next door', 'whose-question', 'Whose question is it?', 'Seven questions from one week. Which role should answer each of them?');
  v('what-success-means', 'Four things that hang together', 'pull-one-corner', 'Pull one corner', 'Change the café and watch what the other corners do.');
  v('life-of-a-project', 'From an idea to an open door', 'cafe-grows-3d', 'The café from sketch to opening', 'Watch the café grow. Then see what happens when somebody starts digging before the planning is done.');
  v('life-of-a-project', 'A mistake gets more expensive every week', 'when-to-change', 'What does a change cost?', 'Choose a change and the day on which somebody thinks of it.');
  v('first-small-project', 'A plan that fits on one page', 'plan-the-sale', 'Plan the sale', 'The planner of this course, with the plant sale in it. Change the days and see what waits for what.');
  // Chapter 2
  v('planning-ahead', 'Phases and gates', 'pouring-3d', 'Pouring the foundation', 'One morning on the site. Watch what happens if the pipes are forgotten.');
  v('learning-as-you-go', 'Iterations and increments', 'three-versions-3d', 'Three versions of the app', 'Three versions, three months, one shop. See what each of them teaches.');
  v('agile-in-one-lesson', 'The rhythm', 'two-rhythms', 'Two rhythms', 'The same twelve weeks, once planned ahead and once in short rounds.');
  v('mixing-the-two', 'One project, two kinds of ground', 'split-the-project', 'Split the project', 'Eight parts of the opening. Which way of working does each of them need?');
  v('which-one-fits', 'Five questions', 'ten-projects', 'Choose for eight projects', 'Read the project, choose a way, and compare your reasons.');
  v('well-known-guides', 'Why there are guides at all', 'map-of-guides', 'A map of the guides', 'What each one answers, how thick it is, and who asks for it.');
  // Chapter 3
  v('problem-first', 'Four questions that open doors', 'ask-the-owner', 'Ask the owner', 'Rosa comes with a solution. Find the problem behind it, without annoying Rosa.');
  v('business-case', 'The costs that people forget', 'one-page-case', 'One page for Rosa', 'Write the business case for the café. The notes on the left contain all the numbers. Each part shows what it still needs.');
  v('worth-the-money', 'Net present value', 'money-over-time', 'Café or van?', 'Turn the interest rate and the first year, and watch the two projects change places.');
  v('project-charter', 'Goals you can check', 'write-the-charter', 'Write the charter', 'The project now gets its birth certificate. Rosa has told you everything over a cup of tea.');
  v('decision-rights', 'Three levels of decisions', 'whose-decision', 'Whose decision?', 'A week full of decisions. Decide yourself, leave it to the team, or take it to Rosa?');
  v('the-kickoff', 'A few agreements', 'the-first-meeting', 'The first meeting', 'Lead the kickoff yourself. Every choice costs minutes.');
  v('go-wait-stop', 'Why is "stop" so hard?', 'the-gate-lab', 'The gate', 'Six projects of other companies want to go on. You sit at the table.');
  // Chapter 4
  v('finding-stakeholders', 'Four questions to find them', 'around-the-site-3d', 'Who is around the site?', 'Walk around the café and find the people who aren\'t on the plan yet.');
  v('mapping-stakeholders', 'Attitude: the third dimension', 'place-the-people', 'Place the people', 'Twelve people, two questions. Where does each one stand?');
  v('winning-support', 'From informing to deciding together', 'unhappy-neighbour', 'The unhappy neighbour', 'Mr Berg lives right behind the hedge and has just heard about the café from the newspaper. You need trust of at least 60, and the project must not lose more than $1,500 or 5 days.');
  v('communication-plan', 'Choose the right way', 'communication-desk', 'A plan for the opening', 'Four people need different things. Fill in the plan for the last four weeks before the opening.');
  v('good-meetings', 'What a good one needs', 'repair-the-meeting', 'Repair the meeting', 'The Monday meeting of the café project takes 90 minutes, and everybody hates it. You may change five things.');
  v('updates-people-read', 'Before and after', 'shorten-this', 'Shorten this', 'A real update, 160 words long. Say the same in fewer than 60, with the main point first.');
  v('bad-news', 'Four steps', 'the-hard-call', 'The hard call', 'The safety check of the kitchen has failed. You have to call Rosa. Keep the trust at 60 or more, and leave the call with a decision.');
  // Chapter 5
  v('asking-what-people-need', 'A good interview', 'three-interviews', 'Three interviews', 'You have 90 minutes to find out what the counter of the café needs. Collect at least 60 points of knowledge.');
  v('clear-requirements', 'What it does, and how well', 'what-does-fast-mean', 'What does "fast" mean?', 'Seven vague sentences from real projects. Which version would you sign?');
  v('scope-statement', 'Why "out" is so valuable', 'draw-the-line', 'Draw the line', 'After a talk with six people you have a page of notes. Turn it into a scope statement.');
  v('breakdown-structure', 'Nobody can build "a café"', 'cafe-apart-3d', 'The café taken apart', 'Pull the café apart into pieces, and see what happens if one of them isn\'t in the tree.');
  v('acceptance-criteria', 'What makes them good', 'accept-or-reject', 'Accept or reject?', 'Six deliveries, each with its criteria. You check them.');
  v('priorities', 'Value and effort', 'half-the-budget', 'Only half the budget', 'Sixteen wishes, $60,000. Put together a café that may open and that people like.');
  v('scope-creep', 'A fair way', 'just-one-more', '"Just one more thing"', 'Six weeks until the opening. People come with small wishes. Keep the date (no days below zero) and the good mood (50 or more).');
  v('fix-scope', 'How to use a fix-it set', 'spot-the-vague', 'Spot the vague words', 'Click every cell that two people would understand differently.');
  // Chapter 6
  v('why-estimates-go-wrong', 'Our heads are optimists', 'guess-ten', 'Guess eight things', 'You give a lower and an upper limit for each, so that you are 80% sure. How often are you right?');
  v('ranges', 'The cone', 'narrowing-path-3d', 'The narrowing path', 'Walk from the first idea to the opening and see what narrows the path.');
  v('from-the-top', 'Reference class', 'per-square-metre', 'Which example would you take?', 'Six similar projects. Click off the ones that don\'t fit, and watch your range.');
  v('from-the-bottom', 'Work isn\'t duration', 'find-the-missing', 'Find the missing work', 'The painter\'s part of the café. Something is missing in the plan, and that\'s why it looks so short.');
  v('three-point-estimates', 'The formula', 'shape-the-curve', 'Shape the curve', 'Move the three values and watch where the average goes.');
  v('estimating-as-a-team', 'Planning poker', 'card-table', 'The card table', 'Lead a round of planning poker. Whom do you ask?');
  v('fix-estimates', 'Five numbers that look solid', 'honest-estimate', 'Honest or not?', 'Seven sentences. Would you build a plan on them?');
  // Chapter 7
  v('tasks-and-links', 'Head start and waiting time', 'walls-before-roof-3d', 'Walls before roof', 'See what the links protect you from.');
  v('network-diagram', 'Drawing it from the end', 'connect-the-work', 'Connect the work', 'Ten tasks of the café, without links. The notes tell you what waits for what.');
  v('critical-path', 'Backward: how late?', 'step-the-network', 'Step through the network', 'Seven tasks. First forward, then backward. Fill in every number yourself.');
  v('spare-time', 'A shared purse', 'which-delay-hurts', 'Which delay hurts?', 'Try it: make single tasks longer, and watch the end and the spare time of the others.');
  v('gantt-and-milestones', 'Milestones', 'the-cafe-plan', 'The café plan', 'The plan for the last nine weeks. It has no milestones yet, and Rosa can\'t find her way in it.');
  v('calendars-and-people', 'Overload', 'too-much-for-mina', 'Too much for Mina', 'The plan for the app looks good, until you click on "People".');
  v('finishing-sooner', 'Only on the critical path', 'save-two-weeks', 'Save two weeks', 'Buy days one by one. The cheapest way isn\'t obvious.');
  v('hard-deadlines', 'When it doesn\'t fit', 'opening-day-fixed', 'Opening day is fixed', 'It is 22 March. The festival is on 15 May, and the plan needs 9 days more than there are. Reach the opening with at least 0 days to spare and quality of 60 or more. The money must last.');
  v('fix-schedules', 'Five plans on your desk', 'can-it-be-true', 'Can that be true?', 'Eight sentences about schedules. True or false?');
  // Chapter 8
  v('why-late', 'The slowest one decides', 'three-roads-3d', 'Three roads to one gate', 'Every road is good for itself. Watch the gate.');
  v('simulate-schedule', 'What you put in and what you get', 'ten-thousand-cafes', 'Ten thousand cafés', 'The café plan from Chapter 7, now with ranges. Look at the forecast.');
  v('buffers', 'One buffer for all', 'place-the-buffer', 'Place the buffer', 'Five tasks one after the other. Where does the same number of spare days bring most?');
  v('rolling-wave', 'Three distances', 'zoom-the-plan', 'Zoom the plan', 'It is 1 March. The inside work (P) comes next and is still one block. Break it down, and leave the last block as it is.');
  v('promising-dates', '"Just give me a date"', 'just-give-me-a-date', '"Just give me a date"', '15 March. Four people want a date from you. At the end: trust of at least 65 with Rosa, and strain of 40 or less in the team.');
  // Chapter 9
  v('kinds-of-cost', 'Three pairs', 'sort-the-bills', 'Sort the bills', 'Ten bills on Tess\'s desk. In which pile do they belong?');
  v('build-the-budget', 'Rates', 'budget-from-the-bottom', 'One package becomes a sum', 'How the number for "Frame and roof" comes about.');
  v('reserves', 'How much?', 'how-much-is-enough', 'How much is enough?', 'Five known risks, all 32 combinations worked out. Choose the reserve.');
  v('cost-over-time', 'Money has a date', 'growing-curve-3d', 'The growing curve', 'The café grows, and so does the sum that has been spent.');
  v('cash-flow', 'Four dates per bill', 'empty-month', 'The empty month', 'Four levers. Get through March without breaking the plan.');
  v('final-cost', 'Estimate the rest anew', 'forecast-pieces', 'What the final sum is made of', 'Paid, promised, still open: the same café on 1 April.');
  v('final-cost', 'Saying that it\'ll cost more', 'timber-costs-more', 'Timber costs more', '9 February. The price of timber has risen by 22%. Bring the café home for $90,000 or less, with Rosa\'s trust of at least 60.');
  // Chapter 10
  v('three-numbers', 'PV, EV and AC', 'three-walls-3d', 'Three walls', 'One day, three walls, three numbers. See them grow apart.');
  v('ahead-or-behind', 'Two divisions', 'read-four-projects', 'Read four projects', 'Four reports, one line each. What do they say?');
  v('where-will-it-end', 'From today to the end', 'four-forecasts', 'Four forecasts', '1 April. One project, four assumptions, four sums.');
  v('earned-schedule', 'The index that always gets well', 'watch-the-last-month', 'Watch the last month', 'Move through the 14 weeks and compare the two indexes.');
  v('measuring-done', 'Rules instead of feelings', 'how-done-is-it', 'How done is it?', 'Eight tasks of the app. The people say one thing, the rules another. Compare it with the truth.');
  v('fix-earned-value', 'Five reports on your desk', 'spot-the-report', 'Three cells can\'t be right', 'PV, EV, AC and indexes. Click what contradicts itself.');
  // Chapter 11
  v('risk-issue-assumption', 'They turn into each other', 'sort-the-worries', 'Sort the worries', 'Twelve sentences from the café. What are they?');
  v('finding-risks', 'Nobody finds them alone', 'walk-the-site-3d', 'Walk the site', 'Go round the building site with Tom. What do you notice that isn\'t in any plan?');
  v('describe-and-rank', 'How likely, how bad?', 'the-risk-grid', 'The risk grid', 'Place eight risks on the grid. What do you have to look after first?');
  v('money-on-risk', 'Decisions as a tree', 'build-the-tree', 'Build the tree', 'Oven for sale or oven to order? Fill in the tree and see when the answer changes.');
  v('responding', 'Plan B and the trigger', 'spend-the-risk-money', 'Spend the risk money', 'You have $3,000 for measures. Five risks, and you can\'t have everything. Bring the café to 14 May with at most 5 days of delay.');
  v('opportunities', 'Four answers again', 'catch-the-chance', 'Catch the chance', 'Six chances fly past. Which ones do you go after, and how?');
  v('living-register', 'What belongs in each row', 'refresh-the-register', 'Refresh the register', 'One row from week one, five weeks old. Bring it back to life.');
  v('fix-risks', 'Five tables, no protection', 'spot-the-dead-row', 'Four dead cells', 'A register with five rows. Click on the cells that help nobody.');
  // Chapter 12
  v('what-quality-means', 'Quality isn\'t grade', 'cheap-or-bad', 'Cheap or bad?', 'Ten findings in the café. Is it only simple, or is it a defect?');
  v('prevent-and-check', 'The later, the dearer', 'leak-behind-the-wall-3d', 'The leak behind the wall', 'One missing seal, found at three different moments.');
  v('finding-causes', 'Fishbone and Pareto', 'why-is-it-slow', 'Why is the app slow?', 'Dig down to a cause that you can change. Not every path leads there.');
  v('normal-or-not', 'Middle and limits', 'signal-or-noise', 'Signal or noise?', 'Five charts. When do you go there and ask?');
  v('improve-process', 'Who has the ideas?', 'four-rounds', 'Four rounds', 'A guest waits 11 minutes for a coffee. Goal: 5 minutes or less. You have four weeks and four attempts, and the team mustn\'t lose its good mood.');
  // Chapter 13
  v('make-or-buy', 'The forgotten costs of both sides', 'payment-page', 'Build the payment page?', 'Two options over three years. Work out from how many orders a month building pays off.');
  v('choosing-a-supplier', 'First the criteria, then the offers', 'score-three-bids', 'Score three bids', 'Set the weights and watch who wins. Then try to cheat.');
  v('kinds-of-contract', 'Who pays when it takes longer?', 'who-carries-the-risk', 'Who carries the risk?', 'Choose a contract and turn up the uncertainty. Who pays at the end?');
  v('working-with-suppliers', 'When something goes wrong', 'the-late-kitchen', 'The late kitchen', 'Hansen was to deliver on 16 April. It\'s 6 April, and you haven\'t heard anything. The kitchen must be accepted by 7 May, and you\'d like to go on working with Hansen afterwards.');
  v('software-suppliers', 'Four things to look at', 'how-much-is-99', 'How much is 99.5%?', 'Turn the percentage and see how long the system may stand still.');
  v('software-suppliers', 'Four things to look at', 'the-question-list', 'The question list', 'You\'re to choose a booking system for the café\'s tables. Write the questions for the first talk with the supplier.');
  // Chapter 14
  v('where-agile-came-from', 'A weekend in the snow', 'values-and-principles', 'Values and principles', 'One page that has been quoted more often than read.');
  v('short-loops', 'The fastest way isn\'t a straight line', 'app-in-the-shop-3d', 'The app in the shop', 'Three loops with real customers, or one long one without.');
  v('output-or-outcome', '14 new functions', 'which-one-mattered', 'Which one mattered?', 'Two teams, six weeks. Who would you give the next money to?');
  v('smallest-useful-version', 'It can be even smaller', 'first-release', 'First release', 'You have $8,000 and ten weeks. At the end, Rosa decides about $60,000. The more you *know*, the better she decides. Reach a knowledge of 70 without spending all the money.');
  v('agile-myths', 'The five most stubborn ones', 'true-false-depends', 'True, false or it depends?', 'Ten sentences from the corridor.');
  // Chapter 15
  v('whole-of-scrum', '3, 5, 3', 'sprint-around-the-room-3d', 'One sprint around the room', 'Walk through two weeks with the app team.');
  v('who-does-what', 'Who decides what?', 'whose-job', 'Whose job?', 'Nine things from the everyday life of the app team.');
  v('sprint-goal', 'The Sprint Goal', 'write-a-better-goal', 'Write a better goal', 'Five goals from real life. Which wording helps the team on Thursday?');
  v('sprint-planning', 'Real capacity', 'plan-sprint-one', 'Plan sprint 1', 'Goal: "Customers on Mill Lane can order a plant and collect it." The team finished 12 points in the trial week. Plan at most 13.');
  v('daily-scrum', 'Along the board, not along the people', 'fifteen-minutes', 'Fifteen minutes', 'You\'re the Scrum Master. It\'s 9:15, day 6 of 10. Keep the time, get the truth on the table, and leave the team strong.');
  v('sprint-review', 'This is how it goes well', 'the-review', 'The review', 'Friday, 14:00. Rosa, Ida, Omar and a customer, Mrs Dahl, are there. Learn as much as possible, and keep the trust.');
  v('retrospective', 'First safe, then honest', 'run-a-retro', 'Run a retro', 'Four phases. Choose a sentence each time and see what happens in the room.');
  v('artifacts-and-done', 'Definition of Done', 'is-it-done', 'Is it done?', 'The end of sprint 2. Everything\'s under "Done". Open the cards, read the notes, and move back what doesn\'t meet the definition: works on the old tablet, tested by somebody else, live in the shop.');
  v('fix-scrum', 'Zombie Scrum', 'what-is-missing', 'What\'s really missing?', 'Six teams describe their Scrum. Transparency, inspection or adaptation?');
  // Chapter 16
  v('user-stories', 'The "so that" is the most important part', 'repair-the-story', 'Repair the story', 'Six stories from the backlog. What\'s wrong with them, and what would be better?');
  v('given-when-then-examples', 'Examples instead of rules', 'given-when-then', 'Given, when, then', 'The story: "As a customer, I want to cancel my order, so that nobody packs a plant for nothing." Write three examples.');
  v('splitting-work', 'Slice the cake, don\'t take it apart', 'slice-the-cake', 'Slice the cake', 'The epic: "Order plants with the phone". Which cuts give pieces that somebody can use?');
  v('ordering-backlog', 'Cost of delay', 'order-the-backlog', 'Order the backlog', 'Four jobs, one person, one after the other. Calculate the WSJF and what waiting costs in total.');
  v('refinement', 'Ready enough?', 'tidy-the-backlog', 'Tidy the backlog', 'Eight items have piled up. Remove what\'s double or outdated, put the bug that affects customers at the top, and give the first ones points.');
  v('story-points', 'Planning poker', 'points-or-hours', 'Points or hours?', 'Eight situations. What does the unit allow, and what doesn\'t it?');
  v('story-maps', 'A list has no picture', 'wall-of-cards-3d', 'The wall of cards', 'Put up the story map with the team, and then draw the line.');
  // Chapter 17
  v('see-the-work', 'A board that tells the truth', 'draw-the-real-process', 'Draw the real process', 'New plants go into the app: text, photo, approval by Ida. The board shows only "Doing". Add the columns that are missing, and put every card where it really is.');
  v('limit-the-work', 'The WIP limit', 'crowded-kitchen-3d', 'The crowded kitchen', 'Two cooks, eight orders. Once all at the same time, and once at most two.');
  v('littles-law', 'What it means for you', 'three-sliders', 'Three sliders', 'Move the work in progress and the speed, and see how long a card takes.');
  v('flow-charts', 'The cumulative flow diagram', 'read-the-bands', 'Read the bands', 'Four weeks, four diagrams. What\'s going on there?');
  v('bottleneck', 'The most expensive mistake', 'move-one-person', 'Move one person', '60 plants have to be in the app in eight weeks. Text 10 a week, photo 4, approval 12. You may change something every two weeks.');
  v('urgent-work', 'What the fast lane costs', 'everything-is-urgent', 'Everything\'s urgent', 'Eight cards, all marked "urgent". Read the notes and give each its class. Only one can be in the fast lane. Then put it at the very top.');
  v('scrum-or-kanban', 'What fits when?', 'match-the-team', 'Match the team', 'Eight teams. What would you suggest?');
  // Chapter 18
  v('velocity', 'What it depends on', 'two-teams', 'Two teams', 'The bosses compare Team Fern and Team Fig. What do the numbers really say?');
  v('burndown-burnup', 'Reading them', 'spot-the-added-scope', 'Spot the added scope', 'Five charts from the app project. What really happened?');
  v('when-ready', 'How to say it', 'forecast-the-app', 'The ordering app', 'The past weeks are given. Move the sliders, and see when it\'ll be ready.');
  v('delivery-measures', 'The most surprising result', 'speed-and-safety', 'Speed and safety', 'Four teams. What would you talk about with them?');
  v('when-measures-go-bad', 'How to protect yourself', 'points-race', 'The points race', 'A new manager would like "more output". You lead the project. How do you get through the year?');
  // Chapter 19
  v('team-dependencies', 'Four kinds', 'strings-between-desks-3d', 'Strings between desks', 'Three teams, one release. Look at the strings, and then see what happens when a team can do it alone.');
  v('light-coordination', 'First ask: do we need several teams at all?', 'three-shapes', 'Three shapes', 'Three ways of coordinating several Scrum teams. The more you get, the more you pay.');
  v('safe', 'The heart: a train', 'safe-on-one-page', 'SAFe on one page', 'The most important words, and what stands behind them.');
  v('hybrid-plan', 'How you bring them together', 'two-rhythms', 'Two rhythms, one plan', 'The building work and four sprints. At the moment, the training waits for the very last sprint, and the opening for the training. Find out what the training really needs.');
  v('agile-fixed-price', 'Five ways', 'what-can-move', 'What can move?', 'The app costs $60,000. Which contract holds up when something happens?');
  v('moving-to-agile', 'Resistance is information', 'the-first-team', 'The first team', 'A garden centre chain with 200 people. The management wants to "become agile". You\'re to do it. You\'ve got six months.');
  // Chapter 20
  v('leading-without-power', 'Trust is made of small things', 'borrowed-people', 'Borrowed people', 'Lee is the electrician. He\'s got a boss of his own and three other building sites. You need him on Thursday. Win him over, not just for Thursday.');
  v('how-teams-grow', 'Friction isn\'t a failure', 'team-table-3d', 'The team table', 'Watch five people become a team, and see what happens when a sixth one joins.');
  v('motivation-safety', 'Psychological safety', 'what-would-help', 'What would help?', 'Six people from the project. What\'s missing, and what could you do about it?');
  v('responsibility-raci', 'Reading a chart', 'fix-the-raci', 'Fix the RACI', 'The chart for the opening. Four cells are wrong. Find them.');
  v('conflict', 'Five responses', 'two-good-engineers', 'Two good engineers', 'Mina and Sam haven\'t spoken for a week. The cause: how the orders are stored. Both know their stuff. Both are partly right.');
  v('feedback-coaching', 'When and where', 'say-it-better', 'Say it better', 'Six sentences that went wrong. What would help the other person?');
  v('negotiation', 'Prepare four things', 'borrow-a-designer', 'Borrow a designer', 'You need Yuna, a designer, for two weeks. Her boss, Mr Holt, needs her himself. Begin.');
  v('remote-teams', 'Fair for everybody', 'find-the-meeting-time', 'Find the meeting time', 'Three cities, one meeting. Move the time and see who\'s sitting there in pyjamas.');
  // Chapter 21
  v('the-baseline', 'When may you change it?', 'plan-against-reality', 'Plan against reality', 'The baseline said: finished after 32 days, on 22 April. Now enter what\'s really happened: the frame took 13 days instead of 10, and the water pipes 8 instead of 6.');
  v('honest-status', 'Red, amber, green', 'the-weekly-report', 'The weekly report', 'It\'s Friday, 9 April. Write the report to Rosa in half a page.');
  v('logs', 'The decision log', 'clear-the-log', 'Clear the log', 'The issue log of the café has grown wild. Give every open entry a name, close what\'s been done, and delete the double one.');
  v('handling-change', 'The answer that you need', 'the-new-law', 'The new law', 'Three weeks before the opening, a letter comes: from 1 May, every new café needs a ramp for wheelchairs with a gentler slope. Yours is too steep.');
  v('steering-meetings', 'At the end: a sentence for everybody', 'ten-minutes-with-the-owner', 'Ten minutes with the owner', 'Rosa\'s between two appointments. You need two decisions: the second painter, and whether the terrace comes now or in autumn.');
  v('early-warnings', 'Three questions that bring it to light', 'which-project-worries-you', 'Which project worries you?', 'Four projects, all of them green. In which one would you go and look tomorrow?');
  v('rescuing-a-project', 'Brooks\'s law', 'take-over-in-week-14', 'Take over in week 14', 'The webshop for the third shop should have been finished in week 12. It\'s Monday, 8:30, and it\'s yours now.');
  v('fix-reports', 'Reading between the lines', 'hidden-in-the-report', 'What\'s hidden here?', 'Six sentences from real-life reports. What do they really mean?');
  // Chapter 22
  v('why-software-is-different', 'The iceberg', 'the-iceberg-3d', 'The iceberg', '"Just one button for cancelling." Look at what\'s under the surface.');
  v('working-with-engineers', 'Questions that help', 'the-interruption', 'The interruption', 'A day with the app team. Your job: keep the team working without anything being left undone.');
  v('technical-debt', 'How to explain it to Rosa', 'pay-now-or-later', 'Pay now or later?', 'Tidying up costs two weeks. Without it, everything gets slower. When does it pay off?');
  v('unknown-work', 'The riskiest thing first', 'plan-a-spike', 'Plan a spike', 'The team wants to begin with the simple things. But nobody knows whether the till can even accept orders. Add a spike "Can the till take orders?" (type spike), put it at the very top, and plan the sprint with it (at most 12 points).');
  v('bugs-support-new', 'Not every bug is urgent', 'split-the-week', 'Split the week', 'Four people, 20 days per week altogether. How do you distribute them so that customers stay and something new still comes?');
  v('planning-a-release', 'Go or no-go', 'launch-checklist', 'The launch checklist', 'The ordering app goes live in Mill Lane on Tuesday, 11 May. Write the checklist.');
  v('security-privacy', 'Five questions for week 1', 'what-was-forgotten', 'What was forgotten?', 'Six plans for the ordering app. What\'s missing in each?');
  v('data-ai-projects', 'Wrong in a different way', 'good-enough', 'Is it good enough?', 'Five results from data and AI projects. Go on, change or stop?');
  // Chapter 23
  v('choosing-a-tool', 'The families', 'match-five-teams', 'Match five teams', 'What would you recommend, and why?');
  v('boards-jira-style', 'Less is more', 'set-up-a-project', 'Set up a project', 'You\'re setting up the board for the new shop on Oakford Road. Make a column "Review" after "Doing", give "Doing" a limit of 3, and create an epic and two stories.');
  v('finding-work', 'Asking the board', 'ten-searches', 'Ten searches', 'Type each search at the top and press Enter. The lists are ticked off by themselves.');
  v('planners-ms-project', 'How to begin', 'rebuild-the-cafe-plan', 'Rebuild the café plan', 'Tess has typed in a list without links. All tasks begin on day 1. Put in the links, save the baseline, and enter that the frame takes 12 days instead of 10.');
  v('plans-in-spreadsheets', 'The trick for the bars', 'build-a-gantt', 'Build it', 'Days run from E to N. Work out each start from the task before, then draw the bars with one formula.');
  v('dashboards', 'Who looks, and what do they do then?', 'keep-five-of-twenty', 'Keep five of twenty', 'A dashboard has grown over two years. Click on what leads to an action. Leave the rest.');
  v('where-knowledge-lives', 'How it stays alive', 'tidy-the-wiki', 'Tidy the wiki', 'Eleven pages from the project. Keep, merge, archive or remove?');
  // Chapter 24
  v('ai-assistant', 'A good request', 'a-better-request', 'A better request', 'Five requests from Tess. What would you improve?');
  v('checking-ai', 'It sounds right', 'find-six-mistakes', 'Find six mistakes', 'The assistant has made a status report from your notes. Compare it.');
  v('automating-routine', 'Three steps', 'automate-or-not', 'Automate or not?', 'Seven jobs from the week. Rule, AI with a check, or leave it with people?');
  v('sustainable-projects', 'Where you\'ve got influence', 'greener-cafe-3d', 'The greener café', 'The same café, two ways of deciding. Watch what happens in the following years.');
  v('ethics', 'Three tests', 'change-the-number', 'Change the number', 'Tuesday, 17:20. Mr Falk, your boss, puts a report on your desk. The bank is deciding tomorrow whether Fern & Field gets the loan for the third shop.');
  // Chapter 25
  v('handover', 'What belongs to it', 'handing-over-the-keys-3d', 'Handing over the keys', 'Two last days. In one of them, everybody goes home happy.');
  v('lessons-used', 'Without blame', 'notes-into-action', 'Turn notes into action', 'Six sticky notes from the review of the café. What becomes of them?');
  v('finishing-details', 'The final report', 'closing-checklist', 'The closing checklist', 'Close the café project. Opened on 14 May, final cost $89,300 of $90,000, the hood was fitted on 20 May. Still open: Lee\'s key, the hired fence ($40 a day), the bill from the sawmill.');
  v('did-it-help', 'Compared with what?', 'one-year-later', 'One year later', 'It\'s 14 May 2028. Four measures from the business case, each with a starting value, a goal, and today\'s value. How much of the way has been covered?');
  v('stopping-early', 'Why it\'s so hard', 'the-third-cafe', 'The third café', 'Oakford also wanted a café. $30,000 of $70,000 have been spent. On Monday, the town announces that the main road will be rerouted from September.');
  // Chapter 26
  v('three-levels', 'Three people, three days', 'table-map-3d', 'The table map', 'Everything that Fern & Field is doing, on one floor. Walk up the levels.');
  v('choosing-projects', 'More good ideas than money', 'eight-ideas', 'Eight ideas, one budget', '$120,000 and 20 developer weeks for next year. One of them is required by law. Find the best combination.');
  v('capacity', 'Everybody\'s working, nothing gets finished', 'start-fewer', 'Start fewer', 'Six projects, each ten weeks of work for the team. How many do you start at the same time?');
  v('okrs', 'The usual mistakes', 'serves-the-goal', 'Does it serve the goal?', 'Objective for the summer: "Nobody waits for their plants any more." Which projects pay into it?');
  v('the-pmo', 'What makes a good one', 'help-or-burden', 'Help or burden?', 'Seven things that a project office does. What would the people in the projects say?');
  // Chapter 27
  v('capstone-cafe', 'Your task', 'station-road-charter', 'Step 1: the charter', 'One page that Rosa can sign. Everything you need is in the notes.');
  v('capstone-app', 'Your task', 'ready-the-backlog', 'Step 1: ready the backlog', 'Goal of sprint 1: "At Station Road, somebody can order plants, and collect them." Capacity: 16 points. Put it in order, split what\'s too large, and plan the sprint.');
  v('capstone-hybrid', 'Your task', 'one-day-two-teams', 'Step 1: one plan for two teams', 'Put in the missing links. Then the furniture supplier rings: not 20 days, but 28. Save the baseline first, then enter it.');
  v('capstone-rescue', 'Your task', 'truth-in-numbers', 'Step 1: the truth in numbers', 'You\'ve counted for yourself what\'s really been accepted. Add up, and work out where it\'s heading.');
  v('capstone-your-project', 'How to go about it', 'your-project-on-a-page', 'Your project on one page', 'Write it in your own words. The rules check whether something\'s there. Whether it\'s good, only you can say.');
  // Chapter 28
  v('concept-questions', 'What they really want to know', 'question-deck', 'Question deck', '24 questions that are often asked. Think of your answer first, say it aloud, then turn the card over and be honest.');
  v('star-stories', 'Six stories are enough', 'your-story-bank', 'Your story bank', 'Write one story of your own. The rules show what\'s still missing.');
  v('case-interviews', 'They\'re watching you think', 'interview-room', 'Interview room', 'Ms Hoffmann and Mr Adeyemi are sitting opposite you. "The project is two months late. What do you do?"');
  v('portfolio', 'Show it instead of claiming it', 'one-good-project', 'One good project', 'What\'s on the page, and what the reader finds out from it.');
  v('certifications', 'Do you need one?', 'chapter-to-exam-map', 'Chapter-to-exam map', 'Which chapters help with which exam, and what this course doesn\'t cover.');
  v('review-and-exam', 'You\'ve come a long way', 'exam-warm-up', 'Warm up for the exam', 'Eight questions that go across several chapters. Situations, like in real exams.');
})();
