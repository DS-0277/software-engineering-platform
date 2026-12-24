// Frameworks, Libraries & Tools · Chapter 24 · Cross-platform mobile and desktop

window.LESSONS.push({
  id: 'kmpshared',
  title: 'Kotlin Multiplatform: share the logic, keep native UIs',
  summary: 'How Kotlin Multiplatform (KMP) shares networking, storage and business rules between Android and iOS: source sets (commonMain, androidMain, iosMain), expect/actual declarations, multiplatform libraries (Ktor, kotlinx.serialization, SQLDelight or Room), and calling shared Kotlin from Swift.',
  sections: [
    { heading: 'The problem', html: `<p>Two native apps (Chapters 22 and 23) means writing the same price rules, validation, API client and caching twice, and the two versions slowly disagree: iOS rounds the dozen discount one way, Android another. Rewriting everything in a cross-platform UI framework fixes that but changes the whole UI stack. Kotlin Multiplatform takes the middle road: one Kotlin codebase for the logic, SwiftUI and Compose for the screens.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li>A <b>shared module</b> has source sets: <code>commonMain</code> (pure Kotlin that compiles everywhere), <code>androidMain</code> and <code>iosMain</code> (platform-specific code), and matching test sets.</li><li><b>expect/actual</b>: declare <code>expect fun platformName(): String</code> in common code and provide <code>actual</code> implementations per platform. Many teams prefer a plain interface implemented per platform and injected.</li><li><b>Libraries</b> that work in common code: <b>Ktor client</b> (HTTP), <b>kotlinx.serialization</b> (JSON), <b>kotlinx.coroutines</b> and Flow, <b>kotlinx-datetime</b>, <b>SQLDelight</b> or <b>Room</b> (KMP-ready), <b>Koin</b> for DI.</li><li><b>Android</b> uses the shared module like any Gradle module.</li><li><b>iOS</b> gets a compiled <b>framework</b> (via an Xcode build phase, CocoaPods or Swift Package Manager). Swift sees Kotlin classes as Objective-C-style types; tools like SKIE or the newer Swift export turn suspend functions into <code>async</code> and Flows into <code>AsyncSequence</code>.</li><li>Typical split: share the data and domain layers (and often ViewModels); keep UI native.</li></ul><p>Follow one change through both platforms in the 3D lab.</p>` },
    { heading: 'Under the hood', html: `<p>The Kotlin compiler has several back ends. For Android, common and Android code compile to JVM bytecode as usual. For iOS, <b>Kotlin/Native</b> compiles common and iOS code through LLVM to native machine code and packs it into an Apple framework with an Objective-C header, which is how Swift can import it. Kotlin/Native has its own memory manager with a garbage collector, separate from Swift\'s ARC, so objects crossing the boundary are tracked by both. Code in <code>commonMain</code> can\'t touch <code>java.*</code> or <code>UIKit</code>: the compiler only allows APIs available on every target, which is what keeps the shared code honest.</p>` },
    { heading: 'Worked example', html: `<pre><code>// shared/src/commonMain/kotlin/Basket.kt
class Basket {
    private val items = mutableMapOf&lt;Product, Int&gt;()
    fun add(p: Product, qty: Int) { items[p] = (items[p] ?: 0) + qty }
    val total: Double get() = items.entries.sumOf { (p, q) -&gt; p.price * q * if (q &gt;= 12) 0.9 else 1.0 }
}

class MenuRepository(private val client: HttpClient) {
    suspend fun menu(): List&lt;Product&gt; = client.get("https://api.bakery.example/menu").body()
}

expect fun deviceName(): String                         // common
// androidMain:  actual fun deviceName() = android.os.Build.MODEL
// iosMain:      actual fun deviceName() = UIDevice.currentDevice.name

// Android (Compose)
val total = basket.total

// iOS (Swift)
import Shared
let basket = Basket()
basket.add(p: croissant, qty: 12)
Text(String(format: "£%.2f", basket.total))
let menu = try await MenuRepository(client: client).menu()   // via SKIE / Swift export</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>The KMP wizard (kmp.jetbrains.com) and Android Studio / IntelliJ IDEA (with the Kotlin Multiplatform plugin) create a shared module plus Android and iOS apps.</li><li>Google supports KMP for Android libraries; Jetpack Room, DataStore, ViewModel and Lifecycle have multiplatform versions.</li><li>Well-known adopters share logic between apps that keep native UI (for example networking and persistence layers).</li><li>Fleet or Xcode is still used for the Swift side; iOS builds still need a Mac.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Trying to share everything on day one; start with models, networking and validation.</li><li>Reaching for <code>expect/actual</code> for large features instead of an interface with platform implementations.</li><li>Leaving iOS developers out: an awkward Swift API makes them dislike the shared module.</li><li>Huge frameworks and slow iOS builds because every dependency is exported.</li><li>Forgetting to run common tests on both targets (Kotlin/Native can differ in edge cases).</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Share data and domain layers first; consider shared ViewModels later.</li><li>Design the shared API for Swift callers too (simple types, async-friendly).</li><li>Run <code>commonTest</code> on JVM and iOS simulator in CI.</li><li>Keep platform code thin, behind interfaces.</li><li>Agree on ownership: who reviews shared module changes from each platform team.</li></ul>` }
  ],
  recap: [
    'KMP shares Kotlin logic; UI stays SwiftUI and Compose.',
    'commonMain / androidMain / iosMain; expect/actual or interfaces.',
    'Ktor, kotlinx.serialization, coroutines, SQLDelight/Room in common code.',
    'iOS consumes a Kotlin/Native framework from Swift.'
  ],
  exercises: [
    {
      id: 'kmp-sourcesets', title: 'What may common code use?',
      instructions: '<p>Model the compiler\'s rule for source sets. <code>checkSourceSets(files)</code> takes files <code>{ set, imports }</code> where <code>set</code> is <code>\'commonMain\'</code>, <code>\'androidMain\'</code> or <code>\'iosMain\'</code>, and <code>imports</code> are package names. Allowed packages:</p><ul><li>every set: names starting with <code>kotlin.</code>, <code>kotlinx.</code>, <code>io.ktor.</code> or <code>app.</code> (your own code),</li><li>androidMain also: <code>android.</code>, <code>androidx.</code> and <code>java.</code>,</li><li>iosMain also: <code>platform.</code> (Apple frameworks, e.g. <code>platform.UIKit</code>).</li></ul><p>Return an array of errors <code>\'&lt;set&gt;: Unresolved reference: &lt;import&gt;\'</code> in file and import order, or <code>[]</code>. Also check <code>expect</code>/<code>actual</code>: files may have <code>expects: [...]</code> (in commonMain) and <code>actuals: [...]</code> (in platform sets); every expect needs an actual in <b>both</b> androidMain and iosMain, else add <code>"Expected function \'&lt;name&gt;\' has no actual declaration in module for &lt;Android|iOS&gt;"</code> (Android before iOS, expects in order) after the import errors.</p>',
      starter: `function checkSourceSets(files) {
  return [];
}`,
      solution: `function checkSourceSets(files) {
  const base = ['kotlin.', 'kotlinx.', 'io.ktor.', 'app.'];
  const extra = { commonMain: [], androidMain: ['android.', 'androidx.', 'java.'], iosMain: ['platform.'] };
  const errs = [];
  for (const f of files) {
    const ok = base.concat(extra[f.set] || []);
    for (const imp of f.imports || []) if (!ok.some(p => imp.startsWith(p))) errs.push(f.set + ': Unresolved reference: ' + imp);
  }
  const expects = files.filter(f => f.set === 'commonMain').flatMap(f => f.expects || []);
  const actuals = set => new Set(files.filter(f => f.set === set).flatMap(f => f.actuals || []));
  const a = actuals('androidMain'), i = actuals('iosMain');
  for (const e of expects) {
    if (!a.has(e)) errs.push("Expected function '" + e + "' has no actual declaration in module for Android");
    if (!i.has(e)) errs.push("Expected function '" + e + "' has no actual declaration in module for iOS");
  }
  return errs;
}`,
      tests: `
        test('all good', () => assertEqual(checkSourceSets([{ set: 'commonMain', imports: ['kotlinx.coroutines.flow.Flow', 'io.ktor.client.HttpClient'], expects: ['deviceName'] }, { set: 'androidMain', imports: ['android.os.Build'], actuals: ['deviceName'] }, { set: 'iosMain', imports: ['platform.UIKit.UIDevice'], actuals: ['deviceName'] }]), []));
        test('java in common', () => assertEqual(checkSourceSets([{ set: 'commonMain', imports: ['java.time.LocalDate', 'kotlinx.datetime.LocalDate'] }]), ['commonMain: Unresolved reference: java.time.LocalDate']));
        test('UIKit on Android', () => assertEqual(checkSourceSets([{ set: 'androidMain', imports: ['platform.UIKit.UIDevice'] }]), ['androidMain: Unresolved reference: platform.UIKit.UIDevice']));
        test('missing actual', () => assertEqual(checkSourceSets([{ set: 'commonMain', imports: [], expects: ['deviceName', 'uuid'] }, { set: 'androidMain', imports: [], actuals: ['deviceName', 'uuid'] }, { set: 'iosMain', imports: [], actuals: ['uuid'] }]), ["Expected function 'deviceName' has no actual declaration in module for iOS"]));
        test('import errors first', () => assertEqual(checkSourceSets([{ set: 'commonMain', imports: ['android.util.Log'], expects: ['x'] }]), ['commonMain: Unresolved reference: android.util.Log', "Expected function 'x' has no actual declaration in module for Android", "Expected function 'x' has no actual declaration in module for iOS"]));
      `,
      hint: 'One allow-list per source set, then a second pass for expect/actual.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'kmp-where', title: 'Shared or platform?',
      instructions: '<p>In a KMP bakery app with native UIs, where does each piece belong?</p>',
      buckets: ['commonMain (shared)', 'androidMain / Android app', 'iosMain / iOS app'],
      items: [
        { text: 'The dozen-discount price rule', bucket: 'commonMain (shared)', why: 'Pure logic.' },
        { text: 'The Ktor API client and JSON models', bucket: 'commonMain (shared)', why: 'Multiplatform libraries.' },
        { text: 'The Jetpack Compose menu screen', bucket: 'androidMain / Android app', why: 'Native Android UI.' },
        { text: 'A Home Screen widget built with WidgetKit', bucket: 'iosMain / iOS app', why: 'Apple-only API.' },
        { text: 'Reading the battery level with BatteryManager', bucket: 'androidMain / Android app', why: 'An actual implementation for Android.' },
        { text: 'Order validation (max 50 items, pickup time in opening hours)', bucket: 'commonMain (shared)', why: 'Business rules.' }
      ],
      hint: 'If it mentions a platform API, it isn\'t common.'
    }
  ],
  quiz: [
    { q: 'What does KMP share by default?', options: ['Business logic and data layers', 'The whole UI', 'Only images'], answer: 0, explain: 'UI stays native unless you add Compose Multiplatform.' },
    { q: 'Which declaration pair provides platform-specific implementations?', options: ['expect / actual', 'import / export', 'val / var'], answer: 0, explain: 'Or interfaces.' },
    { q: 'How does Kotlin code run on iOS?', options: ['Compiled by Kotlin/Native into a native framework', 'In a JVM on the iPhone', 'In a web view'], answer: 0, explain: 'LLVM back end.' },
    { q: 'Which HTTP client works in commonMain?', options: ['Ktor client', 'OkHttp only', 'URLSession'], answer: 0, explain: 'Ktor has engines per platform.' },
    { q: 'Can commonMain import java.time?', options: ['No, only APIs available on every target', 'Yes', 'Only on Fridays'], answer: 0, explain: 'Use kotlinx-datetime.' }
  ],
  project: {
    id: 'kmp-project', title: 'Plan a KMP migration',
    kind: 'decision',
    instructions: '<p>The bakery has separate native apps (SwiftUI and Compose) with duplicated logic and bugs that differ by platform. Plan how to introduce KMP without a rewrite: what moves first, how iOS consumes it, and how the team works.</p>',
    prompts: [{ label: 'Order of migration.', rows: 5 }, { label: 'iOS integration and team process.', rows: 4 }],
    checklist: ['Start with models + pricing + validation (pure logic).', 'Then networking (Ktor) and caching (SQLDelight/Room).', 'Ship the shared module to iOS via SPM; async-friendly API.', 'Shared tests run on both targets in CI.', 'Both platform teams review shared code.'],
    model: '<p>Step 1: a <code>shared</code> module with models, the pricing and validation rules and their tests, used by Android immediately and by iOS through an XCFramework published as a Swift package. Step 2: replace both API clients with one Ktor client plus kotlinx.serialization, exposing suspend functions that SKIE (or Swift export) turns into Swift <code>async</code>. Step 3: shared caching with SQLDelight. UI stays native. CI runs <code>commonTest</code> on JVM and the iOS simulator; a CODEOWNERS rule requires one Android and one iOS reviewer for <code>shared/</code>. The differing-discount bug disappears because there is now one implementation.</p>',
    hint: 'Move the code that causes cross-platform bugs first.'
  }
});

