window.LESSONS.push({
  id: 'cancellation',
  title: 'Cancellation and Timeouts',
  summary: 'How a coroutine is stopped politely, why it must cooperate, and how to clean up.',
  sections: [
    {
      heading: 'Stopping is a request',
      html: `
        <p><code>job.cancel()</code> does not cut the coroutine off. It leaves a message. The next suspending function, such as <code>delay</code>, reads it and throws a <code>CancellationException</code>. It runs up through the coroutine like any exception and ends it. Nobody treats it as a failure.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

fun main() = runBlocking {
    val job = launch {
        for (i in 1..100) {
            println("page $i")
            delay(500)
        }
    }
    delay(1200)
    job.cancel()
    job.join()              // or both at once: cancelAndJoin()
    println("cancelled: \${job.isCancelled}")
}` }
      ]
    },
    {
      heading: 'Who never suspends never hears it',
      html: `
        <p>A loop that only calculates has no suspension point, so it runs to the end. Ask now and then: <code>ensureActive()</code> throws if the coroutine has been cancelled, <code>isActive</code> only tells you, and <code>yield()</code> also lets others run.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

fun main() = runBlocking {
    val deaf = launch {
        var n = 0
        while (n < 1000) n++        // no place to stop
        println("deaf: counted to $n")
    }
    val polite = launch {
        var n = 0
        while (n < 1000) { n++; yield() }
        println("polite: counted to $n")
    }
    yield()
    deaf.cancel()
    polite.cancel()
    joinAll(deaf, polite)
    println("end")
}` }
      ]
    },
    {
      heading: 'Clean up with finally',
      html: `
        <p>Since cancelling is an exception, <code>finally</code> and <code>use</code> work as always. If you have to call something suspending there, wrap it in <code>withContext(NonCancellable)</code>. Otherwise it would be cancelled at once.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

fun main() = runBlocking {
    val job = launch {
        try {
            println("file open")
            delay(10_000)
        } finally {
            withContext(NonCancellable) {
                delay(100)                   // may still say goodbye
                println("file closed")
            }
        }
    }
    delay(500)
    job.cancelAndJoin()
}` }
      ]
    },
    {
      heading: 'Do not swallow it',
      html: `
        <p><code>catch (e: Exception)</code> also catches the <code>CancellationException</code>. Then the coroutine goes on although it was told to stop. Pass it on: rethrow it, or catch only the exceptions you really expect. The same goes for <code>runCatching</code> around suspending calls.</p>`,
      examples: [
        { caption: 'A loop that cannot be stopped for a while:', code: kt`
import kotlinx.coroutines.*

fun main() = runBlocking {
    val job = launch {
        repeat(4) { i ->
            try {
                delay(100)
                println("try $i worked")
            } catch (e: Exception) {
                println("try $i: \${e::class.simpleName}")     // swallowed!
            }
        }
        println("still here")
    }
    delay(150)
    job.cancelAndJoin()
}` }
      ],
      tip: 'If you need a general catch, write <code>catch (e: CancellationException) { throw e }</code> before it, or call <code>currentCoroutineContext().ensureActive()</code> as its first line.'
    },
    {
      heading: 'Timeouts',
      html: `
        <p><code>withTimeout(ms)</code> cancels the block when time is up and throws a <code>TimeoutCancellationException</code>. Usually <code>withTimeoutOrNull</code> is nicer: it gives null, and you choose what to do with <code>?:</code>.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlin.time.Duration.Companion.seconds

suspend fun weather(): String { delay(3000); return "sunny" }

fun main() = runBlocking {
    println(withTimeoutOrNull(1.seconds) { weather() } ?: "no answer")
    println(withTimeoutOrNull(5.seconds) { weather() } ?: "no answer")
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ca-search',
      title: 'Only the last search counts',
      instructions: '<p>The user types, and each letter starts a search. Complete <code>Search.type</code>: cancel the search that is still running, wait 300 ms (perhaps another letter follows), then call <code>find</code> and store the answer in <code>result</code>.</p>',
      starter: kt`
import kotlinx.coroutines.*

class Search(private val scope: CoroutineScope, private val find: suspend (String) -> String) {
    var result = ""
        private set

    fun type(text: String) {
    }
}

fun main() = runBlocking {
    val s = Search(this) { println("searching $it"); delay(200); "found $it" }
    s.type("t"); delay(100)
    s.type("te"); delay(100)
    s.type("tea"); delay(1000)
    println(s.result)
}`,
      hint: 'private var job: Job? = null, then job?.cancel(); job = scope.launch { delay(300); result = find(text) }',
      solution: kt`
import kotlinx.coroutines.*

class Search(private val scope: CoroutineScope, private val find: suspend (String) -> String) {
    var result = ""
        private set
    private var job: Job? = null

    fun type(text: String) {
        job?.cancel()
        job = scope.launch {
            delay(300)
            result = find(text)
        }
    }
}

fun main() = runBlocking {
    val s = Search(this) { println("searching $it"); delay(200); "found $it" }
    s.type("t"); delay(100)
    s.type("te"); delay(100)
    s.type("tea"); delay(1000)
    println(s.result)
}`,
      tests: kt`
test("only the last one is searched") { runBlocking { val asked = mutableListOf<String>(); val s = Search(this) { asked += it; delay(200); "found $it" }; s.type("t"); delay(100); s.type("te"); delay(100); s.type("tea"); delay(1000); assertEquals(listOf("tea"), asked.toList()); assertEquals("found tea", s.result) } }
test("a running search is stopped") { runBlocking { val s = Search(this) { delay(1000); "found $it" }; s.type("a"); delay(500); s.type("b"); delay(5000); assertEquals("found b", s.result) } }`
    },
    {
      id: 'ca-fallback',
      title: 'Not longer than this',
      instructions: '<p>Write <code>firstInTime(limit, sources)</code>. It asks the sources one after the other, each for at most <code>limit</code> milliseconds, and returns the first answer. If a source is too slow, go to the next. If none answers in time, return null.</p>',
      starter: kt`
import kotlinx.coroutines.*

suspend fun firstInTime(limit: Long, sources: List<suspend () -> String>): String? {
    return sources.first()()
}

fun main() = runBlocking {
    println(firstInTime(500, listOf({ delay(2000); "slow" }, { delay(100); "quick" })))
}`,
      hint: 'for (s in sources) { val answer = withTimeoutOrNull(limit) { s() }; if (answer != null) return answer }',
      solution: kt`
import kotlinx.coroutines.*

suspend fun firstInTime(limit: Long, sources: List<suspend () -> String>): String? {
    for (source in sources) {
        val answer = withTimeoutOrNull(limit) { source() }
        if (answer != null) return answer
    }
    return null
}

fun main() = runBlocking {
    println(firstInTime(500, listOf({ delay(2000); "slow" }, { delay(100); "quick" })))
}`,
      tests: kt`
test("skips the slow one") { runBlocking { assertEquals("quick", firstInTime(500, listOf({ delay(2000); "slow" }, { delay(100); "quick" }))) } }
test("nobody") { runBlocking { assertEquals(null, firstInTime(50, listOf({ delay(100); "a" }, { delay(100); "b" }))) } }
test("takes the first that fits") { runBlocking { assertEquals("a", firstInTime(500, listOf({ delay(400); "a" }, { "b" }))) } }`
    }
  ],
  quiz: [
    { q: 'What does <code>cancel()</code> do to a coroutine in the middle of a calculation?', options: ['Stops it at once', 'Leaves a request that is noticed at the next suspension point', 'Throws an error in the caller', 'Nothing, ever'], answer: 1, explain: 'Cancellation is cooperative.' },
    { q: 'Why is <code>catch (e: Exception)</code> dangerous in a coroutine?', options: ['It is slow', 'It also catches the CancellationException', 'It does not compile', 'It catches errors twice'], answer: 1, explain: 'The coroutine then goes on although it should stop.' },
    { q: 'What does <code>withTimeoutOrNull</code> give when time is up?', options: ['An exception', 'null', '0', 'The unfinished result'], answer: 1, explain: 'The block is cancelled.' },
    { q: 'How do you call a suspending function in <code>finally</code> after a cancellation?', options: ['It just works', 'In withContext(NonCancellable)', 'With runBlocking', 'It is not possible'], answer: 1, explain: 'Otherwise it would throw at once.' }
  ]
});
