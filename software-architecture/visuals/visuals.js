/*
 * Which picture or widget appears where in the Software Architecture course.
 *   lesson: lesson id        after: the start of a section heading
 *   kind:   'widget' (interactive) or 'diagram' (a picture)
 */
(function () {
  function w(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  function d(lesson, after, name, title, caption) { VIS.list.push({ lesson: lesson, after: after, kind: 'diagram', name: name, title: title, caption: caption }); }

  // Chapter 1: Foundations
  d('what-is-architecture', 'Four parts', 'four-dimensions', 'Four parts of an architecture', 'Structure alone does not describe an architecture: two systems with the same structure can aim for different qualities and follow different rules.');
  w('what-is-architecture', 'Zooming in and out', 'arch-zoom-3d', 'Zoom from the landscape to the code', 'Pick a zoom level. Architecture lives mostly in the top three.');
  d('what-is-architecture', 'Why it matters', 'cost-of-change', 'The cost of changing a decision grows over time', 'Design decisions stay cheap to change. Architecture decisions get more expensive as code, data and people come to depend on them.');
  w('architect-role', 'A week in the life', 'architect-week', 'An architect\'s week', 'Each item hides a decision, and a quality that is at stake.');
  d('architect-role', 'Breadth over depth', 'knowledge-pyramid', 'Three layers of knowledge');
  w('architect-role', 'How much should the architect control', 'control-slider', 'Find the right amount of control', 'Set the team\'s experience and the problem\'s complexity, then choose how tightly the architect controls.');
  w('requirements', 'Making a requirement measurable', 'qa-builder', 'Turn a wish into a testable scenario', 'Pick a vague wish, then choose a specific option for each part. Only fully specific scenarios can be tested.');
  w('diagrams', 'The notation used', 'legend-explorer', 'The legend', 'Click a component to see what it is, how it looks on the canvas, and how the simulator treats it.');
  d('diagrams', 'Arrows', 'sync-async', 'Solid and dashed arrows', 'Top: the web app waits for the database. Bottom: it hands an email job to a queue and carries on; a worker sends it later.');
  w('arch-and-system-design', 'One app at three sizes', 'three-scales-3d', 'One app, three sizes (3D)', 'Switch sizes, move the traffic slider, and click boxes to break them. The numbers come from the shared simulator.');

  // Chapter 2: Quality attributes
  w('quality-map', 'The ISO/IEC 25010 map', 'quality-wheel', 'The ISO/IEC 25010 quality map', 'Click a slice.');
  d('quality-map', 'Operational, structural', 'char-families', 'Three families of characteristics');
  d('operational', 'Performance', 'percentiles', 'Percentiles on a latency histogram', 'Most requests are quick, but there is always a long tail. p99 tells you about the tail; the average hides it.');
  w('operational', 'Performance', 'load-curve', 'Throughput and latency as traffic grows', 'These curves come from the simulator. Change the number of replicas and watch where the knee moves.');
  w('operational', 'Watch it under load', 'operational-lab', 'Traffic lab (3D)', 'Raise the traffic, then click a web server or the database to break it.');
  w('operational', 'Availability and reliability', 'nines-calc', 'Availability calculator');
  w('maintainability', 'How structure decides', 'change-cost', 'Features per month over three years', 'A simple model of two teams. Move the slider to change how much time your team spends on structure and tests.');
  w('identifying', 'Reading clues', 'brief-highlighter', 'Find the clues in a brief');
  w('governing', 'Fitness functions in the pipeline', 'fitness-pipeline', 'A fitness function stops a shortcut', 'Press Next step to run three commits through the pipeline.');
  w('tradeoffs', 'Feel the tension', 'tradeoff-board', 'The trade-off board', 'Each slider is a design choice. The radar shows how the qualities react.');
})();
