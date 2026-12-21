// Places the lessons' widgets. Loaded last among the visuals files.
//   - one 3D data diorama per lesson, after its "How it works" section (configs: visuals/catalog/chNN.js)
//   - one SQL workshop per lesson that has a "SQL workshop" section (DIORAMA.sql entries)
DIORAMA.labs.forEach(function (lab) {
  VIS.list.push({ lesson: lab.id, after: lab.after || 'How it works', kind: 'widget', name: lab.id, title: lab.title });
  VIS.widgets[lab.id] = function (host, store) { DIORAMA.mount(host, lab, store); };
});
(DIORAMA.sql || []).forEach(function (w) {
  VIS.list.push({ lesson: w.id, after: 'SQL workshop', kind: 'widget', name: w.id + '-sql', title: 'Run it yourself' });
  VIS.widgets[w.id + '-sql'] = function (host) { window.deWorkshop(host, w); };
});
