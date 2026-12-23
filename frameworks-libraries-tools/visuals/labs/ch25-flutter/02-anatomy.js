// 25.2 · take a screen apart: click a part of the screen, see the widget that makes it
(function () {
  var TREE = [
    // [id, depth, name, what it does]
    ['scaffold', 0, 'Scaffold', 'The empty page. It has fixed places for a bar, a body and a floating button.'],
    ['appbar', 1, 'AppBar', 'The bar at the top. It moves its title out of the way of the phone\'s clock and camera.'],
    ['title', 2, 'Text(\'Today\')', 'Only the words. The size and colour come from the theme.'],
    ['column', 1, 'Column', 'Places its children below each other. You cannot see it, it only decides positions.'],
    ['card', 2, 'ProductCard', 'Your own widget. Everything below it is made in its build method.'],
    ['surface', 3, 'Card', 'The rounded surface with a small shadow.'],
    ['padding', 4, 'Padding', 'Keeps 16 pixels free between the edge of the card and its content.'],
    ['row', 5, 'Row', 'Places the icon, the texts and the price next to each other.'],
    ['icon', 6, 'Icon', 'One picture from the icon font.'],
    ['expanded', 6, 'Expanded', 'Takes all the width that is left, which pushes the price to the right edge.'],
    ['name', 7, 'Text(\'Croissant\')', 'The name of the product.'],
    ['price', 6, 'PriceTag', 'A second widget of your own, inside the first one.'],
    ['fab', 1, 'FloatingActionButton', 'The round button. Scaffold places it in the corner.']
  ];
  VIS.list.push({ lesson: 'fl-widgets', after: 'How it works', kind: 'widget', name: 'fl-anatomy', title: 'Lab: take a screen apart' });
  VIS.widgets['fl-anatomy'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w fl-anat';
    w.innerHTML = '<p class="fl-lead">Click a part of the screen, or a name in the tree. Which widgets can you see, and which only arrange others?</p><div class="fl-anat-g"><div class="fl-anat-p">' +
      '<div data-w="scaffold" class="a-page"><div data-w="appbar" class="a-bar"><span data-w="title">Today</span></div>' +
      '<div data-w="column" class="a-col"><div data-w="card" class="a-own"><div data-w="surface" class="a-card"><div data-w="padding" class="a-pad"><div data-w="row" class="a-row"><span data-w="icon" class="a-ico">🥐</span><span data-w="expanded" class="a-exp"><span data-w="name">Croissant</span></span><b data-w="price">€2.40</b></div></div></div></div></div>' +
      '<div data-w="fab" class="a-fab">+</div></div></div>' +
      '<div><div class="fl-anat-t" role="listbox" aria-label="Widget tree">' + TREE.map(function (t) { return '<button type="button" data-w="' + t[0] + '" style="padding-left:' + (8 + t[1] * 16) + 'px">' + t[2] + '</button>'; }).join('') + '</div><div class="fl-anat-i" aria-live="polite"></div></div></div>';
    host.appendChild(w);
    function pick(id) {
      w.querySelectorAll('.on').forEach(function (e) { e.classList.remove('on'); });
      w.querySelectorAll('[data-w="' + id + '"]').forEach(function (e) { e.classList.add('on'); });
      var t = TREE.filter(function (x) { return x[0] === id; })[0];
      w.querySelector('.fl-anat-i').innerHTML = '<b>' + t[2] + '</b> ' + t[3];
    }
    w.addEventListener('click', function (e) { var h = e.target.closest('[data-w]'); if (h) pick(h.getAttribute('data-w')); });
    pick('scaffold');
  };
})();
