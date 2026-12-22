// Frameworks, Libraries & Tools · Chapter 21 · Mobile app foundations

var MOBILE_NOTE = '<p class="muted">Swift, Kotlin and Dart don\'t run in a web page, so this part uses a simulated Xcode, Android Studio and VS Code that look and behave like the real ones: an editor, a live preview, a Simulator or Emulator, and real-looking build errors. Change the highlighted parts of the code and watch the phone. Then repeat the same steps in the real tool on your own computer (Xcode needs a Mac; Android Studio runs on macOS, Windows and Linux). Code exercises model each idea in JavaScript.</p>';

window.LESSONS.push({
  id: 'mobileapproaches',
  title: 'Native, cross-platform and web apps: the ways to build for phones',
  summary: 'The four ways to put an app on a phone: native (Swift/SwiftUI, Kotlin/Jetpack Compose), shared logic with Kotlin Multiplatform, cross-platform UI (React Native, Flutter, Compose Multiplatform) and web apps or PWAs. What each one gives up, and how teams choose.',
  sections: [
    { heading: 'The problem', html: `<p>A shop wants an app on iPhone and Android. Build it twice, natively? Build it once with React Native or Flutter? Share only the business logic? Or ship a web app that installs from the browser? Each choice changes the team you hire, the tools you use, how the app feels and how fast you can ship. Most mobile debates are really about these trade-offs.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Native</b>: Swift + SwiftUI (or UIKit) in Xcode for iOS; Kotlin + Jetpack Compose (or Views) in Android Studio for Android. Full access to every platform API on day one, the platform\'s own look, best performance. Two codebases.</li><li><b>Shared logic, native UI</b>: Kotlin Multiplatform (KMP) shares networking, storage and business rules; each platform keeps its own UI.</li><li><b>Cross-platform UI</b>: one codebase draws both apps. <b>React Native</b> (JavaScript/TypeScript, React, real native views); <b>Flutter</b> (Dart, draws every pixel itself with its own engine); <b>Compose Multiplatform</b> (Kotlin, Compose UI on iOS too).</li><li><b>Web</b>: a responsive site or a <b>Progressive Web App</b> that can be installed, work offline and (with limits on iOS) send notifications. No store review; limited device access.</li><li>Under every approach: the same app lifecycle, permissions, storage and store release process (the rest of this chapter).</li></ul><p>Compare the approaches against your app\'s needs in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Native apps compile to machine code (Swift via LLVM) or run on Android\'s ART runtime (Kotlin compiled to DEX bytecode). React Native runs your JavaScript in the Hermes engine and, in the New Architecture, talks to native views directly through JSI (no more JSON bridge). Flutter compiles Dart ahead of time to machine code and paints with its Impeller renderer onto a canvas, so it looks identical on both platforms unless you choose otherwise. KMP compiles Kotlin to JVM bytecode for Android and to native code (a framework Swift can import) for iOS. PWAs run in the system browser engine (WebKit on iOS).</p>` },
    { heading: 'Worked example', html: `<pre><code>// The same "Hello, Ana" in each approach

// SwiftUI (iOS)
struct Greeting: View { var name: String
  var body: some View { Text("Hello, \\(name)").font(.title) } }

// Jetpack Compose (Android)
@Composable fun Greeting(name: String) { Text("Hello, $name", style = MaterialTheme.typography.titleLarge) }

// React Native (both)
export function Greeting({ name }: { name: string }) { return &lt;Text style={{ fontSize: 22 }}&gt;Hello, {name}&lt;/Text&gt;; }

// Flutter (both)
class Greeting extends StatelessWidget { const Greeting({super.key, required this.name}); final String name;
  @override Widget build(BuildContext context) =&gt; Text('Hello, $name', style: Theme.of(context).textTheme.titleLarge); }

// Web / PWA
&lt;h1&gt;Hello, Ana&lt;/h1&gt;   + manifest.json + a service worker</code></pre><p>All four modern UI toolkits are <b>declarative</b>: you describe the UI for the current state and the framework redraws, exactly like React in Part 2.</p>` },
    { heading: 'In real tools', html: `<p>Native: Xcode, Swift Package Manager, Android Studio, Gradle. KMP: Android Studio or Fleet with the KMP plugin. React Native: Expo (the recommended way to start), Metro bundler, EAS Build. Flutter: the flutter CLI, VS Code or Android Studio, pub.dev. PWA: any web stack plus Workbox. Who uses what (examples): many banks and Apple-first apps go native; Shopify and Discord use React Native; Google Pay and BMW use Flutter; Netflix and McDonald\'s use KMP for shared logic.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Choosing by hype instead of team skills and app needs.</li><li>Assuming cross-platform means zero platform-specific work (permissions, push, store setup and some UI still differ).</li><li>Expecting a PWA to do everything a native app does on iOS.</li><li>Rewriting a working native app just to switch frameworks.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>List must-have device features and performance needs first.</li><li>Match the approach to the team you have (web team → React Native; Kotlin team → KMP/Compose Multiplatform).</li><li>Prototype the hardest screen in the candidate approach.</li><li>Plan for both stores, accessibility and offline from day one.</li></ol>` }
  ],
  recap: [
    'Native: Swift/SwiftUI and Kotlin/Compose, two codebases, full access.',
    'KMP shares logic; React Native, Flutter and Compose Multiplatform share UI.',
    'PWAs install from the browser with limited device access.',
    'All modern toolkits are declarative.',
    'Choose by features, performance, team and time.'
  ],
  exercises: [
    {
      id: 'mob-pick', title: 'An approach recommender',
      instructions: '<p>Write <code>recommend(req)</code>. <code>req</code> has booleans <code>bothPlatforms</code>, <code>heavyNativeApis</code> (AR, background Bluetooth, widgets…), <code>needsStore</code>, <code>webTeam</code>, <code>kotlinTeam</code>, <code>pixelPerfectBrand</code>. Apply the rules <b>in order</b> and return <code>{ approach, reason }</code> with the first rule that matches:</p><ol><li><code>!needsStore</code> → <code>\'pwa\'</code>, reason <code>\'No store needed: ship a web app\'</code>.</li><li><code>!bothPlatforms</code> → <code>\'native\'</code>, reason <code>\'One platform: use its own toolkit\'</code>.</li><li><code>heavyNativeApis &amp;&amp; kotlinTeam</code> → <code>\'kmp\'</code>, reason <code>\'Share logic, keep native UI for heavy APIs\'</code>.</li><li><code>heavyNativeApis</code> → <code>\'native\'</code>, reason <code>\'Heavy platform APIs: build natively\'</code>.</li><li><code>webTeam</code> → <code>\'react-native\'</code>, reason <code>\'Reuse React and TypeScript skills\'</code>.</li><li><code>pixelPerfectBrand</code> → <code>\'flutter\'</code>, reason <code>\'One rendering engine, identical look\'</code>.</li><li><code>kotlinTeam</code> → <code>\'compose-multiplatform\'</code>, reason <code>\'Kotlin UI on both platforms\'</code>.</li><li>Otherwise → <code>\'flutter\'</code>, reason <code>\'One codebase for both stores\'</code>.</li></ol><p>Missing fields count as <code>false</code>, except <code>needsStore</code> and <code>bothPlatforms</code>, which default to <code>true</code>.</p>',
      starter: `function recommend(req) {
  return { approach: 'native', reason: '' };
}`,
      solution: `function recommend(req = {}) {
  const r = { bothPlatforms: true, needsStore: true, ...req };
  const rules = [
    [!r.needsStore, 'pwa', 'No store needed: ship a web app'],
    [!r.bothPlatforms, 'native', 'One platform: use its own toolkit'],
    [r.heavyNativeApis && r.kotlinTeam, 'kmp', 'Share logic, keep native UI for heavy APIs'],
    [r.heavyNativeApis, 'native', 'Heavy platform APIs: build natively'],
    [r.webTeam, 'react-native', 'Reuse React and TypeScript skills'],
    [r.pixelPerfectBrand, 'flutter', 'One rendering engine, identical look'],
    [r.kotlinTeam, 'compose-multiplatform', 'Kotlin UI on both platforms'],
    [true, 'flutter', 'One codebase for both stores']
  ];
  const [, approach, reason] = rules.find(([when]) => when);
  return { approach, reason };
}`,
      tests: `
        test('no store', () => assertEqual(recommend({ needsStore: false, webTeam: true }), { approach: 'pwa', reason: 'No store needed: ship a web app' }));
        test('one platform', () => assertEqual(recommend({ bothPlatforms: false, webTeam: true }).approach, 'native'));
        test('heavy APIs + Kotlin team', () => assertEqual(recommend({ heavyNativeApis: true, kotlinTeam: true }).approach, 'kmp'));
        test('heavy APIs', () => assertEqual(recommend({ heavyNativeApis: true, webTeam: true }), { approach: 'native', reason: 'Heavy platform APIs: build natively' }));
        test('web team', () => assertEqual(recommend({ webTeam: true, pixelPerfectBrand: true }).approach, 'react-native'));
        test('brand', () => assertEqual(recommend({ pixelPerfectBrand: true, kotlinTeam: true }).approach, 'flutter'));
        test('kotlin team', () => assertEqual(recommend({ kotlinTeam: true }).approach, 'compose-multiplatform'));
        test('defaults', () => assertEqual(recommend({}), { approach: 'flutter', reason: 'One codebase for both stores' }));
      `,
      hint: 'Fill in defaults with a spread, then walk a list of [condition, approach, reason] and take the first true one.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'mob-which', title: 'Which approach is this?',
      instructions: '<p>Sort each description into the approach it describes.</p>',
      buckets: ['Native', 'Cross-platform UI', 'Shared logic only (KMP)', 'Web / PWA'],
      items: [
        { text: 'Two codebases: SwiftUI in Xcode, Jetpack Compose in Android Studio', bucket: 'Native', why: 'Each platform\'s own toolkit.' },
        { text: 'One Dart codebase painted by its own engine on both phones', bucket: 'Cross-platform UI', why: 'Flutter.' },
        { text: 'Networking and rules in Kotlin, compiled for both; UI written separately per platform', bucket: 'Shared logic only (KMP)', why: 'Kotlin Multiplatform.' },
        { text: 'Installed from Safari with "Add to Home Screen", works offline via a service worker', bucket: 'Web / PWA', why: 'A Progressive Web App.' },
        { text: 'React components rendered as real iOS and Android views', bucket: 'Cross-platform UI', why: 'React Native.' },
        { text: 'A widget on the iPhone Home Screen and a Live Activity', bucket: 'Native', why: 'Needs WidgetKit/ActivityKit in Swift.' }
      ],
      hint: 'How many UI codebases are there, and who draws the UI?'
    }
  ],
  quiz: [
    { q: 'Which approach draws every pixel with its own rendering engine?', options: ['Flutter', 'React Native', 'SwiftUI'], answer: 0, explain: 'Impeller paints a canvas.' },
    { q: 'Kotlin Multiplatform is mainly used to share:', options: ['Business logic, networking and storage, keeping native UIs', 'Only CSS', 'App Store listings'], answer: 0, explain: 'Compose Multiplatform shares UI too.' },
    { q: 'React Native renders:', options: ['Real native views driven by React in JavaScript', 'A web page in a WebView', 'Only on Android'], answer: 0, explain: 'Not a WebView.' },
    { q: 'A main limitation of PWAs on iOS is:', options: ['Limited access to device features compared with native apps', 'They cannot show text', 'They need Xcode'], answer: 0, explain: 'Safari decides what is allowed.' },
    { q: 'What do SwiftUI, Jetpack Compose, React Native and Flutter have in common?', options: ['Declarative UI: describe the UI for the current state', 'They all use Dart', 'They all need a Mac'], answer: 0, explain: 'Same idea as React.' }
  ],
  project: {
    id: 'mob-project', title: 'Choose an approach for a bakery chain',
    kind: 'decision',
    instructions: '<p>A bakery chain wants iPhone and Android apps for ordering ahead, a loyalty card in Apple Wallet and Google Wallet, push notifications and an offline menu. Their team: three React web developers and one Android developer. Recommend an approach and justify it.</p>',
    prompts: [{ label: 'Recommendation and reasons.', rows: 5 }, { label: 'Risks and how you would handle native-only parts.', rows: 4 }],
    checklist: ['Both stores needed: rules out PWA-only.', 'Web team → React Native with Expo.', 'Wallet passes and push work from RN (libraries/server-side passes).', 'Native modules for anything missing; the Android developer helps.', 'Prototype the order flow first.'],
    model: '<p>React Native with Expo: the three React developers are productive immediately, one codebase ships to both stores, and Expo covers push notifications, offline storage and over-the-air updates. Wallet passes are created on the server (PKPass / Google Wallet API) and added with a small library or native module, which the Android developer can own. Risks: native module upkeep and platform polish; handle with Expo config plugins, a short native-module budget and a prototype of the order-ahead flow before committing.</p>',
    hint: 'Start from the team and the must-have features.'
  }
});

