window.LESSONS.push({
  id: 'compiler-errors',
  title: 'Reading Compiler Errors',
  summary: 'What a message from the Kotlin compiler tells you, and how to go from a red screen to a fix.',
  sections: [
    {
      heading: 'The parts of a message',
      html: `
        <p>Every error has the same parts. Here is one, taken apart:</p>
        <pre>Main.kt:3:18: error: Unresolved reference 'lenght'
                     on receiver of type 'String'.
    println(name.lenght)
                 ^</pre>
        <ul>
          <li><b>Main.kt</b>: the file.</li>
          <li><b>3:18</b>: line 3, character 18.</li>
          <li><b>error</b>: the program cannot be built. A <b>warning</b> is only advice, and the program still runs.</li>
          <li><b>The text</b>: what is wrong, in the compiler's words.</li>
          <li><b>The arrow</b>: the exact spot.</li>
        </ul>`,
      examples: [
        { expectError: true, caption: 'Run it, find the spot, fix the spelling.', code: kt`
fun main() {
    val name = "Kotlin"
    println(name.lenght)
}` }
      ]
    },
    {
      heading: 'Fix the first one first',
      html: `
        <p>One mistake can cause several messages. A misspelled name makes everything that uses it unclear too. Start at the <b>first</b> error, fix it, and run again. The others often disappear.</p>`,
      examples: [
        { expectError: true, caption: 'Two errors, one cause.', code: kt`
fun main() {
    val cups = redln().toInt()
    val total = cups * 3
    println(total)
}` }
      ]
    },
    {
      heading: 'The messages you will meet first',
      html: `
        <table class="tbl">
          <tr><th>The message says</th><th>It usually means</th></tr>
          <tr><td>Unresolved reference 'x'</td><td>A typo, a missing import, or a name declared somewhere else</td></tr>
          <tr><td>Initializer type mismatch: expected 'Int', actual 'String'</td><td>The value does not fit the type on the left</td></tr>
          <tr><td>Argument type mismatch</td><td>You passed the wrong kind of value to a function</td></tr>
          <tr><td>'val' cannot be reassigned</td><td>Use <code>var</code>, or a new name</td></tr>
          <tr><td>No value passed for parameter 'x'</td><td>A function needs one more argument</td></tr>
          <tr><td>Only safe (?.) or non-null asserted (!!.) calls are allowed</td><td>The value may be missing (Chapter 3)</td></tr>
          <tr><td>Syntax error</td><td>A bracket, brace or quote is missing, often on the line <b>before</b> the arrow</td></tr>
        </table>`,
      examples: [
        { expectError: true, caption: 'Expected and actual: read them as "wanted" and "got".', code: kt`
fun main() {
    val seats: Int = "forty"
    println(seats)
}` },
        { expectError: true, caption: 'A missing bracket.', code: kt`
fun main() {
    println("Open"
    println("Closed")
}` }
      ]
    },
    {
      heading: 'Compile errors and exceptions are different',
      html: `
        <p>A <b>compile error</b> appears before the program starts, so nothing is printed. An <b>exception</b> happens while it runs, after part of the output. The compiler cannot know what someone will type or whether a file exists, so some mistakes can only show up later.</p>`,
      examples: [
        { expectError: true, caption: 'The first line prints, then an exception stops the program.', code: kt`
fun main() {
    println("Opening the café")
    val hours = "nine".toInt()
    println("Open for $hours hours")
}` }
      ],
      tip: 'Moving mistakes from "while it runs" to "before it runs" is the idea behind most of Kotlin. You will see it again with null safety and sealed classes.'
    }
  ],
  exercises: [
    {
      id: 'ce-typos',
      title: 'Three errors, three fixes',
      instructions: '<p>This program has three compile errors. Fix them one at a time, running after each. It should print <code>Ada has 3 books</code>.</p>',
      starter: kt`
fun main() {
    val name: Int = "Ada"
    val books = 2
    books = books + 1
    printn("$name has $books books")
}`,
      hint: 'The type of name, the val that has to change, and the spelling of println.',
      solution: kt`
fun main() {
    val name: String = "Ada"
    var books = 2
    books = books + 1
    println("$name has $books books")
}`,
      tests: kt`test("prints the sentence") { assertEquals("Ada has 3 books", output) }`
    },
    {
      id: 'ce-mismatch',
      title: 'Wrong kind of value',
      instructions: '<p><code>total</code> should add a price that arrives as text to a number, but it does not compile. Fix the function without changing its first line. <code>total("4", 3)</code> is <code>7</code>.</p>',
      starter: kt`
fun total(price: String, tip: Int): Int {
    return price + tip
}

fun main() {
    println(total("4", 3))
}`,
      hint: 'Text plus a number is text. Convert the price first.',
      solution: kt`
fun total(price: String, tip: Int): Int {
    return price.toInt() + tip
}

fun main() {
    println(total("4", 3))
}`,
      tests: kt`
test("4 and 3") { assertEquals(7, total("4", 3)) }
test("12 and 0") { assertEquals(12, total("12", 0)) }`
    }
  ],
  quiz: [
    { q: 'A message starts with <code>Main.kt:8:5: error</code>. Where do you look?', options: ['Line 5, character 8', 'Line 8, character 5', 'The 8th error', 'The end of the file'], answer: 1, explain: 'Line first, then the character in that line.' },
    { q: 'You see six errors. What is the best first move?', options: ['Fix the last one', 'Fix the first one and run again', 'Fix all six before running', 'Delete the file'], answer: 1, explain: 'Later errors are often caused by the first.' },
    { q: 'The program printed two lines and then stopped with a message. What was it?', options: ['A compile error', 'A warning', 'An exception', 'A syntax error'], answer: 2, explain: 'Output means the program was running, so compiling had already succeeded.' },
    { q: '<code>expected \'Int\', actual \'String\'</code> means:', options: ['An Int was given where text was wanted', 'Text was given where an Int was wanted', 'Both types are allowed', 'The compiler is unsure'], answer: 1, explain: 'Expected is what the place needs, actual is what you gave it.' }
  ]
});
