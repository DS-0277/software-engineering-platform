window.LESSONS.push({
  id: 'cap-cafe',
  title: 'Café Simulator',
  summary: 'Guests, orders and a few baristas: channels, structured concurrency and a proper closing time.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>How many baristas does a café need? We let a simulated morning run and measure. Guests order, baristas work at the same time, some guests lose patience. The clock is virtual, so a whole morning takes no time.</p>
        <p>In a real program the same pattern processes pictures, mails or orders in a shop: a <b>queue</b> and a group of <b>workers</b>.</p>`
    },
    {
      heading: 'One channel, several workers',
      html: `
        <p>Orders go into a <code>Channel</code>. All baristas take from the same one. Each order goes to exactly one of them: to whoever is free first. Nobody has to divide the work.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel

fun main(): Unit = runBlocking {
    val orders = Channel<String>(Channel.UNLIMITED)
    for (o in listOf("tea", "latte", "mocha", "water")) orders.send(o)
    orders.close()                            // nothing more will come

    coroutineScope {
        for (name in listOf("Ann", "Ben")) launch {
            for (order in orders) {           // ends when the channel is closed and empty
                delay(order.length * 100L)
                println("$name made $order")
            }
        }
    }
    println("closed")
}` }
      ]
    },
    {
      heading: 'The answer: CompletableDeferred',
      html: `
        <p>The guest wants the cup back, not only to throw an order into a queue. So the order carries an empty box with it, a <code>CompletableDeferred</code>. The barista fills it with <code>complete</code>, and the guest waits for it with <code>await</code>.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel

class Order(val drink: String) { val cup = CompletableDeferred<String>() }

fun main(): Unit = runBlocking {
    val orders = Channel<Order>()
    val barista = launch {
        for (order in orders) { delay(300); order.cup.complete("hot \${order.drink}") }
    }
    val mine = Order("tea")
    orders.send(mine)
    println(mine.cup.await())
    barista.cancel()
}` }
      ]
    },
    {
      heading: 'Patience and closing time',
      html: `
        <p>A guest who waits too long leaves: <code>withTimeoutOrNull(patience) { cup.await() }</code> gives <code>null</code>. The barista should then not make the cup, so the guest cancels the box, and the barista looks at it first: <code>if (order.cup.isCancelled) continue</code>.</p>
        <p>At closing time, the channel is <b>closed</b>, not cancelled. What has been ordered will still be made. That is the difference between "no more orders" and "drop everything".</p>`,
      tip: 'Order the program by who waits for whom: the café waits for its baristas, the baristas for orders, the guests for their cups. If nobody waits for a coroutine, it does not belong anywhere.'
    }
  ],
  exercises: [
    {
      id: 'cs-workers',
      title: 'Milestone 1: a team of workers',
      instructions: `<p>Write <code>processAll(jobs, workers, work)</code>: <code>workers</code> coroutines work through the list at the same time. The results come back in the <b>order of the jobs</b>, no matter who was faster. If one job fails, everything stops, and the exception reaches the caller.</p>`,
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlin.system.measureTimeMillis

suspend fun <T, R> processAll(jobs: List<T>, workers: Int, work: suspend (T) -> R): List<R> =
    jobs.map { work(it) }

fun main(): Unit = runBlocking {
    val time = measureTimeMillis {
        println(processAll(listOf(3, 1, 2), workers = 2) { delay(it * 100L); it * it })
    }
    println("$time ms")
}`,
      hint: 'Send the indices into a channel and close it. In coroutineScope, start the workers; each writes to results[index]. A list of nulls is a good container: arrayOfNulls<Any?> or MutableList<R?>(jobs.size) { null }. In the end map { it as R }, with @Suppress("UNCHECKED_CAST").',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlin.system.measureTimeMillis

suspend fun <T, R> processAll(jobs: List<T>, workers: Int, work: suspend (T) -> R): List<R> {
    val queue = Channel<Int>(Channel.UNLIMITED)
    jobs.indices.forEach { queue.trySend(it) }
    queue.close()

    val results = MutableList<R?>(jobs.size) { null }
    coroutineScope {
        repeat(workers) {
            launch { for (i in queue) results[i] = work(jobs[i]) }
        }
    }
    @Suppress("UNCHECKED_CAST")
    return results as List<R>
}

fun main(): Unit = runBlocking {
    val time = measureTimeMillis {
        println(processAll(listOf(3, 1, 2), workers = 2) { delay(it * 100L); it * it })
    }
    println("$time ms")
}`,
      tests: kt`
fun <T> timed(body: suspend () -> T): Pair<T, Long> { var r: Pair<T, Long>? = null; runTest { val x = body(); r = x to currentTime }; return r!! }
test("in order") { assertEquals(listOf(9, 1, 4), timed { processAll(listOf(3, 1, 2), 2) { delay(it * 100L); it * it } }.first) }
test("two are faster than one") { val work: suspend (Int) -> Int = { delay(100); it }; assertEquals(400, timed { processAll(listOf(1, 2, 3, 4), 1, work) }.second); assertEquals(200, timed { processAll(listOf(1, 2, 3, 4), 2, work) }.second); assertEquals(100, timed { processAll(listOf(1, 2, 3, 4), 9, work) }.second) }
test("never more than the workers") { var now = 0; var max = 0; timed { processAll(List(10) { it }, 3) { now++; max = maxOf(max, now); delay(10); now-- } }; assertEquals(3, max) }
test("results may be null") { assertEquals(listOf(1, null), timed { processAll(listOf("1", "x"), 2) { it.toIntOrNull() } }.first) }
test("a failure stops all") { var done = 0; assertThrows<IllegalStateException> { runBlocking { processAll(listOf(1, 2, 3, 4), 2) { delay(it * 100L); if (it == 1) error("spilled"); done++ } } }; assertEquals(0, done) }`
    },
    {
      id: 'cs-patience',
      title: 'Milestone 2: patience',
      instructions: `<p>Write <code>visit(orders, drink, patience)</code> for a guest. It sends an <code>Order</code> into the channel and waits for the cup, at most <code>patience</code> milliseconds from the moment of ordering. Return <code>Served(drink, waited)</code> or <code>Left(drink)</code>. If the guest leaves, the order must be cancelled, so that nobody makes the cup.</p>
        <p>Then write <code>barista(orders, make)</code>: a loop over the channel that skips cancelled orders.</p>`,
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*
import kotlinx.coroutines.test.*

class Order(val drink: String) { val cup = CompletableDeferred<Unit>() }

sealed interface Visit
data class Served(val drink: String, val waited: Long) : Visit
data class Left(val drink: String) : Visit

suspend fun TestScope.visit(orders: SendChannel<Order>, drink: String, patience: Long): Visit = Left(drink)

suspend fun barista(orders: ReceiveChannel<Order>, make: suspend (String) -> Unit) {
}

fun main() = runTest {
    val orders = Channel<Order>(Channel.UNLIMITED)
    val job = launch { barista(orders) { delay(300) } }
    println(visit(orders, "tea", patience = 1000))
    job.cancel()
}`,
      hint: 'val start = currentTime. withTimeoutOrNull(patience) { order.cup.await(); true } gives null if it takes too long. Then order.cup.cancel().',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*
import kotlinx.coroutines.test.*

class Order(val drink: String) { val cup = CompletableDeferred<Unit>() }

sealed interface Visit
data class Served(val drink: String, val waited: Long) : Visit
data class Left(val drink: String) : Visit

suspend fun TestScope.visit(orders: SendChannel<Order>, drink: String, patience: Long): Visit {
    val start = currentTime
    val order = Order(drink)
    orders.send(order)
    val served = withTimeoutOrNull(patience) { order.cup.await(); true } ?: false
    if (served) return Served(drink, currentTime - start)
    order.cup.cancel()
    return Left(drink)
}

suspend fun barista(orders: ReceiveChannel<Order>, make: suspend (String) -> Unit) {
    for (order in orders) {
        if (order.cup.isCancelled) continue
        make(order.drink)
        order.cup.complete(Unit)
    }
}

fun main() = runTest {
    val orders = Channel<Order>(Channel.UNLIMITED)
    val job = launch { barista(orders) { delay(300) } }
    println(visit(orders, "tea", patience = 1000))
    job.cancel()
}`,
      tests: kt`
fun <T> play(body: suspend TestScope.(Channel<Order>) -> T): T { var r: T? = null; runTest { val c = Channel<Order>(Channel.UNLIMITED); r = body(c); c.close() }; return r!! }
test("served") { assertEquals(Served("tea", 300), play { c -> val j = launch { barista(c) { delay(300) } }; visit(c, "tea", 1000).also { j.cancel() } }) }
test("too slow") { assertEquals(Left("tea"), play { c -> val j = launch { barista(c) { delay(3000) } }; visit(c, "tea", 1000).also { j.cancel() } }) }
test("the cup of a guest who has left is not made") { val made = mutableListOf<String>(); play { c -> val j = launch { barista(c) { delay(1000); made += it } }; val a = async { visit(c, "latte", 5000) }; val b = async { delay(1); visit(c, "tea", 100) }; val d = async { delay(2); visit(c, "mocha", 5000) }; awaitAll(a, b, d); j.cancel(); 1 }; assertEquals(listOf("latte", "mocha"), made.toList()) }`
    }
  ],
  quiz: [
    { q: 'Three baristas receive from the same channel. Who gets an order?', options: ['All three', 'Exactly one of them', 'Always the first', 'Nobody'], answer: 1, explain: 'A channel shares out, a SharedFlow would tell everybody.' },
    { q: 'What is the difference between <code>close()</code> and <code>cancel()</code> on a channel?', options: ['None', 'After close, what is in it is still received. cancel throws it away', 'close is slower', 'cancel can be undone'], answer: 1, explain: 'No more orders, or drop everything.' },
    { q: 'What is a <code>CompletableDeferred</code> good for here?', options: ['For counting', 'It carries the answer to the one who has ordered', 'It replaces the channel', 'It makes the coffee'], answer: 1, explain: 'One completes it, the other awaits it.' },
    { q: 'Why may the morning be tested in no time?', options: ['The computer is fast', 'runTest uses a virtual clock', 'delay does nothing', 'The test is wrong'], answer: 1, explain: 'And the measured waiting times are exact.' }
  ],
  project: {
    id: 'cs-project',
    title: 'Capstone: The café',
    instructions: `<p>Write <code>simulate(guests, baristas)</code>, a function inside <code>runTest</code>, which returns a <code>Report</code>.</p>
      <ol>
        <li>A <code>Guest(name, arrives, drink, patience)</code> comes at the time <code>arrives</code> (in ms from the start), orders and waits.</li>
        <li>Each barista makes one cup after the other. How long it takes stands in <code>drink.time</code>.</li>
        <li>Orders are made in the order in which they came in. A guest who has waited longer than <code>patience</code> leaves. If their cup has not been started, it is not made. If it is already being made, it is finished, but it is <b>wasted</b>.</li>
        <li>When all guests have been served or have left, the café closes. The baristas finish the cup they are working on, and <code>simulate</code> returns.</li>
        <li>The <code>Report</code>: <code>served</code> (names in the order in which they were served), <code>left</code> (names in the order in which they left), <code>wasted</code> (number of cups), <code>averageWait</code> in ms of those who were served (0 if none), and <code>closedAt</code>.</li>
      </ol>
      <p>With it you can answer the question: <code>baristasNeeded(guests)</code> is the smallest number, from 1 to 10, at which nobody leaves, or <code>null</code>.</p>`,
    starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.test.*

enum class Drink(val time: Long) { ESPRESSO(300), TEA(500), LATTE(800) }
data class Guest(val name: String, val arrives: Long, val drink: Drink, val patience: Long)
data class Report(val served: List<String>, val left: List<String>, val wasted: Int, val averageWait: Long, val closedAt: Long)

suspend fun TestScope.simulate(guests: List<Guest>, baristas: Int): Report =
    Report(emptyList(), emptyList(), 0, 0, currentTime)

fun baristasNeeded(guests: List<Guest>): Int? = null

fun main() {
    val morning = listOf(
        Guest("Ada", 0, Drink.LATTE, 2000),
        Guest("Ben", 100, Drink.TEA, 1000),
        Guest("Cleo", 200, Drink.LATTE, 900)
    )
    runTest { println(simulate(morning, baristas = 1)) }
    println("needed: \${baristasNeeded(morning)}")
}`,
    hint: 'val start = currentTime. In coroutineScope: start the baristas, then guests.map { launch { delay(it.arrives); ... } }.joinAll(), then orders.close(). When a cup is finished: if (!order.cup.complete(Unit)) wasted++, because complete returns false if the guest has cancelled it. For baristasNeeded call runTest inside and store the result in a variable.',
    solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.test.*

enum class Drink(val time: Long) { ESPRESSO(300), TEA(500), LATTE(800) }
data class Guest(val name: String, val arrives: Long, val drink: Drink, val patience: Long)
data class Report(val served: List<String>, val left: List<String>, val wasted: Int, val averageWait: Long, val closedAt: Long)

private class Order(val drink: Drink) { val cup = CompletableDeferred<Unit>() }

suspend fun TestScope.simulate(guests: List<Guest>, baristas: Int): Report {
    val start = currentTime
    val orders = Channel<Order>(Channel.UNLIMITED)
    val served = mutableListOf<String>()
    val left = mutableListOf<String>()
    val waits = mutableListOf<Long>()
    var wasted = 0

    coroutineScope {
        repeat(baristas) {
            launch {
                for (order in orders) {
                    if (order.cup.isCancelled) continue
                    delay(order.drink.time)
                    if (!order.cup.complete(Unit)) wasted++
                }
            }
        }
        guests.map { guest ->
            launch {
                delay(guest.arrives)
                val ordered = currentTime
                val order = Order(guest.drink)
                orders.send(order)
                if (withTimeoutOrNull(guest.patience) { order.cup.await(); true } == true) {
                    served += guest.name
                    waits += currentTime - ordered
                } else {
                    order.cup.cancel()
                    left += guest.name
                }
            }
        }.joinAll()
        orders.close()
    }
    return Report(served, left, wasted, if (waits.isEmpty()) 0 else waits.sum() / waits.size, currentTime - start)
}

fun baristasNeeded(guests: List<Guest>): Int? = (1..10).firstOrNull { n ->
    var ok = false
    runTest { ok = simulate(guests, n).left.isEmpty() }
    ok
}

fun main() {
    val morning = listOf(
        Guest("Ada", 0, Drink.LATTE, 2000),
        Guest("Ben", 100, Drink.TEA, 1000),
        Guest("Cleo", 200, Drink.LATTE, 900)
    )
    runTest { println(simulate(morning, baristas = 1)) }
    println("needed: \${baristasNeeded(morning)}")
}`,
    tests: kt`
fun sim(baristas: Int, vararg g: Guest): Report { var r: Report? = null; runTest { r = simulate(g.toList(), baristas) }; return r!! }
test("one guest") { assertEquals(Report(listOf("Ada"), emptyList(), 0, 800, 900), sim(1, Guest("Ada", 100, Drink.LATTE, 2000))) }
test("a queue") { assertEquals(Report(listOf("Ada", "Ben"), emptyList(), 0, 1000, 1300), sim(1, Guest("Ada", 0, Drink.LATTE, 5000), Guest("Ben", 100, Drink.TEA, 5000))) }
test("two baristas") { assertEquals(Report(listOf("Ben", "Ada"), emptyList(), 0, 650, 800), sim(2, Guest("Ada", 0, Drink.LATTE, 5000), Guest("Ben", 100, Drink.TEA, 5000))) }
test("left before it was started") { assertEquals(Report(listOf("Ada"), listOf("Ben"), 0, 800, 800), sim(1, Guest("Ada", 0, Drink.LATTE, 5000), Guest("Ben", 100, Drink.TEA, 200))) }
test("a wasted cup") { assertEquals(Report(emptyList(), listOf("Ada"), 1, 0, 800), sim(1, Guest("Ada", 0, Drink.LATTE, 500))) }
test("nobody comes") { assertEquals(Report(emptyList(), emptyList(), 0, 0, 0), sim(2)) }
test("baristasNeeded") { val g = List(4) { Guest("g" + it, 0, Drink.TEA, 1100) }; assertEquals(2, baristasNeeded(g)); assertEquals(null, baristasNeeded(listOf(Guest("x", 0, Drink.LATTE, 100)))) }`
  }
});
