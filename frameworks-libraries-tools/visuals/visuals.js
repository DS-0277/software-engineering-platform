// Places the course's interactive labs and pictures in their lessons. Loaded last among the visuals files.
//   3D workshop labs (FW3D), terminal labs (FWTERM), workflow diagrams (FWFLOW), simulated IDE labs (FWIDE): after the section named in lab.after
//   (default "How it works"); chapter pictures (FWPICS): after lab.after (default "The problem").
(function () {
  function place(list, kind, mount) {
    (list || []).forEach(function (lab) {
      var name = kind + '-' + lab.id;
      VIS.list.push({ lesson: lab.lesson, after: lab.after || 'How it works', kind: 'widget', name: name, title: lab.title, intro: typeof lab.intro === 'string' ? lab.intro : undefined });
      VIS.widgets[name] = function (host) { mount(host, lab); };
    });
  }
  place(window.FW3D && FW3D.labs, 'fw3d', function (h, l) { FW3D.mount(h, l); });
  place(window.FWTERM && FWTERM.labs, 'fwterm', function (h, l) { FWTERM.mount(h, l); });
  place(window.FWFLOW && FWFLOW.labs, 'fwflow', function (h, l) { FWFLOW.mount(h, l); });
  place(window.FWIDE && FWIDE.labs, 'fwide', function (h, l) { FWIDE.mount(h, l); });
  // live Flutter examples (Chapter 25)
  (window.LESSONS || []).forEach(function (l) {
    (l.phones || []).forEach(function (d) {
      VIS.list.push({ lesson: l.id, after: d.after || 'Worked example', kind: 'widget', name: 'fl-' + d.id, title: d.title });
      VIS.widgets['fl-' + d.id] = function (h) { window.FLUTTER.demo(h, d); };
    });
    // live React Native examples (Chapter 26)
    (l.apps || []).forEach(function (d) {
      VIS.list.push({ lesson: l.id, after: d.after || 'Worked example', kind: 'widget', name: 'rnapp-' + d.id, title: d.title });
      VIS.widgets['rnapp-' + d.id] = function (h) { window.RNPHONE.demo(h, d); };
    });
    // shared Kotlin on two phones, and real Compose Multiplatform apps (Chapter 27)
    (l.shared || []).forEach(function (d) {
      VIS.list.push({ lesson: l.id, after: d.after || 'Worked example', kind: 'widget', name: 'kmp-' + d.id, title: d.title });
      VIS.widgets['kmp-' + d.id] = function (h) { window.KMP.demo(h, d); };
    });
    (l.screens || []).forEach(function (d) {
      VIS.list.push({ lesson: l.id, after: d.after || 'Worked example', kind: 'widget', name: 'kmpapp-' + d.id, title: d.title });
      VIS.widgets['kmpapp-' + d.id] = function (h) { window.KMP.screen(h, d); };
    });
  });
  (window.FWPICS || []).forEach(function (p) {
    VIS.list.push({ lesson: p.lesson, after: p.after || 'The problem', kind: 'diagram', name: 'pic-' + p.file, title: p.title, caption: p.caption });
    VIS.diagrams['pic-' + p.file] = function () {
      var w = p.w || 1400, h = p.h || 933, alt = p.alt.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="fw-picsvg" role="img" aria-label="' + alt.replace(/"/g, '&quot;') + '"><title>' + alt + '</title><image href="pictures/' + p.file + '" width="' + w + '" height="' + h + '"/></svg>';
    };
  });
})();
