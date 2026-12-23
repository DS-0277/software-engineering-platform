window.LESSONS.push({
  id: 'exceptions',
  title: 'Exceptions',
  summary: 'Throwing, catching, cleaning up, and turning a failure into a value.',
  sections: [
    {
      heading: 'Throwing and catching',
      html: `
        <p>When a function cannot do its job, it <b>throws</b> an exception. The exception falls through the calling functions, one after the other, until a <code>catch</code> takes it. If nobody does, the program stops.</p>
        <p><code>catch</code> names the type it handles. Several are tried from top to bottom, so put the specific ones first.</p>`,
      examples: [
        { code: kt`
fun parsePrice(text: String): Int {
    val price = text.toInt()
    if (price < 0) throw IllegalArgumentException("A price cannot be negative: $price")
    return price
}

fun main() {
    for (text in listOf("12", "free", "-3")) {
        try {
            println(parsePrice(text))
        } catch (e: NumberFormatException) {
            println("not a number: $text")
        } catch (e: IllegalArgumentException) {
            println("refused: \${e.message}")
        }
    }
}` }
      ]
    },
    {
      heading: 'try is an expression',
      html: `
        <p>Like <code>if</code> and <code>when</code>, <code>try</code> has a value: the last line of the block, or of the <code>catch</code> that ran.</p>`,
      examples: [
        { code: kt`
fun main() {
    val cups = try { "many".toInt() } catch (e: NumberFormatException) { 1 }
    println(cups)

    println("many".toIntOrNull() ?: 1)    // the same, without an exception
}` }
      ],
      tip: 'Wrong input from a person is normal, not exceptional. For that, functions ending in <code>OrNull</code> are the better tool.'
    },
    {
      heading: 'finally and use',
      html: `
        <p>A <code>finally</code> block runs in every case: after success, after a catch, and even when the exception travels on. It is the place for cleaning up.</p>
        <p>For things that must be closed (files, connections), <code>use</code> does it for you. It closes the resource when the block ends, however it ends.</p>`,
      examples: [
        { code: kt`
class Tap(val name: String) : AutoCloseable {
    fun pour() = println("$name is running")
    override fun close() = println("$name is closed")
}

fun main() {
    try {
        println("open the shop")
        error("no milk")
    } catch (e: IllegalStateException) {
        println("caught: \${e.message}")
    } finally {
        println("close the shop")
    }

    Tap("water").use { it.pour() }
}` }
      ]
    },
    {
      heading: 'Checks, and the type Nothing',
      html: `
        <p>Three short helpers cover most checks. <code>require</code> is for arguments (it throws <code>IllegalArgumentException</code>), <code>check</code> for the state of an object, and <code>error</code> always throws (both <code>IllegalStateException</code>).</p>
        <p><code>throw</code> has a type too: <code>Nothing</code>, the type of something that never gives a value. A function that always throws should return <code>Nothing</code>. The compiler then knows that the lines after it cannot be reached.</p>`,
      examples: [
        { code: kt`
fun fail(message: String): Nothing = throw IllegalStateException("Café: $message")

fun pour(cups: Int, open: Boolean): String {
    require(cups > 0) { "cups must be positive, was $cups" }
    check(open) { "the café is closed" }
    return "$cups cups"
}

fun main() {
    val table: Int? = 4
    val number = table ?: fail("no table")   // Nothing fits anywhere
    println(number + 1)
    println(pour(2, open = true))
    println(runCatching { pour(0, open = true) }.exceptionOrNull()?.message)
}` }
      ]
    },
    {
      heading: 'runCatching: a failure as a value',
      html: `
        <p><code>runCatching</code> runs a block and gives you a <code>Result</code>: a success with a value, or a failure with an exception. You can pass it on and decide later.</p>
        <p>Kotlin has no <b>checked</b> exceptions. No function has to declare what it throws, and the compiler does not remind you to catch. Say it in the documentation, or return a type that shows the failure (Chapter 5).</p>`,
      examples: [
        { code: kt`
fun main() {
    val results = listOf("4", "x", "6").map { runCatching { it.toInt() } }
    for (r in results) {
        println(r.isSuccess)
    }
    println(results.sumOf { it.getOrDefault(0) })
    results[1].onFailure { println(it.message) }
}` }
      ],
      tip: '<code>runCatching</code> catches <b>everything</b>, also errors you did not think of and, in coroutines, cancellation. Use it at the edge of a program, not everywhere.'
    }
  ],
  exercises: [
    {
      id: 'ex-divide',
      title: 'A safe division',
      instructions: '<p>Complete <code>share</code>. It divides <code>amount</code> among <code>people</code>. If <code>people</code> is 0, dividing throws an <code>ArithmeticException</code>: catch it and return <code>0</code>. Use <code>try</code> as an expression.</p>',
      starter: kt`
fun share(amount: Int, people: Int): Int {
    return amount / people
}

fun main() {
    println(share(10, 2))
}`,
      hint: 'return try { amount / people } catch (e: ArithmeticException) { 0 }',
      solution: kt`
fun share(amount: Int, people: Int): Int {
    return try { amount / people } catch (e: ArithmeticException) { 0 }
}

fun main() {
    println(share(10, 2))
}`,
      tests: kt`
test("ten for two") { assertEquals(5, share(10, 2)) }
test("nobody") { assertEquals(0, share(10, 0)) }
test("uses try") { assertTrue("try" in source, "Catch the exception with try.") }`
    },
    {
      id: 'ex-require',
      title: 'Refuse bad arguments',
      instructions: '<p>Complete <code>reserve</code> with two <code>require</code> calls. <code>seats</code> must be from 1 to 8, with the message <code>"seats must be 1 to 8, was 9"</code> (and the real number). <code>name</code> must not be blank, with the message <code>"name is missing"</code>. Check the seats first.</p>',
      starter: kt`
fun reserve(name: String, seats: Int): String {
    return "$seats for $name"
}

fun main() {
    println(reserve("Ada", 4))
}`,
      hint: 'require(seats in 1..8) { "seats must be 1 to 8, was $seats" }',
      solution: kt`
fun reserve(name: String, seats: Int): String {
    require(seats in 1..8) { "seats must be 1 to 8, was $seats" }
    require(name.isNotBlank()) { "name is missing" }
    return "$seats for $name"
}

fun main() {
    println(reserve("Ada", 4))
}`,
      tests: kt`
test("a good reservation") { assertEquals("4 for Ada", reserve("Ada", 4)) }
test("too many seats") { assertEquals("seats must be 1 to 8, was 9", assertThrows<IllegalArgumentException> { reserve("Ada", 9) }.message) }
test("no name") { assertEquals("name is missing", assertThrows<IllegalArgumentException> { reserve(" ", 2) }.message) }`
    },
    {
      id: 'ex-result',
      title: 'Add up what works',
      instructions: '<p>Complete <code>report</code>. It turns every text into a number with <code>runCatching</code> and returns text such as <code>"sum 10, failed 1"</code>.</p>',
      starter: kt`
fun report(texts: List<String>): String {
    return "sum 0, failed 0"
}

fun main() {
    println(report(listOf("4", "x", "6")))
}`,
      hint: 'First a list of results with map. Then results.sumOf { it.getOrDefault(0) } and results.count { it.isFailure }.',
      solution: kt`
fun report(texts: List<String>): String {
    val results = texts.map { runCatching { it.toInt() } }
    return "sum \${results.sumOf { it.getOrDefault(0) }}, failed \${results.count { it.isFailure }}"
}

fun main() {
    println(report(listOf("4", "x", "6")))
}`,
      tests: kt`
test("one fails") { assertEquals("sum 10, failed 1", report(listOf("4", "x", "6"))) }
test("all fail") { assertEquals("sum 0, failed 2", report(listOf("", "y"))) }
test("nothing to do") { assertEquals("sum 0, failed 0", report(emptyList())) }`
    }
  ],
  quiz: [
    { q: 'When does a <code>finally</code> block run?', options: ['Only after an exception', 'Only without an exception', 'In both cases', 'Only if there is no catch'], answer: 2, explain: 'That is why it is the right place for cleaning up.' },
    { q: 'What does <code>require(x > 0)</code> throw when x is 0?', options: ['IllegalStateException', 'IllegalArgumentException', 'NullPointerException', 'Nothing'], answer: 1, explain: 'require is for arguments, check for state.' },
    { q: 'What is the type of <code>throw IllegalStateException()</code>?', options: ['Unit', 'Exception', 'Nothing', 'Any'], answer: 2, explain: 'It never produces a value, so it can stand wherever a value is expected.' },
    { q: 'Must you catch or declare exceptions in Kotlin?', options: ['Yes, all of them', 'Only IOException', 'No, there are no checked exceptions', 'Only in main'], answer: 2, explain: 'So document what your functions throw, or return a type that shows the failure.' }
  ],
  project: {
    id: 'ex-calculator',
    title: 'Project: A calculator that never crashes',
    instructions: `<p>Write <code>calculate(line: String): String</code>. It gets a line such as <code>"12 / 4"</code>, with a number, an operator and a number separated by single spaces, and returns the answer as text.</p>
      <ol>
        <li>Support <code>+</code>, <code>-</code>, <code>*</code> and <code>/</code> on whole numbers. <code>"12 / 4"</code> gives <code>"3"</code>.</li>
        <li>If there are not exactly three parts: <code>"error: write it like 2 + 3"</code>.</li>
        <li>If one side is not a number: <code>"error: not a number"</code>.</li>
        <li>Dividing by zero: <code>"error: division by zero"</code>.</li>
        <li>Any other operator, such as <code>^</code>: <code>"error: unknown operator ^"</code>.</li>
      </ol>`,
    starter: kt`
fun calculate(line: String): String {
    val parts = line.split(" ")
    return "error: write it like 2 + 3"
}

fun main() {
    for (line in listOf("12 / 4", "2 + x", "5 / 0", "2 ^ 3", "7")) println(calculate(line))
}`,
    hint: 'toIntOrNull() gives null for text that is not a number: val a = parts[0].toIntOrNull() ?: return "error: not a number". Then a when over the operator.',
    solution: kt`
fun calculate(line: String): String {
    val parts = line.split(" ")
    if (parts.size != 3) return "error: write it like 2 + 3"
    val a = parts[0].toIntOrNull() ?: return "error: not a number"
    val b = parts[2].toIntOrNull() ?: return "error: not a number"
    return when (parts[1]) {
        "+" -> "\${a + b}"
        "-" -> "\${a - b}"
        "*" -> "\${a * b}"
        "/" -> if (b == 0) "error: division by zero" else "\${a / b}"
        else -> "error: unknown operator \${parts[1]}"
    }
}

fun main() {
    for (line in listOf("12 / 4", "2 + x", "5 / 0", "2 ^ 3", "7")) println(calculate(line))
}`,
    tests: kt`
test("the four operators") { assertEquals(listOf("5", "-1", "6", "3"), listOf("2 + 3", "2 - 3", "2 * 3", "12 / 4").map { calculate(it) }) }
test("too few parts") { assertEquals("error: write it like 2 + 3", calculate("7")) }
test("too many parts") { assertEquals("error: write it like 2 + 3", calculate("1 + 2 + 3")) }
test("not a number") { assertEquals("error: not a number", calculate("2 + x")) }
test("division by zero") { assertEquals("error: division by zero", calculate("5 / 0")) }
test("unknown operator") { assertEquals("error: unknown operator ^", calculate("2 ^ 3")) }`
  }
});
