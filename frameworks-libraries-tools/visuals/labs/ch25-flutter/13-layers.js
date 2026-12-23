// 25.13 · infographic: the layers, with what each one may know
(function () {
  var L = [
    { id: 'view', name: 'View', c: '#d9622b', layer: 'UI layer', job: 'Shows the state. Passes on taps.', ex: 'MenuView', knows: 'its view model', data: 'draws three breads', tap: 'onChanged: model.search' },
    { id: 'vm', name: 'View model', c: '#d99a12', layer: 'UI layer', job: 'State and actions of one screen.', ex: 'MenuViewModel', knows: 'repositories', data: 'filters by the search text', tap: 'search("rye")' },
    { id: 'repo', name: 'Repository', c: '#17807a', layer: 'Data layer', job: 'Source of truth for one subject.', ex: 'BreadRepository', knows: 'services', data: 'turns 480 into 4.80 and remembers it', tap: 'all()' },
    { id: 'svc', name: 'Service', c: '#3f7fb3', layer: 'Data layer', job: 'Talks to one thing outside.', ex: 'BakeryApi', knows: 'HTTP, a database, a plugin', data: 'gets JSON from the server', tap: 'GET /breads' }
  ];
  VIS.list.push({ lesson: 'fl-architecture', after: 'How it works', kind: 'widget', name: 'fl-layers', title: 'Infographic: four places for your code' });
  VIS.widgets['fl-layers'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w fl-lay'; host.appendChild(w);
    w.innerHTML = '<div class="fl-lay-m"><button type="button" data-m="job">Who does what</button><button type="button" data-m="tap">Follow a tap down</button><button type="button" data-m="data">Follow the data up</button></div>' +
      '<div class="fl-lay-g">' + L.map(function (l) { return '<div class="fl-lay-r" style="--c:' + l.c + '"><span class="fl-lay-l">' + l.layer + '</span><div><b>' + l.name + '</b><code>' + l.ex + '</code></div><p></p></div>'; }).join('') + '</div><p class="fl-lay-n" aria-live="polite"></p>';
    var N = { job: 'Each class knows only the one below it, never the one above it.', tap: 'The user types "rye". Each layer asks the one below it for just what it needs. When the breads are already remembered, the journey ends at the repository.', data: 'The answer comes back up, and each layer makes it a little more useful for the one above it.' };
    var timer;
    function show(m) {
      clearInterval(timer);
      w.querySelectorAll('[data-m]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') === m); });
      w.querySelector('.fl-lay-n').textContent = N[m];
      var rows = [].slice.call(w.querySelectorAll('.fl-lay-r'));
      rows.forEach(function (r, i) { r.classList.remove('on'); r.querySelector('p').innerHTML = m === 'job' ? L[i].job + ' Knows ' + L[i].knows + '.' : m === 'tap' ? '<span class="ar">↓</span> ' + L[i].tap : '<span class="ar">↑</span> ' + L[i].data; });
      if (m === 'job') return;
      var order = m === 'tap' ? [0, 1, 2, 3] : [3, 2, 1, 0], k = 0;
      function step() { if (!document.contains(w)) { clearInterval(timer); return; } rows.forEach(function (r, i) { r.classList.toggle('on', i === order[k % 4]); }); k++; }
      step(); timer = setInterval(step, 1300);
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (b) show(b.getAttribute('data-m')); });
    show('job');
  };
})();
