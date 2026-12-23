window.LESSONS.push({
  id: 'coroutine-builders',
  title: 'launch, async and runBlocking',
  summary: 'Three ways to start coroutines, and how to get a result back.',
  sections: [
    {
      heading: 'launch: start and carry on',
      html: `
        <p><code>launch</code> starts a coroutine and returns at once. You get a <code>Job</code>, a handle for the running work: <code>join()</code> waits for it, <code>cancel()</code> stops it.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

fun main() = runBlocking {
    val job = launch {
        delay(300)
        println("letter sent")
    }
    println("started, active: \${job.isActive}")
    job.join()
    println("done: \${job.isCompleted}")
}` }
      ]
    },
    {
      heading: 'async: start and get a result',
      html: `
        <p><code>async</code> starts a coroutine that will have a <b>result</b>. You get a <code>Deferred&lt;T&gt;</code>, a promise of a value. <code>await()</code> suspends until the value is there.</p>
        <p>Start all of them first, then wait. If you write <code>async { }.await()</code> in one line, nothing runs at the same time.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun price(shop: String): Int { delay(1000); return shop.length * 10 }

fun main() = runBlocking {
    println(measureTimeMillis {
        val a = async { price("Rome") }
        val b = async { price("Oslo Shop") }
        println("cheapest: \${minOf(a.await(), b.await())}")
    })

    println(measureTimeMillis {
        val a = async { price("Rome") }.await()       // waits right here
        val b = async { price("Oslo Shop") }.await()
        println("the same: \${minOf(a, b)}")
    })
}` },
        { caption: 'For a whole list: awaitAll.', code: kt`
import kotlinx.coroutines.*

suspend fun price(shop: String): Int { delay(1000); return shop.length * 10 }

fun main() = runBlocking {
    val shops = listOf("Rome", "Oslo Shop", "Paris")
    val prices = shops.map { async { price(it) } }.awaitAll()
    println(shops.zip(prices))
}` }
      ]
    },
    {
      heading: 'runBlocking: the bridge',
      html: `
        <p><code>runBlocking</code> connects the normal world with coroutines. It starts one and <b>blocks</b> the thread until all is finished. That is right for <code>main</code> and for tests. In an app, never call it on the thread of the screen, and never from inside a coroutine.</p>
        <p>In real applications you hardly start coroutines by hand at the top. The framework gives you a place for it: Android has <code>viewModelScope</code>, Ktor runs each request in a coroutine.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

fun main() {
    println("before")
    val sum = runBlocking {
        val a = async { delay(100); 20 }
        val b = async { delay(100); 22 }
        a.await() + b.await()
    }
    println("after: $sum")
}` }
      ],
      tip: '<code>fun main() = runBlocking { }</code> returns whatever the last line of the block gives. If this is not <code>Unit</code>, it is no longer a start function and nothing runs. To be safe, write <code>fun main(): Unit = runBlocking { }</code>.'
    },
    {
      heading: 'The order of things',
      html: `
        <p>On one thread, <code>launch</code> only puts the coroutine in the queue. It runs when the current one suspends or ends. If you want the new coroutine to start at once, use <code>CoroutineStart.UNDISPATCHED</code>. With <code>LAZY</code> it starts only when somebody needs it.</p>`,
      examples: [
        { caption: 'What will be printed first?', code: kt`
import kotlinx.coroutines.*

fun main() = runBlocking {
    launch { println("B") }
    println("A")
    yield()                    // let others run
    println("C")
    val lazy = async(start = CoroutineStart.LAZY) { println("E"); 5 }
    println("D")
    println(lazy.await())
}` }
      ],
      tip: 'Rule of thumb: <code>launch</code> when you only want something to happen, <code>async</code> when you need the result, and neither when the steps depend on each other. Then simply call the functions one after the other.'
    }
  ],
  exercises: [
    {
      id: 'bu-page',
      title: 'Load a page',
      instructions: '<p><code>loadPage</code> needs user, orders and tips. They do not depend on each other, but are loaded one after the other. Load them at the same time and build the same text.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun loadUser(): String { delay(1000); return "Ada" }
suspend fun loadOrders(): Int { delay(1500); return 3 }
suspend fun loadTip(): String { delay(500); return "Try the soup" }

suspend fun loadPage(): String = coroutineScope {
    val user = loadUser()
    val orders = loadOrders()
    val tip = loadTip()
    "$user has $orders orders. $tip."
}

fun main() = runBlocking {
    println(measureTimeMillis { println(loadPage()) })
}`,
      hint: 'val user = async { loadUser() }, and ${user.await()} in the text.',
      solution: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun loadUser(): String { delay(1000); return "Ada" }
suspend fun loadOrders(): Int { delay(1500); return 3 }
suspend fun loadTip(): String { delay(500); return "Try the soup" }

suspend fun loadPage(): String = coroutineScope {
    val user = async { loadUser() }
    val orders = async { loadOrders() }
    val tip = async { loadTip() }
    "\${user.await()} has \${orders.await()} orders. \${tip.await()}."
}

fun main() = runBlocking {
    println(measureTimeMillis { println(loadPage()) })
}`,
      tests: kt`
test("the text") { runBlocking { assertEquals("Ada has 3 orders. Try the soup.", loadPage()) } }
test("as fast as the slowest") { runBlocking { val ms = measureTimeMillis { loadPage() }; assertTrue(ms in 1500..1600, "It took $ms ms.") } }`
    },
    {
      id: 'bu-pmap',
      title: 'map, all at once',
      instructions: '<p>Write <code>pmap</code>, an extension of <code>List&lt;T&gt;</code>. It works like <code>map</code>, but takes a suspending lambda and runs all calls at the same time. The order of the results stays the order of the list.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun <T, R> List<T>.pmap(change: suspend (T) -> R): List<R> {
    return map { change(it) }
}

fun main() = runBlocking {
    println(listOf(3, 1, 2).pmap { delay(it * 100L); it * 10 })
}`,
      hint: 'coroutineScope { map { async { change(it) } }.awaitAll() }',
      solution: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun <T, R> List<T>.pmap(change: suspend (T) -> R): List<R> =
    coroutineScope { map { async { change(it) } }.awaitAll() }

fun main() = runBlocking {
    println(listOf(3, 1, 2).pmap { delay(it * 100L); it * 10 })
}`,
      tests: kt`
test("order stays") { runBlocking { assertEquals(listOf(30, 10, 20), listOf(3, 1, 2).pmap { delay(it * 100L); it * 10 }) } }
test("all at once") { runBlocking { val ms = measureTimeMillis { List(50) { it }.pmap { delay(1000) } }; assertTrue(ms in 1000..1100, "It took $ms ms.") } }
test("empty list") { runBlocking { assertEquals(emptyList<Int>(), emptyList<Int>().pmap { it }) } }`
    }
  ],
  quiz: [
    { q: 'You need the result of a coroutine. Which builder?', options: ['launch', 'async', 'runBlocking', 'delay'], answer: 1, explain: 'Then await() gives you the value.' },
    { q: 'What does <code>launch</code> return?', options: ['The result', 'A Job', 'Unit', 'A thread'], answer: 1, explain: 'With it you can wait or cancel.' },
    { q: 'What is wrong with <code>async { a() }.await()</code> followed by <code>async { b() }.await()</code>?', options: ['It does not compile', 'b starts only when a is finished', 'a runs twice', 'Nothing'], answer: 1, explain: 'Start both, then await both.' },
    { q: 'Where is <code>runBlocking</code> right?', options: ['In a button handler', 'In main and in tests', 'In every suspend function', 'In a loop'], answer: 1, explain: 'It blocks its thread until everything is finished.' }
  ]
});
