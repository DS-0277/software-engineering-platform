// 25.18 · the frame chart: switch repairs on and off and see the bars change
(function () {
  var FIX = [
    ['json', 'Read the JSON in another isolate', 'The tall bar at the start was jsonDecode. It now runs elsewhere, and the circle keeps turning.'],
    ['list', 'ListView.builder instead of a Column', 'Layout only measures the rows that are visible.'],
    ['scope', 'Only the badge listens to the basket', 'A tap on plus no longer rebuilds the whole page.'],
    ['img', 'cacheWidth for the photos', 'The graphics chip gets small pictures. The raster bars shrink.'],
    ['cst', 'const in front of every Text', 'Good style, but look: almost nothing changes. This was never the problem.']
  ];
  VIS.list.push({ lesson: 'fl-performance', after: 'How it works', kind: 'widget', name: 'fl-frames', title: 'Lab: repair the red frames' });
  VIS.widgets['fl-frames'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w fl-fr'; host.appendChild(w);
    var on = {}, N = 36;
    w.innerHTML = '<p class="fl-lead">This is how DevTools shows the frames of the menu page: it opens, then somebody scrolls and presses plus three times. Each pair of bars is one frame. Which repairs are worth it?</p>' +
      '<div class="fl-fr-b">' + FIX.map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-pressed="false">' + f[1] + '</button>'; }).join('') + '</div>' +
      '<div class="fl-fr-c" role="img"></div><div class="fl-fr-k"><span class="u">UI thread</span><span class="r">Raster thread</span><span class="l">Late (over 16 ms)</span></div><p class="fl-fr-t" aria-live="polite"></p>';
    function frames() {
      var out = [];
      for (var i = 0; i < N; i++) {
        var wob = (i * 37 % 11) / 4, ui = 4 + wob, ra = 4 + (i * 23 % 7) / 3;
        if (i === 2) ui += on.json ? 1 : 78;
        if (i === 5) ui += on.list ? 3 : 64;
        if (i > 9 && i < 24 && i % 2) ra += on.img ? 2 : 21;
        if (i === 26 || i === 29 || i === 32) ui += on.scope ? 1 : 29;
        if (on.cst) ui = Math.max(3, ui - 0.4);
        out.push([ui, ra]);
      }
      return out;
    }
    function draw(text) {
      var f = frames(), W = 820, H = 230, max = 90, late = 0, bw = (W - 50) / N, s = '';
      var y = function (ms) { return H - 24 - ms / max * (H - 40); };
      s += '<line x1="42" x2="' + W + '" y1="' + y(16) + '" y2="' + y(16) + '" stroke="#c8372d" stroke-dasharray="6 5"/><text x="36" y="' + (y(16) + 5) + '" text-anchor="end">16</text><text x="36" y="' + (y(80) + 5) + '" text-anchor="end">80</text><text x="36" y="' + (y(0) + 4) + '" text-anchor="end">0</text>';
      f.forEach(function (p, i) {
        var x = 46 + i * bw, bad = p[0] > 16 || p[1] > 16; if (bad) late++;
        s += '<rect x="' + x + '" width="' + (bw * 0.4) + '" y="' + y(p[0]) + '" height="' + (y(0) - y(p[0])) + '" rx="2" fill="' + (p[0] > 16 ? '#c8372d' : '#3f7fb3') + '"/><rect x="' + (x + bw * 0.44) + '" width="' + (bw * 0.4) + '" y="' + y(p[1]) + '" height="' + (y(0) - y(p[1])) + '" rx="2" fill="' + (p[1] > 16 ? '#e07a5f' : '#17807a') + '"/>';
      });
      var c = w.querySelector('.fl-fr-c');
      c.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '"><g font-size="13" fill="#5a3f2a">' + s + '<text x="46" y="' + (H - 4) + '">page opens</text><text x="' + (46 + 10 * bw) + '" y="' + (H - 4) + '">scrolling</text><text x="' + (46 + 26 * bw) + '" y="' + (H - 4) + '">three taps</text></g></svg>';
      c.setAttribute('aria-label', 'Frame chart: ' + late + ' of ' + N + ' frames are late');
      w.querySelector('.fl-fr-t').innerHTML = '<b>' + late + ' of ' + N + ' frames are late.</b> ' + (text || 'Look at the height, the colour and the moment before you choose.');
    }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]'); if (!b) return;
      var k = b.getAttribute('data-f'); on[k] = !on[k]; b.setAttribute('aria-pressed', !!on[k]);
      draw(on[k] ? FIX.filter(function (f) { return f[0] === k; })[0][2] : 'Switched off again.');
    });
    draw();
  };
})();
