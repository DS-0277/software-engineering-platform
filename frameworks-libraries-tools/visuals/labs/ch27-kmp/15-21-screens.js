// 27.15 to 27.21 · a link opens a screen, native windows in a shared wall, one wish for two cameras, one project for many devices
(function () {
  var C = FW3D.C;

  /* --------------------------------------------------------------- 27.17 a link opens a screen */
  FWFLOW.labs.push({
    id: 'km-link-flow', lesson: 'km-nav', after: 'In real tools', kicker: 'Step by step · a link from a chat', title: 'From a tap on a link to the right screen',
    brief: 'A friend sends a link to a bread. Two phones, two doors, one function. Watch how the list of screens is made, and what goes wrong if it has only one entry.',
    w: 900, h: 430,
    nodes: [
      { id: 'link', x: 15, y: 175, w: 165, h: 74, label: 'The link', sub: '/buns/rye', color: '#6a4a30', shape: 'doc' },
      { id: 'ios', x: 240, y: 50, w: 165, h: 74, label: 'iPhone door', sub: '.onOpenURL', color: '#3f7ea6' },
      { id: 'and', x: 240, y: 300, w: 165, h: 74, label: 'Android door', sub: 'intent.data', color: '#5f8a2e' },
      { id: 'open', x: 465, y: 175, w: 165, h: 74, label: 'open(link)', sub: 'shared Kotlin', color: '#c0522e' },
      { id: 'list', x: 700, y: 175, w: 185, h: 74, label: 'Back stack', sub: 'Menu, Detail("rye")', color: '#7a4a8c', shape: 'pill' },
      { id: 'scr', x: 700, y: 320, w: 185, h: 74, label: 'NavDisplay', sub: 'shows the last one', color: '#17807a' },
      { id: 'no', x: 700, y: 30, w: 185, h: 74, label: 'Unknown link', sub: 'Menu', color: '#a8495a' }
    ],
    edges: [{ from: 'link', to: 'ios' }, { from: 'link', to: 'and' }, { from: 'ios', to: 'open' }, { from: 'and', to: 'open' }, { from: 'open', to: 'list' }, { from: 'open', to: 'no' }, { from: 'list', to: 'scr' }],
    steps: [
      { title: 'Somebody taps the link', text: 'The phone knows from your website that this address belongs to the bakery app.', on: ['link'] },
      { title: 'Each phone has its own door', text: 'SwiftUI gives a URL, Android gives an Intent. Both doors do only one thing: they pass the text on.', on: ['ios', 'and'], go: [['link', 'ios'], ['link', 'and']] },
      { title: 'One function reads it', text: 'It checks the website, the path and the id. Everything here can be tested without a phone.', on: ['open'], go: [['ios', 'open'], ['and', 'open']] },
      { title: 'The whole way is built', text: 'Not only the bread, but the menu under it too.', on: ['open', 'list'], go: [['open', 'list']] },
      { title: 'The screen appears', text: 'NavDisplay shows the last entry. Back removes it, and the menu is there.', on: ['list', 'scr'], go: [['list', 'scr']] },
      { title: 'A link that nobody knows', text: 'Another website, or a bread from last year: the menu opens. No error, no empty page.', on: ['open', 'no'], go: [['open', 'no']] },
      { title: 'Broken: only one entry', text: 'With Detail("rye") alone there is nothing under it. Back closes the app, or does nothing at all.', on: ['scr'], bad: ['list'] }
    ]
  });

  /* --------------------------------------------------------------- 27.18 windows in a wall */
  FW3D.labs.push({
    id: 'km-windows-3d', lesson: 'km-mixing', after: 'How it works', kicker: '3D lab · mixing', title: 'A window in the wall',
    brief: 'Compose paints the wall. Through a window you see Apple\'s real map. Follow a new shop into the map and a tapped pin back out. Then turn it round, and see how a map can be lost.',
    stats: ['What moves', 'Now at', 'Result'],
    stations: [
      { id: 'vm', name: 'VIEW MODEL', sub: 'shared state', color: C.persimmon, model: 'crate', x: -13, z: 0 },
      { id: 'page', name: 'SHARED PAGE', sub: 'Compose', color: C.plum, model: 'bench', x: -6, z: 0 },
      { id: 'win', name: 'UIKitView', sub: 'the window', color: C.mustard, model: 'gate', x: 1, z: 0 },
      { id: 'map', name: 'APPLE\'S MAP', sub: 'MKMapView', color: C.lake, model: 'monitor', x: 8, z: 0 },
      { id: 'swift', name: 'SWIFTUI APP', sub: 'tabs and bars', color: C.teal, model: 'phone', x: 1, z: 7 },
      { id: 'cvc', name: 'ComposeUIViewController', sub: 'the other window', color: C.rose, model: 'gate', x: -6, z: 7 }
    ],
    tracks: [['vm', 'page'], ['page', 'win'], ['win', 'map'], ['page', 'cvc'], ['cvc', 'swift']],
    code: [{ f: 'iosMain/ShopMap.kt' }, { id: 'f', t: 'factory = { MKMapView() }' }, { id: 'u', t: 'update = { map -> map.show(shop) }' }, { id: 'w', t: 'update = { MKMapView().show(shop) }' }, { f: 'iosMain/Screens.kt' }, { id: 'c', t: 'ComposeUIViewController { RecipesScreen(onOpen) }' }],
    scenarios: [
      { key: 'in', label: 'Choose a shop', tone: 'ok', item: 'a shop', steps: [
        { at: 'vm', pk: 'req', tag: 'station', result: 'chosen', title: 'A tap in the list', text: 'The shared ViewModel stores: the shop at the station is chosen.' },
        { at: 'page', pk: 'req', tag: 'shop', result: 'new state', title: 'The page is drawn again', text: 'The list marks the row. The map gets the shop as a value.' },
        { at: 'win', pk: 'req', tag: 'update', result: 'the same map', title: 'The window passes it on', text: 'factory ran only once, at the start. Now only update runs.', lines: ['u'] },
        { at: 'map', pk: 'res', tag: 'moved', result: 'the map flies', title: 'Apple\'s map moves', text: 'With all that a map user knows: two fingers, 3D, public transport.' } ] },
      { key: 'out', label: 'Tap a pin', tone: 'ok', item: 'a tap', steps: [
        { at: 'map', pk: 'req', tag: 'tap', result: 'a pin', title: 'A finger on the map', text: 'Compose has waited for 150 milliseconds. The finger did not scroll, so the map gets it.' },
        { at: 'win', pk: 'req', tag: '"harbour"', result: 'an id', title: 'Only the id comes out', text: 'onChoose("harbour"). No map object, no coordinates.' },
        { at: 'vm', pk: 'res', tag: 'harbour', result: 'chosen', title: 'Shared code decides', text: 'The list scrolls to the right row. On Android, exactly the same happens.' } ] },
      { key: 'round', label: 'The other way round', tone: 'ok', item: 'a page', steps: [
        { at: 'swift', pk: 'req', tag: 'Recipes', result: 'a tab', title: 'A SwiftUI app', text: 'It owns the tabs and the glass bars.' },
        { at: 'cvc', pk: 'req', tag: 'open', result: 'a window', title: 'A window to Compose', text: 'For SwiftUI, it is an ordinary view controller.', lines: ['c'] },
        { at: 'page', pk: 'res', tag: 'drawn', result: 'shared page', title: 'The shared page inside', text: 'The content comes from Kotlin, and the frame from Apple.' } ] },
      { key: 'lost', label: 'A new map each time', tone: 'bad', item: 'a letter', bad: ['w'], steps: [
        { at: 'page', pk: 'req', tag: 'typing…', result: 'new state', title: 'The customer searches', text: 'Every letter draws the page again.' },
        { at: 'win', pk: 'warn', tag: 'update', result: 'a new map', title: 'update makes a map', text: 'Somebody put MKMapView() into the wrong place.', lines: ['w'] },
        { at: 'map', pk: 'stuck', tag: 'where?', result: 'nothing moves', title: 'The wrong map has moved', text: 'The new map was told about the shop, but it hangs in no window. The visible one knows nothing.', lines: ['w'], pop: { kind: 'red', t: 'Flow broken: the map does not react', p: 'factory makes the view, once. update only changes the view that it is given.', fix: 'in' } } ] }
    ]
  });

  /* --------------------------------------------------------------- 27.20 one wish, two cameras */
  FWFLOW.labs.push({
    id: 'km-voucher-flow', lesson: 'km-device', after: 'Worked example', kicker: 'Step by step · one feature, two platforms', title: 'Scan a voucher',
    brief: 'The question and the answer are shared. Only the machine in the middle is native. Follow a good code, and then a person who says no.',
    w: 900, h: 440,
    nodes: [
      { id: 'btn', x: 15, y: 180, w: 150, h: 74, label: '"Scan"', sub: 'a tap', color: '#6a4a30', shape: 'pill' },
      { id: 'svc', x: 215, y: 180, w: 170, h: 74, label: 'VoucherService', sub: 'shared', color: '#c0522e' },
      { id: 'ios', x: 455, y: 40, w: 180, h: 74, label: 'iPhone machine', sub: 'AVFoundation', color: '#3f7ea6' },
      { id: 'and', x: 455, y: 180, w: 180, h: 74, label: 'Android machine', sub: 'CameraX + ML Kit', color: '#5f8a2e' },
      { id: 'fake', x: 455, y: 320, w: 180, h: 74, label: 'Fake', sub: 'simulator, tests', color: '#8a7550' },
      { id: 'res', x: 705, y: 100, w: 180, h: 74, label: 'ScanResult', sub: 'Found, Cancelled…', color: '#7a4a8c', shape: 'pill' },
      { id: 'api', x: 705, y: 290, w: 180, h: 74, label: 'Server', sub: 'is it valid?', color: '#17807a', shape: 'drum' }
    ],
    edges: [{ from: 'btn', to: 'svc' }, { from: 'svc', to: 'ios' }, { from: 'svc', to: 'and' }, { from: 'svc', to: 'fake' }, { from: 'ios', to: 'res' }, { from: 'and', to: 'res' }, { from: 'fake', to: 'res' }, { from: 'res', to: 'api' }],
    steps: [
      { title: 'A tap on "Scan"', text: 'Only now does the app need the camera. So only now does it ask for it.', on: ['btn', 'svc'], go: [['btn', 'svc']] },
      { title: 'The question goes out', text: 'scanner.scan() says: "Give me a code." The service does not know which phone it is on.', on: ['svc', 'ios', 'and'], go: [['svc', 'ios'], ['svc', 'and']] },
      { title: 'The machine works', text: 'Permission, live picture, finding the code: all of this is native, and all of it stays in there.', on: ['ios', 'and'] },
      { title: 'One kind of answer', text: 'Found("bread10 "). From here on, nobody can see which camera it was.', on: ['ios', 'and', 'res'], go: [['ios', 'res'], ['and', 'res']] },
      { title: 'Shared rules again', text: 'Tidy up the code, ask the server, show 10 % off. Tested once, right twice.', on: ['res', 'api'], go: [['res', 'api']] },
      { title: 'In the simulator', text: 'There is no camera here. The fake says Found("BREAD10") at once, and you can work on the screen.', on: ['svc', 'fake', 'res'], go: [['svc', 'fake'], ['fake', 'res']] },
      { title: 'The person says no', text: 'NotAllowed is an answer like any other. The app explains, and offers a field to type in the code.', on: ['res', 'svc'] },
      { title: 'Broken: the answer is only true or false', text: 'false could mean cancelled, forbidden or broken. The app shows "Something went wrong" to somebody who only changed their mind.', on: ['svc'], bad: ['res'] }
    ]
  });

  /* --------------------------------------------------------------- 27.21 many devices */
  FW3D.labs.push({
    id: 'km-devices-3d', lesson: 'km-platforms', after: 'How it works', kicker: '3D lab · one project, many devices', title: 'A new order for everybody',
    brief: 'The shared core stands in the middle. Around it are the devices of the bakery, each with the screen that suits it. Send an order round, then add a field and forget the old apps.',
    stats: ['On its way', 'Now at', 'Result'],
    stations: [
      { id: 'core', name: 'SHARED CORE', sub: 'OrderDto, rules', color: C.persimmon, model: 'crate', x: 0, z: 0 },
      { id: 'phone', name: 'PHONES', sub: 'Compose or SwiftUI', color: C.lake, model: 'phone', x: -11, z: -4 },
      { id: 'server', name: 'SERVER', sub: 'Ktor', color: C.walnut, model: 'server', x: 0, z: -8 },
      { id: 'desk', name: 'OFFICE', sub: 'Compose for desktop', color: C.moss, model: 'monitor', x: 11, z: -4 },
      { id: 'web', name: 'WEB', sub: 'WebAssembly', color: C.rose, model: 'laptop', x: 9, z: 7 },
      { id: 'watch', name: 'WATCH', sub: 'SwiftUI, shared logic', color: C.teal, model: 'sign', x: -9, z: 7 }
    ],
    tracks: [['core', 'phone'], ['core', 'server'], ['core', 'desk'], ['core', 'web'], ['core', 'watch'], ['phone', 'server'], ['server', 'desk']],
    code: [{ f: 'core/OrderDto.kt' }, { id: 'o', t: '@Serializable data class OrderDto(' }, { id: 'n', t: '    val number: Int,' }, { id: 'g', t: '    val gift: Boolean = false,   // new, old apps do not send it' }, { id: 'b', t: '    val gift: Boolean,           // new' }, { f: 'server/Application.kt' }, { id: 'r', t: 'val order = call.receive<OrderDto>()' }],
    scenarios: [
      { key: 'order', label: 'An order goes round', tone: 'ok', item: 'no. 1042', steps: [
        { at: 'phone', pk: 'req', tag: 'no. 1042', result: 'sent', title: 'A customer orders', text: 'The app makes an OrderDto and sends it as JSON.', lines: ['o', 'n'] },
        { at: 'server', pk: 'req', tag: 'JSON', result: 'understood', title: 'The server reads it', text: 'With the same class, from the same module. No second description that could be different.', lines: ['r'] },
        { at: 'desk', pk: 'res', tag: 'pack it', result: 'on the screen', title: 'It appears in the office', text: 'The desktop app shows three columns, and an arrow key goes to the next order.' },
        { at: 'watch', pk: 'res', tag: 'ready 7:10', result: 'on the wrist', title: 'And on a watch', text: 'The screen is SwiftUI. The time was calculated by the shared rule.' } ] },
      { key: 'web', label: 'The page for the web', tone: 'ok', item: 'the app', steps: [
        { at: 'core', pk: 'req', tag: 'wasmJs', result: 'a new target', title: 'One more target', text: 'The rules and the shared screens are already there.' },
        { at: 'web', pk: 'warn', tag: 'some MB', result: 'a canvas', title: 'It works, with a price', text: 'Some megabytes to load, and no text for search engines. Good for the admin page, not for the shop window.' },
        { at: 'phone', pk: 'res', tag: 'unchanged', result: 'safe', title: 'The phones do not notice', text: 'A new target changes nothing for the others, except the time for building in CI.' } ] },
      { key: 'field', label: 'A new field, well done', tone: 'ok', item: 'gift', steps: [
        { at: 'core', pk: 'req', tag: '+ gift', result: 'added', title: '"Is it a gift?"', text: 'The new field has a default value.', lines: ['g'] },
        { at: 'server', pk: 'req', tag: 'gift = false', result: 'accepted', title: 'An old app sends an order', text: 'gift is missing in its JSON, so the server takes false.', lines: ['g', 'r'] },
        { at: 'desk', pk: 'res', tag: 'pack it', result: 'as always', title: 'Everybody is served', text: 'New apps can send gifts, and old ones go on as before.' } ] },
      { key: 'bad', label: 'The old apps are forgotten', tone: 'bad', item: 'gift', bad: ['b'], steps: [
        { at: 'core', pk: 'req', tag: '+ gift', result: 'added', title: 'The same field, without a default', text: 'It builds. All tests of the new version pass.', lines: ['b'] },
        { at: 'phone', pk: 'req', tag: 'no. 1043', result: 'sent', title: 'A phone with the old app', text: 'Half of the customers have not updated yet.' },
        { at: 'server', pk: 'stuck', tag: 'gift?', result: '400', title: 'The server says no', text: 'Field \'gift\' is required, but it was missing.', lines: ['b', 'r'], pop: { kind: 'red', t: 'Flow broken: old apps can\'t order any more', p: 'Sharing the class does not update the phones of your customers. New fields need a default value.', fix: 'field' } } ] }
    ]
  });
})();
