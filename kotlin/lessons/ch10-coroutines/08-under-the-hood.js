window.LESSONS.push({
  id: 'coroutines-inside',
  title: 'Under the Hood',
  summary: 'What the compiler makes of a suspend function: a state machine and a continuation.',
  sections: [
    {
      heading: 'A bookmark called continuation',
      html: `
        <p>There is no magic in suspending. The compiler adds a hidden parameter to every <code>suspend</code> function: a <code>Continuation</code>. It is a bookmark with a function <code>resumeWith(result)</code>, which means "go on from here with this value".</p>
        <p>So <code>suspend fun load(id: Int): User</code> really becomes something like <code>fun load(id: Int, next: Continuation&lt;User&gt;): Any?</code>. This is the reason why only suspending functions can call it: the others have no bookmark to pass on.</p>`
    },
    {
      heading: 'The state machine',
      html: `
        <p>The function is cut at each suspension point. The pieces become the branches of a <code>when</code>. A number says which piece is next, and the local variables that are still needed are kept in the object. Here is such a machine written by hand. It runs, and it does not even need the coroutine library.</p>`,
      examples: [
        { caption: 'suspend fun order() { val tea = make("tea"); val cake = make("cake"); println("$tea and $cake") }, by hand:', code: kt`
val waiting = ArrayDeque<() -> Unit>()                       // our tiny timer
fun make(what: String, next: (String) -> Unit) { waiting.addLast { next("hot $what") } }

class OrderMachine {
    private var label = 0          // which piece comes next
    private var tea = ""           // a local variable that survives

    fun resume(result: String) {
        when (label) {
            0 -> { label = 1; make("tea", ::resume) }
            1 -> { tea = result; label = 2; make("cake", ::resume) }
            2 -> println("$tea and $result")
        }
    }
}

fun main() {
    OrderMachine().resume("")
    println("the thread is free")
    while (waiting.isNotEmpty()) waiting.removeFirst()()
}` }
      ]
    },
    {
      heading: 'Bridge from callbacks',
      html: `
        <p>Many older libraries report back through a callback. With <code>suspendCancellableCoroutine</code> you turn that into a suspending function. You get the continuation in your hand, and call <code>resume</code> or <code>resumeWithException</code> <b>exactly once</b>. With <code>invokeOnCancellation</code> you stop the old work if nobody waits any more.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlin.coroutines.*

// an old library with callbacks
fun oldLoad(id: Int, onOk: (String) -> Unit, onError: (Exception) -> Unit) {
    if (id > 0) onOk("user $id") else onError(IllegalArgumentException("bad id"))
}

suspend fun load(id: Int): String = suspendCancellableCoroutine { next ->
    oldLoad(id,
        onOk = { next.resume(it) },
        onError = { next.resumeWithException(it) })
}

fun main(): Unit = runBlocking {
    println(load(7))
    try { load(-1) } catch (e: IllegalArgumentException) { println("caught \${e.message}") }
}` }
      ]
    },
    {
      heading: 'What follows from it',
      html: `
        <ul>
          <li>A suspended coroutine costs one small object for each function that waits. No thread.</li>
          <li><code>suspend</code> alone does not make anything run in the background. It only says: this function <b>may</b> be put aside. A function without a suspension point runs straight through.</li>
          <li>After a suspension point you may be on another thread. So do not hold a Java lock (<code>synchronized</code>) across it.</li>
          <li>In a debugger, the call stack after resuming is short. The coroutine view of IntelliJ IDEA shows the full story.</li>
        </ul>`,
      examples: [
        { caption: 'The word suspend changes nothing about who runs first:', code: kt`
import kotlinx.coroutines.*

suspend fun quick() = println("quick")     // never suspends

fun main() = runBlocking {
    launch { println("other") }
    quick()
    println("after quick")
    delay(1)
    println("after delay")
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'hd-bridge',
      title: 'A timer becomes suspending',
      instructions: '<p>The old <code>Timer</code> calls back. Write <code>suspend fun Timer.ring(ms: Long): String</code>, which waits for the callback and returns its text. If the coroutine is cancelled, the timer must be stopped with <code>stop()</code>.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlin.coroutines.*

class Timer(private val scope: CoroutineScope) {
    var stopped = false
    private var job: Job? = null
    fun start(ms: Long, done: (String) -> Unit) { job = scope.launch { delay(ms); done("ring after $ms") } }
    fun stop() { stopped = true; job?.cancel() }
}

suspend fun Timer.ring(ms: Long): String {
    return ""
}

fun main() = runBlocking {
    println(Timer(this).ring(500))
}`,
      hint: 'suspendCancellableCoroutine { next -> start(ms) { next.resume(it) }; next.invokeOnCancellation { stop() } }',
      solution: kt`
import kotlinx.coroutines.*
import kotlin.coroutines.*

class Timer(private val scope: CoroutineScope) {
    var stopped = false
    private var job: Job? = null
    fun start(ms: Long, done: (String) -> Unit) { job = scope.launch { delay(ms); done("ring after $ms") } }
    fun stop() { stopped = true; job?.cancel() }
}

suspend fun Timer.ring(ms: Long): String = suspendCancellableCoroutine { next ->
    start(ms) { next.resume(it) }
    next.invokeOnCancellation { stop() }
}

fun main() = runBlocking {
    println(Timer(this).ring(500))
}`,
      tests: kt`
test("rings") { runBlocking { assertEquals("ring after 500", Timer(this).ring(500)) } }
test("is stopped on cancel") { runBlocking { val t = Timer(this); assertEquals(null, withTimeoutOrNull(100) { t.ring(5000) }); assertTrue(t.stopped) } }`
    },
    {
      id: 'hd-machine',
      title: 'Build a state machine',
      instructions: `<p>Write this by hand as a machine, without coroutines:</p>
        <pre class="code">suspend fun sumTwo() {
    val a = ask("first")
    val b = ask("second")
    result = a + b
}</pre>
        <p><code>ask(question, next)</code> stores the callback in <code>pending</code>. A call of <code>answer(n)</code> continues the machine.</p>`,
      starter: kt`
val questions = mutableListOf<String>()
var pending: ((Int) -> Unit)? = null
fun ask(question: String, next: (Int) -> Unit) { questions += question; pending = next }
fun answer(n: Int) { val p = pending; pending = null; p?.invoke(n) }

class SumMachine {
    var result: Int? = null
    fun resume(value: Int) {
        // your code here
    }
}

fun main() {
    val m = SumMachine()
    m.resume(0)
    answer(20)
    answer(22)
    println(m.result)
}`,
      hint: 'private var label = 0 and private var a = 0. when (label) { 0 -> { label = 1; ask("first", ::resume) } ... }',
      solution: kt`
val questions = mutableListOf<String>()
var pending: ((Int) -> Unit)? = null
fun ask(question: String, next: (Int) -> Unit) { questions += question; pending = next }
fun answer(n: Int) { val p = pending; pending = null; p?.invoke(n) }

class SumMachine {
    var result: Int? = null
    private var label = 0
    private var a = 0

    fun resume(value: Int) {
        when (label) {
            0 -> { label = 1; ask("first", ::resume) }
            1 -> { a = value; label = 2; ask("second", ::resume) }
            2 -> result = a + value
        }
    }
}

fun main() {
    val m = SumMachine()
    m.resume(0)
    answer(20)
    answer(22)
    println(m.result)
}`,
      tests: kt`
test("asks one after the other") { questions.clear(); val m = SumMachine(); m.resume(0); assertEquals(listOf("first"), questions.toList()); answer(20); assertEquals(listOf("first", "second"), questions.toList()); assertEquals(null, m.result); answer(22); assertEquals(42, m.result) }`
    }
  ],
  quiz: [
    { q: 'What does the compiler add to a <code>suspend</code> function?', options: ['A thread', 'A continuation as a hidden parameter', 'A lock', 'A timer'], answer: 1, explain: 'The bookmark for where to go on.' },
    { q: 'Where are local variables while a coroutine is suspended?', options: ['On the stack of the thread', 'In the state machine object', 'They are lost', 'In a file'], answer: 1, explain: 'Only those that are still needed.' },
    { q: 'Does <code>suspend</code> make a function run in the background?', options: ['Yes', 'No, it only allows it to be put aside', 'Only on the JVM', 'Only with launch'], answer: 1, explain: 'Heavy work still needs withContext(Dispatchers.Default).' },
    { q: 'How often must you resume a continuation?', options: ['Never', 'Exactly once', 'As often as you like', 'Twice'], answer: 1, explain: 'A second time throws. Forgetting it means waiting forever.' }
  ],
  project: {
    id: 'hd-downloader',
    title: 'Project: A download manager',
    instructions: `<p>Bring the chapter together. Complete <code>downloadAll</code>:</p>
      <ol>
        <li>All files are loaded with <code>fetch</code>, at most <code>limit</code> at a time.</li>
        <li>An attempt may take at most <code>timeout</code> milliseconds. A file that fails or is too slow is tried once more, after a pause of 100 ms.</li>
        <li>One failing file does not stop the others.</li>
        <li>The result is a list in the order of the names: <code>Loaded(name, size)</code> or <code>Failed(name)</code>.</li>
        <li><code>onProgress(done, total)</code> is called each time a file is finished, whether it worked or not.</li>
        <li>If the whole download is cancelled, it really stops: do not swallow the <code>CancellationException</code>.</li>
      </ol>`,
    starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*

sealed interface Download { val name: String }
data class Loaded(override val name: String, val size: Int) : Download
data class Failed(override val name: String) : Download

suspend fun downloadAll(
    names: List<String>,
    limit: Int,
    timeout: Long,
    onProgress: (Int, Int) -> Unit = { _, _ -> },
    fetch: suspend (String) -> Int,
): List<Download> = emptyList()

fun main() = runBlocking {
    val result = downloadAll(listOf("a", "bb", "ccc"), 2, 1000, { d, t -> println("$d of $t") }) { name ->
        delay(name.length * 300L)
        if (name == "bb") error("gone")
        name.length
    }
    println(result)
}`,
    hint: 'A helper attempt(name): Int? with withTimeoutOrNull(timeout) { fetch(name) } in a try that rethrows CancellationException. Then: attempt(name) ?: run { delay(100); attempt(name) }.',
    solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*

sealed interface Download { val name: String }
data class Loaded(override val name: String, val size: Int) : Download
data class Failed(override val name: String) : Download

suspend fun downloadAll(
    names: List<String>,
    limit: Int,
    timeout: Long,
    onProgress: (Int, Int) -> Unit = { _, _ -> },
    fetch: suspend (String) -> Int,
): List<Download> = coroutineScope {
    val gate = Semaphore(limit)
    var done = 0

    suspend fun attempt(name: String): Int? = try {
        withTimeoutOrNull(timeout) { fetch(name) }
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        null
    }

    suspend fun load(name: String): Download {
        var size = attempt(name)
        if (size == null) {
            delay(100)
            size = attempt(name)
        }
        return if (size != null) Loaded(name, size) else Failed(name)
    }

    names.map { name ->
        async {
            gate.withPermit { load(name) }.also { onProgress(++done, names.size) }
        }
    }.awaitAll()
}

fun main() = runBlocking {
    val result = downloadAll(listOf("a", "bb", "ccc"), 2, 1000, { d, t -> println("$d of $t") }) { name ->
        delay(name.length * 300L)
        if (name == "bb") error("gone")
        name.length
    }
    println(result)
}`,
    tests: kt`
test("order and failures") { runBlocking { assertEquals(listOf<Download>(Loaded("a", 1), Failed("bb"), Loaded("ccc", 3)), downloadAll(listOf("a", "bb", "ccc"), 2, 1000) { delay(400L - it.length * 100); if (it == "bb") error("x"); it.length }) } }
test("tries once more") { runBlocking { var n = 0; assertEquals(listOf<Download>(Loaded("a", 5)), downloadAll(listOf("a"), 1, 1000) { if (++n == 1) error("x"); 5 }); assertEquals(2, n) } }
test("too slow") { runBlocking { assertEquals(listOf<Download>(Failed("a")), downloadAll(listOf("a"), 1, 100) { delay(500); 1 }) } }
test("never more than the limit") { runBlocking { var now = 0; var most = 0; downloadAll(List(8) { "f$it" }, 3, 1000) { now++; most = maxOf(most, now); delay(50); now--; 1 }; assertEquals(3, most) } }
test("progress") { runBlocking { val seen = mutableListOf<String>(); downloadAll(listOf("a", "b"), 1, 1000, { d, t -> seen += "$d/$t" }) { 1 }; assertEquals(listOf("1/2", "2/2"), seen.toList()) } }
test("cancelling stops it") { runBlocking { var calls = 0; val j = launch { downloadAll(List(10) { "f$it" }, 1, 10_000) { calls++; delay(100); 1 } }; delay(250); j.cancelAndJoin(); val before = calls; delay(5000); assertEquals(before, calls) } }`
  }
});
