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
  // Chapter 4
  v('need-to-know', 'Everybody knows something', 'fact-guess', 'Fact, guess or question?', 'Sort the notes from Monday.');
  v('need-to-know', 'Which guess is dangerous?', 'guess-map', 'The map of guesses', 'Upper right: check these first.');
  v('right-method', 'Two axes are enough', 'method-map', 'Where does each method stand?', 'Choose a method.');
  v('right-method', 'From the question to the method', 'method-choice', 'What do you use?', 'Four questions from the team.');
  v('finding-people', 'How many?', 'five-people', 'How many problems do five people find?', 'Suppose that each person runs into about a third of the problems. Move the slider.');
  v('doing-it-fairly', 'People are not material', 'consent-form', 'A form that one can really understand', 'Click the parts.');
  v('small-plan', 'A week is enough to begin', 'one-week', 'A week at Lantern Ferries', 'Day by day.');
  v('small-plan', 'Where the time goes', 'plan-calc', 'Does it fit into the week?', 'Two people have 35 hours each. Plan so that it fits.');
  // Chapter 5
  v('good-questions', 'Three rules', 'rewrite-question', 'Which question opens the door?', 'Six moments in a talk with a passenger. Choose what you ask.');
  v('first-interview', 'The hardest part: saying nothing', 'nurse-room', 'Research room: the nurse', 'Leila is a prepared character. Choose what you do, and see where the talk goes.');
  v('watching-people', 'The things nobody tells you', 'window-one', 'Two hours at window 1', 'Click the lines in which something is hidden that would help a design.');
  v('diaries', 'A trip starts on Tuesday', 'marek-week', 'A week with the ferry in it', 'Three passengers kept a diary. Look at when they were busy with the trip.');
  v('good-surveys', 'Six typical faults', 'scale-fair', 'The scale makes the result', 'The same 100 passengers, with the same opinion. Only the answers to choose from change.');
  v('what-numbers-show', 'Tracks in the sand', 'read-funnel', 'Read the booking funnel', '1,000 people start a booking. Where\'s the problem?');
  v('what-numbers-show', 'Four good sources', 'search-words', 'What people type into the search field', 'Top ten of last month. Every word is a small complaint.');
  v('other-products', 'How a comparison works', 'compare-board', 'One task, four products', '"Move my trip to tomorrow." The products are invented, their solutions aren\'t.');
  v('useful-notes', 'Three kinds of notes, three signs', 'note-kinds', 'Sort while you listen', 'A talk with Henrik, line by line. What kind of note is it?');
  // Chapter 6
  v('notes-to-themes', 'How it goes', 'topic-or-sentence', 'A name or a statement?', 'The same group of notes with two headings.');
  v('useful-findings', '"Users have problems with the date"', 'finding-parts', 'What\'s missing?', 'Three findings with a hole.');
  v('useful-findings', 'Be honest about how sure you are', 'finding-builder', 'Build a finding', 'Switch the parts on and look at what Theo can do with it.');
  v('helpful-personas', 'What belongs in it, and what doesn\'t', 'persona-card', 'A persona you can work with', 'Click the parts.');
  v('job-to-be-done', 'The sentence', 'job-rivals', 'Who\'s the real rival?', 'Three jobs and what people hire for them today.');
  v('journey-map', 'The whole way, not just the screen', 'marek-journey', 'Marek\'s day trip', 'Choose a step. The dot shows the mood, from awful to lovely.');
  v('behind-counter', 'Why the sign came too late', 'blueprint', 'The blueprint of a cancellation', 'Choose a time and see what\'s going on in every layer.');
  v('one-clear-problem', 'Twelve problems, one summer', 'problem-map', 'Twelve problems on one map', 'Upper right is where you begin.');
  v('one-clear-problem', 'How might we ...?', 'hmw', 'Which question opens the best door?', 'Not too wide, not too narrow.');
  v('user-stories', 'From the finding to the story', 'story-builder', 'Build a story', 'Choose one card for each part, and listen to what Theo says.');
  // Chapter 7
  v('many-ideas', 'Crazy Eights', 'crazy-eights', 'Eight boxes', 'Leila needs to know early. Write or describe one idea per box, as fast as you can. A new box opens every 40 seconds, or sooner.');
  v('workshop', 'Four rules', 'workshop-plan', 'Plan ninety minutes', 'Divide up the time. The result should be three ideas to test.');
  v('storyboards', 'What belongs in the pictures', 'leila-comic', 'A comic with a hole', 'Go through it and find the picture in which the idea breaks down.');
  v('choosing', 'Sixteen ideas, room for three', 'effort-value', 'Put the ideas on the map', 'Choose an idea, then click where it belongs: how much value for people, how much effort? Then compare with the team.');
  v('riskiest-guess', 'Every idea stands on legs', 'assumption-map', 'The five legs', 'Upper right: if it\'s wrong, the idea is dead, and we don\'t know whether it\'s right.');
  v('riskiest-guess', 'Say beforehand when you\'ll stop', 'cheap-test', 'Which test is cheap enough?', 'A guess and three ways to check it.');
  v('design-sprint', 'Five days, one answer', 'sprint-week', 'The week, day by day', 'For the question: how do we tell people that a ferry isn\'t sailing?');
  // Chapter 8
  v('content-inventory', 'The table', 'keep-or-drop', 'Page by page', 'Six pages from the website. What happens to them?');
  v('card-sorting', 'Two kinds', 'sort-agreement', 'Fifteen people have sorted', 'Click a card. The bars show how many of the 15 put it together with which others.');
  v('labels', 'Five kinds of bad labels', 'label-test', 'What\'s behind it?', 'You see only the word. Guess what\'s behind it, and see what the 20 people in the test thought.');
  v('site-map', 'Broad or deep', 'broad-deep', 'Build the tree', '48 pages. How many items per level?');
  v('site-map', 'How to draw it', 'three-maps', 'Three floor plans for the same site', 'The same pages, three ideas.');
  v('tree-testing', 'The naked menu', 'tree-try', 'Try it yourself', 'Where would you look? Three tasks in the bare tree. Afterwards you\'ll see how 50 people went.');
  v('navigation', 'Three questions on every page', 'four-menus', 'One site, four menus', 'The same five areas on a phone. Which suits Lantern Ferries?');
  v('navigation', 'The other signposts', 'signposts', 'Signposts on one page', 'Click each part: which of the three questions does it answer?');
  v('search-filters', 'What good search does', 'search-lab', 'Two searches, the same words', 'Type "bycicle", "bike", "dog price", "cancelled" or something of your own.');
  v('search-filters', 'Filters: narrowing down instead of searching', 'filters-clear', 'Nothing left. And now?', 'Both have the same three filters switched on.');
  // Chapter 9
  v('user-flow', 'From rooms to ways', 'buy-flow', 'Buying a ticket', 'First the straight way, then with the first question.');
  v('unhappy-paths', 'Six questions for every box', 'branches', 'The way grows', 'The same purchase with three unhappy paths.');
  v('fewer-clearer', '"It has to work in three clicks!"', 'one-or-five', 'One screen or five?', 'The same fourteen details. Which one would you rather fill in while queuing?');
  v('fewer-clearer', 'What makes a step expensive?', 'step-cost', 'Where does the time go?', 'Change the booking and watch the time and the people who give up.');
  v('smart-defaults', 'The most powerful decision nobody notices', 'six-questions', 'Six questions less', 'Leila\'s booking asks for nine things. Take away six by letting the app work them out. Not all of them are suitable!');
  v('action-response', '100, 1,000, 10,000', 'timing', 'How long is a second?', 'Set the answer time and press the button. Then switch on the help.');
  v('first-visit', 'What helps instead', 'three-welcomes', 'Three welcomes', 'Marek is standing at the harbour and has just installed the app. The ferry leaves in 12 minutes.');
  v('pause-resume', 'Four kinds of break', 'carry-on', 'Marek\'s evening', 'One booking, three breaks.');
  // Chapter 10
  v('sketching', 'The alphabet of sketches', 'sketch-pad', 'A sketch pad', 'Choose a symbol and place it by clicking. Or take the pencil. Draw the screen "Next sailings": heading, three rows, one button.');
  v('flow-to-wireframe', 'From box to screen', 'from-box', 'A box becomes a screen', '"Choose the sailing", from the flow to the wireframe.');
  v('content-order', 'How to decide the order', 'rank-content', 'Rank the start page', 'It\'s 6:50 in the morning. Put the parts in order with the arrows. On the right, you see how many of 100 visitors find what they came for without scrolling.');
  v('real-content', 'Lorem ipsum lies', 'stress', 'The same ticket, real data', 'Switch through the cases.');
  v('fidelity', 'Fidelity', 'one-screen', 'From the sketch to the mockup', 'One screen, four stages. Watch what\'s added, and what people say about it.');
  v('early-feedback', 'Four sentences to begin with', 'critique', 'The critique', 'You\'re showing the wireframe of the price page. Three people sit there.');
  // Chapter 11
  v('words-design', 'Take away the pictures', 'same-screen', 'The same screen, different words', 'Not a single box was moved.');
  v('plain-words', 'Five tools', 'reading-level', 'The text meter', 'Write or change the text. The meter counts words per sentence and marks what makes reading hard.');
  v('button-words', 'The rule', 'confirm-words', 'Which buttons?', 'The question stays the same. You read only the buttons, as people do.');
  v('error-messages', 'Three parts, in this order', 'error-clinic', 'The error clinic', 'Three patients. Which treatment helps?');
  v('voice-tone', 'Defining a voice', 'tone-dial', 'The tone dial', 'Choose a moment and turn the dial from serious to playful. How does it sound?');
  v('help-texts', 'The toolbox', 'which-help', 'Place the hint', 'Six questions. Which tool is enough?');
  v('word-list', 'Five names for one ticket', 'five-names', 'Find the five names', 'A page from the website. Click every word that means the ticket.');
  // Chapter 12
  v('prototype-question', 'Kinds of prototype', 'right-prototype', 'Choose the right one', 'Five questions from the team. Which prototype is just enough?');
  v('linking-screens', 'From pictures to a way', 'clickable-booking', 'Click through it', 'A finished prototype with four screens. Buy a ticket to Alder, then try the other ways.');
  v('test-tasks', 'Five rules', 'rewrite-tasks', 'Which task is better?', 'Four times two or three versions.');
  v('test-session', 'Thinking aloud', 'henrik-session', 'In the research room', 'Henrik tests the ticket machine. You\'re leading the session. (A scripted conversation for practising.)');
  v('remote-tests', 'Three ways to watch', 'test-kind', 'Which one fits?', 'Five situations. Guess first, then read.');
  v('five-people', 'Why five are often enough', 'five-chart', 'How many do you find?', 'How often does a problem hit people, and how many do you test? The curve shows the chance of seeing it at least once.');
  v('what-to-fix', 'Levels of severity', 'findings-map', 'Eight findings on the map', 'Click each one. What would you do first?');
  v('test-again', 'The first draft is always wrong', 'three-rounds', 'Three rounds', 'The screen "Who\'s travelling?" from the first draft to the third.');
  // Chapter 13
  v('visual-hierarchy', 'Three levels are enough', 'squint', 'The squint test', 'Narrow your eyes, or let the screen blur. What\'s left is your real hierarchy.');
  v('alignment', 'The rules', 'edges', 'Four edges, one edge', 'The same content. Follow the beginnings of the lines with your finger.');
  v('alignment', 'The eye isn\'t a ruler', 'play-centre', 'In the middle?', 'Shift the triangle until it looks right to you. Then have it measured.');
  v('white-space', 'Inside, between, around', 'spacing-sliders', 'Three spaces', 'Set the space inside a group, between groups, and to the edge. Watch the groups arise.');
  v('spacing-scale', 'Why steps of 4?', 'scale-compare', 'Random and scale', 'The same list. Which one looks calmer?');
  v('grids', 'Lines under the furniture', 'grid-overlay', 'The grid beneath', 'The start page on a desktop. Switch the grid on and off and change the division.');
  v('adaptive-layout', 'Three answers to "it\'s getting tight"', 'drag-edge', 'Pull at the edge', 'The same list, once with fixed widths, once with rules. Make the screen narrower and wider.');
  v('rescue-screen', 'The worst screen of Lantern Ferries', 'rescue', 'Six steps', 'From the old list to the new one. Nothing new has been invented.');
  // Chapter 14
  v('letter-parts', 'The parts you should know', 'letter-apart', 'Take a letter apart', 'Choose a part and see it on three kinds of typeface.');
  v('readable-text', 'Three controls', 'reading-lab', 'The reading lab', 'Set the three controls so that you\'d like to go on reading.');
  v('type-scale', 'Where do the figures come from?', 'scale-builder', 'Build a scale', 'Start size and ratio. Watch when the steps get too similar and when they explode.');
  v('choosing-type', 'It isn\'t a matter of taste (alone)', 'ferry-sign', 'Try it on the ferry sign', 'Three kinds of typeface, four tests. Which one passes them all?');
  v('pairing-type', 'What makes a good pair', 'pairing-game', 'The pairing game', 'Four pairs for the poster "Summer on Tern". Good, bad or boring? Decide, then read.');
  v('type-details', 'Things that must stay together', 'ten-flaws', 'Find the ten flaws', 'A page from the old website. Click everything that isn\'t quite right.');
  v('type-on-screens', 'The most important size isn\'t yours', 'rem-px', 'Two cards, one setting', 'The first card uses px, the second rem. Change the font-size of html from 100% to 200%, as Henrik does. (Real HTML and CSS, in your browser.)');
  // Chapter 15
  v('describing-colour', 'Four ways to write the same teal', 'colour-space', 'The space of colours', 'Every colour that an ordinary screen can show, in OKLCH. Turn it by dragging. Up is light, outward is strong, around is the hue.');
  v('contrast', 'A number instead of an argument', 'contrast-lab', 'The contrast lab', 'Set the lightness of text and background. The ratio is calculated exactly as in the guideline.');
  v('contrast', 'Text on photos', 'photo-text', 'Three times text on a picture', 'Where can you read the last ferry?');
  v('palette', 'The parts of a palette', 'palette-builder', 'The palette builder', 'Choose hue and strength. You get nine steps with equal distances in lightness, with the contrast to the paper beneath.');
  v('colour-meaning', 'Never colour alone', 'status-dots', 'Three ferries, one of them isn\'t sailing', 'Which one? Look through different eyes.');
  v('colour-vision', 'What there is', 'see-as-they', 'See it as they do', 'Switch through the views. What gets lost where? (A simulation. It gives an impression, but nobody sees exactly like this.)');
  v('dark-mode', 'What doesn\'t work: turning it round', 'two-modes', 'Light and dark side by side', 'The same screen, the same names, two sets of values. Switch the mode.');
  v('colour-mood', '"Blue makes you trust"', 'three-moods', 'Three moods, one screen', 'Only the colours have been changed. What kind of company is it?');
  // Chapter 16
  v('icons', 'The truly known ones', 'guess-icon', 'Guess the icon', 'Six symbols without labels. What do they mean on our ferry app?');
  v('drawing-icon', 'The grid', 'icon-grid', 'The icon grid', 'A ferry on the 24 grid. Change line, corners and detail, and look at the small sizes below it.');
  v('photos', 'What\'s this picture for?', 'choose-picture', 'Choose the picture', 'Four places, several pictures each. Which one does a job?');
  v('depth', 'Paper on a table', 'layer-stack', 'The layers of a screen', 'A screen taken apart. Turn it and see what lies on top of what.');
  v('styles', 'The button with leather stitching', 'one-button', 'One button, thirty years', 'The same button in the clothes of its time. The years are approximate.');
  v('direction', 'This is how it works', 'mood-board', 'Build a mood board', 'Four words: calm, reliable, local, a bit salty. Choose six cards, and see which direction arises.');
  v('mockup', 'The same screen, one last time', 'dress-up', 'From wireframe to mockup', 'One layer after the other. The order never changes.');
  // Chapter 17
  v('why-motion', 'It was there just now', 'with-without', 'With and without', 'The same change twice: a sailing gets cancelled and moves down. Watch both.');
  v('easing', 'Nothing in the world starts at once', 'curve-editor', 'The curve editor', 'Choose a curve and a duration, then play. The steeper the line, the faster the movement.');
  v('moving-screens', 'A map in the head', 'ticket-page', 'A ticket becomes a page', 'The row in the list and the page are the same thing. The motion shows that.');
  v('small-moments', 'The tick', 'tiny-lab', 'The tiny interaction lab', 'Four moments. Press each one, first in the plain and then in the good version.');
  v('motion-hurts', 'What\'s especially bad', 'switch-off', 'Switch it off', 'A start page that wants too much. Take away what isn\'t needed, and see what\'s left. The motion only starts when you want it.');
  v('describing-motion', 'The six pieces of information', 'motion-card', 'From words to a motion', 'Change the card and see what a developer would build from it.');
  // Chapter 18
  v('buttons', 'Three ranks, and one with a warning', 'rank-buttons', 'Rank the buttons', 'Leila is standing at the gate. Give each of the five a rank, and look at the page.');
  v('button-states', 'Paid twice', 'state-table', 'The state table', 'The same button in six states. Choose one, then really use the button below: with the mouse, a finger, or the Tab key.');
  v('choices', 'Three round things', 'which-control', 'Which control?', 'Try real ones. How does each of them feel for the question?');
  v('menus-tabs', 'Behind three little lines', 'menu-kinds', 'Four ways to show the way', 'The same app, four menus. Where do you find "Tickets"?');
  v('dialogs', '"Are you sure?"', 'dialog-needed', 'Is a dialog needed?', 'Six situations. Choose the mildest means that\'s enough.');
  v('notifications', 'Two questions decide', 'notification-planner', 'The notification planner', 'Eight messages on the map. Where would you send them?');
  v('cards', 'Boxes in boxes', 'card-noise', 'Before and after', 'The same sailing page. Count the boxes.');
  // Chapter 19
  v('ask-less', 'The question behind the question', 'cut-form', 'Cut the form', 'Nine fields, nine reasons. Throw out what isn\'t needed. The ticket must still work.');
  v('labels-order', '"What belongs in here?"', 'label-places', 'Four places for the label', 'The same form four times. Follow the way of your eye.');
  v('right-field', '03/04/2027', 'five-dates', 'Five ways to enter a date', 'Enter Saturday, 12 June 2027 in each. Count your taps, and feel the difference.');
  v('help-typing', 'Type "555 0142" with letters', 'keyboards', 'The phone keyboard lab', 'Which keyboard comes up for which field? Choose a field and look at what the developer has to write. (Drawn keyboards. On your phone, they look a little different.)');
  v('form-errors', 'Scolded after one letter', 'error-timing', 'The timing lab', 'Type an email address, once wrongly (without the @) and once correctly. Compare when each form speaks up.');
  v('paying', '$12, no, $14.90', 'checkout-repair', 'The checkout, repaired', 'Five changes to the old payment page.');
  v('signing-in', '"Please create an account"', 'four-ways', 'Four ways in', 'Four people. Which way do you offer first?');
  // Chapter 20
  v('every-state', 'The beautiful ticket page', 'state-switcher', 'The state switcher', '"My tickets" in six states. Which of them would you have forgotten?');
  v('empty-screens', 'A white wall', 'three-empty', 'Three empty screens', 'Same emptiness, three meanings.');
  v('waiting', 'Two seconds', 'feels-faster', 'Which feels faster?', 'The same sailings, always exactly 3 seconds. Start each one and pay attention to your feeling.');
  v('no-signal', 'In the middle of the sea', 'cut-connection', 'Cut the connection', 'Buy a ticket, pull the plug, and see what still works. Compare the old app with the new one.');
  v('our-fault', 'Tuesday, 7:05', 'storm-day', 'The storm-day simulator', 'It\'s 7:05. You decide what passengers see. Every choice has its consequences. (A made-up day, with sensible estimates.)');
  v('extremes', 'Wolfeschlegelsteinhausen', 'stress-design', 'Stress the design', 'One card, three layouts of the code behind it. Turn everything up and see which one holds. (Real HTML in your browser.)');
  // Chapter 21
  v('list-cards-table', 'Three people, one timetable', 'three-timetables', 'One timetable, three ways', 'Choose a form and try to answer the question. How long do you need?');
  v('readable-tables', '1,284.50 and 96', 'table-repair', 'The table repair', 'Six steps. The data never changes.');
  v('working-rows', '214 bookings before lunch', 'staff-screen', 'The staff screen', 'Refund everybody for the cancelled 10:15. How many clicks do you need?');
  v('phone-tables', '9 columns, 6 centimetres', 'table-edge', 'Drag the screen edge', 'The same plan of sailings. Choose a way, then make the screen narrower.');
  v('dashboard', '24 clocks', 'harbour-screen', 'The harbour master\'s screen', 'Sunil decides at 7:05 whether ferries sail. Click the parts.');
  v('dense-calm', '"Now it\'s modern, and I\'m slower"', 'density-slider', 'The density slider', 'How many bookings does Bea see on one screen, and how safely does Bea hit the right one? (Heights are real, the times are rough estimates.)');
  // Chapter 22
  v('thumbs', 'A child on one arm', 'thumb-map', 'The hand overlay', 'Choose a grip and tap on the areas. What can the thumb reach? (Roughly. Hands and phones differ.)');
  v('gestures', 'The hidden ticket', 'gesture-lab', 'The gesture lab', 'Three rows. Try to delete one, first only by swiping, then with the button. You can also use a mouse: press and drag to the left.');
  v('apple', '"Feels foreign"', 'iphone-version', 'The iPhone version', 'The ticket page the way iPhone users expect it. Click the parts. (Simplified drawing.)');
  v('google', 'Another house, other customs', 'android-version', 'The Android version', 'The same ticket page as Android users expect it. Click the parts. (Simplified drawing.)');
  v('many-sizes', 'Just larger isn\'t better', 'resize-app', 'Resize the app', 'From the phone to the desktop. Watch when the arrangement changes.');
  v('web-or-app', '"We need an app!"', 'web-app-dials', 'Website or app?', 'Describe the people. What pays off? (A rule of thumb, not a law.)');
  v('machines-displays', 'The machine on pier 1', 'ticket-machine', 'The ticket machine in the hall', 'Walk through the hall with Henrik, and look at what disturbs. Drag to turn.');
  v('watch-voice', 'Two seconds on the wrist', 'same-task', 'Same task, four devices', '"When does my ferry leave, and from where?"');
  // Chapter 23
  v('left-out', 'Eight people in front of one machine', 'eight-people', 'Eight passengers, one machine', 'Click the people, then follow the steps. Drag to turn.');
  v('the-rules', 'Four words hold it all together', 'pour-map', 'The map of the rules', 'Four principles, 13 guidelines, 86 testable criteria. Walk through them with the booking.');
  v('the-law', 'Three laws you\'ll meet', 'which-rule', 'Which rule applies?', 'Four cases. A first estimate, not legal advice.');
  v('seeing-help', 'Henrik\'s phone', 'five-eyes', 'The booking through six pairs of eyes', 'Only a simulation, but one that opens eyes.');
  v('hearing-screen', '"Button. Button. Image."', 'reader-view', 'The same page, seen and heard', 'First the screen, then what\'s read out. (Simplified.)');
  v('no-mouse', 'The mouse is broken', 'keyboard-only', 'Only the keyboard', 'Click "Start", then use only Tab, Shift+Tab, Enter and Space. Buy a ticket to Tern. First with the old page, then with the new one.');
  v('thinking-reading', 'The invisible majority', 'calm-screen', 'Calm the screen', 'Six switches. Turn off what disturbs, and add what helps, until even a very tired person knows what to do.');
  v('sound-video', 'The film without sound', 'caption-edit', 'The caption editor', 'The safety film, five captions. Repair the bad ones by choosing a better version, then play it.');
  v('check-plan', '"All green!"', 'find-rate', 'Who finds what?', 'Choose what you check with. A model: how many of 40 obstacles do you find? (The shares are rough values from studies and experience.)');
  v('check-plan', 'Accessibility notes on a design', 'access-notes', 'Notes for the handover', 'Click the numbers of the design. This is what goes to Theo.');
  // Chapter 24
  v('words-grow', '"Buy" isn\'t always three letters', 'lang-switch', 'Switch the language', 'The same page in five languages. Choose between "measured to fit" and "with room".');
  v('other-scripts', 'The page in the mirror', 'mirror-page', 'Mirror the screen', 'The ticket page in English and Arabic, and a wrong attempt.');
  v('names-dates-money', '"Please enter a valid surname"', 'assumptions', 'Find the assumptions', 'A perfectly normal form, with seven assumptions about the world. Click the fields.');
  v('old-young', 'Henrik and Jan', 'two-passengers', 'Two passengers', 'The same page, seen by both. What do they run into?');
  v('slow-phones', 'Three bars, one of them real', 'slow-lab', 'The slow connection lab', 'What\'s on the page, and what kind of network is it on? The time until you can buy. (A simplified model.)');
  // Chapter 25
  v('help-push', 'Priya has an idea', 'push-map', 'From help to trick', 'Two questions: who benefits, and does the person know what\'s going on? Choose an example.');
  v('deceptive', 'A trip to the neighbours', 'speedy', 'Spot them in the checkout', 'There are seven tricks on this page. Click everything that seems fishy to you. (The company is made up.)');
  v('privacy', '"Lantern would like to know your location. Always."', 'ask-moment', 'When do you ask?', 'Four permissions. Which moment do you choose?');
  v('easy-leave', 'Eleven steps to freedom', 'count-steps', 'Count the steps', 'Join and leave, in both companies. Every click counts.');
  v('attention', 'The app wants to be loved', 'hook-rebuild', 'Rebuild without the hook', 'The consultant\'s app and Noor\'s. What does each of them want from Leila?');
  v('who-harmed', 'A kind idea', 'harm-fold', 'One feature, six people', '"Share your trip". Open each one.');
  // Chapter 26
  v('figma-tour', 'The first morning at Noor\'s desk', 'figma-window', 'The window, labelled', 'Click the areas. (A simplified drawing. The real one looks a little different and changes from time to time.)');
  v('frames-shapes', 'Boxes in boxes', 'frame-or-shape', 'On top or inside?', 'The same card, with a longer text. Which one copes?');
  v('auto-layout', 'The pushing comes to an end', 'auto-lab', 'The auto layout lab', 'Four settings, one frame. Then add things and watch how nothing has to be pushed.');
  v('fill-hug', 'The button that didn\'t come along', 'stretch', 'Stretch the button', 'Choose how the button and the title react, then change the width of the screen and the length of the word.');
  v('grids-wrap', 'From one column to three', 'wrap-lab', 'Pull at the edge', 'Five cards that wrap. Change the width, then try another card width or gap.');
  v('styles-plugins', '34 shades of teal', 'tidy-file', 'How long does the change take?', '"The teal should be a little darker." How long does that take in a file with and without styles? (A rough model: 20 seconds per place by hand, and 1 in 25 is overlooked.)');
  v('other-tools', '"We don\'t use Figma here"', 'which-tool', 'Which tool fits?', 'Five teams. There\'s seldom only one right answer, but usually one that fits best.');
  // Chapter 27
  v('components', 'The change request on Friday afternoon', 'one-all', 'Change one, change all', 'The small tag exists once as a component, and five times on the screen. Change the component and watch the instances.');
  v('variants', 'Eleven buttons, or one?', 'button-table', 'The button table', 'Choose the properties. Below, you see how many combinations there are, and which of them you really need to draw.');
  v('slots-nested', '"I just need one more line"', 'take-apart', 'The card, taken apart', 'From the outside to the inside.');
  v('variables', '"Which teal is that?"', 'var-table', 'The variable table', 'Five parts use the same variable. Change it, and watch.');
  v('modes', 'The night sailing', 'mode-switch', 'One switch, whole screen', 'The same screen. Only the column in the table changes.');
  v('figma-prototype', 'From pictures to an experience', 'hifi-play', 'The clickable booking', 'A finished prototype. Buy a ticket to Tern, and find the way back from the overlay.');
  v('together', 'Three people in one file', 'one-change', 'Follow one change', 'The button gets rounder corners. How does it get into the finished product?');
  v('dev-ready', '"Where\'s the design?" "In the file."', 'dev-inspect', 'Inspect a screen', 'That\'s roughly what a developer sees in Dev Mode. Click a part and read the values. (A simulation in the page.)');
  // Chapter 28
  v('more-than-kit', '"We\'ve got a design system, haven\'t we?"', 'system-room', 'The workshop of the system', 'Five things make a system. Click them, and then see what happens if one\'s missing.');
  v('count-mess', '23 buttons', 'button-wall', 'The wall of buttons', 'Twelve of the 23. Put together what does the same job, and give the groups a name.');
  v('tokens', 'A value on its journey', 'token-chain', 'The token chain', 'Click a value on the left, and follow it down to the screens. Then change the paint pot.');
  v('lasting-names', '"Blue" is green', 'rename-lab', 'The rename lab', 'Five names from the old library. Which new one lasts?');
  v('one-component', '"It\'s only a message"', 'component-card', 'The component card', 'Everything that the component "Message" must have. Click the parts.');
  v('guidance', 'The question that comes every week', 'guide-two', 'Two pages about the same component', 'Which one answers the question at 16:55?');
  v('run-system', 'A product for colleagues', 'release-sim', 'The release simulator', 'You\'re changing the button. How do you publish it, and what happens to the four teams? (A model.)');
  v('public-systems', 'Copying is allowed here', 'system-compare', 'Side by side', 'The same form element, in the spirit of four systems. (Our own simplified drawings, not the originals.)');
  // Chapter 29
  v('html-things', 'Your first page', 'first-page', 'Change the page', 'The dark box holds the HTML, and next to it is the page. Make the sailing on Tern into a proper page, and watch the list "What a screen reader says".');
  v('css-looks', 'The parts of a rule', 'first-css', 'The page gets dressed', 'The HTML is finished. Write the looks in the CSS, and watch each line work.');
  v('css-box', 'Everything is a box', 'box-3d', 'The box from the side', 'Four layers, from the inside to the outside. Click on them.');
  v('css-box', 'Everything is a box', 'box-flat', 'And flat, with numbers', 'Pull the sliders. The numbers are the same as in the inspector of the browser.');
  v('flexbox', 'You already know this', 'flex-lab', 'The board and the code', 'Click on the settings. Below it is the CSS that belongs to it, and what it\'s called in Figma.');
  v('css-grid', 'When one direction isn\'t enough', 'grid-lab', 'The grid lab', 'Choose columns, and see what happens to the six islands and boats. Pull the page narrower too.');
  v('adapting', 'Three questions to the browser', 'drag-edge', 'Pull at the edge', 'The finished page of a sailing. Pull the slider and see at which width what happens. Then change 600px to 450px, and at last let the heading grow smoothly.');
  v('css-tokens', 'The night plan', 'token-switch', 'The token switch', 'The same HTML four times. Only the values of the variables change.');
  v('states-motion-css', 'The finishing touches', 'css-states', 'Five states, five selectors', 'How the button looks, and what\'s written in the CSS.');
  // Chapter 30
  v('ai-good-for', '"Can\'t the AI do that now?"', 'ai-chart', 'Where designers use it', 'Results of a survey by the Nielsen Norman Group from August and September 2026, 521 answers. Choose a view.');
  v('ai-research', 'Twelve talks in twelve seconds', 'false-finding', 'Find the false finding', 'On the left, what the AI wrote. On the right, Mai\'s notes. Click on a finding, and look for the evidence.');
  v('words-to-screen', 'A sentence, a screen', 'better-ask', 'Improve the request', 'Add sentences to the request, and see what changes. (The results are drawn by us, but typical.)');
  v('usual-look', 'You recognise it immediately', 'usual-own', 'Before and after', 'The same page, once as suggested, once with what belongs to Lantern Ferries.');
  v('code-prototypes', 'Finished by lunchtime', 'prototype-or-product', 'What Noor sees, and what Theo sees', 'The same page, twice.');
  v('ai-system', 'The 24th button', 'two-results', 'Two results compared', 'The same request, once without and once with access to the system. (Drawn by us, typical results.)');
  v('ai-features', 'The assistant that promised something', 'ferry-assistant', 'The ferry assistant', 'Build it step by step, and ask it about the horse. (Prepared answers, not a real AI.)');
  v('who-made', 'The poster', 'poster-path', 'The decision path', 'May the poster be hung up? Three connections are missing. Put them in, so that every answer leads somewhere.');
  v('who-made', 'Say it honestly', 'credit-cases', 'Five cases', 'What would be honest and safe?');
  // Chapter 31
  v('early-often', 'The wall', 'two-timelines', 'Two timelines', 'The same project, 10 weeks. Once over the wall, once together.');
  v('hand-over', '"And what if the list is empty?"', 'handover-list', 'The handover checklist', 'Tick what Noor has prepared, and see how many questions are left for Theo. (Numbers from our story.)');
  v('cannot-build', '"That\'s three weeks"', 'three-weeks', 'Three weeks, or three hours?', 'You\'re Noor. Find the second-best answer together with Theo.');
  v('check-built', '"Looks good!"', 'design-qa', 'Find the differences', 'This is what was built. The agreement: text at least 17, cards with corner 10 that show time, destination, pier and places, warnings with a contrast of at least 4.5, and a main button called Buy ticket, 48 high. Mark the five deviations. Three things only look wrong, but are fine.');
  v('design-sprints', 'Two boats that sail one behind the other', 'two-tracks', 'The two tracks', 'Three sprints, seen from above. Go forward step by step.');
  v('design-debt', '"Just for now"', 'debt-sim', 'The interest', 'You decide each month how much time goes into tidying up. What happens in a year? (A model, not a forecast.)');
  // Chapter 32
  v('better-means', 'The first of June', 'measure-builder', 'The measure builder', 'Five wishes. Which number would really show whether they come true?');
  v('how-it-felt', 'A smiley at the airport', 'sus-calculator', 'The SUS calculator', 'Ten sentences, each from 1 (don\'t agree at all) to 5 (agree completely). Answer them for an app that you know.');
  v('reading-behaviour', 'Numbers don\'t lie, but they keep quiet', 'two-stories', 'One curve, two stories', 'Click through the same curve with two explanations.');
  v('ab-tests', 'Two buttons for Grace', 'read-result', 'Read a result', 'Version A: 46 of 100 finish. Set how many people took part and how B did. When may you believe it?');
  v('listen-weekly', 'The drawer', 'feedback-board', 'The feedback board', 'One week: calls, reviews, notes from the window. Sort them by the problem, not by where they come from.');
  v('improve-or-restart', '"Let\'s do everything anew!"', 'two-paths', 'Two paths over a year', 'On the left, the big redesign. On the right, small steps. Go through the months.');
  v('improve-or-restart', 'If big, then like this', 'redesign-cases', 'Big or small?', 'Four situations. What do you advise?');
  // Chapter 33
  v('presenting', '"So, first of all, I\'ve got 42 slides"', 'reorder-talk', 'Reorder the talk', 'Six parts of Noor\'s talk. Bring them into an order in which Grace can decide at the end.');
  v('critique', '"I don\'t like it" isn\'t critique', 'critique-sim', 'The critique hour', 'You\'re showing your design for "Change ticket". Four people say something.');
  v('boss-blue', '"Make it blue"', 'blue-talk', 'Behind the blue', 'You\'re Noor. Find out what it\'s about.');
  v('worth', '"And what does that bring us?"', 'value-calc', 'The value calculator', 'What does a better booking bring in a year? Move the assumptions. (Rough, and that\'s how it should be sold.)');
  v('freelance', '"Just a small logo"', 'offer-repair', 'Repair the offer', 'The first offer, and one that protects both.');
  v('careers', 'Five people, one job title', 'career-map', 'The career map', 'Choose what you like doing, and see which jobs fit, and what they\'re called in adverts.');
  // Chapter 34
  v('full-booking', 'The job', 'three-voices', 'Part 1: listen', 'Three short talks at the pier. What do you ask?');
  v('storm-day', '07:40, wind force 9', 'storm-sim', 'The storm-day simulator', 'You decide on speed, channels and words. What happens on the pier? (A model.)');
  v('repair-everyone', 'Amara is coming on Thursday', 'lost-page', 'Part 1: look and listen', 'This is the page. Read the list below it: that\'s what Amara hears. Repair the three worst things in the HTML first.');
  v('small-system', 'The job', 'token-base', 'Part 1: the tokens', 'Here\'s a sheet with the first parts, held together by five variables. By day, it works. Give it a night, without touching the components.');
  v('own-product', 'Now it\'s your turn', 'project-compass', 'The project compass', 'Is your idea suitable for this project? Answer honestly.');
  // Chapter 35
  v('case-study', 'Eleven tabs', 'case-before', 'Before and after', 'The beginning of the same case study, twice.');
  v('portfolio', 'The door', 'folio-check', 'The portfolio check', 'Tick what\'s true for your portfolio (or for one that you\'ve found on the web).');
  v('interview-questions', 'It\'s a conversation, not an exam', 'question-cards', 'Question cards', 'Read the question, answer aloud, then turn the card over. Not to learn by heart: compare.');
  v('whiteboard-task', '"Design a lift for a building with 100 floors"', 'board-clock', 'The 45 minutes', 'Choose a task and start the clock. It says which part it\'s time for. (You can also click through without the clock.)');
  v('design-final-exam', 'From nine minutes to three', 'course-map', 'The course map', 'Nine parts, 35 chapters. Click on a part: what remains of it, in one question that you\'ll ask yourself again and again.');
  v('design-final-exam', 'If you keep only ten sentences', 'exam-warm', 'Warm up for the exam', 'Six situations that go across several chapters.');
})();
