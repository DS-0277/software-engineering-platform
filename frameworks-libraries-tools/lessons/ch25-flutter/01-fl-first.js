window.LESSONS.push({
  id: 'fl-first',
  title: 'Your first Flutter app',
  summary: 'What Flutter is and what it can target, installing it and reading flutter doctor, what flutter create puts in a project, starting the app on a phone, in a browser and in a desktop window, and changing it while it runs with hot reload.',
  sections: [
    { heading: 'The problem', html: fm`
A bakery wants an app for its customers' phones, an ordering page in the browser, and a program for the computer at the counter. Written the traditional way, that is Swift for iPhones, Kotlin for Android, JavaScript for the web and something else again for Windows. Every new idea is built four or five times, and the versions slowly drift apart.

**Flutter** is Google's open source toolkit for building all of those from one project. You write the app once in Dart, and Flutter produces an iOS app, an Android app, a website and Windows, macOS and Linux programs.

This chapter teaches Flutter in depth. It expects you to read Dart. If ‹final›, ‹required›, ‹async› or ‹=>› look unfamiliar, start with [[dart-start|the Dart course]] and come back.` },
    { heading: 'How it works', html: fm`
**The screens in this chapter are real.** They run the actual Flutter framework, compiled in your browser, not a picture of it. The first run takes a few seconds while the engine loads. After that a change takes less than a second. It needs Chrome or Edge.

**1. Install.** Download the Flutter SDK from [flutter.dev](https://docs.flutter.dev/get-started) or let the Flutter extension of VS Code do it. The SDK includes Dart. Then ask Flutter what is missing:

~~~
$ flutter doctor
[✓] Flutter (Channel stable, 3.50.4)
[✓] Android toolchain - develop for Android devices
[✗] Xcode - develop for iOS and macOS
[✓] Chrome - develop for the web
[✓] Connected device (3 available)
~~~

You only need the lines for the platforms you build for. Chrome alone is enough to start.

**2. Create a project.**

~~~
$ flutter create bakery
$ cd bakery
~~~

**3. Run it.** ‹flutter devices› lists where the app can start, and ‹-d› picks one:

~~~
$ flutter run -d chrome      # in a browser tab
$ flutter run -d windows     # or macos, or linux: a desktop window
$ flutter run -d pixel       # a phone or emulator whose name starts with "pixel"
~~~

**4. Change it while it runs.** Save a file in your editor, or press ‹r› in the terminal. **Hot reload** puts the new code into the running app and keeps what was on the screen. ‹R› is a **hot restart**: the app starts again from ‹main()›.

<table><tr><th>You build on</th><th>You can produce</th></tr><tr><td>Any computer</td><td>Android and web apps, plus a desktop app for that same system</td></tr><tr><td>A Mac</td><td>Also iPhone, iPad and macOS apps, because Apple's tools only run on macOS</td></tr><tr><td>A cloud build service</td><td>The ones your own computer cannot make (lesson [[#fl-ship|25.21]])</td></tr></table>` },
    { heading: 'Under the hood', html: fm`
A Flutter app has three layers:

- **Your code** in Dart, and the packages you add.
- **The framework**, also in Dart: widgets, layout, animation, gestures. You can click into its source from your editor.
- **The engine**, in C++: it draws with a renderer called Impeller on phones, shapes text, and talks to the graphics chip.

Around them sits a small **embedder** for each platform: an Android activity, an iOS view controller, a Windows window or a web page. It gives Flutter an empty surface to draw on and passes on taps and keys. Flutter then draws every button and letter itself. That is why an app looks the same everywhere, and why Flutter does not depend on which buttons a phone has.

In development, Dart code runs in a way that lets new code be swapped in, which makes hot reload possible. For release, ‹flutter build› compiles it to machine code (or to JavaScript and WebAssembly for the web), which is much faster. Never judge speed in debug mode.` },
    { heading: 'Worked example', html: fm`
This is what matters in the project that ‹flutter create› makes:

~~~
bakery/
  lib/main.dart          your code starts here
  pubspec.yaml           name, version, packages, images and fonts
  test/                  automatic tests
  android/  ios/         one small host project for each platform
  web/  windows/  macos/  linux/
  analysis_options.yaml  rules for the code checker
~~~

You work in ‹lib› nearly all the time. The platform folders are real projects for Android Studio, Xcode and so on. You open them for an icon, a permission or a signature, not for screens.

Below is a complete app. Read it from the top:

- ‹main()› is where every Dart program starts. ‹runApp› gives Flutter the widget to show.
- ‹MaterialApp› sets up the theme and the navigation for the whole app.
- ‹Scaffold› is an empty page with places for a bar, a body and a button.
- ‹Center›, ‹Column› and ‹Text› are widgets too. A Flutter screen is widgets inside widgets.` },
    { heading: 'In real tools', html: fm`
- **VS Code** and **Android Studio** both have official Flutter extensions: run and debug buttons, hot reload on save, and quick fixes such as "Wrap with Padding" (Ctrl or Cmd with a full stop).
- **material_ui** holds Google's Material widgets and **cupertino_ui** the Apple-style ones. New projects import ‹package:material_ui/material_ui.dart›. Older tutorials say ‹package:flutter/material.dart›, which still works for now but is deprecated. ‹dart fix --apply --code=migrate_design_widgets› changes an old project over.
- **DartPad** ([dartpad.dev](https://dartpad.dev)) runs small Flutter apps in the browser, good for sharing an example.
- Examples of companies with Flutter apps are Google (Google Pay), BMW and Alibaba. See the [showcase](https://flutter.dev/showcase).` },
    { heading: 'Common mistakes', html: fm`
- **Trying to fix every red line in ‹flutter doctor›.** A missing Xcode does not stop you from building for Android or the web.
- **Expecting hot reload to run ‹main()› or ‹initState› again.** It only rebuilds the screen. After changing start-up code, do a hot restart.
- **Judging speed in debug mode.** Use ‹flutter run --profile› on a real phone.
- **Editing the ‹build/› folder.** It is thrown away and made again. It does not belong in Git either.
- **Copying old tutorials.** If the code has ‹new›, ‹RaisedButton› or ‹FlatButton›, it is years old.` },
    { heading: 'Best practices', html: fm`
- Run in Chrome or a desktop window for quick work on screens, and on a real phone at least once a day.
- Keep ‹main.dart› short: start the app there and put screens in their own files.
- Let the editor format on save, and keep the code checker at zero warnings.
- Keep Flutter up to date with ‹flutter upgrade›, in its own commit, so you can see what changed.` }
  ],
  phones: [{
    id: 'fl-first-hello', title: 'Your first app, running', sizes: true,
    brief: 'Press <b>Run</b>. Then change the greeting and press <b>Hot reload</b>. The three buttons above the screen show the same app on a phone, a tablet and in a desktop window.',
    code: fl`
import 'package:material_ui/material_ui.dart';

void main() {
  runApp(const BakeryApp());
}

class BakeryApp extends StatelessWidget {
  const BakeryApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: ThemeData(
        colorScheme: .fromSeed(seedColor: Colors.deepOrange, surface: const Color(0xFFF3EADB)),
      ),
      home: Scaffold(
        appBar: AppBar(title: const Text('Little Oven Bakery')),
        body: const Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.bakery_dining, size: 96, color: Colors.deepOrange),
              Text('Good morning!', style: TextStyle(fontSize: 28)),
              Text('Fresh bread from 7 o\'clock'),
            ],
          ),
        ),
        floatingActionButton: FloatingActionButton(
          onPressed: () => print('Added to the basket'),
          child: const Icon(Icons.add),
        ),
      ),
    );
  }
}
`,
    tryit: ['Change the <code>seedColor</code> to <code>Colors.teal</code> and hot reload. The button follows, because it takes its colours from the theme.', 'Press the round button and look at the console under the code.', 'Delete a closing bracket and press Run, to see what an error message looks like.']
  }],
  recap: [
    'Flutter builds iOS, Android, web, Windows, macOS and Linux apps from one Dart project.',
    'flutter doctor checks your computer, flutter create makes a project, flutter run -d picks where it starts.',
    'You write in lib/. The platform folders are small hosts that give Flutter a surface to draw on.',
    'Hot reload (r) keeps the state of the app; hot restart (R) starts from main().',
    'Debug mode is slow on purpose. Judge speed in profile or release mode.'
  ],
  exercises: [
    {
      kind: 'flutter', id: 'fl-first-x1', title: 'Finish the welcome page',
      instructions: fm`
The page of the bakery is nearly empty. Make it a proper welcome:

- The bar at the top shows the title ‹Little Oven Bakery›.
- The body shows the text ‹Welcome!› in the middle of the page.
- Below it, in the same ‹Column›, a second text: ‹Open today until 18:00›.`,
      starter: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(const BakeryApp());

class BakeryApp extends StatelessWidget {
  const BakeryApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.brown, surface: const Color(0xFFF3EADB))),
      home: Scaffold(
        appBar: AppBar(),
        body: const Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              // your texts go here
            ],
          ),
        ),
      ),
    );
  }
}
`,
      solution: fl`
