window.LESSONS.push({
  id: 'flow-context',
  title: 'Buffering and flowOn',
  summary: 'What happens when one side is faster than the other, and how to run the two sides in different places.',
  sections: [
    {
      heading: 'By default, hand to hand',
      html: `
        <p>Normally the producer and the collector take turns. <code>emit</code> returns only when the collector has finished with the value. So a slow collector slows down the producer. Nothing piles up and nothing gets lost. This is called <b>backpressure</b>, and with flows you get it for free.</p>`,
      examples: [
        { caption: '3 × (100 + 300) ms:', code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.system.measureTimeMillis

fun plates() = flow { for (i in 1..3) { delay(100); println("plate $i ready"); emit(i) } }

fun main() = runBlocking {
    println(measureTimeMillis {
        plates().collect { delay(300); println("  plate $it dried") }
    })
}` }
      ]
    },
    {
      heading: 'buffer: a rack between them',
      html: `
        <p>With <code>buffer()</code> both sides work at the same time, in two coroutines with a rack for 64 values in between. The producer runs ahead. If the rack is full, it waits after all.</p>`,
      examples: [
        { caption: '100 + 3 × 300 ms:', code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import kotlin.system.measureTimeMillis

fun plates() = flow { for (i in 1..3) { delay(100); println("plate $i ready"); emit(i) } }

fun main() = runBlocking {
    println(measureTimeMillis {
        plates().buffer().collect { delay(300); println("  plate $it dried") }
    })
}` }
      ]
    },
    {
      heading: 'conflate and collectLatest: only the newest counts',
      html: `
        <p>If old values are worthless, for example positions on a map, you may skip some.</p>
        <ul>
          <li><code>conflate()</code>: finish the current value, then take the <b>newest</b>, and drop what came in between.</li>
          <li><code>collectLatest { }</code>: when a new value comes, <b>cancel</b> the work on the old one and start again.</li>
        </ul>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun positions() = flow { for (i in 1..5) { emit(i); delay(100) } }

fun main() = runBlocking {
    positions().conflate().collect { delay(250); println("conflate: drew $it") }

    positions().collectLatest {
        println("latest: start $it")
        delay(250)
        println("latest: drew $it")
    }
}` }
      ]
    },
    {
      heading: 'flowOn: where the upper part runs',
      html: `
        <p><code>flowOn(dispatcher)</code> changes the place for everything <b>above</b> it. The collector stays where it is. So a function can give out a flow that does its heavy work on <code>Default</code>, and the screen collects it on <code>Main</code> without knowing.</p>
        <p>An <code>emit</code> from another context is forbidden. The error message tells you what to do.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

suspend fun place() = currentCoroutineContext()[CoroutineName]?.name

fun main() = runBlocking(CoroutineName("screen")) {
    flow { emit("made in \${place()}") }
        .map { "$it, changed in \${place()}" }
        .flowOn(Dispatchers.Default + CoroutineName("kitchen"))
        .collect { println("$it, shown in \${place()}") }
}` },
        { expectError: true, code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun main() = runBlocking {
    val wrong = flow {
        withContext(Dispatchers.Default + CoroutineName("kitchen")) { emit(1) }
    }
    wrong.collect { println(it) }
}` }
      ],
      tip: 'Put <code>flowOn</code> into the function that creates the flow, right after the heavy steps. The code that collects should not have to think about it.'
    }
  ],
  exercises: [
    {
      id: 'bf-pick',
      title: 'Pick the right one',
      instructions: `<p>Three flows, three needs. Add <b>one</b> operator to each function:</p>
        <ul>
          <li><code>saveAll</code>: every value must be saved, but the producer should not wait for it.</li>
          <li><code>showPosition</code>: showing takes long. Always continue with the newest position, but finish the one you have started.</li>
          <li><code>search</code>: when a new text comes, the search for the old one must be cancelled. Here, replace <code>collect</code>.</li>
        </ul>`,
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

suspend fun saveAll(values: Flow<Int>, save: suspend (Int) -> Unit) = values.collect { save(it) }
suspend fun showPosition(values: Flow<Int>, show: suspend (Int) -> Unit) = values.collect { show(it) }
suspend fun search(texts: Flow<String>, find: suspend (String) -> Unit) = texts.collect { find(it) }

fun main() = runBlocking {
    showPosition(flow { for (i in 1..6) { emit(i); delay(100) } }) { delay(250); println(it) }
}`,
      hint: 'buffer(), conflate(), collectLatest { }',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

suspend fun saveAll(values: Flow<Int>, save: suspend (Int) -> Unit) = values.buffer().collect { save(it) }
suspend fun showPosition(values: Flow<Int>, show: suspend (Int) -> Unit) = values.conflate().collect { show(it) }
suspend fun search(texts: Flow<String>, find: suspend (String) -> Unit) = texts.collectLatest { find(it) }

fun main() = runBlocking {
    showPosition(flow { for (i in 1..6) { emit(i); delay(100) } }) { delay(250); println(it) }
}`,
      tests: kt`
fun fast(n: Int) = flow { for (i in 1..n) { emit(i); delay(100) } }
test("saveAll: all values, producer not slowed") { runBlocking { val done = mutableListOf<Int>(); var sent = 0; val j = launch { saveAll(fast(5).onEach { sent++ }) { delay(1000); done += it } }; delay(700); assertEquals(5, sent); j.join(); assertEquals(listOf(1, 2, 3, 4, 5), done.toList()) } }
test("showPosition: skips old ones, ends with the newest") { runBlocking { val shown = mutableListOf<Int>(); showPosition(fast(6)) { delay(250); shown += it }; assertEquals(1, shown.first()); assertEquals(6, shown.last()); assertTrue(shown.size < 6, "It showed all of them: $shown") } }
test("search: only the last one is finished") { runBlocking { val done = mutableListOf<String>(); search(flow { emit("t"); delay(100); emit("te"); delay(100); emit("tea") }) { delay(500); done += it }; assertEquals(listOf("tea"), done.toList()) } }`
    },
    {
      id: 'bf-flowon',
      title: 'Keep the screen free',
      instructions: '<p><code>words</code> counts the words of texts. Counting is heavy, so it should run on the dispatcher <code>worker</code>. The collector must stay where it is.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun words(texts: Flow<String>, count: suspend (String) -> Int, worker: CoroutineDispatcher): Flow<Int> =
    texts.map { count(it) }

fun main() = runBlocking {
    words(flowOf("a b c", "d e"), { it.split(" ").size }, Dispatchers.Default).collect { println(it) }
}`,
      hint: 'Add .flowOn(worker) at the end.',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun words(texts: Flow<String>, count: suspend (String) -> Int, worker: CoroutineDispatcher): Flow<Int> =
    texts.map { count(it) }.flowOn(worker)

fun main() = runBlocking {
    words(flowOf("a b c", "d e"), { it.split(" ").size }, Dispatchers.Default).collect { println(it) }
}`,
      tests: kt`
suspend fun here() = currentCoroutineContext()[kotlin.coroutines.ContinuationInterceptor]
test("the right numbers") { runBlocking { assertEquals(listOf(3, 2), words(flowOf("a b c", "d e"), { it.split(" ").size }, Dispatchers.Default).toList()) } }
test("counting runs on the worker, collecting does not") { runBlocking { val worker = Dispatchers.Default.limitedParallelism(1, "worker"); var counted: Any? = null; var collected: Any? = null; words(flowOf("a"), { counted = here(); 1 }, worker).collect { collected = here() }; assertTrue(counted === worker, "Counting did not run on worker."); assertTrue(collected !== worker, "The collector was moved too.") } }`
    }
  ],
  quiz: [
    { q: 'What happens by default when the collector is slower than the producer?', options: ['Values are lost', 'The producer waits', 'Memory fills up', 'An exception'], answer: 1, explain: 'emit suspends until the collector is ready.' },
    { q: 'Which part does <code>flowOn(IO)</code> move?', options: ['The whole flow', 'Everything above it', 'Everything below it', 'Only the collector'], answer: 1, explain: 'The collector always stays in its own context.' },
    { q: 'What is the difference between <code>conflate</code> and <code>collectLatest</code>?', options: ['None', 'conflate finishes the running work, collectLatest cancels it', 'collectLatest never skips anything', 'conflate sorts'], answer: 1, explain: 'With values that come too fast, collectLatest may never finish until they stop.' },
    { q: 'Why may you not <code>emit</code> inside <code>withContext</code>?', options: ['It is too slow', 'A flow must emit in the context of its collector', 'emit is not suspending', 'You may'], answer: 1, explain: 'Otherwise the collector would suddenly run on a strange thread. Use flowOn.' }
  ]
});
