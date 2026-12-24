// Frameworks, Libraries & Tools · Chapter 23 · Android with Kotlin and Jetpack Compose

window.LESSONS.push({
  id: 'androiddata',
  title: 'Coroutines, Flow, networking and Room',
  summary: 'Doing work off the main thread on Android: coroutines, scopes and dispatchers, structured concurrency and cancellation, Flow and StateFlow, networking with Retrofit or Ktor and kotlinx.serialization, the Room database, and an offline-first repository that combines them.',
  sections: [
    { heading: 'The problem', html: `<p>Android draws the UI on the main thread and gives an app about 16 ms per frame. A network call or database query on that thread freezes the screen; after five seconds the system shows "App isn\'t responding", and Android refuses network calls on the main thread outright (<code>NetworkOnMainThreadException</code>). Work must move to background threads, results must come back safely, and work must stop when the user leaves the screen.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Coroutines</b>: <code>viewModelScope.launch { … }</code> starts work tied to the ViewModel; it is cancelled when the ViewModel is cleared. Inside, call <code>suspend</code> functions.</li><li><b>Dispatchers</b>: <code>Dispatchers.Main</code> (UI), <code>Dispatchers.IO</code> (network, disk), <code>Dispatchers.Default</code> (CPU work). Switch with <code>withContext(Dispatchers.IO) { … }</code>. Retrofit and Room already switch for you in their suspend functions.</li><li><b>Structured concurrency</b>: child coroutines belong to a scope; if one fails, siblings are cancelled; <code>async</code>/<code>await</code> runs things in parallel.</li><li><b>Flow</b>: a stream of values over time, cold by default (<code>flow { emit(…) }</code>), with operators <code>map</code>, <code>filter</code>, <code>combine</code>, <code>debounce</code>, <code>catch</code>. <b>StateFlow</b> is a hot flow that always has a current value: perfect for UI state (<code>stateIn(viewModelScope, WhileSubscribed(5_000), Loading)</code>).</li><li><b>Networking</b>: <b>Retrofit</b> turns an annotated interface (<code>@GET("menu") suspend fun menu(): List&lt;ProductDto&gt;</code>) into an HTTP client on OkHttp; <b>Ktor client</b> is the multiplatform alternative. JSON with kotlinx.serialization or Moshi.</li><li><b>Room</b>: annotated entities and DAOs over SQLite; DAO queries can return <code>Flow</code> so the UI updates whenever the table changes.</li><li><b>Offline-first</b>: the UI observes Room; a refresh fetches from the network and writes into Room.</li></ul><p>Try the Flow operators in the widget, then fix a frozen screen in the simulated Android Studio.</p>` },
    { heading: 'Under the hood', html: `<p>A coroutine is not a thread: it is a suspended computation (a state machine) that a dispatcher resumes on one of its threads. <code>Dispatchers.IO</code> shares a pool with <code>Default</code> but allows up to 64 threads for blocking calls. Cancellation is cooperative: suspending functions check for it and throw <code>CancellationException</code>, which you must not swallow. A <code>StateFlow</code> conflates: a slow collector only sees the latest value. <code>WhileSubscribed(5_000)</code> keeps upstream work alive five seconds after the last collector leaves, which covers a rotation without refetching. Room generates the DAO implementation at compile time with KSP, verifies SQL against the schema, and notifies Flows through SQLite table-invalidation tracking.</p>` },
    { heading: 'Worked example', html: `<pre><code>interface BakeryApi { @GET("menu") suspend fun menu(): List&lt;ProductDto&gt; }

@Dao interface ProductDao {
    @Query("SELECT * FROM product ORDER BY name") fun observeAll(): Flow&lt;List&lt;ProductEntity&gt;&gt;
    @Upsert suspend fun upsertAll(items: List&lt;ProductEntity&gt;)
}

class MenuRepository @Inject constructor(private val api: BakeryApi, private val dao: ProductDao) {
    val menu: Flow&lt;List&lt;Product&gt;&gt; = dao.observeAll().map { list -&gt; list.map { it.toModel() } }
    suspend fun refresh() = dao.upsertAll(api.menu().map { it.toEntity() })   // main-safe
}

@HiltViewModel
class MenuViewModel @Inject constructor(private val repo: MenuRepository) : ViewModel() {
    private val error = MutableStateFlow&lt;String?&gt;(null)
    val uiState = combine(repo.menu, error) { items, err -&gt;
        when { err != null &amp;&amp; items.isEmpty() -&gt; MenuUiState.Error(err)
               items.isEmpty() -&gt; MenuUiState.Loading
               else -&gt; MenuUiState.Success(items, staleWarning = err) }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), MenuUiState.Loading)

    init { refresh() }
    fun refresh() = viewModelScope.launch {
        try { repo.refresh(); error.value = null }
        catch (e: IOException) { error.value = "You're offline. Showing the last menu." }
    }
}</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>App Inspection shows Room tables live, network requests with bodies, and WorkManager jobs.</li><li><b>WorkManager</b> runs deferrable background work (uploading an outbox) that must survive the app closing.</li><li>StrictMode flags disk and network access on the main thread in debug builds.</li><li>Turbine and <code>kotlinx-coroutines-test</code> (<code>runTest</code>, virtual time) test flows and coroutines.</li><li><b>DataStore</b> replaces SharedPreferences for small key-value settings.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Blocking calls on the main thread, or <code>runBlocking</code> in UI code.</li><li><code>GlobalScope.launch</code>, which nobody cancels.</li><li>Catching <code>Exception</code> around suspend calls and swallowing <code>CancellationException</code>.</li><li>Exposing <code>MutableStateFlow</code> publicly so the UI can change ViewModel state directly.</li><li>Fetching from the network on every screen visit with no local cache.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Launch in <code>viewModelScope</code> (or <code>lifecycleScope</code>); make data-layer functions main-safe.</li><li>Expose read-only <code>StateFlow</code> of an immutable UI state; keep the mutable one private.</li><li>Room as the single source of truth for lists; the network refreshes it.</li><li>Catch specific exceptions (<code>IOException</code>, <code>HttpException</code>) and show a clear state.</li><li>Inject dispatchers so tests can replace them.</li></ul>` }
  ],
  recap: [
    'Coroutines in viewModelScope; Dispatchers.Main / IO / Default; withContext.',
    'Flow for streams, StateFlow for UI state (stateIn + WhileSubscribed).',
    'Retrofit or Ktor for HTTP; Room with Flow queries.',
    'Offline-first: UI observes Room, refresh writes into it.'
  ],
  exercises: [
    {
      id: 'kco-flow', title: 'Flow operators in miniature',
      instructions: '<p>Model a cold <code>Flow</code>. <code>flowOf(...values)</code> returns a flow; every flow has:</p><ul><li><code>map(fn)</code>, <code>filter(fn)</code> and <code>take(n)</code> returning new flows (nothing runs until collected),</li><li><code>distinctUntilChanged()</code> dropping a value equal (<code>===</code>) to the previous emitted one,</li><li><code>collect(fn)</code> that runs the pipeline and calls <code>fn</code> for each value, returning the number of values collected,</li><li><code>toList()</code> returning the values as an array.</li></ul><p>Flows are cold: collecting twice runs the pipeline twice. Count runs by passing values through a function: <code>flowOf(1,2).map(x =&gt; { calls++; return x; })</code> collected twice makes <code>calls === 4</code>. <code>take(n)</code> must stop pulling from upstream after <code>n</code> values (upstream functions are not called for later values).</p>',
      starter: `function flowOf(...values) {
  return { toList() { return values; } };
}`,
      solution: `function makeFlow(source) {
  // source(emit) calls emit(v) for each value; emit returns false to stop
  const flow = {
    map: fn => makeFlow(emit => source(v => emit(fn(v)))),
    filter: fn => makeFlow(emit => source(v => (fn(v) ? emit(v) : true))),
    take: n => makeFlow(emit => { let left = n; if (left <= 0) return; source(v => { left--; const go = emit(v); return go !== false && left > 0; }); }),
    distinctUntilChanged: () => makeFlow(emit => { let first = true, last; source(v => { if (!first && v === last) return true; first = false; last = v; return emit(v); }); }),
    collect(fn) { let n = 0; source(v => { n++; fn(v); return true; }); return n; },
    toList() { const out = []; flow.collect(v => out.push(v)); return out; }
  };
  return flow;
}
function flowOf(...values) {
  return makeFlow(emit => { for (const v of values) { if (emit(v) === false) return; } });
}`,
      tests: `
        test('map and filter', () => assertEqual(flowOf(1, 2, 3, 4).map(x => x * 10).filter(x => x > 15).toList(), [20, 30, 40]));
        test('take', () => assertEqual(flowOf(5, 6, 7).take(2).toList(), [5, 6]));
        test('take stops upstream', () => { let calls = 0; flowOf(1, 2, 3, 4).map(x => { calls++; return x; }).take(2).toList(); assertEqual(calls, 2); });
        test('cold: runs per collection', () => { let calls = 0; const f = flowOf(1, 2).map(x => { calls++; return x; }); f.toList(); f.toList(); assertEqual(calls, 4); });
        test('lazy until collected', () => { let calls = 0; flowOf(1, 2).map(x => { calls++; return x; }); assertEqual(calls, 0); });
        test('distinctUntilChanged', () => assertEqual(flowOf('a', 'a', 'b', 'a', 'a').distinctUntilChanged().toList(), ['a', 'b', 'a']));
        test('collect returns the count', () => { const seen = []; assertEqual(flowOf(1, 2, 3).filter(x => x !== 2).collect(v => seen.push(v)), 2); assertEqual(seen, [1, 3]); });
      `,
      hint: 'Represent a flow as a function that pushes values into an emit callback; operators wrap that function.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'kco-dispatch', title: 'Which dispatcher or tool?',
      instructions: '<p>Sort each job into where it should run.</p>',
      buckets: ['Dispatchers.Main', 'Dispatchers.IO', 'Dispatchers.Default', 'WorkManager'],
      items: [
        { text: 'Update the UI state after a result arrives', bucket: 'Dispatchers.Main', why: 'UI work.' },
        { text: 'Read a large JSON file from disk', bucket: 'Dispatchers.IO', why: 'Blocking I/O.' },
        { text: 'Resize 40 photos before upload', bucket: 'Dispatchers.Default', why: 'CPU-heavy.' },
        { text: 'Upload queued orders even if the user closes the app', bucket: 'WorkManager', why: 'Guaranteed background work.' },
        { text: 'Call a blocking legacy HTTP library', bucket: 'Dispatchers.IO', why: 'Blocking network call.' },
        { text: 'Sort and group 20,000 orders for a report', bucket: 'Dispatchers.Default', why: 'CPU work.' }
      ],
      hint: 'UI, waiting, computing, or must-finish-later.'
    }
  ],
  quiz: [
    { q: 'A network call on the main thread on Android:', options: ['Throws NetworkOnMainThreadException', 'Is fine for small requests', 'Runs on IO automatically'], answer: 0, explain: 'Use coroutines.' },
    { q: 'Coroutines launched in viewModelScope are cancelled when:', options: ['The ViewModel is cleared', 'The screen rotates', 'Never'], answer: 0, explain: 'Rotation keeps the ViewModel.' },
    { q: 'StateFlow differs from a cold Flow because it:', options: ['Always has a current value and is shared', 'Can only emit once', 'Runs on the main thread only'], answer: 0, explain: 'Hot, conflated.' },
    { q: 'Which library turns an annotated interface into an HTTP client?', options: ['Retrofit', 'Room', 'Coil'], answer: 0, explain: 'Built on OkHttp.' },
    { q: 'In an offline-first app, the UI observes:', options: ['The local database (Room)', 'The network directly', 'SharedPreferences'], answer: 0, explain: 'The network refreshes the database.' }
  ],
  project: {
    id: 'kco-project', title: 'Offline-first menu and orders',
    kind: 'decision',
    instructions: '<p>Design the data layer for the bakery\'s menu and order history on Android: where data comes from, how the UI is kept up to date, what happens offline, and how placed orders reach the server.</p>',
    prompts: [{ label: 'Sources, repositories and flows.', rows: 5 }, { label: 'Offline behaviour and background sync.', rows: 4 }],
    checklist: ['Room entities and DAOs returning Flow.', 'Retrofit/Ktor API; refresh writes into Room.', 'ViewModels combine flows into StateFlow UI state.', 'Errors shown without wiping cached data.', 'WorkManager uploads an outbox with idempotency keys.'],
    model: '<p>Room holds products and orders; DAOs return <code>Flow</code>. <code>MenuRepository.refresh()</code> fetches with Retrofit and upserts; the menu screen\'s ViewModel combines the DAO flow with a refresh status into <code>StateFlow&lt;MenuUiState&gt;</code>, so offline users see the last menu plus a banner. New orders are written to an <code>outbox</code> table and a unique <code>WorkManager</code> job with a network constraint uploads them with an idempotency key, then marks them sent; the order history observes both tables so pending orders show "Waiting to send".</p>',
    hint: 'This is lesson 21.3\'s outbox, built with Android\'s tools.'
  }
});

