window.LESSONS.push({
  id: 'why-coroutines',
  title: 'Why Coroutines',
  summary: 'Waiting without blocking: what a thread costs, and what suspension changes.',
  sections: [
    {
      heading: 'Most programs mostly wait',
      html: `
        <p>A program asks a server for data, reads a file, waits for a click. The processor has nothing to do in the meantime. The question is what the program does while it waits.</p>
        <p>A <b>thread</b> is a worker who runs code line by line. If it waits in <code>Thread.sleep</code> or in an old network call, it is <b>blocked</b>: it does nothing, and nobody else can use it. If it is the thread that draws the screen, the app freezes. And you cannot simply have thousands of threads, because each one needs memory of its own.</p>`,
      examples: [
        { caption: 'One thread, two waits, one after the other.', code: kt`
import kotlin.system.measureTimeMillis

fun load(what: String) {
    Thread.sleep(1000)           // the thread stands still
    println("$what loaded")
}

fun main() {
    val ms = measureTimeMillis {
        load("menu")
        load("prices")
    }
    println("$ms ms")
}` }
      ],
      tip: 'Time runs on a clock of its own in this course, so you do not have to wait for the seconds to pass. The order of events and the measured times are right.'
    },
    {
      heading: 'suspend: put it aside, go on later',
      html: `
        <p>A <b>coroutine</b> is a piece of work that can be put aside. When it has to wait, it <b>suspends</b>: it remembers where it was and gives the thread back. The thread takes on other work. When the wait is over, the coroutine <b>resumes</b> at the same line with all its variables.</p>
        <p><code>delay</code> is the suspending brother of <code>sleep</code>. <code>launch</code> starts a coroutine.</p>`,
      examples: [
        { caption: 'Still one thread, and only half the time.', code: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

suspend fun load(what: String) {
    delay(1000)                  // the thread is free
    println("$what loaded")
}

fun main() {
    val ms = measureTimeMillis {
        runBlocking {
            launch { load("menu") }
            launch { load("prices") }
        }
    }
    println("$ms ms")
}` }
      ]
    },
    {
      heading: 'Only suspend can call suspend',
      html: `
        <p>A function that may suspend is marked with <code>suspend</code>. You can call it only from another suspending function or from a coroutine, since somebody must be there to put it aside. The editor shows such calls with a small arrow in the margin.</p>
        <p>Apart from that it is an ordinary function: it returns a value, throws exceptions, and works in loops and with <code>try</code>. The code reads from top to bottom, with no callbacks.</p>`,
      examples: [
        { expectError: true, code: kt`
import kotlinx.coroutines.*

suspend fun loadMenu(): List<String> {
    delay(500)
    return listOf("tea", "cake")
}

fun main() {
    println(loadMenu())
}` },
        { caption: 'main itself may suspend.', code: kt`
import kotlinx.coroutines.*

suspend fun loadMenu(): List<String> {
    delay(500)
    return listOf("tea", "cake")
}

suspend fun main() {
    for (item in loadMenu()) println(item)
}` }
      ]
    },
    {
      heading: 'Cheap enough for ten thousand',
      html: `
        <p>A suspended coroutine is just a small object. It has no thread and hardly needs memory. You can start as many as you have tasks, and do not have to manage a pool.</p>
        <p>Coroutines do not make calculations faster, though. If the processor is really busy, you need several threads, and that is what dispatchers are for (Lesson 4).</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*

fun main() = runBlocking {
    var done = 0
    List(10_000) {
        launch { delay(1000); done++ }
    }.joinAll()
    println(done)
}` }
      ],
      tip: 'The library is called <code>kotlinx.coroutines</code>. Only the word <code>suspend</code> belongs to the language itself. In a real project you add the library in the build file.'
    }
  ],
  exercises: [
    {
      id: 'wc-breakfast',
      title: 'Breakfast at the same time',
      instructions: '<p><code>breakfast</code> takes 9 seconds, because everything is made one after the other. Start the three with <code>launch</code>, so it takes only as long as the longest one.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

val table = mutableListOf<String>()

suspend fun make(what: String, seconds: Long) {
    delay(seconds * 1000)
    table += what
}

fun breakfast() = runBlocking {
    make("tea", 4)
    make("toast", 2)
    make("egg", 3)
}

fun main() {
    println(measureTimeMillis { breakfast() })
    println(table)
}`,
      hint: 'launch { make("tea", 4) } and so on.',
      solution: kt`
import kotlinx.coroutines.*
import kotlin.system.measureTimeMillis

val table = mutableListOf<String>()

suspend fun make(what: String, seconds: Long) {
    delay(seconds * 1000)
    table += what
}

fun breakfast() = runBlocking {
    launch { make("tea", 4) }
    launch { make("toast", 2) }
    launch { make("egg", 3) }
}

fun main() {
    println(measureTimeMillis { breakfast() })
    println(table)
}`,
      tests: kt`
test("the shortest is ready first") { table.clear(); breakfast(); assertEquals(listOf("toast", "egg", "tea"), table.toList()) }
test("four seconds, not nine") { val ms = measureTimeMillis { breakfast() }; assertTrue(ms in 4000..4100, "It took $ms ms.") }`
    },
    {
      id: 'wc-retry',
      title: 'Try again',
      instructions: '<p>Write the suspending function <code>retry(times, block)</code>. It calls the block. If that throws, it waits a second and tries again, at most <code>times</code> attempts in total. After the last attempt the exception goes on to the caller.</p>',
      starter: kt`
import kotlinx.coroutines.*

suspend fun <T> retry(times: Int, block: suspend () -> T): T {
    return block()
}

fun main() = runBlocking {
    var n = 0
    println(retry(3) { if (++n < 3) error("no network") else "ok after $n" })
}`,
      hint: 'repeat(times - 1) { try { return block() } catch (e: Exception) { delay(1000) } }, then return block().',
      solution: kt`
import kotlinx.coroutines.*

suspend fun <T> retry(times: Int, block: suspend () -> T): T {
    repeat(times - 1) {
        try {
            return block()
        } catch (e: Exception) {
            delay(1000)
        }
    }
    return block()
}

fun main() = runBlocking {
    var n = 0
    println(retry(3) { if (++n < 3) error("no network") else "ok after $n" })
}`,
      tests: kt`
test("third attempt works") { runBlocking { var n = 0; assertEquals(3, retry(3) { if (++n < 3) error("x") else n }) } }
test("gives up") { var n = 0; assertThrows<IllegalStateException> { runBlocking { retry(2) { n++; error("x") } } }; assertEquals(2, n) }
test("no waiting when it works") { runBlocking { var n = 0; retry(5) { n++ }; assertEquals(1, n) } }`
    }
  ],
  quiz: [
    { q: 'What happens to the thread while a coroutine is suspended in <code>delay</code>?', options: ['It sleeps', 'It is free for other work', 'It ends', 'It counts'], answer: 1, explain: 'That is the difference from Thread.sleep.' },
    { q: 'From where may you call a <code>suspend</code> function?', options: ['From anywhere', 'From a coroutine or another suspend function', 'Only from main', 'Only from a class'], answer: 1, explain: 'Somebody must be able to put the work aside.' },
    { q: 'Two coroutines each run <code>delay(1000)</code> on one thread. How long does it take in total?', options: ['2 seconds', 'About 1 second', 'It is not possible', '0 seconds'], answer: 1, explain: 'The waits overlap.' },
    { q: 'Do coroutines make a long calculation faster?', options: ['Yes, always', 'No, they save waiting. For calculations you need more threads', 'Only with delay', 'Only on phones'], answer: 1, explain: 'On one thread, two calculations still run one after the other.' }
  ]
});
