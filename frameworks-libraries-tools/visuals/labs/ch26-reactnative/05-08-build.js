// 26.5 to 26.8 · take a screen apart, boxes inside boxes, the shelf that recycles, and who gets the finger
(function () {
  var C = FW3D.C;
  FWMAP.apart({ lesson: 'rn-components', after: 'How it works', name: 'rn-take-apart', title: 'Take a screen apart', what: 'component',
    parts: {
      screen: ['View', 'The whole screen: three parts, one below the other, with 16 points between them.', '<View style={{ gap: 16 }}>'],
      photo: ['View', 'The place for the photo. The badge inside it is positioned relative to this box.', '  <View>'],
      img: ['Image', 'The photo. It comes from the internet, so it has a size.', '    <Image source={{ uri }} style={{ height: 150 }} />'],
      badge: ['Text', 'position: \'absolute\' lifts it out of the row and puts it into the corner.', '    <Text style={s.badge}>New</Text>'],
      info: ['View', 'A row: the texts on the left, the price on the right.', '  <View style={{ flexDirection: \'row\', gap: 8 }}>'],
      names: ['View', 'The name above the subtitle. flex: 1 gives it all the width that the price leaves.', '    <View style={{ flex: 1 }}>'],
      name: ['Text', 'A heading is a Text too. The role "header" says so to screen readers.', '      <Text accessibilityRole="header" style={s.title}>Croissant</Text>'],
      sub: ['Text', 'numberOfLines cuts a long text off with "…".', '      <Text numberOfLines={1}>Butter, 24 hours</Text>'],
      price: ['Text', 'The price. The curly brackets hold JavaScript.', '    <Text>£{price.toFixed(2)}</Text>'],
      button: ['Pressable', 'Everything that can be tapped. It has no look of its own.', '  <Pressable accessibilityRole="button" onPress={add}>'],
      label: ['Text', 'Also the words on a button need a Text.', '    <Text>Add to basket</Text>']
    },
    close: { badge: '  </View>', sub: '    </View>', price: '  </View>', label: '  </Pressable></View>' },
    screen: '<div class="sw-ap" data-p="screen"><div data-p="photo" class="sw-ap-photo"><span data-p="img">🥐</span><b data-p="badge">New</b></div><div data-p="info" class="sw-ap-info"><div data-p="names" style="flex:2"><b data-p="name">Croissant</b><small data-p="sub">Butter, 24 hours</small></div><span data-p="price">£2.40</span></div><div data-p="button" class="sw-ap-btn"><span data-p="label" style="padding:0 8px">Add to basket</span></div></div>' });

  FW3D.labs.push({
    id: 'rn-boxes-3d', lesson: 'rn-layout', after: 'How it works', kicker: '3D lab · boxes inside boxes', title: 'How high may you be?',
    brief: 'The order page, box by box. Follow the question "how high may you be?" down and the answers up. Then break the chain by leaving out one flex: 1.',
    stats: ['Box', 'Now at', 'Height'],
    stations: [
      { id: 'screen', name: 'SCREEN', sub: '700 points high', color: C.lake, model: 'phone', x: -12, z: 0 },
      { id: 'page', name: 'PAGE', sub: 'the View around all', color: C.oak, model: 'crate', x: -5, z: 0 },
      { id: 'head', name: 'HEADER', sub: 'as high as its text', color: C.mustard, model: 'sign', x: 3, z: -6 },
      { id: 'list', name: 'LIST', sub: 'flex: 1', color: C.teal, model: 'shelf', x: 4, z: 0 },
      { id: 'bar', name: 'PAY BAR', sub: 'plus the safe area', color: C.persimmon, model: 'box', x: 3, z: 6 },
      { id: 'yoga', name: 'YOGA', sub: 'does the sums', color: C.plum, model: 'scale', x: 11, z: 0 }
    ],
    tracks: [['screen', 'page'], ['page', 'head'], ['page', 'list'], ['page', 'bar'], ['head', 'yoga'], ['list', 'yoga'], ['bar', 'yoga']],
    code: [{ f: 'order.tsx' }, { id: 'a', t: '<View style={{ flex: 1 }}>' }, { id: 'x', t: '<View style={{ padding: 0 }}>' }, { id: 'b', t: '  <Text style={s.header}>Your order</Text>' }, { id: 'c', t: '  <FlatList style={{ flex: 1 }} … />' }, { id: 'd', t: '  <View style={s.bar}>…</View>' }, { id: 'e', t: '</View>' }],
    scenarios: [
      { key: 'ok', label: 'The chain is closed', tone: 'ok', item: 'Page', steps: [
        { at: 'screen', pk: 'req', tag: '700 for you', result: '700', title: 'The screen offers 700 points', text: 'It cannot be higher.' },
        { at: 'page', pk: 'req', tag: 'flex: 1', result: '700', title: 'The page takes all of it', text: 'flex: 1 means: I take what is left. Here, that is everything.', lines: ['a'] },
        { at: 'head', pk: 'res', tag: 'I need 90', result: '90', title: 'The header says what it needs', text: 'It has no flex, so it is as high as its text and its padding.', lines: ['b'] },
        { at: 'bar', pk: 'res', tag: 'I need 100', result: '100', title: 'The bar too', text: '72 for its content, and 28 for the safe area at the bottom.', lines: ['d'] },
        { at: 'yoga', pk: 'req', tag: '700 − 190', result: '510', title: 'Yoga does the sum', text: '510 points are left. They go to everybody with flex.' },
        { at: 'list', pk: 'res', tag: '510 high', result: '510', title: 'The list gets the rest', text: 'It knows its height, so it can scroll. The bar stays at the bottom.', lines: ['c'] } ] },
      { key: 'text', label: 'With very large text', tone: 'ok', item: 'Page', steps: [
        { at: 'head', pk: 'req', tag: 'I need 150', result: '150', title: 'The header grows', text: 'The text is twice as large.', lines: ['b'] },
        { at: 'bar', pk: 'req', tag: 'I need 140', result: '140', title: 'The bar grows too', text: 'It has padding, and no fixed height.', lines: ['d'] },
        { at: 'yoga', pk: 'req', tag: '700 − 290', result: '410', title: 'Less is left', text: 'Now 410 points.' },
        { at: 'list', pk: 'res', tag: '410 high', result: '410', title: 'The list gives way', text: 'It shows fewer rows and scrolls. Nothing is cut off.', lines: ['c'] } ] },
      { key: 'broken', label: 'One flex: 1 is missing', tone: 'bad', item: 'Page', bad: ['x'], steps: [
        { at: 'screen', pk: 'req', tag: '700 for you', result: '700', title: 'The same screen', text: '700 points are there.' },
        { at: 'page', pk: 'warn', tag: 'no flex', result: '?', title: 'The page does not take them', text: 'Without flex, it is as high as its children. So it asks them.', lines: ['x'] },
        { at: 'list', pk: 'stuck', tag: 'rest of what?', result: '0', title: 'The list asks back', text: '"I take what is left." But nothing is fixed from which something could be left.', lines: ['c'],
          pop: { kind: 'red', t: 'Flow broken: a list with height 0', p: 'You see no list and no error. Go from the list up to the screen: every box on the way needs flex: 1.', fix: 'ok' } } ] }
    ]
  });

  FW3D.labs.push({
    id: 'rn-shelf-3d', lesson: 'rn-lists', after: 'How it works', kicker: '3D lab · the shelf that recycles', title: '500 breads, 12 boxes',
    brief: 'Somebody scrolls through 500 breads. Watch one box of the shelf with each kind of list. In the last one, a heart stays in the box when the bread changes.',
    stats: ['List', 'Now at', 'Rows built'],
    stations: [
      { id: 'data', name: 'DATA', sub: '500 breads', color: C.oak, model: 'stack', x: -12, z: 0 },
      { id: 'bench', name: 'WORKBENCH', sub: 'renderItem', color: C.mustard, model: 'bench', x: -5, z: 0 },
      { id: 'top', name: 'ABOVE THE SCREEN', sub: 'scrolled away', color: C.walnut, model: 'crate', x: 3, z: -6 },
      { id: 'glass', name: 'ON THE SCREEN', sub: '8 rows fit', color: C.lake, model: 'phone', x: 4, z: 0 },
      { id: 'below', name: 'BELOW THE SCREEN', sub: 'soon visible', color: C.teal, model: 'shelf', x: 3, z: 6 },
      { id: 'mem', name: 'MEMORY', sub: 'of the phone', color: C.rose, model: 'drum', x: 12, z: 0 }
    ],
    tracks: [['data', 'bench'], ['bench', 'glass'], ['bench', 'below'], ['glass', 'top'], ['below', 'glass'], ['glass', 'mem']],
    code: [{ f: 'menu.tsx' }, { id: 'map', t: '<ScrollView>{breads.map(b => <Row bread={b} />)}</ScrollView>' }, { id: 'flat', t: '<FlatList data={breads} renderItem={…} />' }, { id: 'flash', t: '<FlashList data={breads} renderItem={…} />' }, { id: 'st', t: 'const [liked, setLiked] = useState(false)  // in Row' }, { id: 'rs', t: 'const [liked, setLiked] = useRecyclingState(false, [bread.id])' }],
    scenarios: [
      { key: 'flash', label: 'FlashList', tone: 'ok', item: 'FlashList', steps: [
        { at: 'data', pk: 'req', tag: '500 breads', result: '0', title: 'The data is only a list of facts', text: 'It costs nearly nothing.', lines: ['flash'] },
        { at: 'bench', pk: 'req', tag: 'build 12', result: '12', title: 'Twelve boxes are built', text: 'Eight for the screen and four as a reserve.' },
        { at: 'glass', pk: 'res', tag: 'visible', result: '12', title: 'The screen is full', text: 'The page opens at once.' },
        { at: 'top', pk: 'req', tag: 'box 1 leaves', result: '12', title: 'A box leaves at the top', text: 'Somebody scrolls. The croissant is out of sight.' },
        { at: 'below', pk: 'res', tag: 'now: bread 13', result: '12', title: 'The same box, new bread', text: 'It is taken to the bottom and filled again. That is much less work than building one.' },
        { at: 'mem', pk: 'res', tag: 'still 12', result: '12', title: 'After 500 breads', text: 'There are still twelve boxes.' } ] },
      { key: 'flat', label: 'FlatList', tone: 'ok', item: 'FlatList', steps: [
        { at: 'bench', pk: 'req', tag: 'build 10', result: '10', title: 'First ten rows', text: 'Then more in the background, up to a few screens in each direction.', lines: ['flat'] },
        { at: 'below', pk: 'req', tag: 'new row', result: '60', title: 'Each new row is built', text: 'If you scroll very fast, you see empty space for a moment.' },
        { at: 'top', pk: 'res', tag: 'far away: gone', result: '60', title: 'Rows far away are thrown away', text: 'If you scroll back, they are built once more.' } ] },
      { key: 'map', label: 'map in a ScrollView', tone: 'bad', item: 'ScrollView', bad: ['map'], steps: [
        { at: 'data', pk: 'req', tag: '500 breads', result: '0', title: 'The same data', text: 'map makes a row out of each bread.', lines: ['map'] },
        { at: 'bench', pk: 'warn', tag: 'build 500', result: '500', title: 'Everything at once', text: 'Nobody can see 492 of them.' },
        { at: 'mem', pk: 'stuck', tag: '500 photos', result: '500', title: 'All photos are unpacked', text: 'The page opens after seconds, and an old phone gives up.', pop: { kind: 'red', t: 'Flow broken: out of memory', p: 'The system closes the app. Use FlatList or FlashList. They build only what is near the screen.', fix: 'flash' } } ] },
      { key: 'heart', label: 'The heart that stays', tone: 'warn', item: 'FlashList', bad: ['st'], steps: [
        { at: 'glass', pk: 'req', tag: '❤️ croissant', result: '12', title: 'You like the croissant', text: 'The row remembers it with useState.', lines: ['st'] },
        { at: 'top', pk: 'req', tag: 'box 1 leaves', result: '12', title: 'The box leaves', text: 'With the heart in it.' },
        { at: 'below', pk: 'warn', tag: '❤️ bread 13?', result: '12', title: 'New bread, old heart', text: 'The box is the same, and so is its memory.', lines: ['rs'], pop: { kind: 'warn', t: 'Bread 13 has a heart that nobody gave', p: 'Keep the hearts in your data, by id. Or use useRecyclingState, which starts again when the id changes.', fix: 'flash' } } ] }
    ]
  });

  FWFLOW.labs.push({
    id: 'rn-finger-flow', lesson: 'rn-forms', after: 'Under the hood', kicker: 'Step by step · one finger, three candidates', title: 'Who gets the finger?',
    brief: 'A finger goes down on a bread in a scrolling list. The row can be tapped and swiped, and the list wants to scroll. Follow how the phone decides, and what happens when a rule is missing.',
    w: 900, h: 400,
    nodes: [
      { id: 'finger', x: 20, y: 165, w: 150, h: 66, label: 'Finger goes down', sub: 'on "Rye loaf"', color: '#7a4a8c', shape: 'pill' },
      { id: 'wait', x: 235, y: 165, w: 160, h: 66, label: 'Wait and watch', sub: 'the first 15 points', color: '#b07a12' },
      { id: 'tap', x: 480, y: 30, w: 170, h: 66, label: 'Tap', sub: 'it did not move', color: '#17807a' },
      { id: 'swipe', x: 480, y: 165, w: 170, h: 66, label: 'Swipe', sub: 'to the side', color: '#c0522e' },
      { id: 'scroll', x: 480, y: 300, w: 170, h: 66, label: 'Scroll', sub: 'up or down', color: '#3f7ea6' },
      { id: 'ui', x: 710, y: 165, w: 170, h: 66, label: 'UI thread', sub: 'moves the row', color: '#6f7f3a' },
      { id: 'js', x: 710, y: 30, w: 170, h: 66, label: 'Your JavaScript', sub: 'changes the basket', color: '#a8495a' }
    ],
    edges: [{ from: 'finger', to: 'wait' }, { from: 'wait', to: 'tap' }, { from: 'wait', to: 'swipe' }, { from: 'wait', to: 'scroll' }, { from: 'swipe', to: 'ui' }, { from: 'ui', to: 'js', label: 'scheduleOnRN' }, { from: 'tap', to: 'js' }],
    steps: [
      { title: 'A finger goes down', text: 'Three of them are interested: the tap, the swipe and the list. Nobody can know yet what the person wants.', on: ['finger', 'wait'], go: [['finger', 'wait']] },
      { title: 'It goes up again at once', text: 'It moved less than a few points, so it was a tap. onPress runs in your JavaScript.', on: ['wait', 'tap', 'js'], go: [['wait', 'tap'], ['tap', 'js']] },
      { title: 'It moves up', text: 'More up than to the side: the list takes over and scrolls. The other two are cancelled.', on: ['wait', 'scroll'], go: [['wait', 'scroll']] },
      { title: 'It moves 15 points to the left', text: 'activeOffsetX: [-15, 15] is reached. From now on, the finger belongs to the swipe, and the list stands still.', on: ['wait', 'swipe'], go: [['wait', 'swipe']] },
      { title: 'The row follows the finger', text: 'onUpdate runs on the UI thread, once per picture. So the row sticks to the finger even if your JavaScript is busy.', on: ['swipe', 'ui'], go: [['swipe', 'ui']] },
      { title: 'Let go', text: 'Far enough? Then the row flies away, and scheduleOnRN asks your JavaScript to take the bread out of the basket. If not, it springs back.', on: ['ui', 'js'], go: [['ui', 'js']] },
      { title: 'Without activeOffsetX', text: 'The swipe takes every small movement, also up and down. People try to scroll, and the row wobbles in place of that.', on: ['swipe'], bad: ['scroll'], go: [['wait', 'swipe']] }
    ]
  });
})();
