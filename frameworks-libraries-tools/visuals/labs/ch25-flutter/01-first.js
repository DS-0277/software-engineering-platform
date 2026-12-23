// 25.1 · one app, many screens
FW3D.labs.push({
  id: 'fl-one-app-3d', lesson: 'fl-first', kicker: '3D lab · one project, six targets', title: 'One app, many screens',
  brief: 'Follow one Dart project through the build tools to a phone, a browser and a desktop. Then try to build the iPhone app on a Windows computer.',
  stats: ['Building', 'Now at', 'Result'],
  stations: [
    { id: 'lib', name: 'lib/main.dart', sub: 'your code', color: FW3D.C.plum, model: 'laptop', x: -12, z: 0 },
    { id: 'tool', name: 'flutter build', sub: 'the compiler', color: FW3D.C.mustard, model: 'gears', x: -5, z: 0 },
    { id: 'xcode', name: 'Xcode', sub: 'only on a Mac', color: FW3D.C.rose, model: 'gate', x: 2, z: -6 },
    { id: 'iphone', name: 'iPhone', sub: 'App Store', color: FW3D.C.persimmon, model: 'phone', x: 10, z: -6 },
    { id: 'android', name: 'Android', sub: 'Play Store', color: FW3D.C.moss, model: 'phone', x: 10, z: -1.5 },
    { id: 'web', name: 'Browser', sub: 'a normal website', color: FW3D.C.lake, model: 'monitor', x: 10, z: 3 },
    { id: 'desk', name: 'Windows, macOS, Linux', sub: 'a desktop program', color: FW3D.C.teal, model: 'laptop', x: 3, z: 6 }
  ],
  tracks: [['lib', 'tool'], ['tool', 'xcode'], ['xcode', 'iphone'], ['tool', 'android'], ['tool', 'web'], ['tool', 'desk']],
  code: [
    { f: 'terminal' },
    { id: 'apk', t: 'flutter build appbundle     # Android' },
    { id: 'web', t: 'flutter build web           # a folder with a website' },
    { id: 'win', t: 'flutter build windows       # on Windows' },
    { id: 'ipa', t: 'flutter build ipa           # on a Mac' }
  ],
  scenarios: [
    { key: 'three', label: 'Phone, web and desktop', tone: 'ok', item: 'bakery app', steps: [
      { at: 'lib', pk: 'req', tag: 'Dart', result: 'one project', title: 'One project', text: 'The same screens and the same rules for every platform.' },
      { at: 'tool', pk: 'req', tag: 'flutter build', result: 'compiling', title: 'The Flutter tool', text: 'It compiles your Dart code and adds the engine for the platform you ask for.' },
      { at: 'android', pk: 'res', tag: 'machine code', result: 'Android ready', title: 'Android', text: 'Machine code for the phone\'s processor, packed as an app bundle.', lines: ['apk'] },
      { at: 'web', pk: 'res', tag: 'JS or Wasm', result: '+ web', title: 'The web', text: 'JavaScript or WebAssembly files that any web server can host.', lines: ['web'] },
      { at: 'desk', pk: 'res', tag: '.exe', result: '+ desktop', title: 'The desktop', text: 'A normal program with its own window. Build it on the same kind of computer it will run on.', lines: ['win'] }
    ] },
    { key: 'nomac', label: 'iPhone app from Windows', tone: 'bad', item: 'iPhone app', bad: ['ipa'], steps: [
      { at: 'lib', pk: 'req', tag: 'Dart', result: '…', title: 'The same project', text: 'The Dart code is fine for iPhones too.' },
      { at: 'tool', pk: 'req', tag: 'build ipa', result: '…', title: 'Ask for an iPhone app', text: 'You run flutter build ipa on a Windows laptop.', lines: ['ipa'] },
      { at: 'xcode', pk: 'stuck', tag: 'not available', result: 'cannot build', title: 'Apple\'s tools are missing', text: 'Signing and packing an iPhone app needs Xcode, and Xcode only runs on macOS.',
        pop: { kind: 'red', t: 'Flow broken: no Mac', p: 'Your Dart code is not the problem. An iPhone app has to be built and signed on a Mac. Use a Mac, or a build service in the cloud that has one.', fix: 'cloud', fixStep: 0 } }
    ] },
    { key: 'cloud', label: 'Build it on a rented Mac', tone: 'ok', item: 'iPhone app', steps: [
      { at: 'tool', pk: 'req', tag: 'cloud build', result: '…', title: 'A build service', text: 'GitHub Actions, Codemagic and others run flutter build ipa on their Macs.', lines: ['ipa'] },
      { at: 'xcode', pk: 'res', tag: 'signed', result: 'signed', title: 'Xcode signs it', text: 'With the certificate of your Apple developer account.' },
      { at: 'iphone', pk: 'res', tag: '.ipa', result: 'iPhone ready', title: 'On the iPhone', text: 'You still develop on Windows, and test on an iPhone through TestFlight.' }
    ] }
  ]
});