window.LESSONS.push({
  id: 'composemulti',
  title: 'Compose Multiplatform: one Kotlin UI on Android, iOS, desktop and web',
  summary: 'Extending KMP to the UI layer with Compose Multiplatform: the same composables on Android, iOS, desktop (JVM) and the web (Wasm), how it renders on each platform, resources, navigation and lifecycle in common code, and mixing it with SwiftUI or UIKit where native screens are better.',
  sections: [
    { heading: 'The problem', html: `<p>KMP shares logic but leaves two UI codebases. Small teams, internal tools and design-heavy apps often want one UI too. If the team already knows Jetpack Compose, Compose Multiplatform (from JetBrains) lets the same composables run on iOS, desktop and the browser, with an escape hatch to native views where needed.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li>Composables live in <code>commonMain</code> and use the same APIs as Jetpack Compose: <code>Column</code>, <code>Row</code>, <code>LazyColumn</code>, Material 3, <code>remember</code>, state.</li><li><b>Entry points</b>: Android\'s <code>setContent { App() }</code>; iOS\'s <code>ComposeUIViewController { App() }</code>, shown from SwiftUI with a <code>UIViewControllerRepresentable</code>; desktop\'s <code>application { Window { App() } }</code>; web\'s <code>ComposeViewport { App() }</code>.</li><li><b>Resources</b>: images, strings and fonts in <code>composeResources</code> with generated accessors (<code>Res.string.add_to_basket</code>).</li><li><b>Common libraries</b>: navigation, ViewModel and lifecycle from Jetpack have multiplatform versions; images with Coil 3.</li><li><b>Interop</b>: embed native views in Compose (<code>UIKitView</code>, <code>AndroidView</code>) or Compose inside native screens, so a map or the camera can stay native.</li></ul>` },
    { heading: 'Under the hood', html: `<p>On Android, Compose Multiplatform <b>is</b> Jetpack Compose. On iOS, desktop and web, it draws every pixel itself with <b>Skia</b> (through Skiko), the 2D graphics engine Chrome and Flutter also use: Material buttons look identical everywhere rather than turning into UIKit buttons. To feel native, it implements iOS scrolling physics, text selection, accessibility (mapping semantics to VoiceOver) and IME input. The iOS app ships the Kotlin/Native framework plus the Skia renderer, so download size grows by several megabytes compared with pure SwiftUI.</p>` },
    { heading: 'Worked example', html: `<pre><code>// commonMain
@Composable
fun App() = MaterialTheme {
    var basket by remember { mutableStateOf(0) }
    Column(Modifier.padding(16.dp)) {
        Text(stringResource(Res.string.menu_title), style = MaterialTheme.typography.headlineSmall)
        ProductRow(Product.croissant, onAdd = { basket++ })
        Text("Basket: $basket")
    }
}

// iosMain
fun MainViewController() = ComposeUIViewController { App() }

// iosApp/ContentView.swift
struct ComposeView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -&gt; UIViewController { MainViewControllerKt.MainViewController() }
    func updateUIViewController(_ vc: UIViewController, context: Context) {}
}

// desktopMain
fun main() = application { Window(onCloseRequest = ::exitApplication, title = "Bakery") { App() } }</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>Compose Multiplatform for iOS is stable (since version 1.8); web (Wasm) is newer.</li><li>Compose Hot Reload updates desktop UI as you edit.</li><li>JetBrains\' own desktop tools and many internal dashboards use Compose for Desktop.</li><li>Previews for common code work in Android Studio and IntelliJ IDEA.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Expecting native iOS controls; it is Material (or your own design system) drawn by Skia.</li><li>Ignoring iOS conventions (back swipe, safe areas, large titles) and getting a non-native feel.</li><li>Rewriting a camera or map screen in Compose instead of embedding the native view.</li><li>Not testing accessibility with VoiceOver.</li><li>Choosing it without Kotlin skills on the team.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Use your own design system so the app looks intentionally consistent.</li><li>Keep platform-specific screens native where they matter (payments, maps, camera).</li><li>Measure app size and start-up on iOS early.</li><li>Test on real iPhones, including VoiceOver and Dynamic Type.</li><li>Share ViewModels and navigation in common code with the multiplatform Jetpack libraries.</li></ul>` }
  ],
  recap: [
    'Compose Multiplatform = Jetpack Compose APIs on Android, iOS, desktop and web.',
    'Non-Android targets render with Skia; Android uses Jetpack Compose itself.',
    'Common resources, navigation, ViewModel; native interop both ways.',
    'Trade-offs: app size, native feel, accessibility testing.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'choice', id: 'cmpm-fit', title: 'Is Compose Multiplatform a fit?',
      instructions: '<p>Which team gains the most from Compose Multiplatform?</p>',
      options: [
        { text: 'A five-person Android team asked to ship an iOS version and a desktop admin tool with a custom brand design', why: 'Existing Compose skills, custom design (no need for native controls), three targets.' },
        { text: 'An iOS-only team building an Apple Watch and visionOS experience', why: 'Apple-only platforms are SwiftUI territory.' },
        { text: 'A React web team building a marketing site', why: 'A web framework fits better.' },
        { text: 'A team whose app is mainly a camera and AR experience', why: 'Mostly native APIs; little shared UI to gain.' }
      ],
      answer: 0,
      hint: 'Who already knows Compose and needs several targets?'
    },
    {
      kind: 'scenario', type: 'sort', id: 'cmpm-entry', title: 'Match the entry point',
      instructions: '<p>Sort each snippet into the platform it starts the shared <code>App()</code> on.</p>',
      buckets: ['Android', 'iOS', 'Desktop', 'Web'],
      items: [
        { text: 'setContent { App() } in an Activity', bucket: 'Android', why: 'Jetpack Compose.' },
        { text: 'ComposeUIViewController { App() }', bucket: 'iOS', why: 'Returns a UIViewController.' },
        { text: 'application { Window(onCloseRequest = ::exitApplication) { App() } }', bucket: 'Desktop', why: 'JVM desktop.' },
        { text: 'ComposeViewport(document.body!!) { App() }', bucket: 'Web', why: 'Wasm in the browser.' },
        { text: 'A UIViewControllerRepresentable wrapping the shared view controller in SwiftUI', bucket: 'iOS', why: 'SwiftUI host.' }
      ],
      hint: 'Each platform has its own host.'
    }
  ],
  quiz: [
    { q: 'On iOS, Compose Multiplatform draws with:', options: ['Skia, its own renderer', 'UIKit buttons', 'A web view'], answer: 0, explain: 'Pixels drawn by Compose.' },
    { q: 'On Android, Compose Multiplatform is:', options: ['Jetpack Compose', 'A web view', 'Flutter'], answer: 0, explain: 'Same library.' },
    { q: 'How do you keep a native map screen inside a Compose Multiplatform app on iOS?', options: ['UIKitView interop', 'Rewrite the map', 'It is impossible'], answer: 0, explain: 'Interop both ways.' },
    { q: 'A typical cost on iOS compared with SwiftUI:', options: ['Bigger app size', 'No App Store access', 'No Swift interop'], answer: 0, explain: 'Runtime and renderer ship with the app.' },
    { q: 'Shared strings and images live in:', options: ['composeResources with generated Res accessors', 'Info.plist', 'strings.xml only'], answer: 0, explain: 'Multiplatform resources.' }
  ],
  project: {
    id: 'cmpm-project', title: 'Shared screens, native screens',
    kind: 'decision',
    instructions: '<p>The bakery wants an iOS app fast, built by its Android team. Decide which screens to build in Compose Multiplatform and which to keep or make native, and how you\'ll check the iOS app still feels right.</p>',
    prompts: [{ label: 'Shared vs native screens.', rows: 5 }, { label: 'How you check quality on iOS.', rows: 3 }],
    checklist: ['Menu, product, basket, order history in shared Compose.', 'Apple Pay / payment sheet and maps native.', 'iOS navigation conventions (back swipe, safe areas).', 'VoiceOver and Dynamic Type tests on devices.', 'App size and start-up measured.'],
    model: '<p>Shared: menu, product detail, basket, order history and settings, using the brand design system and multiplatform navigation and ViewModels. Native: Apple Pay (PassKit sheet), the store map (MapKit through <code>UIKitView</code>), and a Home Screen widget in SwiftUI. Quality: iOS testers on TestFlight from week one; VoiceOver walkthroughs of the checkout; the largest text size; back swipe on every pushed screen; size and launch time compared with a SwiftUI prototype. If a screen keeps fighting iOS conventions, it moves to SwiftUI.</p>',
    hint: 'Native where the platform owns the experience.'
  }
});

