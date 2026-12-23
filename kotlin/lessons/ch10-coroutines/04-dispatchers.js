window.LESSONS.push({
  id: 'dispatchers',
  title: 'Dispatchers and Context',
  summary: 'Which thread does the work? Choosing between Default, IO and Main, and switching with withContext.',
  sections: [
    {
      heading: 'Who decides on the thread?',
      html: `
        <p>A coroutine is not tied to a thread. The <b>dispatcher</b> decides where it runs, each time it starts or resumes.</p>
        <table class="tbl">
          <tr><th>Dispatcher</th><th>For</th><th>Threads</th></tr>
          <tr><td><code>Dispatchers.Default</code></td><td>calculating: sorting, reading JSON</td><td>as many as the processor has cores</td></tr>
          <tr><td><code>Dispatchers.IO</code></td><td>calls that <b>block</b>: files, old database and network libraries</td><td>up to 64 or more</td></tr>
          <tr><td><code>Dispatchers.Main</code></td><td>the screen (Android, desktop, iOS)</td><td>exactly one</td></tr>
        </table>
        <p>In your browser there is only one thread. The programs here behave the same, but do not calculate in parallel.</p>`,
      examples: [
        { noRun: true, caption: 'What it looks like on the JVM:', code: kt`
fun main() = runBlocking {
    println(Thread.currentThread().name)                 // main
    launch(Dispatchers.Default) {
        println(Thread.currentThread().name)             // DefaultDispatcher-worker-1
    }
}` }
      ]
    },
    {
      heading: 'withContext: go there and come back',
      html: `
        <p><code>withContext(dispatcher) { }</code> runs a block somewhere else, waits for it and brings the result back. The caller stays where it was. It does not start anything in parallel.</p>
        <p>The rule: <b>the function that needs a special thread switches by itself.</b> Then everybody can call it from anywhere, the screen included.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

suspend fun countWords(text: String): Int = withContext(Dispatchers.Default) {
    text.split(" ").size              // heavy work, away from the screen
}

fun main() = runBlocking {
    println("on the screen: loading")
    val n = countWords("tea or coffee or cake")
    println("on the screen: $n words")
}` }
      ]
    },
    {
      heading: 'The context: a bag of settings',
      html: `
        <p>Each coroutine has a <b>context</b>: its <code>Job</code>, its dispatcher, a name, a handler for exceptions. Children inherit it, except for the job, since they get one of their own. With <code>+</code> you combine elements, and the right one wins.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

suspend fun whoAmI() = currentCoroutineContext()[CoroutineName]?.name

fun main(): Unit = runBlocking(CoroutineName("kitchen")) {
    println(whoAmI())
    launch { println(whoAmI()) }                                 // inherited
    launch(CoroutineName("bar") + Dispatchers.Default) { println(whoAmI()) }
}` }
      ]
    },
    {
      heading: 'Two common mistakes',
      html: `
        <ul>
          <li><b>Blocking the wrong place.</b> <code>Thread.sleep</code> or an old file function on <code>Main</code> freezes the screen. On <code>Default</code> it takes away one of the few workers.</li>
          <li><b>Switching for no reason.</b> A <code>suspend</code> function of a modern library (Ktor, Room) is already safe to call from <code>Main</code>. <code>withContext(IO)</code> around it brings nothing.</li>
        </ul>
        <p>For tests, pass the dispatcher as a parameter: <code>class Repo(private val io: CoroutineDispatcher = Dispatchers.IO)</code>. With <code>limitedParallelism(n)</code> you get a dispatcher that uses at most n threads at once.</p>`,
      examples: [
        { caption: 'At most two at a time:', code: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

fun main() = runBlocking {
    val two = Dispatchers.Default.limitedParallelism(2)
    println(measureTimeMillis {
        coroutineScope {
            repeat(4) { launch(two) { delay(100) } }
        }
    })
}` }
      ],
      tip: 'Look at the result: about 100 ms, not 200. The limit counts <b>running</b> coroutines, and a suspended one is not running. To limit waiting ones, use a <code>Semaphore</code> (Lesson 7).'
    }
  ],
  exercises: [
    {
      id: 'di-repo',
      title: 'Safe for the screen',
      instructions: '<p><code>readFile</code> blocks. Make <code>Notes.first()</code> safe to call from anywhere: run the reading in the dispatcher the class was given, and return the first line in upper case.</p>',
      starter: kt`
import kotlinx.coroutines.*

fun readFile(): String = "buy tea\ncall Ben"

class Notes(private val io: CoroutineDispatcher = Dispatchers.Default) {
    suspend fun first(): String {
        return ""
    }
}

fun main() = runBlocking {
    println(Notes().first())
}`,
      hint: '= withContext(io) { readFile().lines().first().uppercase() }',
      solution: kt`
import kotlinx.coroutines.*

fun readFile(): String = "buy tea\ncall Ben"

class Notes(private val io: CoroutineDispatcher = Dispatchers.Default) {
    suspend fun first(): String = withContext(io) {
        readFile().lines().first().uppercase()
    }
}

fun main() = runBlocking {
    println(Notes().first())
}`,
      tests: kt`
class Spy : CoroutineDispatcher() { var used = 0; override fun dispatch(context: kotlin.coroutines.CoroutineContext, block: Runnable) { used++; Dispatchers.Default.dispatch(context, block) } }
test("first line") { runBlocking { assertEquals("BUY TEA", Notes().first()) } }
test("uses the given dispatcher") { val spy = Spy(); runBlocking { Notes(spy).first() }; assertTrue(spy.used > 0, "Use withContext(io).") }`
    },
    {
      id: 'di-user',
      title: 'Your own context element',
      instructions: `<p>Every log line should show who is logged in, without passing the user around. Create a class <code>UserName(val name: String)</code> that can travel in the context, and write <code>log(text)</code>, which gives <code>"[Ada] text"</code>, or <code>"[guest] text"</code> without a user.</p>
        <p>The recipe: <code>class X : AbstractCoroutineContextElement(X) { companion object Key : CoroutineContext.Key&lt;X&gt; }</code></p>`,
      starter: kt`
import kotlinx.coroutines.*
import kotlin.coroutines.*

class UserName(val name: String)

suspend fun log(text: String): String = "[guest] $text"

fun main() = runBlocking {
    println(log("opened"))
    // withContext(UserName("Ada")) { println(log("paid")) }
}`,
      hint: 'currentCoroutineContext()[UserName]?.name ?: "guest"',
      solution: kt`
import kotlinx.coroutines.*
import kotlin.coroutines.*

class UserName(val name: String) : AbstractCoroutineContextElement(UserName) {
    companion object Key : CoroutineContext.Key<UserName>
}

suspend fun log(text: String): String =
    "[\${currentCoroutineContext()[UserName]?.name ?: "guest"}] $text"

fun main() = runBlocking {
    println(log("opened"))
    withContext(UserName("Ada")) { println(log("paid")) }
}`,
      tests: kt`
test("nobody") { runBlocking { assertEquals("[guest] x", log("x")) } }
test("Ada, and her children") { runBlocking { withContext(UserName("Ada")) { assertEquals("[Ada] x", log("x")); assertEquals("[Ada] y", async { log("y") }.await()) } } }
test("the nearest one wins") { runBlocking { withContext(UserName("Ada")) { withContext(UserName("Bo")) { assertEquals("[Bo] x", log("x")) } } } }`
    }
  ],
  quiz: [
    { q: 'You sort a list with a million entries. Which dispatcher?', options: ['Main', 'IO', 'Default', 'None'], answer: 2, explain: 'Calculations belong on Default.' },
    { q: 'An old library reads a file and blocks. Which dispatcher?', options: ['Main', 'IO', 'Default', 'runBlocking'], answer: 1, explain: 'IO has many threads, because most of them just wait.' },
    { q: 'Does <code>withContext</code> run things in parallel?', options: ['Yes', 'No, it moves the work and waits for it', 'Only on IO', 'Only with async'], answer: 1, explain: 'For parallel work use async.' },
    { q: 'Who should switch the dispatcher?', options: ['Every caller', 'The function that does the blocking or heavy work', 'main', 'The framework'], answer: 1, explain: 'Then no caller can get it wrong.' }
  ]
});
