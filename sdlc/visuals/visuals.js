/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('idea-to-retirement', 'Software has a life', 'walk-the-workshop-3d', 'The workshop with six doors', 'Walk past every door once with a new product. Then see what happens when a team only opens one door.');
  v('six-phases', 'Six rooms, one product', 'rooms-and-papers-3d', 'Plant Clinic goes from room to room', 'In every room something comes in and something goes out. Watch what happens when one paper is missing.');
  v('who-does-what', 'Roles, not walls', 'who-picks-this-up', 'Who picks this up?', 'Eight messages arrive on a Monday morning. Decide who should take each one first.');
  v('late-mistakes', 'The same mistake, twice', 'find-it-here-or-there', 'Find it here, or find it there', 'Choose a mistake and the moment when somebody notices it. Watch what has to be done again.');
  v('meet-plant-clinic', 'The client', 'clinic-first-page', 'Plant Clinic on one page', 'The people, the product and the most important numbers. You\'ll meet them again in every chapter.');
  // Chapter 2
  v('code-and-fix', 'Just start', 'just-start', 'Just start', 'You\'re alone with an idea and a free weekend. Decide how you go on, and see how far it carries you.');
  v('waterfall', 'One room at a time', 'one-room-at-a-time-3d', 'One room at a time', 'Send Plant Clinic through as a waterfall. Then send a new wish after it.');
  v('v-model', 'The two slopes', 'two-slopes-3d', 'The two slopes', 'Walk down and up again. Then leave out one step on the left and see what\'s missing on the right.');
  v('prototypes', 'A question that you can touch', 'keep-it-or-bin-it', 'Keep it or bin it?', 'Six prototypes have done their work. What happens to each of them now?');
  v('in-rounds', 'Two words that are often mixed up', 'three-ways-to-grow-3d', 'Three ways to grow', 'The same product, in pieces, in rounds and in a spiral.');
  v('agile-from-the-code', 'Short rounds, real feedback', 'two-weeks-in-the-code', 'Two weeks, six phases', 'One round of two weeks, seen from the code.');
  v('continuous-delivery', 'From rounds to a stream', 'moving-belt-3d', 'The moving belt', 'Compare small parcels on a belt with one big crate per quarter.');
  v('choosing-a-model', 'Four questions', 'match-ten-products', 'Match ten products', 'Ten jobs, five ways of working. Which would you begin with?');
  v('choosing-a-model', 'Plant Clinic decides', 'model-for-the-clinic', 'Weigh the models', 'Which way of working fits Plant Clinic? Set the weights so that they fit the five lines above.');
  // Chapter 3
  v('what-a-stack-is', 'Two meanings of one word', 'stack-taken-apart-3d', 'The stack taken apart', 'Lift one layer after the other and look at what it does. Then take away one that nobody thought of.');
  v('needs-before-names', '"Shall we use React?"', 'rule-out-five', 'Rule out five', 'Seven ways of building the front desk program. The needs decide who stays.');
  v('the-team-counts', 'The best tool that nobody knows', 'run-this-at-night', 'Who can run this at night?', 'Put a stack together and see how many people in the team can repair each part at 3 in the morning.');
  v('proven-or-new', 'Boring is a compliment', 'three-novelty-coins', 'Spend three novelty coins', 'Put together a product. Every new thing costs a coin, and you have three.');
  v('build-buy-open', 'Three ways to get a part', 'sort-twelve-parts', 'Sort twelve parts', 'Build it, buy it, or take open source? Twelve parts of Plant Clinic.');
  v('the-full-cost', 'The price on the page is the smallest part', 'five-year-bill', 'Five-year bill', 'Three ways of running the same thing. Move the sliders until another one becomes the cheapest.');
  v('the-full-cost', 'Prices that grow with you', 'cost-over-five-years', 'Work it out', 'Fill in the sum for both ways. One hour of a developer costs $80 here.');
  v('lock-in', 'Doors that close', 'doors-that-close-3d', 'Doors that close', 'Go through one door after the other and look back. Which ones are still open?');
  v('honest-scoring', 'From a feeling to a table', 'change-one-weight', 'Change one weight', 'A web page for Plant Clinic. Look at how little it takes to change the winner.');
  v('try-then-write', 'The decision record', 'write-the-decision', 'The decision on one page', 'The spike is over. Write the record for the front desk program. All facts are in the notes.');
  // Chapter 4
  v('problem-worth-solving', '"We need an app"', 'ask-the-owners', 'Ask the plant owners', 'You have three talks. Find out what people really do when their plant is ill.');
  v('learning-from-users', 'Three ways to learn', 'repair-the-questions', 'Repair the questions', 'Six questions that would give you useless answers. Choose the better one each time.');
  v('can-we-should-we', 'Five gates', 'five-gates', 'Five gates', 'Four ideas knock on the door. Find the gate at which each of them stops.');
  v('testing-cheaply', 'Buy knowledge, not software', 'two-weeks-small-budget', 'Two weeks, small budget', 'You have $1,500 and ten working days. Find out whether Plant Clinic will work.');
  v('product-brief', 'One page that everybody can hold', 'one-page-brief', 'One page', 'Write the brief for Plant Clinic. The notes from discovery are on the left.');
  v('discovery-tools', 'Three small jobs', 'prototype-tool', 'A tool for the first drawings', 'Theo wants to test drawn screens with five customers next week. What fits?');
  // Chapter 5
  v('kinds-of-requirements', 'Five kinds', 'sort-twenty', 'Sort twenty', 'Twenty sentences from the talks with Fern & Field. Which kind is each one?');
  v('testable-requirements', 'Three rules', 'rewrite-six', 'Rewrite six', 'Each of these sentences has a problem. Write it so that Elif could test it.');
  v('quality-requirements', 'Good, better, too expensive', 'put-a-number-on-it', 'Put a number on it', 'Move the sliders for uptime and speed and see what each step costs.');
  v('rules-and-exceptions', 'The rules of the house', 'the-cancelled-visit', 'The cancelled visit', 'One simple rule, and seven situations in which it isn\'t so simple. What does the system do?');
  v('mvp-and-scope', 'Small, but whole', 'draw-the-line', 'Draw the line', 'You have 40 points until 3 May. Pull what belongs in the first version above the line.');
  v('checking-and-agreeing', 'Reading isn\'t checking', 'two-owners-disagree', 'Two owners disagree', 'Rosa and Lena want opposite things. You sit between them.');
  v('changes-and-tracing', '"It\'s only a small change"', 'what-does-it-touch', 'What does this change touch?', 'Follow the threads from the need to the tests, and mark everything that has to be looked at.');
  v('where-requirements-live', 'Four kinds of homes', 'a-home-for-requirements', 'A home for the clinic\'s requirements', 'Seven people at Little Oak, two at Fern & Field. Choose where the requirements live.');
  v('fix-requirements', 'Five tickets from the inbox', 'how-requirements-fail', 'Six ways to fail', 'Keep this sheet beside you while you work on the tickets.');
  // Chapter 6
  v('use-cases-and-flows', 'One person, one goal', 'finish-the-flow', 'Finish the flow', 'The sunny path is there. At four places a branch is missing. What belongs there?');
  v('process-diagrams', 'Who does what, in which order', 'draw-the-booking', 'Draw the booking', 'Three lanes. Tie every step to the one that follows it.');
  v('things-and-links', 'What is there, in the clinic\'s world?', 'clinic-objects-3d', 'The clinic\'s objects', 'See the things and the lines between them. Then see what happens when two words mean the same thing.');
  v('states', 'A thing with a life', 'break-the-booking', 'Break the booking', 'Click on events and try to bring the booking into a state that makes no sense.');
  v('messages-over-time', 'Who says what to whom, and when', 'one-photos-journey-3d', 'One photo\'s journey', 'Follow a photo from the phone to Lena. Then the same with a bad connection.');
  v('diagram-tools', 'Three kinds', 'diagram-tool', 'A tool for the clinic\'s diagrams', 'The five diagrams of this chapter are to be kept for years. What with?');
  // Chapter 7
  v('which-paper-when', 'Why paper at all?', 'paper-trail-3d', 'The paper trail', 'Follow Plant Clinic from the first call to the handover. Then see what happens when work begins with a handshake.');
  v('the-nda', 'What it does', 'find-the-risky-line', 'Find the risky line', 'An NDA has arrived. Click every line that you wouldn\'t sign like this.');
  v('the-proposal', 'What the client wants to know', 'write-the-proposal', 'Write the proposal', 'Two pages for Rosa. Your notes from discovery are on the left.');
  v('the-fee-proposal', 'Two words that aren\'t the same', 'price-it-three-ways', 'Price Plant Clinic three ways', 'Choose a way of charging and let the project run well or badly. Who carries the risk?');
  v('the-fee-proposal', 'Working out a price', 'the-price-sheet', 'The price sheet', 'Fill in the sums. One hour costs $75.');
  v('master-and-sow', 'Two papers, two speeds', 'complete-the-statement', 'Complete the statement', 'Four gaps are left in the statement of work. Each of them would cost somebody a month.');
  v('who-owns-the-work', 'Paid isn\'t the same as owned', 'who-owns-this-file', 'Who owns this file?', 'Eight files from Plant Clinic. For each one, who may do what with it?');
  v('personal-data', 'A photo of a fern, and of a living room', 'follow-the-photo', 'Follow the customer\'s photo', 'Six stations. Who is responsible there, and which paper is needed?');
  v('service-levels', 'After the launch, somebody has to be there', 'what-does-99-allow', 'What does 99.9% allow?', 'Choose a level and the hours. Work out what the promise really contains.');
  v('change-accept-end', '"That was included, wasn\'t it?"', 'that-was-included', '"That was included, wasn\'t it?"', 'Four talks from April to July. Keep the trust, the money and the date.');
  v('fix-client-papers', 'Five drafts on the table', 'gaps-in-papers', 'Where papers have holes', 'The most common gaps, and the question that finds each one.');
  // Chapter 8
  v('internal-proposal', 'One page is enough', 'win-the-budget', 'Win the budget', 'Kofi restores the test system by hand, again and again. Ask Noor for two weeks of time.');
  v('project-charter', 'The sentence that everybody forgets', 'one-page-charter', 'One page for the clinic', 'Write the charter for Plant Clinic, as the studio\'s own paper.');
  v('who-decides', 'Two typical diseases', 'fix-the-raci', 'Fix the empty and crowded rows', 'Click the cells until every row has exactly one A and at least one R, and not everybody is asked about everything.');
  v('working-agreement', 'Rules that you make yourselves', 'the-first-week', 'The first week', 'You\'re new at Little Oak. There\'s no working agreement yet. Four situations, and you may suggest a rule in each.');
  v('between-teams', 'Two teams, one fence', 'two-teams', 'Between two teams', 'The app team waits for the booking team. Six moments, and in each one an agreement helps or is missing.');
  v('technical-proposals', 'Ask first, build second', 'ask-for-comments', 'Ask for comments', 'Where do the customers\' photos go? Write an RFC that Priya, Kofi and Elif can answer.');
  v('papers-people-sign', 'Your own first day', 'who-signs-what', 'Who signs what?', 'Six papers, and what each one settles.');
  // Chapter 9
  v('sketch-wireframe-prototype', 'Four kinds of drawing', 'too-early-too-late', 'Too early, too late', 'Five questions from the team. Which drawing answers each one, without costing more than it has to?');
  v('screens-and-structure', 'One screen is really five', 'missing-states', 'The missing states', 'Go through the states of Paul\'s list. In each one, choose what he should see.');
  v('for-everyone', 'Who are we talking about?', 'without-a-mouse', 'Use it without a mouse', 'Put your mouse aside. Use only the Tab key, Enter and Space, and try to book a visit. Then repair the page.');
  v('five-people', 'You can\'t see your own maze', 'watch-and-note', 'Watch and note', 'Mrs. Yilmaz from the shop tries out your drawing. You sit beside her. The hardest thing: keep quiet.');
  v('handover-and-tools', 'Begin with somebody else\'s box', 'choose-design-tool', 'Choose a design tool', 'Little Oak needs one tool for the next years. Rule out, weigh, choose.');
  // Chapter 10
  v('requirements-to-structure', 'What is architecture?', 'three-that-matter', 'The three that matter', 'Ten requirements for Plant Clinic. Click the three that change the structure of the whole system.');
  v('one-or-many', 'A house or a village', 'house-or-village-3d', 'One house or a village', 'The same Plant Clinic, built twice. Look at what a single booking has to go through.');
  v('grow-change-safe', 'Three wishes, one budget', 'three-dials', 'Turn three dials', 'You have 80 days of work. How much goes into growth, change and security? Then watch what the year brings.');
  v('api-first', 'What a good contract says', 'agree-the-contract', 'Agree the contract', 'The app and the server have been built from memory. Write the contract that both keep to, and repair both sides.');
  v('designing-data', 'Data outlive programs', 'model-a-visit', 'Model a visit', 'Fourteen pieces of information. Which table does each one belong to?');
  v('detailed-design', 'Walls inside the house', 'move-the-wall', 'Move the wall', 'Nine pieces, three rooms. Click a piece to carry it into the next room, until few calls go through the walls.');
  v('design-review', 'The cheapest mistakes', 'the-review', 'The review', 'Priya has designed how the front desk works without internet. You lead the review. Bring the worst mistake to light without hurting anybody.');
  v('design-api-tools', 'The most important question: where does the drawing live?', 'choose-diagram-tool', 'A tool for the drawings that stay', 'Weigh five ways. The drawings should still be right in two years.');
  // Chapter 11
  v('web-phone-desktop', 'Not "what\'s modern?" but "where are they?"', 'where-are-they', 'Where are the customers?', 'Turn the dials for four products. Which surfaces pay off?');
  v('who-builds-the-page', 'Somebody has to put the page together', 'page-kitchen-3d', 'Who builds the page?', 'The same page, put together in three places. Watch when Mrs. Yilmaz sees something.');
  v('web-frameworks', 'Seven honest portraits', 'choose-web', 'Choose the web framework', 'Plant Clinic, for the web page. Rule out, weigh and give a reason.');
  v('ios-android-shared', 'Two phones, one budget', 'same-screen-5-ways', 'The same screen, five ways', 'What does one person need for one new screen on both phones? Change the team and the wish.');
  v('ios-android-shared', 'What decides', 'choose-mobile', 'Choose the way to the phone', 'The Plant Clinic app: photo, answer, booking, reminder. Two developers who know TypeScript.');
  v('windows-mac-linux', 'The forgotten third', 'weigh-the-desktops', 'On Paul\'s old computer', '4 GB of memory, a printer, no internet at times. Put seven programs on it, one after the other.');
  v('windows-mac-linux', 'The forgotten third', 'choose-desktop', 'Choose the front desk', 'Two are left from Lesson 3.4. Now decide, with weights that fit Paul\'s computer.');
  v('styling-state-build', 'A framework doesn\'t come alone', 'in-the-box', 'What comes in the box?', 'Three frameworks, eight questions. Which answers are included, and which ones do you have to choose yourself?');
  v('clinic-front-ends', 'Three surfaces, one way of thinking', 'decision-one', 'Decision one', 'Write the decision record for the front ends. In a year, somebody who wasn\'t there will read it.');
  // Chapter 12
  v('what-backends-do', 'Behind the counter', 'behind-the-counter-3d', 'Behind the counter', 'One order, four kinds of work. Then see what happens when all of it is done while the customer waits.');
  v('languages-compared', 'Nine good answers', 'nine-ways', 'The same task, nine ways', '"Is cancelling still free?" in nine languages. See what\'s alike, and where each one is at home.');
  v('back-end-frameworks', 'Furnished flat or empty room?', 'choose-backend', 'Choose the backend', 'For Plant Clinic. Rule out, weigh, decide.');
  v('how-parts-talk', 'Four ways to have a conversation', 'four-conversations', 'Four conversations', 'Six situations. Which way of talking fits?');
  v('fast-enough', 'The race that nobody is running', 'misleading-chart', 'The misleading chart', 'The same five frameworks, measured in three ways. Look at how the difference melts away.');
  v('fast-enough', 'Where the time really goes', 'find-the-slow-part', 'Find the slow part', 'The list of free times asks the database once for every single slot. Make it ask once for the whole day.');
  v('clinic-back-end', 'What we\'ve put together', 'decision-two', 'Decision two', 'Write the record for the backend. The one for the front ends is your example.');
  // Chapter 13
  v('questions-first', 'The part that stays', 'ten-questions', 'Ten questions for the clinic', 'Answer the ten questions for Plant Clinic. At the end you\'ll see what follows from them.');
  v('relational-by-default', 'Four faces of the same idea', 'choose-relational', 'Choose the clinic\'s database', 'One for the server. Rule out what doesn\'t fit, and set the weights by the ten answers.');
  v('other-kinds', 'When a table isn\'t the right shelf', 'storeroom-3d', 'The storeroom', 'Six shelves for six kinds of things. Then put a booking on the wrong shelf.');
  v('cache-search-files', 'Three helpers', 'add-what-you-need', 'Add only what you need', 'Four helpers, three sizes of the clinic. Which ones pay off, and what do they cost in care?');
  v('clinic-data', 'And when both have changed something?', 'decision-three', 'Decision three', 'Write the record for the data. Don\'t forget the two hours without internet.');
  v('fix-storage', 'Five calls for help', 'wrong-shelf-signs', 'Signs of the wrong storage', 'How you recognise it in daily work, and what\'s often enough to repair it.');
  // Chapter 14
  v('where-it-runs', 'Five places to live', 'five-places-3d', 'Five places to live', 'Walk along the street. In front of each house you can see what\'s left for Kofi to do.');
  v('cloud-providers', 'What to look at', 'choose-host', 'Choose the hosting', 'For Plant Clinic: one application, one worker, PostgreSQL, photos. Kofi, alone, has four hours a month.');
  v('sign-in', 'It looks like two fields and a button', 'forgotten-password', 'The forgotten password', 'You\'re building it yourself. Six situations from the first months.');
  v('payments-messages-maps', 'Ten questions for every supplier', 'question-list', 'The question list', 'Three offers for card payments. Fill in what you\'ve found out, and recommend one.');
  v('planning-integrations', 'Your system isn\'t alone', 'switchboard-3d', 'The switchboard', 'Five lines come together here. Then one line goes dead, and another one rings twice.');
  v('planning-integrations', 'Three rules that help against nearly everything', 'the-integration-map', 'The integration map', 'Who talks to whom, and in which way? Connect each partner with the way that fits, and each way with its safety net.');
  v('adding-ai', '"Can\'t the AI do that?"', 'name-that-plant', 'Name that plant', 'Choose a model and how sure it has to be before customers see its guess. Then look at 300 photos a week.');
  v('clinic-hosting', 'The whole picture', 'the-monthly-bill', 'The monthly bill', 'How long does the $150 last? Work it out for one, three and ten times as many customers.');
  // Chapter 15
  v('known-combinations', 'Dishes with a name', 'eight-stacks-3d', 'Eight stacks', 'The same four layers, eight times. Then a tower in which every layer comes from somewhere else.');
  v('low-code', 'From finished parts', 'when-does-it-hurt', 'When does it hurt?', 'Three ways, one product, three years. Move through time and look at the effort for each new wish.');
  v('five-teams', 'The same table, five winners', 'brief-startup', 'Team 1: the start-up', 'Two people, both write TypeScript, money for five months. They\'d like to know whether anybody wants their app for shared gardens.');
  v('five-teams', 'The most important sentence', 'five-answers', 'Five answers on one page', 'What each team needed, and what followed from it.');
  v('living-with-it', 'Three years at once', 'three-years-later', 'Three years later: Plant Clinic', 'Choose one thing for each layer, then live through twelve quarters.');
  v('defending-your-choice', 'A good decision can stand questions', 'hard-questions', 'The hard questions', 'Dr. Brandt advises Fern & Field and has been invited by Rosa. He has 30 years of experience and five questions.');
  v('when-to-change', '"Let\'s write it all again!"', 'rewrite-or-repair', 'Rewrite or repair?', 'Four parts of an old system. Choose what\'s done with it, and look at the next two years.');
  // Chapter 16
  v('first-slice', 'Monday, 15 February', 'first-light-3d', 'The first light goes on', 'Two teams with the same wires. One connects early, the other in April.');
  v('repository', 'Where the code lives', 'tidy-the-repository', 'Tidy the repository', 'Eleven files are lying around on the top level. Put each one where the next person will look for it.');
  v('same-setup', '"It works on my machine"', 'works-on-my-machine', 'Works on my machine', 'Four switches, five computers. Make the project start everywhere.');
  v('branches', 'Two ways to work side by side', 'long-and-short-branches-3d', 'Long and short branches', 'The same work, two ways of getting it to the main path.');
  v('ready-and-done', 'Two gates', 'move-it-or-not', 'Move it or not?', 'Ten tickets. Move only what has really earned its place. Click a ticket to read it.');
  v('team-home', 'More than a place for code', 'code-home', 'Stack chooser: code hosting', 'Little Oak is looking for a home. After that, a hospital.');
  // Chapter 17
  v('ticket-to-change', 'The first 20 minutes', 'one-ticket', 'One ticket, start to end', 'PC-36 is far too large. Cut it up, then bring the first piece to the end.');
  v('readable-code', 'Read ten times, written once', 'clean-this-up', 'Clean this up', 'The function works. But could you say in ten seconds what it does?');
  v('errors', 'The happy way is half of the work', 'the-empty-photo', 'The empty photo', '`checkPhoto` only knows the happy path. Teach it five kinds of trouble.');
  v('outside-services-code', 'Strangers on the line', 'payment-twice', 'The payment that ran twice', 'A real fault from the third week: Karim paid $50 for one visit.');
  v('three-platforms', 'Three doors, one house', 'three-front-doors-3d', 'Three front doors', 'A rule changes. Look at two houses: one with a shared store room, one with three.');
  v('tests-while-coding', 'Red, green, tidy', 'red-green-tidy', 'Red, green, tidy', 'This time you write the tests too. The function: the text on Paul\'s plant label.');
  v('refactoring', 'The tidy-up that nobody notices', 'five-safe-steps', 'Five safe steps', 'Three functions that grew over time. The tests are green, and they should stay green after each step.');
  v('working-together', 'Nobody has to do it alone', 'stuck-since-tuesday', 'Stuck since Tuesday', 'It\'s your second week. The phone app uploads photos upside down, and you can\'t find out why.');
  v('coding-tools', 'The tools on the bench', 'coding-tools', 'Stack chooser: coding', 'Format and check the TypeScript code of Plant Clinic. For the web, phone, desk and API.');
  // Chapter 18
  v('why-review', 'Four eyes', 'which-comment-helps', 'Which comment helps?', 'Six places in Jonas\'s change. What would you write?');
  v('asking-review', 'Make it easy for the other person', 'split-a-change', 'Split a huge change', '1,400 lines, five topics. In which pieces does it go to the review?');
  v('giving-review', 'From top to bottom', 'review-this-change', 'Review this change', 'Jonas has built "customer cancels a visit". It\'s green. Would you let it through?');
  v('automatic-checks', 'Gates that never get tired', 'add-a-gate', 'Add a gate', 'The pipeline of Little Oak has only two jobs. Send eight changes through, then add gates.');
  v('quality-tools', 'What they can do', 'coverage-trap', 'The coverage trap', 'The boss wants 100%. Try four ways of getting there, and look at what they find.');
  v('quality-tools', 'What they can do', 'quality-tools', 'Stack chooser: quality', 'Fern & Field have had a security check done. The findings: a query to the database built from pieces of text, and a link that anybody could change.');
  v('fix-reviews', 'Five green changes', 'review-map', 'Where the faults hide', 'A map for reviewers: eight places where you should always look.');
  // Chapter 19
  v('what-testing-proves', 'Two questions that sound alike', 'right-thing-or-thing-right', 'Right thing or thing right?', 'Ten checks at Plant Clinic. Which question does each of them answer?');
  v('map-of-testing', 'Dozens of names, three halls', 'testing-hall-3d', 'The testing hall', 'Walk through the three halls, and then watch one test that belongs to several.');
  v('black-white-box', 'What do you know about the inside?', 'open-the-box-3d', 'Open the box', 'The same machine, first closed, then open. Each way finds something that the other one misses.');
  v('good-values', 'Seven values instead of a thousand', 'ten-values', 'Ten values, not a thousand', 'Six developers have written the same rule, each with one fault. Choose as few values as possible that find all six.');
  v('rules-states-pairs', 'States: which way is allowed?', 'fewest-tests', 'Fewest tests that cover it', '24 combinations of device, language, sign-in and network. Choose as few as possible, so that every pair occurs at least once.');
  v('static-testing', 'Testing before there\'s a program', 'faults-on-paper', 'Six faults on paper', 'Nothing\'s been built yet. Find the six lines that would cost money later.');
  v('behaviour-tests', 'A sentence that\'s also a test', 'sentence-to-test', 'From sentence to screen test', 'A tiny Cucumber. Rosa has added a sentence that has no step behind it yet.');
  v('exploring', 'Looking for what nobody expected', 'thirty-minutes', 'Thirty minutes to break it', 'Elif gives you a mission: "Explore booking, looking for lost or double visits." The clock is running.');
  v('test-plan', 'One page is enough', 'test-by-risk', 'Where to begin', 'Eight areas of Plant Clinic, 40 hours for testing. Spend them where it hurts most.');
  v('test-plan', 'One page is enough', 'one-page-plan', 'One page', 'Write the test plan for the first version of Plant Clinic.');
  v('test-tools', 'A tool for each layer', 'web-tests', 'Stack chooser: testing the web page', 'Plant Clinic\'s page: six important ways, tested in all browsers, on every change.');
  // Chapter 20
  v('unit-testing', 'The smallest test', 'test-the-price-rule', 'Test the price rule', 'The function is right. Write tests that protect it: every fault that somebody could build in later should turn at least one red.');
  v('integration-testing', 'Two good parts, one bad seam', 'missing-booking', 'The missing booking', 'All unit tests are green. Still, bookings disappear. Write a test across both parts.');
  v('end-to-end', 'The whole thing, as in real life', 'one-booking-3d', 'One booking, all the way', 'Follow Karim\'s booking through seven stations. Then something breaks at the fifth.');
  v('smoke-sanity', 'Two quick looks', 'two-minutes', 'Two minutes only', 'A new version is running. You have 120 seconds. Which checks do you choose?');
  v('regression-testing', 'One step forward, one step back', 'choose-the-tests', 'Choose the tests', 'Everything after every change? That takes 71 minutes. Decide what runs before the merge, and what doesn\'t.');
  v('test-data', 'With what do you test?', 'hide-the-customers', 'Hide the customers', 'A table with real data. Which columns have to change so that nobody can be recognised, and the tests still work?');
  v('defect-management', 'Severity isn\'t priority', 'sort-the-bugs', 'Sort the bugs', 'Nine reports have come in. Give each one a priority, throw out what isn\'t one, and begin with the right ones.');
  v('acceptance-testing', 'The clinic says yes, or no', 'clinic-tries-it', 'The clinic tries it', 'Two mornings with Paul, Lena and Rosa. You\'re leading the acceptance.');
  v('healthy-mix', 'The pyramid', 'pyramid-3d', 'Rebuild the pyramid', 'A team has built it upside down. Turn it round, and see what happens to the time and the faults.');
  v('fix-tests', 'Green, and still wrong', 'why-was-it-green', 'Why was it green?', 'Five ways in which a test looks away, and what helps.');
  // Chapter 21
  v('performance-testing', 'The average lies', 'slowest-in-a-hundred', 'The slowest one in a hundred', 'Four switches, one hundred visitors. Look at the average, and then at the last one.');
  v('load-stress-spike', 'Three questions about many people', 'monday-morning-3d', 'Monday morning', 'The same shop, three days. Watch the queue, and then what happens when it bends.');
  v('endurance-scalability', 'Some faults have patience', 'slow-leak', 'The slow leak', 'Something is growing. Find out what, and how long it would have been until the crash.');
  v('security-testing', 'Be the wrong person', 'wrong-customer', 'The wrong customer\'s booking', 'You\'re signed in as Ada. Send requests, and find out where the server doesn\'t pay attention.');
  v('penetration-fuzz', 'Somebody tries to get in', 'agreed-attack', 'The agreed attack', 'Rosa has ordered a penetration test. You\'re the contact person on Little Oak\'s side.');
  v('usability-testing', 'It works. But can they do it?', 'where-lost', 'Where did they get lost?', 'Mr. Okafor, 81, is testing the app. You\'re sitting beside him. Keep quiet at the right moment.');
  v('accessibility-testing', 'A tool finds a third', 'six-customers', 'Six customers', 'Six people try to book. For each of them, decide which check would have found the problem.');
  v('compatibility-testing', 'Two hundred combinations', 'twelve-of-two-hundred', 'Choose seven of two hundred', '16 devices, seven places. Cover as many customers as possible, and forget nobody important.');
  v('reliability-testing', 'It will break. And then?', 'pull-the-plug-3d', 'Pull the plug', 'A server dies, the internet goes, the database is empty. Twice: once practised, once not.');
  v('beyond-features-tools', 'One tool for each worry', 'beyond-features', 'Stack chooser: beyond features', 'Before the plant fair: does Plant Clinic hold out with 300 visitors?');
  v('fix-plans', 'Which worry has no test?', 'worry-map', 'Worries and tests', 'Which kind of test answers which worry?');
  // Chapter 22
  v('contract-testing', 'The page is green, the phone app is green, together they\'re broken', 'plug-and-socket', 'The plug and the socket', 'One API, three programs that are plugged in. Change the socket and see who notices, and when.');
  v('visual-regression-testing', 'The test is green, and the button is underneath the footer', 'what-moved', 'Spot what moved', 'On the left yesterday, on the right today. Click everything on the right that has changed, and decide: is it a fault, or is it harmless?');
  v('mutation-testing', '100% covered, nothing checked', 'which-mutants-survive', 'Which mutants survive?', 'The rule is right, coverage is 100%, and still all five mutants survive. Write tests that catch them. You can\'t touch the rule.');
  v('monkey-testing', 'The most patient tester of all', 'let-the-monkey-loose', 'Let the monkey loose', 'It taps on Plant Clinic at random. Choose how it\'s allowed to, and find both crashes.');
  v('chaos-engineering', 'Better on Tuesday than on Saturday', 'switch-one-thing-off', 'Switch one thing off', 'Break one part of Plant Clinic, for a few customers or for all of them. What happens to the bookings?');
  v('ai-assisted-testing', 'What it does well, and what it doesn\'t', 'keep-fix-delete', 'Keep, fix or delete?', 'An assistant has written ten tests for the refund rule: all the money back up to 24 hours before, nothing afterwards. All ten are green. Which ones are worth something?');
  v('choose-special-tests', 'Begin with the worry, not with the tool', 'special-tests', 'Stack chooser: specialised testing', 'It\'s 20 April. There are eight days for testing left, and time for exactly one more kind. Look at what has slipped through.');
  v('go-or-no-go', 'Tests don\'t decide', 'the-release-meeting', 'The release meeting', 'It\'s 27 April, and there are eleven open points and three days for repairs. What must be done before 3 May?');
  // Chapter 23
  v('change-to-customer', 'Three words that get mixed up', 'loading-dock', 'The loading dock', 'A parcel travels from the workshop to the customer. Once it\'s packed only once, and once it\'s packed again at every stop.');
  v('the-pipeline', 'Three words with a C', 'clinic-pipeline', 'Plant Clinic\'s pipeline', 'Build the way out for the web page. Each job finds something different, and one of them is dangerous to forget.');
  v('ways-to-release', 'How do you change the wheel while driving?', 'three-ways-to-open', 'Three ways to open', 'The new Plant Clinic opens. All at once, blue-green, or as a canary. The same fault is hidden in all three.');
  v('versions-release-notes', 'Two texts for two readers', 'release-notes', 'Release notes for 1.1', 'Write the release notes for Plant Clinic\'s customers. They\'re read on a phone, standing up.');
  v('app-stores', 'What the stores want', 'rejected-on-friday', 'Rejected on Friday', 'It\'s Friday, 23 April. The app should be in both stores on 3 May. An email from Apple has just arrived.');
  v('desktop-releases', 'Three benches, three rules', 'three-packing-benches', 'Three packing benches', 'The same program, three parcels. Pack it, sign it, send it, and see what the customer sees.');
  v('release-tools', 'Three jobs, often three tools', 'release-tools-chooser', 'Stack chooser: release', 'One pipeline for the web page, phone app and desk program. Kofi has four hours a month for the clinic.');
  v('fix-releases', 'First ask: what would the customer notice?', 'release-checklist', 'Before you press the button', 'One page to look at before every release.');
  // Chapter 24
  v('is-it-working', 'Everything\'s green, and the telephone\'s ringing', 'control-room', 'The control room', 'Two walls for the same Tuesday morning. Which one helps you?');
  v('when-it-breaks', 'First help, then understand', 'saturday-9-pm', 'Saturday, 9 pm', 'It\'s 29 May. Your phone rings. It\'s your turn to be on call.');
  v('support-as-truth', 'Forty times the same question', 'fifty-messages', 'Fifty messages', 'The first two weeks after the start. Hana has grouped 50 messages. What do you do with them?');
  v('learning-from-use', 'Out is not the same as better', 'did-it-help', 'Did it help?', 'Half of the visitors get the new button, half the old one. Choose what you measure and how long. When may you believe it?');
  v('operations-tools', 'Four drawers', 'operations-tools-chooser', 'Stack chooser: operations', 'Which tool will Kofi open first when something\'s wrong? $97 of the $150 a month have been spent already.');
  // Chapter 25
  v('longest-phase', 'Sixteen weeks against ten years', 'ten-years', 'Ten years of Plant Clinic', 'Look through the years. What happens, and which kind of work is it?');
  v('reading-old-code', 'Like a strange town', 'map-first', 'A map first', 'Omar\'s order program from 2014. Nobody who built it is still there. Read the five files and fill in `map.js`. You don\'t have to change anything else.');
  v('changing-safely', 'The chicken and the egg', 'put-up-a-fence', 'Put up a fence', 'The postage from Omar\'s program. First write tests for what it does today. Then build in the wish.');
  v('technical-debt', 'Debt isn\'t dirt', 'which-debt-grows', 'Which debt grows?', 'Ten entries in the debt list, ten days to spare. Which do you pay back?');
  v('keeping-current', '240 parts that aren\'t yours', 'support-calendar', 'The support calendar', 'Go through the years and choose how often you update. What falls out of support, and how much work piles up?');
  v('moving-stacks', '"Let\'s just rewrite it"', 'one-wall-at-a-time', 'One wall at a time', 'Omar\'s order program from 2014 gets a new home. Two ways, both begin on the same day.');
  v('retiring', 'An end is part of it', 'last-plan', 'The last plan', 'Write the plan for switching off Omar\'s order program.');
  v('fix-migrations', 'What always gets left behind', 'moving-checklist', 'Moving day', 'What has to be in the van, and in what order?');
  // Chapter 26
  v('not-a-final-step', '"Security will have a look at it at the end"', 'lock-in-every-room', 'A lock in every room', 'Walk through the six phases. What\'s the one thing that helps most in each room?');
  v('think-like-an-attacker', 'Four questions', 'four-questions', 'Four questions', 'Take Plant Clinic\'s photo upload. You\'re the attacker for ten minutes, and then the builder.');
  v('privacy-by-design', 'The safest drawer is an empty one', 'empty-the-drawer', 'Empty the drawer', 'Eleven fields in the form. Keep only what\'s needed for a purpose that you can name.');
  v('safe-code', 'Never trust what comes from outside', 'close-the-hole', 'Close the hole', 'Four holes in one small file. The tests for normal use are green. Close the holes without breaking the normal use.');
  v('security-rules', 'A law, a standard, a list: not the same thing', 'who-must-follow', 'Who must follow what?', 'From a hobby project to a hospital: what applies to whom?');
  v('security-tools', 'Four places to look', 'security-tools-chooser', 'Stack chooser: security', 'Rosa\'s insurance company wants to know by the end of the month how Plant Clinic is checked. Kofi has two hours a month left for it.');
  // Chapter 27
  v('where-work-waits', 'Follow one ticket', 'find-the-queue', 'Find the queue', 'One ticket\'s way, 32 days long. You may improve two things. Which ones bring it to the customers soonest?');
  v('fast-and-stable', 'Not a choice between two things', 'read-three-teams', 'Read three teams', 'Three teams, five numbers each. What\'s the matter, and what would you advise?');
  v('measures-that-backfire', 'The snakes of Delhi', 'careful-what-you-count', 'Be careful what you count', 'Mira wants numbers for the team. You help her. Four quarters lie ahead of you.');
  v('finding-causes', 'What\'s in it', 'review-meeting', 'The review meeting', 'Tuesday, 1 June, 10:00. You lead the conversation about Saturday evening. Jonas is staring at the table.');
  v('fit-the-process', 'Every rule was once a good idea', 'too-much-too-little', 'Too much, too little', 'Four teams, four ways of working. Who needs more process, who needs less?');
  v('standards-maturity', 'A dictionary for the life cycle', 'when-they-help', 'When do they help?', 'Which standard for whom, and what does it cost?');
  // Chapter 28
  v('helps-and-hurts', 'An amplifier', 'map-by-phase', 'A map by phase', 'What does it do well in each phase, and what do you have to check?');
  v('analysis-with-ai', 'A good sparring partner, a bad witness', 'find-what-it-made-up', 'Find what it made up', 'On the left what the helper wrote, on the right what was really said. Click everything that has no basis.');
  v('spec-first', '"Make me a cancel button"', 'spec-for-agent', 'A spec an agent can use', 'Write the specification for cancelling a visit, so that a helper without any prior knowledge gets it right.');
  v('coding-agents', 'From suggestions to agents', 'hand-over-ticket', 'Hand over a ticket', 'You\'re handing "Cancel a visit" to an agent. It\'s Tuesday, 9:00.');
  v('checking-ai-work', 'It looks right', 'six-hidden-faults', 'Six hidden faults', 'An agent has built "cancel". Its tests are green, the comments friendly. Find and repair six faults.');
  v('ai-team-rules', 'Without rules, everybody has their own', 'ai-policy', 'One page of rules', 'Write the AI rules for Little Oak. One page that people will really read.');
  v('ai-tools', 'Six kinds', 'ai-tools-chooser', 'Stack chooser: AI', 'Little Oak would like to hand over whole small tickets. Four people, $240 a month, and they\'re only just beginning with it.');
  // Chapter 29
  v('safety-critical', '"Works" isn\'t enough', 'show-the-evidence', 'Show the evidence', 'The inspector\'s coming tomorrow. Connect risks, requirements and tests, and find the gap that would stop the approval.');
  v('banks-and-state', 'Not slow, but for a reason', 'who-must-sign', 'Who must sign?', 'Five changes at a bank. Who has to agree, and what does the machine prove by itself?');
  v('devices-embedded', 'The smart plant pot', 'smart-plant-pot', 'The smart plant pot', 'From the idea to the shelf. Two clocks, one of plastic and one of code.');
  v('games', 'The requirement that can\'t be tested', 'is-it-fun-yet', 'Is it fun yet?', 'A small game about a gardener. Three settings, five test players. Find out when their eyes light up.');
  v('data-ml-products', 'The plant recogniser', 'plant-recogniser', 'The plant recogniser', 'A model learns, is measured, goes live, and then summer comes.');
  v('open-source-solo', 'Wednesday, 21:30', 'keep-five-habits', 'Keep five habits', 'Twelve habits from this course, one hour a week. Which five do you keep?');
  // Chapter 30
  v('capstone-plant-clinic', 'The task', 'five-months', 'Five months, eight decisions', '$48,000, live on 3 May, and as few surprises as possible. There are several ways through, but only a few lead to a calm start.');
  v('capstone-three-clients', 'The same sentence three times', 'same-sentence-three-worlds', 'One sentence, three worlds', 'What\'s hiding behind "book an appointment"?');
  v('capstone-inherited-system', 'The call', 'greta-first-week', 'Your first week at Greta\'s', 'Ten things you could do. You have time for five before 1 April.');
  v('capstone-slow-team', '"They\'re just slow"', 'redesign-the-workflow', 'Redesign the workflow', 'Four levers. Which ones really make it quicker, and which only make people tired?');
  v('capstone-your-product', 'Now it\'s yours', 'seven-pages', 'Seven pages', 'The folder that you\'ll have at the end, and which chapter helps with which page.');
  // Chapter 31
  v('concept-questions', 'Three sentences are enough', 'question-deck', 'Question deck', '30 questions that come up often. Say your answer aloud first, then turn the card over, and be honest.');
  v('stack-interview', 'The question\'s a trap, and a present', 'interview-room', 'Interview room', 'Ms. Brandt and Mr. Silva are sitting opposite you. A company that rents out construction machines. You\'ve got ten minutes.');
  v('how-my-team-works', 'What they really want to know', 'your-journey', 'Your journey', 'Tell about one change, from the wish to the customers. If you don\'t have a team yet: take your project from Chapter 30.');
  v('portfolio', 'What gets looked at', 'one-good-repository', 'One good repository', 'What it contains, and what a reader learns from each part in ten seconds.');
  v('review-and-final-exam', 'You\'ve come a long way', 'exam-warm-up', 'Warm up for the exam', 'Eight questions that go across several phases. Situations, like in real life.');
})();
