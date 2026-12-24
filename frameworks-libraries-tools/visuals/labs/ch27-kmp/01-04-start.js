// 27.1 to 27.4 · library map, the sharing line, the tour of a project, and the repair of the iPhone build
(function () {
  FWMAP.jobs({ lesson: 'km-libraries', after: 'How it works', name: 'km-library-map', title: 'Infographic: which library for which job in shared code?', groups: [
    ['Data in', '#17807a', [['Ask a server', 'Ktor client', 'HTTP requests on every platform.', 'Lesson 27.7', 'now'], ['JSON to objects', 'kotlinx.serialization', 'Part of Kotlin. One word above the class.', 'Lesson 27.7', 'now'], ['Dates and time zones', 'kotlinx-datetime', 'Takes the place of java.time.', 'Lesson 27.6', 'now'], ['Pictures from the internet', 'Coil', 'Loads, keeps and shows them in Compose.', 'Lesson 27.16', 'now']]],
    ['Data kept', '#7a4b78', [['Settings', 'DataStore', 'Small values. The same library as on Android.', 'Lesson 27.8', 'now'], ['A database, from Kotlin', 'Room 3', 'You describe tables with classes.', 'Lesson 27.8', 'now'], ['A database, from SQL', 'SQLDelight', 'You write SQL, it makes the Kotlin.', 'Lesson 27.8', 'now'], ['Settings, the older way', 'Multiplatform Settings', 'A thin layer above the settings of each phone.', 'Lesson 27.8', 'old']]],
    ['Order in the app', '#b07a12', [['State of a screen', 'ViewModel', 'Google\'s class, now for all platforms.', 'Lesson 27.9', 'now'], ['Values that change', 'Flow', 'Part of coroutines. The bridge to the screens.', 'Kotlin course', 'now'], ['Connecting the parts', 'Koin', 'You describe who needs what.', 'Lesson 27.10', 'now'], ['The same, checked while building', 'Metro', 'A compiler plugin finds missing parts early.', 'Lesson 27.10', 'now']]],
    ['Screens', '#d9622b', [['Shared screens', 'Compose Multiplatform', 'Jetpack Compose for iPhone, desktop and web.', 'Lessons 27.15 to 27.21', 'now'], ['From screen to screen', 'Navigation 3', 'A list of open screens that belongs to you.', 'Lesson 27.17', 'now'], ['The same in older projects', 'Voyager, Decompose', 'Good libraries from before Google\'s was ready.', 'Lesson 27.17', 'old'], ['Different window sizes', 'Material 3 Adaptive', 'Two panes on a tablet, one on a phone.', 'Lesson 27.21', 'now']]],
    ['Next to Swift', '#3f7ea6', [['Kotlin that Swift can call', 'Swift export', 'Made for Swift. Beta, for iOS 18 and later.', 'Lesson 27.11', 'now'], ['The same through Objective-C', 'Apple framework, SKIE', 'The older way. SKIE makes it nicer.', 'Lesson 27.11', 'now'], ['Swift packages for Kotlin', 'SwiftPM import', 'Firebase and others, called from Kotlin. Beta.', 'Lesson 27.13', 'now']]],
    ['Quality', '#6f7f3a', [['Tests for all phones', 'kotlin.test', 'One test, run on each platform.', 'Lesson 27.22', 'now'], ['Tests of a Flow', 'Turbine', 'Waits for one value after the other.', 'Lesson 27.22', 'now'], ['Tests of shared screens', 'Compose UI test', 'Finds a button by its text and taps it.', 'Lesson 27.22', 'now'], ['Changes at once', 'Compose Hot Reload', 'Your change appears in the running app.', 'Lesson 27.4', 'now']]]
  ] });

  /* --------------------------------------------------------------- 27.2 the sharing line */
  var FLOORS = [['Rules', 3, 'Prices, checks, opening hours'], ['Models', 2, 'Bun, order, customer'], ['Network', 4, 'Ask the server'], ['Saved data', 4, 'Orders on the phone'], ['Screen state', 5, 'Loaded, chosen, failed'], ['Screens', 14, 'What people see and touch']];
  var SAY = [
    ['Nothing is shared', 'Two complete apps. Every change is made twice, and every mistake too.', 'Nothing. The iPhone people decide everything.', 0],
    ['Only the rules', 'A good first step. The rules can no longer differ, and nobody has to change a screen.', 'Nothing. They call a few functions from Swift.', 2],
    ['Rules and models', 'Both apps now speak of the same things. It gets useful when the network follows.', 'Very little: the names of the classes are decided together.', 2],
    ['Up to the network', 'Both apps ask the server in the same way. A changed answer is repaired once.', 'URLSession is no longer used for this server.', 4],
    ['The whole logic', 'The most common plan with two native apps. Each phone keeps its own screens.', 'SwiftData for this data. They read lists from shared code.', 5],
    ['Logic and screen state', 'The screens only show what the shared state says. SwiftUI and Compose stay native.', 'The state of a screen lives in Kotlin. Swift needs a little glue for it.', 6],
    ['Everything', 'One team can build both apps. Widgets, payment and a few special screens remain native.', 'Their screens. Swift is used for the start, widgets and special parts.', 20]
  ];
  VIS.list.push({ lesson: 'km-share', after: 'How it works', kind: 'widget', name: 'km-line', title: 'Lab: move the sharing line' });
  VIS.widgets['km-line'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w km-line'; host.appendChild(w);
    w.innerHTML = '<p>Move the line up floor by floor. What is below it is written once, and what is above it twice.</p><label class="km-line-l">Shared floors <input type="range" min="0" max="6" value="1" step="1"><output></output></label><div class="km-line-g"></div><div class="km-line-s"></div>';
    var input = w.querySelector('input');
    function draw() {
      var n = +input.value, s = SAY[n], days = 0;
      w.querySelector('output').textContent = n + ' of 6';
      w.querySelector('.km-line-g').innerHTML = FLOORS.map(function (f, i) {
        var sh = i < n; days += sh ? f[1] + (i === 5 ? 4 : 0) : f[1] * 2;
        return '<div class="fl' + (sh ? ' one' : '') + '">' + (sh ? '<div><b>' + f[0] + '</b><span>' + f[2] + '</span></div>' : '<div class="a"><b>' + f[0] + '</b><span>in Kotlin</span></div><div class="i"><b>' + f[0] + '</b><span>in Swift</span></div>') + '</div>';
      }).reverse().join('');
      w.querySelector('.km-line-s').innerHTML = '<h4>' + s[0] + '</h4><p>' + s[1] + '</p><dl><dt>Work for one larger version</dt><dd>' + days + ' days</dd><dt>The iPhone app grows by about</dt><dd>' + (s[3] ? s[3] + ' MB' : '0 MB') + '</dd><dt>What iPhone people give up</dt><dd>' + s[2] + '</dd></dl><p class="muted">Days and sizes are an example for the bakery, not a promise.</p>';
    }
    input.addEventListener('input', draw); draw();
  };

  /* --------------------------------------------------------------- 27.3 the tour */
  var ROWS = [['🥐', 'Butter croissant', '€2.90'], ['🍞', 'Rye bread', '€4.80'], ['🥨', 'Pretzel', '€1.40']];
  function menu(title, foot) { return '<div class="ph-status"></div><div class="ph-nav">' + title + '</div><div class="ph-body"><div class="ph-list">' + ROWS.map(function (r) { return '<div class="ph-row"><span>' + r[0] + '</span><div>' + r[1] + '</div><span class="ph-sub">' + r[2] + '</span></div>'; }).join('') + '</div><div class="ph-muted">' + foot + '</div></div>'; }
  FWIDE.labs.push({
    id: 'kmp-tour', lesson: 'km-tour', after: 'How it works', title: 'One project, two phones', kicker: 'Simulated Android Studio · Kotlin Multiplatform',
    brief: 'Look at the folders on the left. Run the app on the Android phone, then choose the <b>iPhone</b> in the device picker and run it there. Then change the title in <b>commonMain</b> and the line in <b>iosMain</b>, and watch who gets which change.',
    ide: 'studio', project: 'Bakery', kmp: true,
    files: [
      { name: 'MenuScreen.kt', dir: 'shared/src/commonMain', code: 'package com.example.bakery\n\n@Composable\nfun MenuScreen() {\n    BakeryTheme {\n        Scaffold(topBar = { BakeryBar({{title}}) }) { edges ->\n            LazyColumn(contentPadding = edges) {\n                items(menu) { bun -> BunRow(bun) }\n                item { Text(Greeting().text()) }\n            }\n        }\n    }\n}' },
      { name: 'Greeting.kt', dir: 'shared/src/commonMain', code: 'package com.example.bakery\n\nclass Greeting {\n    fun text(): String = "Fresh bread on ${platformName()}"\n}\n\nexpect fun platformName(): String' },
      { name: 'Platform.android.kt', dir: 'shared/src/androidMain', code: 'package com.example.bakery\n\nimport android.os.Build\n\nactual fun platformName(): String = "Android ${Build.VERSION.SDK_INT}"' },
      { name: 'Platform.ios.kt', dir: 'shared/src/iosMain', code: 'package com.example.bakery\n\nimport platform.UIKit.UIDevice\n\nactual fun platformName(): String = {{name}}' },
      { name: 'MainViewController.kt', dir: 'shared/src/iosMain', code: 'package com.example.bakery\n\nimport androidx.compose.ui.window.ComposeUIViewController\n\nfun MainViewController() = ComposeUIViewController { MenuScreen() }' },
      { name: 'MainActivity.kt', dir: 'androidApp/src/main', code: 'package com.example.bakery\n\nclass MainActivity : ComponentActivity() {\n    override fun onCreate(savedInstanceState: Bundle?) {\n        super.onCreate(savedInstanceState)\n        enableEdgeToEdge()\n        setContent { MenuScreen() }\n    }\n}' },
      { name: 'ContentView.swift', dir: 'iosApp/iosApp', code: 'import SwiftUI\nimport Shared\n\nstruct ComposeView: UIViewControllerRepresentable {\n    func makeUIViewController(context: Context) -> UIViewController {\n        MainViewControllerKt.MainViewController()\n    }\n    func updateUIViewController(_ controller: UIViewController, context: Context) {}\n}\n\nstruct ContentView: View {\n    var body: some View { ComposeView().ignoresSafeArea() }\n}' },
      { name: 'build.gradle.kts', dir: 'shared', code: 'kotlin {\n    android {\n        namespace = "com.example.bakery.shared"\n        compileSdk { version = release(37) { minorApiLevel = 1 } }\n        minSdk = 26\n    }\n    iosArm64()\n    iosSimulatorArm64()\n\n    sourceSets {\n        commonMain.dependencies {\n            implementation(libs.compose.material3)\n        }\n    }\n}' }
    ],
    slots: { title: { options: ['"Menu"', '"Fresh today"', '"Our bread"'], value: '"Menu"' }, name: { options: ['UIDevice.currentDevice.systemName()', '"your iPhone"', 'Build.MODEL'], value: 'UIDevice.currentDevice.systemName()' } },
    init: function () { return { on: {}, titles: {}, own: false }; },
    onRun: function (s) { s.on[s.form] = 1; if (s.v.title !== '"Menu"') s.titles[s.form] = 1; if (s.form === 'iphone' && s.v.name === '"your iPhone"') s.own = true; },
    build: function (s) { return s.v.name === 'Build.MODEL' && s.form === 'iphone' ? [{ line: 5, file: 'Platform.ios.kt', msg: "Unresolved reference 'Build'. It belongs to Android, and this file is only for the iPhone." }] : []; },
    screen: function (s) { return menu(s.v.title.replace(/"/g, ''), 'Fresh bread on ' + (s.form === 'iphone' ? s.v.name === '"your iPhone"' ? 'your iPhone' : 'iOS' : 'Android 37')); },
    log: function (s) { return s.form === 'iphone' ? ['I/iosApp: Launched com.example.bakery on iPhone 18', 'D/Compose: MenuScreen shown'] : ['I/ActivityTaskManager: Displayed com.example.bakery/.MainActivity for user 0: +402ms', 'D/Compose: MenuScreen shown']; },
    missions: [
      { text: 'Run the app on the Android phone', done: function (s) { return s.on.phone; } },
      { text: 'Choose the iPhone and run it there', done: function (s) { return s.on.iphone; } },
      { text: 'Change the title once and see it on both phones', done: function (s) { return s.titles.phone && s.titles.iphone; } },
      { text: 'Give only the iPhone its own words, in iosMain', done: function (s) { return s.own; } }
    ],
    solution: [{ run: true }, { env: { form: 'iphone' } }, { run: true }, { set: { title: '"Fresh today"' } }, { run: true }, { env: { form: 'phone' } }, { run: true }, { set: { name: '"your iPhone"' } }, { env: { form: 'iphone' } }, { run: true }]
  });

  /* --------------------------------------------------------------- 27.4 the repair */
  var PLIST = 'We show you the bakery that is closest to you.';
  FWIDE.labs.push({
    id: 'kmp-repair', lesson: 'km-run', after: 'Under the hood', title: 'Repair the iPhone build', kicker: 'Simulated Android Studio · three problems in a row',
    brief: 'On Android this app was fine yesterday. For the iPhone it has <b>three</b> problems, one behind the other. Choose the iPhone, press ▶ and read the <b>Build</b> window. The last problem only shows when you tap "Find the closest bakery".',
    ide: 'studio', project: 'Bakery', kmp: true, startsBroken: true,
    files: [
      { name: 'Order.kt', dir: 'shared/src/commonMain', code: 'package com.example.bakery\n\n{{import}}\n\nclass Order(val bread: String) {\n    val id: String = {{id}}\n}\n\n// How much battery is left, in percent\nexpect fun batteryLevel(): Int' },
      { name: 'Battery.android.kt', dir: 'shared/src/androidMain', code: 'package com.example.bakery\n\nactual fun batteryLevel(): Int =\n    batteryManager.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)' },
      { name: 'Battery.ios.kt', dir: 'shared/src/iosMain', code: 'package com.example.bakery\n\nimport platform.UIKit.UIDevice\n\n{{battery}}' },
      { name: 'Info.plist', dir: 'iosApp/iosApp', view: function () { return '<h4>Information Property List</h4><dl><dt>Bundle display name</dt><dd>Bakery</dd><dt>Privacy, Location When In Use Usage Description</dt><dd>{{why}}</dd></dl>'; } }
    ],
    slots: {
      import: { options: ['import java.util.UUID', 'import kotlin.uuid.Uuid'], value: 'import java.util.UUID' },
      id: { options: ['UUID.randomUUID().toString()', 'Uuid.random().toString()'], value: 'UUID.randomUUID().toString()' },
      battery: { options: ['// TODO', 'fun batteryLevel(): Int = 100', 'actual fun batteryLevel(): Int =\n    (UIDevice.currentDevice.batteryLevel * 100).toInt()'], value: '// TODO' },
      why: { options: ['(missing)', PLIST, 'Location'], value: '(missing)' }
    },
    init: function () { return { near: false, crashed: false }; },
    onRun: function (s) { s.near = false; },
    build: function (s) {
      var e = [], u = s.v.import.indexOf('Uuid') > 0;
      if (!u) e.push({ line: 3, msg: "Unresolved reference 'java'. Common code can only use what every platform has." });
      if (u !== s.v.id.indexOf('Uuid') === 0 && u) e.push({ line: 6, msg: "Unresolved reference 'UUID'." }); else if (!u && s.v.id.indexOf('Uuid') === 0) e.push({ line: 6, msg: "Unresolved reference 'Uuid'." });
      if (s.form === 'iphone' && s.v.battery.indexOf('actual') !== 0) e.push(s.v.battery === '// TODO' ? { line: 10, msg: "The 'expect' declaration 'batteryLevel' has no 'actual' declaration in module <shared> for Native." } : { line: 5, file: 'Battery.ios.kt', msg: "The 'actual' modifier is missing: this function has an 'expect' declaration in common code." });
      return e;
    },
    tap: function (s, a) { if (a === 'near') { s.near = true; if (s.form === 'iphone' && s.v.why === '(missing)') s.crashed = true; } },
    crash: function (s) { return s.form === 'iphone' && s.near && s.v.why === '(missing)' ? { line: 0, file: 'Info.plist', msg: 'This app has crashed because it attempted to access privacy-sensitive data without a usage description. Info.plist must contain NSLocationWhenInUseUsageDescription.', stack: ['iosApp.LocationFinder.start(LocationFinder.swift:12)'] } : null; },
    screen: function (s) {
      var ask = s.near && s.form === 'iphone' ? '<div class="ph-alert"><div><p><b>"Bakery" would like to use your location</b>' + s.v.why + '</p><button type="button" data-tap="ok">Allow While Using App</button></div></div>' : '';
      return '<div class="ph-status"></div><div class="ph-nav">Your order</div><div class="ph-body"><div class="ph-list"><div class="ph-row"><span>🍞</span><div>Rye bread<div class="ph-sub">Order 7f3a2c90</div></div></div></div><div class="ph-muted">Battery: ' + (s.form === 'iphone' ? '64' : '81') + ' %</div><button type="button" class="ph-btn" data-tap="near">Find the closest bakery</button>' + (s.near && s.form !== 'iphone' ? '<div class="ph-text">Mill Lane 4, 350 m</div>' : '') + '</div>' + ask;
    },
    log: function (s) { return ['D/Order: created 7f3a2c90 for Rye bread'].concat(s.near ? ['I/Location: asked for the location'] : []); },
    missions: [
      { text: 'Read the first error of the iPhone build', done: function (s) { return s.errorsSeen; } },
      { text: 'Give the order an id that works everywhere', done: function (s) { return s.v.import.indexOf('Uuid') > 0 && s.v.id.indexOf('Uuid') === 0; } },
      { text: 'Write the missing part for the iPhone', done: function (s) { return s.v.battery.indexOf('actual') === 0; } },
      { text: 'Find the closest bakery on the iPhone without a crash', done: function (s) { return s.form === 'iphone' && s.near && s.running && s.v.why === PLIST; } }
    ],
    solution: [{ env: { form: 'iphone' } }, { set: { import: 'import kotlin.uuid.Uuid' } }, { set: { id: 'Uuid.random().toString()' } }, { set: { battery: 'actual fun batteryLevel(): Int =\n    (UIDevice.currentDevice.batteryLevel * 100).toInt()' } }, { run: true }, { tap: 'near' }, { set: { why: PLIST } }, { run: true }, { tap: 'near' }]
  });
})();
