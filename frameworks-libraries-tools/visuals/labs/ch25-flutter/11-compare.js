// 25.11 · infographic: one tap in three packages (plain HTML, so the text always fits)
(function () {
  var P = {
    provider: { name: 'provider', c: '#d99a12', steps: [['Tap', 'context.read<Basket>().add(bun)'], ['ChangeNotifier', '_items.add(bun); notifyListeners();'], ['InheritedWidget', 'finds the widgets that called watch or select'], ['Rebuild', 'context.watch<Basket>()']],
      facts: [['State lives', 'in a widget above the pages'], ['A change is', 'a method call'], ['Loading and errors', 'your own fields'], ['Missing provider', 'an error when the page opens'], ['Good for', 'small apps, first apps']] },
    riverpod: { name: 'Riverpod', c: '#17807a', steps: [['Tap', 'ref.read(basketProvider.notifier).add(bun)'], ['Notifier', 'state = [...state, bun]'], ['ProviderScope', 'works out providers that depend on it'], ['Rebuild', 'ref.watch(countProvider)']],
      facts: [['State lives', 'in the ProviderScope, outside the pages'], ['A change is', 'a method call'], ['Loading and errors', 'AsyncValue, ready-made'], ['Missing provider', 'cannot happen: it would not compile'], ['Good for', 'a lot of server data, small and medium teams']] },
    bloc: { name: 'Bloc', c: '#7a4b78', steps: [['Tap', 'context.read<BasketBloc>().add(BreadAdded(bun))'], ['Event', 'BreadAdded: it has a name and can be logged'], ['Handler', 'on<BreadAdded>((e, emit) => emit([...state, e.name]))'], ['Rebuild', 'BlocBuilder gets the new state']],
      facts: [['State lives', 'in a Bloc, handed out above the pages'], ['A change is', 'an event with a name'], ['Loading and errors', 'your own sealed classes'], ['Missing provider', 'an error when the page opens'], ['Good for', 'large teams that need clear rules']] }
  };
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  VIS.list.push({ lesson: 'fl-riverpod-bloc', after: 'How it works', kind: 'widget', name: 'fl-state-compare', title: 'Infographic: one tap, three packages' });
  VIS.widgets['fl-state-compare'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w fl-cmp'; host.appendChild(w);
    w.innerHTML = '<div class="fl-cmp-t" role="tablist">' + Object.keys(P).map(function (k) { return '<button type="button" role="tab" data-k="' + k + '" style="--c:' + P[k].c + '">' + P[k].name + '</button>'; }).join('') + '</div><div class="fl-cmp-b"></div>';
    function show(k) {
      var p = P[k];
      w.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-k') === k); });
      w.querySelector('.fl-cmp-b').innerHTML = '<ol class="fl-steps" style="--c:' + p.c + '">' + p.steps.map(function (s) { return '<li><b>' + s[0] + '</b><code>' + esc(s[1]) + '</code></li>'; }).join('') + '</ol>' +
        '<dl class="fl-facts">' + p.facts.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl>';
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) show(b.getAttribute('data-k')); });
    show('provider');
  };
})();
