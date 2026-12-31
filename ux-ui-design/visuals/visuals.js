/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('nine-minutes', 'Monday morning, 07:20', 'bad-booking', 'Nine minutes, step by step', 'Go through the booking and look at each screen before you read the text.');
  v('nine-minutes', 'It\'s not the passenger\'s fault', 'first-better', 'The same ticket', 'On the left what Leila saw. How would you do it?');
  v('ux-ui-neighbours', 'Two short words', 'three-tickets', 'Good at one, bad at the other', 'Three ways to tell somebody that the wind is too strong.');
  v('ux-ui-neighbours', 'Who does what?', 'neighbours', 'A map of the work', 'Choose a number. Is the work closer to people or to the screen, closer to finding out or to making?');
  v('useful-usable', 'Three different questions', 'useful-sort', 'Three questions, seven complaints', 'What\'s missing: use, ease or joy?');
  v('useful-usable', 'Usable has a definition', 'usable-dials', 'Is it usable? For whom?', 'Change the person and the situation. The machine stays the same.');
  v('how-design-goes', 'Two times wide, two times narrow', 'double-diamond', 'The double diamond', 'Move the slider from Monday of week 1 to the first release.');
  v('how-design-goes', 'It isn\'t a straight road', 'cost-of-change', 'What does a wrong idea cost?', 'When does the team notice that the idea doesn\'t work?');
  v('meet-lantern', 'Three ferries and one harbour', 'harbour-tour', 'A walk around the harbour', 'Turn the scene with your finger or the mouse, and go from stop to stop.');
  v('design-brief', 'One page before the first sketch', 'brief-two', 'Two briefs', 'The first one is from Grace\'s e-mail. The second one was written after an hour of talking.');
  v('design-brief', 'A goal is not a thing', 'so-that', 'Goal or thing?', 'Which sentence belongs in the brief?');
})();
