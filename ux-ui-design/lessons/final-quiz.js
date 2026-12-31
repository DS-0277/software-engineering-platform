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
