window.LESSONS.push({
  id: 'kt-interview',
  title: 'Kotlin Interview Questions',
  summary: 'What is asked at each level, how a good answer sounds, and three tasks as they are given in interviews.',
  sections: [
    {
      heading: 'What they want to know',
      html: `
        <p>Nobody asks you for the list of all keywords. The interviewer wants to find out three things: do you <b>use</b> the language or only translate Java? Do you know <b>why</b> a feature exists? And do you know where it <b>hurts</b>?</p>
        <p>General topics such as sorting, trees or designing large systems are asked as well, but not here. This chapter is about Kotlin only.</p>`
    },
    {
      heading: 'A good answer has four parts',
      html: `
        <table class="tbl">
          <tr><th>Part</th><th>Example: "What is a data class?"</th></tr>
          <tr><td>1. The point</td><td>A class for values: the compiler writes <code>equals</code>, <code>hashCode</code>, <code>toString</code>, <code>copy</code> and <code>componentN</code>.</td></tr>
          <tr><td>2. What for</td><td>For data that is compared by content: results, states, keys in a map.</td></tr>
          <tr><td>3. The limit</td><td>Only properties in the constructor count. <code>copy</code> is shallow. With an array inside, <code>==</code> compares the reference.</td></tr>
          <tr><td>4. From experience</td><td>"In our project we had a mutable list in one, and two screens changed the same state."</td></tr>
        </table>
        <p>Part 3 is what separates a learned answer from an experienced one.</p>`
    },
    {
      heading: 'The classics, and their traps',
      html: `
        <p>Some questions come up almost always. Try to answer the questions in the card box aloud before you turn them over. Aloud matters: you notice only while speaking what is still missing.</p>`,
      tip: 'If you do not know something, say what you do know and how you would find out. "I would write a small test and look" is a good answer. A guess that sounds certain is not.'
    },
    {
      heading: 'When you have to write code',
      html: `
        <p>First repeat the task in your own words and ask about the borders: empty input, null, duplicates, several threads. Then write the simplest thing that works, and say what you would improve. Finally go through an example by hand.</p>
        <p>The interviewer looks for idiomatic Kotlin: <code>val</code>, expressions, functions of the standard library, no <code>!!</code>. Here is the same function twice:</p>`,
      examples: [
        { code: kt`
// Java, translated
fun longest1(words: List<String>?): String? {
    var result: String? = null
    if (words != null) {
        for (i in 0 until words.size) {
            if (result == null || words[i].length > result!!.length) {
                result = words[i]
            }
        }
    }
    return result
}

// Kotlin
fun longest2(words: List<String>): String? = words.maxByOrNull { it.length }

fun main() {
    val words = listOf("tea", "latte", "mocha")
    println(longest1(words) == longest2(words))
}`, warns: true }
      ]
    },
    {
      heading: 'Your questions to them',
      html: `
        <p>At the end they ask whether you have questions. Good ones show how you work: Which Kotlin version are you on? How do you test coroutines? Is there still Java, and who decides what gets converted? How do you handle errors between layers?</p>`
    }
  ],
  exercises: [
    {
      id: 'iv-lru',
      title: 'Task: a cache with a limit',
      instructions: `<p>A classic. Write <code>LruCache&lt;K, V&gt;(limit)</code>. When there are more than <code>limit</code> entries, the one that has not been used for the longest time is removed. Both reading and writing count as use.</p>
        <ul>
          <li><code>cache[key]</code> gives the value or <code>null</code>, <code>cache[key] = value</code> stores it.</li>
          <li><code>size</code>, and <code>keys()</code>: from the oldest use to the newest.</li>
          <li>A limit below 1 is an <code>IllegalArgumentException</code>.</li>
        </ul>
        <p>Every operation should take the same short time, no matter how large the cache is.</p>`,
      starter: kt`
class LruCache<K : Any, V : Any>(private val limit: Int) {
}

fun main() {
    // val cache = LruCache<String, Int>(2)
    // cache["a"] = 1; cache["b"] = 2
    // cache["a"]            // used, so "b" is now the oldest
    // cache["c"] = 3
    // println(cache.keys())
}`,
      hint: 'A LinkedHashMap remembers the order of insertion. If you remove an entry and insert it again, it moves to the end. The oldest: map.keys.first().',
      solution: kt`
class LruCache<K : Any, V : Any>(private val limit: Int) {
    init { require(limit >= 1) { "limit must be at least 1" } }

    private val map = LinkedHashMap<K, V>()
    val size get() = map.size

    operator fun get(key: K): V? {
        val value = map.remove(key) ?: return null
        map[key] = value                    // now it is the newest
        return value
    }

    operator fun set(key: K, value: V) {
        map.remove(key)
        map[key] = value
        if (map.size > limit) map.remove(map.keys.first())
    }

    fun keys(): List<K> = map.keys.toList()
}

fun main() {
    val cache = LruCache<String, Int>(2)
    cache["a"] = 1; cache["b"] = 2
    cache["a"]
    cache["c"] = 3
    println(cache.keys())
}`,
      tests: kt`
test("store and read") { val c = LruCache<String, Int>(2); c["a"] = 1; c["a"] = 2; assertEquals(2, c["a"]); assertEquals(null, c["x"]); assertEquals(1, c.size) }
test("the oldest goes") { val c = LruCache<Int, Int>(2); c[1] = 1; c[2] = 2; c[3] = 3; assertEquals(listOf(2, 3), c.keys()); assertEquals(null, c[1]) }
test("reading counts as use") { val c = LruCache<Int, Int>(2); c[1] = 1; c[2] = 2; val x = c[1]; c[3] = 3; assertEquals(1, x); assertEquals(listOf(1, 3), c.keys()) }
test("writing again counts as use") { val c = LruCache<Int, Int>(2); c[1] = 1; c[2] = 2; c[1] = 9; c[3] = 3; assertEquals(listOf(1, 3), c.keys()) }
test("a miss changes nothing") { val c = LruCache<Int, Int>(2); c[1] = 1; c[2] = 2; val x = c[7]; assertEquals(null, x); assertEquals(listOf(1, 2), c.keys()) }
test("limit") { assertThrows<IllegalArgumentException> { LruCache<Int, Int>(0) } }`
    },
    {
      id: 'iv-swallow',
      title: 'Task: find the mistake in the coroutine',
      instructions: `<p>"This function should turn every error into <code>null</code>. Since we have it, our screens no longer stop when they are closed. Why?"</p>
        <p>Repair <code>orNull</code>. Ordinary exceptions still become <code>null</code>. A cancellation must get through. But careful with timeouts: if a <code>withTimeout</code> <b>inside the block</b> runs out, that is an ordinary failure, and the answer is <code>null</code>.</p>`,
      starter: kt`
import kotlinx.coroutines.*

suspend fun <T> orNull(block: suspend () -> T): T? =
    try {
        block()
    } catch (e: Exception) {
        null
    }

fun main(): Unit = runBlocking {
    val job = launch {
        while (true) {
            orNull { delay(1000) }
            println("still here, active = $isActive")
            if (!isActive) break
        }
    }
    delay(1500)
    job.cancelAndJoin()
}`,
      hint: 'CancellationException is an Exception, so it is swallowed here. TimeoutCancellationException is one of its subclasses. The question that decides: is my own coroutine still active? currentCoroutineContext().ensureActive() throws if not.',
      solution: kt`
import kotlinx.coroutines.*

suspend fun <T> orNull(block: suspend () -> T): T? =
    try {
        block()
    } catch (e: TimeoutCancellationException) {
        currentCoroutineContext().ensureActive()     // was it our own end, or only the block's?
        null
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        null
    }

fun main(): Unit = runBlocking {
    val job = launch {
        while (true) {
            orNull { delay(1000) }
            println("still here, active = $isActive")
            if (!isActive) break
        }
    }
    delay(1500)
    job.cancelAndJoin()
}`,
      tests: kt`
test("values and errors") { runTest { assertEquals(5, orNull { 5 }); assertEquals(null, orNull<Int> { error("no") }) } }
test("a cancellation gets through") { var after = false; runTest { val j = launch { orNull { delay(1000) }; after = true }; delay(10); j.cancel(); j.join() }; assertFalse(after, "The coroutine went on after it had been cancelled.") }
test("a timeout inside is a failure") { runTest { assertEquals(null, orNull { withTimeout(10) { delay(100); 1 } }); assertEquals(10, currentTime) } }
test("a timeout around it is a cancellation") { var after = false; runTest { withTimeoutOrNull(10) { orNull { delay(100) }; after = true } }; assertFalse(after) }`
    },
    {
      id: 'iv-chunk',
      title: 'Task: groups of neighbours',
      instructions: `<p>Write the extension <code>chunkWhile</code> for any <code>Iterable&lt;T&gt;</code>. It puts neighbours into the same group as long as <code>same(previous, next)</code> is <code>true</code>.</p>
        <p><code>listOf(1, 2, 3, 7, 8, 10).chunkWhile { a, b -&gt; b == a + 1 }</code> gives <code>[[1, 2, 3], [7, 8], [10]]</code>.</p>
        <p>Follow-up question of the interviewer: then use it for <code>ranges(days)</code>, which writes sorted numbers as text: <code>1-3, 7-8, 10</code>.</p>`,
      starter: kt`
fun ranges(days: List<Int>): String = days.joinToString()

fun main() {
    println(ranges(listOf(1, 2, 3, 7, 8, 10)))
}`,
      hint: 'Go through the elements with a MutableList<MutableList<T>>. If the last group exists and same(group.last(), item) is true, add to it, otherwise begin a new one. A lambda that is only called may be inline.',
      solution: kt`
inline fun <T> Iterable<T>.chunkWhile(same: (previous: T, next: T) -> Boolean): List<List<T>> {
    val groups = mutableListOf<MutableList<T>>()
    for (item in this) {
        val group = groups.lastOrNull()
        if (group != null && same(group.last(), item)) group += item
        else groups += mutableListOf(item)
    }
    return groups
}

fun ranges(days: List<Int>): String = days
    .chunkWhile { a, b -> b == a + 1 }
    .joinToString { if (it.size == 1) "\${it.first()}" else "\${it.first()}-\${it.last()}" }

fun main() {
    println(ranges(listOf(1, 2, 3, 7, 8, 10)))
}`,
      tests: kt`
test("the example") { assertEquals(listOf(listOf(1, 2, 3), listOf(7, 8), listOf(10)), listOf(1, 2, 3, 7, 8, 10).chunkWhile { a, b -> b == a + 1 }) }
test("empty and single") { assertEquals(emptyList<List<Int>>(), emptyList<Int>().chunkWhile { _, _ -> true }); assertEquals(listOf(listOf("a")), listOf("a").chunkWhile { _, _ -> true }) }
test("any type, any Iterable, null too") { assertEquals(listOf(listOf("a", "ab"), listOf("b")), setOf("a", "ab", "b").chunkWhile { a, b -> a[0] == b[0] }); assertEquals(listOf(listOf(null, null), listOf(1)), listOf(null, null, 1).chunkWhile { a, b -> a == b }) }
test("ranges") { assertEquals("1-3, 7-8, 10", ranges(listOf(1, 2, 3, 7, 8, 10))); assertEquals("", ranges(emptyList())); assertEquals("5", ranges(listOf(5))) }`
    }
  ],
  quiz: [
    { q: '"What is the difference between <code>val</code> and immutable?" Which answer is best?', options: ['There is none', '<code>val</code> fixes the reference. The object behind it may still change', '<code>val</code> is for constants only', '<code>val</code> makes the object read-only'], answer: 1, explain: 'val list = mutableListOf(1) can still grow.' },
    { q: '"<code>launch</code> or <code>async</code>?"', options: ['async is faster', 'launch returns a Job without a result, async a Deferred with one', 'launch blocks', 'They are the same'], answer: 1, explain: 'And a sentence about exceptions makes the answer complete.' },
    { q: 'You do not know the answer to a question. What makes the best impression?', options: ['Silence', 'Saying what you know, and how you would find out the rest', 'A confident guess', 'Changing the topic'], answer: 1, explain: 'That is what the work is like, too.' },
    { q: 'What do you do first when you get a coding task?', options: ['Write quickly', 'Repeat it and ask about the borders', 'Optimise', 'Write the tests of the interviewer'], answer: 1, explain: 'Half of all wrong solutions solve another task.' }
  ]
});
