window.LESSONS.push({
  id: 'fl-native',
  title: 'Native features: plugins, permissions and channels',
  summary: 'Reaching the camera, location and notifications through plugins, checking which platforms a plugin supports, asking for permission at the right moment, writing your own bridge to Swift and Kotlin with platform channels and Pigeon, and coping where a feature does not exist.',
  sections: [
    { heading: 'The problem', html: fm`
Flutter draws the screen, but it does not own the camera. Bluetooth, the photo library, fingerprints, notifications and the battery belong to the operating system, and each system has its own way of asking for them: in Swift, in Kotlin, in C++ or in JavaScript.

So there has to be a bridge. Most of the time, someone has already built it. Sometimes you have to build it yourself. And always, the feature is missing somewhere: a desktop has no GPS, and a browser has no contacts.` },
    { heading: 'How it works', html: fm`
**1. Look for a plugin.** A **package** has only Dart code. A **plugin** also has native code for the platforms it supports. On [pub.dev](https://pub.dev), three things matter: the row of platform labels (Android, iOS, Web, Windows…), the date of the last release, and the publisher. ‹flutter.dev› and "Flutter Favorite" are good signs.

~~~
$ flutter pub add image_picker geolocator url_launcher
~~~

After you add a plugin, stop the app and build it again. Hot reload cannot add native code.

**2. Declare the permission**, in the host project of each platform:

~~~
<!-- ios/Runner/Info.plist -->
<key>NSCameraUsageDescription</key>
<string>To take a photo of your cake for the order.</string>

<!-- android/app/src/main/AndroidManifest.xml -->
<uses-permission android:name="android.permission.CAMERA"/>
~~~

Without the sentence in ‹Info.plist›, iOS closes the app at the first use of the camera. macOS needs an **entitlement** as well.

**3. Ask at the right moment**, when the user presses "Take a photo", not at the first start. Be ready for "no", and for "no, and never ask again". In that case, only the settings of the phone can help.

**4. No plugin? Build the bridge.** A ‹MethodChannel› sends a message to the native side and waits for the answer:

~~~
// Dart
const channel = MethodChannel('bakery/scale');
final grams = await channel.invokeMethod<int>('weigh');
~~~

~~~
// Kotlin, in MainActivity
MethodChannel(engine.dartExecutor.binaryMessenger, "bakery/scale").setMethodCallHandler { call, result ->
    if (call.method == "weigh") result.success(scale.read()) else result.notImplemented()
}
~~~

~~~
// Swift, in AppDelegate
FlutterMethodChannel(name: "bakery/scale", binaryMessenger: messenger).setMethodCallHandler { call, result in
    call.method == "weigh" ? result(scale.read()) : result(FlutterMethodNotImplemented)
}
~~~` },
    { heading: 'Under the hood', html: fm`
Dart and Kotlin cannot see each other's objects. The channel turns the name and the arguments into **bytes**, and hands them to the other side, which turns them back into its own types. Only simple things survive the trip: null, booleans, numbers, texts, byte lists, lists and maps. Both sides must spell the name of the channel and of the method in exactly the same way. A typing mistake is not found by any compiler. You get a ‹MissingPluginException› while the app runs.

**Pigeon** solves this. You describe the interface once in Dart, and it writes the Dart, Kotlin, Swift and C++ code, with real types:

~~~
@HostApi()
abstract class ScaleApi { @async int weigh(); }
~~~

**Without a channel.** ‹dart:ffi› calls C functions directly, in the same thread and without bytes in between. **FFIgen** and **JNIgen** generate the Dart code for whole C, Swift/Objective-C and Kotlin/Java libraries. On the web, the counterpart is ‹dart:js_interop›, which calls JavaScript. See [[ffi|FFI]] and [[web-dart|Dart on the web]] in the Dart course.

**Native views.** A map or a web page from the system can sit inside your Flutter page as a **platform view** (‹AndroidView›, ‹UiKitView›). It works well, but it costs more than a normal widget. Use one map, not a list of maps.

A **federated plugin** is divided into several packages: one with the Dart interface, and one for each platform. That is how other people can add Windows support to a plugin that only knew phones.` },
    { heading: 'Worked example', html: fm`
This page runs in a browser, so there is no Kotlin on the other side. The example shows both cases for real. With the switch off, nobody listens to the channel, and you get the ‹MissingPluginException› that you would see on any unsupported platform. With the switch on, a small stand-in answers with real bytes, as Kotlin would.

‹ScaleService› hides all of it. The page only knows three results: a weight, "not available here", or a problem.` },
    { heading: 'In real tools', html: fm`
Plugins that many apps use:

<table><tr><th>For</th><th>Plugin</th><th>Works on</th></tr><tr><td>Photos</td><td>‹image_picker›, ‹camera›</td><td>phones, web; image_picker also desktop</td></tr><tr><td>Position</td><td>‹geolocator›</td><td>all, with differences</td></tr><tr><td>Permissions</td><td>‹permission_handler›</td><td>mainly phones</td></tr><tr><td>Notifications</td><td>‹flutter_local_notifications›, ‹firebase_messaging›</td><td>depends on the platform, check it</td></tr><tr><td>Fingerprint, face</td><td>‹local_auth›</td><td>phones, macOS, Windows</td></tr><tr><td>Links, mail, phone</td><td>‹url_launcher›</td><td>all</td></tr><tr><td>Codes</td><td>‹mobile_scanner›</td><td>phones, web, macOS</td></tr></table>

- Always check the labels on pub.dev again. Support changes with new versions.
- ‹flutter create --template=plugin --platforms=android,ios bakery_scale› creates a plugin with an example app.
- Swift Package Manager is replacing CocoaPods for the Apple side. Old guides still tell you to run ‹pod install›.
- Open ‹android/› in Android Studio and ‹ios/Runner.xcworkspace› in Xcode to debug the native half.` },
    { heading: 'Common mistakes', html: fm`
- **Choosing a plugin and finding out later that it has no Windows version.** Check the platforms first.
- **All permissions at the first start.** People say no to things they do not understand.
- **No plan for "no".** A camera page that stays black. Offer the photo library, or a text field.
- **‹Platform.isIOS› on the web.** ‹dart:io› does not exist there. Use ‹kIsWeb› and ‹defaultTargetPlatform› from ‹foundation.dart›.
- **A long calculation in the channel handler.** It runs on the main thread of the phone, and the whole app stops. Do the work on another thread and answer later.
- **Hot reload after adding a plugin**, followed by a ‹MissingPluginException›.` },
    { heading: 'Best practices', html: fm`
- Hide each plugin behind a service of your own. If the plugin dies, you replace one class.
- Ask "can this device do it?" and not "is it an Android?".
- Explain in your own words why you need something, before the system asks.
- For your own bridges, use Pigeon from the second method on.
- Test on real devices. Emulators have no real camera, no Bluetooth and no vibration.` }
  ],
  phones: [{
    id: 'fl-native-channel', title: 'Both ends of the bridge',
    brief: 'Press <b>Weigh</b> with the switch off, and then with it on.',
    code: fl`
import 'package:flutter/services.dart';
${flApp('ScalePage()', 'blueGrey')}

/// Hides the channel. The rest of the app never sees a PlatformException.
class ScaleService {
  ScaleService(BinaryMessenger? messenger) : _channel = MethodChannel('bakery/scale', const StandardMethodCodec(), messenger);
  final MethodChannel _channel;

  Future<String> weigh() async {
    try {
      final grams = await _channel.invokeMethod<int>('weigh');
      return '$grams g';
    } on MissingPluginException {
      return 'This device has no scale. Please type the weight.';
    } on PlatformException catch (e) {
      return 'The scale says: \${e.message}';
    }
  }
}

/// Plays the part of the Kotlin code. It gets bytes and answers with bytes.
class PretendKotlin implements BinaryMessenger {
  static const codec = StandardMethodCodec();
  int calls = 0;

  @override
  Future<ByteData?>? send(String channel, ByteData? message) async {
    final call = codec.decodeMethodCall(message);
    print('Kotlin gets \${message!.lengthInBytes} bytes on "$channel": \${call.method}');
    await Future<void>.delayed(const Duration(milliseconds: 400));
    return ++calls % 3 == 0
        ? codec.encodeErrorEnvelope(code: 'busy', message: 'please put the bread down gently')
        : codec.encodeSuccessEnvelope(480 + calls * 7);
  }

  @override
  dynamic noSuchMethod(Invocation invocation) => null;
}

class ScalePage extends StatefulWidget {
  const ScalePage({super.key});
  @override
  State<ScalePage> createState() => _ScalePageState();
}

class _ScalePageState extends State<ScalePage> {
  final kotlin = PretendKotlin();
  bool connected = false;
  String result = 'Nothing on the scale';

  Future<void> weigh() async {
    final r = await ScaleService(connected ? kotlin : null).weigh();
    if (mounted) setState(() => result = r);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Column(
          mainAxisAlignment: .center,
          spacing: 20,
          children: [
            SwitchListTile(title: const Text('Somebody listens on the other side'), value: connected, onChanged: (v) => setState(() => connected = v)),
            const Icon(Icons.scale, size: 100),
            Padding(padding: const EdgeInsets.symmetric(horizontal: 24), child: Text(result, textAlign: .center, style: const TextStyle(fontSize: 20))),
            FilledButton(onPressed: weigh, child: const Text('Weigh')),
          ],
        ),
      );
}
`,
    tryit: ['Change the method name on the Dart side to <code>\'wiegh\'</code>. The stand-in does not notice. What would real Kotlin code answer?', 'Weigh three times. Every third answer is an error from the native side.']
  }],
  recap: [
    'A plugin is a package with native code. Check its platforms before you choose it.',
    'Permissions are declared per platform, and asked for at the moment they are needed.',
    'A MethodChannel sends bytes. Names must match, and only simple types get across.',
    'Pigeon generates typed bridges. FFI, JNIgen and js_interop go without a channel.',
    'Hide native features behind a service, and plan for "not available" and "no".'
  ],
  exercises: [
    { kind: 'flutter', id: 'fl-native-x1', title: 'A battery service with a plan B',
      instructions: fm`
Write ‹BatteryService.level()› with the given channel:

- it calls the method ‹getLevel› with the argument ‹{'precise': true}› and returns the ‹int›,
- if nobody listens on the other side (‹MissingPluginException›), it returns ‹null›,
- if the native side reports an error (‹PlatformException›), it returns ‹null› too,
- any other error must **not** be swallowed.

The page shows ‹Battery: 80%›, or ‹Battery: unknown› for ‹null›.`,
      starter: fl`
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

class BatteryService {
  BatteryService(this.channel);
  final MethodChannel channel;

  Future<int?> level() async => 0;
}

void main() => runApp(MaterialApp(home: BatteryPage(service: BatteryService(const MethodChannel('bakery/battery')))));

class BatteryPage extends StatefulWidget {
  const BatteryPage({super.key, required this.service});
  final BatteryService service;
  @override
  State<BatteryPage> createState() => _BatteryPageState();
}

class _BatteryPageState extends State<BatteryPage> {
  late final level = widget.service.level();

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFFF3EADB),
        body: Center(child: FutureBuilder(future: level, builder: (context, s) => Text('Battery: \${s.data}'))),
      );
}
`,
      solution: fl`
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

class BatteryService {
  BatteryService(this.channel);
  final MethodChannel channel;

  Future<int?> level() async {
    try {
      return await channel.invokeMethod<int>('getLevel', {'precise': true});
    } on MissingPluginException {
      return null;
    } on PlatformException {
      return null;
    }
  }
}

void main() => runApp(MaterialApp(home: BatteryPage(service: BatteryService(const MethodChannel('bakery/battery')))));

class BatteryPage extends StatefulWidget {
  const BatteryPage({super.key, required this.service});
  final BatteryService service;
  @override
  State<BatteryPage> createState() => _BatteryPageState();
}

class _BatteryPageState extends State<BatteryPage> {
  late final level = widget.service.level();

  @override
  Widget build(BuildContext context) => Scaffold(
        backgroundColor: const Color(0xFFF3EADB),
        body: Center(
          child: FutureBuilder(future: level, builder: (context, s) => Text(s.data == null ? 'Battery: unknown' : 'Battery: \${s.data}%')),
        ),
      );
}
`,
      tests: fl`
import 'package:flutter/services.dart';
class Native implements BinaryMessenger {
  Native(this.answer); final Object? Function(MethodCall) answer; static const codec = StandardMethodCodec();
  @override Future<ByteData?>? send(String c, ByteData? m) async { try { return codec.encodeSuccessEnvelope(answer(codec.decodeMethodCall(m))); } on PlatformException catch (e) { return codec.encodeErrorEnvelope(code: e.code); } }
  @override dynamic noSuchMethod(Invocation i) => null;
}
BatteryService service(Object? Function(MethodCall) f) => BatteryService(MethodChannel('bakery/battery', const StandardMethodCodec(), Native(f)));
check('it calls getLevel with the argument and returns the number', (t) async {
  MethodCall? got; final r = await service((c) { got = c; return 80; }).level();
  expect(r, 80); expect(got?.method, 'getLevel'); expect(got?.arguments, {'precise': true});
});
check('nobody on the other side: null', (t) async { expect(await BatteryService(const MethodChannel('nobody')).level(), isNull); });
check('an error from the native side: null', (t) async { expect(await service((c) => throw PlatformException(code: 'no_battery')).level(), isNull); });
check('other errors are not swallowed', (t) async {
  Object? error; try { await service((c) => 'eighty').level(); } catch (e) { error = e; }
  expect(error, isNotNull, reason: 'A text instead of a number is a bug. It should not turn into null.');
});
check('the page shows both cases', (t) async {
  await t.pumpWidget(MaterialApp(home: BatteryPage(service: service((c) => 80)))); await t.pumpAndSettle();
  expect(find.text('Battery: 80%'), findsOneWidget);
  await t.pumpWidget(const MaterialApp(home: SizedBox()));
  await t.pumpWidget(MaterialApp(home: BatteryPage(service: BatteryService(const MethodChannel('nobody'))))); await t.pumpAndSettle();
  expect(find.text('Battery: unknown'), findsOneWidget);
});
`,
      hint: 'try { return await channel.invokeMethod<int>(\'getLevel\', {…}); } on MissingPluginException { … } on PlatformException { … }. Without a general catch, all other errors go on.' },
    { kind: 'scenario', type: 'choice', id: 'fl-native-x2', title: 'When do you ask?',
      instructions: '<p>The bakery app can remind people when their order is ready. When should it ask for permission to send notifications?</p>',
      options: [
        { text: 'After the first order, with the sentence "Shall we tell you when it is ready?"', why: 'The user sees the use at that moment. If your own question gets a no, you have not used up the one of the system.' },
        { text: 'At the first start, together with camera and location', why: 'Nobody knows yet what it is for, and most people say no. On iOS you may ask only once.' },
        { text: 'Never: simply send them', why: 'Neither iOS nor Android (from version 13) allows that.' },
        { text: 'Every day, until the answer is yes', why: 'The system does not show it again, and your users would leave.' }
      ], answer: 0, hint: 'When does the user understand what they get in return?' },
    { kind: 'scenario', type: 'sort', id: 'fl-native-x3', title: 'Which bridge?',
      instructions: '<p>Choose the way for each need.</p>',
      buckets: ['A plugin from pub.dev', 'Your own channel with Pigeon', 'FFI', 'Only Dart'],
      items: [
        { text: 'Pick a photo from the library', bucket: 'A plugin from pub.dev', why: 'image_picker.' },
        { text: 'A payment terminal, for which its maker supplies a Kotlin and a Swift library', bucket: 'Your own channel with Pigeon', why: 'There is no plugin, and the libraries are native.' },
        { text: 'A C library that recognises bread by its shape', bucket: 'FFI', why: 'C functions can be called directly.' },
        { text: 'Calculate the price including tax', bucket: 'Only Dart', why: 'Nothing about it is native.' },
        { text: 'Open the maps app with an address', bucket: 'A plugin from pub.dev', why: 'url_launcher.' },
        { text: 'Blur a picture in the background of a page', bucket: 'Only Dart', why: 'Flutter can do that itself: ImageFiltered or BackdropFilter.' }
      ], hint: 'First look for something ready-made. C means FFI.' }
  ],
  quiz: [
    { q: 'What makes a package a plugin?', options: ['It contains native code for one or more platforms', 'It costs money', 'It has widgets'], answer: 0, explain: 'So you have to build the app again after adding it.' },
    { q: 'MissingPluginException means:', options: ['Nobody on the native side listens to this channel', 'The internet is gone', 'A Dart import is missing'], answer: 0, explain: 'The platform is not supported, a name is misspelled, or the app was not built again.' },
    { q: 'What can travel through a method channel?', options: ['Numbers, texts, booleans, bytes, lists and maps', 'Any Dart object', 'Only texts'], answer: 0, explain: 'Everything is turned into bytes on the way.' },
    { q: 'What does Pigeon add?', options: ['Typed code for all sides from one description', 'Faster Wi-Fi', 'New widgets'], answer: 0, explain: 'A misspelled name becomes a compile error.' },
    { q: 'How do you find out in shared code that the app runs in a browser?', options: ['kIsWeb', 'Platform.isWeb', 'dart:io'], answer: 0, explain: 'dart:io does not exist on the web.' }
  ],
  project: { kind: 'decision', id: 'fl-native-project', title: 'Choose the plugins',
    instructions: '<p>The bakery app gets three features: scan the QR code of an order at the counter, show the way to the shop, and unlock staff pages with a fingerprint. It runs on phones, on the web and on a Windows computer at the counter. Look at pub.dev and choose.</p>',
    prompts: [{ label: 'Your three plugins, with publisher and date of the last release', rows: 4 }, { label: 'On which platforms is something missing?', rows: 3 }, { label: 'What do users get there instead?', rows: 4 }],
    checklist: ['I looked at the platform labels of each plugin.', 'Each missing platform has a plan B.', 'I know which permissions are needed.', 'Each feature sits behind a service of our own.'],
    model: '<p>Example: mobile_scanner for the codes, which has no Windows version: the counter uses a USB scanner that types the number like a keyboard, or a text field. url_launcher opens the maps app or website, and works everywhere. local_auth for the fingerprint, which has no web version: there, staff log in with a password. Permissions: the camera on phones, and a sentence for Face ID in Info.plist. The three services are ScanService, DirectionsService and UnlockService.</p>',
    hint: 'The platform labels stand directly below the name of the package.' }
});