window.LESSONS.push({
  id: 'reactnative',
  title: 'React Native at a glance',
  summary: 'A first look at React Native and Expo: React components that become real views of iOS and Android, how it differs from Flutter and Kotlin Multiplatform, a small app that you can change right here, and when to choose it. Chapter 26 teaches it in detail.',
  sections: [
    { heading: 'The problem', html: fm`
A web team knows React and TypeScript. Now the company wants an app for iPhone and Android. Two new teams with two new languages are expensive, and a website in a frame does not feel like an app.

**React Native brings the way React works to the phone.** This lesson is only the overview that you need to compare the approaches in this chapter. **A whole chapter is about React Native**, with 26 lessons and real apps that run in the page: [[#rn-libraries|start with its libraries]].` },
    { heading: 'How it works', html: fm`
- **React stays React:** components, props, state and hooks, as in [[#react-jsx|the React chapter]].
- **Other building blocks:** ‹<View>›, ‹<Text>›, ‹<Pressable>› and ‹<FlatList>› in place of HTML. Styles are objects, and the layout is Flexbox.
- **Expo** is the framework around it: new projects, navigation with files, camera and notifications, builds for both stores.
- **Fast Refresh** brings a change into the running app in less than a second.
- **Updates over the air:** a repair in JavaScript can reach installed apps without a new version in the store.` },
    { heading: 'Under the hood', html: fm`
Your JavaScript runs in the engine **Hermes** inside the app. React Native's renderer turns the components into **real views of the system**: a text is a text view of iOS or Android, and scrolling is the scrolling of the phone. There is no browser in it. If something is missing, you write a small module in Swift and Kotlin.

The price: the app carries an engine and your JavaScript with it, and the two systems do not look exactly the same, because their views are not the same.` },
    { heading: 'Worked example', html: fm`
A small menu with a basket. It is real React Native code: tap on the phone, then change something and press **Run**. It runs in this page with React Native's web version, so the look can differ a little from a real phone.` },
    { heading: 'In real tools', html: fm`
<table><tr><th></th><th>React Native</th><th>Flutter</th><th>Kotlin Multiplatform</th></tr><tr><td>Language</td><td>TypeScript</td><td>Dart</td><td>Kotlin, and Swift for the iPhone screens if you like</td></tr><tr><td>What you see</td><td>Views of the system</td><td>Widgets painted by Flutter</td><td>Native screens, or shared ones with Compose</td></tr><tr><td>What is shared</td><td>Nearly everything</td><td>Nearly everything</td><td>As much as you want: only the logic, or the screens too</td></tr><tr><td>Strong when</td><td>your team knows React</td><td>the design is your own and the same everywhere</td><td>you already have an Android team</td></tr></table>

Discord, Shopify, Coinbase and Bluesky ship apps with React Native.` },
    { heading: 'Common mistakes', html: fm`
- **Expecting the website to run in it.** You share logic and types, not HTML and CSS.
- **Text without ‹<Text>›**, the first red screen of every web developer.
- **Judging it by articles from 2019.** The slow "bridge" that they describe is gone.
- **Never testing on Android**, because the whole team has iPhones.` },
    { heading: 'Best practices', html: fm`
- Start with Expo.
- Take it when React is already in the house, and when the app consists of lists, forms and pages.
- For a game or a video editor, look at other tools.
- Try it with one real screen before you decide.` }
  ],
  apps: [
    { id: 'glance-menu', title: 'A menu with a basket', after: 'Worked example', knobs: ['os'],
      brief: 'Tap the breads. Then add one of your own to the list at the top.',
      code: fl`
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const menu = [
  { id: 1, name: '🥐 Croissant', price: 2.4 },
  { id: 2, name: '🥖 Baguette', price: 1.9 },
  { id: 3, name: '🥨 Pretzel', price: 1.7 },
];

export default function App() {
  const [total, setTotal] = useState(0);

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>Little Oven</Text>
      <FlatList
        data={menu}
        keyExtractor={bread => String(bread.id)}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" style={s.row} onPress={() => setTotal(total + item.price)}>
            <Text style={s.text}>{item.name}</Text>
            <Text style={s.text}>£{item.price.toFixed(2)}</Text>
          </Pressable>
        )}
      />
      <View style={s.bar}>
        <Text style={s.barText}>Basket: £{total.toFixed(2)}</Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, backgroundColor: '#efe4d2' },
  title: { fontSize: 28, fontWeight: '700', color: '#3a2a1c', marginVertical: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, marginBottom: 8, borderRadius: 12, backgroundColor: '#fbf4e8' },
  text: { fontSize: 17, color: '#3a2a1c' },
  bar: { padding: 16, borderRadius: 14, backgroundColor: '#3f5b4b' },
  barText: { fontSize: 17, fontWeight: '600', color: '#fbf4e6' },
});
`,
      tests: "test('adds up', async () => { fireEvent.press(screen.getByText(/Croissant/)); fireEvent.press(screen.getByText(/Pretzel/)); expect(screen.getByText('Basket: £4.10')).toBeOnTheScreen(); });" }
  ],
  recap: [
    'React components become real views of iOS and Android.',
    'Expo gives you the project, the navigation, the phone features and the builds.',
    'You share nearly everything, except HTML and CSS from the web.',
    'It fits best when a team already knows React.',
    'Chapter 26 has the details.'
  ],
  exercises: [
    { kind: 'native', id: 'rn-glance-change', title: 'Add "Empty the basket"',
      instructions: fm`
Tap a few breads, then complete the app: when the total is more than 0, a button ‹Empty› appears in the bar at the bottom. It sets the total back to 0, and disappears again.`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  const [total, setTotal] = useState(0);

  return (
    <SafeAreaView style={s.screen}>
      <Pressable accessibilityRole="button" style={s.row} onPress={() => setTotal(total + 2)}>
        <Text style={s.text}>🥐 Croissant, £2.00</Text>
      </Pressable>
      <View style={s.bar}>
        <Text style={s.barText}>Basket: £{total.toFixed(2)}</Text>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, justifyContent: 'space-between', backgroundColor: '#efe4d2' },
  row: { padding: 16, borderRadius: 12, backgroundColor: '#fbf4e8' },
  text: { fontSize: 17, color: '#3a2a1c' },
  bar: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderRadius: 14, backgroundColor: '#3f5b4b' },
  barText: { fontSize: 17, fontWeight: '600', color: '#fbf4e6' },
});
`,
      solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  const [total, setTotal] = useState(0);

  return (
    <SafeAreaView style={s.screen}>
      <Pressable accessibilityRole="button" style={s.row} onPress={() => setTotal(total + 2)}>
        <Text style={s.text}>🥐 Croissant, £2.00</Text>
      </Pressable>
      <View style={s.bar}>
        <Text style={s.barText}>Basket: £{total.toFixed(2)}</Text>
        {total > 0 && (
          <Pressable accessibilityRole="button" onPress={() => setTotal(0)}>
            <Text style={s.barText}>Empty</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, justifyContent: 'space-between', backgroundColor: '#efe4d2' },
  row: { padding: 16, borderRadius: 12, backgroundColor: '#fbf4e8' },
  text: { fontSize: 17, color: '#3a2a1c' },
  bar: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderRadius: 14, backgroundColor: '#3f5b4b' },
  barText: { fontSize: 17, fontWeight: '600', color: '#fbf4e6' },
});
`,
      tests: `
test('no button for an empty basket', async () => { expect(screen.queryByText('Empty')).toBeNull(); });
test('the button empties the basket and goes away', async () => {
  fireEvent.press(screen.getByText(/Croissant/));
  fireEvent.press(screen.getByRole('button', { name: 'Empty' }));
  expect(screen.getByText('Basket: £0.00')).toBeOnTheScreen();
  expect(screen.queryByText('Empty')).toBeNull();
});
`,
      hint: '{total > 0 && ( … )} shows something only for a total above 0. Inside the bar, after the text.' },
    { kind: 'scenario', type: 'choice', id: 'rn-glance-fit', title: 'Which project fits best?',
      instructions: '<p>Four companies ask you about React Native. For which one is it the clearest yes?</p>',
      options: [
        { text: 'A shop with a React website. Three web developers should build an app with a menu, orders and notifications', why: 'The team knows React, and the app consists of lists and forms.' },
        { text: 'A studio that makes a 3D racing game', why: 'That is a job for a game engine such as Unity.' },
        { text: 'A bank with twenty Kotlin developers that wants to share its rules with a new iPhone app', why: 'Kotlin Multiplatform fits better: they share the logic in their own language.' },
        { text: 'A shop that only wants its website to have an icon on the home screen', why: 'A Progressive Web App is enough.' }
      ],
      answer: 0,
      hint: 'What does the team already know, and what does the app consist of?' }
  ],
  quiz: [
    { q: 'What does a <Text> become on an iPhone?', options: ['A real text view of iOS', 'A piece of a web page', 'A picture of the text'], answer: 0, explain: 'There is no browser in the app.' },
    { q: 'What is Expo?', options: ['A framework around React Native', 'A competitor of React Native', 'A programming language'], answer: 0, explain: 'Tools, navigation, phone features, builds.' },
    { q: 'What can a React team take from its website into the app?', options: ['Rules, types and requests to the server', 'The CSS files', 'The HTML of the pages'], answer: 0, explain: 'Everything that does not draw.' },
    { q: 'How does Flutter differ?', options: ['It paints everything itself', 'It only works on Android', 'It uses JavaScript'], answer: 0, explain: 'React Native uses the views of the system.' },
    { q: 'All text in a React Native app must be inside of:', options: ['<Text>', '<View>', '<p>'], answer: 0, explain: 'A bare word in a View gives an error.' }
  ],
  project: {
    id: 'rn-project', title: 'Plan the bakery app in React Native',
    kind: 'decision',
    instructions: '<p>Your web team (React, TypeScript, TanStack Query) will build the bakery\'s mobile app. Plan the stack, navigation, native features (camera barcode scanner, push notifications, Apple Pay / Google Pay) and the release process.</p>',
    prompts: [{ label: 'Stack and structure.', rows: 4 }, { label: 'Native features and releases.', rows: 4 }],
    checklist: ['Expo + TypeScript + Expo Router.', 'TanStack Query, shared API types with the web.', 'expo-camera, expo-notifications; Stripe/Pay via its RN SDK in a dev build.', 'EAS Build + Submit; EAS Update for JS fixes with runtime versions.', 'Jest + RNTL; Maestro for checkout E2E.'],
    model: '<p>Expo with TypeScript and Expo Router (file-based routes: <code>src/app/(tabs)/menu.tsx</code>, <code>src/app/product/[id].tsx</code>), TanStack Query with API types shared with the web app in a package. Camera via <code>expo-camera</code>\'s barcode scanning, push via <code>expo-notifications</code>, payments via Stripe\'s React Native SDK; these need a development build, not Expo Go. EAS Build for signed binaries, EAS Submit to TestFlight and the Play internal track, EAS Update channels for JS-only fixes tied to a runtime version. Tests: Jest + React Native Testing Library, Maestro flows for menu → checkout.</p>',
    hint: 'Reuse what the web team already knows; go native only where you must.'
  }
});

