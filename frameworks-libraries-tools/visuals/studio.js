// The Workshop (the course playground): open any of the course's 3D labs, terminal labs or workflow diagrams.
window.fwStudio = function (page) {
  var all = [];
  (window.FW3D ? FW3D.labs : []).forEach(function (l) { all.push({ kind: '3D lab', lab: l, mount: FW3D.mount }); });
  (window.FWTERM ? FWTERM.labs : []).forEach(function (l) { all.push({ kind: 'Terminal', lab: l, mount: FWTERM.mount }); });
  (window.FWFLOW ? FWFLOW.labs : []).forEach(function (l) { all.push({ kind: 'Workflow', lab: l, mount: FWFLOW.mount }); });
  (window.FWIDE ? FWIDE.labs : []).forEach(function (l) { all.push({ kind: 'IDE', lab: l, mount: FWIDE.mount }); });
  var lessons = window.LESSONS || [], titleOf = function (id) { var l = lessons.filter(function (x) { return x.id === id; })[0]; return l ? l.title : id; };
  all.sort(function (a, b) { return lessons.findIndex(function (x) { return x.id === a.lab.lesson; }) - lessons.findIndex(function (x) { return x.id === b.lab.lesson; }); });
  var body = document.createElement('div'); body.className = 'fw-studio'; page.appendChild(body);
  body.innerHTML = '<h1>The Workshop</h1><p>Every lab in the course in one place: ' + all.length + ' 3D scenes, terminals, IDEs and workflows. Pick one, play with it, break it.</p><select aria-label="Choose a lab"></select><p><a class="fw-open"></a></p><div class="fw-studio-host"></div>';
  var sel = body.querySelector('select');
  all.forEach(function (x, i) { var o = document.createElement('option'); o.value = i; o.textContent = x.kind + ' · ' + titleOf(x.lab.lesson) + ' · ' + x.lab.title; sel.appendChild(o); });
  var saved = 0; try { saved = +localStorage.getItem('fw.studio') || 0; } catch (e) { saved = 0; }
  sel.value = Math.min(saved, all.length - 1);
  sel.onchange = function () {
    var x = all[+sel.value]; try { localStorage.setItem('fw.studio', sel.value); } catch (e) { /* private */ }
    var a = body.querySelector('.fw-open'); a.href = '#/lesson/' + x.lab.lesson + '/learn'; a.textContent = 'Open the lesson: ' + titleOf(x.lab.lesson) + ' →';
    var host = body.querySelector('.fw-studio-host'); host.innerHTML = ''; x.mount(host, x.lab);
  };
  if (all.length) sel.onchange();
};
