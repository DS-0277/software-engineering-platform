window.LESSONS.push({
  id: 'supervision',
  title: 'Exceptions and Supervision',
  summary: 'How a failure travels through the family, where you can catch it, and how to keep the others running.',
  sections: [
    {
      heading: 'try around launch does not help',
      html: `
        <p><code>launch</code> returns at once, so a <code>try</code> around it has long been left when the coroutine fails. The exception goes to the <b>parent</b>. Put the <code>try</code> inside the coroutine, or around the <code>coroutineScope</code>, which waits.</p>`,
      examples: [
        { expectError: true, caption: 'The catch is never reached:', code: kt`
import kotlinx.coroutines.*

fun main() = runBlocking {
    try {
        launch { error("cup broken") }
    } catch (e: Exception) {
        println("caught")
    }
    println("still fine, it seems")
}` },
        { caption: 'Both of these work:', code: kt`
import kotlinx.coroutines.*

fun main(): Unit = runBlocking {
    launch {
        try { error("cup broken") } catch (e: IllegalStateException) { println("inside: \${e.message}") }
    }.join()

    try {
        coroutineScope { launch { error("plate broken") } }
    } catch (e: IllegalStateException) {
        println("around the scope: \${e.message}")
    }
}` }
      ]
    },
    {
      heading: 'One fails, all stop',
      html: `
        <p>With a normal job, the failure of one child ends the whole family. This is right when the parts belong together: without the price, the rest of the order is useless.</p>
        <p>But if one of five pictures cannot be loaded, the other four should still appear. For that, there is a <b>supervisor</b>.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

suspend fun picture(n: Int) {
    delay(n * 100L)
    if (n == 2) error("picture $n is missing")
    println("picture $n")
}

fun main() = runBlocking {
    val quiet = CoroutineExceptionHandler { _, e -> println("-- \${e.message}") }
    supervisorScope {
        for (n in 1..4) launch(quiet) { picture(n) }
    }
    println("page ready")
}` }
      ]
    },
    {
      heading: 'async keeps it until you ask',
      html: `
        <p>Under a supervisor, a failed <code>async</code> keeps its exception until you call <code>await()</code>. So you can decide for each result. In a normal scope, <code>async</code> also cancels the parent at once, whether you await or not.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

suspend fun load(name: String): String { delay(100); if (name == "ads") error("blocked"); return "$name ok" }

fun main() = runBlocking {
    supervisorScope {
        val parts = listOf("menu", "ads", "news").map { it to async { load(it) } }
        for ((name, part) in parts) {
            val text = try { part.await() } catch (e: IllegalStateException) { "$name: \${e.message}" }
            println(text)
        }
    }
}` }
      ]
    },
    {
      heading: 'The last net: CoroutineExceptionHandler',
      html: `
        <p>A <code>CoroutineExceptionHandler</code> in the context is called for exceptions that nobody has caught. It is only asked at the top: in the scope itself, or in the direct children of a supervisor. You cannot continue from there, only write a report. A long-living scope usually has both: <code>SupervisorJob() + handler</code>.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

fun main() = runBlocking {
    val report = CoroutineExceptionHandler { _, e -> println("report: \${e.message}") }
    val app = CoroutineScope(SupervisorJob() + report)

    app.launch { error("first feature broken") }
    app.launch { delay(100); println("second feature works") }
    delay(500)
    println("app alive: \${app.isActive}")
    app.cancel()
}` }
      ],
      tip: 'A <code>SupervisorJob()</code> must be in the <b>scope</b>. Written as <code>launch(SupervisorJob()) { }</code> it does not protect the children in this block, and it cuts the coroutine off from its parent.'
    }
  ],
  exercises: [
    {
      id: 'su-dashboard',
      title: 'A dashboard that survives',
      instructions: '<p>Complete <code>dashboard</code>: load all parts at the same time. If a part fails, use <code>"name: not available"</code>, and leave the others alone. The order stays.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun dashboard(parts: Map<String, suspend () -> String>): List<String> = coroutineScope {
    parts.map { (_, load) -> async { load() } }.awaitAll()
}

fun main() = runBlocking {
    println(dashboard(mapOf("mail" to { "3 new" }, "weather" to { error("offline") })))
}`,
      hint: 'supervisorScope { parts.map { (name, load) -> name to async { load() } }.map { (name, d) -> try { d.await() } catch (e: Exception) { ... } } }',
      solution: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun dashboard(parts: Map<String, suspend () -> String>): List<String> = supervisorScope {
    parts.map { (name, load) -> name to async { load() } }
        .map { (name, part) ->
            try {
                part.await()
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                "$name: not available"
            }
        }
}

fun main() = runBlocking {
    println(dashboard(mapOf("mail" to { "3 new" }, "weather" to { error("offline") })))
}`,
      tests: kt`
test("one part fails") { runBlocking { assertEquals(listOf("3 new", "weather: not available", "ok"), dashboard(mapOf("mail" to { delay(200); "3 new" }, "weather" to { delay(50); error("x") }, "news" to { delay(300); "ok" }))) } }
test("at the same time") { runBlocking { val ms = measureTimeMillis { dashboard(mapOf("a" to { delay(1000); "a" }, "b" to { delay(1000); "b" })) }; assertTrue(ms in 1000..1100, "It took $ms ms.") } }`
    },
    {
      id: 'su-worker',
      title: 'A tireless worker',
      instructions: '<p>Complete <code>Worker</code>. <code>run(task)</code> starts a task in the scope of the worker. If a task fails, its message is added to <code>errors</code>, and the worker carries on with others. <code>close</code> stops everything.</p>',
      starter: kt`
import kotlinx.coroutines.*

class Worker {
    val errors = mutableListOf<String>()
    private val scope = CoroutineScope(Job())

    fun run(task: suspend () -> Unit): Job = scope.launch { task() }
    fun close() {}
}

fun main() = runBlocking {
    val w = Worker()
    w.run { error("jam") }.join()
    w.run { println("still working") }.join()
    println(w.errors)
}`,
      hint: 'CoroutineScope(SupervisorJob() + CoroutineExceptionHandler { _, e -> errors += e.message ?: "?" })',
      solution: kt`
import kotlinx.coroutines.*

class Worker {
    val errors = mutableListOf<String>()
    private val scope = CoroutineScope(
        SupervisorJob() + CoroutineExceptionHandler { _, e -> errors += e.message ?: "?" }
    )

    fun run(task: suspend () -> Unit): Job = scope.launch { task() }
    fun close() { scope.cancel() }
}

fun main() = runBlocking {
    val w = Worker()
    w.run { error("jam") }.join()
    w.run { println("still working") }.join()
    println(w.errors)
}`,
      tests: kt`
test("goes on after an error") { runBlocking { val w = Worker(); var ok = false; w.run { error("jam") }.join(); w.run { ok = true }.join(); assertTrue(ok); assertEquals(listOf("jam"), w.errors.toList()); w.close() } }
test("close stops running tasks") { runBlocking { val w = Worker(); var late = false; val j = w.run { delay(1000); late = true }; delay(100); w.close(); j.join(); delay(2000); assertFalse(late) } }`
    }
  ],
  quiz: [
    { q: 'Why does <code>try { launch { error("x") } } catch ...</code> not catch anything?', options: ['error is no exception', 'launch returns before the coroutine fails', 'catch needs suspend', 'It does catch it'], answer: 1, explain: 'The exception goes to the parent, not to the place of the launch.' },
    { q: 'What does a supervisor change?', options: ['Failures are ignored', 'A failing child does not stop the others', 'Children start in order', 'Everything runs on Main'], answer: 1, explain: 'Cancelling from above still reaches all.' },
    { q: 'When do you see the exception of an <code>async</code> under a supervisor?', options: ['At once', 'When you call await()', 'Never', 'At the end of the program'], answer: 1, explain: 'So you can handle each result by itself.' },
    { q: 'What is a <code>CoroutineExceptionHandler</code> good for?', options: ['Trying again', 'Reporting failures that nobody caught', 'Replacing try and catch', 'Timeouts'], answer: 1, explain: 'By then the coroutine has already ended.' }
  ]
});
