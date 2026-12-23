// 25.16 · the bridge between Dart and the phone
FW3D.labs.push({
  id: 'fl-bridge-3d', lesson: 'fl-native', kicker: '3D lab · platform channels', title: 'The bridge',
  brief: 'A Dart call crosses to Kotlin and comes back with an answer. Then run the same app on Windows, where nobody built the other half of the bridge.',
  stats: ['Call', 'Now at', 'Answer'],
  stations: [
    { id: 'page', name: 'Dart page', sub: 'wants a weight', color: FW3D.C.lake, model: 'phone', x: -12, z: 0 },
    { id: 'chan', name: 'MethodChannel', sub: 'bakery/scale', color: FW3D.C.mustard, model: 'gate', x: -5, z: 0 },
    { id: 'bytes', name: 'Bytes', sub: 'both can read them', color: FW3D.C.sand, model: 'box', x: 1, z: 0 },
    { id: 'kotlin', name: 'Kotlin', sub: 'on Android', color: FW3D.C.moss, model: 'gears', x: 7, z: -5 },
    { id: 'win', name: 'Windows', sub: 'no plugin code', color: FW3D.C.walnut, model: 'monitor', x: 7, z: 5 },
    { id: 'scale', name: 'Scale', sub: 'Bluetooth', color: FW3D.C.persimmon, model: 'scale', x: 13, z: -5 }
  ],
  tracks: [['page', 'chan'], ['chan', 'bytes'], ['bytes', 'kotlin'], ['bytes', 'win'], ['kotlin', 'scale']],
  code: [
    { f: 'scale_service.dart' },
    { id: 'c', t: 'const channel = MethodChannel(\'bakery/scale\');' },
    { id: 'i', t: 'final g = await channel.invokeMethod<int>(\'weigh\');' },
    { id: 'm', t: 'on MissingPluginException { return askUser(); }' },
    { f: 'MainActivity.kt' },
    { id: 'k', t: '"weigh" -> result.success(scale.read())' }
  ],
  scenarios: [
    { key: 'ok', label: 'On Android', tone: 'ok', item: 'weigh', steps: [
      { at: 'page', pk: 'req', tag: 'weigh', result: '…', title: 'A call that looks like a normal function', text: 'It returns a Future, because the answer comes later.', lines: ['i'] },
      { at: 'chan', pk: 'req', tag: 'bakery/scale', result: '…', title: 'The channel has a name', text: 'Both sides must spell it in exactly the same way.', lines: ['c'] },
      { at: 'bytes', pk: 'req', tag: '7 bytes', result: '…', title: 'Packed as bytes', text: 'Dart objects cannot cross. The name and the arguments are turned into bytes.' },
      { at: 'kotlin', pk: 'req', tag: '"weigh"', result: '…', title: 'Kotlin unpacks them', text: 'The handler looks at the name of the method and does the work.', lines: ['k'] },
      { at: 'scale', pk: 'res', tag: '487 g', result: '487', title: 'The real device', text: 'Bluetooth belongs to the phone, and Kotlin may use it.' },
      { at: 'page', pk: 'res', tag: '487 g', result: '487 g', title: 'And back again', text: 'The Future completes with the number 487.' }
    ] },
    { key: 'win', label: 'On Windows', tone: 'bad', item: 'weigh', bad: ['i'], steps: [
      { at: 'page', pk: 'req', tag: 'weigh', result: '…', title: 'The same Dart code', text: 'It compiles without a warning.', lines: ['i'] },
      { at: 'bytes', pk: 'req', tag: '7 bytes', result: '…', title: 'The bytes are sent', text: 'To whoever listens to "bakery/scale".' },
      { at: 'win', pk: 'stuck', tag: 'nobody listens', result: 'exception', title: 'The other half is missing', text: 'The plugin has code for Android and iOS only.', lines: ['i'],
        pop: { kind: 'red', t: 'Flow broken: MissingPluginException', p: 'Check the platforms on pub.dev before you choose a plugin. In the service, catch this error and offer another way, such as typing the weight.', fix: 'plan', fixStep: 0 } }
    ] },
    { key: 'plan', label: 'Windows with a plan B', tone: 'ok', item: 'weigh', steps: [
      { at: 'win', pk: 'warn', tag: 'nobody listens', result: '…', title: 'Still nobody there', text: 'The exception comes back to the service.' },
      { at: 'page', pk: 'res', tag: 'type it in', result: 'typed: 487', title: 'The service offers another way', text: 'A text field appears: "Please type the weight". The page itself knows nothing about channels.', lines: ['m'] }
    ] }
  ]
});