window.LESSONS.push({
  id: 'applifecycle',
  title: 'The app lifecycle, screens and navigation',
  summary: 'What happens when an app launches, goes to the background, gets suspended or killed by the system, and comes back: iOS app and scene states and SwiftUI\'s scenePhase, Android activity callbacks and process death, saving state, and how screens and navigation stacks work on both platforms.',
  sections: [
    { heading: 'The problem', html: `<p>On a phone the system, not the user, decides when your app runs. A phone call interrupts it, the user switches apps, and to free memory the system may kill your app in the background without warning. A user who was halfway through an order expects to come back to it. Apps that ignore the lifecycle lose drafts, drain batteries and crash on rotation.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>iOS</b>: states <i>not running → inactive → active</i>; when the user leaves, <i>inactive → background</i>, then usually <i>suspended</i> (frozen in memory), and the system may terminate a suspended app silently. SwiftUI exposes this as <code>@Environment(\\.scenePhase)</code>: <code>.active</code>, <code>.inactive</code>, <code>.background</code>.</li><li><b>Android</b>: each screen\'s Activity goes through <code>onCreate → onStart → onResume</code> (visible and interactive), then <code>onPause → onStop</code> when hidden, and <code>onDestroy</code>. A configuration change (rotation, dark mode) destroys and recreates the Activity. The system can kill the whole <b>process</b> in the background ("process death").</li><li><b>Saving state</b>: save drafts when going to the background, not on exit (there may be no exit callback). Small UI state: <code>@SceneStorage</code> / <code>rememberSaveable</code> / <code>SavedStateHandle</code>; real data: a database or file.</li><li><b>Navigation</b>: a <b>stack</b> of screens (push a detail, pop back): <code>NavigationStack</code> in SwiftUI, Navigation Compose on Android; plus <b>tabs</b> at the bottom and <b>sheets/dialogs</b> on top. Deep links open a specific screen from a URL or notification.</li></ul><p>Step through the states in the widget; in the 3D lab, see an app lose a draft and then keep it.</p>` },
    { heading: 'Under the hood', html: `<p>iOS gives a backgrounded app a few seconds to finish work (more via background tasks), then suspends it: no code runs, memory is kept. Under memory pressure the system terminates suspended apps without calling any code. Android keeps a back stack of activities/destinations; when the process is killed, it remembers the back stack and each screen\'s saved instance state (a small Bundle) and recreates them when the user returns, so the app must restore from saved state rather than assume memory survived. A ViewModel survives rotation but not process death; <code>SavedStateHandle</code> survives both.</p>` },
    { heading: 'Worked example', html: `<pre><code>// SwiftUI: save the draft when the scene leaves the foreground
struct OrderView: View {
  @Environment(\\.scenePhase) private var phase
  @State private var draft = OrderDraft.load()
  var body: some View {
    OrderForm(draft: $draft)
      .onChange(of: phase) { _, newPhase in
        if newPhase == .background { draft.save() }       // there may be no "exit" later
      }
  }
}

// Android (Compose + ViewModel): survive rotation AND process death
class OrderViewModel(private val saved: SavedStateHandle) : ViewModel() {
  val note: StateFlow&lt;String&gt; = saved.getStateFlow("note", "")
  fun setNote(n: String) { saved["note"] = n }
}
@Composable fun OrderScreen(vm: OrderViewModel = viewModel()) {
  val note by vm.note.collectAsStateWithLifecycle()
  TextField(note, onValueChange = vm::setNote)
}

// Navigation stacks
NavigationStack { List(products) { p in NavigationLink(p.name, value: p) }
  .navigationDestination(for: Product.self) { ProductDetail(product: $0) } }
NavHost(nav, startDestination = Home) { composable&lt;Home&gt; { … }; composable&lt;Detail&gt; { … } }</code></pre>` },
    { heading: 'In real tools', html: `<p>Xcode: Debug → Simulate Background Fetch, and the Simulator\'s Home button to background the app; Instruments to watch memory. Android Studio: rotate the emulator; <i>Terminate Application</i> in the Logcat/Device tools or <code>adb shell am kill</code> to simulate process death; the "Don\'t keep activities" developer option. Libraries: Navigation Compose, Voyager/Decompose (KMP), React Navigation and Expo Router (React Native), go_router (Flutter).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Saving only in an "app will terminate" callback that never runs.</li><li>Keeping important state only in memory or a ViewModel.</li><li>Network calls that keep running in the background and drain battery.</li><li>Navigation with a broken back button or deep links that skip required screens.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Save on background; restore on launch.</li><li>Test rotation, backgrounding and process death on purpose.</li><li>Keep navigation state in one place (a path or a NavController).</li><li>Support deep links and the system back gesture.</li></ol>` }
  ],
  recap: [
    'The system decides when your app runs; suspended apps can be killed silently.',
    'iOS: active, inactive, background, suspended; SwiftUI scenePhase.',
    'Android: onCreate…onDestroy, configuration changes, process death.',
    'Save when entering the background; restore from saved state.',
    'Navigation = stacks, tabs, sheets and deep links.'
  ],
  exercises: [
    {
      id: 'lc-machine', title: 'A lifecycle state machine',
      instructions: '<p>Write <code>createApp(store)</code> modelling an app\'s lifecycle. It starts in <code>\'notRunning\'</code>. Method <code>send(event)</code> applies an event and returns the new state:</p><table><tr><th>event</th><th>from</th><th>to</th></tr><tr><td>launch</td><td>notRunning</td><td>active</td></tr><tr><td>interrupt</td><td>active</td><td>inactive</td></tr><tr><td>resume</td><td>inactive</td><td>active</td></tr><tr><td>background</td><td>active or inactive</td><td>background</td></tr><tr><td>suspend</td><td>background</td><td>suspended</td></tr><tr><td>foreground</td><td>background or suspended</td><td>active</td></tr><tr><td>kill</td><td>background or suspended</td><td>notRunning</td></tr></table><ul><li>Anything else throws <code>Error(\'Invalid transition: &lt;state&gt; --&lt;event&gt;--&gt;\')</code>, e.g. <code>Invalid transition: notRunning --background--&gt;</code>.</li><li>The app holds <code>draft</code> (a string, start <code>\'\'</code>) set with <code>type(text)</code>, allowed only while active (otherwise throw <code>Error(\'Not active\')</code>).</li><li>When entering <code>background</code>, save: <code>store.draft = draft</code>. On <code>launch</code>, restore: <code>draft = store.draft || \'\'</code>. <code>kill</code> clears the in-memory draft.</li><li><code>log</code> is an array of every transition as <code>\'from-&gt;to\'</code>.</li></ul>',
      starter: `function createApp(store) {
  return { state: 'notRunning', draft: '', log: [], send(e) { this.state = 'active'; return this.state; }, type(t) { this.draft = t; } };
}`,
      solution: `function createApp(store) {
  const T = {
    launch: { notRunning: 'active' }, interrupt: { active: 'inactive' }, resume: { inactive: 'active' },
    background: { active: 'background', inactive: 'background' }, suspend: { background: 'suspended' },
    foreground: { background: 'active', suspended: 'active' }, kill: { background: 'notRunning', suspended: 'notRunning' }
  };
  const app = {
    state: 'notRunning', draft: '', log: [],
    send(event) {
      const to = T[event] && T[event][app.state];
      if (!to) throw new Error('Invalid transition: ' + app.state + ' --' + event + '-->');
      app.log.push(app.state + '->' + to);
      if (to === 'background') store.draft = app.draft;
      if (event === 'launch') app.draft = store.draft || '';
      if (event === 'kill') app.draft = '';
      app.state = to;
      return to;
    },
    type(text) { if (app.state !== 'active') throw new Error('Not active'); app.draft = text; }
  };
  return app;
}`,
      tests: `
        test('normal round trip', () => { const a = createApp({}); a.send('launch'); a.send('interrupt'); a.send('resume'); a.send('background'); a.send('foreground'); assertEqual([a.state, a.log], ['active', ['notRunning->active', 'active->inactive', 'inactive->active', 'active->background', 'background->active']]); });
        test('invalid', () => assertThrows(() => createApp({}).send('background'), 'Invalid transition: notRunning --background-->'));
        test('kill only from the background', () => { const a = createApp({}); a.send('launch'); assertThrows(() => a.send('kill'), 'Invalid transition: active --kill-->'); });
        test('typing needs active', () => { const a = createApp({}); assertThrows(() => a.type('x'), 'Not active'); });
        test('draft survives being killed', () => { const store = {}; const a = createApp(store); a.send('launch'); a.type('2 croissants'); a.send('background'); a.send('suspend'); a.send('kill'); assertEqual(a.draft, ''); a.send('launch'); assertEqual(a.draft, '2 croissants'); });
        test('typing after save is saved next time', () => { const store = {}; const a = createApp(store); a.send('launch'); a.type('a'); a.send('background'); a.send('foreground'); a.type('ab'); a.send('interrupt'); a.send('background'); assertEqual(store.draft, 'ab'); });
      `,
      hint: 'A table of event → (from → to) makes the rules data; save in one place: when the new state is background.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'lc-lost', title: 'The disappearing basket',
      instructions: '<p>Android users report that after taking a photo with the camera app and coming back, the order screen is empty. The basket lives only in a ViewModel. It never happens in development. What is the most likely cause and fix?</p>',
      options: [
        { text: 'The system killed the process while the camera was open; store the basket in SavedStateHandle or a database and test with "Don\'t keep activities"', why: 'ViewModels survive rotation, not process death.' },
        { text: 'The camera app deleted the basket', why: 'Apps can\'t touch each other\'s memory.' },
        { text: 'A rotation bug; lock the screen orientation', why: 'ViewModel already survives rotation.' },
        { text: 'Kotlin forgets variables after 30 seconds', why: 'No.' }
      ],
      answer: 0,
      hint: 'Development phones have lots of free memory.'
    }
  ],
  quiz: [
    { q: 'When should an app save the user\'s draft?', options: ['When it moves to the background', 'Only when the user taps Quit', 'Never; the OS keeps memory forever'], answer: 0, explain: 'A suspended app can be killed without notice.' },
    { q: 'In SwiftUI, the app\'s foreground/background state is read from:', options: ['@Environment(\\.scenePhase)', 'UserDefaults', 'Info.plist'], answer: 0, explain: '.active, .inactive, .background.' },
    { q: 'On Android, rotating the screen by default:', options: ['Destroys and recreates the Activity', 'Does nothing', 'Kills the process'], answer: 0, explain: 'A configuration change.' },
    { q: 'What survives Android process death?', options: ['SavedStateHandle / saved instance state and persisted data', 'Plain ViewModel fields', 'Local variables'], answer: 0, explain: 'The system restores the saved Bundle.' },
    { q: 'A navigation stack lets users:', options: ['Push detail screens and go back', 'Install the app', 'Share code between platforms'], answer: 0, explain: 'NavigationStack, NavHost.' }
  ],
  project: {
    id: 'lc-project', title: 'Make a checkout survive everything',
    kind: 'decision',
    instructions: '<p>A food app\'s checkout has a basket, a delivery address form, a chosen time slot and a payment step that opens the bank\'s app for 3-D Secure. List what can interrupt the flow on iOS and Android and how each piece of state is kept.</p>',
    prompts: [{ label: 'Interruptions to handle.', rows: 4 }, { label: 'Where each piece of state lives.', rows: 5 }],
    checklist: ['Calls, app switching, bank app handoff, rotation, low memory kill.', 'Basket: database/file, saved on change or on background.', 'Form fields: @SceneStorage / rememberSaveable / SavedStateHandle.', 'Payment: server-side state + idempotent confirm when returning.', 'Deep link back into the right step.'],
    model: '<p>Interruptions: incoming calls (inactive), switching to the bank app (background, possibly killed), rotation (Android recreate), low memory process death, and notifications that deep link elsewhere. Basket: persisted locally (SwiftData/Room) on every change and synced to the server. Address fields and selected slot: @SceneStorage on iOS, SavedStateHandle on Android. Payment: the server owns the payment intent; when the app returns via the bank\'s deep link, it asks the server for the status (idempotent), so a killed app still lands on "Order confirmed" or "Payment failed". Test with Simulator backgrounding and Android\'s "Don\'t keep activities".</p>',
    hint: 'Assume the app can be killed at every step.'
  }
});

