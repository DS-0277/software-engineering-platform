window.LESSONS.push({
  id: 'coroutine-tests',
  title: 'Testing Coroutines and Flows',
  summary: 'An hour of waiting in no time: runTest and its virtual clock.',
  sections: [
    {
      heading: 'runTest: nobody waits',
      html: `
        <p>A test of a function with <code>delay(3_600_000)</code> must not take an hour. <code>runTest</code>, from the library <code>kotlinx-coroutines-test</code>, has a <b>virtual clock</b>. If all coroutines are waiting, it jumps ahead to the next moment at which something happens.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.test.*
import kotlin.test.*

suspend fun slowTea(): String { delay(3_600_000); return "tea" }

class TeaTest {
    @Test fun \`tea takes an hour\`() = runTest {
        assertEquals("tea", slowTea())
        assertEquals(3_600_000, currentTime)      // virtual milliseconds
    }
}` }
      ]
    },
    {
      heading: 'Your hand on the clock',
      html: `
        <p>New coroutines that you <code>launch</code> in a test do not start at once. They wait until the test suspends, or until you move the clock:</p>
        <table class="tbl">
          <tr><td><code>runCurrent()</code></td><td>run everything that is due now</td></tr>
          <tr><td><code>advanceTimeBy(ms)</code></td><td>move the clock and run what is due <b>before</b> the new time</td></tr>
          <tr><td><code>advanceUntilIdle()</code></td><td>go on until nothing is left to do</td></tr>
        </table>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.test.*
import kotlin.test.*

class Alarm(private val scope: CoroutineScope) {
    var ringing = false
    fun set(ms: Long) { scope.launch { delay(ms); ringing = true } }
}

class AlarmTest {
    @Test fun \`rings on time, not earlier\`() = runTest {
        val alarm = Alarm(this)
        alarm.set(1000)
        advanceTimeBy(999); runCurrent()
        assertFalse(alarm.ringing)
        advanceTimeBy(1); runCurrent()
        assertTrue(alarm.ringing)
    }
}` }
      ]
    },
    {
      heading: 'Hand in the dispatcher',
      html: `
        <p>A class that writes <code>Dispatchers.IO</code> in its code runs on real threads, even in a test, and the virtual clock does not know about them. So let the dispatcher come from outside, with a default value. The test hands in <code>StandardTestDispatcher(testScheduler)</code>, which shares the clock of the test.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.test.*
import kotlin.test.*

class Repo(private val io: CoroutineDispatcher = Dispatchers.IO) {
    suspend fun load(): List<String> = withContext(io) {
        delay(2000)
        listOf("tea", "cake")
    }
}

class RepoTest {
    @Test fun loads() = runTest {
        val repo = Repo(StandardTestDispatcher(testScheduler))
        assertEquals(2, repo.load().size)
        assertEquals(2000, currentTime)
    }
}` }
      ]
    },
    {
      heading: 'Flows',
      html: `
        <p>A flow that ends is easy: <code>toList()</code>. An endless one you cut off with <code>take(n)</code>. For a <code>StateFlow</code>, which never ends, collect in <code>backgroundScope</code>: it is cancelled at the end of the test, and with <code>UnconfinedTestDispatcher</code> the collector sees each value at once.</p>
        <p>Many projects use the library <b>Turbine</b>, with which you write <code>flow.test { assertEquals(1, awaitItem()) }</code>.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.*
import kotlin.test.*

class Counter {
    private val _count = MutableStateFlow(0)
    val count = _count.asStateFlow()
    fun click() = _count.update { it + 1 }
}

class FlowTest {
    @Test fun \`a flow that ends\`() = runTest {
        val squares = (1..3).asFlow().map { delay(100); it * it }
        assertEquals(listOf(1, 4, 9), squares.toList())
    }

    @Test fun \`a flow that never ends\`() = runTest {
        val counter = Counter()
        val seen = mutableListOf<Int>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { counter.count.toList(seen) }
        counter.click()
        counter.click()
        assertEquals(listOf(0, 1, 2), seen)
    }
}` }
      ],
      tip: 'Never write <code>Thread.sleep</code> or a real <code>delay</code> in a test to "wait until it is ready". On a slow computer it will fail one day, and nobody will know why.'
    }
  ],
  exercises: [
    {
      id: 'kt-retry',
      title: 'Test a retry',
      instructions: `<p><code>checkRetry</code> gets an implementation of <code>retry</code>. Rule: try up to 3 times, wait 1000 ms before the second try and 2000 ms before the third. If the third fails too, its exception reaches the caller.</p>
        <p>Write the checks inside <code>runTest</code>: the result, the number of tries and the virtual time. All broken versions have to be caught.</p>`,
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.test.*
import kotlin.test.*

typealias Retry = suspend (suspend () -> String) -> String

suspend fun retry(block: suspend () -> String): String {
    repeat(2) { n ->
        try { return block() } catch (e: IllegalStateException) { delay(1000L * (n + 1)) }
    }
    return block()
}

fun checkRetry(retry: Retry) = runTest {
    assertEquals("ok", retry { "ok" })
}

fun main() {
    checkRetry(::retry)
    println("accepted")
}`,
      hint: 'Three cases: works at once (time 0), works the third time (var tries = 0; retry { if (++tries < 3) error("x") else "ok" }, time 3000), never works (assertFailsWith, 3 tries). The time goes on between the cases, so remember val start = currentTime.',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.test.*
import kotlin.test.*

typealias Retry = suspend (suspend () -> String) -> String

suspend fun retry(block: suspend () -> String): String {
    repeat(2) { n ->
        try { return block() } catch (e: IllegalStateException) { delay(1000L * (n + 1)) }
    }
    return block()
}

fun checkRetry(retry: Retry) = runTest {
    assertEquals("ok", retry { "ok" })
    assertEquals(0, currentTime)

    var tries = 0
    assertEquals("ok", retry { if (++tries < 3) error("busy") else "ok" })
    assertEquals(3, tries)
    assertEquals(3000, currentTime)

    tries = 0
    assertFailsWith<IllegalStateException> { retry { tries++; error("down") } }
    assertEquals(3, tries)
    assertEquals(6000, currentTime)
}

fun main() {
    checkRetry(::retry)
    println("accepted")
}`,
      tests: kt`
fun caught(broken: Retry) = try { checkRetry(broken); false } catch (e: Throwable) { true }
fun make(max: Int, wait: (Int) -> Long, last: Boolean = true): Retry = { block -> var r: String? = null; var n = 0; while (r == null) { n++; try { r = block() } catch (e: IllegalStateException) { if (n >= max) { if (last) throw e else r = "ok" } else delay(wait(n)) } }; r }
test("accepts the correct one") { checkRetry(::retry); checkRetry(make(3, { 1000L * it })) }
test("catches: only two tries") { assertTrue(caught(make(2, { 1000L * it })), "Try a block that works the third time.") }
test("catches: four tries") { assertTrue(caught(make(4, { 1000L * it })), "Count the tries of a block that never works.") }
test("catches: no waiting") { assertTrue(caught(make(3, { 0L })), "Look at currentTime.") }
test("catches: always 1000 ms") { assertTrue(caught(make(3, { 1000L })), "The second pause is 2000 ms.") }
test("catches: swallows the last exception") { assertTrue(caught(make(3, { 1000L * it }, last = false)), "If all three fail, the caller must see the exception.") }`
    },
    {
      id: 'kt-repo',
      title: 'Make it testable',
      instructions: '<p><code>News</code> creates its own scope on <code>Dispatchers.Default</code>, so a test cannot control its clock. Change the class: the scope comes in through the constructor. Then finish the test: <code>headline</code> is <code>"loading"</code> at first and <code>"Kotlin wins"</code> after 500 ms.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.*
import kotlin.test.*

class News {
    private val scope = CoroutineScope(Dispatchers.Default)
    private val _headline = MutableStateFlow("loading")
    val headline = _headline.asStateFlow()

    fun load() {
        scope.launch { delay(500); _headline.value = "Kotlin wins" }
    }
}

fun testNews() = runTest {
    val news = News()
    news.load()
    assertEquals("loading", news.headline.value)
}

fun main() {
    testNews()
    println("passed")
}`,
      hint: 'class News(private val scope: CoroutineScope). In the test News(this), then advanceUntilIdle() or advanceTimeBy and runCurrent().',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.test.*
import kotlin.test.*

class News(private val scope: CoroutineScope) {
    private val _headline = MutableStateFlow("loading")
    val headline = _headline.asStateFlow()

    fun load() {
        scope.launch { delay(500); _headline.value = "Kotlin wins" }
    }
}

fun testNews() = runTest {
    val news = News(this)
    news.load()
    assertEquals("loading", news.headline.value)
    advanceUntilIdle()
    assertEquals("Kotlin wins", news.headline.value)
    assertEquals(500, currentTime)
}

fun main() {
    testNews()
    println("passed")
}`,
      tests: kt`
test("the scope comes from outside") { runTest { val n = News(this); n.load(); advanceTimeBy(500); assertEquals("loading", n.headline.value); runCurrent(); assertEquals("Kotlin wins", n.headline.value) } }
test("your test passes") { testNews() }
test("your test looks at the result") { assertTrue(source.substringAfter("fun testNews").contains("Kotlin wins"), "Check the headline after 500 ms.") }`
    }
  ],
  quiz: [
    { q: 'How long does a test with <code>delay(1.hours)</code> inside <code>runTest</code> take?', options: ['One hour', 'A few milliseconds', 'It fails after 10 seconds', 'It does not compile'], answer: 1, explain: 'The virtual clock jumps ahead.' },
    { q: 'What does <code>advanceTimeBy(1000)</code> do with a task that is due at exactly 1000?', options: ['It runs it', 'It leaves it. runCurrent() runs it', 'It cancels it', 'It throws'], answer: 1, explain: 'It runs only what is due before the new time.' },
    { q: 'Why should a class receive its dispatcher as a parameter?', options: ['It is faster', 'So that a test can hand in one with a virtual clock', 'The compiler asks for it', 'To save threads'], answer: 1, explain: 'With a default value, nobody else has to care.' },
    { q: 'Where do you collect a <code>StateFlow</code> in a test?', options: ['With toList() directly', 'In backgroundScope', 'In GlobalScope', 'It cannot be tested'], answer: 1, explain: 'It never ends, so the collector must be cancelled at the end of the test.' }
  ]
});
