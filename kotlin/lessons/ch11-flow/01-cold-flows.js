window.LESSONS.push({
  id: 'cold-flows',
  title: 'Cold Flows',
  summary: 'Many values over time: how a flow is built, when it runs, and who switches it on.',
  sections: [
    {
      heading: 'One value, many values',
      html: `
        <p>A <code>suspend</code> function gives <b>one</b> value, later. But some things keep coming: temperatures, messages, the progress of a download. For that there is <code>Flow&lt;T&gt;</code>: many values, one after the other, over time.</p>
        <table class="tbl">
          <tr><th></th><th>one value</th><th>many values</th></tr>
          <tr><td>now</td><td><code>T</code></td><td><code>List&lt;T&gt;</code>, <code>Sequence&lt;T&gt;</code></td></tr>
          <tr><td>later</td><td><code>suspend () -&gt; T</code></td><td><code>Flow&lt;T&gt;</code></td></tr>
        </table>
        <p>Inside <code>flow { }</code> you send values with <code>emit</code>. You may call suspending functions between them. <code>collect</code> receives them.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun temperatures(): Flow<Int> = flow {
    for (t in listOf(18, 19, 21)) {
        delay(1000)
        emit(t)
    }
}

fun main() = runBlocking {
    temperatures().collect { println("$it degrees") }
    println("no more values")
}` }
      ]
    },
    {
      heading: 'Cold: nothing runs without a collector',
      html: `
        <p>A flow is like a tap. As long as nobody turns it on, no water runs. The code in <code>flow { }</code> starts only with <code>collect</code>, and it starts <b>again from the beginning</b> for every collector.</p>
        <p>This is why a function that returns a flow does not need <code>suspend</code>: it only builds the pipe.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun main() = runBlocking {
    val numbers = flow {
        println("(tap on)")
        emit(1)
        emit(2)
    }
    println("nothing has happened yet")
    numbers.collect { println("A gets $it") }
    numbers.collect { println("B gets $it") }
}` }
      ]
    },
    {
      heading: 'Other ways to make one',
      html: `
        <p><code>flowOf(1, 2, 3)</code> takes fixed values, and <code>asFlow()</code> turns a list, a range or a sequence into a flow. To turn callbacks into a flow, use <code>callbackFlow</code>: send with <code>trySend</code>, and say in <code>awaitClose</code> how to sign off.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.*

class Button {                                   // an old class with listeners
    private val listeners = mutableListOf<(String) -> Unit>()
    fun add(l: (String) -> Unit) { listeners += l }
    fun remove(l: (String) -> Unit) { listeners -= l }
    fun click(who: String) = listeners.toList().forEach { it(who) }
    val size get() = listeners.size
}

fun Button.clicks(): Flow<String> = callbackFlow {
    val listener: (String) -> Unit = { trySend(it) }
    add(listener)
    awaitClose { remove(listener) }
}

fun main() = runBlocking {
    (1..3).asFlow().collect { print("$it ") }
    println()
    val button = Button()
    val job = launch { button.clicks().collect { println("clicked by $it") } }
    delay(10)
    button.click("Ada")
    button.click("Ben")
    delay(10)
    job.cancelAndJoin()
    println("listeners left: \${button.size}")
}` }
      ]
    },
    {
      heading: 'Stopping, and taking only a part',
      html: `
        <p>A flow has no <code>stop()</code>. You cancel the coroutine that collects. Or you take only a part: <code>first()</code> and <code>take(n)</code> switch off the tap as soon as they have enough. <code>toList()</code> collects everything, so never use it on an endless flow.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

val clock = flow {
    var n = 0
    try {
        while (true) { emit(n++); delay(1000) }
    } finally {
        println("(tap off)")
    }
}

fun main() = runBlocking {
    println(clock.first { it > 2 })
    println(clock.take(2).toList())
    withTimeoutOrNull(1500) { clock.collect { println("tick $it") } }
    println("end")
}` }
      ],
      tip: 'Inside <code>flow { }</code> do not switch the dispatcher with <code>withContext</code> around an <code>emit</code>. It throws. <code>flowOn</code> is there for that (Lesson 3).'
    }
  ],
  exercises: [
    {
      id: 'co-countdown',
      title: 'Countdown',
      instructions: '<p>Write <code>countdown(from: Int)</code>: a flow that gives <code>from</code> at once, then one less every second, down to 0.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun countdown(from: Int): Flow<Int> = emptyFlow()

fun main() = runBlocking {
    countdown(3).collect { println(it) }
}`,
      hint: 'flow { for (n in from downTo 0) { emit(n); if (n > 0) delay(1000) } }',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun countdown(from: Int): Flow<Int> = flow {
    for (n in from downTo 0) {
        emit(n)
        if (n > 0) delay(1000)
    }
}

fun main() = runBlocking {
    countdown(3).collect { println(it) }
}`,
      tests: kt`
test("all numbers") { runBlocking { assertEquals(listOf(3, 2, 1, 0), countdown(3).toList()) } }
test("the first one at once") { runBlocking { assertEquals(3, withTimeoutOrNull(10) { countdown(3).first() }) } }
test("one per second") { runBlocking { val seen = mutableListOf<Int>(); withTimeoutOrNull(1500) { countdown(5).collect { seen += it } }; assertEquals(listOf(5, 4), seen.toList()) } }`
    },
    {
      id: 'co-poll',
      title: 'Has anything changed?',
      instructions: '<p>Write <code>poll(every, read)</code>: an endless flow that calls <code>read()</code> at once and then every <code>every</code> milliseconds, and emits the value only if it <b>differs</b> from the last one.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun <T> poll(every: Long, read: suspend () -> T): Flow<T> = flow {
    emit(read())
}

fun main() = runBlocking {
    val values = listOf(1, 1, 2, 2, 3).iterator()
    println(poll(100) { values.next() }.take(3).toList())
}`,
      hint: 'You can write flow { while (true) { emit(read()); delay(every) } } and add .distinctUntilChanged().',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun <T> poll(every: Long, read: suspend () -> T): Flow<T> = flow {
    while (true) {
        emit(read())
        delay(every)
    }
}.distinctUntilChanged()

fun main() = runBlocking {
    val values = listOf(1, 1, 2, 2, 3).iterator()
    println(poll(100) { values.next() }.take(3).toList())
}`,
      tests: kt`
test("only changes") { runBlocking { val v = listOf(1, 1, 2, 2, 1).iterator(); assertEquals(listOf(1, 2, 1), poll(100) { v.next() }.take(3).toList()) } }
test("asks at the right pace") { runBlocking { var n = 0; withTimeoutOrNull(350) { poll(100) { ++n }.collect { } }; assertEquals(4, n) } }`
    }
  ],
  quiz: [
    { q: 'When does the code in <code>flow { }</code> run?', options: ['When the flow is created', 'When somebody collects it', 'When the program starts', 'In the background, always'], answer: 1, explain: 'A flow is cold.' },
    { q: 'Two collectors collect the same cold flow. What happens?', options: ['They share the values', 'The code runs twice, once for each', 'The second gets an error', 'The second gets only the rest'], answer: 1, explain: 'If they should share, you need a hot flow (Lesson 4).' },
    { q: 'How do you stop collecting?', options: ['<code>flow.stop()</code>', 'By cancelling the coroutine that collects', '<code>flow.close()</code>', 'Not at all'], answer: 1, explain: 'Or with take and first, which do it for you.' },
    { q: 'Why does <code>fun prices(): Flow&lt;Int&gt;</code> not need <code>suspend</code>?', options: ['It is an oversight', 'It only builds the flow. The waiting happens in collect', 'Flows never wait', 'Because of the type'], answer: 1, explain: 'collect is the suspending function.' }
  ]
});
