window.LESSONS.push({
  id: 'multiplatform',
  title: 'Kotlin Multiplatform',
  summary: 'Write the rules once, use them in several apps, and leave to each platform what is special about it.',
  sections: [
    {
      heading: 'Share what is the same',
      html: `
        <p>An app for Android and iPhone needs the same rules twice: prices, checks, network calls, storage. With <b>Kotlin Multiplatform</b> you write them once. The compiler makes a library for the JVM and Android out of it, a framework that Swift can use, JavaScript or WebAssembly.</p>
        <p>You choose how much you share:</p>
        <table class="tbl">
          <tr><td>only the logic</td><td>each app keeps its own interface (Jetpack Compose, SwiftUI)</td></tr>
          <tr><td>logic and interface</td><td>with <b>Compose Multiplatform</b> the screens are shared too</td></tr>
        </table>
        <p>Android, iOS, desktop and server are stable. The web with Wasm is still in beta (December 2026).</p>`
    },
    {
      heading: 'Source sets',
      html: `
        <p>The code lies in several folders. What is in <code>commonMain</code> goes to everybody and may use only libraries that exist everywhere. The others see <code>commonMain</code>, but not each other.</p>`,
      examples: [
        { noRun: true, lang: 'text', code: `
shared/src/
    commonMain/kotlin/     for all: Price.kt, TeaApi.kt
    commonTest/kotlin/     tests, run on every platform
    androidMain/kotlin/    only Android
    iosMain/kotlin/        only iPhone and iPad
androidApp/                the Android app
iosApp/                    the Xcode project` },
        { noRun: true, caption: 'shared/build.gradle.kts', code: kt`
kotlin {
    jvm()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        commonMain.dependencies {
            implementation(libs.ktor.client.core)
            implementation(libs.coroutines.core)
        }
        iosMain.dependencies { implementation(libs.ktor.client.darwin) }
    }
}` }
      ]
    },
    {
      heading: 'expect and actual',
      html: `
        <p>Sometimes common code needs something that every platform does differently. <code>expect</code> says: this exists. <code>actual</code> delivers it, once for each platform. If one is missing, the compiler complains.</p>`,
      examples: [
        { noRun: true, code: kt`
// commonMain
expect fun platformName(): String
fun greeting() = "Hello from \${platformName()}"

// androidMain
actual fun platformName() = "Android \${Build.VERSION.SDK_INT}"

// iosMain
actual fun platformName() = "iOS " + UIDevice.currentDevice.systemVersion` }
      ]
    },
    {
      heading: 'Often an interface is better',
      html: `
        <p>With an ordinary interface, each app hands in its own version at the start. This needs no special words, and in tests you hand in a fake. Keep <code>expect</code> for small things.</p>`,
      examples: [
        { code: kt`
interface Storage {                                   // commonMain
    fun save(key: String, value: String)
    fun load(key: String): String?
}

class Settings(private val storage: Storage) {        // commonMain
    var darkMode: Boolean
        get() = storage.load("dark") == "true"
        set(value) = storage.save("dark", value.toString())
}

class MemoryStorage : Storage {                       // for tests, or for a first version
    private val data = mutableMapOf<String, String>()
    override fun save(key: String, value: String) { data[key] = value }
    override fun load(key: String) = data[key]
}

fun main() {
    val settings = Settings(MemoryStorage())
    println(settings.darkMode)
    settings.darkMode = true
    println(settings.darkMode)
}` }
      ]
    },
    {
      heading: 'What to look out for',
      html: `
        <ul>
          <li><b>No <code>java.*</code> in common code.</b> Instead of <code>java.time</code> use <code>kotlin.time</code> and <code>kotlinx-datetime</code>, instead of <code>File</code> use <code>kotlinx-io</code> or Okio, instead of Retrofit use the Ktor client.</li>
          <li><b>Swift sees your code through Objective-C</b>, so some things look different there: default values are missing, for example. Exceptions need <code>@Throws</code>. The direct export to Swift is being developed further.</li>
          <li><b>For iPhone apps you need a Mac</b> with Xcode.</li>
          <li>Start small: share one part, such as the checks or the network calls, and leave the rest.</li>
        </ul>`,
      tip: 'On <b>kmp.jetbrains.com</b> there is a wizard that creates a project for the platforms you choose.'
    }
  ],
  exercises: [
    {
      id: 'mp-shared',
      title: 'Prepare it for sharing',
      instructions: `<p><code>Greeter</code> asks for the hour and the language directly, so it is tied to one platform. Separate it:</p>
        <ul>
          <li>An interface <code>Platform</code> with <code>val language: String</code> and <code>fun hour(): Int</code>.</li>
          <li><code>Greeter(platform)</code> with <code>greet(name)</code>: before 12 <code>Good morning, Ada</code>, before 18 <code>Good afternoon, Ada</code>, otherwise <code>Good evening, Ada</code>. For the language <code>"de"</code>: <code>Guten Morgen</code>, <code>Guten Tag</code>, <code>Guten Abend</code>. All other languages get English.</li>
          <li>The hour must be asked again at each greeting.</li>
        </ul>`,
      starter: kt`
class Greeter {
    fun greet(name: String): String {
        val hour = 9              // from the system
        return if (hour < 12) "Good morning, $name" else "Good evening, $name"
    }
}

fun main() {
    println(Greeter().greet("Ada"))
}`,
      hint: 'private val words = mapOf("en" to listOf("Good morning", ...), "de" to listOf(...)). Index: when { hour < 12 -> 0; hour < 18 -> 1; else -> 2 }.',
      solution: kt`
interface Platform {
    val language: String
    fun hour(): Int
}

class Greeter(private val platform: Platform) {
    private val words = mapOf(
        "en" to listOf("Good morning", "Good afternoon", "Good evening"),
        "de" to listOf("Guten Morgen", "Guten Tag", "Guten Abend")
    )

    fun greet(name: String): String {
        val list = words[platform.language] ?: words.getValue("en")
        val hour = platform.hour()
        val index = when { hour < 12 -> 0; hour < 18 -> 1; else -> 2 }
        return "\${list[index]}, $name"
    }
}

fun main() {
    val android = object : Platform {
        override val language = "de"
        override fun hour() = 9
    }
    println(Greeter(android).greet("Ada"))
}`,
      tests: kt`
class Fake(override val language: String, var h: Int) : Platform { override fun hour() = h }
test("English") { assertEquals(listOf("Good morning, Ada", "Good afternoon, Ada", "Good afternoon, Ada", "Good evening, Ada"), listOf(11, 12, 17, 18).map { Greeter(Fake("en", it)).greet("Ada") }) }
test("German") { assertEquals(listOf("Guten Morgen, Ada", "Guten Tag, Ada", "Guten Abend, Ada"), listOf(0, 13, 23).map { Greeter(Fake("de", it)).greet("Ada") }) }
test("another language") { assertEquals("Good morning, Ada", Greeter(Fake("fr", 8)).greet("Ada")) }
test("asks each time") { val f = Fake("en", 8); val g = Greeter(f); g.greet("a"); f.h = 20; assertEquals("Good evening, a", g.greet("a")) }`
    },
    {
      id: 'mp-sets',
      title: 'Who sees what?',
      instructions: `<p>Source sets depend on each other: <code>iosArm64Main</code> on <code>iosMain</code>, that on <code>commonMain</code>. The map gives for each set those it depends on <b>directly</b>.</p>
        <ul>
          <li><code>visible(set, dependsOn)</code>: the set itself and all it can see, directly or through others.</li>
          <li><code>missingActuals(expectIn, actualIn, targets, dependsOn)</code>: an <code>expect</code> stands in <code>expectIn</code>, there are <code>actual</code>s in <code>actualIn</code>. Return the targets that see the <code>expect</code> but no <code>actual</code>, in the given order.</li>
        </ul>`,
      starter: kt`
fun visible(set: String, dependsOn: Map<String, List<String>>): Set<String> = setOf(set)

fun missingActuals(expectIn: String, actualIn: Set<String>, targets: List<String>, dependsOn: Map<String, List<String>>): List<String> =
    emptyList()

fun main() {
    val sets = mapOf("iosArm64Main" to listOf("iosMain"), "iosMain" to listOf("commonMain"), "jvmMain" to listOf("commonMain"))
    println(visible("iosArm64Main", sets))
    println(missingActuals("commonMain", setOf("iosMain"), listOf("iosArm64Main", "jvmMain"), sets))
}`,
      hint: 'visible is recursive: setOf(set) + dependsOn[set].orEmpty().flatMap { visible(it, dependsOn) }. missingActuals filters the targets.',
      solution: kt`
fun visible(set: String, dependsOn: Map<String, List<String>>): Set<String> =
    setOf(set) + dependsOn[set].orEmpty().flatMap { visible(it, dependsOn) }

fun missingActuals(expectIn: String, actualIn: Set<String>, targets: List<String>, dependsOn: Map<String, List<String>>): List<String> =
    targets.filter { target ->
        val seen = visible(target, dependsOn)
        expectIn in seen && seen.none { it in actualIn }
    }

fun main() {
    val sets = mapOf("iosArm64Main" to listOf("iosMain"), "iosMain" to listOf("commonMain"), "jvmMain" to listOf("commonMain"))
    println(visible("iosArm64Main", sets))
    println(missingActuals("commonMain", setOf("iosMain"), listOf("iosArm64Main", "jvmMain"), sets))
}`,
      tests: kt`
val sets = mapOf("iosArm64Main" to listOf("iosMain"), "iosSimulatorArm64Main" to listOf("iosMain"), "iosMain" to listOf("commonMain"), "jvmMain" to listOf("commonMain"), "wasmJsMain" to listOf("webMain"), "webMain" to listOf("commonMain"))
val targets = listOf("jvmMain", "iosArm64Main", "iosSimulatorArm64Main", "wasmJsMain")
test("visible") { assertEquals(setOf("iosArm64Main", "iosMain", "commonMain"), visible("iosArm64Main", sets)); assertEquals(setOf("commonMain"), visible("commonMain", sets)) }
test("one actual for both iPhones") { assertEquals(listOf("jvmMain", "wasmJsMain"), missingActuals("commonMain", setOf("iosMain"), targets, sets)) }
test("nothing missing") { assertEquals(emptyList<String>(), missingActuals("commonMain", setOf("iosMain", "jvmMain", "webMain"), targets, sets)) }
test("an expect in iosMain") { assertEquals(listOf("iosSimulatorArm64Main"), missingActuals("iosMain", setOf("iosArm64Main"), targets, sets)) }`
    }
  ],
  quiz: [
    { q: 'What may common code use?', options: ['Everything from Java', 'Only what exists on every chosen platform', 'Nothing but the language', 'Only Compose'], answer: 1, explain: 'So no java.*, but multiplatform libraries such as Ktor and kotlinx.' },
    { q: 'You write <code>expect fun now(): Long</code> but no <code>actual</code> for iOS. What happens?', options: ['It returns 0 there', 'The compiler reports an error', 'The app crashes at the start', 'The Android version is used'], answer: 1, explain: 'Every target needs its actual.' },
    { q: 'Must an app with shared logic also share its screens?', options: ['Yes', 'No, each can keep its own interface', 'Only on Android', 'Only with SwiftUI'], answer: 1, explain: 'You decide how much to share.' },
    { q: 'Why is an interface often better than <code>expect</code>?', options: ['It is faster', 'A test can hand in a fake', 'It needs no implementation', 'Swift demands it'], answer: 1, explain: 'And it is ordinary Kotlin that everybody knows.' }
  ]
});
