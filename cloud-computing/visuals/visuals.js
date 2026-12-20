// Places one 3D lab in each lesson, after its "How it works" section.
// Lab configs live in visuals/catalog/chNN.js; the engine is visuals/labs.js.
window.cloudLabs.forEach(function (lab) {
  VIS.list.push({ lesson: lab.id, after: 'How it works', kind: 'widget', name: lab.id, title: lab.path.join(' → '), intro: '<p>' + lab.tryIt + '</p>' });
  VIS.widgets[lab.id] = function (host) { window.mountCloud(host, lab); };
});