window.LESSONS.push({
  id: 'androidship',
  title: 'Testing and shipping an Android app on Google Play',
  summary: 'Finishing an Android app: unit tests with JUnit and coroutine test tools, Compose UI tests with semantics, instrumented tests and screenshot tests, release builds with R8, signing and Play App Signing, the Play Console testing tracks, the Data safety form, staged rollouts and Android vitals.',
  sections: [
    { heading: 'The problem', html: `<p>Android runs on thousands of device models and many OS versions, so "works on my phone" means little. Tests need to cover logic, UI and real devices; release builds behave differently from debug ones (code shrinking can remove classes you reach by reflection); and shipping means signing keys you must never lose, Play Console forms, and a rollout you can stop when crash rates rise.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Local unit tests</b> (<code>src/test</code>) run on your computer\'s JVM: JUnit, <code>runTest</code> for coroutines, Turbine for flows, fakes for repositories.</li><li><b>Compose UI tests</b>: <code>createComposeRule()</code>, then <code>onNodeWithText("Add 3 to basket").assertExists()</code> and <code>onNodeWithContentDescription("More").performClick()</code>. They find nodes through the <b>semantics tree</b> (text, content descriptions, test tags), the same tree accessibility services use.</li><li><b>Instrumented tests</b> (<code>src/androidTest</code>) run on an emulator or device (<code>./gradlew connectedAndroidTest</code>); Gradle Managed Devices and Firebase Test Lab run them on many devices.</li><li><b>Screenshot tests</b> (Roborazzi, Paparazzi or Compose Preview Screenshot Testing) compare rendered composables with saved images.</li><li><b>Release build</b>: <code>isMinifyEnabled = true</code> runs R8; <code>./gradlew bundleRelease</code> creates a signed <code>.aab</code> with your <b>upload key</b>. With <b>Play App Signing</b>, Google keeps the real app signing key and re-signs for users.</li><li><b>Play Console</b>: internal testing (minutes), closed and open testing, then production with a <b>staged rollout</b> percentage; store listing, content rating and the <b>Data safety</b> form. New personal developer accounts must run a closed test with testers before production.</li><li><b>Android vitals</b>: crash and ANR rates that affect store visibility.</li></ul><p>Run the tests and publish to the internal track in the terminal lab.</p>` },
    { heading: 'Under the hood', html: `<p>R8 shrinks (removes unused code), optimises and obfuscates (renames classes and members). Anything reached by reflection or by name, such as JSON models in some libraries, needs keep rules or annotations, otherwise the release build crashes where debug worked. R8 writes a <code>mapping.txt</code> that Play uses to de-obfuscate crash stack traces, so upload it with each release. The App Bundle contains all code and resources; Play generates split APKs per device (screen density, CPU architecture, language), making downloads smaller. <code>versionCode</code> must increase with every upload; <code>versionName</code> is the human-readable version.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Compose UI test (src/androidTest)
class ProductScreenTest {
    @get:Rule val compose = createComposeRule()

    @Test fun plusUpdatesTheButton() {
        compose.setContent { BakeryTheme { ProductScreenContent(product = sample) } }
        compose.onNodeWithContentDescription("More").performClick()
        compose.onNodeWithContentDescription("More").performClick()
        compose.onNodeWithText("Add 3 to basket").assertIsDisplayed()
    }
}

// ViewModel unit test (src/test)
@Test fun offlineShowsCachedMenu() = runTest {
    val vm = MenuViewModel(FakeRepo(cached = listOf(croissant), failRefresh = true))
    vm.uiState.test {
        assertEquals(MenuUiState.Success(listOf(croissant), staleWarning = "You're offline. Showing the last menu."), expectMostRecentItem())
    }
}

// app/build.gradle.kts
buildTypes { release { isMinifyEnabled = true; proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro") } }</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>Gradle Play Publisher or fastlane <code>supply</code> upload bundles from CI; the Play Developer API manages tracks and rollout percentages.</li><li>Firebase Crashlytics and Play vitals report crashes and ANRs; Firebase Test Lab runs tests on real devices.</li><li>In-app updates and in-app reviews are Play libraries for prompting users.</li><li>Baseline Profiles speed up app start-up by pre-compiling hot code paths.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Only testing debug builds and discovering R8 problems in production.</li><li>Losing the upload key or keystore password, or committing it to Git.</li><li>Reusing a <code>versionCode</code> (the upload is rejected).</li><li>UI tests that depend on network timing; use fakes and idling.</li><li>Going to 100% immediately instead of a staged rollout.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Most tests local and fast; a few Compose UI tests for key journeys; screenshot tests for design regressions.</li><li>Run a release build on a device before each release.</li><li>Use Play App Signing; keep the upload key in CI secrets; increment <code>versionCode</code> automatically.</li><li>Internal track first, then a staged rollout watching crash-free and ANR rates.</li><li>Keep the Data safety form in sync with every SDK you add.</li></ul>` }
  ],
  recap: [
    'Local unit tests (runTest, Turbine), Compose UI tests via semantics, instrumented and screenshot tests.',
    'Release builds run R8: keep rules and mapping.txt.',
    'Signed .aab with an upload key; Play App Signing.',
    'Internal → closed/open testing → staged production rollout; watch vitals.'
  ],
  exercises: [
    {
      id: 'play-semantics', title: 'Find nodes like a Compose test',
      instructions: '<p>Compose tests search the semantics tree. A node is <code>{ text?, desc?, tag?, clickable?, children?: [...] }</code>. Write:</p><ul><li><code>findAll(root, matcher)</code>: every node (depth first, parent before children) where all keys of <code>matcher</code> are equal to the node\'s (<code>{ text: \'Add 3 to basket\' }</code>, <code>{ desc: \'More\' }</code>, <code>{ tag: \'stepper\' }</code>).</li><li><code>onNode(root, matcher)</code>: the single match; throws <code>Error(\'Expected exactly 1 node but found 0\')</code> (or the real count) otherwise.</li><li><code>performClick(root, matcher)</code>: finds the single node; if it is not <code>clickable</code> throw <code>Error(\'Node is not clickable\')</code>; otherwise call its <code>onClick()</code> and return true.</li></ul>',
      starter: `function findAll(root, matcher) { return []; }
function onNode(root, matcher) { return findAll(root, matcher)[0]; }
function performClick(root, matcher) { onNode(root, matcher).onClick(); return true; }`,
      solution: `function findAll(root, matcher) {
  const out = [];
  (function walk(n) {
    if (Object.keys(matcher).every(k => n[k] === matcher[k])) out.push(n);
    (n.children || []).forEach(walk);
  })(root);
  return out;
}
function onNode(root, matcher) {
  const all = findAll(root, matcher);
  if (all.length !== 1) throw new Error('Expected exactly 1 node but found ' + all.length);
  return all[0];
}
function performClick(root, matcher) {
  const n = onNode(root, matcher);
  if (!n.clickable) throw new Error('Node is not clickable');
  n.onClick();
  return true;
}`,
      tests: `
        function screen(state) { return { tag: 'root', children: [ { text: 'Croissant' }, { tag: 'stepper', children: [ { desc: 'Less', clickable: true, onClick: () => state.q-- }, { text: String(state.q) }, { desc: 'More', clickable: true, onClick: () => state.q++ } ] }, { text: 'Add ' + state.q + ' to basket', clickable: true, onClick: () => {} } ] }; }
        test('findAll order', () => assertEqual(findAll(screen({ q: 1 }), { clickable: true }).map(n => n.desc || n.text), ['Less', 'More', 'Add 1 to basket']));
        test('onNode finds one', () => assertEqual(onNode(screen({ q: 2 }), { tag: 'stepper' }).children.length, 3));
        test('onNode none', () => assertThrows(() => onNode(screen({ q: 1 }), { text: 'Add 3 to basket' }), 'Expected exactly 1 node but found 0'));
        test('onNode many', () => assertThrows(() => onNode(screen({ q: 1 }), { clickable: true }), 'Expected exactly 1 node but found 3'));
        test('click twice, then the button text', () => { const st = { q: 1 }; performClick(screen(st), { desc: 'More' }); performClick(screen(st), { desc: 'More' }); assertEqual(onNode(screen(st), { text: 'Add 3 to basket' }).clickable, true); });
        test('not clickable', () => assertThrows(() => performClick(screen({ q: 1 }), { text: 'Croissant' }), 'Node is not clickable'));
      `,
      hint: 'A recursive walk that checks every matcher key.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'play-r8', title: 'Works in debug, crashes in release',
      instructions: '<p>The release build from the internal testing track crashes on the menu with <code>JsonDataException: Unable to create converter for class a.b.c</code>. Debug builds work. What happened?</p>',
      options: [
        { text: 'R8 renamed or removed the JSON model classes used by reflection; add keep rules or use a codegen-based serializer', why: 'Obfuscated class names (a.b.c) are the clue.' },
        { text: 'The server is down only for release builds', why: 'Same server.' },
        { text: 'versionCode is too low', why: 'That blocks uploads, not runtime.' },
        { text: 'The emulator is broken', why: 'It also happens for testers on real phones.' }
      ],
      answer: 0,
      hint: 'What runs only in release builds?'
    }
  ],
  quiz: [
    { q: 'Compose UI tests find elements through:', options: ['The semantics tree', 'Pixel colours', 'XML ids only'], answer: 0, explain: 'Text, content descriptions, test tags.' },
    { q: 'What does R8 do in release builds?', options: ['Shrinks, optimises and obfuscates code', 'Signs the app', 'Uploads to Play'], answer: 0, explain: 'Keep rules protect reflected classes.' },
    { q: 'With Play App Signing, you sign uploads with:', options: ['Your upload key; Google holds the app signing key', 'No key', 'Apple\'s certificate'], answer: 0, explain: 'Lost upload keys can be reset.' },
    { q: 'Which Play track reaches testers within minutes?', options: ['Internal testing', 'Production', 'Open testing only'], answer: 0, explain: 'Up to 100 testers.' },
    { q: 'Why upload mapping.txt?', options: ['To de-obfuscate crash stack traces', 'To shrink the app', 'For the Data safety form'], answer: 0, explain: 'R8 renamed everything.' }
  ],
  project: {
    id: 'play-project', title: 'Test and release plan for Android',
    kind: 'decision',
    instructions: '<p>Write the test strategy and release process for the Bakery Android app: which tests run where, how releases are built and signed, and how a release reaches 100% of users safely.</p>',
    prompts: [{ label: 'Tests: what, where, when.', rows: 4 }, { label: 'Build, signing and rollout.', rows: 4 }],
    checklist: ['Local unit tests on every PR; Compose UI tests for checkout on an emulator.', 'Screenshot tests for core components.', 'Release build with R8 tested before upload; mapping uploaded.', 'Upload key in CI; Play App Signing; automatic versionCode.', 'Internal → closed → staged production with vitals monitoring.'],
    model: '<p>Every PR: <code>./gradlew testDebugUnitTest</code> (ViewModels with fakes, <code>runTest</code>, Turbine) and Roborazzi screenshot tests; nightly: Compose UI tests for the checkout on Gradle Managed Devices. Release branch: CI sets <code>versionCode</code> from the build number, runs <code>bundleRelease</code> with R8, signs with the upload key from CI secrets, uploads bundle and mapping to the internal track with Gradle Play Publisher. QA smoke-tests the release build, promote to closed testing, then production at 5% → 20% → 50% → 100% over a week, halting if crash-free users or ANR rate cross thresholds in vitals or Crashlytics.</p>',
    hint: 'Mirror the iOS pipeline from the shipping lesson in Chapter 22; only the tool names change.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'In Kotlin, nickname ?: "Guest" returns:', options: ['nickname if not null, otherwise "Guest"', 'Always "Guest"', 'A crash on null'], answer: 0, explain: 'The Elvis operator.' },
  { q: 'Which Compose state survives a screen rotation?', options: ['rememberSaveable (and ViewModel state)', 'Plain remember', 'A local var'], answer: 0, explain: 'Activity recreation clears remember.' },
  { q: 'Hoisting state in Compose means:', options: ['Passing a value down and an onChange lambda up', 'Moving state to a database', 'Using global variables'], answer: 0, explain: 'Stateless components.' },
  { q: 'Where should Android network calls run?', options: ['In a coroutine off the main thread (Retrofit suspend functions are main-safe)', 'On the main thread', 'In onDraw'], answer: 0, explain: 'NetworkOnMainThreadException.' },
  { q: 'Which Android release build step can break reflection-based code?', options: ['R8 shrinking and obfuscation', 'Logcat', 'The Emulator'], answer: 0, explain: 'Add keep rules.' }
);
