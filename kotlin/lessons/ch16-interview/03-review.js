window.LESSONS.push({
  id: 'kt-review',
  title: 'Review and Final Exam',
  summary: 'The whole language on one page, a test that finds your weak spots, a last project, and the way from here.',
  sections: [
    {
      heading: 'The whole course on one page',
      html: `
        <p>Sixteen chapters, but only a handful of ideas behind them. If you remember these, you can work out most details yourself:</p>`
    },
    {
      heading: 'Where are your gaps?',
      html: `
        <p>Take the check below before the exam. It asks one or two questions from each chapter and then tells you which lessons are worth another look. You can repeat it as often as you like: the questions change.</p>`
    },
    {
      heading: 'The final exam',
      html: `
        <p>The <a href="#/final">final exam</a> has 60 questions from all chapters. There is no time limit, and you may take it again. With 70 percent you have passed. With 90 you could teach it.</p>`
    },
    {
      heading: 'What comes after',
      html: `
        <ul>
          <li><b>Build something of your own.</b> A small tool that you need yourself teaches more than the next course.</li>
          <li><b>Read good Kotlin.</b> The standard library is open and well written. In IntelliJ, Ctrl+B or Cmd+B on <code>groupBy</code> takes you there.</li>
          <li><b>Follow the language.</b> The <a href="https://kotlinlang.org/docs/releases.html" target="_blank" rel="noopener">release pages</a>, and the <a href="https://github.com/Kotlin/KEEP" target="_blank" rel="noopener">KEEP</a> proposals, in which every new feature is discussed with its reasons.</li>
          <li><b>Go on in one direction:</b> Android with Compose, servers with Ktor or Spring, or apps for all systems with Kotlin Multiplatform.</li>
        </ul>
        <p>For the last project, here is one more thing that you have not seen: several callers who want the same value at the same moment should cause only <b>one</b> request. This is called <i>single flight</i>. The idea: do not store the value, store the <code>Deferred</code>.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

fun main(): Unit = runBlocking {
    var requests = 0
    val running = mutableMapOf<String, Deferred<String>>()

    suspend fun menu(day: String): String =
        running.getOrPut(day) { async { requests++; delay(500); "soup on $day" } }.await()

    coroutineScope {
        repeat(5) { launch { menu("Monday") } }
    }
    println(menu("Monday"))
    println("requests: $requests")
}` }
      ],
      tip: 'Ask yourself after each project: what would I do differently today? If you find nothing, you have not learned anything new since then.'
    }
  ],
  exercises: [
    {
      id: 'rv-tour',
      title: 'Warm-up: once through the language',
      instructions: `<p>A little of everything. <code>summary(lines)</code> gets lines such as <code>tea;2.50;hot</code>: name, price, kind.</p>
        <ul>
          <li>Skip lines that do not have three parts or no valid price.</li>
          <li>Group by kind, in alphabetical order.</li>
          <li>One line per kind: <code>hot: tea, cocoa (avg 2.75)</code>. The names from the cheapest to the dearest, the average rounded to two digits.</li>
        </ul>`,
      starter: kt`
fun summary(lines: List<String>): String = ""

fun main() {
    println(summary(listOf("tea;2.50;hot", "cola;3.00;cold", "cocoa;3.00;hot", "???")))
}`,
      hint: 'mapNotNull with split and toDoubleOrNull() ?: return@mapNotNull null. Rounding: (x * 100).roundToInt(), then divide and take the rest, with padStart.',
      solution: kt`
import kotlin.math.roundToInt

data class Item(val name: String, val price: Double, val kind: String)

fun parse(line: String): Item? {
    val parts = line.split(";").map { it.trim() }
    if (parts.size != 3) return null
    val (name, price, kind) = parts
    return Item(name, price.toDoubleOrNull() ?: return null, kind)
}

fun Double.twoDigits(): String {
    val cents = (this * 100).roundToInt()
    return "\${cents / 100}.\${(cents % 100).toString().padStart(2, '0')}"
}

fun summary(lines: List<String>): String = lines
    .mapNotNull(::parse)
    .groupBy { it.kind }
    .toList()
    .sortedBy { (kind, _) -> kind }
    .joinToString("\n") { (kind, items) ->
        val names = items.sortedBy { it.price }.joinToString { it.name }
        "$kind: $names (avg \${items.map { it.price }.average().twoDigits()})"
    }

fun main() {
    println(summary(listOf("tea;2.50;hot", "cola;3.00;cold", "cocoa;3.00;hot", "???")))
}`,
      tests: kt`
test("the example") { assertEquals("cold: cola (avg 3.00)\nhot: tea, cocoa (avg 2.75)", summary(listOf("tea;2.50;hot", "cola;3.00;cold", "cocoa;3.00;hot", "???"))) }
test("bad lines") { assertEquals("", summary(listOf("", "a;b;c", "a;1", "a;1;b;c"))) }
test("cheapest first, rounded") { assertEquals("x: b, a, c (avg 1.67)", summary(listOf("a;2;x", "b;1;x", "c;2;x"))); assertEquals("x: b, a (avg 2.05)", summary(listOf("a;3;x", "b;1.10;x"))) }`
    }
  ],
  quiz: [
    { q: 'What is the idea that most of Kotlin\'s features share?', options: ['Shorter code at any price', 'Let the compiler rule out mistakes, and leave out what it can write itself', 'Everything is an object', 'No types'], answer: 1, explain: 'Null safety, sealed types and data classes all follow it.' },
    { q: 'What does <i>single flight</i> mean?', options: ['One coroutine per app', 'Several callers share one running request', 'Only one request per second', 'No parallel work'], answer: 1, explain: 'By storing the Deferred instead of the value.' },
    { q: 'Where do you find the reasons behind a new language feature?', options: ['In the error messages', 'In the KEEP proposals', 'In the bytecode', 'Nowhere'], answer: 1, explain: 'They are public, with the alternatives that were rejected.' },
    { q: 'What is the best next step after this course?', options: ['Learn all functions by heart', 'Build something of your own and finish it', 'Wait for the next version', 'Start again at Chapter 1'], answer: 1, explain: 'The questions that come up on the way are the ones worth asking.' }
  ],
  project: {
    id: 'rv-project',
    title: 'Final project: A cache for a real app',
    instructions: `<p>Tasks like this one are given to take home. Write <code>Cache&lt;K, V&gt;(scope, ttl, now, load)</code>, with a suspending <code>get(key)</code>.</p>
      <ol>
        <li>The first <code>get</code> calls <code>load(key)</code>. After that the value comes from the cache, as long as it is not older than <code>ttl</code> milliseconds, counted from the moment it was loaded. At exactly <code>ttl</code> it is too old.</li>
        <li><b>Single flight:</b> if several want the same key at the same time, there is one <code>load</code>. Different keys do not wait for each other.</li>
        <li><b>Failures are not stored.</b> Everybody who was waiting gets the exception, and the next <code>get</code> tries again.</li>
        <li><b>Cancelling one caller</b> disturbs neither the loading nor the others.</li>
        <li><code>refresh(key)</code> loads again in any case and returns the new value. <code>stats</code> is a <code>StateFlow&lt;Stats&gt;</code> with <code>hits</code> and <code>misses</code>. A <code>get</code> that joins a running load is a hit. <code>refresh</code> counts as a miss.</li>
      </ol>
      <p>You may assume that all calls come from one thread.</p>`,
    starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.*

data class Stats(val hits: Int = 0, val misses: Int = 0)

class Cache<K, V>(
    private val scope: CoroutineScope,
    private val ttl: Long,
    private val now: () -> Long,
    private val load: suspend (K) -> V
) {
    val stats: StateFlow<Stats> = MutableStateFlow(Stats())
    suspend fun get(key: K): V = load(key)
    suspend fun refresh(key: K): V = load(key)
}

fun main() = runTest {
    val scope = CoroutineScope(coroutineContext + SupervisorJob())
    val cache = Cache<String, String>(scope, ttl = 1000, now = { currentTime }) { delay(300); "menu of $it" }
    println(cache.get("Monday"))
    println(cache.get("Monday"))
    println(cache.stats.value)
    scope.cancel()
}`,
    hint: 'Store an Entry(val job: Deferred<V>, var loadedAt: Long?) per key. The Deferred comes from scope.async, so it does not belong to the caller. On an exception remove the entry, but only if it is still the same one. The scope needs a SupervisorJob, and to be safe you add one yourself: scope + SupervisorJob(scope.coroutineContext[Job]).',
    solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.*

data class Stats(val hits: Int = 0, val misses: Int = 0)

class Cache<K, V>(
    scope: CoroutineScope,
    private val ttl: Long,
    private val now: () -> Long,
    private val load: suspend (K) -> V
) {
    private class Entry<V> {
        var loadedAt: Long? = null                    // null: still on its way
        lateinit var value: Deferred<V>
    }

    // a failed load must not end the scope of the app
    private val loads = scope + SupervisorJob(scope.coroutineContext[Job])
    private val entries = mutableMapOf<K, Entry<V>>()
    private val _stats = MutableStateFlow(Stats())
    val stats: StateFlow<Stats> = _stats.asStateFlow()

    suspend fun get(key: K): V {
        val entry = entries[key]
        val loadedAt = entry?.loadedAt
        if (entry != null && (loadedAt == null || now() - loadedAt < ttl)) {
            _stats.update { it.copy(hits = it.hits + 1) }
            return entry.value.await()
        }
        return refresh(key)
    }

    suspend fun refresh(key: K): V {
        _stats.update { it.copy(misses = it.misses + 1) }
        val entry = Entry<V>()
        entries[key] = entry
        entry.value = loads.async {
            try {
                load(key).also { entry.loadedAt = now() }
            } catch (e: Throwable) {
                if (entries[key] === entry) entries.remove(key)
                throw e
            }
        }
        return entry.value.await()
    }
}

fun main() = runTest {
    val scope = CoroutineScope(coroutineContext + SupervisorJob())
    val cache = Cache<String, String>(scope, ttl = 1000, now = { currentTime }) { delay(300); "menu of $it" }
    println(cache.get("Monday"))
    println(cache.get("Monday"))
    println(cache.stats.value)
    scope.cancel()
}`,
    tests: kt`
class Box(val t: TestScope, var loads: Int = 0, var fail: Boolean = false) { val scope = CoroutineScope(t.coroutineContext + SupervisorJob()); val cache = Cache<Int, String>(scope, 1000, { t.currentTime }) { k -> loads++; val n = loads; delay(300); if (fail) error("no net"); "v" + k + "." + n } }
fun box(body: suspend TestScope.(Box) -> Unit) = runTest { val b = Box(this); body(b); b.scope.cancel() }
test("load once, then from the cache") { box { b -> assertEquals("v1.1", b.cache.get(1)); assertEquals("v1.1", b.cache.get(1)); assertEquals(300, currentTime); assertEquals(1, b.loads) } }
test("too old") { box { b -> b.cache.get(1); delay(999); assertEquals("v1.1", b.cache.get(1)); delay(1); assertEquals("v1.2", b.cache.get(1)) } }
test("single flight") { box { b -> val all = List(5) { async { b.cache.get(7) } }.awaitAll(); assertEquals(setOf("v7.1"), all.toSet()); assertEquals(1, b.loads); assertEquals(300, currentTime) } }
test("different keys at the same time") { box { b -> List(4) { k -> async { b.cache.get(k) } }.awaitAll(); assertEquals(300, currentTime); assertEquals(4, b.loads) } }
test("failures are not stored") { box { b -> b.fail = true; val r = List(2) { async { runCatching { b.cache.get(1) }.exceptionOrNull()?.message } }.awaitAll(); assertEquals(listOf("no net", "no net"), r); assertEquals(1, b.loads); b.fail = false; assertEquals("v1.2", b.cache.get(1)) } }
test("one caller gives up") { box { b -> val a = launch { b.cache.get(1) }; val c = async { delay(10); b.cache.get(1) }; delay(50); a.cancel(); assertEquals("v1.1", c.await()); assertEquals(1, b.loads) } }
test("refresh") { box { b -> b.cache.get(1); assertEquals("v1.2", b.cache.refresh(1)); assertEquals("v1.2", b.cache.get(1)) } }
test("stats") { box { b -> val a = async { b.cache.get(1) }; val c = async { delay(1); b.cache.get(1) }; awaitAll(a, c); b.cache.get(1); b.cache.refresh(1); assertEquals(Stats(2, 2), b.cache.stats.value) } }`
  }
});
