window.LESSONS.push({
  id: 'gradle-kotlin',
  title: 'Gradle with the Kotlin DSL',
  summary: 'The build file is a Kotlin program: reading it, adding a library, and keeping versions in one place.',
  sections: [
    {
      heading: 'What a build tool does for you',
      html: `
        <p>As soon as a project has more than a few files or needs a library, you want one command that fetches, compiles, tests and packs. For Kotlin this is mostly <b>Gradle</b>. Its build file is itself written in Kotlin: <code>build.gradle.kts</code>. So the editor completes names and the compiler finds typing errors.</p>
        <table class="tbl">
          <tr><td><code>settings.gradle.kts</code></td><td>the name of the project and its modules</td></tr>
          <tr><td><code>build.gradle.kts</code></td><td>plugins, libraries and settings of a module</td></tr>
          <tr><td><code>gradle/libs.versions.toml</code></td><td>all versions in one place</td></tr>
          <tr><td><code>gradlew</code></td><td>the wrapper: downloads the right Gradle by itself</td></tr>
          <tr><td><code>src/main/kotlin</code>, <code>src/test/kotlin</code></td><td>your code and your tests</td></tr>
        </table>`
    },
    {
      heading: 'A complete build file',
      html: `
        <p>You know every piece of it from Chapter 9: <code>plugins { }</code> and <code>dependencies { }</code> are functions with a lambda that has a receiver.</p>`,
      examples: [
        { noRun: true, caption: 'build.gradle.kts', code: kt`
plugins {
    kotlin("jvm") version "2.5.0"
    application
}

repositories {
    mavenCentral()                        // where libraries come from
}

dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0")
    testImplementation(kotlin("test"))
}

kotlin {
    jvmToolchain(21)                      // compile and run with Java 21
}

application {
    mainClass = "com.example.MainKt"      // the main function in Main.kt
}

tasks.test {
    useJUnitPlatform()
}` },
        { noRun: true, lang: 'text', caption: 'In the terminal', code: `
./gradlew run        compile and start
./gradlew test       run the tests
./gradlew build      everything, including the finished jar` }
      ]
    },
    {
      heading: 'Dependencies: which kind?',
      html: `
        <p>A library has three coordinates: group, name and version, separated by colons.</p>
        <table class="tbl">
          <tr><th>Word</th><th>Meaning</th></tr>
          <tr><td><code>implementation</code></td><td>I need it, but whoever uses my module does not see it. The normal case.</td></tr>
          <tr><td><code>api</code></td><td>Its types appear in my public functions, so my users need it too.</td></tr>
          <tr><td><code>testImplementation</code></td><td>only for tests</td></tr>
          <tr><td><code>runtimeOnly</code></td><td>not needed to compile, for example a database driver</td></tr>
          <tr><td><code>ksp</code></td><td>a code generator (Chapter 9)</td></tr>
        </table>
        <p>If two libraries want different versions of a third one, Gradle takes the <b>newer</b>. <code>./gradlew dependencies</code> shows the whole tree.</p>`
    },
    {
      heading: 'The version catalog',
      html: `
        <p>With several modules, the same version would stand in many files. The catalog collects them in <code>gradle/libs.versions.toml</code>. In the build file each entry becomes a property. A <code>-</code> in the name turns into a dot.</p>`,
      examples: [
        { noRun: true, lang: 'text', caption: 'gradle/libs.versions.toml', code: `
[versions]
kotlin = "2.5.0"
coroutines = "1.11.0"

[libraries]
coroutines-core = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-core", version.ref = "coroutines" }
coroutines-test = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-test", version.ref = "coroutines" }

[plugins]
kotlin-jvm = { id = "org.jetbrains.kotlin.jvm", version.ref = "kotlin" }` },
        { noRun: true, caption: 'build.gradle.kts', code: kt`
plugins {
    alias(libs.plugins.kotlin.jvm)
}

dependencies {
    implementation(libs.coroutines.core)
    testImplementation(libs.coroutines.test)
}` }
      ]
    },
    {
      heading: 'Tasks: only what has changed',
      html: `
        <p>The work of Gradle consists of <b>tasks</b> that depend on each other. If the inputs of a task are the same as last time, Gradle skips it and prints <code>UP-TO-DATE</code>. This is why the second build is so much faster. You can write tasks of your own, too.</p>`,
      examples: [
        { noRun: true, code: kt`
tasks.register("hello") {
    group = "demo"
    description = "Says hello"
    doLast { println("Hello from \${project.name}") }
}` }
      ],
      tip: 'Always commit the wrapper (<code>gradlew</code>, <code>gradlew.bat</code> and the folder <code>gradle/wrapper</code>) to Git. Then everybody builds with the same version of Gradle, without installing it.'
    }
  ],
  exercises: [
    {
      id: 'gk-coordinates',
      title: 'Read the coordinates',
      instructions: '<p>Write <code>parse(text)</code> for coordinates such as <code>io.ktor:ktor-server-core:3.6.3</code>. It returns a <code>Library(group, name, version)</code>. The version may be missing (<code>null</code>). With any other number of parts, or an empty part, return <code>null</code>.</p>',
      starter: kt`
data class Library(val group: String, val name: String, val version: String?)

fun parse(text: String): Library? = null

fun main() {
    println(parse("io.ktor:ktor-server-core:3.6.3"))
    println(parse("ktor"))
}`,
      hint: 'val parts = text.split(":"). Check parts.size in 2..3 and that no part is blank. parts.getOrNull(2) gives the version or null.',
      solution: kt`
data class Library(val group: String, val name: String, val version: String?)

fun parse(text: String): Library? {
    val parts = text.split(":")
    if (parts.size !in 2..3 || parts.any { it.isBlank() }) return null
    return Library(parts[0], parts[1], parts.getOrNull(2))
}

fun main() {
    println(parse("io.ktor:ktor-server-core:3.6.3"))
    println(parse("ktor"))
}`,
      tests: kt`
test("all three") { assertEquals(Library("io.ktor", "ktor-server-core", "3.6.3"), parse("io.ktor:ktor-server-core:3.6.3")) }
test("no version") { assertEquals(Library("a", "b", null), parse("a:b")) }
test("nonsense") { assertEquals(null, parse("ktor")); assertEquals(null, parse("a::1")); assertEquals(null, parse("a:b:c:d")); assertEquals(null, parse("")) }`
    },
    {
      id: 'gk-newest',
      title: 'Which version wins?',
      instructions: '<p>Write <code>resolve(wanted)</code>. The list holds all the requests of all libraries, as pairs of name and version. The result is a map with one version for each name: the newest. Compare number by number, so 1.10.0 is newer than 1.9.2. Missing numbers count as 0.</p>',
      starter: kt`
fun resolve(wanted: List<Pair<String, String>>): Map<String, String> = wanted.toMap()

fun main() {
    println(resolve(listOf("okio" to "3.9.1", "okio" to "3.18.2", "ktor" to "3.6")))
}`,
      hint: 'Write a Comparator<String> that compares the lists of numbers. Then groupBy { it.first } and maxWith for each group.',
      solution: kt`
val byVersion = Comparator<String> { a, b ->
    val x = a.split(".").map { it.toInt() }
    val y = b.split(".").map { it.toInt() }
    (0 until maxOf(x.size, y.size))
        .map { i -> x.getOrElse(i) { 0 } compareTo y.getOrElse(i) { 0 } }
        .firstOrNull { it != 0 } ?: 0
}

fun resolve(wanted: List<Pair<String, String>>): Map<String, String> =
    wanted.groupBy({ it.first }, { it.second })
        .mapValues { (_, versions) -> versions.maxWith(byVersion) }

fun main() {
    println(resolve(listOf("okio" to "3.9.1", "okio" to "3.18.2", "ktor" to "3.6")))
}`,
      tests: kt`
test("compares numbers, not letters") { assertEquals(mapOf("okio" to "3.18.2"), resolve(listOf("okio" to "3.18.2", "okio" to "3.9.1"))) }
test("several libraries") { assertEquals(mapOf("a" to "2.0", "b" to "1.0.1"), resolve(listOf("a" to "1.9", "b" to "1.0.1", "a" to "2.0", "b" to "1.0"))) }
test("empty") { assertEquals(emptyMap<String, String>(), resolve(emptyList())) }`
    }
  ],
  quiz: [
    { q: 'What is <code>build.gradle.kts</code>?', options: ['A settings file in its own language', 'A Kotlin script', 'A JSON file', 'Compiled code'], answer: 1, explain: 'plugins and dependencies are ordinary functions with receiver lambdas.' },
    { q: 'A library is needed only for tests. Which word?', options: ['<code>api</code>', '<code>testImplementation</code>', '<code>implementation</code>', '<code>runtimeOnly</code>'], answer: 1, explain: 'So it does not end up in the finished program.' },
    { q: 'What is <code>gradlew</code>?', options: ['A window for Gradle', 'A script that fetches and starts the right version of Gradle', 'The settings', 'A plugin'], answer: 1, explain: 'It belongs in Git.' },
    { q: 'A task shows <code>UP-TO-DATE</code>. What does this mean?', options: ['There is an update', 'It was skipped, because its inputs have not changed', 'It has failed', 'It is running'], answer: 1, explain: 'This makes the second build fast.' }
  ]
});
