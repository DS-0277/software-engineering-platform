window.LESSONS.push({
  id: 'android-compose',
  title: 'Android and Jetpack Compose',
  summary: 'A whole screen, piece by piece: every language feature of this course at its place of work.',
  sections: [
    {
      heading: 'A screen is a function',
      html: `
        <p>Since 2019 Google has developed Android with Kotlin first. The interface is written with <b>Jetpack Compose</b>: a function with <code>@Composable</code> describes what the screen looks like <b>for a given state</b>. If the state changes, Compose calls the function again and updates only what is different.</p>
        <p>You know everything you see here: trailing lambdas, named arguments, default values, a compiler plugin, and a delegated property with <code>by</code>.</p>`,
      examples: [
        { noRun: true, code: kt`
@Composable
fun Counter(modifier: Modifier = Modifier) {
    var count by remember { mutableIntStateOf(0) }

    Column(modifier.padding(16.dp)) {
        Text("You pressed $count times")
        Button(onClick = { count++ }) {
            Text("Press")
        }
    }
}` }
      ]
    },
    {
      heading: 'State goes down, events go up',
      html: `
        <p>A real screen does not hold its state itself. A <code>ViewModel</code> has it in a <code>StateFlow</code>, and it survives when the phone is rotated. The screen gets the state and reports what the user does. So there is one place that decides, and it can be tested without a phone.</p>`,
      examples: [
        { noRun: true, code: kt`
data class TeaState(val teas: List<Tea> = emptyList(), val loading: Boolean = true, val error: String? = null)

class TeaViewModel(private val repo: TeaRepository) : ViewModel() {
    private val _state = MutableStateFlow(TeaState())
    val state = _state.asStateFlow()

    init { load() }

    fun load() = viewModelScope.launch {
        _state.update { it.copy(loading = true, error = null) }
        try {
            val teas = repo.all()                          // a suspend function
            _state.update { it.copy(teas = teas, loading = false) }
        } catch (e: IOException) {
            _state.update { it.copy(loading = false, error = "No connection") }
        }
    }
}` },
        { noRun: true, code: kt`
@Composable
fun TeaScreen(viewModel: TeaViewModel) {
    val state by viewModel.state.collectAsStateWithLifecycle()
    when {
        state.loading -> CircularProgressIndicator()
        state.error != null -> ErrorMessage(state.error!!, onRetry = viewModel::load)
        else -> LazyColumn {
            items(state.teas, key = { it.id }) { tea -> TeaRow(tea) }
        }
    }
}` }
      ]
    },
    {
      heading: 'The idea without Android',
      html: `
        <p>The pattern needs no phone. Here the "screen" is a text, and each new state draws it again:</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

data class UiState(val count: Int = 0, val loading: Boolean = false)

class CounterModel(private val scope: CoroutineScope) {
    private val _state = MutableStateFlow(UiState())
    val state = _state.asStateFlow()

    fun press() = _state.update { it.copy(count = it.count + 1) }
    fun load() = scope.launch {
        _state.update { it.copy(loading = true) }
        delay(500)
        _state.update { UiState(count = 100) }
    }
}

fun draw(state: UiState) = if (state.loading) "[ ... ]" else "[ \${state.count} ]"

fun main(): Unit = runBlocking {
    val model = CounterModel(this)
    val screen = launch { model.state.map(::draw).distinctUntilChanged().collect { println(it) } }
    delay(10); model.press()
    delay(10); model.load()
    delay(1000)
    screen.cancel()
}` }
      ]
    },
    {
      heading: 'What a composable must not do',
      html: `
        <ul>
          <li><b>No work in the body.</b> It can run many times per second. Load data in the ViewModel, or in <code>LaunchedEffect(key) { }</code>.</li>
          <li><b>No own memory in ordinary variables.</b> <code>var x = 0</code> is new with each call. Use <code>remember</code>, or <code>rememberSaveable</code> if it has to survive a rotation.</li>
          <li><b>No mutable lists in the state.</b> Compose compares old and new. If you change the same list, it sees no difference. Use <code>copy</code> and <code>+</code>.</li>
          <li><b>Keys for lists.</b> With <code>key = { it.id }</code> Compose recognises a row again when it moves.</li>
        </ul>`,
      tip: 'To start: install Android Studio, choose <b>New Project, Empty Activity</b>, and press Run. The project it creates contains a composable function that you can change at once.'
    }
  ],
  exercises: [
    {
      id: 'an-reduce',
      title: 'The heart of a ViewModel',
      instructions: `<p>A shopping list app. Write <code>reduce(state, event)</code>, which gives the new state. It changes nothing in the old one.</p>
        <ul>
          <li><code>Typed(text)</code>: the text in the input field</li>
          <li><code>AddPressed</code>: add the trimmed input as an item with a new id and empty the field. If it is blank, set <code>error</code> to <code>"Type something first"</code>.</li>
          <li><code>Toggled(id)</code>: switch <code>done</code></li>
          <li><code>ClearDone</code>: remove all that are done</li>
        </ul>
        <p>Every event apart from a failed <code>AddPressed</code> sets <code>error</code> to <code>null</code>. New ids: the largest so far plus 1, beginning with 1.</p>`,
      starter: kt`
data class Item(val id: Int, val name: String, val done: Boolean = false)
data class ListState(val input: String = "", val items: List<Item> = emptyList(), val error: String? = null)

sealed interface Event
data class Typed(val text: String) : Event
data object AddPressed : Event
data class Toggled(val id: Int) : Event
data object ClearDone : Event

fun reduce(state: ListState, event: Event): ListState = state

fun main() {
    val events = listOf(Typed("tea"), AddPressed, Typed("cake"), AddPressed, Toggled(1), ClearDone)
    println(events.fold(ListState(), ::reduce))
}`,
      hint: 'val clean = state.copy(error = null); return when (event) { is Typed -> clean.copy(input = event.text) ... }',
      solution: kt`
data class Item(val id: Int, val name: String, val done: Boolean = false)
data class ListState(val input: String = "", val items: List<Item> = emptyList(), val error: String? = null)

sealed interface Event
data class Typed(val text: String) : Event
data object AddPressed : Event
data class Toggled(val id: Int) : Event
data object ClearDone : Event

fun reduce(state: ListState, event: Event): ListState {
    val clean = state.copy(error = null)
    return when (event) {
        is Typed -> clean.copy(input = event.text)
        AddPressed -> {
            val name = state.input.trim()
            if (name.isEmpty()) state.copy(error = "Type something first")
            else clean.copy(input = "", items = state.items + Item((state.items.maxOfOrNull { it.id } ?: 0) + 1, name))
        }
        is Toggled -> clean.copy(items = state.items.map { if (it.id == event.id) it.copy(done = !it.done) else it })
        ClearDone -> clean.copy(items = state.items.filterNot { it.done })
    }
}

fun main() {
    val events = listOf(Typed("tea"), AddPressed, Typed("cake"), AddPressed, Toggled(1), ClearDone)
    println(events.fold(ListState(), ::reduce))
}`,
      tests: kt`
fun after(vararg e: Event) = e.fold(ListState(), ::reduce)
test("add") { assertEquals(ListState("", listOf(Item(1, "tea"), Item(2, "cake"))), after(Typed(" tea "), AddPressed, Typed("cake"), AddPressed)) }
test("blank input") { val s = after(Typed("  "), AddPressed); assertEquals("Type something first", s.error); assertTrue(s.items.isEmpty()); assertEquals(null, reduce(s, Typed("t")).error) }
test("toggle and clear") { val s = after(Typed("a"), AddPressed, Typed("b"), AddPressed, Toggled(1)); assertEquals(listOf(true, false), s.items.map { it.done }); assertEquals(listOf(Item(2, "b")), reduce(s, ClearDone).items); assertEquals(false, reduce(s, Toggled(1)).items[0].done) }
test("ids are not used twice at the same time") { assertEquals(listOf(2, 3), after(Typed("a"), AddPressed, Typed("b"), AddPressed, Toggled(1), ClearDone, Typed("c"), AddPressed).items.map { it.id }) }
test("the old state is untouched") { val old = after(Typed("a"), AddPressed); reduce(old, Toggled(1)); assertEquals(false, old.items[0].done) }`
    },
    {
      id: 'an-redraw',
      title: 'What has to be drawn again?',
      instructions: '<p>Write <code>changes(old, new)</code> for two lists of rows. For each row, recognised by its <code>id</code>, return: <code>"add 3"</code>, <code>"remove 1"</code> or <code>"update 2"</code> (its text is different). Rows that are the same do not appear. First all removals in the order of the old list, then the rest in the order of the new one.</p>',
      starter: kt`
data class Line(val id: Int, val text: String)

fun changes(old: List<Line>, new: List<Line>): List<String> = emptyList()

fun main() {
    println(changes(listOf(Line(1, "tea"), Line(2, "cake")), listOf(Line(2, "pie"), Line(3, "milk"))))
}`,
      hint: 'val before = old.associateBy { it.id }. Removed: those whose id is not in the new list. Then for each new one: before[it.id] is null, equal or different.',
      solution: kt`
data class Line(val id: Int, val text: String)

fun changes(old: List<Line>, new: List<Line>): List<String> {
    val before = old.associateBy { it.id }
    val after = new.map { it.id }.toSet()
    val removed = old.filter { it.id !in after }.map { "remove \${it.id}" }
    val rest = new.mapNotNull { line ->
        when (before[line.id]) {
            null -> "add \${line.id}"
            line -> null
            else -> "update \${line.id}"
        }
    }
    return removed + rest
}

fun main() {
    println(changes(listOf(Line(1, "tea"), Line(2, "cake")), listOf(Line(2, "pie"), Line(3, "milk"))))
}`,
      tests: kt`
test("all three kinds") { assertEquals(listOf("remove 1", "update 2", "add 3"), changes(listOf(Line(1, "tea"), Line(2, "cake")), listOf(Line(2, "pie"), Line(3, "milk")))) }
test("nothing to do") { assertEquals(emptyList<String>(), changes(listOf(Line(1, "a"), Line(2, "b")), listOf(Line(2, "b"), Line(1, "a")))) }
test("from empty and to empty") { assertEquals(listOf("add 1"), changes(emptyList(), listOf(Line(1, "a")))); assertEquals(listOf("remove 1", "remove 2"), changes(listOf(Line(1, "a"), Line(2, "b")), emptyList())) }`
    }
  ],
  quiz: [
    { q: 'What does a <code>@Composable</code> function do?', options: ['It returns a picture', 'It describes the interface for the current state', 'It starts a thread', 'It saves data'], answer: 1, explain: 'When the state changes, it is called again.' },
    { q: 'Why does the state live in a <code>ViewModel</code>?', options: ['Compose demands it', 'It survives a rotation, and it can be tested without a screen', 'It is faster', 'To save memory'], answer: 1, explain: 'The screen only shows and reports.' },
    { q: 'You add to a <code>MutableList</code> inside the state, and nothing changes on the screen. Why?', options: ['Compose is slow', 'It is still the same list, so no change is seen', 'Lists are not allowed', 'A key is missing'], answer: 1, explain: 'Give the state a new list: items + item.' },
    { q: 'Where do you load data from the network?', options: ['In the body of the composable', 'In a coroutine of the ViewModel', 'In runBlocking on Main', 'In onClick, blocking'], answer: 1, explain: 'viewModelScope is cancelled when the screen is gone for good.' }
  ]
});
