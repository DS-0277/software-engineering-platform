/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation)
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter }); }
  ask(1, 'What is the essential difference between a chat and a coding agent?', ['The agent uses a bigger model', 'The agent acts in steps itself: it reads, changes, runs, looks at the result and goes on', 'The agent never makes mistakes', 'The agent works only in the browser'], 1, 'The hands and the loop make it an agent.');
  ask(1, 'In the METR study of early 2025, what was the gap between feeling and measurement?', ['They felt slower and were faster', 'Feeling and measurement agreed', 'They felt about 20% faster and were 19% slower', 'Nobody could tell'], 2, 'That\'s why you measure, and count the repairs.');
  ask(1, 'Which part makes sure that a forbidden command isn\'t run?', ['The model, because it understands the rule', 'The harness, because it carries out the commands', 'The programming language', 'The code host'], 1, 'The model only asks. Limits belong in the part that acts.');
  ask(2, '"Never ask, but change files only in this project." Which two things are being set here?', ['The model and the price', 'When it asks (approval) and what it can reach (sandbox)', 'The language and the editor', 'Two names for the same thing'], 1, 'What an agent can do and when it asks are separate questions.');
  ask(2, 'Your rules live in one tool\'s own folder, and the tool gets a new owner. What\'s the calmest move?', ['Copy the rules into five folders', 'Wait until it\'s switched off', 'Put the general rules into AGENTS.md, which most tools read', 'Delete the rules'], 2, 'One neutral source, and little that belongs to a single tool.');
  ask(2, 'Why does one session with 80 steps usually use far more than four sessions with 20?', ['Each step sends everything so far again', 'The model writes more slowly', 'Four sessions are free', 'The first step is the most expensive'], 0, 'The later steps carry the whole history with them.');
  ask(3, 'You want to start an agent in a project that you\'ve inherited. What\'s the best first message?', ['"Fix all the bugs"', '"Explain what this project does and how it fits together, with file and function for each statement. Change nothing"', '"Rewrite it in a modern way"', '"Are you a good agent?"'], 1, 'A map first, with places that you can check.');
  ask(3, 'In a diff, there\'s a file that has nothing to do with the order. What do you do?', ['Ignore it, it\'ll be fine', 'Approve it if it\'s short', 'Look at it first, and send it back if nobody ordered it', 'Delete the project'], 2, 'The unexpected file is the most important finding.');
  ask(3, 'Which command can you allow for good without much worry?', ['<code>npm test</code>', '<code>git push --force</code>', '<code>rm -rf</code>', '<code>curl</code>'], 0, 'It only looks. With the others, the rest of the line makes the difference.');
  ask(3, 'After two failed corrections, the conversation is full of wrong attempts. What usually helps most?', ['Repeat the correction in capital letters', 'Wait until the model is updated', 'Go back or start anew, with a better brief that contains what you\'ve learned', 'Give the agent more rights'], 2, 'What\'s in the conversation is read again at every step, the wrong parts too.');
  ask(4, 'The agent ran <code>rm</code> on a folder. The tool\'s <code>/rewind</code> shows nothing. Why?', ['The model has forgotten it', 'The tool\'s checkpoints only cover changes made with its own editing, not those made by commands', 'rm is faster than the tool', 'The files were too big'], 1, 'Git is the thicker net, if you committed before.');
  ask(4, 'Which commit message helps most in a year?', ['"Changes in closing.js"', '"final version 2"', '"Close orders on Friday at 18:00: Abel starts baking at 19:00 and needs the list"', '"As discussed"'], 2, 'What changed is in the diff. Why isn\'t written anywhere else.');
  ask(4, 'Two agents tried two solutions on two branches. What\'s the third step?', ['Compare them with the same check, merge one, delete the other', 'Merge both', 'Keep both for later', 'Have a third agent mix them'], 0, 'Trying is cheap, but somebody has to decide.');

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
