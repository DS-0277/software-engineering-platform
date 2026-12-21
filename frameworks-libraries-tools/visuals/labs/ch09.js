// Chapter 9 · labs: why a table re-renders on every keystroke, lifting state up, and a picture of React's toolbox
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'react-patterns', file: 'ch09-react-patterns.jpg', title: 'The React pattern workshop',
    alt: 'A warm wooden workshop with labelled stations. A small robot at a desk labelled REDUCER feeds action cards (added, removed, cleared) into a brass machine that prints a new state sheet without touching the old one. A shelf of nested wooden boxes labelled COMPOUND COMPONENTS shows Tabs with Tab pieces inside. A glass case labelled ERROR BOUNDARY holds a cracked widget while the rest of the shelf is fine. A curtain labelled SUSPENSE shows a "Loading…" card in front of a box still being filled. A small doorway labelled PORTAL lets a modal panel float out to the top layer of the room.',
    caption: 'Reducers for transitions, compound components for flexible APIs, error boundaries to contain crashes, Suspense for waiting, portals for things that must escape their parent.' });

  /* --------------------------------------------------------------- 3D: re-render visualiser */
  FW3D.labs.push({
    id: 'react-rerender', lesson: 'react-perf', kicker: '3D lab · re-render visualiser', title: 'One keystroke in a search box above 1,000 rows',
    brief: 'Orders holds the filter state and renders SearchBox, Toolbar and 1,000 Row components. Follow a keystroke as written naively, with memo defeated by an inline prop, and with the fixes.',
    stats: ['Version', 'Components rendered', 'Commit time'],
    stations: [
      { id: 'key', name: 'KEYSTROKE', sub: 'filter = "an"', color: C.mustard, model: 'laptop', x: -10, z: 0 },
      { id: 'orders', name: '<Orders>', sub: 'state: filter', color: C.persimmon, model: 'box', x: -5, z: 0 },
      { id: 'search', name: '<SearchBox>', sub: 'value, onChange', color: C.lake, model: 'box', x: 0, z: -4.5 },
      { id: 'toolbar', name: '<Toolbar>', sub: 'style={{...}}', color: C.plum, model: 'box', x: 0, z: 0 },
      { id: 'rows', name: '1,000 × <Row>', sub: 'memo?', color: C.teal, model: 'stack', x: 0, z: 4.5 },
      { id: 'profiler', name: 'PROFILER', sub: 'React DevTools', color: C.rose, model: 'monitor', x: 6, z: 0 },
      { id: 'screen', name: 'SCREEN', sub: 'next paint', color: C.moss, model: 'monitor', x: 11, z: 0 }
    ],
    tracks: [['key', 'orders'], ['orders', 'search'], ['orders', 'toolbar'], ['orders', 'rows'], ['search', 'profiler'], ['toolbar', 'profiler'], ['rows', 'profiler'], ['profiler', 'screen']],
    code: [
      { f: 'Orders.jsx' },
      { id: 'n1', t: '{visible.map(o => <Row key={o.id} order={o} onSelect={id => setSel(id)} />)}' },
      { id: 'm1', t: 'const Row = memo(function Row({ order, onSelect }) { ... })' },
      { id: 'f1', t: 'const onSelect = useCallback(id => setSel(id), [])   // or: React Compiler' },
      { id: 'f2', t: 'const deferred = useDeferredValue(filter)' },
      { id: 'f3', t: '<VirtualList rows={visible} render={o => <Row ... />} />   // ~30 rows in the DOM' }
    ],
    scenarios: [
      { key: 'naive', label: 'Naive', tone: 'bad', item: 'keystroke "n"', bad: ['n1'], steps: [
        { at: 'key', pk: 'req', title: 'A keystroke', text: 'The user types "n". SearchBox calls onChange, Orders sets its filter state.' },
        { at: 'orders', pk: 'req', tag: 'render', title: 'Orders re-renders', text: 'Its state changed, so React calls Orders again.', lines: ['n1'] },
        { at: 'rows', pk: 'warn', tag: '1,000 renders', title: 'Every child renders again', text: 'Children render with their parent by default: SearchBox, Toolbar and all 1,000 Rows.' },
        { at: 'profiler', pk: 'stuck', tag: '1,002 components · 140 ms', title: 'The Profiler shows the cost', text: 'The commit took 140 ms and rendered 1,002 components, almost all of them unchanged rows.',
          pop: { kind: 'red', t: 'Flow broken: 140 ms commit per keystroke, input lags', p: 'Interaction to Next Paint should stay under 200 ms in total, and each keystroke here blocks the main thread for 140 ms. Make rows skip work they do not need (memo with stable props, or the React Compiler), defer the filter, and virtualise.', fix: 'fixed', fixStep: 0 } }
      ] },
      { key: 'defeated', label: 'memo, but an inline callback', tone: 'warn', item: 'keystroke "n"', steps: [
        { at: 'rows', pk: 'warn', tag: 'memo(Row)', title: 'Rows are wrapped in memo', text: 'Someone added memo to Row. Surely they skip now?', lines: ['m1'] },
        { at: 'orders', pk: 'warn', title: 'But onSelect is a new function every render', text: 'id => setSel(id) is created inside render, so Object.is(old, new) is false for every row.', lines: ['n1'] },
        { at: 'profiler', pk: 'warn', tag: 'still 1,002 renders', result: 'no improvement', title: 'memo compares, then renders anyway', text: 'Every Row compares its props, finds a new onSelect, and renders anyway.',
          pop: { kind: 'warn', t: 'memo defeated by an unstable prop', p: 'Each Row now does a shallow comparison AND a render. Keep props stable with useCallback/useMemo, or let the React Compiler do it.', fix: 'fixed', fixStep: 0 } }
      ] },
      { key: 'fixed', label: 'Stable props, deferred, virtualised', tone: 'ok', item: 'keystroke "n"', steps: [
        { at: 'orders', pk: 'req', title: 'Stable callback', text: 'onSelect is memoised once (or the compiler does it), so memo(Row) can actually skip.', lines: ['f1'] },
        { at: 'search', pk: 'res', tag: 'urgent', title: 'The input updates first', text: 'useDeferredValue lets the text box render immediately with the new letter; the list update follows when the browser is free.', lines: ['f2'] },
        { at: 'rows', pk: 'res', tag: '30 rows in the DOM', title: 'Only visible rows exist', text: 'A virtual list renders about 30 rows; unchanged ones skip via memo.', lines: ['f3'] },
        { at: 'screen', pk: 'res', tag: '~4 ms', result: '40 components, 4 ms', title: 'Smooth typing', text: 'The Profiler shows a few dozen components and single-digit milliseconds per commit.' }
      ] }
    ]
  });

  /* --------------------------------------------------------------- workflow: lifting state up */
  FWFLOW.labs.push({
    id: 'lift-state', lesson: 'react-props', kicker: 'Workflow · lifting state up', title: 'Filters and Results must agree',
    brief: 'The selected category starts inside Filters, so Results cannot see it. Move it to their common parent and follow one click.',
    w: 900, h: 330,
    nodes: [
      { id: 'shop', x: 350, y: 20, w: 200, h: 64, label: '<Shop>', sub: 'state: category', color: '#d9622b' },
      { id: 'filters', x: 120, y: 200, w: 200, h: 64, label: '<Filters>', sub: 'value, onChange', color: '#3f7fb3' },
      { id: 'results', x: 580, y: 200, w: 200, h: 64, label: '<Results>', sub: 'category', color: '#17807a' },
      { id: 'click', x: 20, y: 40, w: 150, h: 50, label: 'User clicks', sub: '"kitchen"', color: '#d99a12', shape: 'pill' },
      { id: 'dom', x: 730, y: 40, w: 150, h: 50, label: 'Screen', sub: '2 products', color: '#5f8a2e', shape: 'doc' }
    ],
    edges: [
      { from: 'shop', to: 'filters', label: 'value', bend: 0.15 }, { from: 'filters', to: 'shop', label: 'onChange', bend: 0.15, dashed: true }, { from: 'shop', to: 'results', label: 'category' },
      { from: 'click', to: 'filters' }, { from: 'results', to: 'dom' }
    ],
    steps: [
      { title: 'The problem', text: 'If Filters keeps the category in its own useState, Results has no way to read it. Siblings cannot see each other\'s state.', on: ['filters', 'results'], bad: ['results'] },
      { title: 'Lift it to the common parent', text: 'Shop now owns const [category, setCategory] = useState("all").', on: ['shop'] },
      { title: 'Props down', text: 'Shop passes value={category} to Filters and category={category} to Results.', on: ['shop', 'filters', 'results'], go: [['shop', 'filters'], ['shop', 'results']] },
      { title: 'A click', text: 'The user clicks "kitchen" in Filters.', on: ['click', 'filters'], go: [['click', 'filters']] },
      { title: 'Event up', text: 'Filters cannot change the category itself. It calls onChange("kitchen"), which is Shop\'s setCategory.', on: ['filters', 'shop'], go: [['filters', 'shop']] },
      { title: 'One render, both agree', text: 'Shop re-renders with the new category; both children get it as a prop in the same render, so they can never disagree.', on: ['shop', 'filters', 'results', 'dom'], go: [['shop', 'results'], ['results', 'dom']] }
    ]
  });
})();
