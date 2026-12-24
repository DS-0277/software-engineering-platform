// Frameworks, Libraries & Tools · Chapter 23 · Android with Kotlin and Jetpack Compose

window.LESSONS.push({
  id: 'composebasics',
  title: 'Jetpack Compose: composables, modifiers and layout',
  summary: 'How Compose builds screens: @Composable functions, Column, Row and Box, Modifier chains (and why order matters), Material 3 components and theming, LazyColumn for lists, images and icons, and @Preview.',
  sections: [
    { heading: 'The problem', html: `<p>Android\'s original UI toolkit used XML layouts and View objects you changed by hand (<code>textView.setText(…)</code>), with lots of glue code. Jetpack Compose replaced that with Kotlin functions that describe the UI from state, much like SwiftUI and React. It is shorter and easier to test, but has its own rules: modifier order, lazy lists with keys, and the difference between a composable and an ordinary function.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li>A <b>composable</b> is a function annotated <code>@Composable</code> that emits UI: <code>@Composable fun ProductRow(product: Product) { … }</code>. By convention names are nouns in PascalCase and they return <code>Unit</code>.</li><li><b>Layout</b>: <code>Column</code> (vertical), <code>Row</code> (horizontal), <code>Box</code> (layered), with <code>verticalArrangement</code>, <code>horizontalAlignment</code> and <code>Spacer(Modifier.weight(1f))</code> to push things apart.</li><li><b>Modifier</b>: a chain applied left to right, outside in: <code>Modifier.padding(12.dp).background(Color.Orange)</code> leaves the padding uncoloured; <code>.background(…).padding(…)</code> colours it. Also <code>.size</code>, <code>.fillMaxWidth()</code>, <code>.clip(RoundedCornerShape(10.dp))</code>, <code>.clickable { }</code>. Pass a <code>modifier: Modifier = Modifier</code> parameter to every reusable composable.</li><li><b>Material 3</b>: <code>Scaffold</code>, <code>TopAppBar</code>, <code>Button</code>, <code>Card</code>, <code>TextField</code>, <code>NavigationBar</code>, themed by <code>MaterialTheme(colorScheme, typography)</code>, with dynamic colour from the wallpaper on Android 12+.</li><li><b>Lists</b>: <code>LazyColumn { items(products, key = { it.id }) { ProductRow(it) } }</code> composes only visible rows.</li><li><b>Previews</b>: <code>@Preview @Composable fun ProductRowPreview() { BakeryTheme { ProductRow(sample) } }</code>.</li></ul><p>Compare modifier orders in the widget, then build a row in the simulated Android Studio.</p>` },
    { heading: 'Under the hood', html: `<p>The Compose compiler plugin rewrites composable functions so they can store values and skip work: each call site gets a position in a slot table, a tree-shaped record of what was emitted last time. Compose works in three phases each frame: <b>composition</b> (run composables, build the UI tree), <b>layout</b> (measure each node once with constraints from its parent, then place it) and <b>drawing</b>. Modifiers wrap the node in layers in the order written, so the first modifier is the outermost. Because each node is measured once, deep nesting is cheap compared with the old View system\'s repeated measure passes.</p>` },
    { heading: 'Worked example', html: `<pre><code>@Composable
fun ProductRow(product: Product, onAdd: () -&gt; Unit, modifier: Modifier = Modifier) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(MaterialTheme.colorScheme.secondaryContainer)
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        AsyncImage(
            model = product.imageUrl, contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.size(56.dp).clip(RoundedCornerShape(10.dp))
        )
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(product.name, style = MaterialTheme.typography.titleMedium)
            Text(product.price.asPounds(), color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        IconButton(onClick = onAdd) { Icon(Icons.Default.AddCircle, "Add") }
    }
}

@Preview(showBackground = true)
@Composable
private fun ProductRowPreview() = BakeryTheme { ProductRow(Product.sample, onAdd = {}) }</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>Android Studio\'s split view renders <code>@Preview</code>s live; Live Edit updates a running app as you type.</li><li><b>Coil</b> (<code>AsyncImage</code>) loads images; Material icons come from the icons library.</li><li>XML Views still exist in many apps; <code>ComposeView</code> puts Compose in a View screen and <code>AndroidView</code> does the opposite.</li><li>Compose Multiplatform uses the same APIs on iOS and desktop (Chapter 24).</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li>Applying <code>padding</code> before <code>background</code> when you wanted the background to include it (or vice versa).</li><li>Not accepting a <code>modifier</code> parameter, so callers can\'t size or position a component.</li><li>Using <code>Column</code> with <code>verticalScroll</code> for long lists instead of <code>LazyColumn</code>.</li><li>Lazy list items without stable <code>key</code>s, so state jumps between rows when the list changes.</li><li>Doing work (sorting, formatting big lists) directly in the composable on every recomposition.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>Read a modifier chain left to right as outermost to innermost.</li><li>Small, stateless composables that take data and callbacks.</li><li>Use theme colours and typography, never hard-coded colours.</li><li>Stable keys in lazy lists.</li><li>Previews for light and dark, large font scale and empty data.</li></ul>` }
  ],
  recap: [
    '@Composable functions emit UI; Column, Row, Box, Spacer.',
    'Modifiers apply in order, outermost first.',
    'Material 3 components and theme; LazyColumn with keys.',
    'Composition → layout → drawing.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'choice', id: 'cpb-order', title: 'Which chain draws this?',
      instructions: '<p>The design: a 56×56 dp product photo with rounded corners and a 2 dp brown border that follows the rounded corners. Which modifier chain is right?</p>',
      options: [
        { text: 'Modifier.size(56.dp).clip(RoundedCornerShape(10.dp)).border(2.dp, Brown, RoundedCornerShape(10.dp))', why: 'Size, then clip the image, then draw a border with the same shape.' },
        { text: 'Modifier.border(2.dp, Brown).clip(RoundedCornerShape(10.dp)).size(56.dp)', why: 'The square border is drawn outside the clip, so its corners stay sharp.' },
        { text: 'Modifier.clip(RoundedCornerShape(10.dp))', why: 'No size and no border.' },
        { text: 'Modifier.padding(2.dp).background(Brown).size(56.dp)', why: 'A brown fill, not a border.' }
      ],
      answer: 0,
      hint: 'The first modifier is the outermost layer.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'cpb-layout', title: 'Pick the layout',
      instructions: '<p>Sort each piece of UI into the Compose layout you would start with.</p>',
      buckets: ['Column / Row', 'Box', 'LazyColumn', 'Scaffold'],
      items: [
        { text: 'A "Sale" badge on top of a product photo', bucket: 'Box', why: 'Layers.' },
        { text: 'A screen with a top app bar, bottom navigation and a floating action button', bucket: 'Scaffold', why: 'Material screen structure.' },
        { text: '500 past orders', bucket: 'LazyColumn', why: 'Lazy.' },
        { text: 'Name above price', bucket: 'Column / Row', why: 'Column.' },
        { text: 'Icon, name and price side by side', bucket: 'Column / Row', why: 'Row.' },
        { text: 'A feed of daily specials loaded from the server', bucket: 'LazyColumn', why: 'Unbounded list.' }
      ],
      hint: 'Same choices as SwiftUI, different names.'
    }
  ],
  quiz: [
    { q: 'Modifier.padding(12.dp).background(Orange):', options: ['Leaves the padding uncoloured', 'Colours the padding', 'Does not compile'], answer: 0, explain: 'Padding is outside the background.' },
    { q: 'What is the Compose equivalent of SwiftUI\'s HStack?', options: ['Row', 'Column', 'Box'], answer: 0, explain: 'Row.' },
    { q: 'Why give lazy list items a key?', options: ['So state stays with the right item when the list changes', 'To sort them', 'For accessibility only'], answer: 0, explain: 'Stable identity.' },
    { q: 'Which phase measures and places UI?', options: ['Layout', 'Composition', 'Drawing'], answer: 0, explain: 'Composition builds the tree.' },
    { q: 'Reusable composables should accept:', options: ['A modifier: Modifier = Modifier parameter', 'A Context', 'A global variable'], answer: 0, explain: 'Callers control size and position.' }
  ],
  project: {
    id: 'cpb-project', title: 'Lay out the product screen in Compose',
    kind: 'decision',
    instructions: '<p>Describe in composables and modifiers the product detail screen from the SwiftUI views lesson in Chapter 22, now for Android: photo with a "New" badge, name, price, allergens, a quantity stepper and an "Add to basket" button pinned at the bottom.</p>',
    prompts: [{ label: 'Composable tree with key modifiers.', rows: 7 }, { label: 'How it adapts to large fonts and small phones.', rows: 3 }],
    checklist: ['Scaffold with bottomBar for the button.', 'Column with verticalScroll for content.', 'Box (or Modifier.align) for the badge.', 'Material typography and colour roles.', 'No fixed widths; fillMaxWidth and weight.'],
    model: '<p><code>Scaffold(bottomBar = { Button(onClick = add, Modifier.fillMaxWidth().padding(16.dp)) { Text("Add to basket") } }) { inner -&gt; Column(Modifier.padding(inner).verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) { Box { AsyncImage(…, Modifier.fillMaxWidth().height(260.dp).clip(RoundedCornerShape(16.dp)), contentScale = ContentScale.Crop); Badge(Modifier.align(Alignment.TopStart).padding(12.dp)) { Text("New") } }; Text(name, style = typography.headlineSmall); Text(price.asPounds()); AllergenChips(allergens); QuantityStepper(quantity, onChange) } }</code>. Text uses <code>sp</code> through the theme, so it scales with the user\'s font size and the scrolling column makes room.</p>',
    hint: 'Scaffold is the Android counterpart of safeAreaInset plus navigation bars.'
  }
});

