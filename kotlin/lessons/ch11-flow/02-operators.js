window.LESSONS.push({
  id: 'flow-operators',
  title: 'Flow Operators',
  summary: 'map, filter and the ones that lists do not have: onEach, scan, debounce and transform.',
  sections: [
    {
      heading: 'What you know already',
      html: `
        <p>Most functions of lists exist for flows too: <code>map</code>, <code>filter</code>, <code>take</code>, <code>drop</code>, <code>zip</code>, <code>fold</code>. There are two differences. They work <b>while</b> the values arrive, one by one. And their lambdas may suspend.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

suspend fun nameOf(id: Int): String { delay(100); return "user $id" }

fun main() = runBlocking {
    (1..5).asFlow()
        .filter { it % 2 == 1 }
        .map { nameOf(it) }               // suspends for each value
        .collect { println(it) }

    println((1..4).asFlow().fold(0) { sum, x -> sum + x })
}` }
      ]
    },
    {
      heading: 'Watching: onEach, onStart, onCompletion',
      html: `
        <p>These do something on the way and leave the values as they are. <code>launchIn(scope)</code> at the end collects in a coroutine of its own, so that the next line can go on at once.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun main() = runBlocking {
    val job = flowOf("tea", "cake")
        .onStart { println("shop opens") }
        .onEach { println("sold $it"); delay(100) }
        .onCompletion { println("shop closes") }
        .launchIn(this)
    println("meanwhile, something else")
    job.join()
}` }
      ]
    },
    {
      heading: 'scan and distinctUntilChanged: with a memory',
      html: `
        <p><code>scan</code> is a <code>fold</code> that emits every state on the way. It turns events into a state: clicks into a counter, deposits into a balance. <code>distinctUntilChanged</code> leaves out repeated neighbours, so that a screen is not drawn again for nothing.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun main() = runBlocking {
    val changes = flowOf(+50, -20, 0, +5)
    println(changes.scan(100) { balance, change -> balance + change }.toList())
    println(changes.scan(100) { b, c -> b + c }.distinctUntilChanged().toList())
}` }
      ]
    },
    {
      heading: 'Time: debounce and sample',
      html: `
        <p>Flows know about time, which lists cannot. <code>debounce(300)</code> lets a value pass only if nothing new comes for 300 ms: ideal for a search box. <code>sample(1000)</code> looks once per second and takes the latest: ideal for a sensor that sends too much. Both are still marked as a preview, so they need <code>@OptIn(FlowPreview::class)</code>.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

@OptIn(FlowPreview::class)
fun main() = runBlocking {
    val typing = flow {
        for ((text, pause) in listOf("t" to 100L, "te" to 100L, "tea" to 500L, "team" to 500L)) {
            emit(text)
            delay(pause)
        }
    }
    println(typing.debounce(300).toList())
    println(typing.sample(250).toList())
}` }
      ]
    },
    {
      heading: 'transform: the general tool',
      html: `
        <p>With <code>transform</code> you decide for each value what to emit: nothing, one value, or several. All the others can be built from it. And since operators are just extension functions of <code>Flow</code>, your own ones look like the built-in ones.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun Flow<Int>.withAlarm(limit: Int): Flow<String> = transform { t ->
    emit("$t degrees")
    if (t > limit) emit("ALARM")
}

fun main() = runBlocking {
    flowOf(20, 95, 22).withAlarm(90).collect { println(it) }
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'fo-alarm',
      title: 'Average of the last three',
      instructions: '<p>Write <code>smooth()</code> for a <code>Flow&lt;Int&gt;</code>. For each value it emits the average (<code>Double</code>) of this and up to two values before it.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun Flow<Int>.smooth(): Flow<Double> = map { it.toDouble() }

fun main() = runBlocking {
    println(flowOf(3, 6, 9, 30).smooth().toList())
}`,
      hint: 'scan(emptyList<Int>()) { last, x -> (last + x).takeLast(3) }.drop(1).map { it.average() }',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun Flow<Int>.smooth(): Flow<Double> =
    scan(emptyList<Int>()) { last, x -> (last + x).takeLast(3) }
        .drop(1)
        .map { it.average() }

fun main() = runBlocking {
    println(flowOf(3, 6, 9, 30).smooth().toList())
}`,
      tests: kt`
test("four values") { runBlocking { assertEquals(listOf(3.0, 4.5, 6.0, 15.0), flowOf(3, 6, 9, 30).smooth().toList()) } }
test("empty flow") { runBlocking { assertEquals(emptyList<Double>(), emptyFlow<Int>().smooth().toList()) } }
test("works for two collectors") { runBlocking { val f = flowOf(2, 4).smooth(); f.toList(); assertEquals(listOf(2.0, 3.0), f.toList()) } }`
    },
    {
      id: 'fo-chunks',
      title: 'In packs of n',
      instructions: '<p>Write your own operator <code>packs(n)</code>. It collects n values and emits them as a list. What is left at the end comes as a shorter list.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun <T> Flow<T>.packs(n: Int): Flow<List<T>> = flow {
    // collect the upstream here and emit lists
}

fun main() = runBlocking {
    println((1..5).asFlow().packs(2).toList())
}`,
      hint: 'val pack = mutableListOf<T>(); collect { pack += it; if (pack.size == n) { emit(pack.toList()); pack.clear() } }; if (pack.isNotEmpty()) emit(pack.toList())',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun <T> Flow<T>.packs(n: Int): Flow<List<T>> = flow {
    val pack = mutableListOf<T>()
    collect {
        pack += it
        if (pack.size == n) {
            emit(pack.toList())
            pack.clear()
        }
    }
    if (pack.isNotEmpty()) emit(pack.toList())
}

fun main() = runBlocking {
    println((1..5).asFlow().packs(2).toList())
}`,
      tests: kt`
test("with a rest") { runBlocking { assertEquals(listOf(listOf(1, 2), listOf(3, 4), listOf(5)), (1..5).asFlow().packs(2).toList()) } }
test("no rest") { runBlocking { assertEquals(listOf(listOf(1, 2)), (1..2).asFlow().packs(2).toList()) } }
test("emits as soon as a pack is full") { runBlocking { assertEquals(listOf(0, 1), flow { var i = 0; while (true) { emit(i++); delay(10) } }.packs(2).first()) } }`
    }
  ],
  quiz: [
    { q: 'What does <code>scan</code> do that <code>fold</code> does not?', options: ['It works backwards', 'It emits every state in between', 'It is faster', 'It needs no start value'], answer: 1, explain: 'fold gives only the last state, at the end.' },
    { q: 'You want to search only when the user pauses typing. Which operator?', options: ['sample', 'debounce', 'delay', 'take'], answer: 1, explain: 'It waits until nothing new has come for a while.' },
    { q: 'What does <code>launchIn(scope)</code> do?', options: ['It adds a dispatcher', 'It collects the flow in a new coroutine of the scope', 'It creates a flow', 'It waits for the flow'], answer: 1, explain: 'It returns the Job at once.' },
    { q: 'May a lambda in <code>flow.map { }</code> call a suspending function?', options: ['No', 'Yes', 'Only with runBlocking', 'Only delay'], answer: 1, explain: 'This is one of the reasons to use flows.' }
  ]
});
