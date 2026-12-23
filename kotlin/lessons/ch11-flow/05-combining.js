window.LESSONS.push({
  id: 'combining-flows',
  title: 'Combining Flows and Handling Errors',
  summary: 'combine, zip, merge and the flatMap family, plus catch, retry and a search box that uses all of it.',
  sections: [
    {
      heading: 'combine, zip, merge',
      html: `
        <ul>
          <li><code>combine</code>: whenever <b>one</b> of them changes, calculate again with the newest of each. For a screen that depends on several states.</li>
          <li><code>zip</code>: pairs. The first with the first, the second with the second. It waits for the slower one.</li>
          <li><code>merge</code>: pour several flows into one, in the order in which the values come.</li>
        </ul>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun <T> every(ms: Long, vararg values: T) = flow { for (v in values) { delay(ms); emit(v) } }

fun main() = runBlocking {
    val price = { every(100, 10, 20, 30) }
    val count = { every(150, 1, 2) }
    println(price().combine(count()) { p, n -> p * n }.toList())
    println(price().zip(count()) { p, n -> p * n }.toList())
    println(merge(price(), count()).toList())
}` }
      ]
    },
    {
      heading: 'A flow for each value: the flatMap family',
      html: `
        <p>Sometimes each value leads to a new flow: a city to its weather, a text to its search results. What happens to the old flow when the next value comes?</p>
        <table class="tbl">
          <tr><td><code>flatMapConcat</code></td><td>finish the old one first, then the next</td></tr>
          <tr><td><code>flatMapMerge</code></td><td>run them at the same time</td></tr>
          <tr><td><code>flatMapLatest</code></td><td>cancel the old one, only the newest counts</td></tr>
        </table>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun weather(city: String) = flow { emit("$city: loading"); delay(100); emit("$city: sunny") }

@OptIn(ExperimentalCoroutinesApi::class)
fun main() = runBlocking {
    val chosen = flow { emit("Rome"); delay(50); emit("Oslo") }
    println("concat " + chosen.flatMapConcat { weather(it) }.toList())
    println("latest " + chosen.flatMapLatest { weather(it) }.toList())
}` }
      ]
    },
    {
      heading: 'catch and retry',
      html: `
        <p>An exception in the flow ends it. <code>catch { }</code> catches everything from <b>above</b>, and may emit a replacement. What happens in <code>collect</code> is below it, and is not caught. <code>retry</code> starts the flow again from the beginning, <code>retryWhen</code> lets you decide and wait first.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

var attempts = 0
val news = flow {
    attempts++
    emit("headline")
    if (attempts < 3) error("connection lost")
    emit("article")
}

fun main() = runBlocking {
    news.catch { emit("sorry: \${it.message}") }.collect { println(it) }

    attempts = 0
    println(news
        .retryWhen { cause, attempt -> println("again after: \${cause.message}"); delay(100L shl attempt.toInt()); attempt < 5 }
        .toList())
}` }
      ]
    },
    {
      heading: 'All together: a search box',
      html: `
        <p>This is what the search of a real app looks like. Each line solves one problem: too many requests, repeated requests, old answers, and errors that would end everything. Note that <code>catch</code> is <b>inside</b> <code>flatMapLatest</code>. So only this one search fails, and the box keeps working.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

suspend fun find(text: String): List<String> {
    println("   server: $text"); delay(200)
    if (text == "?") error("bad request")
    return listOf("$text cup", "$text pot")
}

@OptIn(FlowPreview::class, ExperimentalCoroutinesApi::class)
fun results(typed: Flow<String>): Flow<String> = typed
    .debounce(300)                       // wait for a pause
    .map { it.trim() }
    .filter { it.isNotEmpty() }
    .distinctUntilChanged()              // not the same twice
    .flatMapLatest { text ->             // forget old answers
        flow { emit("loading"); emit(find(text).toString()) }
            .catch { emit("error: \${it.message}") }
    }

fun main() = runBlocking {
    val typed = flow {
        for ((t, pause) in listOf("t" to 50L, "te" to 50L, "tea" to 400L, "tea " to 600L, "?" to 600L, "mug" to 600L)) { emit(t); delay(pause) }
    }
    results(typed).collect { println(it) }
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'cf-form',
      title: 'May I press the button?',
      instructions: '<p>Complete <code>canSend</code>: true if the name is not blank, the mail contains an <code>@</code> and nothing is being sent at the moment. Emit only real changes.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun canSend(name: Flow<String>, mail: Flow<String>, sending: Flow<Boolean>): Flow<Boolean> =
    flowOf(false)

fun main() = runBlocking {
    println(canSend(flowOf("Ada"), flowOf("ada@x.org"), flowOf(false)).toList())
}`,
      hint: 'combine(name, mail, sending) { n, m, s -> ... }.distinctUntilChanged()',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun canSend(name: Flow<String>, mail: Flow<String>, sending: Flow<Boolean>): Flow<Boolean> =
    combine(name, mail, sending) { n, m, busy -> n.isNotBlank() && "@" in m && !busy }
        .distinctUntilChanged()

fun main() = runBlocking {
    println(canSend(flowOf("Ada"), flowOf("ada@x.org"), flowOf(false)).toList())
}`,
      tests: kt`
test("follows all three") { runBlocking { val n = MutableStateFlow(""); val m = MutableStateFlow(""); val s = MutableStateFlow(false); val seen = mutableListOf<Boolean>(); val j = launch { canSend(n, m, s).collect { seen += it } }; delay(1); n.value = "Ada"; delay(1); m.value = "a@b"; delay(1); m.value = "a@bc"; delay(1); s.value = true; delay(1); j.cancel(); assertEquals(listOf(false, true, false), seen.toList()) } }`
    },
    {
      id: 'cf-robust',
      title: 'A stream that does not give up',
      instructions: '<p>Write <code>robust(times, fallback)</code> for any flow: on an error try again after one second, at most <code>times</code> more. If it still fails, emit <code>fallback</code> and end normally.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun <T> Flow<T>.robust(times: Long, fallback: T): Flow<T> = this

fun main() = runBlocking {
    println(flow<Int> { emit(1); error("lost") }.robust(2, -1).toList())
}`,
      hint: 'retryWhen { _, attempt -> if (attempt < times) { delay(1000); true } else false }.catch { emit(fallback) }',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun <T> Flow<T>.robust(times: Long, fallback: T): Flow<T> =
    retryWhen { _, attempt ->
        if (attempt < times) { delay(1000); true } else false
    }.catch { emit(fallback) }

fun main() = runBlocking {
    println(flow<Int> { emit(1); error("lost") }.robust(2, -1).toList())
}`,
      tests: kt`
test("gives up politely") { runBlocking { assertEquals(listOf(1, 1, 1, -1), flow<Int> { emit(1); error("x") }.robust(2, -1).toList()) } }
test("works the second time") { runBlocking { var n = 0; assertEquals(listOf(5), flow { if (n++ == 0) error("x"); emit(5) }.robust(3, -1).toList()) } }
test("no error, no change") { runBlocking { assertEquals(listOf(1, 2), flowOf(1, 2).robust(3, -1).toList()) } }`
    }
  ],
  quiz: [
    { q: 'A screen depends on user, settings and network. Which operator?', options: ['zip', 'combine', 'merge', 'flatMapConcat'], answer: 1, explain: 'It recalculates when any of them changes, with the newest of all.' },
    { q: 'What does <code>flatMapLatest</code> do when a new value arrives?', options: ['It waits for the old flow', 'It cancels the old flow and starts the new one', 'It runs both', 'It ignores the new value'], answer: 1, explain: 'So an old answer can never overwrite a newer one.' },
    { q: 'Does <code>catch { }</code> catch exceptions from the <code>collect</code> block?', options: ['Yes', 'No, only from the steps above it', 'Only the first', 'Only on Main'], answer: 1, explain: 'Move the work into onEach before the catch if you need that.' },
    { q: 'Why is <code>catch</code> placed inside <code>flatMapLatest</code> in the search box?', options: ['It looks nicer', 'Otherwise one failed search would end the whole flow', 'It must be there to compile', 'To make it faster'], answer: 1, explain: 'After an exception a flow is over, even if it was caught.' }
  ],
  project: {
    id: 'cf-shop',
    title: 'Project: A live price board',
    instructions: `<p>Build the engine of a screen that shows prices as they change.</p>
      <ol>
        <li><code>prices</code> is a flow of <code>Price(item, amount)</code>, <code>filter</code> is a <code>StateFlow</code> with what the user has typed.</li>
        <li><code>board(prices, filter)</code> gives a <code>Flow&lt;Board&gt;</code>. A <code>Board</code> has <code>rows</code>: the newest price of every item whose name contains the filter (upper and lower case do not matter), sorted by name.</li>
        <li>A row has a <code>trend</code>: <code>UP</code>, <code>DOWN</code> or <code>SAME</code>, compared with the price before. The first price is <code>SAME</code>.</li>
        <li>At the start, before any price, there is a board without rows.</li>
        <li>If the flow of prices fails, the last rows stay, and <code>Board.offline</code> becomes <code>true</code>.</li>
        <li>Never emit the same board twice in a row.</li>
      </ol>`,
    starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

data class Price(val item: String, val amount: Int)
enum class Trend { UP, DOWN, SAME }
data class Row(val item: String, val amount: Int, val trend: Trend)
data class Board(val rows: List<Row> = emptyList(), val offline: Boolean = false)

fun board(prices: Flow<Price>, filter: StateFlow<String>): Flow<Board> = flowOf(Board())

fun main() = runBlocking {
    val prices = flow {
        for (p in listOf(Price("tea", 2), Price("cake", 5), Price("tea", 3))) { emit(p); delay(100) }
        error("cable cut")
    }
    withTimeoutOrNull(1000) { board(prices, MutableStateFlow("")).collect { println(it) } }
}`,
    hint: 'Send a null as the sign for a failure: prices.map<Price, Price?> { it }.catch { emit(null) }. Then scan(Board()) { old, p -> if (p == null) old.copy(offline = true) else ... }, and combine(filter) at the end.',
    solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

data class Price(val item: String, val amount: Int)
enum class Trend { UP, DOWN, SAME }
data class Row(val item: String, val amount: Int, val trend: Trend)
data class Board(val rows: List<Row> = emptyList(), val offline: Boolean = false)

private fun Board.with(price: Price): Board {
    val old = rows.find { it.item == price.item }
    val trend = when {
        old == null || old.amount == price.amount -> Trend.SAME
        price.amount > old.amount -> Trend.UP
        else -> Trend.DOWN
    }
    val others = rows.filter { it.item != price.item }
    return copy(rows = (others + Row(price.item, price.amount, trend)).sortedBy { it.item })
}

fun board(prices: Flow<Price>, filter: StateFlow<String>): Flow<Board> =
    prices.map<Price, Price?> { it }
        .catch { emit(null) }
        .scan(Board()) { board, price ->
            if (price == null) board.copy(offline = true) else board.with(price)
        }
        .combine(filter) { board, text ->
            board.copy(rows = board.rows.filter { it.item.contains(text, ignoreCase = true) })
        }
        .distinctUntilChanged()

fun main() = runBlocking {
    val prices = flow {
        for (p in listOf(Price("tea", 2), Price("cake", 5), Price("tea", 3))) { emit(p); delay(100) }
        error("cable cut")
    }
    withTimeoutOrNull(1000) { board(prices, MutableStateFlow("")).collect { println(it) } }
}`,
    tests: kt`
suspend fun watch(prices: Flow<Price>, filter: MutableStateFlow<String> = MutableStateFlow(""), then: suspend () -> Unit = {}): List<Board> = coroutineScope { val seen = mutableListOf<Board>(); val j = launch { board(prices, filter).collect { seen += it } }; delay(1000); then(); delay(10); j.cancel(); seen.toList() }
fun slow(vararg p: Price) = flow { delay(10); for (x in p) { emit(x); delay(10) } }
test("starts empty") { runBlocking { assertEquals(Board(), watch(slow(Price("tea", 2))).first()) } }
test("newest price, sorted, with trend") { runBlocking { assertEquals(listOf(Row("cake", 4, Trend.DOWN), Row("tea", 3, Trend.UP)), watch(slow(Price("tea", 2), Price("cake", 5), Price("tea", 3), Price("cake", 4))).last().rows) } }
test("filter") { runBlocking { val f = MutableStateFlow(""); assertEquals(listOf("Tea"), watch(slow(Price("Tea", 2), Price("cake", 5)), f) { f.value = "tE" }.last().rows.map { it.item }) } }
test("offline keeps the rows") { runBlocking { val b = watch(flow { delay(10); emit(Price("tea", 2)); delay(10); error("x") }).last(); assertTrue(b.offline); assertEquals(1, b.rows.size) } }
test("no board twice") { runBlocking { val all = watch(slow(Price("tea", 2), Price("tea", 2), Price("tea", 2))); assertEquals(all.size, all.zipWithNext().count { (a, b) -> a != b } + 1) } }`
  }
});
