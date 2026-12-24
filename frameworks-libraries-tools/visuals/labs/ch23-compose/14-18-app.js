// 23.14 to 23.18 · request to screen, the house with three floors, the pantry, the bridge between old and new
(function () {
  var C = FW3D.C;

  FWFLOW.labs.push({
    id: 'an-request-flow', lesson: 'androiddata', after: 'How it works', kicker: 'Workflow · one request', title: 'From the server to eight rows',
    brief: 'The menu page opens. Follow the request out to the server and the answer back in. The last steps show three things that go wrong, and who notices them.',
    w: 960, h: 420,
    nodes: [
      { id: 'screen', x: 15, y: 60, w: 150, h: 66, label: 'MenuScreen', sub: 'shows a state', color: '#d9622b' },
      { id: 'vm', x: 225, y: 60, w: 150, h: 66, label: 'MenuViewModel', sub: 'viewModelScope', color: '#17807a' },
      { id: 'repo', x: 435, y: 60, w: 150, h: 66, label: 'Repository', sub: 'Dto to Product', color: '#7a4b78' },
      { id: 'api', x: 645, y: 60, w: 130, h: 66, label: 'Retrofit', sub: 'BakeryApi', color: '#5f8a2e' },
      { id: 'server', x: 815, y: 190, w: 130, h: 66, label: 'Server', sub: 'GET /menu', color: '#5a3f2a', shape: 'cloud' },
      { id: 'json', x: 645, y: 320, w: 130, h: 66, label: 'JSON', sub: 'text', color: '#3f7fb3' },
      { id: 'dto', x: 435, y: 320, w: 150, h: 66, label: 'ProductDto', sub: 'price_pence: 240', color: '#d99a12' },
      { id: 'state', x: 120, y: 320, w: 170, h: 66, label: 'MenuUiState', sub: 'Content(8 products)', color: '#b8453a', shape: 'drum' }
    ],
    edges: [{ from: 'screen', to: 'vm' }, { from: 'vm', to: 'repo' }, { from: 'repo', to: 'api' }, { from: 'api', to: 'server' }, { from: 'server', to: 'json' }, { from: 'json', to: 'dto' }, { from: 'dto', to: 'repo' }, { from: 'vm', to: 'state' }, { from: 'state', to: 'screen' }],
    steps: [
      { title: 'The page opens', text: 'The ViewModel is created and calls load() in its init block. The state is Loading, and three grey rows appear at once.', on: ['screen', 'vm', 'state'], go: [['screen', 'vm'], ['vm', 'state'], ['state', 'screen']] },
      { title: 'A coroutine starts', text: 'viewModelScope.launch asks the repository. The main thread is free again and keeps drawing the grey rows.', on: ['vm', 'repo'], go: [['vm', 'repo']] },
      { title: 'Retrofit builds the request', text: 'From @GET("menu") it makes GET https://api.example.com/menu. The waiting takes place on another thread.', on: ['repo', 'api', 'server'], go: [['repo', 'api'], ['api', 'server']] },
      { title: 'The answer is text', text: 'Status 200, and some JSON. The app cannot do anything with it yet.', on: ['server', 'json'], go: [['server', 'json']] },
      { title: 'Text becomes objects', text: 'kotlinx.serialization fills one ProductDto per bread. The price is still 240 pence, as the server likes it.', on: ['json', 'dto'], go: [['json', 'dto']] },
      { title: 'Your own class', text: 'The repository makes a Product from each Dto: £2.40. From here on, nobody knows the server any more.', on: ['dto', 'repo'], go: [['dto', 'repo']] },
      { title: 'A new state, eight rows', text: 'The ViewModel sets Content. The screen collects the state and replaces the grey rows.', on: ['vm', 'state', 'screen'], go: [['vm', 'state'], ['state', 'screen']] },
      { title: 'Broken: no network', text: 'Retrofit throws an IOException. The ViewModel catches it and sets Error("No connection"), with a button to try again.', on: ['vm', 'state'], bad: ['api'] },
      { title: 'Broken: the server is down', text: 'Status 503. That is an HttpException. Wait a little, try again, and do not hammer.', on: ['vm', 'state'], bad: ['server'] },
      { title: 'Broken: price_pence is missing', text: 'The answer came, but it does not fit the class: SerializationException. Trying again does not help. Someone has to repair the class or the server.', on: ['json'], bad: ['dto'] }
    ]
  });

  /* ------------------------------------------------ 23.16 a house with three floors */
  var FLOORS = [['ui', 'UI layer', '#d9622b', [['s', 'BasketScreen', 'draws a state'], ['v', 'BasketViewModel', 'holds the state']]], ['dom', 'Domain layer', '#5f8a2e', [['p', 'PriceRules', 'discount, rounding']]], ['data', 'Data layer', '#3f7fb3', [['r', 'BasketRepository', 'the only door'], ['d', 'BasketDao', 'Room'], ['a', 'BakeryApi', 'Retrofit']]]];
  var TRIPS = {
    down: ['An event goes down', ['s', 'v', 'r', 'd'], ['The customer taps plus. BasketScreen only calls onAdd(rye).', 'The ViewModel asks the repository to add one.', 'The repository decides where: into the database, and later to the server.', 'BasketDao writes the row.']],
    up: ['Data comes up', ['d', 'r', 'p', 'v', 's'], ['The table has changed, so the flow sends a new list.', 'The repository turns rows into breads.', 'PriceRules works out the discount. It knows neither Android nor the server.', 'The ViewModel packs everything into one BasketUiState.', 'BasketScreen draws it. Nobody had to say "refresh".']]
  };
  var LOST = [
    ['BasketScreen calls api.send(order)', 'v', 's', 'The screen must not know the server. The ViewModel gets the tap, the repository sends.'],
    ['BasketRepository contains Text("Empty")', 's', 'r', 'Drawing on the lowest floor. The repository returns an empty list, the screen finds the words.'],
    ['"5% off from 10 breads" stands in BasketScreen, and again in OrderScreen', 'p', 's', 'A rule of the business that two screens need. One day only one of them is changed.'],
    ['BasketViewModel writes SQL', 'd', 'v', 'Then no test runs without a database. The DAO holds the questions.']
  ];
  VIS.list.push({ lesson: 'an-structure', after: 'How it works', kind: 'widget', name: 'an-layers', title: 'Infographic: a house with three floors' });
  VIS.widgets['an-layers'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w an-ho'; host.appendChild(w);
    var trip = null, at = 0, lost = 0, picked = null;
    function draw() {
      var T = trip && TRIPS[trip], now = T && T[1][at], L = LOST[lost];
      w.innerHTML = '<div class="row"><button type="button" data-t="down">▼ Follow an event down</button><button type="button" data-t="up">▲ Follow data up</button><button type="button" data-t="lost">Find the lost code</button></div>' +
        (trip === 'lost' ? '<div class="an-ho-q"><b>On which floor, and with whom, should this live?</b><code>' + L[0] + '</code></div>' : '') +
        '<div class="an-ho-h">' + FLOORS.map(function (f) { return '<section style="--c:' + f[2] + '"><h4>' + f[1] + '</h4><div>' + f[3].map(function (r) {
          var i = T ? T[1].indexOf(r[0]) : -1, cls = r[0] === now ? 'now' : T && i > -1 && i < at ? 'was' : '';
          if (trip === 'lost' && picked) cls = r[0] === L[1] ? 'yes' : r[0] === picked ? 'no' : '';
          return '<button type="button" data-r="' + r[0] + '" class="' + cls + '"><b>' + r[1] + '</b><small>' + r[2] + '</small></button>'; }).join('') + '</div></section>'; }).join('') + '</div>' +
        '<div class="sw-ap-say" aria-live="polite">' + (T ? '<b>' + (at + 1) + '.</b> ' + T[2][at] : trip === 'lost' ? (picked ? (picked === L[1] ? 'Right. ' : 'Not there. ') + L[3] : 'Tap the room in the house.') : 'Each floor knows only the floors below. Start a trip.') + '</div>' +
        (T || (trip === 'lost' && picked) ? '<div class="row"><button type="button" data-n="1">' + (T ? (at < T[1].length - 1 ? 'Next' : 'Again from the start') : 'Next piece of code') + '</button></div>' : '');
    }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.t) { trip = b.dataset.t; at = 0; lost = 0; picked = null; }
      else if (b.dataset.n) { if (trip === 'lost') { lost = (lost + 1) % LOST.length; picked = null; } else at = (at + 1) % TRIPS[trip][1].length; }
      else if (b.dataset.r && trip === 'lost') picked = b.dataset.r;
      draw();
    });
    draw();
  };

  /* ------------------------------------------------ 23.17 the pantry */
  FW3D.labs.push({
    id: 'an-pantry-3d', lesson: 'an-saving', after: 'How it works', kicker: '3D lab · the pantry', title: 'What is still there tomorrow?',
    brief: 'Put things on the three shelves of the phone, go into the underground without a network, and update the app. See what stays, and what a missing migration does.',
    stats: ['Thing', 'Now at', 'Safe?'],
    stations: [
      { id: 'app', name: 'BAKERY APP', sub: 'your code', color: C.persimmon, model: 'phone', x: -11, z: 0 },
      { id: 'store', name: 'DataStore', sub: 'small settings', color: C.mustard, model: 'box', x: -3, z: -6 },
      { id: 'files', name: 'FILES', sub: 'photos, PDFs', color: C.lake, model: 'crate', x: 3, z: -7 },
      { id: 'room', name: 'ROOM', sub: 'tables', color: C.teal, model: 'shelf', x: 0, z: 0 },
      { id: 'mig', name: 'MIGRATION', sub: 'version 1 to 2', color: C.plum, model: 'gears', x: -5, z: 6 },
      { id: 'server', name: 'SERVER', sub: 'far away', color: C.walnut, model: 'server', x: 11, z: 1 },
      { id: 'screen', name: 'THE SCREEN', sub: 'reads only from Room', color: C.moss, model: 'monitor', x: 4, z: 7 }
    ],
    tracks: [['app', 'store'], ['app', 'files'], ['app', 'room'], ['server', 'room'], ['room', 'screen'], ['app', 'mig'], ['mig', 'room']],
    code: [{ f: 'Saving.kt' }, { id: 'a', t: 'context.settings.edit { it[DARK] = true }' }, { id: 'b', t: 'File(context.filesDir, "cake.jpg").writeBytes(photo)' }, { id: 'c', t: 'dao.put(BasketRow(7, "Rye loaf", 2))' }, { id: 'd', t: '@Query("SELECT * FROM orders") fun all(): Flow<List<OrderRow>>' }, { id: 'e', t: 'dao.upsertAll(api.orders().map(OrderDto::toRow))' }, { id: 'f', t: '@Database(entities = [BasketRow::class], version = 2)' }, { id: 'g', t: '.addMigrations(MIGRATION_1_2)' }],
    scenarios: [
      { key: 'ok', label: 'Fill the pantry', tone: 'ok', item: 'Dark theme', steps: [
        { at: 'store', pk: 'req', tag: 'dark = true', result: 'yes', title: 'A setting goes into DataStore', text: 'One small value under a name.', lines: ['a'] },
        { at: 'files', pk: 'req', tag: 'cake.jpg', result: 'yes', title: 'A photo becomes a file', text: 'Large things get a file of their own. filesDir stays until the app is removed.', lines: ['b'] },
        { at: 'room', pk: 'req', tag: '2 rye loaves', result: 'yes', title: 'The basket goes into a table', text: 'Because you want to search, sort and count.', lines: ['c'] },
        { at: 'app', pk: 'warn', tag: 'app ends', result: 'yes', title: 'Android ends the app', text: 'Everything in memory is gone: remember, the ViewModel, all of it.' },
        { at: 'room', pk: 'res', tag: 'still here', result: 'yes', title: 'The shelves are full as before', text: 'The app starts again and finds the theme, the photo and the basket.' } ] },
      { key: 'offline', label: 'In the underground', tone: 'ok', item: 'Orders', steps: [
        { at: 'server', pk: 'req', tag: '9:12', result: 'yes', title: 'This morning there was a network', text: 'The orders were loaded.' },
        { at: 'room', pk: 'req', tag: 'upsert', result: 'yes', title: 'They were written into the table', text: 'Not straight to the screen.', lines: ['e'] },
        { at: 'screen', pk: 'res', tag: 'Flow', result: 'yes', title: 'The screen reads the table', text: 'It gets a new list by itself.', lines: ['d'] },
        { at: 'server', pk: 'warn', tag: 'no network', result: 'yes', title: 'Now you are in the underground', text: 'The refresh fails with an IOException.' },
        { at: 'screen', pk: 'res', tag: 'from 9:12', result: 'yes', title: 'The orders are still there', text: '"Offline. Last updated at 9:12." That is all the customer notices.', lines: ['d'] } ] },
      { key: 'mig', label: 'Update without a plan', tone: 'bad', item: 'Basket', bad: ['f'], steps: [
        { at: 'app', pk: 'req', tag: 'version 2', result: '?', title: 'The new version has a column "gift"', text: 'You changed the class and raised the number.', lines: ['f'] },
        { at: 'mig', pk: 'warn', tag: '1 to 2?', result: '?', title: 'Room looks for a plan', text: 'On this phone there is still the old table from version 1.' },
        { at: 'room', pk: 'stuck', tag: 'no way', result: 'crash', title: 'The app crashes at its start', text: 'Each time. Only for people who already had the app.', lines: ['f'], pop: { kind: 'red', t: 'Flow broken: migration not found', p: 'Write a Migration(1, 2) with ALTER TABLE, and test it with an old database.', fix: 'plan' } } ] },
      { key: 'plan', label: 'Update with a plan', tone: 'ok', item: 'Basket', steps: [
        { at: 'app', pk: 'req', tag: 'version 2', result: '?', title: 'The same update', text: 'This time with a plan.', lines: ['f'] },
        { at: 'mig', pk: 'req', tag: 'ALTER TABLE', result: 'yes', title: 'The migration runs once', text: 'It adds the column "gift" with the value 0.', lines: ['g'] },
        { at: 'room', pk: 'res', tag: '2 rye loaves', result: 'yes', title: 'All rows are still there', text: 'The basket has a new column, and the two loaves are in it.', lines: ['g'] } ] }
    ]
  });

  /* ------------------------------------------------ 23.18 the bridge */
  FW3D.labs.push({
    id: 'an-bridge-3d', lesson: 'an-views', after: 'How it works', kicker: '3D lab · the bridge', title: 'The bridge between old and new',
    brief: 'On the left the world of Views, on the right Compose. Send a screen over, bring an old map with you, and see what happens when everything is moved at once.',
    stats: ['Load', 'Now at', 'Screens moved'],
    stations: [
      { id: 'xml', name: 'XML LAYOUT', sub: 'res/layout', color: C.walnut, model: 'book', x: -12, z: -4 },
      { id: 'frag', name: 'FRAGMENT', sub: 'the old screen', color: C.oak, model: 'crate', x: -9, z: 3 },
      { id: 'cview', name: 'ComposeView', sub: 'lane to the right', color: C.teal, model: 'gate', x: 0, z: -4 },
      { id: 'aview', name: 'AndroidView', sub: 'lane to the left', color: C.mustard, model: 'gate', x: 0, z: 6 },
      { id: 'vm', name: 'ViewModel', sub: 'both can use it', color: C.persimmon, model: 'tower', x: 0, z: 1 },
      { id: 'comp', name: 'COMPOSE SCREEN', sub: 'MenuScreen()', color: C.moss, model: 'phone', x: 9, z: -3 },
      { id: 'web', name: 'OLD MAP VIEW', sub: 'no composable yet', color: C.lake, model: 'monitor', x: -7, z: 8 }
    ],
    tracks: [['xml', 'frag'], ['frag', 'cview'], ['cview', 'comp'], ['frag', 'vm'], ['vm', 'comp'], ['web', 'aview'], ['aview', 'comp'], ['xml', 'cview']],
    code: [{ f: 'MenuFragment.kt' }, { id: 'a', t: 'binding.title.text = "Menu"' }, { id: 'b', t: 'val viewModel: MenuViewModel by viewModels()' }, { id: 'c', t: 'ComposeView(context).apply { setContent { … } }' }, { id: 'd', t: 'MenuScreen(products, onOpen = ::open)' }, { id: 'e', t: 'AndroidView(factory = { MapView(it) },' }, { id: 'f', t: '    update = { map -> map.showShop(shop) })' }],
    scenarios: [
      { key: 'ok', label: 'Move one screen', tone: 'ok', item: 'Menu', steps: [
        { at: 'frag', pk: 'req', tag: 'as before', result: '0', title: 'The old screen', text: 'XML, a Fragment, and code that changes each View by hand.', lines: ['a'] },
        { at: 'vm', pk: 'req', tag: 'state', result: '0', title: 'First the state', text: 'It moves into a ViewModel. The old screen already reads from there. This can be published.', lines: ['b'] },
        { at: 'cview', pk: 'req', tag: 'setContent', result: '0', title: 'Then the bridge', text: 'The Fragment returns a ComposeView instead of the XML.', lines: ['c'] },
        { at: 'comp', pk: 'res', tag: 'MenuScreen', result: '1', title: 'The new screen', text: 'It uses the same ViewModel. The rest of the app has not noticed anything.', lines: ['d'] } ] },
      { key: 'map', label: 'Bring an old View along', tone: 'ok', item: 'Map', steps: [
        { at: 'web', pk: 'req', tag: 'MapView', result: '1', title: 'The map has no composable', text: 'It is a View from an older library.' },
        { at: 'aview', pk: 'req', tag: 'factory', result: '1', title: 'factory builds it once', text: 'The View is created and put into a frame.', lines: ['e'] },
        { at: 'comp', pk: 'res', tag: 'in a Column', result: '1', title: 'It stands among composables', text: 'With a modifier like everything else.' },
        { at: 'aview', pk: 'req', tag: 'update', result: '1', title: 'Another shop is chosen', text: 'update runs again and moves the map. factory does not.', lines: ['f'] } ] },
      { key: 'all', label: 'Everything at once', tone: 'bad', item: '140 screens', bad: ['a'], steps: [
        { at: 'xml', pk: 'req', tag: '140 layouts', result: '0', title: '"We stop for a while and rewrite it"', text: 'All screens are to move together.' },
        { at: 'frag', pk: 'warn', tag: 'month 3', result: '40', title: 'Customers report a mistake', text: 'It has to be repaired in the old app and in the new one.' },
        { at: 'cview', pk: 'stuck', tag: 'traffic jam', result: '40', title: 'Nothing arrives', text: '40 screens are finished, and none of them is with the customers.', pop: { kind: 'red', t: 'Flow broken: no finish line', p: 'Move one screen, publish it, then the next. The bridge stays open for both worlds.', fix: 'ok' } } ] }
    ]
  });
})();
