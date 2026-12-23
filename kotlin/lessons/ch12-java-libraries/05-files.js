window.LESSONS.push({
  id: 'files',
  title: 'Files and Resources',
  summary: 'Read, write and walk through folders in one line each, and close everything that was opened.',
  sections: [
    {
      heading: 'Path and its extensions',
      html: `
        <p>On the JVM a file is a <code>Path</code>. The Kotlin library adds short functions to it in the package <code>kotlin.io.path</code>. They replace almost everything for which Java needs several classes. In older code you will see <code>java.io.File</code> with nearly the same functions.</p>`,
      examples: [
        { noRun: true, code: kt`
import kotlin.io.path.*

fun main() {
    val folder = Path("notes")
    folder.createDirectories()                 // fine if it exists already

    val file = folder / "tea.txt"              // the operator div from Chapter 9
    file.writeText("green\nblack\n")
    file.appendText("white\n")

    println(file.readText())                   // everything in one String
    println(file.readLines())                  // [green, black, white]
    println(file.name + " " + file.extension)  // tea.txt txt
    println(file.exists())                     // true
}` }
      ]
    },
    {
      heading: 'use: open, work, close',
      html: `
        <p>Open files, connections and streams must be closed, even if something fails on the way. <code>use { }</code> does it. It works for everything that is <code>AutoCloseable</code>, which includes your own classes. If both the block and <code>close</code> fail, you get the first exception, with the second one attached to it.</p>`,
      examples: [
        { code: kt`
class Tap(val name: String) : AutoCloseable {
    init { println("$name open") }
    fun fill(cups: Int): Int {
        require(cups > 0) { "no cups" }
        return cups * 200
    }
    override fun close() = println("$name closed")
}

fun main() {
    val ml = Tap("kitchen").use { it.fill(3) }
    println("$ml ml")

    try {
        Tap("bath").use { it.fill(0) }
    } catch (e: IllegalArgumentException) {
        println("caught: \${e.message}")          // closed before this line
    }
}` }
      ]
    },
    {
      heading: 'Large files: line by line',
      html: `
        <p><code>readLines()</code> loads the whole file into memory. For a log file of several gigabytes, <code>useLines { }</code> gives you a <b>sequence</b>: one line at a time, and the file is closed at the end. Do not let the sequence out of the block, since the file is closed by then.</p>`,
      examples: [
        { noRun: true, code: kt`
val errors = Path("server.log").useLines { lines ->
    lines.filter { "ERROR" in it }
        .take(10)
        .toList()                      // finish inside the block
}` }
      ]
    },
    {
      heading: 'Folders',
      html: `
        <p><code>listDirectoryEntries("*.txt")</code> lists one folder. <code>walk()</code> goes through all subfolders and gives a sequence of files.</p>`,
      examples: [
        { noRun: true, code: kt`
for (file in Path("notes").listDirectoryEntries("*.txt")) println(file.name)

val lines = Path("src").walk()
    .filter { it.extension == "kt" }
    .sumOf { it.readLines().size }
println("$lines lines of Kotlin")` }
      ]
    },
    {
      heading: 'Files that belong to the program',
      html: `
        <p>What lies in <code>src/main/resources</code> is packed into the jar. It is then no longer a file on the disk, so <code>Path</code> does not find it. Ask the class loader.</p>
        <p>On other platforms there is no <code>java.nio</code>. For multiplatform code use <code>kotlinx-io</code> or <code>Okio</code>. And in coroutines, put file work into <code>withContext(Dispatchers.IO)</code>.</p>`,
      examples: [
        { noRun: true, code: kt`
val text = object {}.javaClass.getResource("/welcome.txt")!!.readText()` }
      ],
      tip: 'Build paths with <code>/</code> between <code>Path</code> objects and never by joining strings with a slash. Then the same program also runs on Windows.'
    }
  ],
  exercises: [
    {
      id: 'fl-use',
      title: 'Write your own use',
      instructions: '<p>Write <code>useIt</code>, which does what <code>use</code> does: run the block, return its result, and call <code>close()</code> in every case. If the block fails and <code>close</code> fails too, the exception of the block must reach the caller, with the other one added by <code>addSuppressed</code>.</p>',
      starter: kt`
inline fun <T : AutoCloseable, R> T.useIt(block: (T) -> R): R {
    return block(this)
}

class Door : AutoCloseable {
    var open = true
    override fun close() { open = false }
}

fun main() {
    val door = Door()
    println(door.useIt { "through" })
    println("open: \${door.open}")
}`,
      hint: 'try { result = block(this) } catch (e: Throwable) { try { close() } catch (c: Throwable) { e.addSuppressed(c) }; throw e }; close(); return result',
      solution: kt`
inline fun <T : AutoCloseable, R> T.useIt(block: (T) -> R): R {
    val result = try {
        block(this)
    } catch (e: Throwable) {
        try { close() } catch (second: Throwable) { e.addSuppressed(second) }
        throw e
    }
    close()
    return result
}

class Door : AutoCloseable {
    var open = true
    override fun close() { open = false }
}

fun main() {
    val door = Door()
    println(door.useIt { "through" })
    println("open: \${door.open}")
}`,
      tests: kt`
class Probe(val fail: Boolean = false) : AutoCloseable { var closed = 0; override fun close() { closed++; if (fail) error("close failed") } }
test("result, and closed once") { val p = Probe(); assertEquals(5, p.useIt { 5 }); assertEquals(1, p.closed) }
test("closed after a failure") { val p = Probe(); assertThrows<IllegalArgumentException> { p.useIt { require(false) } }; assertEquals(1, p.closed) }
test("both fail") { val e = assertThrows<IllegalArgumentException> { Probe(true).useIt { throw IllegalArgumentException("block failed") } }; assertEquals("close failed", e.suppressedExceptions.single().message) }
test("only close fails") { val p = Probe(true); assertThrows<IllegalStateException> { p.useIt { 1 } }; assertEquals(1, p.closed) }`
    },
    {
      id: 'fl-csv',
      title: 'A table from a file',
      instructions: `<p>The text of a file is given as a sequence of lines, as in <code>useLines</code>. Write <code>readTable(lines)</code>:</p>
        <ul>
          <li>The first line has the names of the columns, separated by <code>;</code>.</li>
          <li>Each other line becomes a <code>Map</code> from column to value, both trimmed.</li>
          <li>Skip empty lines and lines that start with <code>#</code>, also before the header.</li>
          <li>A row with the wrong number of values throws an <code>IllegalArgumentException</code> that contains the number of the line, counted from 1 with all lines.</li>
        </ul>`,
      starter: kt`
fun readTable(lines: Sequence<String>): List<Map<String, String>> = emptyList()

fun main() {
    val file = """
        # menu
        name; price
        tea; 2.50

        cake; 4
    """.trimIndent()
    readTable(file.lineSequence()).forEach { println(it) }
}`,
      hint: 'lines.withIndex().filter { ... }.iterator() keeps the numbers. Take the header with next(), then go on through the rest. columns.zip(values).toMap() makes a row.',
      solution: kt`
fun readTable(lines: Sequence<String>): List<Map<String, String>> {
    val useful = lines.withIndex()
        .filter { (_, line) -> line.isNotBlank() && !line.startsWith("#") }
        .map { (i, line) -> i + 1 to line.split(";").map { it.trim() } }
        .toList()
    if (useful.isEmpty()) return emptyList()
    val columns = useful.first().second
    return useful.drop(1).map { (number, values) ->
        require(values.size == columns.size) { "line $number: expected \${columns.size} values, found \${values.size}" }
        columns.zip(values).toMap()
    }
}

fun main() {
    val file = """
        # menu
        name; price
        tea; 2.50

        cake; 4
    """.trimIndent()
    readTable(file.lineSequence()).forEach { println(it) }
}`,
      tests: kt`
test("two rows") { assertEquals(listOf(mapOf("name" to "tea", "price" to "2.50"), mapOf("name" to "cake", "price" to "4")), readTable(sequenceOf("# menu", "name; price", "tea; 2.50", "", "cake; 4"))) }
test("empty file") { assertEquals(emptyList<Map<String, String>>(), readTable(emptySequence())); assertEquals(emptyList<Map<String, String>>(), readTable(sequenceOf("a;b"))) }
test("a broken row names its line") { val m = assertThrows<IllegalArgumentException> { readTable(sequenceOf("a;b", "", "1;2", "3")) }.message; assertTrue(m!!.contains("4"), "Line 4 is wrong, but the message says: $m") }`
    }
  ],
  quiz: [
    { q: 'What does <code>use</code> guarantee?', options: ['That the file exists', 'That close() is called, even after an exception', 'That the file is read faster', 'That nothing fails'], answer: 1, explain: 'It works with every AutoCloseable.' },
    { q: 'A log file has 5 GB. What do you use?', options: ['<code>readText()</code>', '<code>useLines { }</code>', '<code>readLines()</code>', '<code>readBytes()</code>'], answer: 1, explain: 'It gives a sequence and holds only one line at a time.' },
    { q: 'What does <code>Path("notes") / "tea.txt"</code> do?', options: ['It divides', 'It builds the path to the file in the folder', 'It opens the file', 'It does not compile'], answer: 1, explain: 'The library defines the operator div for Path.' },
    { q: 'Why does <code>Path("welcome.txt")</code> not find a file from <code>src/main/resources</code>?', options: ['It has the wrong ending', 'It is packed into the jar and no longer a file on disk', 'Paths need a slash', 'It is hidden'], answer: 1, explain: 'getResource finds it.' }
  ]
});