window.LESSONS.push({
  id: 'devicefeatures',
  title: 'Device features, permissions and offline storage',
  summary: 'Using the camera, location, notifications and other device features: the permission model on iOS and Android (usage descriptions, runtime requests, denied and "ask every time"), plus where apps keep data: key-value preferences, the Keychain and Keystore, files, SQLite-based databases (SwiftData, Core Data, Room) and offline-first sync.',
  sections: [
    { heading: 'The problem', html: `<p>Phones protect users: an app can\'t use the camera, location, contacts, photos or notifications without asking, and users can say no or change their minds later in Settings. An app that requests at the wrong moment gets denied; one that forgets a required description crashes on iOS. And phones go offline in lifts and trains, so where and how data is stored decides whether the app still works.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>iOS</b>: declare why you need each protected feature in <code>Info.plist</code> (<code>NSCameraUsageDescription</code>, <code>NSLocationWhenInUseUsageDescription</code>…). Without it the app <b>crashes</b> on first access. The system shows the alert once; after a denial you can only point users to Settings.</li><li><b>Android</b>: declare in <code>AndroidManifest.xml</code> (<code>&lt;uses-permission android:name="android.permission.CAMERA"/&gt;</code>), then request at runtime with the Activity Result API (<code>rememberLauncherForActivityResult(RequestPermission())</code>). After repeated denials the system stops asking; <code>shouldShowRequestPermissionRationale</code> tells you when to explain first. Notifications need <code>POST_NOTIFICATIONS</code> since Android 13.</li><li><b>Ask in context</b>: request when the user taps "Scan barcode", not at launch.</li><li><b>Storage</b>: preferences (<code>UserDefaults</code>, DataStore) for small settings; <b>secrets</b> (tokens) in the Keychain / Android Keystore-backed encryption; <b>files</b> for images and documents; <b>databases</b> (SwiftData or Core Data, Room, SQLDelight, or SQLite directly) for structured data.</li><li><b>Offline-first</b>: read and write the local database; sync to the server in the background with a queue of pending changes.</li></ul><p>Try the permission flow in the simulated Xcode, and pick the right storage in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Each app runs in a sandbox with its own folder; it can\'t read other apps\' files. Permission decisions are stored by the OS per app; on iOS some permissions offer finer choices (approximate location, limited photo library, "Allow Once"), and Android 11+ grants one-time permissions too. Since iOS 17 and Android 14, many photo-picking flows need no permission at all because the system picker returns only the chosen images. Keychain items are encrypted by the Secure Enclave and survive app reinstall (unless removed); Android Keystore keys never leave secure hardware where available.</p>` },
    { heading: 'Worked example', html: `<pre><code>&lt;!-- iOS Info.plist --&gt;
&lt;key&gt;NSCameraUsageDescription&lt;/key&gt;
&lt;string&gt;Scan a product barcode to add it to your basket.&lt;/string&gt;

// SwiftUI: check, then ask in context
func scanTapped() async {
  switch AVCaptureDevice.authorizationStatus(for: .video) {
  case .authorized: showScanner = true
  case .notDetermined: showScanner = await AVCaptureDevice.requestAccess(for: .video)
  default: showSettingsHint = true                      // denied or restricted: explain + open Settings
  }
}

&lt;!-- AndroidManifest.xml --&gt;
&lt;uses-permission android:name="android.permission.CAMERA" /&gt;

// Compose
val launcher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted -&gt;
  if (granted) openScanner() else showRationale = true
}
Button(onClick = { launcher.launch(Manifest.permission.CAMERA) }) { Text("Scan barcode") }

// Offline-first with Room: write locally, queue for sync
@Dao interface BasketDao { @Upsert suspend fun save(item: BasketItem) }
basketDao.save(item); outbox.enqueue(SyncChange("basket", item.id))   // WorkManager uploads when online</code></pre>` },
    { heading: 'In real tools', html: `<p>iOS: AVFoundation (camera), Core Location, UserNotifications, PhotosUI picker, Keychain Services (or KeychainAccess), SwiftData/Core Data, BackgroundTasks. Android: CameraX, Fused Location Provider, WorkManager, DataStore, Room, EncryptedSharedPreferences / Tink. Cross-platform: Expo modules (expo-camera, expo-location, expo-secure-store, expo-sqlite), Flutter plugins (camera, geolocator, shared_preferences, sqflite, drift), SQLDelight for KMP. Sync engines: PowerSync, Realm/Atlas Device Sync (deprecated), Firebase offline persistence.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Asking for every permission at first launch.</li><li>Missing the iOS usage description: instant crash.</li><li>Storing tokens in UserDefaults or SharedPreferences.</li><li>Assuming the network is there; spinners forever offline.</li><li>Not handling "denied" (no way forward for the user).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Ask in context, explain the benefit, handle every answer.</li><li>Request the smallest permission (when-in-use, approximate, photo picker).</li><li>Secrets in Keychain/Keystore; data in a database; settings in preferences.</li><li>Design offline-first for core flows; show sync status.</li></ol>` }
  ],
  recap: [
    'Protected features need a declaration and a runtime request.',
    'iOS crashes without a usage description; denial means pointing to Settings.',
    'Ask in context and handle denied.',
    'Preferences for settings, Keychain/Keystore for secrets, databases for data.',
    'Offline-first: local database + sync queue.'
  ],
  exercises: [
    {
      id: 'perm-flow', title: 'A permission manager',
      instructions: '<p>Write <code>createPermissions(platform, prompt)</code>. <code>platform</code> is <code>\'ios\'</code> or <code>\'android\'</code>; <code>prompt(name)</code> is the system dialog and returns <code>true</code> (allow) or <code>false</code> (deny). Return <code>{ status(name), request(name), declared }</code> where <code>declared</code> is a Set you can add permission names to (Info.plist / manifest):</p><ul><li>Statuses: <code>\'notDetermined\'</code> (start), <code>\'granted\'</code>, <code>\'denied\'</code>.</li><li><code>request(name)</code>: if <code>name</code> was not declared, iOS throws <code>Error(\'This app has crashed because it attempted to access privacy-sensitive data without a usage description: &lt;name&gt;\')</code>; Android returns <code>\'denied\'</code> without prompting.</li><li>Granted: return <code>\'granted\'</code> without prompting.</li><li>iOS: the dialog appears only once. After a denial, <code>request</code> returns <code>\'denied\'</code> without prompting.</li><li>Android: the dialog can appear again after one denial, but after <b>two</b> denials it stops prompting and returns <code>\'denied\'</code>.</li><li>Also return <code>shouldShowRationale(name)</code>: on Android, <code>true</code> after exactly one denial; always <code>false</code> on iOS.</li></ul>',
      starter: `function createPermissions(platform, prompt) {
  const declared = new Set();
  return { declared, status: () => 'notDetermined', request: n => prompt(n) ? 'granted' : 'denied', shouldShowRationale: () => false };
}`,
      solution: `function createPermissions(platform, prompt) {
  const declared = new Set(), st = {}, denials = {};
  const status = n => st[n] || 'notDetermined';
  function request(n) {
    if (!declared.has(n)) {
      if (platform === 'ios') throw new Error('This app has crashed because it attempted to access privacy-sensitive data without a usage description: ' + n);
      return 'denied';
    }
    if (status(n) === 'granted') return 'granted';
    const max = platform === 'ios' ? 1 : 2;
    if ((denials[n] || 0) >= max) return 'denied';
    const ok = prompt(n);
    if (ok) st[n] = 'granted'; else { st[n] = 'denied'; denials[n] = (denials[n] || 0) + 1; }
    return st[n];
  }
  return { declared, status, request, shouldShowRationale: n => platform === 'android' && denials[n] === 1 };
}`,
      tests: `
        function setup(platform, answers) { let calls = 0; const p = createPermissions(platform, () => { calls++; return answers.shift(); }); p.declared.add('camera'); return { p, calls: () => calls }; }
        test('grant once', () => { const { p, calls } = setup('ios', [true]); assertEqual([p.status('camera'), p.request('camera'), p.request('camera'), calls()], ['notDetermined', 'granted', 'granted', 1]); });
        test('iOS asks only once', () => { const { p, calls } = setup('ios', [false, true]); assertEqual([p.request('camera'), p.request('camera'), calls()], ['denied', 'denied', 1]); });
        test('iOS crash without description', () => assertThrows(() => createPermissions('ios', () => true).request('location'), 'This app has crashed because it attempted to access privacy-sensitive data without a usage description: location'));
        test('Android undeclared', () => assertEqual(createPermissions('android', () => true).request('camera'), 'denied'));
        test('Android asks twice', () => { const { p, calls } = setup('android', [false, true]); assertEqual([p.request('camera'), p.shouldShowRationale('camera'), p.request('camera'), calls()], ['denied', true, 'granted', 2]); });
        test('Android stops after two denials', () => { const { p, calls } = setup('android', [false, false, true]); p.request('camera'); p.request('camera'); assertEqual([p.request('camera'), calls(), p.shouldShowRationale('camera')], ['denied', 2, false]); });
        test('no rationale on iOS', () => { const { p } = setup('ios', [false]); p.request('camera'); assertEqual(p.shouldShowRationale('camera'), false); });
      `,
      hint: 'Track status and the number of denials per permission; the platform decides how many prompts are allowed.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'perm-store', title: 'Where should it be stored?',
      instructions: '<p>Choose the right place for each piece of data in a shopping app.</p>',
      buckets: ['Preferences (UserDefaults / DataStore)', 'Keychain / Keystore', 'Local database', 'Files'],
      items: [
        { text: 'The refresh token for the user\'s session', bucket: 'Keychain / Keystore', why: 'A secret.' },
        { text: 'Dark mode on/off and preferred store', bucket: 'Preferences (UserDefaults / DataStore)', why: 'Small settings.' },
        { text: 'The product catalogue for offline browsing (2,000 items)', bucket: 'Local database', why: 'Structured, queried data.' },
        { text: 'Downloaded PDF receipts', bucket: 'Files', why: 'Documents.' },
        { text: 'Orders created offline waiting to sync', bucket: 'Local database', why: 'An outbox table.' },
        { text: 'The card PIN', bucket: 'Keychain / Keystore', why: 'Better: never store it at all.' }
      ],
      hint: 'Secret? Small setting? Many structured rows? A blob?'
    }
  ],
  quiz: [
    { q: 'What happens on iOS if an app uses the camera without NSCameraUsageDescription?', options: ['The app crashes', 'The camera works silently', 'Apple emails the developer'], answer: 0, explain: 'A privacy crash.' },
    { q: 'When should an app ask for camera permission?', options: ['When the user starts a feature that needs it', 'At first launch, together with every other permission', 'Never'], answer: 0, explain: 'In context.' },
    { q: 'Where should an access token be stored?', options: ['Keychain (iOS) or Keystore-backed storage (Android)', 'UserDefaults / SharedPreferences in plain text', 'A public file'], answer: 0, explain: 'Secrets need secure storage.' },
    { q: 'Room, SwiftData and SQLDelight are:', options: ['Local database libraries', 'Permission APIs', 'Build tools'], answer: 0, explain: 'SQLite underneath.' },
    { q: 'An offline-first app:', options: ['Reads and writes local data first and syncs in the background', 'Refuses to open without internet', 'Stores everything on the server only'], answer: 0, explain: 'Local database + sync queue.' }
  ],
  project: {
    id: 'perm-project', title: 'Plan permissions and storage for a field-inspection app',
    kind: 'decision',
    instructions: '<p>Inspectors use an app in basements with no signal. They take photos, record GPS location, fill forms and sign. Plan the permissions (when and how to ask) and the storage (what goes where) for iOS and Android.</p>',
    prompts: [{ label: 'Permissions plan.', rows: 4 }, { label: 'Storage and sync plan.', rows: 5 }],
    checklist: ['Camera and location requested at first use with explanations.', 'Handle denial: manual address entry, Settings link.', 'Forms in a local DB; photos as files referenced by rows.', 'Outbox queue with retries (WorkManager/BGTaskScheduler).', 'Auth token in Keychain/Keystore; sync status in the UI.'],
    model: '<p>Ask for camera when the inspector taps "Add photo" and for when-in-use location when starting an inspection, with a short explanation screen first; if denied, allow typing the address and show a Settings shortcut. Inspections live in a local database (SwiftData/Room via a shared KMP SQLDelight layer if both apps share logic), photos as files in the app sandbox referenced by row ids, signatures as small PNG files. Each change adds an outbox row; a background worker uploads when online with exponential backoff, photos first compressed. Tokens in Keychain/Keystore. The UI shows "3 inspections waiting to upload".</p>',
    hint: 'Assume offline; design for denial.'
  }
});

