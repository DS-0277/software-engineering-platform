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
  // Chapter 2
  v('looking-not-reading', 'Three seconds at the harbour', 'five-seconds', 'Look for five seconds', 'Click the button, look, and then answer without looking again.');
  v('looking-not-reading', 'Where the eye lands', 'scan-help', 'Help the eye', 'The same information about a day trip, three times.');
  v('belongs-together', 'The brain sorts first', 'gestalt', 'From chaos to groups', 'Three sailings with three facts each. Move the sliders until you can see that without reading.');
  v('belongs-together', 'Space costs nothing', 'floating-labels', 'The label that floats', 'Which name belongs to which field?');
  v('seven-things', 'A number you\'ve heard before', 'memory-game', 'How much stays?', 'Look at the codes for three seconds, then find them again.');
  v('seven-things', 'Recognise, don\'t remember', 'carry-over', 'What do people have to carry in their head?', 'A booking in three steps. Look for the things that are gone on the last page.');
  v('too-many-choices', 'Three buttons or twelve?', 'choice-time', 'Your own times', 'Find the island in each list as fast as you can. Six rounds.');
  v('too-many-choices', 'Hick\'s law, honestly', 'choose-ticket', 'Which ticket?', 'The same four tickets.');
  v('reaching-target', 'A thumb on a swaying ferry', 'fitts', 'Catch the button', 'Twelve buttons, one after the other. Click each as fast as you can.');
  v('reaching-target', 'How big is big enough?', 'target-area', 'The drawing and the area', 'Tap targets, made visible.');
  v('mental-models', 'What\'s a return ticket?', 'two-models', 'Two pictures of one ticket', 'What the passenger thinks, and what the computer knows.');
  v('mental-models', 'Look around', 'expectations', 'What do people expect?', 'Three places where the picture in the head meets the app.');
  v('slips-mistakes', 'Two wrong tickets', 'slip-sort', 'Hand or head?', 'Was the plan right and the action wrong, or the plan itself?');
  v('slips-mistakes', 'Repairs for mistakes', 'repair-mix', 'Which repair helps whom?', '100 wrong tickets a week: 60 from slips, 40 from mistakes. Switch the repairs on.');
  v('feelings-trust', 'The same wait, two feelings', 'two-waits', 'The same 12 seconds', 'Pay twice and watch yourself. Which one felt longer?');
  v('feelings-trust', 'Trust is made of small things', 'trust-page', 'What makes this page trustworthy?', 'Click the parts.');
  // Chapter 3
  v('show-status', 'Did it work?', 'after-tap', 'After the tap', 'Three buttons after being pressed. The payment takes six seconds each time.');
  v('show-status', 'Can I press this?', 'hide-or-tell', 'Which of these can you press?', 'Tap everything that you think is a button or a link. Then have it shown.');
  v('passengers-language', '"Pax type"', 'translate', 'Translate it', 'Which version would Bea say at the window?');
  v('passengers-language', 'The same thing always has the same name', 'one-word', 'One thing, four names', 'Follow a ticket through the app.');
  v('let-people-back', 'The wrong sailing', 'wrong-sailing', 'The way back', 'You have bought the 10:15 by mistake and need the 09:40. Click through the new app until you have it.');
  v('let-people-back', 'Better than a good exit: no error', 'prevention', 'One error, five ways to prevent it', 'Somebody books for Saturday, and Friday would have been right.');
  v('ten-principles', 'Why old rules still hold', 'ten-poster', 'The ten, as cards', 'Read the question, think of an example from your own life, then turn the card over.');
  v('ten-principles', 'Number 7 is often forgotten', 'same-again', 'One line for regulars', 'The first screen of the app.');
  v('expert-review', 'How bad is it?', 'severity', 'How bad is it?', 'Change the three answers and look at the rating.');
  v('expert-review', 'A problem, described so that it can be repaired', 'review-sheet', 'From a remark to a report', 'Open each remark and see what became of it.');
  v('beyond-like', 'Saying what works', 'rewrite-feedback', 'Turn it into something useful', 'Four remarks from the review meeting. What do you answer?');
})();
