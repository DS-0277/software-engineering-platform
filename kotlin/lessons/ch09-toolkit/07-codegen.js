window.LESSONS.push({
  id: 'code-generation',
  title: 'Code Generation and Compiler Plugins',
  summary: 'How @Serializable, @Composable and friends work: code that is written while your code is compiled.',
  sections: [
    {
      heading: 'Let the compiler write it',
      html: `
        <p>Turning a class into JSON is always the same work: name, colon, value, for each property. You can write it by hand for each class (boring), look up the properties with reflection (slow, JVM only), or let somebody write the code <b>while compiling</b>. The last one is fast, safe and works on every platform.</p>
        <p>You know one example already: <code>data class</code>. The compiler writes <code>equals</code>, <code>copy</code> and <code>toString</code> for you.</p>`,
      examples: [
        { caption: 'By hand. This is what a generator would write for you.', code: kt`
data class Drink(val name: String, val price: Int)

fun Drink.toJson() = """{"name":"$name","price":$price}"""

fun main() {
    println(Drink("tea", 2).toJson())
}` }
      ]
    },
    {
      heading: 'KSP: new files from annotations',
      html: `
        <p><b>KSP</b> (Kotlin Symbol Processing) is a tool that reads your classes and annotations while they are compiled, and writes <b>new files</b>. It cannot change your code. Libraries such as Room (databases) and Moshi (JSON) use it. The generated files are in the <code>build</code> folder, and you can read them like any other code.</p>
        <p>In older projects you may find <code>kapt</code>, its slower predecessor.</p>`,
      examples: [
        { noRun: true, caption: 'You write an interface, KSP writes the class:', code: kt`
@Dao
interface DrinkDao {
    @Query("SELECT * FROM drinks WHERE price < :max")
    suspend fun cheaperThan(max: Int): List<Drink>
}

// build/generated/ksp/.../DrinkDao_Impl.kt
class DrinkDao_Impl(private val db: RoomDatabase) : DrinkDao {
    override suspend fun cheaperThan(max: Int): List<Drink> { /* 30 lines of database code */ }
}` }
      ]
    },
    {
      heading: 'Compiler plugins: change the code itself',
      html: `
        <p>A <b>compiler plugin</b> goes further. It works inside the compiler and may change classes while they are translated. You switch it on in the build file. The well-known ones:</p>
        <table class="tbl">
          <tr><th>Plugin</th><th>What it does</th></tr>
          <tr><td>serialization</td><td>gives <code>@Serializable</code> classes a serializer (Chapter 12)</td></tr>
          <tr><td>Compose</td><td>turns <code>@Composable</code> functions into parts of a screen that update themselves (Chapter 14)</td></tr>
          <tr><td>all-open</td><td>makes classes <code>open</code> for Spring</td></tr>
          <tr><td>no-arg</td><td>adds an empty constructor for database libraries</td></tr>
          <tr><td>power-assert</td><td>shows all values in a failed check</td></tr>
        </table>`,
      examples: [
        { noRun: true, lang: 'kotlin', caption: 'build.gradle.kts', code: kt`
plugins {
    kotlin("jvm") version "2.5.0"
    kotlin("plugin.serialization") version "2.5.0"
    kotlin("plugin.power-assert") version "2.5.0"
    id("com.google.devtools.ksp") version "..."
}` }
      ]
    },
    {
      heading: 'Which one when?',
      html: `
        <table class="tbl">
          <tr><th></th><th>Works</th><th>Can</th><th>Watch out for</th></tr>
          <tr><td>Reflection</td><td>while running</td><td>look and call</td><td>slow start, JVM only</td></tr>
          <tr><td>KSP</td><td>while compiling</td><td>write new files</td><td>longer builds</td></tr>
          <tr><td>Compiler plugin</td><td>inside the compiler</td><td>change your classes</td><td>must fit the exact Kotlin version</td></tr>
        </table>
        <p>You will nearly always be a user of these tools, not their author. But knowing which one is at work helps when something fails: a red reference to a <code>..._Impl</code> class usually means that the generator has not run yet. Build once.</p>`,
      examples: [
        { caption: 'The idea of a generator, in ten lines: text in, code out.', code: kt`
fun generate(name: String, fields: Map<String, String>): String = buildString {
    appendLine("fun $name.toJson() = buildString {")
    fields.entries.forEachIndexed { i, (field, type) ->
        val value = if (type == "String") "\\\"$$field\\\"" else "$$field"
        appendLine("    append(\"\${if (i == 0) "{" else ","}\\\"$field\\\":$value\")")
    }
    appendLine("    append(\"}\")")
    append("}")
}

fun main() {
    println(generate("Drink", mapOf("name" to "String", "price" to "Int")))
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'cg-builder',
      title: 'Write a generator',
      instructions: `<p>Complete <code>generateTestData</code>. For a class name and its fields it writes a function that creates an example object. For <code>("User", mapOf("name" to "String", "age" to "Int"))</code>:</p>
        <pre class="code">fun testUser(name: String = "name", age: Int = 0) = User(name, age)</pre>
        <p>The default for a <code>String</code> is the field name in quotes, for an <code>Int</code> 0, for a <code>Boolean</code> <code>false</code>. For other types throw an <code>IllegalArgumentException</code>.</p>`,
      starter: kt`
fun generateTestData(name: String, fields: Map<String, String>): String {
    return ""
}

fun main() {
    println(generateTestData("User", mapOf("name" to "String", "age" to "Int")))
}`,
      hint: 'Build params with fields.entries.joinToString { (f, type) -> "$f: $type = ${default(f, type)}" } and use fields.keys.joinToString() for the call.',
      solution: kt`
fun default(field: String, type: String): String = when (type) {
    "String" -> "\"$field\""
    "Int" -> "0"
    "Boolean" -> "false"
    else -> throw IllegalArgumentException("no default for $type")
}

fun generateTestData(name: String, fields: Map<String, String>): String {
    val params = fields.entries.joinToString { (field, type) -> "$field: $type = \${default(field, type)}" }
    return "fun test$name($params) = $name(\${fields.keys.joinToString()})"
}

fun main() {
    println(generateTestData("User", mapOf("name" to "String", "age" to "Int")))
}`,
      tests: kt`
test("two fields") { assertEquals("fun testUser(name: String = \"name\", age: Int = 0) = User(name, age)", generateTestData("User", mapOf("name" to "String", "age" to "Int"))) }
test("a Boolean") { assertEquals("fun testLamp(on: Boolean = false) = Lamp(on)", generateTestData("Lamp", mapOf("on" to "Boolean"))) }
test("unknown type") { assertThrows<IllegalArgumentException> { generateTestData("X", mapOf("d" to "Date")) } }`
    },
    {
      id: 'cg-power',
      title: 'A helpful check',
      instructions: '<p>The power-assert plugin shows the values in a failed check. Write a small version by hand: <code>explain("a + b == c", "a" to 1, "b" to 2, "c" to 4)</code> gives the text in the example. Names are padded to the length of the longest one.</p><pre class="code">failed: total + tip == paid\n  total = 10\n  tip   = 2\n  paid  = 13</pre>',
      starter: kt`
fun explain(check: String, vararg values: Pair<String, Any?>): String {
    return "failed: $check"
}

fun main() {
    println(explain("total + tip == paid", "total" to 10, "tip" to 2, "paid" to 13))
}`,
      hint: 'val width = values.maxOf { it.first.length }, then padEnd(width).',
      solution: kt`
fun explain(check: String, vararg values: Pair<String, Any?>): String {
    val width = values.maxOfOrNull { it.first.length } ?: 0
    return (listOf("failed: $check") + values.map { (name, value) -> "  \${name.padEnd(width)} = $value" })
        .joinToString("\n")
}

fun main() {
    println(explain("total + tip == paid", "total" to 10, "tip" to 2, "paid" to 13))
}`,
      tests: kt`
test("three values") { assertEquals("failed: total + tip == paid\n  total = 10\n  tip   = 2\n  paid  = 13", explain("total + tip == paid", "total" to 10, "tip" to 2, "paid" to 13)) }
test("no values") { assertEquals("failed: x", explain("x")) }`
    }
  ],
  quiz: [
    { q: 'What can KSP do?', options: ['Change your classes', 'Read your code and write new files', 'Run your program faster', 'Find bugs'], answer: 1, explain: 'Only a compiler plugin can change existing code.' },
    { q: 'How does <code>@Serializable</code> work?', options: ['With reflection', 'With a compiler plugin that adds a serializer', 'With KSP', 'At run time over the network'], answer: 1, explain: 'So it works on all platforms.' },
    { q: 'A class <code>UserDao_Impl</code> is red in the editor. What is likely?', options: ['A typing mistake', 'The generator has not run yet, so build the project', 'Kotlin is too old', 'The file was deleted by Git'], answer: 1, explain: 'Generated files appear during a build.' },
    { q: 'Why must a compiler plugin fit the Kotlin version?', options: ['Because of the licence', 'It works inside the compiler, whose internals change', 'It need not', 'Because of Gradle'], answer: 1, explain: 'JetBrains releases its own plugins together with the compiler.' }
  ],
  project: {
    id: 'cg-tests',
    title: 'Project: A tiny test framework',
    instructions: `<p>Combine receivers, infix functions, context parameters and builders into a small library for tests.</p>
      <pre class="code">val report = suite("Prices") {
    test("adds up") { 2 + 2 shouldBe 4 }
    test("fails") { "tea".length shouldBe 5 }
}</pre>
      <ol>
        <li><code>suite(name) { }</code> collects the tests, runs them all and returns the report as text.</li>
        <li><code>shouldBe</code> is infix and has a <code>TestScope</code> as <b>context</b>, so it can only be used inside a test.</li>
        <li>A test may contain several checks. All failures are collected, and the test goes on after a failure.</li>
        <li>An exception counts as a failure: <code>threw: message</code>.</li>
      </ol>
      <p>The report:</p>
      <pre class="code">Prices
  ok    adds up
  FAIL  fails: expected 5, got 3
1 of 2 passed</pre>
      <p>Several failures in one test are separated by <code>; </code>.</p>`,
    starter: kt`
class TestScope {
    val failures = mutableListOf<String>()
}

// your code here

fun main() {
}`,
    hint: 'context(scope: TestScope) infix fun <T> T.shouldBe(expected: T). class Suite has fun test(name: String, body: context(TestScope) () -> Unit) and collects lines.',
    solution: kt`
class TestScope {
    val failures = mutableListOf<String>()
}

context(scope: TestScope)
infix fun <T> T.shouldBe(expected: T) {
    if (this != expected) scope.failures += "expected $expected, got $this"
}

class Suite(private val name: String) {
    private val lines = mutableListOf<String>()
    private var passed = 0

    fun test(name: String, body: context(TestScope) () -> Unit) {
        val scope = TestScope()
        try {
            body(scope)
        } catch (e: Exception) {
            scope.failures += "threw: \${e.message}"
        }
        if (scope.failures.isEmpty()) {
            passed++
            lines += "  ok    $name"
        } else {
            lines += "  FAIL  $name: \${scope.failures.joinToString("; ")}"
        }
    }

    fun report() = (listOf(name) + lines + "$passed of \${lines.size} passed").joinToString("\n")
}

fun suite(name: String, build: Suite.() -> Unit): String = Suite(name).apply(build).report()

fun main() {
    println(suite("Prices") {
        test("adds up") { 2 + 2 shouldBe 4 }
        test("fails") { "tea".length shouldBe 5 }
    })
}`,
    tests: kt`
test("one good, one bad") { assertEquals("Prices\n  ok    adds up\n  FAIL  fails: expected 5, got 3\n1 of 2 passed", suite("Prices") { test("adds up") { 2 + 2 shouldBe 4 }; test("fails") { "tea".length shouldBe 5 } }) }
test("goes on after a failure") { assertContains(suite("s") { test("t") { 1 shouldBe 2; 3 shouldBe 4 } }, "expected 2, got 1; expected 4, got 3") }
test("exceptions") { assertContains(suite("s") { test("t") { error("boom") } }, "FAIL  t: threw: boom") }
test("empty suite") { assertEquals("s\n0 of 0 passed", suite("s") { }) }
test("shouldBe has a context") { assertTrue("context(" in source, "Give shouldBe a context parameter.") }`
  }
});