window.LESSONS.push({
  id: 'flutterdart',
  title: 'Flutter at a glance',
  summary: 'A first look at Flutter: one Dart codebase for phones, the web and desktops, how it differs from React Native, a small app that you can change right here, and when to choose it. The next chapter teaches it in detail.',
  sections: [
    { heading: 'The problem', html: fm`
Teams want one codebase for iOS and Android, and often for the web and desktops too, with the same design and smooth animation everywhere. React Native shows the views of the system. **Flutter goes the other way: it brings its own drawing engine and paints everything itself.** So an app looks the same on every device.

This lesson is only the overview that you need to compare the approaches in this chapter. **The whole next chapter is about Flutter**, with 21 lessons and real Flutter apps that run in the page: [[#fl-first|start with your first Flutter app]]. The language has <a href="../dart/index.html">its own Dart course</a>.` },
    { heading: 'How it works', html: fm`
- **Dart** is the language: typed, null-safe, with ‹async› and ‹await›. If you know Kotlin, Swift or TypeScript, you can read it at once.
- **Everything is a widget**: a text, a row, a page, and even the empty space around something. You nest small widgets to build large ones.
- **State.** A ‹StatefulWidget› remembers something. ‹setState› says "this has changed", and Flutter builds that part again.
- **Hot reload** brings a change into the running app in less than a second, and the app keeps its state.
- **Packages** come from **pub.dev**. For the camera or notifications, there is usually a plugin, and otherwise you write a little Swift or Kotlin.` },
    { heading: 'Under the hood', html: fm`
Your widgets are only descriptions. From them, Flutter keeps a tree of objects that measure and paint, and its engine **Impeller** sends the result to the graphics chip. On phones and desktops, your Dart code is compiled to machine code. On the web, it becomes JavaScript or WebAssembly, and Flutter draws on a canvas.

The price for the same look everywhere: when Apple changes the look of iOS, Flutter apps do not change by themselves. They wait for new widgets.` },
    { heading: 'Worked example', html: fm`
A small menu with a basket. It is a real Flutter app: press the play button, tap on the phone, and then change something in the code. The first start takes a few seconds.` },
    { heading: 'In real tools', html: fm`
<table><tr><th></th><th>React Native</th><th>Flutter</th></tr><tr><td>Language</td><td>JavaScript, TypeScript</td><td>Dart</td></tr><tr><td>What you see</td><td>Native views of the system</td><td>Widgets painted by Flutter</td></tr><tr><td>Strong when</td><td>your team knows React, and the app should feel like the system</td><td>the design is your own, and the same on all devices</td></tr><tr><td>Web and desktop</td><td>separate projects</td><td>the same project, best for apps and not for text pages</td></tr></table>

You work in VS Code or Android Studio with the Flutter extension. ‹flutter doctor› tells you what is still missing on your computer.` },
    { heading: 'Common mistakes', html: fm`
- Choosing a framework by taste instead of by team, design and platforms.
- Expecting zero native work. Signing, stores and some features stay different on each platform.
- Using Flutter for a website that must be found by search engines.` },
    { heading: 'Best practices', html: fm`
- Build one difficult screen as a trial before you decide.
- Check early that the plugins you need exist for **all** your platforms.
- Then learn it properly in the [[#fl-first|next chapter]].` }
  ],
  phones: [{
    id: 'flt-glance', title: 'A first Flutter app',
    brief: 'Tap the plus buttons. Then change the seed colour, a price or the title, and run it again.',
    code: fl`
${flApp('MenuPage()', 'deepOrange')}

const products = [('Croissant', 2.2), ('Rye bread', 4.8), ('Cinnamon bun', 2.4), ('Cheesecake', 18.0)];

class MenuPage extends StatefulWidget {
  const MenuPage({super.key});
  @override
  State<MenuPage> createState() => _MenuPageState();
}

class _MenuPageState extends State<MenuPage> {
  int basket = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Little Oven · $basket in the basket')),
      body: ListView(
        children: [
          for (final (name, price) in products)
            ListTile(
              leading: const Icon(Icons.bakery_dining),
              title: Text(name),
              subtitle: Text('€\${price.toStringAsFixed(2)}'),
              trailing: IconButton(
                icon: const Icon(Icons.add_circle),
                onPressed: () => setState(() => basket++),
              ),
            ),
        ],
      ),
    );
  }
}
`,
    tryit: ['Add a product to the list.', 'Remove <code>setState</code> and keep only <code>basket++</code>. What happens, and why?']
  }],
  recap: [
    'Flutter: one Dart codebase, and it paints every pixel itself.',
    'Everything is a widget. setState builds a part of the page again.',
    'Strong for your own design on many platforms, weak for text pages on the web.',
    'The next chapter teaches it step by step.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'flt-fit', title: 'Does Flutter fit?',
      instructions: '<p>Five teams ask you for advice. Sort their plans.</p>',
      buckets: ['Flutter fits well', 'Something else fits better'],
      items: [
        { text: 'A drawing app for children, on tablets, phones and Windows', bucket: 'Flutter fits well', why: 'Its own design, many graphics, several platforms.' },
        { text: 'An online newspaper', bucket: 'Something else fits better', why: 'Text pages that search engines must find belong in HTML.' },
        { text: 'One app for the counter, the drivers and the customers, with one small team', bucket: 'Flutter fits well', why: 'One codebase for desktop and phones.' },
        { text: 'A second app for a team that has shipped React Native for years', bucket: 'Something else fits better', why: 'Their knowledge and components are worth more than the differences.' },
        { text: 'An app that lives almost completely on the Apple Watch', bucket: 'Something else fits better', why: 'Flutter has no official support for it. Use SwiftUI.' }
      ],
      hint: 'Ask three things: which platforms, whose design, and what does the team know?' },
    {
      kind: 'scenario', type: 'choice', id: 'flt-vs-rn', title: 'Flutter or React Native?',
      instructions: '<p>A bakery chain wants a heavily branded app with custom animated illustrations, identical on iOS and Android, built by a new team with no React experience. Which fits better and why?</p>',
      options: [
        { text: 'Flutter: it paints every pixel itself, so a custom brand look and animations are identical on both platforms', why: 'Custom design over native look, and no existing React skills to reuse.' },
        { text: 'React Native, because it uses native views', why: 'Native views help platform feel, less so a fully custom brand look; and the team doesn\'t know React.' },
        { text: 'A PWA, because animations are easier', why: 'Fewer device features and no store presence by default.' },
        { text: 'Two native apps, because cross-platform can\'t animate', why: 'Both cross-platform options animate well.' }
      ],
      answer: 0,
      hint: 'Custom look and no existing skills to reuse.'
    }
  ],
  quiz: [
    { q: 'How does Flutter draw its UI?', options: ['With its own engine (Impeller), not platform widgets', 'With native UIKit and Android views', 'In a WebView'], answer: 0, explain: 'Every pixel.' },
    { q: 'Which widget rebuilds when you call setState?', options: ['The State of a StatefulWidget', 'Any StatelessWidget', 'The whole app always'], answer: 0, explain: 'Only that subtree.' },
    { q: 'Yellow and black stripes in a Flutter app mean:', options: ['A layout overflow (RenderFlex overflowed)', 'A network error', 'Debug mode is off'], answer: 0, explain: 'Use a scrollable or Expanded.' },
    { q: 'Hot reload:', options: ['Injects changed code into the running app and keeps state', 'Reinstalls the app', 'Only works in release'], answer: 0, explain: 'JIT in debug mode.' },
    { q: 'Flutter packages come from:', options: ['pub.dev', 'npm', 'CocoaPods only'], answer: 0, explain: 'Dart package registry.' }
  ],
  project: {
    id: 'flt-project', title: 'Would you choose Flutter?',
    kind: 'decision',
    instructions: '<p>Take an app that you use every day. Decide whether you would build it with Flutter, React Native or two native apps.</p>',
    prompts: [{ label: 'What is special about the app: design, device features, platforms?', rows: 3 }, { label: 'Your choice, and the strongest reason against it', rows: 4 }],
    checklist: ['The choice follows from the app and the team, not from taste.', 'All platforms of the app are covered.', 'A reason against the choice is named.'],
    model: '<p>Example: an app for learning vocabulary, with its own playful design, on phones, tablets and in the browser, behind a login. I would choose Flutter: the design is the same everywhere, and nobody has to find the pages with a search engine. Against it: the team knows React and has to learn Dart, which I would plan as about two weeks. The widget for the home screen has to be written in Swift and Kotlin in any case.</p>',
    hint: 'Look at the table in this lesson, and ask what the team already knows.'
  }
});

