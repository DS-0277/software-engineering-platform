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
})();
