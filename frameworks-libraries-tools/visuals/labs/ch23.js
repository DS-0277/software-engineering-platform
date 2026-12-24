// Chapter 23 · labs: simulated Android Studio labs (Gradle and the manifest, a Compose row, state that survives
// rotation, loading off the main thread), a 3D lab of a configuration change, a Gradle and Play terminal lab, and two
// pictures
(function () {
  var C = FW3D.C, E = FWIDE.esc;

  FWPICS.push({ lesson: 'androidstudio', file: 'ch23-android-studio.jpg', title: 'Android Studio as a workshop',
    alt: 'A cosy isometric diorama of a wooden workshop laid out like Android Studio. Labelled areas: "Project" (a cabinet of module drawers labelled app, feature, data, domain, core and ui), "Gradle" (a conveyor belt of building blocks with a "Sync" lever), "Editor" (a workbench with Kotlin code), "Preview" (a small Android phone on an easel), "Emulator" (a larger Android phone on a stand), "Logcat" (a long paper tape scrolling out of a printer, a few lines in red), and "Layout Inspector" (a magnifying glass over stacked transparent layers). Warm oak, cream, moss green, terracotta and teal.',
    caption: 'Project and modules, Gradle and its Sync, the editor with previews, the Emulator, Logcat and the Layout Inspector: the parts of Android Studio you will use every day.' });

  FWPICS.push({ lesson: 'androiddata', file: 'ch23-coroutines.jpg', title: 'Keeping the main thread free',
    alt: 'A warm infographic titled "KEEP THE MAIN THREAD FREE". Three lanes: "Main (UI)" with frames ticking by, "IO (network, disk)" with a request to the server and a database cylinder, and "Default (CPU)" with gears. Arrows labelled "launch", "suspend", "resume" show a coroutine leaving the main lane for IO and coming back with data. A side panel titled "Data flow" reads "Room → Flow → StateFlow → UI". A red strip: "Blocking the main thread → frozen UI, ANR after 5 s". Takeaway banner: "Suspend, don\'t block."',
    caption: 'A coroutine starts on the main thread, suspends while the network or database works on a background dispatcher, and resumes on the main thread with the result, so every frame is still drawn on time.' });

  /* --------------------------------------------------------------- IDE 1: Gradle, the manifest and Logcat */
  FWIDE.labs.push({
    id: 'studio-gradle', lesson: 'androidstudio', kicker: 'Simulated Android Studio · Gradle, manifest, Logcat', title: 'From "Unresolved reference" to a working menu',
    brief: 'The menu screen uses Retrofit, but the project isn\'t set up yet. Fix the build in the Gradle file, run on the Emulator, read Logcat when it crashes, and fix the manifest. Click a file in the Project view to switch files.',
    ide: 'studio', project: 'app', device: 'Pixel 11 API 37', startsBroken: true,
    files: [
      { name: 'build.gradle.kts', code: [
        'plugins {',
        '    alias(libs.plugins.android.application)',
        '    alias(libs.plugins.kotlin.android)',
        '}',
        '',
        'android {',
        '    namespace = "com.example.bakery"',
        '    compileSdk = 35',
        '    defaultConfig {',
        '        applicationId = "com.example.bakery"',
        '        minSdk = {{minSdk}}',
        '        targetSdk = 35',
        '    }',
        '}',
        '',
        'dependencies {',
        '    implementation(libs.androidx.compose.material3)',
        '    {{retrofit}}',
        '}'].join('\n') },
      { name: 'AndroidManifest.xml', code: [
        '<?xml version="1.0" encoding="utf-8"?>',
        '<manifest xmlns:android="http://schemas.android.com/apk/res/android">',
        '    {{internet}}',
        '    <application android:label="Bakery" android:theme="@style/Theme.Bakery">',
        '        <activity android:name=".MainActivity" android:exported="true">',
        '            <intent-filter>',
        '                <action android:name="android.intent.action.MAIN" />',
        '                <category android:name="android.intent.category.LAUNCHER" />',
        '            </intent-filter>',
        '        </activity>',
        '    </application>',
        '</manifest>'].join('\n') },
      { name: 'MenuApi.kt', code: [
        'import retrofit2.Retrofit',
        'import retrofit2.http.GET',
        '',
        'interface MenuApi {',
        '    @GET("menu") suspend fun menu(): List<ProductDto>',
        '}',
        '',
        'val api: MenuApi = Retrofit.Builder()',
        '    .baseUrl("https://api.bakery.example/")',
        '    .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))',
        '    .build()',
        '    .create(MenuApi::class.java)'].join('\n') },
      { name: 'MenuScreen.kt' }, { name: 'libs.versions.toml' }
    ],
    slots: {
      retrofit: { options: ['// TODO: networking library', 'implementation(libs.retrofit)'], value: '// TODO: networking library' },
      minSdk: { options: ['21', '26', '36'], value: '26' },
      internet: { options: ['<!-- no permissions yet -->', '<uses-permission android:name="android.permission.CAMERA" />', '<uses-permission android:name="android.permission.INTERNET" />'], value: '<!-- no permissions yet -->' }
    },
    init: function () { return { crashed: false, crashSeen: false, loaded: false, sdkErr: false }; },
    build: function (s) {
      var e = [];
      if (s.v.minSdk === '36') e.push({ line: 11, msg: 'minSdk (36) cannot be higher than targetSdk (35) or compileSdk (35)', file: 'build.gradle.kts' });
      if (s.v.retrofit.indexOf('implementation') < 0) { e.push({ line: 1, msg: 'Unresolved reference \'retrofit2\'.', file: 'MenuApi.kt' }); e.push({ line: 8, msg: 'Unresolved reference \'Retrofit\'.', file: 'MenuApi.kt' }); }
      return e;
    },
    onChange: function (s) { s.crashed = false; s.loaded = false; },
    onRun: function (s) {
      s.crashed = false; s.loaded = false;
      if (s.v.internet.indexOf('INTERNET') < 0) { s.crashed = true; s.crashSeen = true; s.running = false; return; }
      s.loaded = true;
    },
    tap: function () {},
    screen: function (s) {
      if (s.crashed) return '<div class="ph-status"></div><div class="ph-body" style="justify-content:center"><div class="ph-card" style="display:grid;gap:8px"><b>Bakery keeps stopping</b><span class="ph-muted">App info · Close app</span></div></div>';
      if (!s.running) return '<div class="ph-paused"><b style="color:#5a4838">No device running</b><span>Press ▶ Run to install the app on the Pixel 9 Emulator.</span></div>';
      return '<div class="ph-status"></div><div class="ph-nav">Bakery menu</div><div class="ph-body"><div class="ph-list">' + [['🥐', 'Croissant', '£2.40'], ['🍞', 'Sourdough', '£4.50'], ['🧁', 'Cinnamon bun', '£3.20']].map(function (r) { return '<div class="ph-row"><span class="ph-ic" style="background:#5f8a2e">' + r[0] + '</span><div><b>' + r[1] + '</b><div class="ph-sub">' + r[2] + '</div></div></div>'; }).join('') + '</div><span class="ph-muted" style="text-align:center">Loaded from api.bakery.example</span></div>';
    },
    log: function (s) {
      if (s.crashed) return ['FATAL EXCEPTION: main', 'Process: com.example.bakery, PID: 4812', 'java.lang.SecurityException: Permission denied (missing INTERNET permission?)', '    at java.net.Inet6AddressImpl.lookupHostByName(Inet6AddressImpl.java:150)', '    at com.example.bakery.MenuViewModel$load$1.invokeSuspend(MenuViewModel.kt:21)'];
      if (s.loaded) return ['D/MenuViewModel: loaded 3 products in 182 ms'];
      return [];
    },
    missions: [
      { text: 'Add the networking library so the project builds', done: function (s) { return s.v.retrofit.indexOf('implementation') === 0 && s.v.minSdk !== '36'; } },
      { text: 'Run it and read the crash in Logcat', done: function (s) { return s.crashSeen; } },
      { text: 'Declare the right permission and see the menu load', done: function (s) { return s.loaded; } }
    ],
    solution: [{ set: { retrofit: 'implementation(libs.retrofit)' } }, { run: true }, { set: { internet: '<uses-permission android:name="android.permission.INTERNET" />' } }, { run: true }]
  });

  /* --------------------------------------------------------------- IDE 2: a Compose row */
  FWIDE.labs.push({
    id: 'studio-compose', lesson: 'composebasics', kicker: 'Simulated Android Studio · Compose preview', title: 'Build a product row in Compose',
    brief: 'Match the design: photo, name and price side by side, the + at the far right, and a rounded tinted background that includes the padding. The Split view preview updates as you change the code.',
    ide: 'studio', project: 'app', device: 'Pixel 11 API 37',
    files: [
      { name: 'ProductRow.kt', code: [
        '@Composable',
        'fun ProductRow(product: Product, onAdd: () -> Unit, modifier: Modifier = Modifier) {',
        '    {{container}}(',
        '        modifier = modifier',
        '            .fillMaxWidth()',
        '            {{mods}}',
        '    ) {',
        '        AsyncImage(',
        '            model = product.imageUrl, contentDescription = null,',
        '            modifier = Modifier.size(56.dp).clip(RoundedCornerShape(10.dp))',
        '        )',
        '        Spacer(Modifier.width(12.dp))',
        '        Column {',
        '            Text(product.name, style = MaterialTheme.typography.titleMedium)',
        '            Text(product.price.asPounds())',
        '        }',
        '        {{gap}}',
        '        IconButton(onClick = onAdd) { Icon(Icons.Default.AddCircle, "Add") }',
        '    }',
        '}',
        '',
        '@Preview(showBackground = true)',
        '@Composable',
        'private fun ProductRowPreview() = BakeryTheme { ProductRow(Product.sample, onAdd = {}) }'].join('\n') },
      { name: 'Product.kt' }, { name: 'Theme.kt' }
    ],
    slots: {
      container: { options: ['Column', 'Row', 'Box'], value: 'Column' },
      mods: { options: ['.padding(12.dp).background(Tint).clip(RoundedCornerShape(14.dp))', '.clip(RoundedCornerShape(14.dp)).background(Tint).padding(12.dp)'], value: '.padding(12.dp).background(Tint).clip(RoundedCornerShape(14.dp))' },
      gap: { options: ['// nothing', 'Spacer(Modifier.weight(1f))', 'Spacer(Modifier.weight())'], value: '// nothing' }
    },
    build: function (s) { return s.v.gap === 'Spacer(Modifier.weight())' ? [{ line: 17, msg: 'No value passed for parameter \'weight\'.' }] : []; },
    screen: function (s) {
      var v = s.v, row = v.container === 'Row', box = v.container === 'Box', good = v.mods.indexOf('.clip') === 0, push = v.gap.indexOf('weight(1f)') > 0;
      var img = '<div style="width:46px;height:46px;border-radius:9px;background:linear-gradient(135deg,#d9622b,#d99a12);display:grid;place-items:center;font-size:20px;flex:none">🥐</div>';
      var txt = '<div style="display:grid;gap:1px' + (box ? ';position:absolute;left:10px;top:12px' : '') + '"><b style="font-size:14px">Croissant</b><span>£2.40</span></div>';
      var plus = '<span style="font-size:20px;color:#5f8a2e' + (box ? ';position:absolute;right:10px;top:12px' : '') + (row && push ? ';margin-left:auto' : '') + '">⊕</span>';
      var inner = '<div style="display:flex;flex-direction:' + (row ? 'row;align-items:center' : 'column;align-items:flex-start') + ';gap:8px;position:relative' + (box ? ';min-height:60px' : '') + ';' + (good ? 'padding:12px;background:#dfe7cf;border-radius:14px' : 'background:#dfe7cf') + '">' + img + (row || !box ? '' : '') + txt + (push && !row && !box ? '<div style="flex:1;min-height:150px"></div>' : '') + plus + '</div>';
      var wrap = good ? inner : '<div style="padding:12px">' + inner + '</div>';
      return '<div class="ph-status"></div><div class="ph-nav">Menu</div><div class="ph-body" style="overflow:hidden">' + wrap + '<span class="ph-muted" style="text-align:center;margin-top:auto">Preview · ProductRowPreview</span></div>';
    },
    missions: [
      { text: 'Lay the photo, text and button out side by side', done: function (s) { return s.v.container === 'Row'; } },
      { text: 'Push the + to the far right (and keep the build green)', done: function (s) { return s.v.gap === 'Spacer(Modifier.weight(1f))'; } },
      { text: 'Round the background and let it include the padding', done: function (s) { return s.v.mods.indexOf('.clip') === 0; } }
    ],
    solution: [{ set: { container: 'Row' } }, { set: { gap: 'Spacer(Modifier.weight())' } }, { set: { gap: 'Spacer(Modifier.weight(1f))' } }, { set: { mods: '.clip(RoundedCornerShape(14.dp)).background(Tint).padding(12.dp)' } }]
  });

  /* --------------------------------------------------------------- 3D: a configuration change */
  FW3D.labs.push({
    id: 'compose-rotation-3d', lesson: 'composestate', kicker: '3D lab · recomposition and rotation', title: 'Rotate the phone, keep the basket',
    brief: 'Follow a tap through snapshot state and recomposition, then rotate the phone: the Activity is destroyed and rebuilt. See which state comes back from the ViewModel and the saved Bundle, and what is lost when it lived in plain remember.',
    stats: ['State', 'Now at', 'Quantity shown'],
    stations: [
      { id: 'tap', name: 'TAP', sub: 'user presses +', color: C.persimmon, model: 'phone', x: -13, z: -1 },
      { id: 'snap', name: 'SNAPSHOT STATE', sub: 'mutableIntStateOf', color: C.teal, model: 'drum', x: -7, z: -5 },
      { id: 'recomp', name: 'RECOMPOSE', sub: 'only the readers', color: C.mustard, model: 'gears', x: -1, z: -6 },
      { id: 'screen', name: 'SCREEN', sub: 'layout + draw', color: C.moss, model: 'monitor', x: 5, z: -5 },
      { id: 'rotate', name: 'ROTATION', sub: 'configuration change', color: C.plum, model: 'press', x: 11, z: -1 },
      { id: 'activity', name: 'NEW ACTIVITY', sub: 'fresh composition', color: C.lake, model: 'laptop', x: 6, z: 5 },
      { id: 'vm', name: 'ViewModelStore', sub: 'kept across rotation', color: C.walnut, model: 'server', x: -2, z: 6 },
      { id: 'bundle', name: 'SAVED BUNDLE', sub: 'rememberSaveable · SavedStateHandle', color: C.rose, model: 'box', x: -9, z: 5 }
    ],
    tracks: [['tap', 'snap'], ['snap', 'recomp'], ['recomp', 'screen'], ['screen', 'rotate'], ['rotate', 'activity'], ['vm', 'activity'], ['bundle', 'activity'], ['snap', 'vm'], ['snap', 'bundle']],
    code: [
      { f: 'ProductScreen.kt' },
      { id: 'l1', t: 'val qty by vm.quantity.collectAsStateWithLifecycle()' },
      { id: 'l2', t: 'fun setQuantity(q: Int) { savedState["qty"] = q }   // ViewModel' },
      { id: 'l3', t: 'var qty by remember { mutableIntStateOf(1) }        // bug' },
      { id: 'l4', t: 'QuantityStepper(quantity = qty, onQuantityChange = vm::setQuantity)' },
      { id: 'l5', t: 'Button(onClick = add) { Text("Add $qty to basket") }' }
    ],
    scenarios: [
      { key: 'ok', label: 'ViewModel + SavedStateHandle', tone: 'ok', item: 'quantity', steps: [
        { at: 'tap', pk: 'req', tag: 'tap + twice', result: '1', title: 'The user taps + twice', text: 'The stepper is stateless: it calls onQuantityChange(3).', lines: ['l4'] },
        { at: 'vm', pk: 'req', tag: 'setQuantity(3)', result: '1', title: 'The ViewModel updates', text: 'The value is written into SavedStateHandle, which backs a StateFlow.', lines: ['l2'] },
        { at: 'snap', pk: 'res', tag: 'StateFlow → state', result: '1', title: 'The screen\'s state changes', text: 'collectAsStateWithLifecycle turns the new value into Compose snapshot state.', lines: ['l1'] },
        { at: 'recomp', pk: 'req', tag: 'recompose', result: '1', title: 'Readers recompose', text: 'Only the stepper text and the button label read qty; everything else is skipped.', lines: ['l5'] },
        { at: 'screen', pk: 'res', tag: 'draw', result: '3', title: 'Shows 3', text: '"Add 3 to basket".' },
        { at: 'rotate', pk: 'warn', tag: 'onDestroy', result: '3', title: 'The user rotates the phone', text: 'Android destroys the Activity and its composition to rebuild it for the new size.' },
        { at: 'activity', pk: 'req', tag: 'onCreate', result: '…', title: 'A brand new Activity', text: 'A fresh composition: every remember starts over.' },
        { at: 'vm', pk: 'res', tag: 'same ViewModel', result: '3', title: 'The ViewModel was kept', text: 'The ViewModelStore survived the configuration change, so the new screen collects quantity = 3. SavedStateHandle would even survive process death.' }
      ] },
      { key: 'lost', label: 'State in plain remember', tone: 'bad', item: 'quantity', bad: ['l3'], steps: [
        { at: 'tap', pk: 'req', tag: 'tap + twice', result: '1', title: 'Taps', text: 'This version keeps qty in remember inside the screen.', lines: ['l3'] },
        { at: 'snap', pk: 'res', tag: '1 → 3', result: '1', title: 'Snapshot state changes', text: 'Stored in the composition\'s slot table.' },
        { at: 'screen', pk: 'res', tag: 'draw', result: '3', title: 'Shows 3', text: 'Fine so far.' },
        { at: 'rotate', pk: 'warn', tag: 'onDestroy', result: '3', title: 'Rotate', text: 'The composition, and its slot table, are thrown away with the Activity.' },
        { at: 'activity', pk: 'stuck', tag: 'remember → 1', result: '1',
          title: 'Back to 1',
          text: 'The new Activity runs remember { mutableIntStateOf(1) } again.',
          pop: { kind: 'red', t: 'Flow broken: state lost on rotation', p: 'remember survives recomposition only. Rotation, dark mode, language and font-size changes recreate the Activity. Use rememberSaveable for UI state, or hold screen state in a ViewModel (with SavedStateHandle for process death).', fix: 'ok', fixStep: 1 } }
      ] },
      { key: 'save', label: 'rememberSaveable', tone: 'ok', item: 'gift switch', steps: [
        { at: 'tap', pk: 'req', tag: 'toggle', result: 'off', title: 'The user turns on "This is a gift"', text: 'A UI-only value: var isGift by rememberSaveable { mutableStateOf(false) }.' },
        { at: 'bundle', pk: 'res', tag: 'saved', result: 'on', title: 'Written to the Bundle', text: 'Before the Activity is destroyed, saveable values go into the saved instance state.' },
        { at: 'rotate', pk: 'warn', tag: 'rotate', result: 'on', title: 'Rotate', text: 'Activity recreated.' },
        { at: 'activity', pk: 'res', tag: 'restored', result: 'on', title: 'Restored', text: 'rememberSaveable reads the Bundle on first composition: the switch is still on.' }
      ] }
    ]
  });

  /* --------------------------------------------------------------- IDE 3: state that survives */
  FWIDE.labs.push({
    id: 'studio-state', lesson: 'composestate', kicker: 'Simulated Android Studio · state and rotation', title: 'A counter that survives rotation',
    brief: 'Run the quantity picker on the Emulator, tap +, and use the Emulator\'s rotate button. Find the two classic bugs, then make the quantity survive rotation.',
    ide: 'studio', project: 'app', device: 'Pixel 11 API 37',
    files: [
      { name: 'QuantityPicker.kt', code: [
        '@Composable',
        'fun QuantityPicker() {',
        '    {{store}}',
        '',
        '    Column(horizontalAlignment = Alignment.CenterHorizontally) {',
        '        Text("Croissant", style = MaterialTheme.typography.headlineSmall)',
        '        Row(verticalAlignment = Alignment.CenterVertically) {',
        '            IconButton(onClick = { if (quantity > 1) quantity-- }) { Icon(Icons.Default.Remove, "Less") }',
        '            Text("$quantity")',
        '            IconButton(onClick = { quantity++ }) { Icon(Icons.Default.Add, "More") }',
        '        }',
        '        Button(onClick = {}) { Text("Add $quantity to basket") }',
        '    }',
        '}'].join('\n') },
      { name: 'MainActivity.kt' }
    ],
    slots: {
      store: { options: ['var quantity = 1', 'var quantity by remember { mutableIntStateOf(1) }', 'var quantity by rememberSaveable { mutableIntStateOf(1) }', 'val quantity by rememberSaveable { mutableIntStateOf(1) }'], value: 'var quantity = 1' }
    },
    init: function () { return { q: 1, real: 1, land: false, deadSeen: false, lostSeen: false, kept: false }; },
    build: function (s) { return s.v.store.indexOf('val ') === 0 ? [{ line: 8, msg: '\'val\' cannot be reassigned.' }, { line: 10, msg: '\'val\' cannot be reassigned.' }] : []; },
    onChange: function (s) { s.q = 1; s.real = 1; s.land = false; },
    onRun: function (s) { s.q = 1; s.real = 1; s.land = false; },
    tap: function (s, a) {
      var mode = s.v.store.indexOf('rememberSaveable') > 0 ? 'save' : s.v.store.indexOf('remember') > 0 ? 'rem' : 'plain';
      if (a === 'plus' || a === 'minus') {
        var d = a === 'plus' ? 1 : -1;
        if (mode === 'plain') { s.real = Math.max(1, s.real + d); if (d > 0) s.deadSeen = true; return; }
        s.q = Math.max(1, s.q + d); return;
      }
      if (a === 'rotate') {
        s.land = !s.land;
        if (mode === 'rem') { if (s.q > 1) s.lostSeen = true; s.q = 1; }
        if (mode === 'save' && s.q >= 3) s.kept = true;
      }
    },
    screen: function (s) {
      var q = s.v.store.indexOf('remember') > 0 ? s.q : 1;
      var body = '<div class="ph-body" style="align-items:center;gap:14px;padding-top:' + (s.land ? 10 : 40) + 'px"><div class="ph-img" style="width:110px;height:' + (s.land ? 50 : 84) + 'px">🥐</div><b style="font-size:18px">Croissant</b>' +
        '<div class="ph-hstack"><button class="ph-btn alt" style="width:38px;padding:6px" data-tap="minus">−</button><b style="min-width:30px;text-align:center">' + q + '</b><button class="ph-btn alt" style="width:38px;padding:6px" data-tap="plus">+</button></div>' +
        '<button class="ph-btn" style="width:auto;padding:9px 16px">Add ' + q + ' to basket</button>' + (s.running ? '<button class="ph-btn text" data-tap="rotate" style="font-size:11px">⟳ Emulator: rotate to ' + (s.land ? 'portrait' : 'landscape') + '</button>' : '<span class="ph-muted">Run it on the Emulator to rotate</span>') + '</div>';
      return '<div class="ph-status"></div>' + (s.land ? '<div class="ph-muted" style="text-align:center">Landscape (Activity recreated)</div>' : '') + body;
    },
    log: function (s) {
      if (!s.running) return [];
      var out = ['I/ActivityTaskManager: Displayed com.example.bakery/.MainActivity'];
      if (s.v.store === 'var quantity = 1' && s.real > 1) out.push('D/QuantityPicker: quantity = ' + s.real + ' (but nothing reads it as state, so no recomposition)');
      if (s.land) out.push('D/MainActivity: onDestroy() → onCreate() (configuration change: orientation)');
      return out;
    },
    missions: [
      { text: 'Run, tap + and notice nothing changes on screen', done: function (s) { return s.deadSeen; } },
      { text: 'Get + working, then rotate and lose the count', done: function (s) { return s.lostSeen; } },
      { text: 'Pick 3, rotate, and keep "Add 3 to basket"', done: function (s) { return s.kept; } }
    ],
    solution: [{ run: true }, { tap: 'plus' }, { set: { store: 'var quantity by remember { mutableIntStateOf(1) }' } }, { run: true }, { tap: 'plus' }, { tap: 'rotate' }, { set: { store: 'var quantity by rememberSaveable { mutableIntStateOf(1) }' } }, { run: true }, { tap: 'plus' }, { tap: 'plus' }, { tap: 'rotate' }]
  });

  /* --------------------------------------------------------------- IDE 4: off the main thread */
  var BLOCK = 'menu = api.menuBlocking()';
  var RUNB = 'runBlocking { menu = api.menu() }';
  var LAUNCH = 'viewModelScope.launch { menu = api.menu() }';
  FWIDE.labs.push({
    id: 'studio-coroutine', lesson: 'androiddata', kicker: 'Simulated Android Studio · coroutines and Flow', title: 'Load the menu without freezing the app',
    brief: 'The menu ViewModel loads products from the network and the screen shows them. Try each way of loading on the Emulator, read Logcat, and make the screen actually observe the result.',
    ide: 'studio', project: 'app', device: 'Pixel 11 API 37',
    files: [
      { name: 'MenuViewModel.kt', code: [
        'class MenuViewModel(private val api: MenuApi) : ViewModel() {',
        '    private val _uiState = MutableStateFlow<MenuUiState>(MenuUiState.Loading)',
        '    val uiState: StateFlow<MenuUiState> = _uiState',
        '    private var menu: List<Product> = emptyList()',
        '        set(value) { field = value; _uiState.value = MenuUiState.Success(value) }',
        '',
        '    init {',
        '        {{load}}',
        '    }',
        '}'].join('\n') },
      { name: 'MenuScreen.kt', code: [
        '@Composable',
        'fun MenuScreen(vm: MenuViewModel = viewModel()) {',
        '    val state = {{observe}}',
        '    when (state) {',
        '        MenuUiState.Loading -> CircularProgressIndicator()',
        '        is MenuUiState.Success -> LazyColumn {',
        '            items(state.products, key = { it.id }) { ProductRow(it) }',
        '        }',
        '    }',
        '}'].join('\n') },
      { name: 'MenuApi.kt' }
    ],
    slots: {
      load: { options: [BLOCK, RUNB, LAUNCH], value: BLOCK },
      observe: { options: ['vm.uiState.value', 'vm.uiState.collectAsStateWithLifecycle().value'], value: 'vm.uiState.value' }
    },
    init: function () { return { crashed: false, crashSeen: false, anr: false, anrSeen: false, loaded: false, shown: false }; },
    onChange: function (s) { s.crashed = false; s.anr = false; s.loaded = false; },
    onRun: function (s) {
      s.crashed = false; s.anr = false; s.loaded = false;
      if (s.v.load === BLOCK) { s.crashed = true; s.crashSeen = true; s.running = false; return; }
      if (s.v.load === RUNB) { s.anr = true; s.anrSeen = true; return; }
      s.loaded = true;
      if (s.v.observe.indexOf('collect') > 0) s.shown = true;
    },
    tap: function (s, a) { if (a === 'wait') { s.anr = false; s.loaded = true; if (s.v.observe.indexOf('collect') > 0) s.shown = true; } if (a === 'close') { s.anr = false; s.running = false; } },
    screen: function (s) {
      if (s.crashed) return '<div class="ph-status"></div><div class="ph-body" style="justify-content:center"><div class="ph-card" style="display:grid;gap:8px"><b>Bakery keeps stopping</b><span class="ph-muted">App info · Close app</span></div></div>';
      if (!s.running) return '<div class="ph-paused"><b style="color:#5a4838">No device running</b><span>Press ▶ Run to start the app on the Emulator.</span></div>';
      if (s.anr) return '<div class="ph-status"></div><div class="ph-nav">Bakery</div><div class="ph-body"></div><div class="ph-alert"><div><p><b>Bakery isn\'t responding</b>The main thread was blocked for 5 seconds.</p><button data-tap="close">Close app</button><button data-tap="wait">Wait</button></div></div>';
      var observed = s.v.observe.indexOf('collect') > 0;
      if (!s.loaded || !observed) return '<div class="ph-status"></div><div class="ph-nav">Bakery menu</div><div class="ph-body" style="align-items:center;justify-content:center"><div style="width:34px;height:34px;border-radius:50%;border:4px solid #c9d8b5;border-top-color:#5f8a2e"></div><span class="ph-muted">Loading…' + (s.loaded ? ' (forever: the screen read the value once and never subscribed)' : '') + '</span></div>';
      return '<div class="ph-status"></div><div class="ph-nav">Bakery menu</div><div class="ph-body"><div class="ph-list">' + [['🥐', 'Croissant', '£2.40'], ['🍞', 'Sourdough', '£4.50'], ['🧁', 'Cinnamon bun', '£3.20']].map(function (r) { return '<div class="ph-row"><span class="ph-ic" style="background:#5f8a2e">' + r[0] + '</span><div><b>' + r[1] + '</b><div class="ph-sub">' + r[2] + '</div></div></div>'; }).join('') + '</div></div>';
    },
    log: function (s) {
      if (s.crashed) return ['FATAL EXCEPTION: main', 'android.os.NetworkOnMainThreadException', '    at android.os.StrictMode$AndroidBlockGuardPolicy.onNetwork(StrictMode.java:1708)', '    at com.example.bakery.MenuViewModel.<init>(MenuViewModel.kt:8)'];
      if (s.anr) return ['I/Choreographer: Skipped 312 frames! The application may be doing too much work on its main thread.', 'E/ActivityManager: ANR in com.example.bakery (Input dispatching timed out)'];
      if (s.running && s.loaded) return ['D/MenuViewModel: loaded 3 products on DefaultDispatcher-worker-2, resumed on main'];
      return [];
    },
    missions: [
      { text: 'See what a network call on the main thread does', done: function (s) { return s.crashSeen; } },
      { text: 'Try runBlocking and get the "isn\'t responding" dialog', done: function (s) { return s.anrSeen; } },
      { text: 'Load in a coroutine and see the menu on screen', done: function (s) { return s.shown; } }
    ],
    solution: [{ run: true }, { set: { load: RUNB } }, { run: true }, { tap: 'wait' }, { set: { load: LAUNCH, observe: 'vm.uiState.collectAsStateWithLifecycle().value' } }, { run: true }]
  });

  /* --------------------------------------------------------------- terminal: test, release, publish */
  FWTERM.labs.push({
    id: 'play-term', lesson: 'androidship', kicker: 'Terminal lab · Gradle and Google Play', title: 'From green tests to the internal testing track',
    brief: 'Run the unit tests, build a release bundle, catch a crash that only exists in release builds, then publish to the Play internal track with Gradle Play Publisher.',
    window: 'zsh — ~/code/bakery-android', prompt: '~/code/bakery-android $', intro: ['Try: ./gradlew testDebugUnitTest'],
    init: function () { return { tested: false, bundled: false, installed: false, r8Seen: false, kept: false, rebuilt: false, dupSeen: false, bumped: false, published: false }; },
    commands: [
      { re: /^\.\/gradlew (testDebugUnitTest|test)$/, help: './gradlew testDebugUnitTest', run: function (s) { s.tested = true; return '> Task :app:testDebugUnitTest\n\nMenuViewModelTest > offlineShowsCachedMenu() PASSED\nMenuViewModelTest > refreshReplacesMenu() PASSED\nBasketTest > dozenGetsTenPercentOff() PASSED\n\nBUILD SUCCESSFUL in 14s\n27 actionable tasks: 6 executed, 21 up-to-date'; } },
      { re: /^\.\/gradlew bundleRelease$/, help: './gradlew bundleRelease', run: function (s) { if (!s.tested) return { out: 'Run the unit tests first: ./gradlew testDebugUnitTest', err: true }; s.bundled = true; if (s.kept) s.rebuilt = true; return '> Task :app:minifyReleaseWithR8\n> Task :app:signReleaseBundle\n> Task :app:bundleRelease\n\nBUILD SUCCESSFUL in 1m 12s\n→ app/build/outputs/bundle/release/app-release.aab  (versionCode ' + (s.bumped ? 231 : 230) + ')\n→ app/build/outputs/mapping/release/mapping.txt'; } },
      { re: /^\.\/gradlew installRelease$/, help: './gradlew installRelease   (release build on the Emulator)', run: function (s) { if (!s.bundled) return { out: 'Build the release first: ./gradlew bundleRelease', err: true }; s.installed = true; return 'Installing APK \'app-release.apk\' on \'Pixel_11_API_37\'\nInstalled on 1 device.'; } },
      { re: /^adb logcat -s AndroidRuntime$/, help: 'adb logcat -s AndroidRuntime', run: function (s) { if (!s.installed) return '--------- beginning of main\n(no crashes)'; if (s.rebuilt) return '--------- beginning of main\n(no crashes: the menu loads in the release build)'; s.r8Seen = true; return { out: 'E AndroidRuntime: FATAL EXCEPTION: main\nE AndroidRuntime: com.squareup.moshi.JsonDataException: Unable to create converter for class a.b.c\nE AndroidRuntime:     at a.b.d.a(SourceFile:4)\nE AndroidRuntime:     at com.example.bakery.MenuViewModel$load$1.invokeSuspend(SourceFile:3)', err: true }; } },
      { re: /^add keep rule$/, help: 'add keep rule   (keep the JSON model classes)', run: function (s) { s.kept = true; s.installed = false; s.rebuilt = false; return 'EDIT app/proguard-rules.pro\n+-keep class com.example.bakery.data.dto.** { *; }\n\n(or annotate the DTOs with @JsonClass(generateAdapter = true) so no reflection is needed)'; } },
      { re: /^\.\/gradlew publishBundle(?: --track internal)?$/, help: './gradlew publishBundle --track internal', run: function (s) {
        if (!s.bundled) return { out: 'No bundle found. Run ./gradlew bundleRelease first.', err: true };
        if (!s.rebuilt) return { out: 'Refusing to publish: this bundle crashes on launch. Fix it, rebuild, check it with installRelease and logcat.', err: true };
        if (!s.bumped) { s.dupSeen = true; return { out: '> Task :app:publishReleaseBundle FAILED\nVersion code 230 has already been used.\n\nFAILURE: Build failed with an exception.', err: true }; }
        s.published = true; return '> Task :app:publishReleaseBundle\nUploading app-release.aab (versionCode 231) and mapping.txt\nCommitting changes to track \'internal\' …\nRelease 2.3.1 (231) is live for internal testers.\n\nBUILD SUCCESSFUL in 48s';
      } },
      { re: /^bump versionCode$/, help: 'bump versionCode   (230 → 231 in build.gradle.kts)', run: function (s) { s.bumped = true; s.rebuilt = false; return 'EDIT app/build.gradle.kts\n-        versionCode = 230\n+        versionCode = 231\n(rebuild the bundle before publishing)'; } }
    ],
    missions: [
      { text: 'Run the unit tests', done: function (s) { return s.tested; } },
      { text: 'Install the release build and find a release-only crash', done: function (s) { return s.r8Seen; } },
      { text: 'Fix it with a keep rule and check the rebuilt release', done: function (s) { return s.kept && s.rebuilt; } },
      { text: 'Publish versionCode 231 to the internal track', done: function (s) { return s.published; } }
    ],
    solution: ['./gradlew testDebugUnitTest', './gradlew bundleRelease', './gradlew installRelease', 'adb logcat -s AndroidRuntime', 'add keep rule', './gradlew bundleRelease', './gradlew installRelease', 'adb logcat -s AndroidRuntime', './gradlew publishBundle --track internal', 'bump versionCode', './gradlew bundleRelease', './gradlew publishBundle --track internal'],
    panel: function (s) {
      return '<h5>Build</h5><div class="files">' + (s.tested ? '<span class="stg">unit tests passed</span>' : '<span>tests not run</span>') + (s.bundled ? '<span class="stg">app-release.aab (' + (s.bumped ? 231 : 230) + ')</span>' : '') + (s.r8Seen && !s.kept ? '<span class="bad">crashes in release (R8)</span>' : '') + (s.kept ? '<span class="stg">keep rule added</span>' : '') + '</div>' +
        '<h5>Play Console · internal</h5><div class="files">' + (s.published ? '<span class="stg">2.3.1 (231) live</span>' : '<span>2.3.0 (230)</span>') + (s.dupSeen && !s.published ? '<span class="bad">230 already used</span>' : '') + '</div>';
    }
  });
})();
