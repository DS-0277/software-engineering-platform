window.LESSONS.push({
  id: 'null-tools',
  title: 'let, requireNotNull, !! and lateinit',
  summary: 'The other tools for missing values, and a simple way to choose between them.',
  sections: [
    {
      heading: '?.let: do something only if it is there',
      html: `
        <p><code>value?.let { ... }</code> runs the block only when the value is not null. Inside, the value is called <code>it</code>, or whatever name you give it. The block's last line is the result.</p>
        <p>Use it when you need the value in the middle of something, such as an argument. If you only want to print or call one thing, a plain <code>if</code> is just as good.</p>`,
      examples: [
        { code: kt`
fun send(address: String) = println("sent to $address")

fun main() {
    val email: String? = "ada@example.com"
    val phone: String? = null

    email?.let { send(it) }
    phone?.let { send(it) }           // nothing happens

    val label = email?.let { address -> "Mail: $address" } ?: "no mail"
    println(label)
}` }
      ]
    },
    {
      heading: 'requireNotNull: null would be a mistake',
      html: `
        <p>Sometimes null means that someone called your function wrongly. Then say so loudly and early. <code>requireNotNull</code> throws with your message. After it, the compiler knows that the value is there. <code>checkNotNull</code> does the same for the state of an object.</p>`,
      examples: [
        { code: kt`
fun invoice(customer: String?): String {
    requireNotNull(customer) { "an invoice needs a customer" }
    return "Invoice for \${customer.uppercase()}"
}

fun main() {
    println(invoice("Ada"))
    println(runCatching { invoice(null) }.exceptionOrNull()?.message)
}` }
      ]
    },
    {
      heading: '!!: trust me',
      html: `
        <p><code>value!!</code> tells the compiler: this is not null, trust me. If you are wrong, the program throws a <code>NullPointerException</code>, the very crash Kotlin was built to prevent, and the message does not say why.</p>
        <p>It has a place in short experiments and tests. In real code there is nearly always something better.</p>`,
      examples: [
        { expectError: true, code: kt`
fun main() {
    val prices = mapOf("tea" to 2)
    println(prices["tea"]!!)
    println(prices["juice"]!!)
}` }
      ],
      tip: 'Seeing <code>!!</code> in a review? Ask: what should happen when it is null after all? The answer is usually <code>?: return</code>, <code>?: default</code> or <code>requireNotNull</code> with a message.'
    },
    {
      heading: 'lateinit: it will be there soon',
      html: `
        <p>Some properties get their value after the object is created, for example in a setup function of a test or an Android screen. Making them nullable would force a check on every use.</p>
        <p><code>lateinit var</code> promises the compiler that you will set it before you read it. If you forget, you get an exception that names the property. It works for classes, not for <code>Int</code> and other basic types.</p>`,
      examples: [
        { expectError: true, caption: 'Reading too early gives a clear error.', code: kt`
class Printer(val name: String)

class Office {
    lateinit var printer: Printer

    fun setUp() { printer = Printer("Laser") }
    fun ready() = ::printer.isInitialized
}

fun main() {
    val office = Office()
    println(office.ready())
    office.setUp()
    println(office.printer.name)
    println(Office().printer.name)
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'nl-let',
      title: 'Only when there is a tip',
      instructions: '<p>Complete <code>receipt</code>. It returns <code>"total 12, tip 2"</code>, or just <code>"total 12"</code> when the tip is null. Use <code>?.let</code> with <code>?:</code>.</p>',
      starter: kt`
fun receipt(total: Int, tip: Int?): String {
    return "total $total"
}

fun main() {
    println(receipt(12, 2))
}`,
      hint: 'tip?.let { ", tip $it" } ?: "" gives the second half.',
      solution: kt`
fun receipt(total: Int, tip: Int?): String {
    val extra = tip?.let { ", tip $it" } ?: ""
    return "total $total$extra"
}

fun main() {
    println(receipt(12, 2))
}`,
      tests: kt`
test("with a tip") { assertEquals("total 12, tip 2", receipt(12, 2)) }
test("without") { assertEquals("total 12", receipt(12, null)) }
test("uses let") { assertTrue(Regex("\\?\\.let").containsMatchIn(source), "Try ?.let here.") }`
    },
    {
      id: 'nl-bang',
      title: 'Get rid of !!',
      instructions: '<p>This code crashes for unknown drinks. Remove both <code>!!</code>. An unknown drink costs 0 and is left out of the count: <code>bill(listOf("tea", "juice"))</code> returns <code>"1 drinks, 2"</code>.</p>',
      starter: kt`
val prices = mapOf("tea" to 2, "latte" to 4)

fun bill(drinks: List<String>): String {
    var total = 0
    var count = 0
    for (drink in drinks) {
        total += prices[drink]!!
        if (prices[drink]!! > 0) count++
    }
    return "$count drinks, $total"
}

fun main() {
    println(bill(listOf("tea", "juice")))
}`,
      hint: 'val price = prices[drink] ?: continue, as the first line of the loop.',
      solution: kt`
val prices = mapOf("tea" to 2, "latte" to 4)

fun bill(drinks: List<String>): String {
    var total = 0
    var count = 0
    for (drink in drinks) {
        val price = prices[drink] ?: continue
        total += price
        count++
    }
    return "$count drinks, $total"
}

fun main() {
    println(bill(listOf("tea", "juice")))
}`,
      tests: kt`
test("one unknown") { assertEquals("1 drinks, 2", bill(listOf("tea", "juice"))) }
test("all known") { assertEquals("3 drinks, 10", bill(listOf("tea", "latte", "latte"))) }
test("no !!") { assertFalse("!!" in source, "Both !! should be gone.") }`
    },
    {
      id: 'nl-require',
      title: 'Fail with a reason',
      instructions: '<p>Complete <code>deliver</code>. If <code>address</code> is null, throw an <code>IllegalArgumentException</code> with the message <code>"no address for Ada"</code> (using the real name). Otherwise return <code>"Ada, 5 Oak Street"</code>.</p>',
      starter: kt`
fun deliver(name: String, address: String?): String {
    return "$name, $address"
}

fun main() {
    println(deliver("Ada", "5 Oak Street"))
}`,
      hint: 'requireNotNull(address) { "no address for $name" }',
      solution: kt`
fun deliver(name: String, address: String?): String {
    requireNotNull(address) { "no address for $name" }
    return "$name, $address"
}

fun main() {
    println(deliver("Ada", "5 Oak Street"))
}`,
      tests: kt`
test("with an address") { assertEquals("Ada, 5 Oak Street", deliver("Ada", "5 Oak Street")) }
test("without one") { assertEquals("no address for Ben", assertThrows<IllegalArgumentException> { deliver("Ben", null) }.message) }`
    }
  ],
  quiz: [
    { q: '<code>x?.let { println(it) }</code> with x = null. What happens?', options: ['Prints null', 'Prints nothing', 'Throws', 'Does not compile'], answer: 1, explain: 'The safe call stops before let is called.' },
    { q: 'What is the main problem with <code>!!</code>?', options: ['It is slow', 'It can crash, and the message does not say why', 'It is deprecated', 'It only works with text'], answer: 1, explain: 'requireNotNull crashes too, but with a reason you wrote.' },
    { q: 'What happens if you read a <code>lateinit</code> property too early?', options: ['You get null', 'You get an exception naming the property', 'You get an empty object', 'It waits'], answer: 1, explain: 'It throws UninitializedPropertyAccessException.' },
    { q: 'Which can be <code>lateinit</code>?', options: ['<code>val name: String</code>', '<code>var count: Int</code>', '<code>var name: String</code>', '<code>var name: String?</code>'], answer: 2, explain: 'It has to be a var, not nullable, and not a basic type like Int.' }
  ]
});
