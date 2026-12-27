/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('four-kinds', 'Four questions, four kinds of proof', 'four-benches-3d', 'Four benches in the trial garden', 'Take the same seedlings to each bench, then see what happens when one bench is asked another bench\'s question.');
  v('project-loop', 'A project is a loop', 'project-loop', 'The project loop', 'Seven stations, what you hold in your hand at each, and the way back.');
  v('no-model-needed', 'The cheapest thing that works', 'model-rule-talk', 'Model, rule or talk?', 'Eight requests from Fern & Field. Take the cheapest step that would do.');
  v('trial-garden', 'The notebook in this page', 'tour-notebook', 'A short tour', 'Run the three cells from top to bottom. Then change something: another number, another column. You can\'t break anything.');
})();