import 'package:material_ui/material_ui.dart';

void main() => runApp(const BakeryApp());

class BakeryApp extends StatelessWidget {
  const BakeryApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      theme: ThemeData(colorScheme: .fromSeed(seedColor: Colors.brown, surface: const Color(0xFFF3EADB))),
      home: Scaffold(
        appBar: AppBar(title: const Text('Little Oven Bakery')),
        body: const Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text('Welcome!', style: TextStyle(fontSize: 32)),
              Text('Open today until 18:00'),
            ],
          ),
        ),
      ),
    );
  }
}
`,
      tests: fl`
check('the bar shows the title', (t) async {
  expect(find.descendant(of: find.byType(AppBar), matching: find.text('Little Oven Bakery')), findsOneWidget);
});
check('the body says Welcome!', (t) async { expect(find.text('Welcome!'), findsOneWidget); });
check('the opening time is below it', (t) async {
  expect(find.text('Open today until 18:00'), findsOneWidget);
  expect(t.getTopLeft(find.text('Open today until 18:00')).dy, greaterThan(t.getTopLeft(find.text('Welcome!')).dy));
});
`,
      hint: 'AppBar has a title parameter that takes a widget: title: const Text(\'...\'). The Column takes a list of widgets in children.'
    },
    {
      kind: 'scenario', type: 'order', id: 'fl-first-x2', title: 'From nothing to a running app',
      instructions: '<p>Put the steps in the order a new Flutter developer would do them.</p>',
      items: ['Install the Flutter SDK and the editor extension', 'Run flutter doctor to see what is missing', 'Run flutter create bakery', 'Start it with flutter run -d chrome', 'Change lib/main.dart and save, so that hot reload shows it', 'Build a release version with flutter build'],
      hint: 'Check the tools before you make the project. A release build comes last.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'fl-first-x3', title: 'Hot reload or hot restart?',
      instructions: '<p>The app is running. For each change, what is the smallest step that shows it?</p>',
      buckets: ['Hot reload', 'Hot restart', 'Stop and run again'],
      items: [
        { text: 'You changed the colour of a button in build()', bucket: 'Hot reload', why: 'The screen is rebuilt with the new code, and its state is kept.' },
        { text: 'You changed the starting value of a field in a State class', bucket: 'Hot restart', why: 'The State object already exists and keeps its old value. A restart creates it again.' },
        { text: 'You added a line to main() before runApp', bucket: 'Hot restart', why: 'Hot reload does not run main() again.' },
        { text: 'You added a camera permission to AndroidManifest.xml', bucket: 'Stop and run again', why: 'That file belongs to the Android host app, which must be built and installed again.' },
        { text: 'You added a plugin with Kotlin and Swift code', bucket: 'Stop and run again', why: 'Native code is compiled into the host app.' },
        { text: 'You corrected a typing mistake in a Text', bucket: 'Hot reload', why: 'Only a screen changed.' }
      ],
      hint: 'Dart code for a screen: reload. Dart code that ran once at the start: restart. Anything outside Dart: build again.'
    }
  ],
  quiz: [
    { q: 'Which command tells you what is still missing on your computer?', options: ['flutter doctor', 'flutter run', 'flutter upgrade'], answer: 0, explain: 'It checks each platform\'s tools. You only need the ones for platforms you build for.' },
    { q: 'What does an embedder do?', options: ['Gives Flutter a surface to draw on and passes on taps and keys', 'Turns widgets into native buttons', 'Compiles Dart to Swift'], answer: 0, explain: 'There is one small embedder per platform. Flutter draws the buttons itself.' },
    { q: 'You can only make an iPhone app:', options: ['With Apple\'s tools on a Mac, your own or one in the cloud', 'After learning Swift', 'From Android Studio on Windows'], answer: 0, explain: 'Xcode only runs on macOS. Cloud build services rent you a Mac.' },
    { q: 'Hot reload:', options: ['Keeps the state of the running app', 'Runs main() again', 'Only works on Android'], answer: 0, explain: 'It swaps in new code and rebuilds the screen. It works on phones, desktop and the web.' },
    { q: 'Where do nearly all your changes go?', options: ['lib/', 'build/', 'android/'], answer: 0, explain: 'The platform folders are for icons, permissions and signing. build/ is made by the tools.' }
  ],
  project: {
    kind: 'decision', id: 'fl-first-project', title: 'Set up your own computer',
    instructions: '<p>Install Flutter for real and run the starting app in two different places, for example in Chrome and in a desktop window. Then write down what you found.</p>',
    prompts: [
      { label: 'Which lines of flutter doctor were not green, and which of them do you need?', rows: 4 },
      { label: 'Where did you run the app, and with which commands?', rows: 3 },
      { label: 'What did you change with hot reload, and what was kept?', rows: 3 }
    ],
    checklist: ['Flutter is installed and flutter doctor runs.', 'I know which missing tools I can ignore for now.', 'The app ran in two places from the same code.', 'I pressed the counter, hot reloaded, and the number stayed.'],
    model: '<p>Example: doctor complained about Xcode and Visual Studio. I am on Linux and start with Android and the web, so I need neither. I ran <code>flutter run -d chrome</code> and <code>flutter run -d linux</code>. I counted to 5, changed the seed colour from purple to brown and saved: the colour changed and the counter still showed 5.</p>',
    hint: 'Chrome is the quickest first target, because it needs no extra tools.'
  }
});
