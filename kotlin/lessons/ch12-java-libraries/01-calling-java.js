window.LESSONS.push({
  id: 'calling-java',
  title: 'Calling Java from Kotlin',
  summary: 'Thirty years of Java libraries, used as if they had been written for Kotlin.',
  sections: [
    {
      heading: 'Two languages, one program',
      html: `
        <p>On the JVM, Kotlin and Java compile to the same bytecode. A Kotlin file can use a Java class from the file next door or from any library, without a bridge and without wrapping. Whole companies have moved from Java to Kotlin one file at a time.</p>
        <p>The Run button of this course runs Kotlin without a JVM, so there is no Java library here. Examples with <code>java.…</code> are therefore shown with their output, not run. Everything else in this chapter runs as always.</p>`,
      examples: [
        { noRun: true, caption: 'Prints 2026-12-23 and [tea, cake]', code: kt`
import java.time.LocalDate
import java.util.ArrayList

fun main() {
    val today = LocalDate.of(2026, 12, 23)
    println(today)

    val list = ArrayList<String>()      // a Java class...
    list += "tea"                       // ...with Kotlin operators
    list.add("cake")
    println(list)
}` }
      ]
    },
    {
      heading: 'Getters and setters become properties',
      html: `
        <p>Where Java has <code>getName()</code> and <code>setName(…)</code>, you write <code>name</code>. For a <code>boolean isOpen()</code> the property is called <code>isOpen</code>. If there is only a setter, you have to call it as a function.</p>`,
      examples: [
        { noRun: true, lang: 'java', caption: 'The Java class', code: `
public class Shop {
    private String name;
    private boolean open;
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public boolean isOpen() { return open; }
    public void setOpen(boolean open) { this.open = open; }
}` },
        { noRun: true, caption: 'Used from Kotlin', code: kt`
val shop = Shop()              // no new
shop.name = "Corner shop"      // calls setName
if (!shop.isOpen) shop.isOpen = true
println(shop.name)             // calls getName` }
      ]
    },
    {
      heading: 'SAM conversion: a lambda for an interface',
      html: `
        <p>Many Java methods want an object of an interface with a <b>s</b>ingle <b>a</b>bstract <b>m</b>ethod: <code>Runnable</code>, <code>Comparator</code>, click listeners. Kotlin takes a lambda there. If the compiler has to know which interface is meant, write its name in front: <code>Runnable { }</code>.</p>
        <p>For Kotlin interfaces this works too, if you mark them with <code>fun interface</code>.</p>`,
      examples: [
        { noRun: true, code: kt`
val pool = Executors.newFixedThreadPool(4)
pool.execute { println("in the pool") }        // a Runnable

val task = Runnable { println("later") }       // when there is no parameter type to go by
pool.execute(task)` },
        { caption: 'The same with an interface of your own:', code: kt`
fun interface Listener {
    fun onClick(button: String)
}

fun press(button: String, listener: Listener) = listener.onClick(button)

fun main() {
    press("OK") { println("$it was pressed") }
    val log = Listener { println("log: $it") }
    press("Cancel", log)
}` }
      ]
    },
    {
      heading: 'No checked exceptions',
      html: `
        <p>In Java the compiler forces you to catch or declare an <code>IOException</code>. Kotlin does not know this rule. That makes for less noise, but nobody reminds you any more. Read the documentation of the Java method, and decide where in your program an error can be dealt with.</p>`
    },
    {
      heading: 'Names, nulls and other small things',
      html: `
        <ul>
          <li>Everything that comes from Java may be <code>null</code>, unless the Java code has annotations such as <code>@Nullable</code>. This is the <b>platform type</b> <code>String!</code> of Chapter 3. Give the value a type at the border: <code>val name: String? = shop.name</code>.</li>
          <li>Java methods whose names are keywords in Kotlin go into backticks: <code>mock.\`when\`(…)</code>, <code>System.\`in\`</code>.</li>
          <li><code>Shop::class.java</code> gives the Java <code>Class</code> that some libraries ask for.</li>
          <li>Static methods are called on the class: <code>Math.max(1, 2)</code>, <code>LocalDate.now()</code>.</li>
          <li>Prefer the Kotlin way if there is one: <code>maxOf(1, 2)</code> instead of <code>Math.max</code>, <code>list.sorted()</code> instead of <code>Collections.sort</code>.</li>
        </ul>`,
      tip: 'IntelliJ IDEA translates Java for you: copy Java code and paste it into a Kotlin file. The result works, but have a second look at it. It is Java written with Kotlin words, often with more <code>!!</code> than necessary.'
    }
  ],
  exercises: [
    {
      id: 'jc-wrap',
      title: 'Make an old API pleasant',
      instructions: `<p><code>OldPrinter</code> stands for a Java class that you cannot change: it answers with <code>null</code>, with -1 and with getters. Write three extensions around it:</p>
        <ul>
          <li>the property <code>title</code>: the trimmed name, or <code>"unnamed"</code> if it is null or blank</li>
          <li>the property <code>pagesLeft</code>: <code>null</code> instead of -1</li>
          <li><code>onReady { … }</code>: takes a lambda instead of a <code>ReadyListener</code> object</li>
        </ul>`,
      starter: kt`
interface ReadyListener { fun onReady(printer: OldPrinter) }

class OldPrinter(private val name: String?, private val pages: Int) {
    private var listener: ReadyListener? = null
    fun getName(): String? = name
    fun getRemainingPages(): Int = pages          // -1 means: unknown
    fun setReadyListener(l: ReadyListener) { listener = l }
    fun warmUp() { listener?.onReady(this) }
}

// your extensions

fun main() {
    val printer = OldPrinter("  Inky ", -1)
    printer.warmUp()
}`,
      hint: 'val OldPrinter.title: String get() = getName()?.trim()?.ifEmpty { null } ?: "unnamed"',
      solution: kt`
interface ReadyListener { fun onReady(printer: OldPrinter) }

class OldPrinter(private val name: String?, private val pages: Int) {
    private var listener: ReadyListener? = null
    fun getName(): String? = name
    fun getRemainingPages(): Int = pages          // -1 means: unknown
    fun setReadyListener(l: ReadyListener) { listener = l }
    fun warmUp() { listener?.onReady(this) }
}

val OldPrinter.title: String
    get() = getName()?.trim()?.ifEmpty { null } ?: "unnamed"

val OldPrinter.pagesLeft: Int?
    get() = getRemainingPages().takeIf { it >= 0 }

fun OldPrinter.onReady(action: (OldPrinter) -> Unit) =
    setReadyListener(object : ReadyListener {
        override fun onReady(printer: OldPrinter) = action(printer)
    })

fun main() {
    val printer = OldPrinter("  Inky ", -1)
    printer.onReady { println("\${it.title} is ready, pages: \${it.pagesLeft ?: "?"}") }
    printer.warmUp()
}`,
      tests: kt`
test("title") { assertEquals("Inky", OldPrinter("  Inky ", 1).title); assertEquals("unnamed", OldPrinter(null, 1).title); assertEquals("unnamed", OldPrinter("   ", 1).title) }
test("pagesLeft") { assertEquals(null, OldPrinter("a", -1).pagesLeft); assertEquals(0, OldPrinter("a", 0).pagesLeft); assertEquals(12, OldPrinter("a", 12).pagesLeft) }
test("onReady") { var seen = ""; val p = OldPrinter("Inky", 1); p.onReady { seen = it.title }; p.warmUp(); assertEquals("Inky", seen) }`
    },
    {
      id: 'jc-fun',
      title: 'Ready for lambdas',
      instructions: '<p><code>Validator</code> is an ordinary interface, so each check needs an <code>object : Validator</code>. Change it so that a lambda is enough, write <code>and</code> (an infix function: both must be fine), and rewrite the two validators <code>notBlank</code> and <code>short</code> (at most 10 characters) as lambdas.</p>',
      starter: kt`
interface Validator {
    fun isValid(text: String): Boolean
}

val notBlank = object : Validator {
    override fun isValid(text: String) = text.isNotBlank()
}
val short = object : Validator {
    override fun isValid(text: String) = text.length <= 10
}

fun main() {
    println(notBlank.isValid("tea"))
}`,
      hint: 'fun interface Validator, val notBlank = Validator { it.isNotBlank() }, infix fun Validator.and(other: Validator) = Validator { isValid(it) && other.isValid(it) }',
      solution: kt`
fun interface Validator {
    fun isValid(text: String): Boolean
}

val notBlank = Validator { it.isNotBlank() }
val short = Validator { it.length <= 10 }

infix fun Validator.and(other: Validator) =
    Validator { isValid(it) && other.isValid(it) }

fun main() {
    println((notBlank and short).isValid("tea"))
}`,
      tests: kt`
test("the two") { assertTrue(notBlank.isValid("a")); assertFalse(notBlank.isValid(" ")); assertTrue(short.isValid("1234567890")); assertFalse(short.isValid("12345678901")) }
test("and") { val both = notBlank and short; assertTrue(both.isValid("tea")); assertFalse(both.isValid("")); assertFalse(both.isValid("a very long name")) }
test("a lambda is enough") { val even = Validator { it.length % 2 == 0 }; assertTrue((even and short).isValid("ab")) }
test("no objects left") { assertFalse(source.contains("object :"), "Use lambdas for both validators.") }`
    }
  ],
  quiz: [
    { q: 'A Java class has <code>getTitle()</code> and <code>setTitle(String)</code>. How do you set the title in Kotlin?', options: ['<code>book.setTitle = "x"</code>', '<code>book.title = "x"</code>', '<code>book.title("x")</code>', '<code>book-&gt;title("x")</code>'], answer: 1, explain: 'A pair of getter and setter becomes a property.' },
    { q: 'What does SAM stand for?', options: ['Simple Access Modifier', 'Single Abstract Method', 'Static And Mutable', 'Safe Assignment Mode'], answer: 1, explain: 'Interfaces with exactly one abstract method accept a lambda.' },
    { q: 'A Java method declares <code>throws IOException</code>. What does Kotlin demand?', options: ['A try block', 'Nothing', 'A throws clause', 'An annotation'], answer: 1, explain: 'There are no checked exceptions. You still have to think about them.' },
    { q: 'A Java library has a method <code>when</code>. How do you call it?', options: ['Not at all', 'with backticks: <code>`when`(x)</code>', '<code>_when(x)</code>', '<code>@when(x)</code>'], answer: 1, explain: 'Backticks allow any name, even a keyword.' }
  ]
});