window.LESSONS.push({
  id: 'desktopapps',
  title: 'Desktop apps with web tech: Electron and Tauri',
  summary: 'Shipping a desktop app for Windows, macOS and Linux with a web frontend: Electron (Chromium + Node.js, main, preload and renderer processes, IPC and context isolation) versus Tauri (the system WebView + a Rust core, commands and capabilities), packaging, code signing, auto-update and security.',
  sections: [
    { heading: 'The problem', html: `<p>A web app can\'t always do what a desktop app does: work fully offline, read and write local files, sit in the menu bar, print labels on a USB printer, or launch at login. Writing three native desktop apps is expensive. Electron and Tauri wrap a web UI (React, Vue, Svelte…) in a desktop shell with access to the operating system.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Electron</b> bundles Chromium and Node.js. The <b>main process</b> (Node) creates windows (<code>BrowserWindow</code>), menus and tray icons and touches the OS. Each window runs a <b>renderer process</b> (your web app). A <b>preload script</b> exposes a small, safe API through <code>contextBridge</code>; the renderer calls it, and the main process answers over <b>IPC</b> (<code>ipcRenderer.invoke</code> / <code>ipcMain.handle</code>). Used by VS Code, Slack, Discord, Figma\'s desktop app.</li><li><b>Tauri</b> uses the operating system\'s WebView (WebView2 on Windows, WKWebView on macOS, WebKitGTK on Linux) and a <b>Rust</b> core. The frontend calls Rust <b>commands</b> with <code>invoke(\'print_label\', { order })</code>; <b>capabilities</b> declare which APIs each window may use. Tauri 2 also targets iOS and Android.</li><li><b>Packaging</b>: Electron Forge or electron-builder; <code>tauri build</code>. Installers (.dmg, .msi/.exe, .AppImage/.deb), <b>code signing</b> (Apple notarization, Windows certificates) and <b>auto-update</b>.</li><li><b>Size and memory</b>: Electron apps ship Chromium (~100 MB+ installed); Tauri apps are often a few MB because the WebView is already on the system, but you must test on each OS\'s engine.</li></ul>` },
    { heading: 'Under the hood', html: `<p>Electron follows Chromium\'s multi-process model: a crash or hang in one renderer doesn\'t take down the main process. The security boundary is the renderer: it shows web content and must not get Node.js. With <code>contextIsolation: true</code>, <code>nodeIntegration: false</code> and <code>sandbox: true</code> (the defaults today), the preload\'s exposed functions are the only way out, so a cross-site scripting bug can\'t run <code>require(\'child_process\')</code>. Tauri\'s boundary is the IPC layer into Rust: only commands you register, allowed by capability files, can be called, and the Rust side validates arguments. Both need a Content Security Policy and must never load remote content with privileged APIs.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Electron: main.js
const win = new BrowserWindow({ webPreferences: { preload: path.join(__dirname, 'preload.js') } });
ipcMain.handle('print-label', async (_e, order) =&gt; printer.print(formatLabel(order)));

// preload.js
contextBridge.exposeInMainWorld('bakery', {
  printLabel: order =&gt; ipcRenderer.invoke('print-label', order)
});

// renderer (React)
&lt;button onClick={() =&gt; window.bakery.printLabel(order)}&gt;Print label&lt;/button&gt;

// Tauri: src-tauri/src/lib.rs
#[tauri::command]
fn print_label(order: Order) -&gt; Result&lt;(), String&gt; { printer::print(&amp;order).map_err(|e| e.to_string()) }

// frontend
import { invoke } from '@tauri-apps/api/core';
await invoke('print_label', { order });</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>Electron Forge templates (Vite + TypeScript), electron-updater, Electron Fiddle for experiments.</li><li><code>npm create tauri-app</code>, Tauri plugins (filesystem, dialog, updater, store), and capability files under <code>src-tauri/capabilities</code>.</li><li>Alternatives: Wails (Go), Neutralinojs, or native toolkits (SwiftUI on Mac, WinUI, Compose for Desktop from lesson 24.2).</li><li>Electron releases follow Chromium closely: plan to upgrade every few months for security fixes.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Turning on <code>nodeIntegration</code> or disabling <code>contextIsolation</code> "to make it work".</li><li>Exposing a generic <code>ipcRenderer</code> or "run any command" function through the preload.</li><li>Loading remote websites into a privileged window.</li><li>Skipping code signing, so users see scary warnings and macOS blocks the app.</li><li>Testing a Tauri app on only one OS when each uses a different WebView engine.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Expose narrow, purpose-built functions (<code>printLabel(order)</code>), validated on the privileged side.</li><li>Keep Electron updated; enable the security defaults and a CSP.</li><li>Use Tauri capabilities to grant only the plugins each window needs.</li><li>Sign, notarize and auto-update from CI.</li><li>Choose Electron for maximum web compatibility and Node ecosystem; Tauri for small, efficient apps (and if Rust is acceptable).</li></ul>` }
  ],
  recap: [
    'Electron: Chromium + Node; main, preload (contextBridge) and renderer; IPC.',
    'Tauri: system WebView + Rust commands; capabilities; much smaller apps.',
    'Packaging, code signing/notarization and auto-update.',
    'Security boundary: never give the renderer raw OS access.'
  ],
  exercises: [
    {
      id: 'dsk-ipc', title: 'A safe preload bridge',
      instructions: '<p>Model Electron\'s IPC with a safe preload. <code>createApp(handlers)</code> takes main-process handlers <code>{ channel: fn }</code> and returns <code>{ expose, renderer }</code>:</p><ul><li><code>expose(name, channels)</code> is the preload: it adds <code>renderer.window[name]</code>, an object with one function per allowed channel (named like the channel) that calls the main handler with the arguments and returns its result. Exposing a channel with no handler throws <code>Error(\'No handler for &lt;channel&gt;\')</code>.</li><li><code>renderer.window</code> starts as <code>{}</code>; there is no <code>require</code> and no generic send.</li><li><code>renderer.call(path, ...args)</code> simulates page code calling <code>window.a.b(...)</code> with <code>path = \'a.b\'</code>; a missing function throws <code>TypeError(\'window.a.b is not a function\')</code>.</li><li>Handlers receive validated arguments only: if a handler has a <code>validate</code> property (a function returning true or false), a false result throws <code>Error(\'Rejected arguments for &lt;channel&gt;\')</code> before the handler runs.</li></ul>',
      starter: `function createApp(handlers) {
  const renderer = { window: {}, call(path, ...args) { const [a, b] = path.split('.'); return renderer.window[a][b](...args); } };
  return { renderer, expose(name, channels) { renderer.window[name] = handlers; } };
}`,
      solution: `function createApp(handlers) {
  const renderer = {
    window: {},
    call(path, ...args) {
      const [a, b] = path.split('.');
      const fn = renderer.window[a] && renderer.window[a][b];
      if (typeof fn !== 'function') throw new TypeError('window.' + path + ' is not a function');
      return fn(...args);
    }
  };
  function expose(name, channels) {
    const api = {};
    for (const ch of channels) {
      const h = handlers[ch];
      if (!h) throw new Error('No handler for ' + ch);
      api[ch] = (...args) => {
        if (h.validate && !h.validate(...args)) throw new Error('Rejected arguments for ' + ch);
        return h(...args);
      };
    }
    renderer.window[name] = Object.freeze(api);
  }
  return { renderer, expose };
}`,
      tests: `
        function setup() { const printed = []; const printLabel = order => { printed.push(order.id); return 'printed ' + order.id; }; printLabel.validate = o => !!o && typeof o.id === 'number'; const deleteAll = () => 'deleted everything'; const app = createApp({ printLabel, deleteAll }); app.expose('bakery', ['printLabel']); return { app, printed }; }
        test('allowed call', () => { const { app, printed } = setup(); assertEqual([app.renderer.call('bakery.printLabel', { id: 7 }), printed], ['printed 7', [7]]); });
        test('not exposed', () => { const { app } = setup(); assertThrows(() => app.renderer.call('bakery.deleteAll'), 'window.bakery.deleteAll is not a function'); });
        test('no require', () => { const { app } = setup(); assertThrows(() => app.renderer.call('require.child_process'), 'window.require.child_process is not a function'); });
        test('validation', () => { const { app, printed } = setup(); assertThrows(() => app.renderer.call('bakery.printLabel', { id: 'x; rm -rf' }), 'Rejected arguments for printLabel'); assertEqual(printed, []); });
        test('unknown channel', () => { const app = createApp({}); assertThrows(() => app.expose('x', ['nope']), 'No handler for nope'); });
      `,
      hint: 'Build a fresh object with only the allowed functions; never hand the renderer the handlers object.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'dsk-pick', title: 'Electron or Tauri?',
      instructions: '<p>The bakery needs a till app for shop counters: small cheap Windows PCs with 4 GB of RAM, a receipt printer, offline sales stored locally, and a React frontend the web team already wrote. Which fits better?</p>',
      options: [
        { text: 'Tauri: a small install and low memory on weak PCs, the system WebView2 on Windows, and Rust commands for the printer', why: 'Resource limits favour Tauri; one OS means one WebView engine to test.' },
        { text: 'Electron, because Tauri can\'t run React', why: 'Tauri runs any web frontend.' },
        { text: 'A browser tab', why: 'No reliable printer access or offline storage guarantees.' },
        { text: 'Electron, because Tauri can\'t work offline', why: 'Both work offline.' }
      ],
      answer: 0,
      hint: 'Look at the hardware.'
    }
  ],
  quiz: [
    { q: 'In Electron, which process has Node.js and OS access?', options: ['The main process', 'Every renderer', 'The GPU process'], answer: 0, explain: 'Renderers get a preload API.' },
    { q: 'contextBridge.exposeInMainWorld is used in:', options: ['The preload script', 'The Rust core', 'The installer'], answer: 0, explain: 'Exposes a safe API to the page.' },
    { q: 'Why are Tauri apps small?', options: ['They use the system WebView instead of bundling Chromium', 'They have no UI', 'They are compressed twice'], answer: 0, explain: 'And a Rust binary.' },
    { q: 'Which setting must stay on in Electron?', options: ['contextIsolation', 'nodeIntegration in renderers', 'webSecurity: false'], answer: 0, explain: 'Security default.' },
    { q: 'What stops macOS warning that your app "cannot be opened"?', options: ['Code signing and notarization', 'A bigger icon', 'Using Tauri'], answer: 0, explain: 'Both frameworks need it.' }
  ],
  project: {
    id: 'dsk-project', title: 'Design the shop till app',
    kind: 'decision',
    instructions: '<p>Design the bakery\'s desktop till app: framework, what runs in the web UI versus the privileged side, offline storage and sync, printing, security and updates.</p>',
    prompts: [{ label: 'Architecture.', rows: 5 }, { label: 'Security and updates.', rows: 3 }],
    checklist: ['Framework choice with a reason.', 'UI in React; printing, files and the local DB behind commands/IPC.', 'SQLite locally; outbox sync when online.', 'Narrow API, capabilities/contextIsolation, CSP, no remote content.', 'Signed builds and staged auto-updates.'],
    model: '<p>Tauri 2 on Windows: the React UI renders the till; Rust commands <code>print_receipt</code>, <code>save_sale</code> and <code>sync_outbox</code> handle the printer (ESC/POS over USB), SQLite and uploads. Capabilities allow only those commands plus the updater; CSP blocks remote scripts. Sales go into SQLite and an outbox; a background task syncs with idempotency keys when online. Builds are signed in CI and use the Tauri updater with a staged channel (one shop first). If the team needed Node libraries for a special device, Electron with a strict preload would be the fallback.</p>',
    hint: 'Assume the web UI will one day have a bug that lets someone inject script.'
  }
});

