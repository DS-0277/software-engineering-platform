window.LESSONS.push({
  id: 'structured-concurrency',
  title: 'Structured Concurrency',
  summary: 'Every coroutine has a parent. Nobody gets lost, and nobody is forgotten.',
  sections: [
    {
      heading: 'Parents wait for their children',
      html: `
        <p><code>launch</code> and <code>async</code> are functions of a <code>CoroutineScope</code>. So you cannot start a coroutine just anywhere: it always belongs to a scope, and there it becomes a child. A parent is finished only when all its children are.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

fun main() = runBlocking {
    val order = launch {
        launch { delay(300); println("soup ready") }
        launch { delay(100); println("tea ready") }
        println("order taken")
    }
    order.join()                 // waits for soup and tea as well
    println("everything served")
}` }
      ]
    },
    {
      heading: 'coroutineScope: a room for a task',
      html: `
        <p>With <code>coroutineScope { }</code> a suspending function gets a scope of its own. It returns only when all coroutines started in it are done. From the outside the function looks quite ordinary: call it, get the result, nothing is left running.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

suspend fun cook(): String = coroutineScope {
    val rice = async { delay(200); "rice" }
    val beans = async { delay(300); "beans" }
    launch { delay(400); println("(kitchen cleaned)") }
    "\${rice.await()} with \${beans.await()}"
}

fun main() = runBlocking {
    println(cook())
    println("nothing runs any more")
}` }
      ]
    },
    {
      heading: 'Cancelling goes down, failing goes up',
      html: `
        <ul>
          <li>If you cancel a parent, <b>all children</b> are cancelled.</li>
          <li>If a child fails, the parent is cancelled, and with it the brothers and sisters. The exception goes on to the caller.</li>
        </ul>
        <p>So no work is done for a result that nobody will use.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

suspend fun loadAll() = coroutineScope {
    launch {
        try { delay(5000); println("map loaded") }
        catch (e: CancellationException) { println("map stopped"); throw e }
    }
    launch { delay(100); error("no network") }
}

fun main(): Unit = runBlocking {
    try {
        loadAll()
    } catch (e: IllegalStateException) {
        println("failed: \${e.message}")
    }
}` }
      ]
    },
    {
      heading: 'A scope with a lifetime',
      html: `
        <p>Things that live for a while, such as a screen or a server, have their own scope and cancel it at the end. One call, and everything the screen has started stops.</p>
        <p><code>GlobalScope</code> has no parent and no end. What you start there runs on, even if nobody needs it. Do not use it. If you meet it in old code, ask who should be the owner.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

class Screen {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    fun open() {
        scope.launch { while (true) { println("refresh"); delay(1000) } }
    }
    fun close() { scope.cancel() }
}

fun main() = runBlocking {
    val screen = Screen()
    screen.open()
    delay(2500)
    screen.close()
    delay(5000)
    println("quiet")
}` }
      ],
      tip: 'A function should either be <code>suspend</code> and finish its work before it returns, or be an extension of <code>CoroutineScope</code> and start something. Never both.'
    }
  ],
  exercises: [
    {
      id: 'tr-fastest',
      title: 'All or nothing',
      instructions: '<p><code>loadBoth</code> uses a scope of its own that nobody waits for: the text is built before the data is there. Repair it with <code>coroutineScope</code>. If one of the two fails, the exception must reach the caller.</p>',
      starter: kt`
import kotlinx.coroutines.*

suspend fun loadBoth(a: suspend () -> String, b: suspend () -> String): String {
    var left = "?"
    var right = "?"
    CoroutineScope(Dispatchers.Default).launch { left = a() }
    CoroutineScope(Dispatchers.Default).launch { right = b() }
    return "$left $right"
}

fun main() = runBlocking {
    println(loadBoth({ delay(100); "tea" }, { delay(200); "cake" }))
}`,
      hint: '= coroutineScope { val x = async { a() }; val y = async { b() }; "${x.await()} ${y.await()}" }',
      solution: kt`
import kotlinx.coroutines.*

suspend fun loadBoth(a: suspend () -> String, b: suspend () -> String): String = coroutineScope {
    val left = async { a() }
    val right = async { b() }
    "\${left.await()} \${right.await()}"
}

fun main() = runBlocking {
    println(loadBoth({ delay(100); "tea" }, { delay(200); "cake" }))
}`,
      tests: kt`
test("both results") { runBlocking { assertEquals("tea cake", loadBoth({ delay(100); "tea" }, { delay(200); "cake" })) } }
test("a failure reaches the caller") { assertThrows<IllegalStateException> { runBlocking { loadBoth({ delay(10); error("x") }, { delay(20); "cake" }) } } }
test("the other one is stopped") { var late = false; assertThrows<IllegalStateException> { runBlocking { loadBoth({ delay(10); error("x") }, { delay(500); late = true; "cake" }) } }; assertFalse(late) }`
    },
    {
      id: 'tr-ticker',
      title: 'A clock that stops',
      instructions: '<p>Complete <code>Ticker</code>. <code>start</code> counts <code>ticks</code> up once per second, the first time after one second. A second <code>start</code> while running does nothing. <code>stop</code> ends it, and it can be started again later.</p>',
      starter: kt`
import kotlinx.coroutines.*

class Ticker(private val scope: CoroutineScope) {
    var ticks = 0
        private set

    fun start() {}
    fun stop() {}
}

fun main() = runBlocking {
    val t = Ticker(this)
    t.start()
    delay(3500)
    t.stop()
    println(t.ticks)
}`,
      hint: 'Keep private var job: Job? = null. if (job?.isActive == true) return',
      solution: kt`
import kotlinx.coroutines.*

class Ticker(private val scope: CoroutineScope) {
    var ticks = 0
        private set
    private var job: Job? = null

    fun start() {
        if (job?.isActive == true) return
        job = scope.launch {
            while (true) {
                delay(1000)
                ticks++
            }
        }
    }

    fun stop() {
        job?.cancel()
        job = null
    }
}

fun main() = runBlocking {
    val t = Ticker(this)
    t.start()
    delay(3500)
    t.stop()
    println(t.ticks)
}`,
      tests: kt`
test("counts seconds") { runBlocking { val t = Ticker(this); t.start(); delay(3500); t.stop(); assertEquals(3, t.ticks) } }
test("stops") { runBlocking { val t = Ticker(this); t.start(); delay(1500); t.stop(); delay(5000); assertEquals(1, t.ticks) } }
test("start twice, then again later") { runBlocking { val t = Ticker(this); t.start(); t.start(); delay(2500); t.stop(); assertEquals(2, t.ticks); t.start(); delay(1500); t.stop(); assertEquals(3, t.ticks) } }`
    }
  ],
  quiz: [
    { q: 'When is a parent coroutine complete?', options: ['When its own code ends', 'When its own code and all children are finished', 'When the first child is finished', 'Never'], answer: 1, explain: 'That is why join() on the parent is enough.' },
    { q: 'One child of a <code>coroutineScope</code> throws. What happens to the others?', options: ['They go on', 'They are cancelled', 'They start again', 'They throw as well'], answer: 1, explain: 'And the exception reaches the caller.' },
    { q: 'What is the problem with <code>GlobalScope.launch</code>?', options: ['It is slow', 'Nobody owns the coroutine, so nobody stops it', 'It blocks', 'It does not run'], answer: 1, explain: 'It also hides failures.' },
    { q: 'What does <code>coroutineScope { }</code> guarantee?', options: ['That it runs on another thread', 'That nothing started in it is still running afterwards', 'That nothing fails', 'That it is fast'], answer: 1, explain: 'The function is really finished when it returns.' }
  ]
});
