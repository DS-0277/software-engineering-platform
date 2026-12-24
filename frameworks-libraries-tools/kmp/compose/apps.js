/*
 * apps.js: the real Compose Multiplatform apps of Chapter 27, as code with switches.
 *
 * The page can't compile Compose code (the Kotlin compiler in kotlin/vendor has no Compose plugin inside), so every version is
 * compiled beforehand: tools/build-kmp.js writes each combination of the switches as a small app of its own, compiles all of them
 * with the real compiler for the browser (vendor/), for Android and for the iPhone, and stops at the first error. The code on the
 * page is therefore the code that runs. After a change here: node tools/build-kmp.js (see its header).
 *
 *   KMPAPPS.push({ id, files: [{ name, code }], imports: [...],      {{slot}} in the code is a switch
 *                  slots: { slot: { label, options: ['code', …] } }, an option { code, error } doesn't compile: error is the compiler's own text
 *                  hidden: 'Kotlin that the page adds' })            every app has a @Composable fun App()
 */
(function () {
  'use strict';
  var k = window.fl, A = window.KMPAPPS = [];
  var BASIC = ['androidx.compose.foundation.layout.*', 'androidx.compose.material3.*', 'androidx.compose.runtime.*', 'androidx.compose.ui.Alignment', 'androidx.compose.ui.Modifier', 'androidx.compose.ui.unit.dp'];

  // the colours of the bakery, for the apps that are not about themes
  var COLORS = 'val bakeryColors = lightColorScheme(primary = androidx.compose.ui.graphics.Color(0xFFB5481B), background = androidx.compose.ui.graphics.Color(0xFFF6EDDF), surface = androidx.compose.ui.graphics.Color(0xFFF6EDDF), secondaryContainer = androidx.compose.ui.graphics.Color(0xFFEBD3B0))\n';

  /* ---- 27.15: the first shared screen */
  A.push({ id: 'first', imports: BASIC.concat(['androidx.compose.foundation.lazy.LazyColumn', 'androidx.compose.foundation.lazy.items']),
    files: [{ name: 'commonMain/App.kt', code: k`
@Composable
fun App() {
    MaterialTheme(bakeryColors) {
        MenuScreen()
    }
}` }, { name: 'commonMain/MenuScreen.kt', code: k`
data class Bun(val name: String, val cents: Int)

val menu = listOf(
    Bun("Cinnamon bun", 320),
    Bun("Rye bread", 480),
    Bun("Butter croissant", 290),
    Bun("Plum tart", 410),
)

@Composable
fun MenuScreen() {
    var inBag by remember { mutableIntStateOf(0) }

    Scaffold(
        bottomBar = { Text("In your bag: $inBag", Modifier.padding(20.dp)) }
    ) { edges ->
        LazyColumn(
            contentPadding = edges,
            verticalArrangement = Arrangement.spacedBy({{gap}}),
        ) {
            items(menu) { bun ->
                {{box}}(
                    Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                ) {
                    Text(bun.name{{grow}})
                    {{button}}(onClick = { {{tap}} }) { Text("Add") }
                }
            }
        }
    }
}` }],
    hidden: COLORS,
    slots: {
      gap: { label: 'space between the rows', options: ['4.dp', '28.dp'] },
      box: { label: 'how one bun is laid out', options: ['Row', 'Column'], also: { grow: [', Modifier.weight(1f)', ''] } },
      button: { label: 'which button', options: ['Button', 'OutlinedButton'] },
      tap: { label: 'what a tap does', options: ['inBag++', { code: 'Toast.makeText(context, "Added", Toast.LENGTH_SHORT).show()', error: "Unresolved reference 'Toast'." }] }
    } });

  /* ---- 27.16: pictures, texts, themes */
  A.push({ id: 'look', imports: BASIC.concat(['androidx.compose.foundation.Image', 'androidx.compose.foundation.background', 'androidx.compose.foundation.isSystemInDarkTheme', 'androidx.compose.foundation.rememberScrollState', 'androidx.compose.foundation.verticalScroll', 'androidx.compose.foundation.shape.RoundedCornerShape', 'androidx.compose.ui.graphics.Color', 'bakery.shared.generated.resources.*', 'org.jetbrains.compose.resources.painterResource', 'org.jetbrains.compose.resources.stringResource', 'org.jetbrains.compose.resources.DrawableResource', 'org.jetbrains.compose.resources.StringResource']),
    files: [{ name: 'commonMain/BakeryTheme.kt', code: k`
private val Day = lightColorScheme(
    primary = {{primary}},
    background = Color(0xFFF6EDDF),
    surface = Color(0xFFFBF4E8),
    surfaceContainerHighest = Color(0xFFFBF4E8), // cards
)
private val Night = darkColorScheme(
    primary = Color(0xFFF2B58A),
    background = Color(0xFF231B15),
    surface = Color(0xFF33281F),
    surfaceContainerHighest = Color(0xFF33281F),
)

@Composable
fun BakeryTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = {{scheme}},
        shapes = Shapes(medium = RoundedCornerShape({{corner}})),
        content = content,
    )
}` }, { name: 'commonMain/MenuCard.kt', code: k`
@Composable
fun MenuCard(picture: DrawableResource, name: StringResource, price: String) {
    Card(Modifier.fillMaxWidth()) {
        Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
            Image(
                painterResource(picture),
                contentDescription = null, // the name is right next to it
                modifier = Modifier.size(64.dp),
            )
            Column(Modifier.padding(start = 16.dp).weight(1f)) {
                Text(stringResource(name), style = MaterialTheme.typography.titleMedium)
                Text(price, color = MaterialTheme.colorScheme.primary)
            }
        }
    }
}` }, { name: 'commonMain/App.kt', code: k`
@Composable
fun App() {
    BakeryTheme {
        Column(
            Modifier.fillMaxSize()
                .background(MaterialTheme.colorScheme.background)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                {{title}},
                color = MaterialTheme.colorScheme.onBackground,
                style = MaterialTheme.typography.headlineMedium,
            )
            MenuCard(Res.drawable.cinnamon_bun, Res.string.cinnamon_bun, "€3.20")
            MenuCard(Res.drawable.rye_bread, Res.string.rye_bread, "€4.80")
            MenuCard(Res.drawable.plum_tart, Res.string.plum_tart, "€4.10")
            Button(onClick = { }) { Text(stringResource(Res.string.order)) }
        }
    }
}` }],
    slots: {
      primary: { label: 'the main colour', options: ['Color(0xFFB5481B)', 'Color(0xFF17807A)', 'Color(0xFF7A4A6B)'] },
      scheme: { label: 'dark mode', options: ['if (isSystemInDarkTheme()) Night else Day', 'Day'] },
      corner: { label: 'round corners', options: ['4.dp', '28.dp'] },
      title: { label: 'the title', options: ['stringResource(Res.string.menu_title)', { code: '"Today\'s menu"' }] }
    } });

  /* ---- 27.17: Navigation 3 */
  A.push({ id: 'nav', imports: BASIC.concat(['androidx.compose.foundation.background', 'androidx.compose.ui.graphics.Color', 'androidx.navigation3.runtime.NavKey', 'androidx.navigation3.runtime.entryProvider', 'androidx.navigation3.runtime.rememberNavBackStack', 'androidx.navigation3.ui.NavDisplay', 'androidx.savedstate.serialization.SavedStateConfiguration', 'kotlinx.serialization.Serializable', 'kotlinx.serialization.modules.SerializersModule', 'kotlinx.serialization.modules.polymorphic', 'kotlinx.serialization.modules.subclassesOfSealed']),
    files: [{ name: 'commonMain/Routes.kt', code: k`
@Serializable
sealed interface Route : NavKey

@Serializable data object Menu : Route
@Serializable data class Detail(val bun: String) : Route
@Serializable data object Bag : Route

// Android finds these by itself. The iPhone, desktop and web need the list.
val routes = SavedStateConfiguration {
    serializersModule = SerializersModule {
        polymorphic(NavKey::class) { subclassesOfSealed<Route>() }
    }
}` }, { name: 'commonMain/App.kt', code: k`
@Composable
fun App() {
    val backStack = rememberNavBackStack(routes, {{start}})

    MaterialTheme(bakeryColors) {
        Column(Modifier.fillMaxSize().background(Color(0xFFF6EDDF))) {
            Pile(backStack)
            NavDisplay(
                backStack = backStack,
                onBack = { backStack.removeLastOrNull() },
                entryProvider = entryProvider {
                    entry<Menu> {
                        Screen("Menu") {
                            Choice("Rye bread") { backStack.add(Detail("Rye bread")) }
                            Choice("Plum tart") { backStack.add(Detail("Plum tart")) }
                        }
                    }
                    entry<Detail> { route ->
                        Screen(route.bun) {
                            Choice("Put it in the bag") { backStack.add(Bag) }
                        }
                    }
                    entry<Bag> {
                        Screen("Your bag") {
                            Choice("Order") {
                                {{done}}
                            }
                        }
                    }
                },
            )
        }
    }
}` }, { name: 'commonMain/Pieces.kt', code: k`
@Composable
fun Screen(title: String, content: @Composable ColumnScope.() -> Unit) {
    Column(
        Modifier.fillMaxSize().background(Color(0xFFFBF4E8)).padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(title, style = MaterialTheme.typography.headlineMedium)
        content()
    }
}

@Composable
fun Choice(text: String, onTap: () -> Unit) {
    Button(onTap) { Text(text) }
}

// Shows the list of screens, so that you can watch it change.
@Composable
fun Pile(backStack: List<NavKey>) {
    Text(
        "Back stack: " + backStack.joinToString(", "),
        Modifier.fillMaxWidth().background(Color(0xFFDDC9AB)).padding(12.dp),
        style = MaterialTheme.typography.bodySmall,
    )
}` }],
    hidden: COLORS,
    slots: {
      start: { label: 'the first screens', options: ['Menu', 'Menu, Detail("Rye bread")', 'Detail("Rye bread")'] },
      done: { label: 'after the order', options: ['backStack.add(Menu)', 'backStack.clear(); backStack.add(Menu)'] }
    } });

  /* ---- 27.19: at home on each phone */
  A.push({ id: 'home', imports: BASIC.concat(['androidx.compose.foundation.background', 'androidx.compose.foundation.clickable', 'androidx.compose.foundation.lazy.LazyColumn', 'androidx.compose.foundation.shape.RoundedCornerShape', 'androidx.compose.ui.draw.clip', 'androidx.compose.ui.graphics.Color', 'androidx.compose.ui.text.font.FontWeight', 'androidx.compose.ui.text.style.TextAlign', 'androidx.compose.ui.window.Dialog', 'androidx.compose.ui.window.DialogProperties']),
    files: [{ name: 'commonMain/OrdersScreen.kt', code: k`
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun OrdersScreen() {
    var asking by remember { mutableStateOf(false) }
    var ready by remember { mutableStateOf(true) }

    Scaffold(
        topBar = { {{bar}}(title = { Text("Order 1042") }) }
    ) { edges ->
        LazyColumn(contentPadding = edges) {
            item {
                Row(Modifier.padding(16.dp)) {
                    Text("Tell me when it is ready", Modifier.weight(1f))
                    {{switch}}(ready, { ready = it })
                }
            }
            item {
                TextButton({ asking = true }) { Text("Cancel the order") }
            }
            items(30) { Text("Step \${it + 1}", Modifier.padding(16.dp)) }
        }
    }
    if (asking) {
        {{dialog}}(
            title = "Cancel the order?",
            yes = "Cancel it",
            no = "Keep it",
            onClose = { asking = false },
        )
    }
}

@Composable
fun App() = BakeryLook { OrdersScreen() }` }, { name: 'commonMain/Home.kt', code: k`
// One name for the screen to use. Each phone brings its own look.
@Composable expect fun HomeBar(title: @Composable () -> Unit)
@Composable expect fun HomeSwitch(on: Boolean, onChange: (Boolean) -> Unit)
@Composable expect fun HomeDialog(title: String, yes: String, no: String, onClose: () -> Unit)` }, { name: 'androidMain/Home.android.kt', code: k`
@OptIn(ExperimentalMaterial3Api::class)
@Composable
actual fun HomeBar(title: @Composable () -> Unit) = TopAppBar(title = title)

@Composable
actual fun HomeSwitch(on: Boolean, onChange: (Boolean) -> Unit) {
    Switch(on, onChange)
}

@Composable
actual fun HomeDialog(title: String, yes: String, no: String, onClose: () -> Unit) =
    MaterialQuestion(title, yes, no, onClose)` }, { name: 'iosMain/Home.ios.kt', code: k`
@OptIn(ExperimentalMaterial3Api::class)
@Composable
actual fun HomeBar(title: @Composable () -> Unit) = CenterAlignedTopAppBar(
    title = { ProvideTextStyle(MaterialTheme.typography.titleMedium, title) }
)

@Composable
actual fun HomeSwitch(on: Boolean, onChange: (Boolean) -> Unit) {
    val side = if (on) Alignment.CenterEnd else Alignment.CenterStart
    Box(
        Modifier.size(51.dp, 31.dp).clip(RoundedCornerShape(50))
            .background(if (on) Color(0xFF34C759) else Color(0xFFD5CBBD))
            .clickable { onChange(!on) }.padding(2.dp),
        contentAlignment = side,
    ) { Box(Modifier.size(27.dp).clip(RoundedCornerShape(50)).background(Color(0xFFFFFBF4))) }
}

@Composable
actual fun HomeDialog(title: String, yes: String, no: String, onClose: () -> Unit) {
    Dialog(onDismissRequest = onClose, properties = DialogProperties()) {
        Column(
            Modifier.width(270.dp).clip(RoundedCornerShape(26.dp)).background(Color(0xFFF7EFE2)).padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(title, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center)
            Row(Modifier.padding(top = 18.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(no to Color(0xFF0A6CDB), yes to Color(0xFFC6281C)).forEach { (word, color) ->
                    Text(
                        word, color = color, textAlign = TextAlign.Center,
                        modifier = Modifier.weight(1f).clip(RoundedCornerShape(50))
                            .background(Color(0xFFE7DAC6)).clickable { onClose() }.padding(12.dp),
                    )
                }
            }
        }
    }
}` }],
    pair: true, // expect and actual: the build turns Home.kt into a choice between the two platform files
    hidden: k`
@Composable
fun BakeryLook(content: @Composable () -> Unit) = MaterialTheme(lightColorScheme(primary = Color(0xFFB5481B), background = Color(0xFFF6EDDF), surface = Color(0xFFF6EDDF)), content = content)
@Composable
fun MaterialQuestion(title: String, yes: String, no: String, onClose: () -> Unit) =
    AlertDialog(onClose, title = { Text(title) }, confirmButton = { TextButton(onClose) { Text(yes) } }, dismissButton = { TextButton(onClose) { Text(no) } })`,
    slots: {
      bar: { label: 'the title bar', options: ['TopAppBar', 'HomeBar'] },
      switch: { label: 'the switch', options: ['Switch', 'HomeSwitch'] },
      dialog: { label: 'the question', options: ['MaterialQuestion', 'HomeDialog'] }
    } });

  /* ---- 27.21: from phone to desktop */
  A.push({ id: 'wide', imports: BASIC.concat(['androidx.compose.foundation.background', 'androidx.compose.foundation.clickable', 'androidx.compose.foundation.focusable', 'androidx.compose.foundation.hoverable', 'androidx.compose.foundation.interaction.MutableInteractionSource', 'androidx.compose.foundation.interaction.collectIsHoveredAsState', 'androidx.compose.foundation.lazy.LazyColumn', 'androidx.compose.foundation.lazy.itemsIndexed', 'androidx.compose.ui.focus.FocusRequester', 'androidx.compose.ui.focus.focusRequester', 'androidx.compose.ui.graphics.Color', 'androidx.compose.ui.input.key.*']),
    files: [{ name: 'commonMain/App.kt', code: k`
val menu = listOf(
    "Cinnamon bun", "Rye bread", "Butter croissant", "Plum tart", "Seed roll",
)

@Composable
fun App() {
    var chosen by remember { mutableIntStateOf(0) }
    var open by remember { mutableStateOf(false) }
    val keys = remember { FocusRequester() }
    LaunchedEffect(Unit) { keys.requestFocus() }

    MaterialTheme(bakeryColors) {
        BoxWithConstraints(
            Modifier.fillMaxSize().background(Color(0xFFF6EDDF))
                .focusRequester(keys)
                .onKeyEvent { event ->
                    val step = when (event.key) {
                        Key.DirectionDown -> 1
                        Key.DirectionUp -> -1
                        else -> 0
                    }
                    if (step == 0 || event.type != KeyEventType.KeyDown) false
                    else {
                        chosen = (chosen + step).coerceIn(menu.indices)
                        true
                    }
                }.focusable(),
        ) {
            if (maxWidth >= {{limit}}) {
                Row {
                    MenuList(chosen, { chosen = it }, Modifier.width(260.dp))
                    Detail(menu[chosen], Modifier.weight(1f))
                }
            } else if (open) {
                Column {
                    TextButton({ open = false }) { Text("Back to the menu") }
                    Detail(menu[chosen])
                }
            } else {
                MenuList(chosen, { chosen = it; open = true })
            }
        }
    }
}` }, { name: 'commonMain/MenuList.kt', code: k`
@Composable
fun MenuList(chosen: Int, onChoose: (Int) -> Unit, modifier: Modifier = Modifier) {
    LazyColumn(modifier.fillMaxHeight().background(Color(0xFFEBDCC4))) {
        itemsIndexed(menu) { i, name ->
            val mouse = remember { MutableInteractionSource() }
            val over by mouse.collectIsHoveredAsState()
            val color = when {
                i == chosen -> Color(0xFFD9A441)
                over -> {{hover}}
                else -> Color.Transparent
            }
            Text(
                name,
                Modifier.fillMaxWidth().background(color).hoverable(mouse)
                    .clickable { onChoose(i) }.padding(16.dp),
            )
        }
    }
}

@Composable
fun Detail(name: String, modifier: Modifier = Modifier) {
    Column(modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(name, style = MaterialTheme.typography.headlineMedium)
        Text("Baked this morning. Ready in ten minutes.")
        Button({ }) { Text("Add to the bag") }
    }
}` }],
    hidden: COLORS,
    slots: {
      limit: { label: 'two panes from this width on', options: ['600.dp', '840.dp', '9999.dp'] },
      hover: { label: 'under the mouse', options: ['Color(0xFFF4E6CF)', 'Color.Transparent'] }
    } });

  /* ---- 27.23: how often is a row drawn? */
  A.push({ id: 'speed', imports: BASIC.concat(['androidx.compose.foundation.background', 'androidx.compose.foundation.lazy.LazyColumn', 'androidx.compose.foundation.lazy.LazyListState', 'androidx.compose.foundation.lazy.items', 'androidx.compose.foundation.lazy.rememberLazyListState', 'androidx.compose.ui.graphics.Color']),
    files: [{ name: 'commonMain/App.kt', code: k`
data class Order(val number: Int, val text: String)

fun newOrder(n: Int) = Order(n, "Order \${1000 + n}")

@Composable
fun App() {
    var orders by remember { mutableStateOf(List(40) { newOrder(it) }) }
    val list = rememberLazyListState()

    MaterialTheme(bakeryColors) {
        Column(Modifier.fillMaxSize().background(Color(0xFFF6EDDF))) {
            Header(list)
            Button(
                { orders = listOf(newOrder(orders.size)) + orders },
                Modifier.padding(horizontal = 16.dp),
            ) { Text("New order at the top") }

            LazyColumn(state = list) {
                items(orders{{key}}) { order -> OrderRow(order) }
            }
        }
    }
}

@Composable
fun Header(list: LazyListState) {
    {{read}}
    Counted("title") {
        Text(
            if (scrolled) "Orders (scrolled)" else "Orders",
            Modifier.padding(16.dp),
            style = MaterialTheme.typography.titleLarge,
        )
    }
}

@Composable
fun OrderRow(order: Order) {
    Counted("rows") {
        Text(order.text, Modifier.padding(16.dp))
    }
}` }],
    hidden: COLORS + k`
// counts how often the parts of the screen run, and tells the page
@Composable
fun Counted(name: String, content: @Composable () -> Unit) {
    SideEffect { host.count(name) }
    content()
}`,
    slots: {
      key: { label: 'who is who', options: ['', ', key = { it.number }'] },
      read: { label: 'reading the scroll position', options: ['val scrolled = list.firstVisibleItemIndex > 0 || list.firstVisibleItemScrollOffset > 0', 'val scrolled by remember {\n        derivedStateOf { list.firstVisibleItemIndex > 0 || list.firstVisibleItemScrollOffset > 0 }\n    }'] }
    } });

  /* ---- 27.25: the whole bakery */
  A.push({ id: 'bakery', imports: BASIC.concat(['androidx.compose.animation.AnimatedContent', 'androidx.compose.foundation.Image', 'androidx.compose.foundation.background', 'androidx.compose.foundation.isSystemInDarkTheme', 'androidx.compose.foundation.lazy.LazyColumn', 'androidx.compose.foundation.lazy.items', 'androidx.compose.ui.graphics.Color', 'androidx.lifecycle.ViewModel', 'androidx.lifecycle.viewModelScope', 'androidx.lifecycle.compose.collectAsStateWithLifecycle', 'androidx.lifecycle.viewmodel.compose.viewModel', 'androidx.navigation3.runtime.NavKey', 'androidx.navigation3.runtime.entryProvider', 'androidx.navigation3.runtime.rememberNavBackStack', 'androidx.navigation3.ui.NavDisplay', 'androidx.savedstate.serialization.SavedStateConfiguration', 'bakery.shared.generated.resources.*', 'kotlinx.coroutines.delay', 'kotlinx.coroutines.flow.*', 'kotlinx.coroutines.launch', 'kotlinx.serialization.Serializable', 'kotlinx.serialization.modules.SerializersModule', 'kotlinx.serialization.modules.polymorphic', 'kotlinx.serialization.modules.subclassesOfSealed', 'org.jetbrains.compose.resources.DrawableResource', 'org.jetbrains.compose.resources.StringResource', 'org.jetbrains.compose.resources.painterResource', 'org.jetbrains.compose.resources.stringResource']),
    files: [{ name: 'commonMain/domain/Bag.kt', code: k`
data class Bun(val id: String, val name: StringResource, val picture: DrawableResource, val cents: Int)

data class Bag(val lines: Map<Bun, Int> = emptyMap()) {
    val count get() = lines.values.sum()
    val full get() = lines.entries.sumOf { (bun, n) -> bun.cents * n }
    val total get() = {{rule}}

    fun add(bun: Bun) = copy(lines = lines + (bun to (lines[bun] ?: 0) + 1))
    fun remove(bun: Bun): Bag {
        val left = (lines[bun] ?: 0) - 1
        return copy(lines = if (left > 0) lines + (bun to left) else lines - bun)
    }
}

fun euros(cents: Int) = "€\${cents / 100}." + (cents % 100).toString().padStart(2, '0')` }, { name: 'commonMain/data/MenuRepository.kt', code: k`
class MenuRepository {
    // Stands in for the server of lesson 27.7: it waits, and it can be out of reach.
    suspend fun menu(): List<Bun> {
        delay(900)
        if (offline()) error("No connection")
        return listOf(
            Bun("bun", Res.string.cinnamon_bun, Res.drawable.cinnamon_bun, 320),
            Bun("rye", Res.string.rye_bread, Res.drawable.rye_bread, 480),
            Bun("tart", Res.string.plum_tart, Res.drawable.plum_tart, 410),
            Bun("croissant", Res.string.croissant, Res.drawable.croissant, 290),
        )
    }
}` }, { name: 'commonMain/ui/BakeryViewModel.kt', code: k`
sealed interface MenuState {
    data object Loading : MenuState
    data class Ready(val buns: List<Bun>) : MenuState
    data object Failed : MenuState
}

class BakeryViewModel(private val repository: MenuRepository) : ViewModel() {
    private val _menu = MutableStateFlow<MenuState>(MenuState.Loading)
    val menu = _menu.asStateFlow()

    private val _bag = MutableStateFlow(Bag())
    val bag = _bag.asStateFlow()

    init { load() }

    fun load() {
        _menu.value = MenuState.Loading
        viewModelScope.launch {
            _menu.value = try {
                MenuState.Ready(repository.menu())
            } catch (e: IllegalStateException) {
                MenuState.Failed
            }
        }
    }
    fun add(bun: Bun) = _bag.update { it.add(bun) }
    fun remove(bun: Bun) = _bag.update { it.remove(bun) }
    fun order() { _bag.value = Bag() }
}` }, { name: 'commonMain/ui/App.kt', code: k`
@Serializable sealed interface Route : NavKey
@Serializable data object MenuRoute : Route
@Serializable data object BagRoute : Route
@Serializable data object ThanksRoute : Route

private val routes = SavedStateConfiguration {
    serializersModule = SerializersModule { polymorphic(NavKey::class) { subclassesOfSealed<Route>() } }
}

@Composable
fun App() {
    val vm = viewModel { BakeryViewModel(MenuRepository()) }
    val menu by vm.menu.collectAsStateWithLifecycle()
    val bag by vm.bag.collectAsStateWithLifecycle()
    val backStack = rememberNavBackStack(routes, MenuRoute)

    BakeryTheme {
        NavDisplay(
            backStack = backStack,
            onBack = { backStack.removeLastOrNull() },
            entryProvider = entryProvider {
                entry<MenuRoute> {
                    MenuScreen(menu, bag, vm::add, vm::load, onBag = { backStack.add(BagRoute) })
                }
                entry<BagRoute> {
                    BagScreen(
                        bag, vm::add, vm::remove,
                        onBack = { backStack.removeLastOrNull() },
                        onOrder = {
                            vm.order()
                            backStack.clear()
                            backStack.add(ThanksRoute)
                        },
                    )
                }
                entry<ThanksRoute> {
                    ThanksScreen { backStack.clear(); backStack.add(MenuRoute) }
                }
            },
        )
    }
}` }, { name: 'commonMain/ui/MenuScreen.kt', code: k`
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MenuScreen(state: MenuState, bag: Bag, onAdd: (Bun) -> Unit, onRetry: () -> Unit, onBag: () -> Unit) {
    Scaffold(
        topBar = { TopAppBar(title = { Text(stringResource(Res.string.menu_title)) }) },
        bottomBar = {
            Button(onBag, Modifier.fillMaxWidth().padding(16.dp), enabled = bag.count > 0) {
                Text(stringResource(Res.string.bag) + " (\${bag.count}), " + euros(bag.total))
            }
        },
    ) { edges ->
        Box(Modifier.fillMaxSize().padding(edges)) {
            when (state) {
                MenuState.Loading -> CircularProgressIndicator(Modifier.align(Alignment.Center))
                MenuState.Failed -> Column(Modifier.align(Alignment.Center), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(stringResource(Res.string.offline))
                    TextButton(onRetry) { Text(stringResource(Res.string.retry)) }
                }
                is MenuState.Ready -> LazyColumn(
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    items(state.buns, key = { it.id }) { bun -> BunCard(bun) { onAdd(bun) } }
                }
            }
        }
    }
}

@Composable
fun BunCard(bun: Bun, onAdd: () -> Unit) {
    Card(Modifier.fillMaxWidth()) {
        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Image(painterResource(bun.picture), contentDescription = null, Modifier.size(64.dp))
            Column(Modifier.weight(1f).padding(horizontal = 12.dp)) {
                Text(stringResource(bun.name), style = MaterialTheme.typography.titleMedium)
                Text(euros(bun.cents), color = MaterialTheme.colorScheme.primary)
            }
            FilledTonalButton(onAdd) { Text(stringResource(Res.string.add)) }
        }
    }
}` }, { name: 'commonMain/ui/BagScreen.kt', code: k`
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BagScreen(bag: Bag, onAdd: (Bun) -> Unit, onRemove: (Bun) -> Unit, onBack: () -> Unit, onOrder: () -> Unit) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(stringResource(Res.string.bag)) },
                navigationIcon = { TextButton(onBack) { Text(stringResource(Res.string.back)) } },
            )
        },
    ) { edges ->
        Column(Modifier.padding(edges).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            bag.lines.forEach { (bun, n) ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(stringResource(bun.name), Modifier.weight(1f))
                    TextButton({ onRemove(bun) }) { Text("−") }
                    Text("$n")
                    TextButton({ onAdd(bun) }) { Text("+") }
                }
            }
            if (bag.total < bag.full) Text(stringResource(Res.string.saved) + " " + euros(bag.full - bag.total))
            Button(onOrder, Modifier.fillMaxWidth(), enabled = bag.count > 0) {
                Text(stringResource(Res.string.order) + ", " + euros(bag.total))
            }
        }
    }
}

@Composable
fun ThanksScreen(onAgain: () -> Unit) {
    Column(
        Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background).padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Image(painterResource(Res.drawable.cinnamon_bun), contentDescription = null, Modifier.size(140.dp))
        Text(stringResource(Res.string.thanks), color = MaterialTheme.colorScheme.onBackground, style = MaterialTheme.typography.headlineSmall)
        TextButton(onAgain) { Text(stringResource(Res.string.again)) }
    }
}` }, { name: 'commonMain/ui/BakeryTheme.kt', code: k`
@Composable
fun BakeryTheme(content: @Composable () -> Unit) {
    val day = lightColorScheme(
        primary = {{color}}, background = Color(0xFFF6EDDF), surface = Color(0xFFF6EDDF),
        secondaryContainer = Color(0xFFEBD3B0), onSecondaryContainer = Color(0xFF3B2A1A),
        surfaceContainerHighest = Color(0xFFFBF4E8),
    )
    val night = darkColorScheme(
        primary = Color(0xFFF2B58A), background = Color(0xFF231B15), surface = Color(0xFF231B15),
        surfaceContainerHighest = Color(0xFF33281F),
    )
    MaterialTheme(if (isSystemInDarkTheme()) night else day, content = content)
}` }],
    hidden: 'fun offline(): Boolean = host.offline',
    slots: {
      rule: { label: 'the price rule', options: ['if (count >= 6) full * 90 / 100 else full', 'if (full >= 1500) full - 200 else full'] },
      color: { label: 'the main colour', options: ['Color(0xFFB5481B)', 'Color(0xFF17807A)'] }
    } });

  /* a version: one number for each switch, in the order of `slots` */
  window.KMPAPP = {
    find: function (id) { return A.filter(function (a) { return a.id === id; })[0]; },
    option: function (app, slot, n) { var o = app.slots[slot].options[n]; return typeof o === 'string' ? { code: o } : o; },
    fill: function (app, code, picks) {
      return code.replace(/\{\{(\w+)\}\}/g, function (m, s) {
        if (app.slots[s]) return window.KMPAPP.option(app, s, picks[s]).code;
        var from = Object.keys(app.slots).filter(function (n) { return app.slots[n].also && app.slots[n].also[s]; })[0];
        return app.slots[from].also[s][picks[from]];
      });
    },
    stamp: function () { // changes when the code of an app changes
      var t = JSON.stringify(A), h = 5381; for (var i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) % 4294967296; return h.toString(36);
    },
    key: function (app, picks) { return app.id + '_' + Object.keys(app.slots).map(function (s) { return picks[s]; }).join(''); },
    versions: function (app) { // every combination that compiles
      return Object.keys(app.slots).reduce(function (list, s) {
        var out = [];
        list.forEach(function (p) { app.slots[s].options.forEach(function (o, i) { if (o.error) return; var q = Object.assign({}, p); q[s] = i; out.push(q); }); });
        return out;
      }, [{}]);
    }
  };
})();
