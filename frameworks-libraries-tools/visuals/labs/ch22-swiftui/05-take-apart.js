// 22.5 · lab: take a real screen apart. Tap a part of the phone, or a line of the code, to see which view makes it
(function () {
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  var P = {
    screen: ['VStack', 'The whole screen: three parts, one below the other.', 'VStack(spacing: 16) {'],
    photo: ['ZStack', 'Two layers: the photo at the back, the label on top. The alignment puts the label into a corner.', '    ZStack(alignment: .topLeading) {'],
    img: ['Image', 'The photo itself. resizable() lets it follow its frame.', '        Image("croissant").resizable().scaledToFill()'],
    badge: ['Text', 'A text with padding, and then a capsule behind both. The other way round, the capsule would be too tight.', '        Text("New").padding(6).background(.orange, in: .capsule)'],
    info: ['HStack', 'Two things next to each other: the texts on the left, the price on the right.', '    HStack {'],
    names: ['VStack', 'The name above the subtitle, both starting at the left edge.', '        VStack(alignment: .leading) {'],
    name: ['Text', 'The name in a text style that grows with the settings.', '            Text("Croissant").font(.title2.bold())'],
    sub: ['Text', 'secondary makes it quieter, in light and in dark mode.', '            Text("Butter, 24 hours").foregroundStyle(.secondary)'],
    spacer: ['Spacer', 'You cannot see it. It takes all the width that is left, and pushes the price to the edge.', '        Spacer()'],
    price: ['Text', 'A number with a currency format. The phone writes it the way people do in their country.', '        Text(2.40, format: .currency(code: "GBP"))'],
    button: ['Button', 'The label is as wide as possible, so the button is wide too.', '    Button { } label: { Text("Add to basket").frame(maxWidth: .infinity) }']
  }, CLOSE = { badge: '    }', sub: '        }', price: '    }', button: '}' };
  VIS.list.push({ lesson: 'swiftuiviews', after: 'How it works', kind: 'widget', name: 'sw-take-apart', title: 'Take a screen apart' });
  VIS.widgets['sw-take-apart'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w sw-apart'; host.appendChild(w);
    w.innerHTML = '<p>Tap a part of the phone or a line of the code. Try to guess first: which view is it? There is also one that you cannot see.</p><div class="sw-apart-g"><div class="sw-ap" data-p="screen"><div data-p="photo" class="sw-ap-photo"><span data-p="img">🥐</span><b data-p="badge">New</b></div><div data-p="info" class="sw-ap-info"><div data-p="names"><b data-p="name">Croissant</b><small data-p="sub">Butter, 24 hours</small></div><i data-p="spacer"></i><span data-p="price">£2.40</span></div><div data-p="button" class="sw-ap-btn">Add to basket</div></div><div class="sw-ap-code"></div></div><div class="sw-ap-say" aria-live="polite"></div>';
    var seen = {}, cur = '';
    w.querySelector('.sw-ap-code').innerHTML = Object.keys(P).map(function (k) { return '<button type="button" data-p="' + k + '">' + esc(P[k][2]) + '</button>' + (CLOSE[k] ? '<span>' + CLOSE[k] + '</span>' : ''); }).join('');
    function pick(k) {
      cur = k; seen[k] = 1; var n = Object.keys(seen).length, all = Object.keys(P).length;
      w.querySelectorAll('[data-p]').forEach(function (e) { e.classList.toggle('on', e.getAttribute('data-p') === cur); });
      w.querySelector('.sw-ap-say').innerHTML = '<b>' + P[k][0] + '</b> ' + P[k][1] + ' <span class="pill ' + (n === all ? 'ok' : 'meh') + '">' + (n === all ? 'You found all ' + all + ' views' : n + ' of ' + all + ' found') + '</span>';
    }
    w.querySelector('.sw-ap-say').innerHTML = 'Eleven views make this small screen.';
    w.addEventListener('click', function (e) { var t = e.target.closest('[data-p]'); if (t) pick(t.getAttribute('data-p')); });
  };
})();
