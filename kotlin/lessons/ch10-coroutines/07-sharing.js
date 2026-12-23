window.LESSONS.push({
  id: 'shared-state',
  title: 'Shared State and Channels',
  summary: 'What goes wrong when several coroutines change the same thing, and four ways to make it safe.',
  sections: [
    {
      heading: 'A lost update',
      html: `
        <p><code>count = count + 1</code> is three steps: read, add, write. If two coroutines read the same old value, one of the updates is lost. On several threads this can happen at any moment. On one thread it happens when the coroutine suspends between reading and writing.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

var balance = 0

suspend fun deposit(amount: Int) {
    val old = balance       // read
    delay(1)                // others run here
    balance = old + amount  // write: overwrites what they did
}

fun main() = runBlocking {
    List(10) { launch { deposit(1) } }.joinAll()
    println("expected 10, got $balance")
}` }
      ]
    },
    {
      heading: 'Mutex: one at a time',
      html: `
        <p>A <code>Mutex</code> is a key to a room. With <code>withLock { }</code> only one coroutine at a time is inside. The others <b>suspend</b> until the key is free, they do not block a thread. Keep the locked part short, and never lock the same mutex again inside it: it would wait for itself forever.</p>
        <p>A <code>Semaphore(n)</code> is a room with n keys. It is good for "at most 3 downloads at once".</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*

var balance = 0
val key = Mutex()

suspend fun deposit(amount: Int) = key.withLock {
    val old = balance
    delay(1)
    balance = old + amount
}

fun main() = runBlocking {
    List(10) { launch { deposit(1) } }.joinAll()
    println("expected 10, got $balance")

    val twoOvens = Semaphore(2)
    List(4) { n -> launch { twoOvens.withPermit { println("pizza $n in"); delay(100); println("pizza $n out") } } }.joinAll()
}` }
      ]
    },
    {
      heading: 'Atomics: for a single value',
      html: `
        <p>For a counter there is something simpler. An <b>atomic</b> value does read, change and write as one step that cannot be interrupted. Kotlin has its own for all platforms, still marked as experimental. On the JVM you will also see <code>AtomicInteger</code> from Java.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlin.concurrent.atomics.*

@OptIn(ExperimentalAtomicApi::class)
fun main() = runBlocking {
    val served = AtomicInt(0)
    List(100) { launch(Dispatchers.Default) { served += 1 } }.joinAll()
    println(served.load())
}` }
      ]
    },
    {
      heading: 'Channels: do not share, hand over',
      html: `
        <p>Often the best way is not to share anything. A <b>channel</b> is a belt between coroutines: one side does <code>send</code>, the other <code>receive</code>. Each thing arrives at exactly one receiver. If the belt is full, <code>send</code> suspends. If it is empty, <code>receive</code> does.</p>
        <p><code>close()</code> says "nothing more is coming", and the <code>for</code> loop on the other side ends.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
    val orders = Channel<String>(capacity = 2)
    launch {
        for (o in listOf("tea", "latte", "mocha", "juice")) { orders.send(o); println("ordered $o") }
        orders.close()
    }
    val baristas = listOf("Ann", "Ben").map { name ->
        launch { for (o in orders) { delay(100); println("  $name made $o") } }
    }
    baristas.joinAll()
}` }
      ]
    },
    {
      heading: 'select: whoever is first',
      html: `
        <p><code>select</code> waits for several things at once and takes the first that happens: a value from a channel, a finished <code>async</code>, a timeout.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.selects.*

fun main() = runBlocking {
    val rome = async { delay(300); "Rome: 21 degrees" }
    val backup = async { delay(200); "Backup: about 20" }
    val answer = select {
        rome.onAwait { it }
        backup.onAwait { it }
    }
    println(answer)
    coroutineContext.cancelChildren()
}` }
      ],
      tip: 'Order of preference: do not share, use an atomic for one value, use a mutex for several that belong together. For values that many people watch, use a <code>StateFlow</code> (next chapter).'
    }
  ],
  exercises: [
    {
      id: 'sh-stock',
      title: 'The last cake',
      instructions: '<p>Two guests can buy the last cake at the same time, because <code>buy</code> suspends between looking and taking. Repair the class with a <code>Mutex</code>.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*

class Shop(var cakes: Int) {
    suspend fun buy(): Boolean {
        if (cakes == 0) return false
        delay(10)              // paying takes a moment
        cakes--
        return true
    }
}

fun main() = runBlocking {
    val shop = Shop(1)
    println(List(3) { async { shop.buy() } }.awaitAll())
    println(shop.cakes)
}`,
      hint: 'private val key = Mutex() and key.withLock { ... }. Inside, the last expression is the result, so use if / else.',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*

class Shop(var cakes: Int) {
    private val key = Mutex()

    suspend fun buy(): Boolean = key.withLock {
        if (cakes == 0) {
            false
        } else {
            delay(10)
            cakes--
            true
        }
    }
}

fun main() = runBlocking {
    val shop = Shop(1)
    println(List(3) { async { shop.buy() } }.awaitAll())
    println(shop.cakes)
}`,
      tests: kt`
test("one cake, one buyer") { runBlocking { val s = Shop(1); assertEquals(1, List(5) { async { s.buy() } }.awaitAll().count { it }); assertEquals(0, s.cakes) } }
test("enough for all") { runBlocking { val s = Shop(10); assertEquals(5, List(5) { async { s.buy() } }.awaitAll().count { it }); assertEquals(5, s.cakes) } }`
    },
    {
      id: 'sh-limit',
      title: 'At most three at once',
      instructions: '<p>Write <code>mapLimited(limit, change)</code>. Like <code>pmap</code> from Lesson 2 it runs the calls at the same time, but at most <code>limit</code> of them.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*
import kotlin.system.measureTimeMillis

suspend fun <T, R> List<T>.mapLimited(limit: Int, change: suspend (T) -> R): List<R> = coroutineScope {
    map { async { change(it) } }.awaitAll()
}

fun main() = runBlocking {
    println(measureTimeMillis { List(6) { it }.mapLimited(3) { delay(1000) } })
}`,
      hint: 'val gate = Semaphore(limit), then async { gate.withPermit { change(it) } }',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*
import kotlin.system.measureTimeMillis

suspend fun <T, R> List<T>.mapLimited(limit: Int, change: suspend (T) -> R): List<R> = coroutineScope {
    val gate = Semaphore(limit)
    map { async { gate.withPermit { change(it) } } }.awaitAll()
}

fun main() = runBlocking {
    println(measureTimeMillis { List(6) { it }.mapLimited(3) { delay(1000) } })
}`,
      tests: kt`
test("results in order") { runBlocking { assertEquals(listOf(0, 10, 20, 30), List(4) { it }.mapLimited(2) { delay(100L - it * 20); it * 10 }) } }
test("never more than the limit") { runBlocking { var now = 0; var most = 0; List(10) { it }.mapLimited(3) { now++; most = maxOf(most, now); delay(50); now-- }; assertEquals(3, most) } }
test("two rounds") { runBlocking { val ms = measureTimeMillis { List(6) { it }.mapLimited(3) { delay(1000) } }; assertTrue(ms in 2000..2100, "It took $ms ms.") } }`
    }
  ],
  quiz: [
    { q: 'What does a <code>Mutex</code> do with those who come too late?', options: ['It throws', 'It lets them suspend until it is free', 'It blocks the thread', 'It cancels them'], answer: 1, explain: 'That is why it is called a suspending lock.' },
    { q: 'Two coroutines receive from the same channel. Who gets an element?', options: ['Both', 'Exactly one of them', 'Neither', 'Always the first'], answer: 1, explain: 'If everybody should get everything, you need a SharedFlow.' },
    { q: 'You want at most 5 downloads at a time. What do you use?', options: ['Mutex', 'Semaphore(5)', 'AtomicInt', 'delay'], answer: 1, explain: 'withPermit takes one of five keys.' },
    { q: 'What happens at <code>send</code> when a channel with capacity 2 is full?', options: ['The element is lost', 'The sender suspends', 'The channel grows', 'An exception'], answer: 1, explain: 'So a fast sender cannot flood a slow receiver.' }
  ]
});
