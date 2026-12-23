window.LESSONS.push({
  id: 'cap-dashboard',
  title: 'Live Dashboard',
  summary: 'Sensors that never stop, a state for the screen, warnings that do not get lost: everything about Flow in one program.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>A greenhouse has sensors for temperature and humidity. Their values keep coming, sometimes twice a second, and sometimes a sensor fails for a while. The dashboard shows for each sensor the newest value, a small history and whether it is reachable, and it reports a warning when a value stays too high.</p>`
    },
    {
      heading: 'From many flows to one state',
      html: `
        <p>Each sensor is a <b>cold</b> flow. The screen wants one <code>StateFlow&lt;Dashboard&gt;</code>. The way there: <code>merge</code> the flows into one stream of events, and <code>scan</code> this stream into a state. You know the pattern from the todo list: old state and event give a new state.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

data class Reading(val sensor: String, val value: Int)

fun sensor(name: String, every: Long, vararg values: Int) = flow {
    for (v in values) { delay(every); emit(Reading(name, v)) }
}

fun main(): Unit = runBlocking {
    merge(sensor("temp", 100, 20, 21, 22), sensor("air", 150, 60, 62))
        .scan(emptyMap<String, Int>()) { state, r -> state + (r.sensor to r.value) }
        .collect { println(it) }
}` }
      ]
    },
    {
      heading: 'A sensor may fail',
      html: `
        <p>If one of the merged flows throws, all of them end. So every sensor gets its own net <b>before</b> the merge: <code>retryWhen</code> starts it again after a pause and first emits an event "offline". The others notice nothing.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun main(): Unit = runBlocking {
    var start = 0
    val shaky = flow { start++; emit("value $start"); delay(100); if (start < 3) error("cable") }
    shaky
        .retryWhen { _, _ -> emit("offline"); delay(1000); true }
        .collect { println(it) }
}` }
      ]
    },
    {
      heading: 'State or event?',
      html: `
        <p>The values are a <b>state</b>: only the newest counts, and who looks later must see it. A warning is an <b>event</b>: it should be reported once. So the dashboard has two outputs, a <code>StateFlow</code> and a <code>SharedFlow</code>.</p>
        <p>The scope comes from outside, as always. On Android it would be <code>viewModelScope</code>, in the tests it is <code>backgroundScope</code>.</p>`,
      tip: 'Write the reducer (old state + event = new state) as an ordinary function without a flow. Then most tests need neither coroutines nor a clock.'
    }
  ],
  exercises: [
    {
      id: 'db-reduce',
      title: 'Milestone 1: the reducer',
      instructions: `<p>Write <code>reduce(state, event)</code>. The state is a map from the name of a sensor to its <code>Panel</code>.</p>
        <ul>
          <li><code>Value(sensor, value)</code>: the sensor is online, and the value goes to the end of its history, of which the last 5 stay.</li>
          <li><code>Offline(sensor)</code>: the history stays, <code>online</code> becomes <code>false</code>. If the sensor was not known, it gets an empty history.</li>
          <li><code>Panel.latest</code> is the last value or <code>null</code>. <code>Panel.average</code> is the average of the history or <code>null</code>.</li>
        </ul>`,
      starter: kt`
data class Panel(val history: List<Int> = emptyList(), val online: Boolean = true) {
    val latest: Int? get() = null
    val average: Double? get() = null
}

sealed interface Event { val sensor: String }
data class Value(override val sensor: String, val value: Int) : Event
data class Offline(override val sensor: String) : Event

fun reduce(state: Map<String, Panel>, event: Event): Map<String, Panel> = state

fun main() {
    val events = listOf(Value("temp", 20), Value("temp", 22), Offline("temp"))
    println(events.fold(emptyMap(), ::reduce))
}`,
      hint: 'val old = state[event.sensor] ?: Panel(). Then state + (event.sensor to when (event) { is Value -> Panel((old.history + event.value).takeLast(5)); is Offline -> old.copy(online = false) }).',
      solution: kt`
data class Panel(val history: List<Int> = emptyList(), val online: Boolean = true) {
    val latest: Int? get() = history.lastOrNull()
    val average: Double? get() = if (history.isEmpty()) null else history.average()
}

sealed interface Event { val sensor: String }
data class Value(override val sensor: String, val value: Int) : Event
data class Offline(override val sensor: String) : Event

fun reduce(state: Map<String, Panel>, event: Event): Map<String, Panel> {
    val old = state[event.sensor] ?: Panel()
    val new = when (event) {
        is Value -> Panel((old.history + event.value).takeLast(5), online = true)
        is Offline -> old.copy(online = false)
    }
    return state + (event.sensor to new)
}

fun main() {
    val events = listOf(Value("temp", 20), Value("temp", 22), Offline("temp"))
    println(events.fold(emptyMap(), ::reduce))
}`,
      tests: kt`
fun after(vararg e: Event) = e.fold(emptyMap(), ::reduce)
test("values") { val p = after(Value("t", 1), Value("a", 9), Value("t", 2)).getValue("t"); assertEquals(Panel(listOf(1, 2)), p); assertEquals(2, p.latest); assertEquals(1.5, p.average) }
test("only the last five") { assertEquals(listOf(2, 3, 4, 5, 6), after(*Array(6) { Value("t", it + 1) }).getValue("t").history) }
test("offline and back") { assertEquals(Panel(listOf(1), false), after(Value("t", 1), Offline("t"))["t"]); assertEquals(Panel(listOf(1, 2), true), after(Value("t", 1), Offline("t"), Value("t", 2))["t"]); assertEquals(Panel(emptyList(), false), after(Offline("x"))["x"]) }
test("nothing there") { assertEquals(null, Panel().latest); assertEquals(null, Panel().average) }`
    },
    {
      id: 'db-alarm',
      title: 'Milestone 2: too high for too long',
      instructions: `<p>A single high value is no reason for a warning. Write <code>tooHigh(limit, times)</code> for a <code>Flow&lt;Int&gt;</code>: it emits the value when <code>times</code> values in a row were above the limit. After that it stays silent, until a value is at the limit or below. Then it may warn again.</p>`,
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun Flow<Int>.tooHigh(limit: Int, times: Int): Flow<Int> = filter { it > limit }

fun main(): Unit = runBlocking {
    println(flowOf(20, 31, 20, 32, 33, 34, 35, 20, 31, 32, 33).tooHigh(limit = 30, times = 3).toList())
}`,
      hint: 'flow { var count = 0; collect { if (it > limit) { count++; if (count == times) emit(it) } else count = 0 } }',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun Flow<Int>.tooHigh(limit: Int, times: Int): Flow<Int> = flow {
    var count = 0                       // inside, so that each collector has its own
    collect { value ->
        if (value > limit) {
            count++
            if (count == times) emit(value)
        } else count = 0
    }
}

fun main(): Unit = runBlocking {
    println(flowOf(20, 31, 20, 32, 33, 34, 35, 20, 31, 32, 33).tooHigh(limit = 30, times = 3).toList())
}`,
      tests: kt`
fun run(times: Int, vararg v: Int) = runBlocking { v.asList().asFlow().tooHigh(30, times).toList() }
test("once per series") { assertEquals(listOf(34, 33), run(3, 20, 31, 20, 32, 33, 34, 35, 20, 31, 32, 33)) }
test("at the limit is fine") { assertEquals(emptyList<Int>(), run(2, 31, 30, 31, 30)) }
test("one is enough") { assertEquals(listOf(31, 40), run(1, 31, 32, 5, 40)) }
test("each collector counts alone") { val f = flowOf(31, 32).tooHigh(30, 2); runBlocking { assertEquals(listOf(32), f.toList()); assertEquals(listOf(32), f.toList()) } }`
    }
  ],
  quiz: [
    { q: 'Why is <code>retryWhen</code> placed before the <code>merge</code>?', options: ['It is shorter', 'So a failing sensor does not end the others', 'merge forbids it afterwards', 'To save time'], answer: 1, explain: 'After the merge there is only one flow, and one exception ends it.' },
    { q: 'What turns a stream of events into a state?', options: ['<code>merge</code>', '<code>scan</code>', '<code>filter</code>', '<code>sample</code>'], answer: 1, explain: 'It emits the state after every event.' },
    { q: 'Why is the warning not part of the state?', options: ['It is too large', 'It should be reported once, not again after each look', 'State cannot hold text', 'It could be'], answer: 1, explain: 'An event is something that has happened.' },
    { q: 'Where does the <code>CoroutineScope</code> of the dashboard come from?', options: ['GlobalScope', 'From outside, through the constructor', 'It is not needed', 'From main'], answer: 1, explain: 'Then the owner decides how long it lives, and the test controls the clock.' }
  ],
  project: {
    id: 'db-project',
    title: 'Capstone: The live dashboard',
    instructions: `<p>Write the class <code>Dashboard(sensors, limits, scope)</code>. <code>sensors</code> maps each name to a <code>Flow&lt;Int&gt;</code>, <code>limits</code> some of the names to a limit.</p>
      <ol>
        <li><code>state: StateFlow&lt;Map&lt;String, Panel&gt;&gt;</code>. It starts at once and is empty at first. Use your reducer. The data classes are given.</li>
        <li>If a sensor fails, its panel goes offline, and after <b>1 second</b> it is tried again, without end. The other sensors are not affected.</li>
        <li>If a sensor sends nothing for <b>5 seconds</b>, it also goes offline, but it stays connected. The next value brings it back. (A flow that has ended counts as silent, too.)</li>
        <li><code>warnings: SharedFlow&lt;String&gt;</code>: when a sensor with a limit has sent <b>3</b> values in a row above it, <code>temp is too high: 34</code>, once per series.</li>
        <li>Each sensor is collected only <b>once</b>, no matter how many look at the state.</li>
      </ol>`,
    starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.*

data class Panel(val history: List<Int> = emptyList(), val online: Boolean = true)

sealed interface Event { val sensor: String }
data class Value(override val sensor: String, val value: Int) : Event
data class Offline(override val sensor: String) : Event

class Dashboard(sensors: Map<String, Flow<Int>>, limits: Map<String, Int>, scope: CoroutineScope) {
    val state: StateFlow<Map<String, Panel>> = MutableStateFlow(emptyMap())
    val warnings: SharedFlow<String> = MutableSharedFlow()
}

fun main() = runTest {
    val temp = flow { while (true) { for (v in 28..34) { emit(v); delay(1000) } } }
    val board = Dashboard(mapOf("temp" to temp), mapOf("temp" to 30), backgroundScope)
    val job = launch { board.warnings.collect { println("$currentTime ms: $it") } }
    delay(20_000)
    println(board.state.value)
    job.cancel()
}`,
    hint: 'For the silence, transformLatest is made to measure: transformLatest { emit(it); delay(5000); emit(Offline(name)) }: a new value cancels the waiting. Order per sensor: map to Value, retryWhen { emit(Offline) ; delay(1000); true }, transformLatest. Then merge, onEach for the warnings, and scan with stateIn(scope, SharingStarted.Eagerly, emptyMap()).',
    solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.*

data class Panel(val history: List<Int> = emptyList(), val online: Boolean = true)

sealed interface Event { val sensor: String }
data class Value(override val sensor: String, val value: Int) : Event
data class Offline(override val sensor: String) : Event

fun reduce(state: Map<String, Panel>, event: Event): Map<String, Panel> {
    val old = state[event.sensor] ?: Panel()
    return state + (event.sensor to when (event) {
        is Value -> Panel((old.history + event.value).takeLast(5), online = true)
        is Offline -> old.copy(online = false)
    })
}

@OptIn(ExperimentalCoroutinesApi::class)
fun Flow<Int>.asEvents(name: String): Flow<Event> =
    map<Int, Event> { Value(name, it) }
        .retryWhen { _, _ -> emit(Offline(name)); delay(1000); true }
        .transformLatest { event ->
            emit(event)
            if (event is Value) { delay(5000); emit(Offline(name)) }
        }

class Dashboard(sensors: Map<String, Flow<Int>>, private val limits: Map<String, Int>, scope: CoroutineScope) {
    private val _warnings = MutableSharedFlow<String>(extraBufferCapacity = 16)
    val warnings: SharedFlow<String> = _warnings.asSharedFlow()

    private val high = mutableMapOf<String, Int>()       // how many in a row

    private fun check(event: Event) {
        val limit = limits[event.sensor] ?: return
        if (event !is Value) return
        val count = if (event.value > limit) (high[event.sensor] ?: 0) + 1 else 0
        high[event.sensor] = count
        if (count == 3) _warnings.tryEmit("\${event.sensor} is too high: \${event.value}")
    }

    val state: StateFlow<Map<String, Panel>> =
        sensors.map { (name, values) -> values.asEvents(name) }
            .merge()
            .onEach(::check)
            .scan(emptyMap(), ::reduce)
            .stateIn(scope, SharingStarted.Eagerly, emptyMap())
}

fun main() = runTest {
    val temp = flow { while (true) { for (v in 28..34) { emit(v); delay(1000) } } }
    val board = Dashboard(mapOf("temp" to temp), mapOf("temp" to 30), backgroundScope)
    val job = launch { board.warnings.collect { println("$currentTime ms: $it") } }
    delay(20_000)
    println(board.state.value)
    job.cancel()
}`,
    tests: kt`
fun live(vararg s: Pair<String, Flow<Int>>, limits: Map<String, Int> = emptyMap(), body: suspend TestScope.(Dashboard) -> Unit) = runTest { val scope = CoroutineScope(currentCoroutineContext() + Job()); val d = Dashboard(mapOf(*s), limits, scope); body(d); scope.cancel() }
fun every(ms: Long, vararg v: Int) = flow { for (x in v) { delay(ms); emit(x) }; awaitCancellation() }
test("empty first, then the values") { live("t" to every(100, 1, 2), "a" to every(150, 9)) { d -> assertEquals(emptyMap<String, Panel>(), d.state.value); delay(220); assertEquals(mapOf("t" to Panel(listOf(1, 2)), "a" to Panel(listOf(9))), d.state.value) } }
test("a failing sensor comes back, the others go on") { var n = 0; val shaky = flow { n++; emit(n); delay(10); if (n < 3) error("cable"); awaitCancellation() }; live("s" to shaky, "t" to every(500, 1, 2, 3, 4)) { d -> delay(20); assertEquals(false, d.state.value["s"]?.online); delay(1000); assertEquals(listOf(1, 2), d.state.value["s"]?.history); delay(1100); assertEquals(Panel(listOf(1, 2, 3), true), d.state.value["s"]); assertEquals(4, d.state.value["t"]?.history?.size) } }
test("silence") { val quiet = flow { emit(1); delay(8000); emit(2); awaitCancellation() }; live("q" to quiet) { d -> delay(4900); assertEquals(true, d.state.value["q"]?.online); delay(200); assertEquals(Panel(listOf(1), false), d.state.value["q"]); delay(3000); assertEquals(Panel(listOf(1, 2), true), d.state.value["q"]) } }
test("warnings, once per series") { live("t" to every(100, 31, 32, 20, 31, 32, 33, 34, 20, 40, 41, 42), "a" to every(100, 99, 99, 99, 99), limits = mapOf("t" to 30)) { d -> val seen = mutableListOf<String>(); val j = launch { d.warnings.collect { seen += it } }; delay(2000); j.cancel(); assertEquals(listOf("t is too high: 33", "t is too high: 42"), seen.toList()) } }
test("collected only once") { var starts = 0; live("t" to flow { starts++; emit(1); awaitCancellation() }) { d -> val a = launch { d.state.collect { } }; val b = launch { d.state.collect { } }; delay(100); a.cancel(); b.cancel() }; assertEquals(1, starts) }`
  }
});
