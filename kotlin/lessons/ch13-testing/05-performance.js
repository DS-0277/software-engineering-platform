window.LESSONS.push({
  id: 'performance',
  title: 'Performance',
  summary: 'Where objects are created without your noticing, when it matters, and how to measure honestly.',
  sections: [
    {
      heading: 'First measure, then change',
      html: `
        <p>Most programs are slow in one or two places, and rarely where you think. A profiler shows them (in IntelliJ IDEA: <b>Run with Profiler</b>). Change these places, measure again, and leave the rest as readable as it is.</p>
        <p>A quick <code>measureTime</code> around a loop misleads on the JVM: the first rounds are slow because the JIT compiler has not started yet, and code whose result nobody uses may be removed. For small pieces there is <code>kotlinx-benchmark</code>, which warms up and repeats.</p>`,
      examples: [
        { noRun: true, code: kt`
@State(Scope.Benchmark)
class SumBenchmark {
    private val numbers = List(100_000) { it }

    @Benchmark fun list() = numbers.map { it * 2 }.filter { it % 3 == 0 }.sum()
    @Benchmark fun sequence() = numbers.asSequence().map { it * 2 }.filter { it % 3 == 0 }.sum()
}` }
      ]
    },
    {
      heading: 'Boxing: a number in a parcel',
      html: `
        <p>An <code>Int</code> is normally a bare number: 4 bytes, no object. But a <code>List&lt;Int&gt;</code> can hold only objects, so each number is packed into a parcel, a <b>box</b>. The same happens with <code>Int?</code> and with generics. For a million numbers that costs time and memory. <code>IntArray</code> holds bare numbers.</p>
        <p>For a list of twenty prices, none of this matters.</p>
        <table class="tbl">
          <tr><th>Bare numbers</th><th>In boxes</th></tr>
          <tr><td><code>Int</code></td><td><code>Int?</code></td></tr>
          <tr><td><code>IntArray</code></td><td><code>Array&lt;Int&gt;</code>, <code>List&lt;Int&gt;</code></td></tr>
          <tr><td><code>numbers.sumOf { it.price }</code></td><td><code>numbers.map { it.price }.sum()</code></td></tr>
          <tr><td>a value class as a parameter</td><td>a value class in a list or as <code>T?</code></td></tr>
        </table>`
    },
    {
      heading: 'Lambdas: free or not?',
      html: `
        <p>A lambda is an object. If it uses variables from outside, a new one is created each time the line runs. An <code>inline</code> function avoids this: its body and the lambda are copied to the place of the call. All of <code>map</code>, <code>filter</code>, <code>forEach</code>, <code>let</code> and <code>also</code> are inline, so they cost no more than a loop. Sequences and flows store their lambdas and therefore cannot be inline.</p>
        <p>Should you mark your own functions <code>inline</code>? Only if they take a lambda and are called very often. For all others the compiler warns that it brings nothing.</p>`
    },
    {
      heading: 'List or sequence?',
      html: `
        <p>Each step on a list builds a new list. A sequence passes one element at a time through all steps, and stops as soon as it has enough. Count the work:</p>`,
      examples: [
        { code: kt`
fun main() {
    var work = 0
    val numbers = 1..10_000

    numbers.map { work++; it * 2 }.filter { work++; it % 3 == 0 }.first()
        .also { println("list:     $it, $work steps") }

    work = 0
    numbers.asSequence().map { work++; it * 2 }.filter { work++; it % 3 == 0 }.first()
        .also { println("sequence: $it, $work steps") }
}` }
      ]
    },
    {
      heading: 'The usual suspects',
      html: `
        <ul>
          <li><b>Text in a loop:</b> <code>text += line</code> copies the whole text each time. Use <code>buildString</code> or <code>joinToString</code>.</li>
          <li><b>Searching in a list:</b> <code>x in list</code> looks at every element. For many questions make a <code>toSet()</code> first.</li>
          <li><b>The same work again:</b> <code>val regex = Regex("…")</code> inside a function that is called a million times. Move it out.</li>
          <li><b>One query per row:</b> a loop that asks the database for each element. This costs more than everything above together.</li>
        </ul>`,
      examples: [
        { code: kt`
class Probe(val id: Int) {
    override fun equals(other: Any?): Boolean { compared++; return other is Probe && other.id == id }
    override fun hashCode() = id
    companion object { var compared = 0 }
}

fun main() {
    val known = List(1000) { Probe(it) }
    val asked = List(1000) { Probe(it) }

    println(asked.count { it in known })
    println("list: \${Probe.compared} comparisons")

    Probe.compared = 0
    val set = known.toSet()
    println(asked.count { it in set })
    println("set:  \${Probe.compared} comparisons")
}` }
      ],
      tip: 'Clear code first. It is easier to make clear code fast than to make fast code clear.'
    }
  ],
  exercises: [
    {
      id: 'pf-duplicates',
      title: 'From 50 million to 10 thousand',
      instructions: '<p><code>firstDuplicate</code> returns the first element that has appeared before, or <code>null</code>. It compares every element with all before it. Rewrite it so that it goes through the list once. It must also stop as soon as it knows the answer.</p>',
      starter: kt`
fun <T> firstDuplicate(items: Iterable<T>): T? {
    val list = items.toList()
    for (i in list.indices)
        for (j in 0 until i)
            if (list[i] == list[j]) return list[i]
    return null
}

fun main() {
    println(firstDuplicate(listOf(3, 1, 4, 1, 5, 3)))
}`,
      hint: 'A HashSet: add returns false if the element was there already. return items.firstOrNull { !seen.add(it) }',
      solution: kt`
fun <T> firstDuplicate(items: Iterable<T>): T? {
    val seen = HashSet<T>()
    return items.firstOrNull { !seen.add(it) }
}

fun main() {
    println(firstDuplicate(listOf(3, 1, 4, 1, 5, 3)))
}`,
      tests: kt`
var n = 0
class P(val id: Int) { override fun equals(other: Any?): Boolean { n++; return other is P && other.id == id }; override fun hashCode() = id }
test("finds the first") { assertEquals(1, firstDuplicate(listOf(3, 1, 4, 1, 5, 3))); assertEquals("a", firstDuplicate(listOf("a", "a"))) }
test("none") { assertEquals(null, firstDuplicate(listOf(1, 2, 3))); assertEquals(null, firstDuplicate(emptyList<Int>())) }
test("few comparisons") { n = 0; assertEquals(null, firstDuplicate(List(500) { P(it) })); assertTrue(n < 5000, "It needed " + n + " comparisons for 500 elements.") }
test("stops early") { var read = 0; firstDuplicate(Iterable { generateSequence { read++; 7 }.take(1000).iterator() }); assertTrue(read <= 3, "It read " + read + " elements, but 2 are enough.") }`
    },
    {
      id: 'pf-cache',
      title: 'Remember the answer',
      instructions: '<p>Write <code>memoize(limit, compute)</code>: it returns a function that calls <code>compute</code> only once for each argument and then gives the stored result. It stores at most <code>limit</code> results. If a new one does not fit, the one that has not been <b>used</b> for the longest time goes.</p>',
      starter: kt`
fun <K, V> memoize(limit: Int, compute: (K) -> V): (K) -> V = compute

fun main() {
    val square = memoize<Int, Int>(100) { println("calculating $it"); it * it }
    println(square(12))
    println(square(12))
}`,
      hint: 'A LinkedHashMap keeps the order. When a key is used: remove it and put it in again, so it stands at the end. If the size is over the limit, remove cache.keys.first().',
      solution: kt`
fun <K, V> memoize(limit: Int, compute: (K) -> V): (K) -> V {
    val cache = LinkedHashMap<K, V>()
    return { key ->
        val value = if (key in cache) cache.getValue(key) else compute(key)
        cache.remove(key)
        cache[key] = value                       // now at the end: used last
        if (cache.size > limit) cache.remove(cache.keys.first())
        value
    }
}

fun main() {
    val square = memoize<Int, Int>(100) { println("calculating $it"); it * it }
    println(square(12))
    println(square(12))
}`,
      tests: kt`
test("calculates once") { var n = 0; val f = memoize<Int, Int>(10) { n++; it * it }; assertEquals(144, f(12)); assertEquals(144, f(12)); assertEquals(9, f(3)); assertEquals(2, n) }
test("null is a result too") { var n = 0; val f = memoize<String, Int?>(10) { n++; it.toIntOrNull() }; f("x"); assertEquals(null, f("x")); assertEquals(1, n) }
test("drops the one not used for longest") { val log = mutableListOf<Int>(); val f = memoize<Int, Int>(2) { log += it; it }; f(1); f(2); f(1); f(3); f(1); f(2); assertEquals(listOf(1, 2, 3, 2), log.toList()) }`
    }
  ],
  quiz: [
    { q: 'Which of these holds bare numbers without boxes?', options: ['<code>List&lt;Int&gt;</code>', '<code>IntArray</code>', '<code>Array&lt;Int&gt;</code>', '<code>MutableList&lt;Int&gt;</code>'], answer: 1, explain: 'Generic types can hold only objects.' },
    { q: 'Does <code>list.forEach { }</code> create an object for the lambda?', options: ['Always', 'No, forEach is inline', 'Only for long lists', 'Only the first time'], answer: 1, explain: 'It compiles to a plain loop.' },
    { q: 'What do you do first if a program is slow?', options: ['Replace lists by arrays', 'Measure where the time goes', 'Mark all functions inline', 'Use more threads'], answer: 1, explain: 'Without a measurement you change the wrong place.' },
    { q: 'When is a sequence worth it?', options: ['Always', 'With large data and several steps, or when you stop early', 'For lists with three elements', 'Never'], answer: 1, explain: 'For small lists, the overhead of a sequence is larger than its gain.' }
  ],
  project: {
    id: 'pf-runner',
    title: 'Project: Your own test library',
    instructions: `<p>Build a small test library with a builder, as in Chapter 9:</p>
      <ol>
        <li><code>suite("name") { }</code> returns a <code>Suite</code>. Inside: <code>test("name") { }</code>, <code>before { }</code> and nested <code>group("name") { }</code>.</li>
        <li><code>before</code> runs in front of <b>every</b> test of its group and of the groups inside it, the outer one first.</li>
        <li><code>run()</code> returns a list of <code>Result(name, error)</code> in the order of writing. The full name joins the groups: <code>cart &gt; discount &gt; ten guests</code>. The suite's own name comes first. <code>error</code> is <code>null</code>, or the message of the exception (or its class name if it has none).</li>
        <li>A failing test must not stop the others. Every exception counts as a failure, including an <code>AssertionError</code>.</li>
        <li>The infix function <code>shouldBe</code> throws an <code>AssertionError</code>: <code>expected 5 but was 4</code>.</li>
        <li><code>report()</code> on the list of results gives lines such as <code>ok    cart &gt; empty</code> and <code>FAIL  cart &gt; sum: expected 5 but was 4</code>, and at the end <code>1 passed, 1 failed</code>.</li>
      </ol>`,
    starter: kt`
data class Result(val name: String, val error: String?)

class Suite(val name: String) {
    fun test(name: String, body: () -> Unit) {}
    fun before(body: () -> Unit) {}
    fun group(name: String, build: Suite.() -> Unit) {}
    fun run(): List<Result> = emptyList()
}

fun suite(name: String, build: Suite.() -> Unit): Suite = Suite(name).apply(build)

infix fun <T> T.shouldBe(expected: T) {}

fun List<Result>.report(): String = ""

fun main() {
    val results = suite("cart") {
        var items = emptyList<Int>()
        before { items = listOf(2, 3) }
        test("sum") { items.sum() shouldBe 5 }
        group("discount") {
            before { items = items + 10 }
            test("applies") { items.sum() shouldBe 14 }
        }
    }.run()
    println(results.report())
}`,
    hint: 'Keep one list of steps in writing order: private val parts = mutableListOf<(prefix, befores) -> List<Result>>(). A test adds a function that runs all befores and its body; a group adds one that calls the inner run with a longer prefix and befores + its own.',
    solution: kt`
data class Result(val name: String, val error: String?)

class Suite(val name: String) {
    private val setup = mutableListOf<() -> Unit>()
    private val parts = mutableListOf<(String, List<() -> Unit>) -> List<Result>>()

    fun before(body: () -> Unit) { setup += body }

    fun test(name: String, body: () -> Unit) {
        parts += { prefix, befores ->
            val error = try {
                befores.forEach { it() }
                body()
                null
            } catch (e: Throwable) {
                e.message ?: e::class.simpleName ?: "failed"
            }
            listOf(Result("$prefix > $name", error))
        }
    }

    fun group(name: String, build: Suite.() -> Unit) {
        val inner = Suite(name).apply(build)
        parts += { prefix, befores -> inner.run("$prefix > $name", befores) }
    }

    private fun run(prefix: String, outer: List<() -> Unit>): List<Result> =
        parts.flatMap { part -> part(prefix, outer + setup) }

    fun run(): List<Result> = run(name, emptyList())
}

fun suite(name: String, build: Suite.() -> Unit): Suite = Suite(name).apply(build)

infix fun <T> T.shouldBe(expected: T) {
    if (this != expected) throw AssertionError("expected $expected but was $this")
}

fun List<Result>.report(): String {
    val lines = map { if (it.error == null) "ok    \${it.name}" else "FAIL  \${it.name}: \${it.error}" }
    val failed = count { it.error != null }
    return (lines + "\${size - failed} passed, $failed failed").joinToString("\n")
}

fun main() {
    val results = suite("cart") {
        var items = emptyList<Int>()
        before { items = listOf(2, 3) }
        test("sum") { items.sum() shouldBe 5 }
        group("discount") {
            before { items = items + 10 }
            test("applies") { items.sum() shouldBe 14 }
        }
    }.run()
    println(results.report())
}`,
    tests: kt`
test("shouldBe") { 4 shouldBe 4; assertEquals("expected 5 but was 4", assertThrows<AssertionError> { 4 shouldBe 5 }.message) }
test("runs all, in order") { val r = suite("s") { test("a") { 1 shouldBe 2 }; test("b") { }; test("c") { throw IllegalStateException() } }.run(); assertEquals(listOf(Result("s > a", "expected 2 but was 1"), Result("s > b", null), Result("s > c", "IllegalStateException")), r) }
test("groups and order") { val r = suite("s") { test("a") {}; group("g") { test("b") {}; group("h") { test("c") {} } }; test("d") {} }.run(); assertEquals(listOf("s > a", "s > g > b", "s > g > h > c", "s > d"), r.map { it.name }) }
test("before runs for each test, the outer one first") { val log = mutableListOf<String>(); suite("s") { before { log += "1" }; test("a") { log += "a" }; group("g") { before { log += "2" }; test("b") { log += "b" }; test("c") { log += "c" } }; test("d") { log += "d" } }.run(); assertEquals("1a12b12c1d", log.joinToString("")) }
test("report") { assertEquals("ok    s > a\nFAIL  s > b: no\n1 passed, 1 failed", listOf(Result("s > a", null), Result("s > b", "no")).report()) }`
  }
});