window.LESSONS.push({
  id: 'shipping',
  title: 'Building, signing and shipping to the App Store and Google Play',
  summary: 'How an app gets from your laptop to users\' phones: bundle IDs and application IDs, versions and build numbers, code signing (certificates and provisioning profiles; upload keys and Play App Signing), archives and .aab bundles, TestFlight and Play testing tracks, store review, staged rollouts and automation with Xcode Cloud, fastlane and EAS.',
  sections: [
    { heading: 'The problem', html: `<p>A web app deploys in seconds. A mobile release must be built in release mode, <b>signed</b> so the phone trusts it, uploaded, tested by real users, <b>reviewed</b> by Apple or Google, and rolled out, and the version you ship lives on phones for months. Signing errors are the most common "it works on my machine" of mobile development.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Identity</b>: a unique bundle ID (<code>com.bakery.order</code>) on iOS, application ID on Android, registered once.</li><li><b>Versions</b>: a user-facing version (<code>2.3.0</code>, CFBundleShortVersionString / versionName) and an always-increasing <b>build number</b> (CFBundleVersion / versionCode). The stores reject a build number they have already seen.</li><li><b>Signing, iOS</b>: an Apple Developer account, a distribution certificate and a provisioning profile that ties the app ID, certificate and capabilities together (Xcode\'s automatic signing manages them). <b>Android</b>: you sign the upload with an upload key; Google re-signs the app with the app signing key it keeps (Play App Signing).</li><li><b>Build</b>: Xcode <i>Product → Archive</i> produces an archive uploaded to App Store Connect; Gradle <code>bundleRelease</code> produces an <code>.aab</code> (Android App Bundle) for Play.</li><li><b>Testing</b>: TestFlight (internal and external testers); Play internal, closed and open testing tracks.</li><li><b>Review and release</b>: App Review (usually a day or two) and Play review; then a phased (iOS) or staged (Android, e.g. 10% → 50% → 100%) rollout you can pause.</li></ul><p>Walk the release train in the workflow; check a release in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Code signing is public-key cryptography: the build is hashed and signed with your private key; the device checks the signature against a certificate chain rooted in Apple or Google, so nobody can tamper with the app after you built it. On iOS the provisioning profile also lists entitlements (push notifications, iCloud, Apple Pay); a capability missing from the profile fails the build or the upload. An Android App Bundle lets Play generate optimised APKs per device (only the right CPU, screen density and language resources). Builds are processed after upload (bitcode is gone; dSYM files symbolicate crash reports).</p>` },
    { heading: 'Worked example', html: `<pre><code># iOS release with fastlane (Fastfile)
lane :beta do
  increment_build_number(build_number: latest_testflight_build_number + 1)
  build_app(scheme: "Bakery", export_method: "app-store")       # archive + sign
  upload_to_testflight(changelog: "Order-ahead fixes")
end

# Android (app/build.gradle.kts)
android {
  defaultConfig { applicationId = "com.bakery.order"; versionCode = 231; versionName = "2.3.1" }
  signingConfigs { create("upload") { storeFile = file(System.getenv("UPLOAD_KEYSTORE")); … } }
  buildTypes { release { isMinifyEnabled = true; signingConfig = signingConfigs["upload"] } }
}
$ ./gradlew bundleRelease          # app/build/outputs/bundle/release/app-release.aab

# React Native / Expo
$ eas build --platform all --profile production
$ eas submit --platform ios</code></pre>` },
    { heading: 'In real tools', html: `<p>App Store Connect, TestFlight, Xcode Organizer, Xcode Cloud; Google Play Console, internal app sharing, Play Integrity; fastlane (match for shared signing, supply, pilot), Bitrise, Codemagic, GitHub Actions with macOS runners, Expo EAS Build/Submit/Update; Firebase App Distribution for quick testers; Crashlytics or Sentry for crash reports. Store rules change often: new Play developer accounts need a closed test with testers before production; Apple requires building with a recent Xcode and SDK.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Reusing a build number.</li><li>Losing the Android upload key or the iOS distribution certificate\'s private key (back them up; use Play App Signing and fastlane match).</li><li>Committing keystores or passwords to Git.</li><li>Shipping to 100% at once with no crash monitoring.</li><li>Rejections for missing privacy details, login for reviewers, or placeholder content.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Automate versioning, signing and upload in CI.</li><li>Keep signing secrets in a secret store.</li><li>Always go through TestFlight / a testing track.</li><li>Staged rollout with crash-free-users monitoring; halt on regressions.</li></ol>` }
  ],
  recap: [
    'Bundle/application ID, version and an always-increasing build number.',
    'Signing proves the app is yours: certificates + profiles; upload key + Play App Signing.',
    'Archive (.ipa) and Android App Bundle (.aab).',
    'TestFlight and Play testing tracks before review.',
    'Phased/staged rollouts with monitoring; automate with fastlane/EAS/CI.'
  ],
  exercises: [
    {
      id: 'ship-check', title: 'A release preflight check',
      instructions: '<p>Write <code>preflight(release, store)</code> returning an array of problem strings (empty when ready). <code>release</code>: <code>{ platform, appId, version, build, signedWith, capabilities }</code>; <code>store</code>: <code>{ appId, lastBuild, lastVersion, profileCapabilities, uploadKey }</code>. Check in this order:</p><ol><li><code>appId</code> differs from <code>store.appId</code> → <code>\'App ID com.x does not match com.y\'</code> (release first, store second).</li><li><code>version</code> not <code>major.minor.patch</code> digits → <code>\'Version 2.3 is not major.minor.patch\'</code>.</li><li>Version lower than <code>store.lastVersion</code> (compare numerically, part by part) → <code>\'Version 2.2.0 is lower than live 2.3.0\'</code>.</li><li><code>build &lt;= store.lastBuild</code> → <code>\'Build 230 must be greater than 230\'</code>.</li><li>iOS: each capability not in <code>store.profileCapabilities</code> → <code>\'Provisioning profile is missing capability push\'</code> (one string per missing capability, in order).</li><li>Android: <code>signedWith !== store.uploadKey</code> → <code>\'Signed with debug, expected upload-2024\'</code>.</li></ol><p>Skip check 3 if check 2 failed.</p>',
      starter: `function preflight(release, store) {
  return [];
}`,
      solution: `function preflight(release, store) {
  const p = [];
  if (release.appId !== store.appId) p.push('App ID ' + release.appId + ' does not match ' + store.appId);
  const ok = /^\\d+\\.\\d+\\.\\d+$/.test(release.version);
  if (!ok) p.push('Version ' + release.version + ' is not major.minor.patch');
  else if (store.lastVersion) {
    const a = release.version.split('.').map(Number), b = store.lastVersion.split('.').map(Number);
    const cmp = a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
    if (cmp < 0) p.push('Version ' + release.version + ' is lower than live ' + store.lastVersion);
  }
  if (release.build <= store.lastBuild) p.push('Build ' + release.build + ' must be greater than ' + store.lastBuild);
  if (release.platform === 'ios') (release.capabilities || []).forEach(c => { if (!(store.profileCapabilities || []).includes(c)) p.push('Provisioning profile is missing capability ' + c); });
  if (release.platform === 'android' && release.signedWith !== store.uploadKey) p.push('Signed with ' + release.signedWith + ', expected ' + store.uploadKey);
  return p;
}`,
      tests: `
        const ios = { appId: 'com.bakery.order', lastBuild: 230, lastVersion: '2.3.0', profileCapabilities: ['push', 'applepay'] };
        const and = { appId: 'com.bakery.order', lastBuild: 230, lastVersion: '2.3.0', uploadKey: 'upload-2024' };
        test('ready', () => assertEqual(preflight({ platform: 'ios', appId: 'com.bakery.order', version: '2.3.1', build: 231, capabilities: ['push'] }, ios), []));
        test('build number', () => assertEqual(preflight({ platform: 'ios', appId: 'com.bakery.order', version: '2.3.1', build: 230, capabilities: [] }, ios), ['Build 230 must be greater than 230']));
        test('version format skips compare', () => assertEqual(preflight({ platform: 'android', appId: 'com.bakery.order', version: '2.3', build: 231, signedWith: 'upload-2024' }, and), ['Version 2.3 is not major.minor.patch']));
        test('numeric compare', () => { assertEqual(preflight({ platform: 'android', appId: 'com.bakery.order', version: '2.10.0', build: 231, signedWith: 'upload-2024' }, and), []); assertEqual(preflight({ platform: 'android', appId: 'com.bakery.order', version: '2.2.9', build: 231, signedWith: 'upload-2024' }, and), ['Version 2.2.9 is lower than live 2.3.0']); });
        test('capabilities', () => assertEqual(preflight({ platform: 'ios', appId: 'com.bakery.order', version: '2.4.0', build: 240, capabilities: ['push', 'icloud', 'nfc'] }, ios), ['Provisioning profile is missing capability icloud', 'Provisioning profile is missing capability nfc']));
        test('everything wrong, in order', () => assertEqual(preflight({ platform: 'android', appId: 'com.bakery.orders', version: '1.0.0', build: 5, signedWith: 'debug' }, and), ['App ID com.bakery.orders does not match com.bakery.order', 'Version 1.0.0 is lower than live 2.3.0', 'Build 5 must be greater than 230', 'Signed with debug, expected upload-2024']));
      `,
      hint: 'Push messages in the listed order; compare versions as arrays of numbers, not strings ("2.10" > "2.9").'
    },
    {
      kind: 'scenario', type: 'sort', id: 'ship-terms', title: 'Apple or Google?',
      instructions: '<p>Sort each release term by the store it belongs to.</p>',
      buckets: ['Apple (App Store)', 'Google (Play)'],
      items: [
        { text: 'TestFlight', bucket: 'Apple (App Store)', why: 'Apple\'s beta testing.' },
        { text: 'Android App Bundle (.aab)', bucket: 'Google (Play)', why: 'Play\'s upload format.' },
        { text: 'Provisioning profile', bucket: 'Apple (App Store)', why: 'Ties app ID, certificate, devices and capabilities.' },
        { text: 'Upload key + app signing key', bucket: 'Google (Play)', why: 'Play App Signing.' },
        { text: 'versionCode', bucket: 'Google (Play)', why: 'Android\'s build number.' },
        { text: 'CFBundleVersion', bucket: 'Apple (App Store)', why: 'iOS build number.' },
        { text: 'Internal, closed and open testing tracks', bucket: 'Google (Play)', why: 'Play Console tracks.' }
      ],
      hint: 'Xcode/App Store Connect words vs Gradle/Play Console words.'
    }
  ],
  quiz: [
    { q: 'Why must each upload have a higher build number?', options: ['The stores identify builds by it and reject repeats', 'It makes the app faster', 'It sets the price'], answer: 0, explain: 'CFBundleVersion / versionCode.' },
    { q: 'An iOS provisioning profile ties together:', options: ['The app ID, signing certificate and capabilities (and devices for development)', 'Screenshots and description', 'The user\'s Apple ID'], answer: 0, explain: 'Xcode can manage it automatically.' },
    { q: 'With Play App Signing:', options: ['You sign uploads with an upload key; Google signs releases with the app signing key', 'Apps are not signed', 'You upload APKs signed with a debug key'], answer: 0, explain: 'A lost upload key can be reset.' },
    { q: 'A staged rollout means:', options: ['Releasing to a percentage of users first and increasing it', 'Releasing only on weekends', 'Testing only on emulators'], answer: 0, explain: 'Pause if crashes rise.' },
    { q: 'Which tool automates building, signing and uploading for iOS and Android?', options: ['fastlane (or EAS for Expo)', 'Prettier', 'Vite'], answer: 0, explain: 'Also Xcode Cloud, Bitrise, Codemagic.' }
  ],
  project: {
    id: 'ship-project', title: 'Design a release process for a two-person team',
    kind: 'decision',
    instructions: '<p>Two developers ship a React Native (Expo) app every two weeks and once broke login for all users. Design their release process: versioning, signing secrets, testing, review, rollout and rollback.</p>',
    prompts: [{ label: 'Process from merge to 100%.', rows: 6 }, { label: 'Safety nets.', rows: 3 }],
    checklist: ['Automated build numbers and version tags.', 'EAS Build in CI with credentials in EAS/secret store.', 'Internal testers via TestFlight / internal track; smoke test checklist incl. login.', 'Phased/staged rollout; Sentry/Crashlytics monitoring; halt rule.', 'OTA updates (EAS Update) for JS-only hotfixes, within store rules.'],
    model: '<p>Merging to <code>release</code> triggers CI: tests, then <code>eas build --auto-submit</code> with auto-incremented build numbers and credentials stored in EAS. Builds go to TestFlight internal testers and the Play internal track; a 10-minute smoke checklist (login, order, payment, push) runs on real devices. After review, iOS uses a phased release and Android a 10% → 50% → 100% staged rollout over three days, watching crash-free users in Sentry; a drop below 99.5% halts the rollout. JS-only regressions can be fixed with an EAS Update to the affected channel; native changes need a new build. Tag each release in Git.</p>',
    hint: 'Automate, test with real people, roll out slowly, watch crashes.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Which approach shares business logic but keeps native UIs?', options: ['Kotlin Multiplatform', 'Flutter', 'A PWA'], answer: 0, explain: 'KMP.' },
  { q: 'A suspended iOS app can be:', options: ['Terminated by the system without running any more code', 'Never stopped', 'Upgraded silently by the user'], answer: 0, explain: 'Save on background.' },
  { q: 'On Android, a ViewModel survives rotation but not:', options: ['Process death', 'A button tap', 'Scrolling'], answer: 0, explain: 'Use SavedStateHandle or a database.' },
  { q: 'What crashes an iOS app on first camera access?', options: ['A missing NSCameraUsageDescription', 'Dark mode', 'A long app name'], answer: 0, explain: 'Info.plist usage description.' },
  { q: 'The Android upload format for Google Play is:', options: ['An Android App Bundle (.aab)', 'A .dmg', 'A .ipa'], answer: 0, explain: '.ipa is iOS.' }
);