window.LESSONS.push({
  id: 'composestate',
  title: 'State in Compose: remember, hoisting, ViewModel and Navigation',
  summary: 'How Compose reacts to data: mutableStateOf with remember and rememberSaveable, recomposition, state hoisting (state down, events up), ViewModels with StateFlow that survive rotation, SavedStateHandle for process death, and Navigation Compose with type-safe routes.',
  sections: [
    { heading: 'The problem', html: `<p>Composable functions run again whenever their inputs change, sometimes many times a second, so a plain local variable is reset every time. On top of that, Android destroys and recreates the Activity on rotation, a language change or dark mode toggle, and may kill the whole process in the background. A counter that resets when you rotate the phone is the Compose beginner\'s rite of passage.</p>${MOBILE_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>State</b>: <code>var quantity by remember { mutableIntStateOf(1) }</code>. Reading it inside a composable subscribes that composable; writing it schedules a <b>recomposition</b> of the readers.</li><li><b>remember</b> keeps a value across recompositions but <b>not</b> across Activity recreation; <b>rememberSaveable</b> also saves it into the saved instance state Bundle, so it survives rotation and process death.</li><li><b>State hoisting</b>: make components stateless by passing the value down and an event up: <code>QuantityStepper(quantity = q, onQuantityChange = { q = it })</code>. The caller owns the state (like SwiftUI\'s <code>@Binding</code>, but explicit).</li><li><b>ViewModel</b>: screen-level state and logic live in a <code>ViewModel</code> that survives configuration changes. Expose a <code>StateFlow&lt;UiState&gt;</code>; the screen calls <code>viewModel.uiState.collectAsStateWithLifecycle()</code>. Use <code>SavedStateHandle</code> for values that must survive process death.</li><li><b>Navigation Compose</b>: a <code>NavHost</code> with routes (type-safe <code>@Serializable</code> objects or data classes in Navigation 2.8+), <code>navController.navigate(ProductRoute(id = 12))</code>, back stack, and deep links. Navigation 3 manages the back stack as a plain list you own.</li><li>Dependency injection (Hilt or Koin) creates ViewModels with their repositories.</li></ul><p>Rotate a phone in the widget, follow a recomposition in the 3D lab, then fix a stepper in the simulated Android Studio.</p>` },
    { heading: 'Under the hood', html: `<p><code>mutableStateOf</code> creates a snapshot state object. When a composable reads it during composition, the runtime records the read; when it changes, the runtime invalidates only the scopes that read it and recomposes them on the next frame. Composables whose inputs are all stable and unchanged are <b>skipped</b>. <code>remember</code> stores its value in the slot table at the call site, which is part of the Activity\'s composition, so recreating the Activity starts a fresh table. A <code>ViewModel</code> is kept in a <code>ViewModelStore</code> owned by the Activity or navigation entry and retained across configuration changes, then cleared when the screen is finished. <code>rememberSaveable</code> and <code>SavedStateHandle</code> write to a Bundle that the system keeps even if the process dies.</p>` },
    { heading: 'Worked example', html: `<pre><code>@HiltViewModel
class ProductViewModel @Inject constructor(
    private val repo: MenuRepository,
    savedState: SavedStateHandle
) : ViewModel() {
    private val productId: Int = savedState.toRoute&lt;ProductRoute&gt;().id
    val quantity = savedState.getStateFlow("qty", 1)
    fun setQuantity(q: Int) { savedState["qty"] = q.coerceIn(1, 12) }
}

@Composable
fun ProductScreen(vm: ProductViewModel = hiltViewModel()) {
    val qty by vm.quantity.collectAsStateWithLifecycle()
    var showAllergens by rememberSaveable { mutableStateOf(false) }   // UI-only
    Column {
        QuantityStepper(quantity = qty, onQuantityChange = vm::setQuantity)
        Button(onClick = { /* add */ }) { Text("Add $qty to basket") }
    }
}

@Composable
fun QuantityStepper(quantity: Int, onQuantityChange: (Int) -&gt; Unit) {   // stateless
    Row(verticalAlignment = Alignment.CenterVertically) {
        IconButton(onClick = { onQuantityChange(quantity - 1) }) { Icon(Icons.Default.Remove, "Less") }
        Text("$quantity")
        IconButton(onClick = { onQuantityChange(quantity + 1) }) { Icon(Icons.Default.Add, "More") }
    }
}

@Serializable data class ProductRoute(val id: Int)
NavHost(navController, startDestination = MenuRoute) {
    composable&lt;MenuRoute&gt; { MenuScreen(onOpen = { navController.navigate(ProductRoute(it)) }) }
    composable&lt;ProductRoute&gt;(deepLinks = listOf(navDeepLink&lt;ProductRoute&gt;("bakery://product"))) { ProductScreen() }
}</code></pre>` },
    { heading: 'In real tools', html: `<ul><li>The Layout Inspector shows recomposition and skip counts per composable.</li><li>Developer options: "Don\'t keep activities" and <code>adb shell am kill</code> to test process death.</li><li>Compose compiler reports explain which parameters are unstable and stop skipping; strong skipping mode (the default in recent Kotlin versions) helps.</li><li>Architecture samples from Google (Now in Android) show ViewModel + StateFlow + Hilt + Navigation together.</li></ul>` },
    { heading: 'Common mistakes', html: `<ul><li><code>var q = 1</code> inside a composable (resets every recomposition) or <code>remember</code> where <code>rememberSaveable</code> was needed (resets on rotation).</li><li>Keeping state inside a reusable component so its parent can\'t read it.</li><li>Passing a ViewModel down into every small composable instead of hoisting values and lambdas.</li><li>Collecting flows with <code>collectAsState()</code> and keeping work running in the background; prefer the lifecycle-aware version.</li><li>Building routes from strings by hand and getting arguments wrong.</li></ul>` },
    { heading: 'Best practices', html: `<ul><li>State down, events up; most composables should be stateless.</li><li>UI element state: <code>rememberSaveable</code>. Screen state and logic: a ViewModel exposing one <code>StateFlow</code> of an immutable UI state.</li><li>Use <code>SavedStateHandle</code> for anything the user would hate to lose.</li><li>Type-safe navigation routes and deep links declared next to the destination.</li><li>Test rotation and process death on every screen with user input.</li></ul>` }
  ],
  recap: [
    'mutableStateOf + remember; rememberSaveable survives rotation and process death.',
    'Hoist state: value down, onChange up.',
    'ViewModel + StateFlow + collectAsStateWithLifecycle; SavedStateHandle.',
    'Navigation Compose with type-safe routes and deep links.'
  ],
  exercises: [
    {
      id: 'vms-survive', title: 'What survives what?',
      instructions: '<p>Model where Compose state lives. <code>createActivity(process)</code> takes a shared <code>process</code> object <code>{ viewModels: {}, bundle: {} }</code> standing for memory that survives rotation and the saved Bundle. It returns <code>{ remember, rememberSaveable, viewModel, rotate, killProcess }</code>:</p><ul><li><code>remember(key, init)</code>: returns the value stored under <code>key</code> in this activity\'s own slots, creating it with <code>init()</code> the first time. Values are objects so callers can change <code>.value</code>.</li><li><code>rememberSaveable(key, init)</code>: like remember, but on first use in a new activity it restores <code>{ value: bundle[key] }</code> if present. The activity remembers every saveable object it handed out.</li><li><code>viewModel(key, init)</code>: one object per key kept in <code>process.viewModels</code>.</li><li><code>rotate()</code>: first copies every saveable object\'s <code>.value</code> into <code>process.bundle</code>, then returns a <b>new</b> activity for the same process (fresh slots).</li><li><code>killProcess()</code>: saves the Bundle the same way, then returns a new activity for a new process <code>{ viewModels: {}, bundle: copy of the old bundle }</code>.</li></ul>',
      starter: `function createActivity(process) {
  const slots = {};
  const self = {
    remember(k, init) { return slots[k] || (slots[k] = init()); },
    rememberSaveable(k, init) { return self.remember(k, init); },
    viewModel(k, init) { return self.remember(k, init); },
    rotate() { return createActivity(process); },
    killProcess() { return createActivity({ viewModels: {}, bundle: {} }); }
  };
  return self;
}`,
      solution: `function createActivity(process) {
  const slots = {}, saveable = {};
  function save() { Object.keys(saveable).forEach(k => { process.bundle[k] = saveable[k].value; }); }
  const self = {
    remember(k, init) { if (!(k in slots)) slots[k] = init(); return slots[k]; },
    rememberSaveable(k, init) {
      if (!(k in slots)) slots[k] = k in process.bundle ? { value: process.bundle[k] } : init();
      saveable[k] = slots[k];
      return slots[k];
    },
    viewModel(k, init) { if (!(k in process.viewModels)) process.viewModels[k] = init(); return process.viewModels[k]; },
    rotate() { save(); return createActivity(process); },
    killProcess() { save(); return createActivity({ viewModels: {}, bundle: { ...process.bundle } }); }
  };
  return self;
}`,
      tests: `
        const P = () => ({ viewModels: {}, bundle: {} });
        test('remember keeps the same object', () => { const a = createActivity(P()); const s = a.remember('q', () => ({ value: 1 })); s.value = 3; assertEqual(a.remember('q', () => ({ value: 1 })).value, 3); });
        test('rotation resets remember', () => { const a = createActivity(P()); a.remember('q', () => ({ value: 1 })).value = 3; const b = a.rotate(); assertEqual(b.remember('q', () => ({ value: 1 })).value, 1); });
        test('rotation keeps saveable and ViewModel', () => { const a = createActivity(P()); a.rememberSaveable('q', () => ({ value: 1 })).value = 3; a.viewModel('vm', () => ({ value: 'basket' })).value = 'basket(2)'; const b = a.rotate(); assertEqual([b.rememberSaveable('q', () => ({ value: 1 })).value, b.viewModel('vm', () => ({ value: 'basket' })).value], [3, 'basket(2)']); });
        test('process death loses the ViewModel but not saveable', () => { const a = createActivity(P()); a.rememberSaveable('q', () => ({ value: 1 })).value = 5; a.viewModel('vm', () => ({ value: 0 })).value = 9; const b = a.killProcess(); assertEqual([b.rememberSaveable('q', () => ({ value: 1 })).value, b.viewModel('vm', () => ({ value: 0 })).value], [5, 0]); });
        test('latest value is saved', () => { const a = createActivity(P()); const s = a.rememberSaveable('q', () => ({ value: 1 })); s.value = 2; s.value = 7; assertEqual(a.rotate().rememberSaveable('q', () => ({ value: 0 })).value, 7); });
      `,
      hint: 'Saveable values are written to the bundle only when the activity goes away; read back only on first use.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'vms-hoist', title: 'The stepper that won\'t talk',
      instructions: '<p>A reusable <code>QuantityStepper()</code> keeps <code>var q by remember { mutableIntStateOf(1) }</code> inside itself. The product screen\'s "Add 1 to basket" button never changes when the user taps +. What is the fix?</p>',
      options: [
        { text: 'Hoist the state: QuantityStepper(quantity, onQuantityChange) and keep the value in the screen or its ViewModel', why: 'The screen owns the value; the stepper only shows it and reports taps.' },
        { text: 'Use rememberSaveable inside the stepper', why: 'Survives rotation, but the parent still can\'t see it.' },
        { text: 'Make q a global variable', why: 'Not observable and shared by every stepper.' },
        { text: 'Call recompose() manually', why: 'There is no such thing; state reads drive recomposition.' }
      ],
      answer: 0,
      hint: 'Who needs to read the value?'
    }
  ],
  quiz: [
    { q: 'What survives rotation but not process death?', options: ['A ViewModel', 'remember', 'rememberSaveable'], answer: 0, explain: 'remember survives neither; rememberSaveable survives both.' },
    { q: 'State hoisting means:', options: ['Pass the value down and an onChange event up', 'Putting state in a global', 'Saving state to disk'], answer: 0, explain: 'Stateless components.' },
    { q: 'How should a composable read a ViewModel\'s StateFlow?', options: ['collectAsStateWithLifecycle()', 'runBlocking { flow.first() }', 'A Thread'], answer: 0, explain: 'Lifecycle-aware.' },
    { q: 'What triggers recomposition?', options: ['A change to state a composable read', 'A timer every frame', 'Calling setContent again'], answer: 0, explain: 'Snapshot state tracking.' },
    { q: 'Type-safe Navigation Compose routes are:', options: ['@Serializable objects and data classes', 'Hand-built strings only', 'XML files'], answer: 0, explain: 'Navigation 2.8+.' }
  ],
  project: {
    id: 'vms-project', title: 'Make the checkout survive Android',
    kind: 'decision',
    instructions: '<p>The checkout screen has a basket, a delivery note field, a chosen time slot and a "gift" switch. Decide where each piece of state lives so nothing is lost on rotation, dark mode changes or process death, and how the screen is reached from a notification.</p>',
    prompts: [{ label: 'State → where it lives.', rows: 5 }, { label: 'Navigation and deep link.', rows: 3 }],
    checklist: ['Basket in a repository backed by Room, exposed as Flow.', 'Note, slot, gift in SavedStateHandle via the ViewModel.', 'UI-only toggles in rememberSaveable.', 'Stateless child components with hoisted state.', 'Type-safe CheckoutRoute with a deep link.'],
    model: '<p>The basket lives in Room behind a repository, observed as a <code>Flow</code>; it survives everything. <code>CheckoutViewModel</code> combines it with the note, slot and gift flag held in <code>SavedStateHandle</code> into one <code>StateFlow&lt;CheckoutUiState&gt;</code>. Expanded/collapsed sections use <code>rememberSaveable</code>. Child composables (<code>SlotPicker</code>, <code>NoteField</code>) are stateless. <code>@Serializable data object CheckoutRoute</code> has <code>navDeepLink("bakery://checkout")</code>, and the notification\'s PendingIntent opens it with the menu underneath on the back stack. Tested with rotation and "Don\'t keep activities".</p>',
    hint: 'For each value ask: what happens if the process dies right now?'
  }
});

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
