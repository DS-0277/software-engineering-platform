// Chapter 8 · labs: one state change handled by a virtual DOM, by signals, and missed by a mutation; the component lifecycle
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'whyframeworks', file: 'ch08-ui-state.jpg', title: 'UI = f(state)',
    alt: 'A warm wooden workshop split in two. On the left, labelled BY HAND, a tired craftsperson runs between a shopping list, a badge counter, a price board and a banner with a paintbrush, and the badge shows the wrong number. On the right, labelled DECLARATIVE, a single wooden drawer labelled STATE feeds a machine labelled f( ) that prints the whole matching storefront: list, badge, total and a FREE SHIPPING banner, all consistent.',
    caption: 'By hand, every change must update every place that depends on it, and one is always forgotten. Declaratively, the screen is recomputed from one source of truth.' });

  /* --------------------------------------------------------------- 3D: how a change reaches the DOM */
  FW3D.labs.push({
    id: 'render-ripple', lesson: 'rendering', kicker: '3D lab · rendering models', title: 'One price change, three ways',
    brief: 'A shop page: App holds the cart state; Header shows a badge; ProductList renders 3 rows; Summary shows the total. The price of one item changes. Follow a virtual DOM framework, a signals framework, and a bug that hides the change from both.',
    stats: ['Model', 'Work done', 'DOM writes'],
    stations: [
      { id: 'state', name: 'STATE', sub: 'cart.items[1].price', color: C.mustard, model: 'drum', x: -10, z: 0 },
      { id: 'app', name: '<App>', sub: 'owns the cart', color: C.persimmon, model: 'box', x: -5, z: 0 },
      { id: 'header', name: '<Header>', sub: 'badge: 3', color: C.lake, model: 'box', x: 0, z: -4 },
      { id: 'list', name: '<ProductList>', sub: '3 rows', color: C.teal, model: 'stack', x: 0, z: 0 },
      { id: 'summary', name: '<Summary>', sub: 'total', color: C.plum, model: 'box', x: 0, z: 4 },
      { id: 'diff', name: 'DIFF', sub: 'old tree vs new tree', color: C.rose, model: 'scale', x: 5, z: 0 },
      { id: 'dom', name: 'REAL DOM', sub: 'what the user sees', color: C.moss, model: 'monitor', x: 10, z: 0 }
    ],
    tracks: [['state', 'app'], ['app', 'header'], ['app', 'list'], ['app', 'summary'], ['header', 'diff'], ['list', 'diff'], ['summary', 'diff'], ['diff', 'dom'], ['state', 'list'], ['state', 'summary'], ['list', 'dom'], ['summary', 'dom']],
    code: [
      { f: 'React' }, { id: 'r1', t: 'setCart(c => ({ ...c, items: c.items.map(i => i.id === 2 ? { ...i, price: 18 } : i) }))' },
      { f: 'Signals (Solid / Vue ref / Angular signal)' }, { id: 's1', t: 'items[1].price.set(18)   // price is a signal' }, { id: 's2', t: 'total = computed(() => sum(items.map(i => i.price())))' },
      { f: 'The bug' }, { id: 'b1', t: 'cart.items[1].price = 18;  setCart(cart)   // same object!' }
    ],
    scenarios: [
      { key: 'vdom', label: 'Virtual DOM (React)', tone: 'ok', item: 'price 15 → 18', steps: [
        { at: 'state', pk: 'req', tag: 'new cart object', title: 'A new state object', text: 'The update creates a new cart and a new item; everything else is shared.', lines: ['r1'] },
        { at: 'app', pk: 'req', title: 'App re-renders', text: 'React re-runs App because its state changed, and by default its children too.' },
        { at: 'list', pk: 'req', tag: 'Header, List, Summary run', title: 'Children re-run', text: 'Header, ProductList (3 rows) and Summary produce a new virtual tree. This is cheap: plain objects, no DOM yet.' },
        { at: 'diff', pk: 'res', tag: '2 differences', title: 'Diff the trees', text: 'Compared with the previous tree, only the row\'s price text and the total text differ. The header badge is unchanged.' },
        { at: 'dom', pk: 'res', tag: '2 DOM writes', result: '2 text updates', title: 'Patch the DOM', text: 'React writes exactly two text nodes. Focus, scroll and inputs elsewhere are untouched.' }
      ] },
      { key: 'signals', label: 'Signals (Solid, Angular)', tone: 'ok', item: 'price 15 → 18', steps: [
        { at: 'state', pk: 'req', tag: 'price.set(18)', title: 'Write the signal', text: 'The price signal knows who read it: one row\'s text binding and the total computed.', lines: ['s1'] },
        { at: 'list', pk: 'res', tag: '1 binding', title: 'Only the row binding runs', text: 'No component function re-runs. The single text binding for that price updates.' },
        { at: 'summary', pk: 'res', tag: 'computed re-runs', title: 'The computed total re-runs', text: 'total depended on every price, so it recalculates and notifies its one binding.', lines: ['s2'] },
        { at: 'dom', pk: 'res', tag: '2 DOM writes', result: '2 text updates, no diff', title: 'Same result, no diff', text: 'Two text nodes again, but found by tracking instead of comparing trees. Header and App never ran.' }
      ] },
      { key: 'mutate', label: 'Mutating state in place', tone: 'bad', item: 'price 15 → 18', bad: ['b1'], steps: [
        { at: 'state', pk: 'warn', tag: 'same object', title: 'The object is changed in place', text: 'The price is edited inside the existing cart, then the same cart object is passed to setCart.', lines: ['b1'] },
        { at: 'app', pk: 'stuck', title: 'React sees no change', text: 'React compares the old and new state with Object.is: same reference, so it skips the render.',
          pop: { kind: 'red', t: 'Flow broken: state changed but nothing re-rendered', p: 'The screen still shows €15 and the old total. React (and memo, useEffect dependencies) detect changes by reference. Create new objects for what changed: map the items and spread the changed one.', fix: 'vdom', fixStep: 0 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- lifecycle workflow */
  FWFLOW.labs.push({
    id: 'lifecycle-flow', lesson: 'lifecycle', kicker: 'Workflow · a component\'s life', title: 'A ChatRoom component from mount to unmount',
    brief: 'useEffect(() => { const c = connect(roomId); return () => c.close(); }, [roomId]). Follow it as it appears, switches room, and disappears.',
    w: 900, h: 330,
    nodes: [
      { id: 'render', x: 20, y: 30, w: 170, h: 60, label: 'Render', sub: 'pure: returns JSX', color: '#d9622b' },
      { id: 'commit', x: 240, y: 30, w: 170, h: 60, label: 'Commit', sub: 'DOM inserted', color: '#3f7fb3' },
      { id: 'effect', x: 460, y: 30, w: 190, h: 60, label: 'Effect runs', sub: 'connect("general")', color: '#17807a' },
      { id: 'socket', x: 700, y: 30, w: 180, h: 60, label: 'Socket open', sub: 'outside React', color: '#7a4b78', shape: 'drum' },
      { id: 'props', x: 700, y: 200, w: 180, h: 64, label: 'Props change', sub: 'roomId: "random"', color: '#d99a12', shape: 'pill' },
      { id: 'cleanup', x: 460, y: 200, w: 190, h: 64, label: 'Cleanup', sub: 'close old socket', color: '#c4677a' },
      { id: 'rerun', x: 240, y: 200, w: 170, h: 64, label: 'Effect re-runs', sub: 'connect("random")', color: '#5f8a2e' },
      { id: 'unmount', x: 20, y: 200, w: 170, h: 64, label: 'Unmount', sub: 'last cleanup', color: '#5a3f2a' }
    ],
    edges: [
      { from: 'render', to: 'commit' }, { from: 'commit', to: 'effect' }, { from: 'effect', to: 'socket' },
      { from: 'socket', to: 'props' }, { from: 'props', to: 'cleanup' }, { from: 'cleanup', to: 'rerun' }, { from: 'rerun', to: 'unmount' }
    ],
    steps: [
      { title: 'Render is pure', text: 'React calls ChatRoom and gets JSX back. No sockets, no timers here: render may run more than once or be thrown away.', on: ['render'] },
      { title: 'Commit to the DOM', text: 'React inserts the DOM nodes. The browser paints the room.', on: ['render', 'commit'], go: [['render', 'commit']] },
      { title: 'The effect runs', text: 'After paint, useEffect runs and connects to "general". It returns a cleanup function, which React keeps.', on: ['commit', 'effect'], go: [['commit', 'effect']] },
      { title: 'Something outside React is now open', text: 'A socket lives outside the component tree. If nobody closes it, it stays open forever.', on: ['effect', 'socket'], go: [['effect', 'socket']] },
      { title: 'A dependency changes', text: 'The parent switches roomId to "random". React re-renders, sees that [roomId] changed, and schedules the effect.', on: ['socket', 'props'], go: [['socket', 'props']] },
      { title: 'Old cleanup first', text: 'Before running the new effect, React calls the previous cleanup: the "general" socket closes.', on: ['props', 'cleanup'], go: [['props', 'cleanup']] },
      { title: 'New effect', text: 'Now connect("random") runs and returns its own cleanup.', on: ['cleanup', 'rerun'], go: [['cleanup', 'rerun']] },
      { title: 'Unmount', text: 'When the user leaves the chat, React removes the DOM and calls the last cleanup. Nothing leaks.', on: ['rerun', 'unmount'], go: [['rerun', 'unmount']] },
      { title: 'Without the cleanup', text: 'Remove the return and every room switch or remount adds another open socket: duplicated messages and a growing memory bill.', on: ['socket'], bad: ['socket'] }
    ]
  });
})();
