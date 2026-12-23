window.LESSONS.push({
  id: 'context-parameters',
  title: 'Context Parameters',
  summary: 'Say what a function needs from its surroundings, without passing it by hand each time.',
  sections: [
    {
      heading: 'The parameter that travels everywhere',
      html: `
        <p>Some things are needed nearly everywhere: a logger, a clock, a database transaction, the current user. If you pass them as parameters, every call gets longer, even in functions that only hand them on. If you make them global, tests become hard.</p>
        <p><b>Context parameters</b> are the way in between. The function says what it needs in <code>context(...)</code>. The compiler finds it at the call.</p>`,
      examples: [
        { code: kt`
interface Logger { fun log(text: String) }
object Console : Logger { override fun log(text: String) = println("[log] $text") }

context(logger: Logger)
fun pay(amount: Int) {
    logger.log("paid $amount")
}

context(logger: Logger)
fun checkout(items: List<Int>) {
    logger.log("\${items.size} items")
    pay(items.sum())              // the logger goes along by itself
}

fun main() {
    context(Console) {
        checkout(listOf(2, 5))
    }
}` }
      ]
    },
    {
      heading: 'Checked before the program runs',
      html: `
        <p>There is no search at run time and no magic container. If no fitting object is around, the program does not compile. This is the difference from global variables and from many frameworks.</p>`,
      examples: [
        { expectError: true, code: kt`
interface Logger { fun log(text: String) }

context(logger: Logger)
fun pay(amount: Int) = logger.log("paid $amount")

fun main() {
    pay(5)
}` }
      ]
    },
    {
      heading: 'Where the compiler looks',
      html: `
        <p>It takes an object of the right <b>type</b> from: the block <code>context(x) { }</code>, the context parameters of the function you are in, and every <code>this</code>, for example inside <code>with(x) { }</code>. A context parameter you only pass on can be called <code>_</code>. Properties can have a context as well.</p>`,
      examples: [
        { code: kt`
class Currency(val sign: String, val rate: Double)

context(c: Currency)
val Int.price: String get() = "\${this * c.rate}\${c.sign}"

context(_: Currency)
fun printMenu() {
    println("tea \${2.price}")
    println("cake \${5.price}")
}

fun main() {
    context(Currency("$", 1.5)) { printMenu() }
    with(Currency("kr", 10.0)) { printMenu() }
}` }
      ]
    },
    {
      heading: 'Context, receiver or parameter?',
      html: `
        <table class="tbl">
          <tr><th></th><th>Use it for</th><th>Example</th></tr>
          <tr><td>Parameter</td><td>what the function works on</td><td><code>pay(amount)</code></td></tr>
          <tr><td>Receiver</td><td>the one object it belongs to</td><td><code>order.pay()</code></td></tr>
          <tr><td>Context</td><td>the surroundings it needs</td><td><code>context(logger: Logger)</code></td></tr>
        </table>
        <p>Use narrow types as contexts: <code>Logger</code> or <code>Clock</code>, never <code>String</code> or <code>Int</code>. Since the compiler searches by type, two objects of the same type in the same place would be ambiguous.</p>
        <p>Context parameters became stable in Kotlin 2.4. Older code and articles show <i>context receivers</i>, an earlier attempt without names, which is gone.</p>`,
      tip: 'If a function has more than two or three contexts, it probably does too much.'
    }
  ],
  exercises: [
    {
      id: 'cx-clock',
      title: 'What time is it?',
      instructions: '<p>Write <code>greeting(name)</code> with a <code>Clock</code> as context. Before 12 it gives <code>"Good morning, Ada"</code>, otherwise <code>"Good evening, Ada"</code>. With a fixed clock it is easy to test.</p>',
      starter: kt`
interface Clock { val hour: Int }
class FixedClock(override val hour: Int) : Clock

fun greeting(name: String): String = "Hello, $name"

fun main() {
    context(FixedClock(9)) { println(greeting("Ada")) }
}`,
      hint: 'context(clock: Clock) on the line before fun, then clock.hour < 12.',
      solution: kt`
interface Clock { val hour: Int }
class FixedClock(override val hour: Int) : Clock

context(clock: Clock)
fun greeting(name: String): String =
    if (clock.hour < 12) "Good morning, $name" else "Good evening, $name"

fun main() {
    context(FixedClock(9)) { println(greeting("Ada")) }
}`,
      tests: kt`
test("morning") { assertEquals("Good morning, Ada", context(FixedClock(9)) { greeting("Ada") }) }
test("evening") { assertEquals("Good evening, Bo", context(FixedClock(12)) { greeting("Bo") }) }
test("uses a context") { assertTrue("context(clock" in source || "context(c" in source, "Use a context parameter.") }`
    },
    {
      id: 'cx-transaction',
      title: 'Only inside a transaction',
      instructions: `<p><code>save</code> must only be possible inside <code>transaction { }</code>. Give <code>save</code> a <code>Transaction</code> as context, and write <code>transaction(block)</code>: it creates a <code>Transaction</code>, runs the block with it as context and returns the list of changes. If the block throws, it returns an empty list.</p>`,
      starter: kt`
class Transaction { val changes = mutableListOf<String>() }

fun save(what: String) { }

fun main() {
    // println(transaction { save("order"); save("payment") })
}`,
      hint: 'fun transaction(block: context(Transaction) () -> Unit): List<String>. Inside: val t = Transaction(); try { block(t); ... }',
      solution: kt`
class Transaction { val changes = mutableListOf<String>() }

context(t: Transaction)
fun save(what: String) { t.changes += what }

fun transaction(block: context(Transaction) () -> Unit): List<String> {
    val t = Transaction()
    return try {
        block(t)
        t.changes.toList()
    } catch (e: Exception) {
        emptyList()
    }
}

fun main() {
    println(transaction { save("order"); save("payment") })
}`,
      tests: kt`
test("two changes") { assertEquals(listOf("order", "payment"), transaction { save("order"); save("payment") }) }
test("all or nothing") { assertEquals(emptyList<String>(), transaction { save("order"); error("card refused") }) }
test("each has its own") { transaction { save("a") }; assertEquals(listOf("b"), transaction { save("b") }) }`
    }
  ],
  quiz: [
    { q: 'When does the compiler look for a context argument?', options: ['At run time', 'While compiling, at each call', 'When the class is loaded', 'Never'], answer: 1, explain: 'If there is none, you get an error, not a crash.' },
    { q: 'By what does it choose the object?', options: ['By name', 'By type', 'By order', 'By annotation'], answer: 1, explain: 'So use types that say what they are for.' },
    { q: 'What is a good context?', options: ['The amount to pay', 'A logger or a transaction', 'A String', 'The result'], answer: 1, explain: 'Something from the surroundings that many functions need.' },
    { q: 'How do you name a context parameter you only pass on?', options: ['it', '_', 'this', 'You cannot'], answer: 1, explain: 'context(_: Logger)' }
  ]
});
