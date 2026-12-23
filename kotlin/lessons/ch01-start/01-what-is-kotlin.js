window.LESSONS.push({
  id: 'kt-start',
  title: 'What Kotlin Is and Where It Runs',
  summary: 'What Kotlin was made for, the five places it runs, and how this course works.',
  sections: [
    {
      heading: 'A language made for daily work',
      html: `
        <p><b>Kotlin</b> is a programming language made by JetBrains, the company behind IntelliJ IDEA. It appeared in 2011, reached version 1.0 in 2016, and in 2019 Google made it the preferred language for Android apps.</p>
        <p>Its goal is practical: say what you mean in few words, and let the <b>compiler</b> (the program that checks and translates your code) catch mistakes before anyone runs the program. Three things stand out:</p>
        <ul>
          <li><b>Null safety.</b> The compiler makes you deal with missing values, the most common cause of crashes in many languages.</li>
          <li><b>Little ceremony.</b> One line can replace a whole file of getters, setters and constructors.</li>
          <li><b>Coroutines.</b> Code that waits (for a network, a disk, a timer) can be written as if it did not wait at all.</li>
        </ul>`,
      examples: [
        {
          caption: 'A complete Kotlin program. Press Run: the real compiler starts, then your program runs.',
          code: kt`
data class Drink(val name: String, val price: Double)

fun main() {
    val menu = listOf(Drink("latte", 3.5), Drink("tea", 2.0), Drink("mocha", 4.0))
    val cheap = menu.filter { it.price < 4 }
    println("Under 4: " + cheap.joinToString { it.name })
}`
        }
      ],
      tip: 'You do not need to understand every word yet. By the end of Chapter 7 you will have met everything in that program.'
    },
    {
      heading: 'One language, five targets',
      html: `
        <p>Most languages run in one place. Kotlin source code can be compiled for several, called <b>targets</b>:</p>
        <table class="tbl">
          <tr><th>Target</th><th>What the compiler makes</th><th>Used for</th></tr>
          <tr><td><b>JVM</b></td><td>Bytecode for the Java Virtual Machine</td><td>Servers, desktop tools, anything next to Java</td></tr>
          <tr><td><b>Android</b></td><td>Bytecode for Android phones</td><td>Mobile apps</td></tr>
          <tr><td><b>JavaScript</b></td><td>JavaScript code</td><td>Web pages</td></tr>
          <tr><td><b>Wasm</b></td><td>WebAssembly, a fast format browsers understand</td><td>Web apps, and this course</td></tr>
          <tr><td><b>Native</b></td><td>A program for one kind of machine</td><td>iPhone apps, command-line tools</td></tr>
        </table>
        <p>The language is the same everywhere. What differs is the <b>library</b> around it: only the JVM and Android have Java's classes, only the browser targets can touch a web page.</p>`
    },
    {
      heading: 'How this course works',
      html: `
        <p>The Kotlin compiler itself runs in your browser, with no server behind it. It loads once, which takes a few seconds, and then checks and runs everything you write. Your code runs on the Wasm target, which prints and calculates like the JVM does.</p>
        <p>Each lesson has up to four parts: <b>Learn</b> (with examples you can change), <b>Practice</b> (exercises with checks), <b>Quiz</b>, and sometimes a <b>Project</b>. A few lessons cover things that need Java or Gradle. Those examples are for reading and show the output they would give.</p>`,
      examples: [
        {
          caption: 'Change the text between the quotes, then run it again.',
          code: kt`
fun main() {
    println("Hello from Kotlin " + KotlinVersion.CURRENT)
}`
        }
      ],
      tip: 'Break things on purpose. A compiler error costs nothing, and reading errors is a skill you will use every day.'
    },
    {
      heading: 'Who uses it, and how it compares',
      html: `
        <p>Most Kotlin code today is in Android apps and in server code that used to be Java. If you know another language, these are the first differences you will notice:</p>
        <table class="tbl">
          <tr><th>If you know</th><th>What feels new in Kotlin</th></tr>
          <tr><td>Java</td><td>No semicolons, no <code>new</code>, types after names, null checked by the compiler</td></tr>
          <tr><td>Python or JavaScript</td><td>Every value has a type fixed before the program runs, though you rarely have to write it</td></tr>
          <tr><td>TypeScript or Swift</td><td>Very little. The shapes are similar, and the types are real at run time</td></tr>
        </table>`
    }
  ],
  exercises: [
    {
      id: 'ks-hello',
      title: 'Say hello',
      instructions: '<p>Make the program print exactly this line: <code>Hello, Kotlin!</code></p>',
      starter: kt`
fun main() {
    println("Hello")
}`,
      hint: 'Only the text inside the quotes has to change. The comma, the space and the exclamation mark count.',
      solution: kt`
fun main() {
    println("Hello, Kotlin!")
}`,
      tests: kt`test("prints Hello, Kotlin!") { assertEquals("Hello, Kotlin!", output) }`
    },
    {
      id: 'ks-targets',
      title: 'Print the targets',
      instructions: '<p>Print three lines, one target on each line, in this order: <code>JVM</code>, <code>Wasm</code>, <code>Native</code>.</p>',
      starter: kt`
fun main() {
    println("JVM")
}`,
      hint: 'Every println(...) ends its line, so use three of them.',
      solution: kt`
fun main() {
    println("JVM")
    println("Wasm")
    println("Native")
}`,
      tests: kt`
test("prints three lines") { assertEquals(3, output.lines().size) }
test("in the right order") { assertEquals("JVM\nWasm\nNative", output) }`
    }
  ],
  quiz: [
    { q: 'What does the Kotlin compiler do?', options: ['Runs your program faster', 'Checks your code and translates it for a target', 'Turns Kotlin into Java source files', 'Finds bugs while the program runs'], answer: 1, explain: 'It checks the code first. Only if everything fits together does it produce something that can run.' },
    { q: 'Which part is the same on every target?', options: ['The Java classes you can use', 'The Kotlin language itself', 'Access to a web page', 'The file format of the result'], answer: 1, explain: 'The language is shared. The libraries around it depend on where the program runs.' },
    { q: 'Which target would an iPhone app use?', options: ['JVM', 'Wasm', 'Native', 'JavaScript'], answer: 2, explain: 'Native makes a program for the machine itself, which is what iOS needs.' },
    { q: 'What is special about how Kotlin treats missing values?', options: ['They are not allowed at all', 'They become zero', 'The compiler makes you handle them', 'They are ignored'], answer: 2, explain: 'A value that may be missing has its own type, and the compiler refuses code that forgets about it.' }
  ]
});
