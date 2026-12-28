/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation)
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter }); }
  ask(1, 'What does SDLC stand for?', ['Software development life cycle', 'Secure data and logic control', 'System design and launch checklist', 'Software delivery and license contract'], 0, 'The whole life of a product, from the first idea to the end.');
  ask(1, 'Which statement about the six phases is true?', ['Every team goes through them exactly once', 'Only large companies need them', 'Nearly every team does all six kinds of work, but in steps of very different size', 'Testing can be left out if the code is good'], 2, 'The size of the steps is the difference between ways of working.');
  ask(1, 'Which mistake gets most expensive if it\'s found late?', ['A wrong word on a button', 'A wrong idea of who uses the product, because very much is built on it', 'A logo in the wrong place', 'A reminder that comes an hour early'], 1, 'What counts is how much has been built on top.');
  ask(2, 'In which model does every step of the design have its own test level?', ['Spiral', 'V-model', 'Code and fix', 'Waterfall'], 1, 'The left side goes down, the right side checks it.');
  ask(2, 'What is special about the spiral model?', ['Every round begins with the greatest risk', 'It has no end', 'It\'s made for beginners', 'There are no prototypes in it'], 0, 'Barry Boehm described it in 1986.');
  ask(2, '"First sending photos, finished. Then booking, finished." What is that?', ['Iterative', 'Incremental', 'Waterfall', 'Code and fix'], 1, 'Finished parts are added. Iterative means doing the whole again, better.');
  ask(3, 'What is a good must when choosing a tool?', ['"It should be modern"', '"The front desk works on for four hours without internet"', '"Everybody uses it"', '"It should be good"'], 1, 'A must can rule something out.');
  ask(3, 'What does the picture of the "three coins" say?', ['Every tool should cost at most three dollars', 'A team should have three languages', 'You can only stand a few new, unproven things at once, so spend them where the product is special', 'Every decision needs three votes'], 2, 'The rest may be boring.');
  ask(3, 'A tool is free, but needs six hours of care a month. What does it cost?', ['Nothing', 'Six hours of somebody\'s time, every month, for years', 'Only the electricity', 'That can\'t be known'], 1, 'People\'s time is usually the largest part.');
  ask(3, 'Which decision is a one-way door?', ['The tool for formatting code', 'The colour of a button', 'The way in which 40,000 customers sign in', 'The program for drawing sketches'], 2, 'Every single account would have to move.');
  ask(4, 'Which sentence describes a problem, without a solution?', ['We need an app for bookings', 'People with a sick plant can\'t get through at the busiest times, so they come too late', 'The calendar has to go into the cloud', 'Customers should have an account'], 1, 'Who, what gets in the way, and what it leads to.');
  ask(4, 'What does the T in TELOS stand for, and what does it ask?', ['Team: are there enough people?', 'Test: has it been tested?', 'Technical: can it be built with what we know and have?', 'Trust: do customers like us?'], 2, 'Technical, economic, legal, operational, schedule.');
  ask(4, 'You want to know why people cancel late. What do you do first?', ['Send a survey to everybody', 'Talk to a few people who did it, about that day', 'Raise the price', 'Read articles about cancelling'], 1, 'Find the reasons by talking, then count them.');
  ask(5, 'Which of these is a quality requirement?', ['A customer can cancel a visit', '95 of 100 pages appear within 2 seconds when 80 people use it at once', 'The clinic wants fewer lost calls', 'Photos are stored in the EU'], 1, 'It says how well, with situation, share, number and unit.');
  ask(5, 'What does an MVP need besides being small?', ['A large budget', 'All functions of the final product', 'What\'s in it must work properly and help somebody', 'An app for every phone'], 2, 'Minimum and viable.');
  ask(5, 'What is a decision table good for?', ['Choosing colours', 'Showing all combinations of several conditions, so that gaps are seen', 'Planning holidays', 'Writing down who decides'], 1, 'One line per combination.');
  ask(5, 'What\'s a cheap way to make requirements traceable?', ['A fixed number per requirement that is named in ticket, code change and test', 'Printing all pages twice', 'One person who remembers everything', 'Writing longer sentences'], 0, 'Then a search finds everything that belongs to it.');
  ask(6, 'Which diagram shows what a booking can become, and what\'s impossible?', ['Sequence diagram', 'State diagram', 'Domain model', 'Use case'], 1, 'The missing lines are as important as the drawn ones.');
  ask(6, 'In a process with lanes, the line changes lanes nine times. What do you suspect?', ['The process is quick', 'Nine people are too few', 'Nine handovers, and at each of them something can lie around', 'The diagram is wrong'], 2, 'Fewer handovers save more than quicker programs.');
  ask(6, 'A sequence diagram has a message without an answer. What\'s missing?', ['A decision about what happens when it doesn\'t arrive', 'An arrow for decoration', 'A database', 'Nothing'], 0, 'How does the sender know?');
  ask(7, 'What does a statement of work contain?', ['The rules for all future projects', 'What\'s delivered in this project, by when, for how much, and how it\'s accepted', 'The secrets of the client', 'The working hours of the studio'], 1, 'The rules for all projects are in the master agreement.');
  ask(7, 'A client wants to pay by time and materials but is afraid of the bill. What do you suggest?', ['A fixed price without knowing the scope', 'A cap, short rounds, and a look at the hours every week', 'No bill at all', 'Payment in ten years'], 1, 'With the cap, both share the risk.');
  ask(7, 'Which agreement is needed between Fern & Field and the studio that runs the system with customer data?', ['An NDA for ever', 'A change order', 'A data processing agreement', 'None, plants aren\'t personal'], 2, 'Names, phone numbers and photos of living rooms are personal data.');
  ask(7, 'In an SLA, what is "99.5% uptime a month" worth without further words?', ['Everything', 'Little: it must also say what counts as down, what doesn\'t, and what happens if it\'s missed', 'It\'s forbidden', 'Exactly $99.50'], 1, 'And your suppliers must be at least as good.');
  ask(8, 'What does the A in RACI stand for?', ['"Asks everybody"', 'The one person who answers for the result and has the last word', '"Absent"', 'All who help'], 1, 'There\'s exactly one per row.');
  ask(8, 'What belongs in a project charter?', ['All tickets', 'The source code', 'Goal, limits, what isn\'t included, and who may decide what', 'The salaries of the team'], 2, 'One page, and the sponsor says yes to it.');
  ask(8, 'The team has different ideas of what "finished" means. What helps?', ['A short definition of done that the team has written itself', 'A stricter boss', 'A new tool', 'Longer meetings'], 0, 'Reviewed, tested, tried on a phone: the same list for everybody.');
  ask(9, 'Which states of a screen are most often forgotten?', ['The start page', 'Empty, loading, error and too much', 'The dark theme', 'The one with six entries'], 1, 'What isn\'t drawn gets invented at 17:50.');
  ask(9, 'What makes a page usable with the keyboard?', ['Real buttons, links and fields, and a visible frame around where you are', 'A large logo', 'Fewer colours', 'A special keyboard'], 0, 'The elements that the browser already has bring all of it along.');
  ask(9, 'What do you do in a usability test when somebody asks "Does that cost anything?"', ['Answer quickly', 'End the test', 'Ask back: "What would you expect?"', 'Change the page during the test'], 2, 'Out there, nobody will be sitting beside them.');
  ask(10, 'What is an architecture driver?', ['The first requirement that came in', 'A requirement without which you\'d build the system differently', 'Every requirement of the client', 'A tool for diagrams'], 1, 'Working without internet is one. A profile picture isn\'t.');
  ask(10, 'One team builds a new product for 60 customers a week. Which shape fits?', ['One application with clear inner walls', 'Eleven microservices', 'One program per customer', 'No structure at all'], 0, 'If a part has to move out one day, the wall is already there.');
  ask(10, 'Which change breaks old phone apps?', ['A new field in the answer', 'A new address', 'A field in the answer gets another name', 'A faster answer'], 2, 'Add the new one, keep the old one for a while, announce the end.');
  ask(10, 'What\'s the sign of good walls between modules?', ['Each has the same size', 'A change in a rule touches one module', 'All of them know each other well', 'There\'s one called "helpers"'], 1, 'High cohesion, low coupling.');
  ask(11, 'For whom does a phone app of its own pay off?', ['For everybody who has a web page', 'For people who come often, or when it needs the device', 'For people who come once a year', 'For search engines'], 1, 'For the others, a good web page is enough.');
  ask(11, 'A page stays white for six seconds on an old phone. What\'s the most likely reason?', ['It\'s built in the browser, and a lot of program has to travel first', 'The colours', 'The database is too small', 'The phone has no camera'], 0, 'Finished pages from the server show something much earlier.');
  ask(11, 'Paul\'s computer has 4 GB, a label printer, and is sometimes without internet. Which way fits?', ['A plain web page', 'An app for the iPhone', 'A light desktop program with its own small database', 'An email'], 2, 'The three limits decide, not taste.');
  ask(11, 'Three TypeScript developers have to build an app for both phones. What\'s the obvious choice?', ['Two native apps', 'React Native', 'Qt', 'Learning Kotlin first'], 1, 'What the team can do already is one of the strongest reasons.');
  ask(12, 'What belongs into a queue instead of into the request?', ['Checking whether the time is free', 'Sending the confirmation email', 'Saving the booking', 'Checking the sign-in'], 1, 'Nobody has to wait for it, and if it fails, it\'s tried again.');
  ask(12, 'A benchmark shows 400,000 requests a second. Your clinic needs two. What follows from that?', ['Change at once', 'Nothing. Other reasons decide, such as people and shared rules', 'The benchmark is a lie', 'You need more customers'], 1, 'A number without a need is only a number.');
  ask(12, 'Which name is a good one for an event?', ['<code>SendEmail</code>', '<code>DoBooking</code>', '<code>VisitBooked</code>', '<code>Data2</code>'], 2, 'Events are news about something that has happened.');
  ask(13, 'What\'s a good starting point for the main storage of a business application?', ['A spreadsheet', 'A relational database such as PostgreSQL', 'One specialist for each table', 'A cache'], 1, 'Unless one of the ten questions speaks against it.');
  ask(13, 'An app has to work for days without a signal. What do you use on the device?', ['SQLite', 'PostgreSQL', 'DynamoDB', 'Elasticsearch'], 0, 'A file inside the program, without a server.');
  ask(13, 'Free times are kept in a cache for five minutes. What can happen?', ['Nothing', 'The page gets slower', 'A time that has just been taken is still offered', 'The database is deleted'], 2, 'At the moment of booking, always ask the database.');
  ask(14, 'A studio with one person for running things and 4 hours a month looks for hosting. What fits?', ['Kubernetes', 'Containers or a platform that others run', 'A server in the cellar', 'Three clouds at once'], 1, 'The hours of people are the largest item on the bill.');
  ask(14, 'What do you never leave to a service for signing in?', ['Checking the passkey', 'Sending the code', 'Who may do what in your system', 'The form'], 2, 'Those are your own rules.');
  ask(14, 'What do you do when a webhook arrives twice?', ['Recognise the number, and do nothing the second time', 'Process both', 'Switch off webhooks', 'Complain to the supplier'], 0, 'Sending again is normal. It\'s safer than sending too little.');
  ask(14, 'Before you change to the successor of an AI model, you ...', ['trust the announcement', 'run your own collection of examples through it and compare', 'wait until the old one is switched off', 'delete the collection'], 1, '"Better on average" doesn\'t mean "better for ferns".');
  ask(15, 'What\'s the first question when somebody recommends a stack to you?', ['"What does it cost?"', '"For whom, for what and for how long is it good?"', '"How new is it?"', '"Who else uses it?"'], 1, 'Five teams, five answers.');
  ask(15, 'When is low-code a good choice?', ['For the product a company lives from', 'For small internal tools, and for finding out quickly whether somebody wants something', 'For programs that work with special devices', 'Never'], 1, 'Ask for the one special wish before you begin.');
  ask(15, 'A colleague wants to rewrite an ugly module from the start. What comes first?', ['Choosing a new framework', 'Deleting the old one', 'Tests that hold on to what it can do today', 'A longer deadline'], 2, 'Then you can change it piece by piece without losing the odd cases.');
  ask(16, 'What is built first in a new project?', ['The complete database', 'A thin path through all layers that runs on the real host', 'All designs', 'The sign-in with everything around it'], 1, 'Then you know early whether the parts fit.');
  ask(16, 'A key for a payment service was pushed by mistake. What now?', ['Delete the line, done', 'Make the repository private', 'Wait and see whether somebody uses it', 'Make it invalid at once and get a new one'], 3, 'Git remembers old states. A key that was seen is used up.');
  ask(16, 'A large piece of work takes three weeks. How does it reach the main branch?', ['In one change at the end', 'In small pieces that are invisible at first or behind a switch', 'By email', 'Only after the release'], 1, 'Each piece works and can be read by somebody.');
  ask(17, 'What is the point of an idempotency key?', ['It protects against spying', 'The same request sent twice takes effect only once', 'It speeds things up', 'It replaces the password'], 1, 'Without it, a lost answer can mean paying twice.');
  ask(17, 'Which change is refactoring?', ['A new rule for discounts', 'A repaired bug', 'A long function is divided into four, and the result stays the same', 'A new page'], 2, 'Other structure, same behaviour.');
  ask(17, 'A newly written test passes at once, although the function doesn\'t exist yet. What does that mean?', ['You were lucky', 'The function isn\'t needed', 'The test isn\'t testing what you think', 'All is well'], 2, 'A new test must be able to fail.');
  ask(17, 'The rule for free cancelling differs between app and web page. What\'s the real cause?', ['The app is older', 'The rule exists twice', 'The customers', 'The internet connection'], 1, 'Rules are built once and used by all doors.');

  // Before the app starts, the options of every question are rotated, always in the same way,
  // so that the right one lands in a spread-out position.
  function place(q) {
    if (q.placed) return;
    var n = q.options.length, h = 7, out = new Array(n);
    for (var i = 0; i < q.q.length; i++) h = (h * 31 + q.q.charCodeAt(i)) >>> 0;
    var want = (h >>> 5) % n;
    q.options.forEach(function (o, k) { out[(k + want - q.answer + n) % n] = o; });
    q.options = out; q.answer = want; q.placed = true;
  }
  all.forEach(place);
  (window.LESSONS || []).forEach(function (l) { (l.quiz || []).forEach(place); });

  window.FINAL_QUIZ = { title: 'Final Exam', summary: all.length + ' questions about the whole course. Pass with 70% or more.', questions: all };
})();
