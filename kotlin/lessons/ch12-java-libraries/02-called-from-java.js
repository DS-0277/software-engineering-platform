window.LESSONS.push({
  id: 'called-from-java',
  title: 'Being Called from Java',
  summary: 'What your Kotlin code looks like from the other side, and the annotations that tidy it up.',
  sections: [
    {
      heading: 'What Java sees',
      html: `
        <p>Java does not know top-level functions, properties or default values. The compiler translates them into something that Java understands:</p>
        <table class="tbl">
          <tr><th>In Kotlin</th><th>From Java</th></tr>
          <tr><td>a function in <code>Text.kt</code></td><td><code>TextKt.shorten("…")</code></td></tr>
          <tr><td><code>val name</code> / <code>var name</code></td><td><code>getName()</code> / <code>setName(…)</code></td></tr>
          <tr><td>an extension function</td><td>a static method, with the receiver as its first parameter</td></tr>
          <tr><td><code>object Config</code></td><td><code>Config.INSTANCE.load()</code></td></tr>
          <tr><td>a <code>companion object</code></td><td><code>User.Companion.parse("…")</code></td></tr>
          <tr><td>default values</td><td>only the version with all parameters</td></tr>
          <tr><td><code>const val</code></td><td>a static constant</td></tr>
        </table>
        <p>If Java never calls your code, ignore all this and use none of the annotations in this lesson.</p>`
    },
    {
      heading: '@JvmStatic, @JvmField and @JvmName',
      html: `
        <ul>
          <li><code>@JvmStatic</code> on a function in an <code>object</code> or companion: Java can write <code>User.parse(…)</code>.</li>
          <li><code>@JvmField</code> on a property: Java sees a plain field instead of a getter.</li>
          <li><code>@JvmName("…")</code>: another name for Java. At the top of a file, <code>@file:JvmName("Texts")</code> turns <code>TextKt</code> into <code>Texts</code>.</li>
        </ul>`,
      examples: [
        { caption: 'For Kotlin nothing changes:', code: kt`
class User(val name: String) {
    companion object {
        @JvmField val GUEST = User("guest")

        @JvmStatic fun parse(text: String) = User(text.trim())
    }
}

fun main() {
    println(User.parse(" Ada ").name)
    println(User.GUEST.name)
}` },
        { noRun: true, lang: 'java', caption: 'And Java can write:', code: `
User ada = User.parse(" Ada ");       // without @JvmStatic: User.Companion.parse(...)
User guest = User.GUEST;              // without @JvmField: User.Companion.getGUEST()` }
      ]
    },
    {
      heading: '@JvmOverloads: default values for Java',
      html: `
        <p>With this annotation the compiler creates one more method for each parameter with a default value, leaving them out from right to left. Java cannot leave out one in the middle, and it has no named arguments.</p>`,
      examples: [
        { code: kt`
@JvmOverloads
fun label(text: String, width: Int = 12, fill: Char = '.') =
    text.padEnd(width, fill)

fun main() {
    println(label("tea", fill = '-'))      // only Kotlin can do this
}` },
        { noRun: true, lang: 'java', code: `
LabelsKt.label("tea");
LabelsKt.label("tea", 8);
LabelsKt.label("tea", 8, '-');` }
      ]
    },
    {
      heading: '@Throws: tell Java about exceptions',
      html: `
        <p>Java refuses to compile a <code>catch (IOException e)</code> if no method in the <code>try</code> declares it. Kotlin functions declare nothing, unless you say <code>@Throws(IOException::class)</code>.</p>`,
      examples: [
        { noRun: true, code: kt`
@Throws(IOException::class)
fun loadConfig(path: String): Config = ...` }
      ]
    },
    {
      heading: 'More things to know',
      html: `
        <ul>
          <li><b>Null checks:</b> if Java passes <code>null</code> to a parameter of type <code>String</code>, your function throws at once, at its first line. Good: the error appears where it was made.</li>
          <li><b>Interfaces:</b> functions with a body become real <code>default</code> methods of the Java interface.</li>
          <li><b>Lists:</b> a <code>List</code> that is read-only in Kotlin is an ordinary <code>java.util.List</code> for Java. Java can call <code>add</code> on it. Hand out a copy if this matters.</li>
          <li><b>Suspend functions:</b> Java sees one more parameter, the continuation of Chapter 10. Offer a version with <code>CompletableFuture</code> instead.</li>
          <li><b>Value classes:</b> functions that take them have strange names in bytecode and cannot be called from Java. <code>@JvmExposeBoxed</code> creates a callable version. It is still marked as experimental.</li>
        </ul>`,
      tip: 'In IntelliJ IDEA, <b>Tools, Kotlin, Show Kotlin Bytecode, Decompile</b> shows any Kotlin file as Java. There is no better way to find out what a feature costs and how Java sees it.'
    }
  ],
  exercises: [
    {
      id: 'jb-facade',
      title: 'A friendly face for Java',
      instructions: `<p>A Java team wants to use your <code>Money</code> class. Prepare it:</p>
        <ul>
          <li><code>Money.of(12.5)</code> must work from Java without <code>Companion</code>.</li>
          <li><code>Money.ZERO</code> must be a plain field.</li>
          <li><code>format</code> must be callable with one, two or three arguments.</li>
        </ul>
        <p>Nothing changes for Kotlin. The checks look at your code for the annotations.</p>`,
      starter: kt`
class Money(val cents: Int) {
    companion object {
        val ZERO = Money(0)
        fun of(amount: Double) = Money((amount * 100).toInt())
    }
}

fun format(money: Money, currency: String = "€", decimals: Boolean = true): String =
    if (decimals) "\${money.cents / 100}.\${(money.cents % 100).toString().padStart(2, '0')} $currency"
    else "\${money.cents / 100} $currency"

fun main() {
    println(format(Money.of(12.5)))
}`,
      hint: '@JvmField val ZERO, @JvmStatic fun of, @JvmOverloads fun format',
      solution: kt`
class Money(val cents: Int) {
    companion object {
        @JvmField val ZERO = Money(0)
        @JvmStatic fun of(amount: Double) = Money((amount * 100).toInt())
    }
}

@JvmOverloads
fun format(money: Money, currency: String = "€", decimals: Boolean = true): String =
    if (decimals) "\${money.cents / 100}.\${(money.cents % 100).toString().padStart(2, '0')} $currency"
    else "\${money.cents / 100} $currency"

fun main() {
    println(format(Money.of(12.5)))
}`,
      tests: kt`
val flat = source.replace(Regex("\\s+"), " ")
test("of without Companion") { assertTrue("@JvmStatic fun of" in flat, "Java still has to write Money.Companion.of(...).") }
test("ZERO is a field") { assertTrue("@JvmField val ZERO" in flat, "Java still has to write Money.Companion.getZERO().") }
test("format with fewer arguments") { assertTrue("@JvmOverloads fun format" in flat, "Java can only call format with all three arguments.") }
test("Kotlin sees no difference") { assertEquals("12.50 €", format(Money.of(12.5))); assertEquals(0, Money.ZERO.cents) }`
    },
    {
      id: 'jb-overloads',
      title: 'How many does Java get?',
      instructions: '<p>Write <code>overloads(params)</code>. Each parameter is a pair of its name and whether it has a default value. Return the parameter lists that Java sees with <code>@JvmOverloads</code>, the longest first: leave out the parameters with a default one by one, from the right. Parameters without a default always stay.</p>',
      starter: kt`
fun overloads(params: List<Pair<String, Boolean>>): List<List<String>> = emptyList()

fun main() {
    overloads(listOf("text" to false, "width" to true, "fill" to true)).forEach { println(it) }
}`,
      hint: 'Collect the names of those with a default. For n in 0..defaults.size, leave out the last n of them: defaults.takeLast(n).',
      solution: kt`
fun overloads(params: List<Pair<String, Boolean>>): List<List<String>> {
    val names = params.map { it.first }
    val optional = params.filter { it.second }.map { it.first }
    return (0..optional.size).map { n -> names - optional.takeLast(n).toSet() }
}

fun main() {
    overloads(listOf("text" to false, "width" to true, "fill" to true)).forEach { println(it) }
}`,
      tests: kt`
test("label") { assertEquals(listOf(listOf("text", "width", "fill"), listOf("text", "width"), listOf("text")), overloads(listOf("text" to false, "width" to true, "fill" to true))) }
test("nothing optional") { assertEquals(listOf(listOf("a", "b")), overloads(listOf("a" to false, "b" to false))) }
test("a default in the middle") { assertEquals(listOf(listOf("a", "b", "c"), listOf("a", "c")), overloads(listOf("a" to false, "b" to true, "c" to false))) }`
    }
  ],
  quiz: [
    { q: 'A file <code>Text.kt</code> has the function <code>shorten</code>. How does Java call it?', options: ['<code>shorten("…")</code>', '<code>TextKt.shorten("…")</code>', '<code>Text.shorten("…")</code>', 'It cannot'], answer: 1, explain: 'With @file:JvmName you choose a nicer name.' },
    { q: 'What does <code>@JvmStatic</code> do in a companion object?', options: ['It makes the function faster', 'Java can call it on the class directly', 'It makes the function private', 'It creates a constant'], answer: 1, explain: 'Without it, Java goes through Companion.' },
    { q: 'How many versions does <code>@JvmOverloads fun f(a: Int, b: Int = 1, c: Int = 2)</code> give Java?', options: ['1', '3', '4', '2'], answer: 1, explain: '(a, b, c), (a, b) and (a). Leaving out only b is not possible.' },
    { q: 'Java passes <code>null</code> to a Kotlin parameter of type <code>String</code>. What happens?', options: ['Nothing', 'A NullPointerException at the start of the function', 'null becomes ""', 'It does not compile'], answer: 1, explain: 'The compiler inserts a check into every public function.' }
  ]
});