window.LESSONS.push({
  id: 'pwaapps',
  title: 'Progressive Web Apps: installable, offline web apps',
  summary: 'Turning a website into an app-like experience: the web app manifest, service workers and caching strategies, offline pages, installation on Android, desktop and iOS, web push, and the limits of PWAs compared with store apps.',
  sections: [
    { heading: 'The problem', html: `<p>Not every app needs the stores. A bakery\'s order-ahead site is visited from a QR code on the counter; asking customers to install a 60 MB app first loses most of them. A <b>Progressive Web App</b> starts as a normal web page and can then be installed to the home screen, open full screen, work offline and send notifications, with one codebase and instant updates.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>HTTPS</b> is required.</li><li><b>Web app manifest</b> (<code>manifest.webmanifest</code>): <code>name</code>, <code>short_name</code>, <code>icons</code> (192 and 512 px), <code>start_url</code>, <code>display: "standalone"</code>, <code>theme_color</code>, <code>background_color</code>. Linked with <code>&lt;link rel="manifest"&gt;</code>.</li><li><b>Service worker</b>: a script the browser runs separately from the page. It intercepts <code>fetch</code> requests and answers from the <b>Cache Storage</b> or the network using a strategy: cache-first (app shell, fonts), network-first (menu data), stale-while-revalidate (images).</li><li><b>Install</b>: Chrome and Edge show an install prompt or menu item; on iOS users choose Share › Add to Home Screen.</li><li><b>Web push</b>: the Push API and Notifications API; on iOS (16.4+) only for PWAs added to the Home Screen.</li><li>Storage: IndexedDB for data; Background Sync where supported.</li><li>Tools: Workbox or framework plugins (vite-plugin-pwa, Serwist for Next.js) generate the service worker.</li></ul><p>Tick through the installability checklist in the widget and follow a request in the workflow.</p>` },
    { heading: 'Under the hood', html: `<p>A service worker has a lifecycle: <b>install</b> (pre-cache the app shell), <b>waiting</b> (an old version still controls open tabs), <b>activate</b> (clean old caches) and then <b>fetch</b> events for every request in its scope. A new version only takes over when all tabs using the old one close, unless it calls <code>skipWaiting()</code>, which is why "refresh to update" banners exist. The browser can stop an idle service worker at any time, so it keeps no state in memory. Installed PWAs on Android become WebAPKs with an app-drawer icon; on iOS they run in a separate WebKit container with their own storage.</p>` },
    { heading: 'Worked example', html: `<pre><code>// manifest.webmanifest
{ "name": "Bakery Order Ahead", "short_name": "Bakery", "start_url": "/?source=pwa",
  "display": "standalone", "theme_color": "#7a4a2a", "background_color": "#f6eee2",
  "icons": [{ "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
            { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }] }

// sw.js
const SHELL = 'shell-v3';
self.addEventListener('install', e =&gt; e.waitUntil(caches.open(SHELL).then(c =&gt; c.addAll(['/', '/app.js', '/app.css', '/offline.html']))));
self.addEventListener('activate', e =&gt; e.waitUntil(caches.keys().then(keys =&gt; Promise.all(keys.filter(k =&gt; k !== SHELL).map(k =&gt; caches.delete(k))))));
self.addEventListener('fetch', e =&gt; {
  const url = new URL(e.request.url);
  if (url.pathname.startsWith('/api/menu')) {                 // network first
    e.respondWith(fetch(e.request).then(r =&gt; { caches.open('menu').then(c =&gt; c.put(e.request, r.clone())); return r; })
      .catch(() =&gt; caches.match(e.request)));
  } else {                                                    // cache first
    e.respondWith(caches.match(e.request).then(hit =&gt; hit || fetch(e.request).catch(() =&gt; caches.match('/offline.html'))));
  }
});

// app.js
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>Chrome DevTools › Application: manifest errors, service worker status ("Update on reload", "Offline"), Cache Storage contents.</li><li>Lighthouse checks PWA basics and performance.</li><li>PWABuilder packages a PWA for the Microsoft Store and Google Play (Trusted Web Activity).</li><li>Large PWAs: Starbucks, Pinterest, Twitter/X Lite, Spotify\'s web player.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Caching <code>index.html</code> cache-first forever, so users never get updates.</li><li>Caching API responses with personal data in shared caches.</li><li>No offline fallback page, so the PWA shows the browser\'s dinosaur.</li><li>Assuming iOS supports everything Android does (background sync, some APIs, install prompts).</li><li>Forgetting maskable icons, giving ugly icons on Android.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Version caches and clean old ones on activate; show "New version available" with a refresh.</li><li>Pick a strategy per kind of request.</li><li>Ask for notification permission only after a user action (e.g. "Notify me when my order is ready").</li><li>Test offline, slow 3G and installed mode on Android and iOS.</li><li>Use a PWA when reach and instant updates matter more than deep device APIs; move to a store app when you need them.</li></ul>` }
  ],
  recap: [
    'HTTPS + manifest + service worker = installable PWA.',
    'Service worker intercepts fetch; choose cache-first, network-first or stale-while-revalidate.',
    'Lifecycle: install, waiting, activate; version and clean caches.',
    'iOS supports install via Add to Home Screen and web push for installed PWAs, with limits.'
  ],
  exercises: [
    {
      id: 'pwa-strategy', title: 'Caching strategies',
      instructions: '<p>Write <code>handleFetch(strategy, url, { cache, network, online })</code> modelling a service worker. <code>cache</code> is an object <code>url → body</code> (you may write to it); <code>network</code> is an object <code>url → body</code> available only when <code>online</code> is true. Return <code>{ body, from }</code> where <code>from</code> is <code>\'cache\'</code> or <code>\'network\'</code>:</p><ul><li><code>\'cache-first\'</code>: cached copy if present; else the network (and store it in the cache).</li><li><code>\'network-first\'</code>: network if online and the URL exists there (store it in the cache); else the cached copy.</li><li><code>\'stale-while-revalidate\'</code>: return the cached copy if present; in both cases, if online and on the network, update the cache with the network body (the user sees the fresh copy next time). With no cached copy, return the network body.</li><li>If nothing can answer, return <code>{ body: cache[\'/offline.html\'] ?? null, from: \'cache\' }</code>.</li></ul>',
      starter: `function handleFetch(strategy, url, ctx) {
  return { body: ctx.network[url], from: 'network' };
}`,
      solution: `function handleFetch(strategy, url, ctx) {
  const { cache, network, online } = ctx;
  const net = online && url in network;
  const fallback = () => ({ body: cache['/offline.html'] ?? null, from: 'cache' });
  if (strategy === 'cache-first') {
    if (url in cache) return { body: cache[url], from: 'cache' };
    if (net) { cache[url] = network[url]; return { body: network[url], from: 'network' }; }
    return fallback();
  }
  if (strategy === 'network-first') {
    if (net) { cache[url] = network[url]; return { body: network[url], from: 'network' }; }
    if (url in cache) return { body: cache[url], from: 'cache' };
    return fallback();
  }
  if (strategy === 'stale-while-revalidate') {
    const had = url in cache, old = cache[url];
    if (net) cache[url] = network[url];
    if (had) return { body: old, from: 'cache' };
    if (net) return { body: network[url], from: 'network' };
    return fallback();
  }
  throw new Error('Unknown strategy: ' + strategy);
}`,
      tests: `
        test('cache first hit', () => assertEqual(handleFetch('cache-first', '/app.css', { cache: { '/app.css': 'old' }, network: { '/app.css': 'new' }, online: true }), { body: 'old', from: 'cache' }));
        test('cache first miss stores', () => { const cache = {}; handleFetch('cache-first', '/a', { cache, network: { '/a': 'A' }, online: true }); assertEqual(cache, { '/a': 'A' }); });
        test('network first online', () => assertEqual(handleFetch('network-first', '/api/menu', { cache: { '/api/menu': 'yesterday' }, network: { '/api/menu': 'today' }, online: true }), { body: 'today', from: 'network' }));
        test('network first offline', () => assertEqual(handleFetch('network-first', '/api/menu', { cache: { '/api/menu': 'yesterday' }, network: {}, online: false }), { body: 'yesterday', from: 'cache' }));
        test('swr returns stale, updates cache', () => { const cache = { '/img': 'v1' }; const r = handleFetch('stale-while-revalidate', '/img', { cache, network: { '/img': 'v2' }, online: true }); assertEqual([r, cache['/img']], [{ body: 'v1', from: 'cache' }, 'v2']); });
        test('offline fallback', () => assertEqual(handleFetch('cache-first', '/checkout', { cache: { '/offline.html': 'You are offline' }, network: {}, online: false }), { body: 'You are offline', from: 'cache' }));
        test('nothing at all', () => assertEqual(handleFetch('network-first', '/x', { cache: {}, network: {}, online: false }), { body: null, from: 'cache' }));
      `,
      hint: 'Write the fallback once and reuse it in every branch.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'pwa-stuck', title: 'Users never see the new version',
      instructions: '<p>You deployed a new menu design a week ago, but customers who installed the PWA still see the old one. The service worker pre-caches <code>/</code> and <code>/app.js</code> with cache-first and the cache name never changes. What is the fix?</p>',
      options: [
        { text: 'Version the cache name (or use hashed file names), delete old caches on activate, and prompt users to refresh when a new worker is waiting', why: 'A changed sw.js installs a new worker that pre-caches the new files and cleans up.' },
        { text: 'Ask users to reinstall the app', why: 'Not a fix.' },
        { text: 'Disable the service worker', why: 'You lose offline support.' },
        { text: 'Change the manifest colour', why: 'Doesn\'t affect caching.' }
      ],
      answer: 0,
      hint: 'Cache-first serves the same files forever unless the cache changes.'
    }
  ],
  quiz: [
    { q: 'What three things make a site an installable PWA?', options: ['HTTPS, a web app manifest and a service worker', 'An app store listing', 'A native wrapper'], answer: 0, explain: 'Plus icons.' },
    { q: 'Which strategy suits menu data that should be fresh but work offline?', options: ['Network-first with cache fallback', 'Cache-first forever', 'No caching'], answer: 0, explain: 'Fresh when online.' },
    { q: 'A new service worker takes over:', options: ['After the old one\'s tabs close, or when it calls skipWaiting()', 'Instantly always', 'Only after reinstalling'], answer: 0, explain: 'The waiting phase.' },
    { q: 'How does an iPhone user install a PWA?', options: ['Share › Add to Home Screen', 'From the App Store automatically', 'It is impossible'], answer: 0, explain: 'No automatic install prompt on iOS.' },
    { q: 'A good reason to choose a store app over a PWA:', options: ['You need deep device APIs (widgets, Bluetooth, background work) on iOS', 'You want instant updates', 'You want no install friction'], answer: 0, explain: 'PWAs win the other two.' }
  ],
  project: {
    id: 'pwa-project', title: 'Order ahead as a PWA',
    kind: 'decision',
    instructions: '<p>Design the bakery\'s order-ahead PWA reached from a QR code: what is cached and how, what works offline, installation and notifications, and when you would build a store app instead.</p>',
    prompts: [{ label: 'Caching and offline.', rows: 5 }, { label: 'Install, notifications, limits.', rows: 4 }],
    checklist: ['App shell cache-first with versioned cache.', 'Menu network-first; images stale-while-revalidate.', 'Offline: browse cached menu; checkout needs network (clear message).', 'Install after first order; push for "order ready" after opt-in.', 'Store app when loyalty widgets, NFC or background features are needed.'],
    model: '<p>The app shell (HTML, JS, CSS, fonts) is pre-cached with hashed names in <code>shell-vN</code>; old caches are deleted on activate and a banner offers "New version, refresh". <code>/api/menu</code> is network-first with the last menu cached; product images use stale-while-revalidate. Offline users can browse and build a basket (IndexedDB) but checkout shows "Connect to pay". After the first order we suggest installing; a "Notify me when ready" button asks for push permission (works on Android and on iOS once added to the Home Screen). If the bakery later wants Apple Wallet loyalty cards, a Home Screen widget or NFC pickup, that\'s the trigger for a store app.</p>',
    hint: 'Treat each kind of request separately.'
  }
});

