window.LESSONS.push({
  id: 'objects',
  title: 'object and companion object',
  summary: 'Things that exist exactly once, functions that belong to a class, and objects without a class.',
  sections: [
    {
      heading: 'object: a class with one instance',
      html: `
        <p>Write <code>object</code> instead of <code>class</code>, and you get the class and its only instance in one step. It is created when it is first used. Other languages need a pattern for this, the <b>singleton</b>. Kotlin needs a word.</p>`,
      examples: [
        { code: kt`
object Till {
    private var cents = 0
    fun add(amount: Int) { cents += amount }
    val total get() = cents / 100.0
}

fun main() {
    Till.add(350)
    Till.add(125)
    println(Till.total)
}` }
      ],
      tip: 'An <code>object</code> that holds changing data is a global variable in disguise. Everything can change it, and tests influence each other. Prefer objects without state, and pass the rest in.'
    },
    {
      heading: 'companion object',
      html: `
        <p>Kotlin has no <code>static</code>. What belongs to the class and not to one object goes into its <code>companion object</code>. You call it through the class name. Typical contents are constants and <b>factory functions</b>, which create objects and have a telling name.</p>
        <p>With a private constructor, the factory is the only way in, and it may say no.</p>`,
      examples: [
        { code: kt`
class Email private constructor(val value: String) {
    companion object {
        const val MAX_LENGTH = 60

        fun parse(text: String): Email? {
            val clean = text.trim().lowercase()
            return if ("@" in clean && clean.length <= MAX_LENGTH) Email(clean) else null
        }
    }
}

fun main() {
    println(Email.MAX_LENGTH)
    println(Email.parse(" Ada@Example.com ")?.value)
    println(Email.parse("nonsense"))
}` }
      ]
    },
    {
      heading: 'Object expressions',
      html: `
        <p>Sometimes you need one object of an interface, once, right here. An <b>object expression</b> creates it without naming a class. It can use and even change the variables around it.</p>`,
      examples: [
        { code: kt`
interface Listener {
    fun onClick()
    fun onClose()
}

fun main() {
    var clicks = 0
    val listener = object : Listener {
        override fun onClick() { clicks++ }
        override fun onClose() = println("closed after $clicks clicks")
    }
    listener.onClick()
    listener.onClick()
    listener.onClose()

    val point = object { val x = 3; val y = 4 }     // no interface needed
    println(point.x * point.y)
}` }
      ]
    },
    {
      heading: 'data object',
      html: `
        <p>Printing a plain object gives a name with a number behind it. A <code>data object</code> prints just its name. That is what you want when an object stands for a case without data, next to data classes. The next chapter is full of them.</p>`,
      examples: [
        { code: kt`
data object Loading
data class Loaded(val items: Int)

fun main() {
    println(Loading)
    println(Loaded(3))
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ob-factory',
      title: 'A factory that may refuse',
      instructions: '<p>Make the constructor of <code>Percent</code> private. Add a companion object with <code>of(value: Int): Percent?</code>, which returns null unless the value is from 0 to 100, and a constant <code>FULL</code> for 100 percent.</p>',
      starter: kt`
class Percent(val value: Int)

fun main() {
    println(Percent(40).value)
}`,
      hint: 'class Percent private constructor(val value: Int) { companion object { val FULL = Percent(100) ... } }',
      solution: kt`
class Percent private constructor(val value: Int) {
    companion object {
        val FULL = Percent(100)
        fun of(value: Int): Percent? = if (value in 0..100) Percent(value) else null
    }
}

fun main() {
    println(Percent.of(40)?.value)
}`,
      tests: kt`
test("a good value") { assertEquals(40, Percent.of(40)?.value) }
test("out of range") { assertEquals(null, Percent.of(101)); assertEquals(null, Percent.of(-1)) }
test("the constant") { assertEquals(100, Percent.FULL.value) }
test("the constructor is private") { assertTrue(Regex("private\\s+constructor").containsMatchIn(source), "Close the normal way in.") }`
    },
    {
      id: 'ob-ids',
      title: 'Numbers that never repeat',
      instructions: '<p>Write an <code>object Ids</code> with a function <code>next(): String</code> that returns <code>"id-1"</code>, <code>"id-2"</code> and so on. Nobody outside may change the counter.</p>',
      starter: kt`
// write Ids here

fun main() {
}`,
      hint: 'private var last = 0, and in next(): last++',
      solution: kt`
object Ids {
    private var last = 0
    fun next(): String {
        last++
        return "id-$last"
    }
}

fun main() {
    println("created: \${Ids.next()}")
}`,
      tests: kt`
val a = Ids.next()
val b = Ids.next()
test("looks like id-1") { assertTrue(Regex("id-\\d+").matches(a)) }
test("goes up by one") { assertEquals(a.removePrefix("id-").toInt() + 1, b.removePrefix("id-").toInt()) }
test("the counter is private") { assertTrue(Regex("private\\s+var").containsMatchIn(source), "Keep the counter to yourself.") }`
    }
  ],
  quiz: [
    { q: 'How many instances of an <code>object</code> exist?', options: ['None', 'Exactly one, created at first use', 'One per file', 'As many as you create'], answer: 1, explain: 'It is Kotlin\'s built-in singleton.' },
    { q: 'What replaces <code>static</code> in Kotlin?', options: ['internal', 'companion object, or top-level functions', 'final', 'lateinit'], answer: 1, explain: 'If a function does not need the class at all, put it at the top of the file.' },
    { q: 'What is a good reason for a factory function instead of a constructor?', options: ['It is faster', 'It can have a name, and it can return null', 'Constructors are deprecated', 'It uses less memory'], answer: 1, explain: 'A constructor must return an object or throw.' },
    { q: 'What does <code>object : Listener { ... }</code> create?', options: ['A new interface', 'One object of a class without a name', 'A companion object', 'A copy of Listener'], answer: 1, explain: 'You use it when you need the implementation in only one place.' }
  ],
  project: {
    id: 'ob-vending',
    title: 'Project: A vending machine',
    instructions: `<p>Build a small vending machine from the pieces of this chapter.</p>
      <ol>
        <li>An enum <code>Coin(val cents: Int)</code> with <code>TEN</code>, <code>FIFTY</code> and <code>EURO</code>.</li>
        <li>A data class <code>Item(val name: String, val price: Int, val left: Int)</code>. The price is in cents.</li>
        <li>A class <code>Machine(items: List&lt;Item&gt;)</code> with a read-only <code>credit</code> in cents, <code>insert(coin: Coin)</code>, <code>stock(name: String): Int</code> and <code>buy(name: String): String</code>.</li>
        <li><code>buy</code> returns <code>"no such item"</code>, <code>"sold out"</code>, <code>"add 40 cents"</code> (what is missing), or <code>"enjoy your water"</code>. Only a sale lowers the credit and the stock.</li>
        <li>A companion function <code>Machine.demo()</code> that gives a machine with 2 waters at 90 cents.</li>
      </ol>`,
    starter: kt`
enum class Coin(val cents: Int) { TEN(10), FIFTY(50), EURO(100) }

data class Item(val name: String, val price: Int, val left: Int)

class Machine(items: List<Item>) {
    // your code here
}

fun main() {
}`,
    hint: 'Keep the items in a private map by name: items.associateBy { it.name }.toMutableMap(). A sale stores item.copy(left = item.left - 1).',
    solution: kt`
enum class Coin(val cents: Int) { TEN(10), FIFTY(50), EURO(100) }

data class Item(val name: String, val price: Int, val left: Int)

class Machine(items: List<Item>) {
    private val items = items.associateBy { it.name }.toMutableMap()

    var credit = 0
        private set

    fun insert(coin: Coin) { credit += coin.cents }

    fun stock(name: String): Int = items[name]?.left ?: 0

    fun buy(name: String): String {
        val item = items[name] ?: return "no such item"
        if (item.left == 0) return "sold out"
        if (credit < item.price) return "add \${item.price - credit} cents"
        credit -= item.price
        items[name] = item.copy(left = item.left - 1)
        return "enjoy your \${item.name}"
    }

    companion object {
        fun demo() = Machine(listOf(Item("water", 90, 2)))
    }
}

fun main() {
    val machine = Machine.demo()
    machine.insert(Coin.FIFTY)
    println(machine.buy("water"))
    machine.insert(Coin.FIFTY)
    println(machine.buy("water"))
    println(machine.credit)
}`,
    tests: kt`
test("unknown item") { assertEquals("no such item", Machine.demo().buy("tea")) }
test("not enough money") {
    val m = Machine.demo()
    m.insert(Coin.FIFTY)
    assertEquals("add 40 cents", m.buy("water"))
    assertEquals(50, m.credit)
    assertEquals(2, m.stock("water"))
}
test("a sale") {
    val m = Machine.demo()
    m.insert(Coin.EURO)
    assertEquals("enjoy your water", m.buy("water"))
    assertEquals(10, m.credit)
    assertEquals(1, m.stock("water"))
}
test("sold out") {
    val m = Machine(listOf(Item("juice", 50, 0)))
    m.insert(Coin.EURO)
    assertEquals("sold out", m.buy("juice"))
    assertEquals(100, m.credit)
}`
  }
});
