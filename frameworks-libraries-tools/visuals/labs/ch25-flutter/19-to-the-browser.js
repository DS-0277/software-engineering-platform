// 25.19 · from Dart to the browser
FW3D.labs.push({
  id: 'fl-web-3d', lesson: 'fl-web', after: 'Under the hood', kicker: '3D lab · Flutter in the browser', title: 'From Dart to a web page',
  brief: 'Follow a visitor from the first click to the first picture. Then let a search engine visit the same page.',
  stats: ['Visitor', 'Now at', 'Sees'],
  stations: [
    { id: 'dart', name: 'Dart code', sub: 'your app', color: FW3D.C.plum, model: 'laptop', x: -12, z: -4 },
    { id: 'build', name: 'build web --wasm', sub: 'makes both versions', color: FW3D.C.mustard, model: 'gears', x: -6, z: -4 },
    { id: 'host', name: 'Web server', sub: 'only files', color: FW3D.C.walnut, model: 'server', x: 0, z: -4 },
    { id: 'index', name: 'index.html', sub: 'nearly empty', color: FW3D.C.sand, model: 'book', x: 0, z: 4 },
    { id: 'browser', name: 'Browser', sub: 'the visitor', color: FW3D.C.lake, model: 'monitor', x: 7, z: 0 },
    { id: 'canvas', name: 'Canvas', sub: 'drawn by Flutter', color: FW3D.C.teal, model: 'sign', x: 13, z: -4 },
    { id: 'bot', name: 'Search engine', sub: 'reads HTML', color: FW3D.C.persimmon, model: 'robot', x: 12, z: 5 }
  ],
  tracks: [['dart', 'build'], ['build', 'host'], ['host', 'index'], ['index', 'browser'], ['host', 'browser'], ['browser', 'canvas'], ['bot', 'index']],
  code: [
    { f: 'build/web' },
    { id: 'i', t: 'index.html              2 KB   your start screen' },
    { id: 'b', t: 'flutter_bootstrap.js    picks Wasm or JavaScript' },
    { id: 'm', t: 'main.dart.wasm / .js    your app' },
    { id: 'c', t: 'canvaskit/              the drawing engine' }
  ],
  scenarios: [
    { key: 'visit', label: 'A customer opens the app', tone: 'ok', item: 'a customer', steps: [
      { at: 'dart', pk: 'req', tag: 'flutter build', result: '…', title: 'On your computer', text: 'Your Dart code goes into the compiler.' },
      { at: 'build', pk: 'req', tag: 'wasm + js', result: '…', title: 'Two versions', text: 'WebAssembly for current browsers, JavaScript for the others.', lines: ['m'] },
      { at: 'host', pk: 'res', tag: 'files', result: '…', title: 'On any web server', text: 'It is only a folder of files. No Dart runs on the server.' },
      { at: 'index', pk: 'req', tag: '2 KB', result: 'your start screen', title: 'index.html arrives first', text: 'Put a logo or a hint here. It is visible at once, while the rest is on its way.', lines: ['i', 'b'] },
      { at: 'browser', pk: 'req', tag: 'engine + app', result: 'your start screen', title: 'The big files', text: 'The engine, your code and the fonts. The next visit takes them from the cache.', lines: ['m', 'c'] },
      { at: 'canvas', pk: 'res', tag: 'first picture', result: 'the app', title: 'Flutter draws', text: 'Every button and every letter, exactly as on a phone.' }
    ] },
    { key: 'bot', label: 'A search engine visits', tone: 'bad', item: 'a search engine', bad: ['i'], steps: [
      { at: 'bot', pk: 'req', tag: 'GET /recipes', result: '…', title: 'A search engine asks for the page', text: 'It wants the text of the recipes.' },
      { at: 'index', pk: 'stuck', tag: 'no text', result: 'nothing', title: 'It gets index.html', text: 'There is a script in it, and no recipe. The text exists only as pixels on a canvas.', lines: ['i'],
        pop: { kind: 'red', t: 'Flow broken: nobody finds the recipes', p: 'Pages that must be found belong in HTML. Build them with a web framework or with Jaspr, and link from there to the Flutter app.', fix: 'both', fixStep: 0 } }
    ] },
    { key: 'both', label: 'HTML outside, Flutter inside', tone: 'ok', item: 'a search engine', steps: [
      { at: 'index', pk: 'res', tag: 'real text', result: 'the recipe', title: 'The recipe is an HTML page', text: 'With a title, a description and text. It opens at once.' },
      { at: 'bot', pk: 'res', tag: 'found', result: 'the recipe', title: 'The search engine is happy', text: 'The recipe appears in the results.' },
      { at: 'canvas', pk: 'res', tag: 'Order now', result: 'the app', title: 'One click into the app', text: 'The button "Order now" opens app.bakery.example, and there Flutter takes over.' }
    ] }
  ]
});
