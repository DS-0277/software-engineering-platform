// 23.1 to 23.5 · library map, reading a screen of Kotlin, the tour, Gradle from code to phone, and the crash in the basket
(function () {
  FWMAP.jobs({ lesson: 'an-libraries', after: 'How it works', name: 'an-library-map', title: 'Infographic: which library for which job?', groups: [
    ['Screens', '#d9622b', [['Any new screen', 'Jetpack Compose', 'Kotlin functions describe the screen; it follows your data.', 'Lessons 23.6 to 23.13', 'now'], ['Buttons, bars, themes', 'Material 3', 'Google\'s ready-made parts and their look.', 'Lesson 23.12', 'now'], ['From screen to screen', 'Navigation 3', 'A list of open screens that belongs to you.', 'Lesson 23.11', 'now'], ['Screens in older apps', 'Views, Fragments', 'XML files and objects. Only important repairs since 2026.', 'Lesson 23.18', 'old']]],
    ['Data', '#17807a', [['Ask a server', 'Retrofit', 'You describe the requests, it carries them out. Ktor is an alternative.', 'Lesson 23.15', 'now'], ['Save much, search in it', 'Room', 'A database on the phone.', 'Lesson 23.17', 'now'], ['Save settings', 'DataStore', 'Small values. Replaces SharedPreferences.', 'Lesson 23.17', 'now'], ['Pictures from the internet', 'Coil', 'Loads, keeps and shows them.', 'Lesson 23.9', 'now']]],
    ['Order in the app', '#7a4b78', [['Data that survives a rotation', 'ViewModel', 'Lives longer than the screen on the glass.', 'Lesson 23.14', 'now'], ['Values that change over time', 'Flow', 'Part of Kotlin\'s coroutines.', 'Kotlin course', 'now'], ['Connecting the parts', 'Hilt or Koin', 'They create objects and hand them over.', 'Lesson 23.16', 'now'], ['The same in older code', 'LiveData, RxJava', 'Watched values, before Flow. Read them, do not start with them.', 'Lesson 23.18', 'old']]],
    ['The world around', '#3f7ea6', [['Take a photo', 'CameraX', 'One camera library for thousands of phones.', 'Lesson 23.20', 'now'], ['Choose a photo', 'Photo picker', 'Part of the system. Needs no permission.', 'Lesson 23.20', 'now'], ['Maps', 'Maps for Compose', 'Google Maps as a composable.', 'Lesson 23.20', 'now'], ['"Your order is ready"', 'Firebase Cloud Messaging', 'Messages from your server to the phone.', 'Lesson 23.20', 'now']]],
    ['Outside your app', '#6f7f3a', [['On the home screen', 'Glance', 'Widgets, written much like Compose.', 'Lesson 23.21', 'now'], ['Work that must not get lost', 'WorkManager', 'Runs later, also after a restart.', 'Lesson 23.21', 'now'], ['For assistants', 'AppFunctions', 'Offers actions of your app to Gemini.', 'Lesson 23.21', 'now']]],
    ['Smart features', '#b07a12', [['Write or sort text', 'ML Kit with Gemini Nano', 'A language model on the phone itself.', 'Lesson 23.22', 'now'], ['Read text in a photo', 'ML Kit', 'Texts, codes and faces in pictures.', 'Lesson 23.22', 'now'], ['Run your own model', 'LiteRT', 'The successor of TensorFlow Lite.', 'Lesson 23.22', 'now']]],
    ['Quality and money', '#a8495a', [['Tests', 'JUnit, Compose tests', 'Check your rules and tap through your screens.', 'Lesson 23.24', 'now'], ['Faster starts', 'Baseline Profiles', 'Tell the phone what to prepare.', 'Lesson 23.25', 'now'], ['Purchases', 'Play Billing', 'Digital goods and subscriptions.', 'Lesson 23.26', 'now']]]
  ] });

  FWMAP.marks({ lesson: 'kotlinprimer', after: 'How it works', name: 'an-read-kotlin', title: 'Infographic: one screen of code, explained',
    lead: 'Every marked part is Kotlin that Compose uses all the time. Click a mark, or go through the numbers.',
    code: '⟦1|@Composable⟧\nfun BreadCard(\n    bread: Bread,\n    ⟦2|onOrder: (Int) -> Unit⟧,\n    ⟦3|modifier: Modifier = Modifier⟧\n) {\n    var amount ⟦4|by remember { mutableIntStateOf(1) }⟧\n\n    Column⟦5|(modifier.padding(16.dp)) {⟧\n        Text(bread.name, ⟦6|fontSize = 20.sp⟧)\n        Text(⟦7|bread.origin ?: "Our own recipe"⟧)\n        Button(onClick = ⟦8|{ onOrder(amount) }⟧) {\n            Text(⟦9|"Order $amount"⟧)\n        }\n    }\n}',
    side: '<div class="mk-phone"><b>Rye loaf</b><small>Our own recipe</small><span>Order 1</span></div>',
    marks: [
      ['Composable', 'This function describes a part of the screen. It returns nothing: calling it is enough.'],
      ['A function as parameter', 'The card gets a function from outside. It takes an Int and returns nothing (Unit). The card calls it when somebody orders.'],
      ['Default value', 'If the caller says nothing about the modifier, an empty one is used.'],
      ['by, with a helper', 'Compose keeps the number for us. When it changes, everything that shows it is drawn again.'],
      ['Trailing lambda', 'The curly brackets are the last argument of Column: its content.'],
      ['Named argument', 'Text has over twenty arguments. We set one of them by its name.'],
      ['Elvis operator', 'origin may be null. Then the text on the right is used.'],
      ['Lambda for later', 'This code does not run now, but at each tap.'],
      ['String template', 'The dollar sign puts the value into the text.']
    ] });

  /* --------------------------------------------------------------- the tour */
  FWIDE.labs.push({
    id: 'studio-tour', lesson: 'androidstudio', after: 'How it works', title: 'Your first ten minutes in Android Studio', kicker: 'Simulated Android Studio · the tour',
    brief: 'This project does not build yet. Read the <b>Build</b> window, repair the line, and press ▶. Then look at the screen in dark mode with large text, and give the app its proper name in <b>strings.xml</b>.',
    ide: 'studio', project: 'Bakery', startsBroken: true,
    files: [
      { name: 'WelcomeScreen.kt', code: [
        'package com.example.bakery',
        '',
        '@Composable',
        'fun WelcomeScreen(shop: String, modifier: Modifier = Modifier) {',
        '    Surface(modifier.fillMaxSize()) {',
        '        Column(Modifier.safeDrawingPadding().padding(24.dp)) {',
        '            Text(stringResource({{res}}))',
        '            Text(shop, style = MaterialTheme.typography.headlineLarge)',
        '        }',
        '    }',
        '}',
        '',
        '@Preview',
        '@Composable',
        'private fun WelcomePreview() {',
        '    BakeryTheme { WelcomeScreen(shop = "Old Mill Bakery") }',
        '}'].join('\n') },
      { name: 'MainActivity.kt', code: [
        'package com.example.bakery',
        '',
        'class MainActivity : ComponentActivity() {',
        '    override fun onCreate(savedInstanceState: Bundle?) {',
        '        super.onCreate(savedInstanceState)',
        '        enableEdgeToEdge()',
        '        setContent {',
        '            BakeryTheme { WelcomeScreen(shop = "Old Mill Bakery") }',
        '        }',
        '    }',
        '}'].join('\n') },
      { name: 'AndroidManifest.xml', code: [
        '<manifest xmlns:android="http://schemas.android.com/apk/res/android">',
        '    <application',
        '        android:label="@string/app_name"',
        '        android:icon="@mipmap/ic_launcher"',
        '        android:theme="@style/Theme.Bakery">',
        '        <activity android:name=".MainActivity" android:exported="true">',
        '            <intent-filter>',
        '                <action android:name="android.intent.action.MAIN" />',
        '                <category android:name="android.intent.category.LAUNCHER" />',
        '            </intent-filter>',
        '        </activity>',
        '    </application>',
        '</manifest>'].join('\n') },
      { name: 'strings.xml', code: '<resources>\n    <string name="app_name">{{name}}</string>\n    <string name="welcome">Good morning! Fresh bread since six.</string>\n</resources>' },
      { name: 'build.gradle.kts' }, { name: 'libs.versions.toml' }
    ],
    slots: { res: { options: ['R.string.welcom', 'R.string.welcome', '"R.string.welcome"'], value: 'R.string.welcom' }, name: { options: ['My Application', 'Old Mill Bakery'], value: 'My Application' } },
    init: function () { return { checked: false }; },
    build: function (s) { return s.v.res === 'R.string.welcom' ? [{ line: 7, msg: 'Unresolved reference \'welcom\'.' }] : s.v.res.charAt(0) === '"' ? [{ line: 7, msg: 'Argument type mismatch: actual type is \'String\', but \'Int\' was expected.' }] : []; },
    onRun: function (s) { if (s.dark && s.big) s.checked = true; },
    onEnv: function (s) { if (s.dark && s.big) s.checked = true; },
    screen: function () { return '<div class="ph-status"></div><div class="ph-body" style="padding:10px 20px"><div class="ph-text">Good morning! Fresh bread since six.</div><div style="font-size:26px;font-weight:600;line-height:1.15">Old Mill Bakery</div></div>'; },
    log: function (s) { return ['I/ActivityTaskManager: Displayed com.example.bakery/.MainActivity for user 0: +412ms', 'D/Launcher: app label is "' + s.v.name + '"']; },
    missions: [
      { text: 'Repair the build error', done: function (s) { return s.v.res === 'R.string.welcome'; } },
      { text: 'Run the app', done: function (s) { return s.ran; } },
      { text: 'Check dark mode with large text', done: function (s) { return s.checked; } },
      { text: 'Name the app Old Mill Bakery and run it again', done: function (s) { return s.v.name === 'Old Mill Bakery' && s.running; } }
    ],
    solution: [{ set: { res: 'R.string.welcome' } }, { run: true }, { env: { dark: true, big: true } }, { set: { name: 'Old Mill Bakery' } }, { run: true }]
  });

  /* --------------------------------------------------------------- Gradle: from the code to the phone */
  FWFLOW.labs.push({
    id: 'an-build-flow', lesson: 'an-gradle', after: 'How it works', kicker: 'Workflow · the build', title: 'From your code to an installed app',
    brief: 'Follow a debug build, then a release build. The last two steps show the two failures that you will meet most often.',
    w: 960, h: 430,
    nodes: [
      { id: 'code', x: 15, y: 40, w: 140, h: 66, label: 'Kotlin code', sub: 'your .kt files', color: '#d9622b', shape: 'doc' },
      { id: 'res', x: 15, y: 180, w: 140, h: 66, label: 'Resources', sub: 'texts, pictures', color: '#d99a12', shape: 'doc' },
      { id: 'libs', x: 15, y: 320, w: 140, h: 66, label: 'Libraries', sub: 'from the catalog', color: '#17807a', shape: 'drum' },
      { id: 'kotlinc', x: 215, y: 40, w: 150, h: 66, label: 'Kotlin compiler', sub: 'with Compose plugin', color: '#7a4b78' },
      { id: 'maven', x: 215, y: 320, w: 150, h: 66, label: 'Online shelves', sub: 'Google, Maven', color: '#a8957a', shape: 'cloud' },
      { id: 'd8', x: 425, y: 40, w: 130, h: 66, label: 'D8', sub: 'makes DEX', color: '#3f7ea6' },
      { id: 'r8', x: 425, y: 180, w: 130, h: 66, label: 'R8', sub: 'shrinks too', color: '#a8495a' },
      { id: 'apk', x: 615, y: 40, w: 140, h: 66, label: 'APK', sub: 'debug', color: '#6f7f3a', shape: 'doc' },
      { id: 'aab', x: 615, y: 180, w: 140, h: 66, label: 'App Bundle', sub: 'signed release', color: '#6f7f3a', shape: 'doc' },
      { id: 'phone', x: 810, y: 40, w: 135, h: 66, label: 'Your phone', sub: 'or emulator', color: '#5a3f2a', shape: 'pill' },
      { id: 'play', x: 810, y: 180, w: 135, h: 66, label: 'Google Play', sub: 'an APK per device', color: '#5a3f2a', shape: 'pill' }
    ],
    edges: [{ from: 'code', to: 'kotlinc' }, { from: 'libs', to: 'maven' }, { from: 'maven', to: 'd8' }, { from: 'kotlinc', to: 'd8' }, { from: 'kotlinc', to: 'r8' }, { from: 'res', to: 'kotlinc' }, { from: 'd8', to: 'apk' }, { from: 'r8', to: 'aab' }, { from: 'apk', to: 'phone' }, { from: 'aab', to: 'play' }],
    steps: [
      { title: 'Sync', text: 'Gradle reads the version catalog and downloads the libraries that are not on your computer yet. Now the editor knows their functions.', on: ['libs', 'maven'], go: [['libs', 'maven']] },
      { title: 'Resources get numbers', text: 'Texts and pictures are packed, and each one gets a number. That is the class R, so that code can say R.string.welcome.', on: ['res', 'kotlinc'], go: [['res', 'kotlinc']] },
      { title: 'Compile', text: 'The Kotlin compiler checks your code and translates it. Its Compose plugin rewrites every @Composable function.', on: ['code', 'kotlinc'], go: [['code', 'kotlinc']] },
      { title: 'Translate for Android', text: 'D8 turns your code and all libraries into DEX files, the format that phones run.', on: ['kotlinc', 'maven', 'd8'], go: [['kotlinc', 'd8'], ['maven', 'd8']] },
      { title: 'Install the debug app', text: 'Everything goes into one APK. adb copies it to the phone and starts it. That is what ▶ does.', on: ['d8', 'apk', 'phone'], go: [['d8', 'apk'], ['apk', 'phone']] },
      { title: 'The release takes another way', text: 'R8 removes code that nobody calls and shortens names. The app gets smaller and faster, and the build takes longer.', on: ['kotlinc', 'r8', 'aab'], go: [['kotlinc', 'r8'], ['r8', 'aab']] },
      { title: 'To the store', text: 'The App Bundle is signed with your key. Google Play makes a small APK from it for each kind of phone.', on: ['aab', 'play'], go: [['aab', 'play']] },
      { title: 'Broken: Could not resolve', text: 'The version does not exist, or you are offline. Nothing else has happened yet. Correct the number in the catalog and sync.', on: ['libs'], bad: ['maven'] },
      { title: 'Broken: works in debug, crashes in release', text: 'R8 removed something that is only found by its name, for example a class for JSON. A keep rule tells R8 to leave it alone. See lesson 23.26.', on: ['kotlinc', 'aab'], bad: ['r8'] }
    ]
  });

  FWIDE.labs.push({
    id: 'studio-gradle', lesson: 'an-gradle', after: 'Worked example', title: 'Add a library in three steps', kicker: 'Simulated Android Studio · Gradle',
    brief: 'The menu wants to show pictures with <b>Coil</b>, but the project does not know Coil yet. Name it in the catalog, use it in the module, and sync. Watch how the red line in <b>BreadPhoto.kt</b> changes.',
    ide: 'studio', project: 'Bakery', startsBroken: true,
    files: [
      { name: 'BreadPhoto.kt', code: 'package com.example.bakery\n\nimport coil3.compose.AsyncImage\n\n@Composable\nfun BreadPhoto(url: String, name: String) {\n    AsyncImage(\n        model = url,\n        contentDescription = name,\n        modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp))\n    )\n}' },
      { name: 'build.gradle.kts', code: 'plugins {\n    alias(libs.plugins.android.application)\n    alias(libs.plugins.kotlin.compose)\n}\n\nandroid {\n    namespace = "com.example.bakery"\n    compileSdk { version = release(37) { minorApiLevel = 1 } }\n    defaultConfig {\n        applicationId = "com.example.bakery"\n        minSdk = 26\n        targetSdk = 37\n    }\n}\n\ndependencies {\n    implementation(platform(libs.compose.bom))\n    implementation(libs.compose.material3)\n    {{use}}\n}' },
      { name: 'libs.versions.toml', code: '[versions]\nagp = "9.5.3"\nkotlin = "2.5.0"\ncomposeBom = "2026.12.00"\ncoil = {{ver}}\n\n[libraries]\ncompose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }\ncompose-material3 = { group = "androidx.compose.material3", name = "material3" }\n{{lib}}' }
    ],
    slots: {
      use: { sync: true, options: ['// add Coil here', 'implementation(libs.coil.compose)', 'implementation(libs.coil-compose)'], value: '// add Coil here' },
      ver: { sync: true, options: ['"99.0.0"', '"3.7.0"'], value: '"99.0.0"' },
      lib: { sync: true, options: ['# add Coil here', 'coil-compose = { group = "io.coil-kt.coil3", name = "coil-compose", version.ref = "coil" }'], value: '# add Coil here' }
    },
    init: function () { return { ready: false, sawVersion: false }; },
    onSync: function (s) { var named = s.v.lib.charAt(0) !== '#', used = s.v.use.charAt(0) !== '/'; if (named && used && s.v.ver === '"99.0.0"') s.sawVersion = true; s.ready = named && s.v.use === 'implementation(libs.coil.compose)' && s.v.ver === '"3.7.0"'; },
    onChange: function (s) { s.ready = false; },
    build: function (s) {
      var named = s.v.lib.charAt(0) !== '#', used = s.v.use.charAt(0) !== '/', e = [];
      if (s.v.use.indexOf('coil-compose') > 0) e.push({ line: 19, file: 'build.gradle.kts', msg: 'Unresolved reference \'coil\'. In Kotlin, a dash of the catalog is written as a dot.' });
      else if (used && !named) e.push({ line: 19, file: 'build.gradle.kts', msg: 'Unresolved reference \'coil\'. The catalog has no such library.' });
      else if (used && named && s.synced && s.v.ver === '"99.0.0"') e.push({ line: 5, file: 'libs.versions.toml', msg: 'Could not find io.coil-kt.coil3:coil-compose:99.0.0.' });
      if (!s.ready) e.push({ line: 3, msg: 'Unresolved reference \'coil3\'.' }, { line: 7, msg: 'Unresolved reference \'AsyncImage\'.' });
      return e;
    },
    screen: function () { return '<div class="ph-status"></div><div class="ph-nav">Rye loaf</div><div class="ph-body"><div class="ph-img" style="height:140px;font-size:56px">🍞</div><div class="ph-text">Baked twice, with sunflower seeds.</div><div class="ph-muted">Photo loaded with Coil</div></div>'; },
    log: function () { return ['I/ActivityTaskManager: Displayed com.example.bakery/.MainActivity for user 0: +388ms', 'I/RealImageLoader: Successful (NETWORK) - https://example.com/rye.jpg']; },
    missions: [
      { text: 'Name Coil in the version catalog', done: function (s) { return s.v.lib.charAt(0) !== '#'; } },
      { text: 'Use it in build.gradle.kts and sync', done: function (s) { return s.sawVersion || s.ready; } },
      { text: 'Repair the wrong version', done: function (s) { return s.ready; } },
      { text: 'Run the app and see the photo', done: function (s) { return s.ready && s.running; } }
    ],
    solution: [{ set: { lib: 'coil-compose = { group = "io.coil-kt.coil3", name = "coil-compose", version.ref = "coil" }', use: 'implementation(libs.coil.compose)' } }, { sync: true }, { set: { ver: '"3.7.0"' } }, { sync: true }, { run: true }]
  });

  /* --------------------------------------------------------------- the crash in the basket */
  var FIX = { bad: 'Text("Last: ${items.last().name}")', hide: 'try { Text("Last: ${items.last().name}") } catch (e: Exception) { }', first: 'Text("Last: ${items[0].name}")', good: 'items.lastOrNull()?.let { Text("Last: ${it.name}") } ?: Text("Your basket is empty")' };
  var SUM = { bad: 'items.sumOf { it.price }', good: 'items.sumOf { it.price * it.amount }' };
  function pounds(n) { return '£' + n.toFixed(2); }
  FWIDE.labs.push({
    id: 'studio-crash', lesson: 'an-debugging', after: 'How it works', title: 'Catch the crash', kicker: 'Simulated Android Studio · Logcat and debugger',
    brief: 'Two bugs. <b>1.</b> Remove the last bread and the app closes: read <b>Logcat</b>, click the blue line, repair it. <b>2.</b> Three rye loaves cost £3.20: put a breakpoint on line 14, start with the <b>bug button</b>, and look at the values. Gemini on the left edge has opinions too. Check them.',
    ide: 'studio', project: 'Bakery', nav: 'project',
    files: [
      { name: 'BasketScreen.kt', code: [
        'package com.example.bakery',
        '',
        'data class Item(val name: String, val price: Double, val amount: Int)',
        '',
        '@Composable',
        'fun BasketScreen(items: List<Item>, onRemove: () -> Unit) {',
        '    Column(Modifier.padding(16.dp)) {',
        '        items.forEach { ItemRow(it) }',
        '        {{last}}',
        '        Text("Total: ${total(items).asPounds()}")',
        '        Button(onClick = onRemove) { Text("Remove last") }',
        '    }',
        '}',
        'fun total(items: List<Item>) = {{sum}}'].join('\n') },
      { name: 'MainActivity.kt' }, { name: 'build.gradle.kts' }
    ],
    slots: { last: { options: [FIX.bad, FIX.hide, FIX.first, FIX.good], value: FIX.bad }, sum: { options: [SUM.bad, SUM.good, 'items.size * 3.20'], value: SUM.bad } },
    init: function () { return { n: 1, amount: 3, sawCrash: false }; },
    onRun: function (s) { s.n = 1; },
    build: function (s) { return s.v.last === FIX.hide ? [{ line: 9, msg: 'Try catch is not supported around composable function invocations.' }] : []; },
    tap: function (s, a) { if (a === 'remove') s.n = 0; if (a === 'add') s.n = 1; if (s.n === 0 && s.running && s.v.last !== FIX.good) s.sawCrash = true; },
    screen: function (s) {
      var sum = !s.n ? 0 : s.v.sum === SUM.good ? 9.6 : 3.2;
      return '<div class="ph-status"></div><div class="ph-nav">Basket</div><div class="ph-body">' + (s.n ? '<div class="ph-row"><div>Rye loaf<div class="ph-sub">3 × £3.20</div></div></div><div class="ph-text">Last: Rye loaf</div>' : '<div class="ph-text">' + (s.v.last === FIX.good ? 'Your basket is empty' : ' ') + '</div>') +
        '<div style="font-size:18px;font-weight:700">Total: ' + pounds(sum) + '</div><button type="button" class="ph-btn" data-tap="' + (s.n ? 'remove' : 'add') + '">' + (s.n ? 'Remove last' : 'Add rye loaves again') + '</button></div>';
    },
    log: function (s) { return ['I/ActivityTaskManager: Displayed com.example.bakery/.MainActivity for user 0: +395ms', 'D/Basket: ' + (s.n ? '1 item, amount 3' : 'basket is now empty')]; },
    vars: function (s) { return s.n ? { items: [1], 'items[0].name': 'Rye loaf', 'items[0].price': 3.2, 'items[0].amount': 3, 'items[0].price * items[0].amount': 9.6, 'total(items)': s.v.sum === SUM.good ? 9.6 : 3.2 } : { items: [], 'items.size': 0, 'total(items)': 0 }; },
    stops: { run: [8, 9, 14], tap: { remove: [9, 14] } },
    crash: function (s) { return !s.n && s.running && s.v.last !== FIX.good ? { line: 9, msg: s.v.last === FIX.first ? 'java.lang.IndexOutOfBoundsException: Index 0 out of bounds for length 0' : 'java.util.NoSuchElementException: List is empty.', stack: ['kotlin.collections.CollectionsKt___CollectionsKt.last(_Collections.kt:418)', 'com.example.bakery.BasketScreenKt.BasketScreen(BasketScreen.kt:9)', 'com.example.bakery.MainActivityKt.App(MainActivity.kt:21)', 'androidx.compose.runtime.Recomposer.performRecompose(Recomposer.kt)'] } : null; },
    agent: [
      { ask: 'Fix the crash "List is empty".', say: 'I can wrap the line in try and catch, so the exception does not reach the user.', set: { last: FIX.hide } },
      { ask: 'What should the screen show when the basket is empty?', say: 'An empty basket is a normal state. I use lastOrNull(), and show a sentence when there is no last item.', set: { last: FIX.good } },
      { ask: 'Why is the total £3.20 for 3 loaves?', say: 'I have not run the app, but line 14 adds up only the prices. The amount is never used. Set a breakpoint there to confirm it.' }
    ],
    missions: [
      { text: 'Make the app crash', done: function (s) { return s.sawCrash; } },
      { text: 'Repair the line that Logcat names', done: function (s) { return s.v.last === FIX.good; } },
      { text: 'Run with the debugger', done: function (s) { return !!s.debugged; } },
      { text: 'Make the total £9.60 and the empty basket friendly', done: function (s) { return s.v.sum === SUM.good && s.v.last === FIX.good && !s.n && s.running; } }
    ],
    solution: [{ run: true }, { tap: 'remove' }, { set: { last: FIX.good } }, { debug: true }, { set: { sum: SUM.good } }, { run: true }, { tap: 'remove' }]
  });
})();
