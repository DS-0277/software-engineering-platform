window.LESSONS.push({
  id: 'how-it-runs',
  title: 'From Source File to Running Program',
  summary: 'What happens between saving a .kt file and seeing output, and the tools you use outside this course.',
  sections: [
    {
      heading: 'What the compiler does',
      html: `
        <p>Your source file is plain text. The compiler turns it into a running program in stages:</p>
        <ol>
          <li><b>Read.</b> The text is split into words and brackets, and arranged into a tree. Missing brackets are found here.</li>
          <li><b>Understand.</b> Names are matched to declarations, types are inferred and checked. Most errors come from this stage. In modern Kotlin this part is called <b>K2</b>.</li>
          <li><b>Lower.</b> Kotlin's convenient forms are rewritten into simpler ones. A data class becomes a class with written-out functions, a <code>for</code> over a range becomes a counting loop.</li>
          <li><b>Write.</b> The simple form is written out for the target: bytecode, JavaScript, WebAssembly or machine code.</li>
        </ol>
        <p>Because everything before the last stage is shared, the same source works on every target.</p>`
    },
    {
      heading: 'On your own computer',
      html: `
        <p>On the JVM, the most common target, the output is <b>bytecode</b> in <code>.class</code> files. The Java Virtual Machine loads it and compiles the busiest parts again, into machine code, while the program runs.</p>
        <p>You can do it by hand with <code>kotlinc</code>, the command-line compiler:</p>`,
      examples: [
        { noRun: true, lang: 'text', caption: 'In a terminal, with Kotlin and Java installed:', code: `$ kotlinc Main.kt -include-runtime -d app.jar
$ java -jar app.jar
Hello from the JVM` }
      ],
      tip: 'A file <code>Main.kt</code> with a top-level <code>main</code> becomes a class called <code>MainKt</code>. You will see that name in error reports.'
    },
    {
      heading: 'Real projects use Gradle',
      html: `
        <p>Nobody types <code>kotlinc</code> for a project with fifty files. A <b>build tool</b> finds the files, downloads libraries, compiles, runs the tests and packs the result. For Kotlin that is almost always <b>Gradle</b>, and its build file is written in Kotlin too.</p>`,
      examples: [
        { noRun: true, caption: 'build.gradle.kts, the smallest useful version:', code: kt`
plugins {
    kotlin("jvm") version "2.5.0"
    application
}

repositories {
    mavenCentral()
}

application {
    mainClass = "MainKt"
}` },
        { noRun: true, lang: 'text', caption: 'Then, in the project folder:', code: `$ ./gradlew run
Hello from Gradle` }
      ],
      tip: 'IntelliJ IDEA creates this for you: New Project, Kotlin, Gradle. Chapter 12 explains every line.'
    },
    {
      heading: 'Scripts: no build at all',
      html: `
        <p>For a small job, name the file <code>something.main.kts</code>. A script has no <code>main</code>: it runs from the top, like Python or a shell script. It can even name the libraries it needs.</p>`,
      examples: [
        { noRun: true, caption: 'tidy.main.kts, run with: kotlin tidy.main.kts', code: kt`
import java.io.File

val old = File(".").listFiles { f -> f.extension == "tmp" } ?: emptyArray()
println("Deleting \${old.size} files")
old.forEach { it.delete() }` }
      ]
    },
    {
      heading: 'And in this course',
      html: `
        <p>Here the compiler itself has been compiled to WebAssembly, so it runs in a background worker of your browser. It turns your code into WebAssembly as well, and a second worker runs it with a time limit. That is why an endless loop cannot freeze the page.</p>
        <p>One difference is worth knowing: waiting is simulated. A program that sleeps for ten seconds finishes at once here, with everything in the right order.</p>`,
      examples: [
        { code: kt`
fun main() {
    val start = System.currentTimeMillis()
    Thread.sleep(10_000)
    println("Slept for \${System.currentTimeMillis() - start} ms")
}` },
        { caption: 'An endless loop. Run it: it is stopped after a few seconds.', expectError: true, code: kt`
fun main() {
    var n = 0
    while (true) {
        n++
    }
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'hr-stages',
      title: 'Which stage finds it?',
      instructions: `<p>Complete <code>stage</code>. It gets a description of a problem and returns the stage that reports it:</p>
        <ul><li><code>"missing bracket"</code> gives <code>"read"</code></li><li><code>"unknown name"</code> and <code>"wrong type"</code> give <code>"understand"</code></li><li>anything else gives <code>"run"</code>, because it only shows up while running</li></ul>`,
      starter: kt`
fun stage(problem: String): String {
    return "run"
}

fun main() {
    println(stage("wrong type"))
}`,
      hint: 'Two if statements with == and || are enough: if (problem == "missing bracket") return "read"',
      solution: kt`
fun stage(problem: String): String {
    if (problem == "missing bracket") return "read"
    if (problem == "unknown name" || problem == "wrong type") return "understand"
    return "run"
}

fun main() {
    println(stage("wrong type"))
}`,
      tests: kt`
test("missing bracket") { assertEquals("read", stage("missing bracket")) }
test("unknown name") { assertEquals("understand", stage("unknown name")) }
test("wrong type") { assertEquals("understand", stage("wrong type")) }
test("file not found") { assertEquals("run", stage("file not found")) }`
    }
  ],
  quiz: [
    { q: 'What does the Kotlin compiler produce for the JVM?', options: ['Machine code', 'Bytecode in .class files', 'Java source code', 'JavaScript'], answer: 1, explain: 'The Java Virtual Machine then runs that bytecode.' },
    { q: 'What is Gradle for?', options: ['Writing code', 'Finding files, fetching libraries, compiling, testing and packing', 'Running code in the browser', 'Checking spelling'], answer: 1, explain: 'It is a build tool. The compiler is only one of the things it calls.' },
    { q: 'What is different about a <code>.main.kts</code> file?', options: ['It cannot use libraries', 'It has no main function and runs from the top', 'It runs only on Android', 'It is faster'], answer: 1, explain: 'It is a script. The kotlin command compiles and runs it in one go.' },
    { q: 'In which stage are types checked?', options: ['While reading the text', 'While understanding it, before anything runs', 'While the program runs', 'Never'], answer: 1, explain: 'That is why a type mistake stops the build and not your users.' }
  ]
});
