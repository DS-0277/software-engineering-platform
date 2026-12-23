window.LESSONS.push({
  id: 'scripts-cli',
  title: 'Scripts and Command-Line Tools',
  summary: 'Small helpers for every day: a file you can start directly, arguments, and good manners in the terminal.',
  sections: [
    {
      heading: 'A script: one file, no project',
      html: `
        <p>A file ending in <code>.main.kts</code> can be started without a build file. There is no <code>main</code>: the file runs from top to bottom. An annotation at the top fetches libraries. The first start is slow because it is compiled, afterwards the result is kept.</p>`,
      examples: [
        { noRun: true, caption: 'count.main.kts, started with: kotlin count.main.kts src', code: kt`
#!/usr/bin/env kotlin
@file:DependsOn("com.github.ajalt.mordant:mordant:3.0.2")

import java.io.File

val folder = File(args.firstOrNull() ?: ".")
val lines = folder.walk().filter { it.extension == "kt" }.sumOf { it.readLines().size }
println("$lines lines of Kotlin in $folder")` }
      ]
    },
    {
      heading: 'Arguments',
      html: `
        <p>In a program, <code>main</code> receives them as an array: <code>fun main(args: Array&lt;String&gt;)</code>. By convention, <code>--name value</code> or <code>-n value</code> are options, a word alone is an argument, and <code>--</code> ends the options.</p>`,
      examples: [
        { code: kt`
fun run(args: List<String>) {
    val loud = "--loud" in args
    val names = args.filterNot { it.startsWith("--") }
    if (names.isEmpty()) { println("usage: greet [--loud] NAME..."); return }
    for (name in names) {
        val text = "Hello, $name"
        println(if (loud) text.uppercase() + "!" else text)
    }
}

fun main() {                      // in a real program: main(args: Array<String>) = run(args.toList())
    run(listOf("Ada", "Ben"))
    run(listOf("--loud", "Ada"))
    run(emptyList())
}` }
      ]
    },
    {
      heading: 'Good manners',
      html: `
        <table class="tbl">
          <tr><td>Results to <code>println</code></td><td>errors to <code>System.err.println</code>, so that <code>tool &gt; file</code> contains only results</td></tr>
          <tr><td>Exit code 0</td><td>all went well. Anything else is a failure: <code>exitProcess(1)</code>. Other programs look at it.</td></tr>
          <tr><td><code>--help</code></td><td>shows how it is used, with an example</td></tr>
          <tr><td>Input from a pipe</td><td><code>generateSequence { readlnOrNull() }</code> reads until the end</td></tr>
          <tr><td>Before deleting anything</td><td>ask, or offer <code>--dry-run</code></td></tr>
        </table>`,
      examples: [
        { caption: 'Like cat list.txt | total:', inputs: ['3', '4.5', 'x', '2'], code: kt`
fun main() {
    var sum = 0.0
    var bad = 0
    for (line in generateSequence { readlnOrNull() }) {
        val number = line.toDoubleOrNull()
        if (number == null) bad++ else sum += number
    }
    println(sum)
    if (bad > 0) println("($bad lines were no numbers)")
}` }
      ]
    },
    {
      heading: 'A real tool: Clikt',
      html: `
        <p>As soon as there are several options, use a library. <b>Clikt</b> does it with delegated properties: each option is a property with a type, and <code>--help</code> writes itself.</p>`,
      examples: [
        { noRun: true, code: kt`
class Greet : CliktCommand() {
    val times by option("-t", "--times", help = "How often").int().default(1)
    val name by argument()

    override fun run() = repeat(times) { echo("Hello, $name") }
}

fun main(args: Array<String>) = Greet().main(args)` }
      ]
    },
    {
      heading: 'How do others get it?',
      html: `
        <ul>
          <li><b>With Java:</b> <code>./gradlew installDist</code> creates a folder with a start script.</li>
          <li><b>Without Java:</b> Kotlin/Native compiles to one file that starts at once. The code may then use only multiplatform libraries.</li>
          <li><b>For yourself:</b> a <code>.main.kts</code> in the folder <code>~/bin</code> is enough.</li>
        </ul>`,
      tip: 'Keep <code>main</code> thin: it reads the arguments and prints. The work is done by a function that takes and returns values. That one can be tested.'
    }
  ],
  exercises: [
    {
      id: 'tc-args',
      title: 'Read the arguments',
      instructions: `<p>Write <code>parse(args)</code>, which returns an <code>Args(options, words)</code>:</p>
        <ul>
          <li><code>--size 3</code> and <code>--size=3</code> both give the option <code>size</code> with <code>"3"</code>.</li>
          <li>An option with no value after it (the end, or another option follows) gets <code>"true"</code>.</li>
          <li>After <code>--</code> alone, everything is a word, even if it begins with dashes.</li>
          <li>Everything else is a word.</li>
        </ul>`,
      starter: kt`
data class Args(val options: Map<String, String>, val words: List<String>)

fun parse(args: List<String>): Args = Args(emptyMap(), args)

fun main() {
    println(parse(listOf("copy", "--size", "3", "--force")))
}`,
      hint: 'A while loop with an index i. In the case "--name", look at args.getOrNull(i + 1): if it is null or starts with "--", the value is "true", otherwise take it and move on by two.',
      solution: kt`
data class Args(val options: Map<String, String>, val words: List<String>)

fun parse(args: List<String>): Args {
    val options = mutableMapOf<String, String>()
    val words = mutableListOf<String>()
    var i = 0
    while (i < args.size) {
        val arg = args[i++]
        when {
            arg == "--" -> { words += args.drop(i); i = args.size }
            !arg.startsWith("--") -> words += arg
            "=" in arg -> options[arg.substringBefore("=").drop(2)] = arg.substringAfter("=")
            else -> {
                val next = args.getOrNull(i)
                if (next == null || next.startsWith("--")) options[arg.drop(2)] = "true"
                else { options[arg.drop(2)] = next; i++ }
            }
        }
    }
    return Args(options, words)
}

fun main() {
    println(parse(listOf("copy", "--size", "3", "--force")))
}`,
      tests: kt`
test("options and words") { assertEquals(Args(mapOf("size" to "3", "force" to "true"), listOf("copy")), parse(listOf("copy", "--size", "3", "--force"))) }
test("with =") { assertEquals(Args(mapOf("name" to "a=b", "empty" to ""), listOf("x")), parse(listOf("--name=a=b", "--empty=", "x"))) }
test("no value before another option") { assertEquals(mapOf("a" to "true", "b" to "1"), parse(listOf("--a", "--b", "1")).options) }
test("after --") { assertEquals(Args(mapOf("v" to "true"), listOf("--not-an-option", "x")), parse(listOf("--v", "--", "--not-an-option", "x"))) }
test("nothing") { assertEquals(Args(emptyMap(), emptyList()), parse(emptyList())) }`
    }
  ],
  quiz: [
    { q: 'What is special about a <code>.main.kts</code> file?', options: ['It is faster', 'It can be started without a build file', 'It needs no Java', 'It is a test'], answer: 1, explain: 'kotlin name.main.kts is enough.' },
    { q: 'A tool ends with exit code 0. What does this mean?', options: ['It has failed', 'All went well', 'It printed nothing', 'It found 0 results'], answer: 1, explain: 'Everything else counts as a failure.' },
    { q: 'Why do errors belong on <code>System.err</code>?', options: ['They are red there', 'So that redirected results stay clean', 'It is faster', 'The compiler wants it'], answer: 1, explain: 'tool &gt; file only takes the normal output.' },
    { q: 'How does Clikt know the type of an option?', options: ['From a settings file', 'From a delegated property such as <code>by option().int()</code>', 'By guessing', 'From the first call'], answer: 1, explain: 'Property and option are one.' }
  ],
  project: {
    id: 'tc-todo',
    title: 'Project: A todo tool for the terminal',
    instructions: `<p>Write the core of a tool called <code>todo</code>. <code>Todo(lines)</code> starts with the lines of its file, <code>run(args)</code> carries out a command and returns a <code>Reply(code, out)</code>, and <code>lines</code> is what has to be saved.</p>
      <ol>
        <li>A line in the file: <code>[ ] buy tea</code> or <code>[x] buy tea</code>.</li>
        <li><code>add WORD...</code> adds a task from all words. Out: <code>added 3: buy tea</code> with its number. With no words: code 1, <code>nothing to add</code>.</li>
        <li><code>done N...</code> marks one or more tasks as done. Out: one line <code>done 2: buy tea</code> each. If a number is not valid: code 1, <code>no task x</code>, and <b>nothing</b> is changed.</li>
        <li><code>list</code> shows all: <code>1 [ ] buy tea</code>. With <code>--open</code>, only the open ones, with their own numbers. If there is none: <code>nothing to do</code>.</li>
        <li><code>clean</code> removes all done tasks. Out: <code>removed 2</code>.</li>
        <li><code>undo</code> takes back the last <code>add</code>, <code>done</code> or <code>clean</code> that has succeeded, also several times in a row. Out: <code>undone</code>, or code 1 and <code>nothing to undo</code>.</li>
        <li>Without a command, or for an unknown one: code 2, <code>usage: todo add|done|list|clean|undo</code>.</li>
      </ol>`,
    starter: kt`
data class Reply(val code: Int, val out: String)

class Todo(lines: List<String>) {
    val lines: List<String> = lines

    fun run(args: List<String>): Reply = Reply(2, "usage: todo add|done|list|clean|undo")
}

fun main() {
    val todo = Todo(listOf("[ ] buy tea"))
    for (command in listOf("add bake a cake", "done 1", "list", "clean", "undo", "list --open")) {
        println("$ todo $command")
        println(todo.run(command.split(" ")).out)
    }
}`,
    hint: 'data class Task(val text: String, val done: Boolean). Keep the tasks as an immutable List in a var, and a stack of old lists for undo: a function change(new) pushes the old list and sets the new one.',
    solution: kt`
data class Reply(val code: Int, val out: String)

private data class Task(val text: String, val done: Boolean) {
    override fun toString() = "[\${if (done) "x" else " "}] $text"
}

class Todo(lines: List<String>) {
    private var tasks = lines.map { Task(it.drop(4), it.startsWith("[x]")) }
    private val history = ArrayDeque<List<Task>>()

    val lines: List<String> get() = tasks.map { it.toString() }

    private fun change(new: List<Task>) {
        history.addLast(tasks)
        tasks = new
    }

    fun run(args: List<String>): Reply {
        val rest = args.drop(1)
        return when (args.firstOrNull()) {
            "add" -> add(rest)
            "done" -> done(rest)
            "list" -> list(openOnly = "--open" in rest)
            "clean" -> clean()
            "undo" -> undo()
            else -> Reply(2, "usage: todo add|done|list|clean|undo")
        }
    }

    private fun add(words: List<String>): Reply {
        if (words.isEmpty()) return Reply(1, "nothing to add")
        val text = words.joinToString(" ")
        change(tasks + Task(text, false))
        return Reply(0, "added \${tasks.size}: $text")
    }

    private fun done(numbers: List<String>): Reply {
        val indices = numbers.map { word ->
            word.toIntOrNull()?.minus(1)?.takeIf { it in tasks.indices } ?: return Reply(1, "no task $word")
        }
        if (indices.isEmpty()) return Reply(1, "no task")
        change(tasks.mapIndexed { i, task -> if (i in indices) task.copy(done = true) else task })
        return Reply(0, indices.joinToString("\n") { "done \${it + 1}: \${tasks[it].text}" })
    }

    private fun list(openOnly: Boolean): Reply {
        val shown = tasks.withIndex().filter { !openOnly || !it.value.done }
        return Reply(0, shown.joinToString("\n") { (i, task) -> "\${i + 1} $task" }.ifEmpty { "nothing to do" })
    }

    private fun clean(): Reply {
        val left = tasks.filterNot { it.done }
        val removed = tasks.size - left.size
        change(left)
        return Reply(0, "removed $removed")
    }

    private fun undo(): Reply {
        tasks = history.removeLastOrNull() ?: return Reply(1, "nothing to undo")
        return Reply(0, "undone")
    }
}

fun main() {
    val todo = Todo(listOf("[ ] buy tea"))
    for (command in listOf("add bake a cake", "done 1", "list", "clean", "undo", "list --open")) {
        println("$ todo $command")
        println(todo.run(command.split(" ")).out)
    }
}`,
    tests: kt`
fun Todo.go(line: String) = run(line.split(" ").filter { it.isNotEmpty() })
val file = listOf("[ ] buy tea", "[x] sleep")
test("add") { val t = Todo(file); assertEquals(Reply(0, "added 3: bake a cake"), t.go("add bake a cake")); assertEquals(file + "[ ] bake a cake", t.lines); assertEquals(Reply(1, "nothing to add"), t.go("add")) }
test("done, several at once") { val t = Todo(listOf("[ ] a", "[ ] b", "[ ] c")); assertEquals(Reply(0, "done 1: a\ndone 3: c"), t.go("done 1 3")); assertEquals(listOf("[x] a", "[ ] b", "[x] c"), t.lines) }
test("a wrong number changes nothing") { val t = Todo(file); assertEquals(Reply(1, "no task 9"), t.go("done 1 9")); assertEquals(Reply(1, "no task x"), t.go("done x")); assertEquals(Reply(1, "no task 0"), t.go("done 0")); assertEquals(file, t.lines) }
test("list") { assertEquals("1 [ ] buy tea\n2 [x] sleep", Todo(file).go("list").out); assertEquals("1 [ ] buy tea", Todo(file).go("list --open").out); assertEquals("nothing to do", Todo(emptyList()).go("list").out); assertEquals("2 [ ] b", Todo(listOf("[x] a", "[ ] b")).go("list --open").out) }
test("clean") { val t = Todo(file); assertEquals(Reply(0, "removed 1"), t.go("clean")); assertEquals(listOf("[ ] buy tea"), t.lines) }
test("undo, several times") { val t = Todo(file); t.go("add a"); t.go("done 1"); t.go("done 99"); assertEquals(Reply(0, "undone"), t.go("undo")); assertEquals(file + "[ ] a", t.lines); t.go("undo"); assertEquals(file, t.lines); assertEquals(Reply(1, "nothing to undo"), t.go("undo")) }
test("usage") { assertEquals(2, Todo(file).go("").code); assertEquals(Reply(2, "usage: todo add|done|list|clean|undo"), Todo(file).go("fly")) }`
  }
});
