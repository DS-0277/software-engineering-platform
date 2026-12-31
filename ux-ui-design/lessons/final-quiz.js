/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation)
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter }); }
  ask(1, 'A website looks beautiful, and it doesn\'t say that all ferries are cancelled. How would you describe it?', ['Good UX, weak UI', 'Good UI, weak UX', 'Good UI and good UX, since the weather isn\'t a design topic', 'Weak in both'], 1, 'The surface is fine. The experience ends at an empty pier.');
  ask(1, 'Which is the best goal for a design brief?', ['Launch an app in summer', 'Use a modern design', 'Passengers buy a ticket without help', 'Add push notifications'], 2, 'It describes a change for people and leaves the way open.');
  ask(1, 'What does the double diamond describe?', ['The four people every design team needs', 'Opening up and narrowing down, twice', 'The shape of a good button', 'How to rate problems'], 1, 'First for the problem, then for the solution.');
  ask(2, 'A menu with 40 entries, sorted from A to Z. Is that too long for people\'s memory?', ['Yes, seven is the limit', 'Yes, four is the limit', 'No, because nobody has to remember what\'s visible', 'No, because people have a good memory for menus'], 2, 'The limit applies to things that are gone and still needed.');
  ask(2, 'The space between groups should be ...', ['equal to the space inside a group', 'clearly larger than the space inside a group', 'replaced by lines wherever possible', 'as large as the screen allows'], 1, 'At least twice as large is a good start.');
  ask(2, 'Leila hits the wrong button on a swaying ferry. Which repair fits?', ['Larger targets and undo', 'A clearer explanation of the prices', 'A longer help text beside each of the buttons', '"Are you sure?" at every step'], 0, 'It was a slip: the plan was right, the hand wasn\'t.');
  ask(3, '"Order", "booking" and "reservation" mean the same thing in one app. Which principle is broken?', ['Consistency', 'Error prevention', 'Visibility of status', 'Flexibility'], 0, 'One thing, one name. Otherwise people look for differences.');
  ask(3, 'An expert review finds problems. What does it not show?', ['Spelling mistakes', 'Missing ways back from one of the pages', 'How real passengers behave', 'Inconsistent buttons'], 2, 'Experts aren\'t in a hurry and know the product. That\'s why a test follows.');
  ask(3, 'Which remark helps a designer most?', ['"Looks great!"', '"Make it blue."', '"I find it a bit too modern for our passengers, somehow."', '"I looked for the price and only found it at the end."'], 3, 'It names an effect, without a verdict or an order.');
  ask(4, 'You\'d like to know on which page people give up. Where do you look first?', ['In the interviews', 'In a survey of all newsletter readers', 'In the numbers of the website', 'In the app reviews'], 2, 'What thousands did is recorded there. The reasons come afterwards, from people.');
  ask(4, 'What does consent in research include?', ['A signature that can\'t be withdrawn', 'Being able to stop at any time', 'The permission of the managing director', 'The promise to answer every question'], 1, 'Knowing what it\'s about, deciding freely, and leaving whenever one likes.');
  ask(4, 'How many people do you need for a usability test per group, to find most of the big problems?', ['One', 'About five', 'About fifty', 'At least a hundred, otherwise the result isn\'t valid'], 1, 'And after repairing, test again with new people.');
  ask(5, 'Which question is good for an interview?', ['"Would you use an app with a map if we built one?"', '"The app is confusing, isn\'t it?"', '"How did you find your way last time?"', '"Do you like maps?"'], 2, 'Open, about the past, neutral.');
  ask(5, 'At window 1, there\'s cardboard with the next three sailings on it. What is that to a designer?', ['An untidy window', 'A sign of a missing function', 'A nice souvenir', 'A reason to train the staff better'], 1, 'People build what they lack. That\'s a finding and a first solution.');
  ask(5, '34 of 100 leave on the page "Date". What do you do next?', ['Make the calendar blue', 'Take the page out', 'Ask 4,000 people what they think of the calendar', 'Watch five people on that page'], 3, 'The number shows the place, watching shows the reason.');
  ask(6, 'In an affinity map, what makes a good name for a group?', ['A single word', 'The name of the person who said it', 'A statement like "Families can\'t work out the price"', 'A question for the managing director to answer'], 2, 'You can agree with it, disagree with it and work with it.');
  ask(6, 'Which persona line helps a design decision?', ['Loves cappuccino', 'Has only one hand free', 'Is 34 years old', '"Live, laugh, sail!"'], 1, 'Turn it into the opposite: does it change anything? With this one, yes.');
  ask(6, 'What does a service blueprint add to a journey map?', ['More colours', 'The feelings of the passengers during the trip', 'The advertising plan', 'What happens behind the counter'], 3, 'That\'s where you find out why the sign came two hours late.');
  ask(6, 'Which user story is written best?', ['As a user, I want an icon, so that it looks good.', 'As a commuter, I want push messages, so that I get messages on my phone.', 'As a commuter, I want to know early about a cancellation, so that I can wait at home.', 'As the company, I want more sales.'], 2, 'A real group, a need without a finished solution, and a reason.');
  ask(7, 'Why is it a good thing that ideas are collected in silence first?', ['It\'s cheaper than talking', 'It\'s more pleasant for the person who leads the workshop', 'Otherwise the first voice sets the direction', 'Because drawings are better than words'], 2, 'Seven people alone have more different ideas than seven people nodding.');
  ask(7, 'What do you test first of all?', ['The guess that would sink the idea', 'The colours and the logo', 'What can be measured most precisely', 'The part that\'s already finished'], 0, 'If that leg breaks, you save yourself the rest.');
  ask(7, 'What does a storyboard show?', ['The structure of the database', 'The order of the menu items in the navigation', 'Each screen in detail', 'An idea in the everyday life of a person'], 3, 'Situation, trigger, use, effect.');
  ask(8, 'In the menu, it says "Operations, Commercial, Corporate". What\'s the problem?', ['It shows the departments, not the questions of the passengers', 'There are too few items', 'The words should be in alphabetical order', 'It has no icons, so nobody can recognise the menu items'], 0, 'The order in people\'s heads is found by card sorting.');
  ask(8, 'What do you test in a tree test?', ['The colours of the menu', 'How quickly somebody can sort cards into groups', 'Whether people find things by structure and names alone', 'The speed of the search'], 2, 'Without any design that could distract.');
  ask(8, 'Fifteen people sort cards. Which statement is right?', ['The majority\'s order is taken over exactly', 'The result is advice, the site map is still drawn by you', 'Fifteen are too few to learn anything from', 'Cards that wander are removed'], 1, 'Firm pairs, names and wanderers are all clues.');
  ask(9, 'What does a complete user flow need besides the happy path?', ['The colours of every screen', 'Ways on for when something goes wrong', 'A list of all the functions of the product', 'The feelings of the person at every step'], 1, 'Full, wrong, broken, back, meanwhile.');
  ask(9, 'One screen with 14 fields or four with one topic each: what decides?', ['The number of clicks', 'The three clicks rule', 'How much people have to think', 'Whichever is quicker to program'], 2, 'For practised people like Bea, the answer can be the other way round.');
  ask(9, 'A button needs 4 seconds. What must happen at once?', ['The button shows that it\'s working', 'The person is asked to press again', 'The screen goes blank until the answer\'s there', 'Nothing, 4 seconds are within the normal range'], 0, 'The first sign comes within a tenth of a second.');
  ask(10, 'What\'s the difference between a wireframe and a mockup?', ['The wireframe can be clicked, the mockup can\'t', 'A mockup is always drawn by hand', 'The wireframe shows the plan, the mockup the finished look', 'There\'s none, they\'re two words for the same thing'], 2, 'And a prototype can be used, whatever it\'s made of.');
  ask(10, 'Which test data belong on a screen?', ['The longest name, zero, one and many', 'A short, pretty name so that the draft looks good', 'Lorem ipsum', 'Real passengers with their addresses'], 0, 'At the edges, it breaks.');
  ask(10, 'What does it mean to use the lowest suitable fidelity?', ['To save on colours', 'To show only sketches on principle', 'To hide mistakes from the client until later', 'To take the simplest draft that answers the question'], 3, 'The more finished it looks, the more people talk about the look.');
  ask(11, 'Which message is best?', ['"Invalid input. Please check your data."', '"The card number needs 16 digits, yours has 15. Please check it once more."', '"Oops! Something went wrong. Try again later."', '"Error 4417: The value entered in field 3 doesn\'t meet the requirements."'], 1, 'What\'s the matter, and what to do now.');
  ask(11, 'Which button fits "Give back your ten-trip card?"', ['"OK" and "Cancel"', '"Yes, I\'m sure" and "No"', '"Give back the card" and "Keep the card"', '"Continue" and "Back"'], 2, 'Understandable without having read the question.');
  ask(11, 'A ferry is cancelled. What does the first sentence say?', ['How sorry you are', 'The reason, so that nobody\'s angry', 'That passengers\' safety always has the highest priority', 'Which ferry isn\'t sailing'], 3, 'The result first, then what to do, then why.');
  ask(12, 'What do you say to people at the start of a usability test?', ['"Please try to make as few mistakes as possible."', '"I\'ll help you if you get stuck."', '"We\'re testing the design, not you. Please think aloud."', '"It isn\'t finished yet, so please don\'t be too strict with us."'], 2, 'It takes away the pressure and lets you hear the thoughts.');
  ask(12, 'Four of five people solve a task. Which statement is allowed?', ['"Four of five managed it. We saw where the fifth got stuck."', '"80% of all passengers manage it."', '"The design has passed."', '"With ten people, it would have been eight."'], 0, 'Five people show problems, not percentages.');
  ask(12, 'What makes a prototype good?', ['It looks like the finished product', 'It has as many screens as the later product', 'It\'s been programmed properly, so that nothing has to be thrown away', 'It answers its question with the least effort'], 3, 'Real only where the actors touch it.');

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