window.LESSONS.push({
  id: 'choosemobile',
  title: 'Choosing how to build: native, shared or cross-platform',
  summary: 'Pulling Part 4 together: a decision process for mobile and desktop apps based on product needs, team skills, platform features, performance, budget and long-term ownership, with common migration paths and a prototype-first approach.',
  sections: [
    { heading: 'The problem', html: `<p>Every option in this part works, and teams argue about them with great confidence. Wrong choices are expensive: a rewrite two years in, or a team fighting its framework every week. The right choice comes from the product\'s needs and the team you have, tested with a prototype of the hardest screen, not from benchmarks or fashion.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ol><li><b>List the must-have platform features</b>: widgets, Live Activities, watch apps, CarPlay, Bluetooth, background location, AR, payments. The more of these, the more native code you need.</li><li><b>Look at the team</b>: Swift and Kotlin developers → native or KMP; Android/Compose team → KMP or Compose Multiplatform; React web team → React Native/Expo; new team with a custom design → Flutter is strong; web only → PWA first.</li><li><b>Design language</b>: platform-native look (SwiftUI/Compose, React Native) versus one brand look everywhere (Flutter, Compose Multiplatform).</li><li><b>Reach and friction</b>: QR code, one-off use, instant updates → PWA. Long-term loyal users, notifications, device features → store apps.</li><li><b>Desktop</b>: Electron (web + Node ecosystem), Tauri (small and efficient), Compose for Desktop, or native.</li><li><b>Prototype the riskiest screen</b> in your top two options for a week each; measure feel, performance, build times and developer happiness.</li><li><b>Plan the exit</b>: every option allows mixing in native screens; KMP and native modules let you migrate gradually.</li></ol><p>Answer the questions in the widget and see the recommendation change.</p>` },
    { heading: 'Under the hood', html: `<p>The real cost of an approach is mostly ownership, not the first version: upgrades (Xcode and Android SDK every year, React Native and Flutter releases, Electron every few months), platform changes (new permissions, privacy rules), hiring, and the long tail of platform-specific bugs. Cross-platform tools reduce duplicated feature work but add a layer that must keep up with both platforms; native avoids that layer but doubles feature work. KMP shifts the boundary: shared logic, native UI. Measured performance differences between modern approaches are usually small for typical business apps; they matter for heavy graphics, large lists on low-end devices, and app start-up time.</p>` },
    { heading: 'Worked example', html: `<table><tr><th>Product</th><th>Team</th><th>Must-haves</th><th>Choice</th></tr><tr><td>Bakery order-ahead from a QR code</td><td>2 web devs</td><td>fast first use, payments</td><td>PWA (store app later)</td></tr><tr><td>Bank app</td><td>iOS + Android teams</td><td>security, widgets, watch, accessibility</td><td>Native + KMP for shared rules</td></tr><tr><td>Marketplace startup</td><td>React/TypeScript team</td><td>ship both stores fast, OTA fixes</td><td>React Native + Expo</td></tr><tr><td>Branded fitness app with rich animation</td><td>new hires</td><td>identical custom UI everywhere</td><td>Flutter</td></tr><tr><td>Internal field-service tool on Android, iOS and desktop</td><td>Android team</td><td>forms, offline, one UI</td><td>Compose Multiplatform</td></tr><tr><td>Shop till on cheap Windows PCs</td><td>web team</td><td>printer, offline, low memory</td><td>Tauri</td></tr></table>` },
    { heading: 'In real tools', html: `<ul><li>Large companies mix approaches: native shells with React Native screens, KMP modules inside native apps, web views for content pages.</li><li>Expo, Flutter, KMP and Compose Multiplatform all publish "brownfield" guides for adding them to existing native apps.</li><li>Store rules (review, privacy labels, payments) apply equally to every approach.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Choosing by popularity charts or benchmark blog posts.</li><li>Ignoring the team you already have.</li><li>Underestimating native work in "one codebase" apps (push, payments, widgets, store setup).</li><li>A big-bang rewrite instead of a gradual migration.</li><li>Not budgeting for yearly platform upgrades.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Write down the must-haves and the team\'s skills before discussing tools.</li><li>Prototype the riskiest screen in two options.</li><li>Prefer approaches that let you add native code where needed.</li><li>Record the decision and the reasons (an architecture decision record).</li><li>Revisit the choice when the product or team changes, not every month.</li></ul>` }
  ],
  recap: [
    'Decide from must-have platform features, team skills, design language, reach.',
    'Native, KMP, Compose Multiplatform, React Native, Flutter, PWA, Electron/Tauri all have a sweet spot.',
    'Ownership cost (upgrades, hiring, platform changes) dominates.',
    'Prototype the riskiest screen; keep a gradual migration path.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'chm-match', title: 'Match the product to the approach',
      instructions: '<p>Sort each situation into the approach that fits best.</p>',
      buckets: ['Native (+ KMP)', 'React Native / Expo', 'Flutter', 'PWA'],
      items: [
        { text: 'A banking app with Apple Watch, widgets and strict accessibility needs, built by existing iOS and Android teams', bucket: 'Native (+ KMP)', why: 'Deep platform features and native teams.' },
        { text: 'A startup with a strong React web team that must be in both stores in three months', bucket: 'React Native / Expo', why: 'Reuse React skills.' },
        { text: 'A festival guide used for one weekend, opened from a QR code', bucket: 'PWA', why: 'No install friction.' },
        { text: 'A kids\' learning app with custom illustrated UI and animations identical on every device, new team', bucket: 'Flutter', why: 'Custom look, painted UI.' },
        { text: 'A restaurant\'s order-ahead page for walk-in customers', bucket: 'PWA', why: 'Reach first.' },
        { text: 'A ride-hailing driver app with background location and CarPlay/Android Auto', bucket: 'Native (+ KMP)', why: 'Platform-heavy.' }
      ],
      hint: 'Start from the must-haves and the team.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'chm-migrate', title: 'A gradual migration',
      instructions: '<p>A company has a five-year-old native iOS app and a native Android app that disagree on business rules, and a new React web team. Leadership wants "one codebase" next year. What is the lowest-risk first step?</p>',
      options: [
        { text: 'Move shared business rules into a KMP module used by both apps, then decide on UI sharing screen by screen', why: 'Fixes the real pain (diverging rules) without a rewrite and keeps options open.' },
        { text: 'Rewrite both apps in Flutter at once', why: 'Big-bang rewrites stall feature work for a long time.' },
        { text: 'Replace both apps with a PWA', why: 'Loses existing native features and store presence.' },
        { text: 'Do nothing', why: 'The rules keep diverging.' }
      ],
      answer: 0,
      hint: 'What hurts today, and what can you change without stopping the business?'
    }
  ],
  quiz: [
    { q: 'What should drive the choice of mobile approach first?', options: ['Must-have platform features and the team\'s skills', 'GitHub stars', 'The newest framework'], answer: 0, explain: 'Then prototype.' },
    { q: 'A React web team needing store apps fast usually picks:', options: ['React Native with Expo', 'Kotlin Multiplatform', 'Native Swift and Kotlin'], answer: 0, explain: 'Skill reuse.' },
    { q: 'Which approach keeps native UIs but shares logic?', options: ['Kotlin Multiplatform', 'Flutter', 'Electron'], answer: 0, explain: 'Shared logic.' },
    { q: 'The best way to settle a close call between two options:', options: ['Prototype the riskiest screen in both', 'Read benchmark blogs', 'Vote'], answer: 0, explain: 'Evidence from your app.' },
    { q: 'The biggest long-term cost of any approach is usually:', options: ['Ownership: upgrades, platform changes, hiring', 'The first version', 'Icons'], answer: 0, explain: 'Plan for it.' }
  ],
  project: {
    id: 'chm-project', title: 'Write the decision record',
    kind: 'decision',
    instructions: '<p>Write an architecture decision record (ADR) for the bakery\'s mobile strategy for the next three years: context, options considered, decision, consequences, and when to revisit.</p>',
    prompts: [{ label: 'Context and options.', rows: 5 }, { label: 'Decision, consequences, revisit trigger.', rows: 5 }],
    checklist: ['Context: users, features, team, budget.', 'At least three options with pros and cons.', 'A clear decision with reasons.', 'Consequences: hiring, upgrades, native work remaining.', 'A trigger to revisit (e.g. new must-have feature).'],
    model: '<p><b>Context</b>: 40 shops, 60% of orders via QR on the counter, a loyalty programme planned for next year, a team of three web developers and one Android developer. <b>Options</b>: PWA only; React Native + Expo; native + KMP; Flutter. <b>Decision</b>: keep the PWA for order-ahead now; build the loyalty app in React Native with Expo next year, reusing the web team\'s React and TypeScript and the existing API types, with native modules for Apple Wallet passes. <b>Consequences</b>: hire one mobile-experienced developer; budget two weeks a year for Expo SDK upgrades; payments and wallet need native code. <b>Revisit</b> if we need watch apps, CarPlay-style features or if the team becomes mainly Kotlin.</p>',
    hint: 'The format matters less than writing down the reasons.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Kotlin Multiplatform shares:', options: ['Logic (and optionally UI with Compose Multiplatform)', 'Only images', 'Only the App Store listing'], answer: 0, explain: 'Native UI by default.' },
  { q: 'React Native\'s New Architecture renders UI with:', options: ['Fabric creating native views, laid out by Yoga', 'A WebView', 'Impeller'], answer: 0, explain: 'Flutter uses Impeller.' },
  { q: 'Flutter draws its widgets with:', options: ['Its own rendering engine', 'UIKit and Android Views', 'HTML and CSS'], answer: 0, explain: 'Every pixel.' },
  { q: 'In Electron, page code reaches the OS through:', options: ['A preload API exposed with contextBridge and IPC to the main process', 'require() in the renderer', 'Nothing; it cannot'], answer: 0, explain: 'Keep contextIsolation on.' },
  { q: 'A PWA needs:', options: ['HTTPS, a manifest and a service worker', 'An App Store account', 'A native wrapper'], answer: 0, explain: 'Installable and offline-capable.' }
);
