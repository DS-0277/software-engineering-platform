window.LESSONS.push({
  id: 'delegated-properties',
  title: 'Delegated Properties',
  summary: 'Handing a property over to a helper: lazy, observable, a map, or one you write yourself.',
  sections: [
    {
      heading: 'lazy: only when somebody asks',
      html: `
        <p>After <code>by</code> stands an object that takes care of reading and writing the property. The most common one is <code>lazy</code>. Its block runs on the <b>first read</b>. The result is kept, and later reads get it at once.</p>`,
      examples: [
        { code: kt`
class Report(val name: String) {
    val content by lazy {
        println("(reading a large file)")
        "content of $name"
    }
}

fun main() {
    val report = Report("sales")
    println("created")
    println(report.content)
    println(report.content)
}` }
      ],
      tip: 'Good for things that are expensive and not always needed. <code>lazy</code> is safe when several threads ask at the same time: the block still runs only once.'
    },
    {
      heading: 'observable and vetoable',
      html: `
        <p><code>Delegates.observable</code> calls you after every change, with the old and the new value. <code>Delegates.vetoable</code> asks you before, and if you answer <code>false</code>, the old value stays.</p>`,
      examples: [
        { code: kt`
import kotlin.properties.Delegates

class Room {
    var guests by Delegates.observable(0) { property, old, new ->
        println("\${property.name}: $old -> $new")
    }
    var temperature by Delegates.vetoable(20) { _, _, new -> new in 15..25 }
}

fun main() {
    val room = Room()
    room.guests = 2
    room.guests = 5
    room.temperature = 60
    println(room.temperature)
}` }
      ]
    },
    {
      heading: 'Properties from a map',
      html: `
        <p>A map can serve as a delegate: the property's name is the key. That is handy for settings or simple JSON, where the data arrives as a map and you want typed names.</p>`,
      examples: [
        { code: kt`
class Settings(values: Map<String, Any?>) {
    val host: String by values
    val port: Int by values
    val debug: Boolean by values
}

fun main() {
    val s = Settings(mapOf("host" to "localhost", "port" to 8080, "debug" to true))
    println("\${s.host}:\${s.port} debug=\${s.debug}")
}` }
      ]
    },
    {
      heading: 'Write your own',
      html: `
        <p>A delegate is any object with an operator function <code>getValue</code>, and for a <code>var</code> also <code>setValue</code>. They receive the object the property belongs to, and a description of the property with its name.</p>`,
      examples: [
        { code: kt`
import kotlin.reflect.KProperty

class Trimmed(private var value: String = "") {
    operator fun getValue(owner: Any?, property: KProperty<*>): String = value
    operator fun setValue(owner: Any?, property: KProperty<*>, new: String) {
        value = new.trim()
        println("\${property.name} is now '$value'")
    }
}

class Form {
    var name by Trimmed()
    var city by Trimmed("Oslo")
}

fun main() {
    val form = Form()
    form.name = "  Ada  "
    println(form.city)
}` }
      ],
      tip: 'Write one when the same getter and setter logic appears for the third time. Before that, a plain setter is easier to read.'
    }
  ],
  exercises: [
    {
      id: 'dp-lazy',
      title: 'Load it later, load it once',
      instructions: '<p><code>Menu</code> loads its items when it is created. Change <code>items</code> so that <code>load()</code> runs on the first read, and only once.</p>',
      starter: kt`
var loads = 0
fun load(): List<String> { loads++; return listOf("tea", "cake") }

class Menu {
    val items = load()
}

fun main() {
    val menu = Menu()
    println(loads)
    println(menu.items)
}`,
      hint: 'val items by lazy { load() }',
      solution: kt`
var loads = 0
fun load(): List<String> { loads++; return listOf("tea", "cake") }

class Menu {
    val items by lazy { load() }
}

fun main() {
    val menu = Menu()
    println(loads)
    println(menu.items)
}`,
      tests: kt`
loads = 0
val menu = Menu()
test("nothing is loaded at first") { assertEquals(0, loads) }
test("the items are there") { assertEquals(listOf("tea", "cake"), menu.items) }
test("loaded only once") { menu.items; menu.items; assertEquals(1, loads) }`
    },
    {
      id: 'dp-history',
      title: 'Remember every change',
      instructions: '<p>Give <code>Thermostat</code> a <code>var degrees</code> that starts at 20 and uses <code>Delegates.observable</code>. Every change adds a line such as <code>"20 -> 22"</code> to <code>history</code>. Setting the same value again adds nothing.</p>',
      starter: kt`
import kotlin.properties.Delegates

class Thermostat {
    val history = mutableListOf<String>()
    var degrees = 20
}

fun main() {
    val t = Thermostat()
    t.degrees = 22
    println(t.history)
}`,
      hint: 'by Delegates.observable(20) { _, old, new -> if (old != new) history.add("$old -> $new") }',
      solution: kt`
import kotlin.properties.Delegates

class Thermostat {
    val history = mutableListOf<String>()
    var degrees by Delegates.observable(20) { _, old, new ->
        if (old != new) history.add("$old -> $new")
    }
}

fun main() {
    val t = Thermostat()
    t.degrees = 22
    println(t.history)
}`,
      tests: kt`
val t = Thermostat()
test("starts at 20") { assertEquals(20, t.degrees) }
test("notes changes") { t.degrees = 22; t.degrees = 18; assertEquals(listOf("20 -> 22", "22 -> 18"), t.history.toList()) }
test("the same value is no change") { t.degrees = 18; assertEquals(2, t.history.size) }`
    },
    {
      id: 'dp-own',
      title: 'Your own delegate',
      instructions: '<p>Write a class <code>Clamped(range: IntRange)</code> that can be used with <code>by</code> for an <code>Int</code>. It starts at the lower end of the range and keeps every value inside it.</p>',
      starter: kt`
import kotlin.reflect.KProperty

// write Clamped here

fun main() {
}`,
      hint: 'class Clamped(private val range: IntRange) { private var value = range.first ... }, and value = new.coerceIn(range) in setValue.',
      solution: kt`
import kotlin.reflect.KProperty

class Clamped(private val range: IntRange) {
    private var value = range.first
    operator fun getValue(owner: Any?, property: KProperty<*>): Int = value
    operator fun setValue(owner: Any?, property: KProperty<*>, new: Int) {
        value = new.coerceIn(range)
    }
}

fun main() {
    var volume by Clamped(0..10)
    volume = 14
    println(volume)
}`,
      tests: kt`
class Radio { var volume by Clamped(0..10); var bass by Clamped(-5..5) }
val r = Radio()
test("starts at the lower end") { assertEquals(0, r.volume); assertEquals(-5, r.bass) }
test("stays inside") { r.volume = 14; r.bass = 3; assertEquals(10, r.volume); assertEquals(3, r.bass) }
test("never below") { r.volume = -4; assertEquals(0, r.volume) }`
    }
  ],
  quiz: [
    { q: 'When does the block of <code>by lazy { }</code> run?', options: ['When the object is created', 'On the first read', 'On every read', 'When the program ends'], answer: 1, explain: 'The result is then kept.' },
    { q: 'What does returning <code>false</code> in <code>vetoable</code> do?', options: ['Throws an exception', 'Keeps the old value', 'Sets the value to null', 'Removes the property'], answer: 1, explain: 'You are asked before the change, and you said no.' },
    { q: 'A property is delegated to a map. What is the key?', options: ['Its type', 'Its name', 'Its position', 'The class name'], answer: 1, explain: 'So the names in the class and in the data have to match.' },
    { q: 'Which function does a delegate for a <code>val</code> need?', options: ['setValue', 'getValue', 'invoke', 'provide'], answer: 1, explain: 'A var needs setValue as well.' }
  ],
  project: {
    id: 'dp-machine',
    title: 'Project: The life of an order',
    instructions: `<p>Model an order in a café so that wrong steps are impossible to miss.</p>
      <ol>
        <li>A value class <code>OrderId(val value: Int)</code> that only accepts numbers above 0.</li>
        <li>A sealed interface <code>State</code> with the data object <code>New</code>, <code>Paid(val cents: Int)</code>, <code>Ready(val shelf: Int)</code> and <code>Cancelled(val reason: String)</code>.</li>
        <li>A class <code>Order(val id: OrderId)</code> with a read-only <code>state</code> that starts as <code>New</code>, and a <code>history</code>: a list of the text of every new state. Use <code>Delegates.observable</code> or a setter.</li>
        <li><code>pay(cents)</code> works only for a new order, <code>finish(shelf)</code> only for a paid one, and <code>cancel(reason)</code> for new and paid orders. Each returns <code>true</code> if it worked, and changes nothing otherwise.</li>
        <li><code>describe(state: State): String</code> with a <code>when</code> without <code>else</code>: <code>"waiting for payment"</code>, <code>"paid 350"</code>, <code>"ready on shelf 2"</code>, <code>"cancelled: no milk"</code>.</li>
      </ol>`,
    starter: kt`
import kotlin.properties.Delegates

sealed interface State {
    data object New : State
}

class Order(val id: Int) {
    var state: State = State.New
}

fun describe(state: State): String = when (state) {
    State.New -> "waiting for payment"
}

fun main() {
}`,
    hint: 'var state: State by Delegates.observable(State.New) { _, _, new -> history.add(new.toString()) }, followed by private set. The type State has to be written: <State>(State.New).',
    solution: kt`
import kotlin.properties.Delegates

@JvmInline value class OrderId(val value: Int) {
    init { require(value > 0) { "an order number is above 0" } }
}

sealed interface State {
    data object New : State
    data class Paid(val cents: Int) : State
    data class Ready(val shelf: Int) : State
    data class Cancelled(val reason: String) : State
}

class Order(val id: OrderId) {
    val history = mutableListOf<String>()

    var state: State by Delegates.observable<State>(State.New) { _, _, new -> history.add(new.toString()) }
        private set

    fun pay(cents: Int): Boolean {
        if (state != State.New) return false
        state = State.Paid(cents)
        return true
    }

    fun finish(shelf: Int): Boolean {
        if (state !is State.Paid) return false
        state = State.Ready(shelf)
        return true
    }

    fun cancel(reason: String): Boolean = when (state) {
        State.New, is State.Paid -> { state = State.Cancelled(reason); true }
        is State.Ready, is State.Cancelled -> false
    }
}

fun describe(state: State): String = when (state) {
    State.New -> "waiting for payment"
    is State.Paid -> "paid \${state.cents}"
    is State.Ready -> "ready on shelf \${state.shelf}"
    is State.Cancelled -> "cancelled: \${state.reason}"
}

fun main() {
    val order = Order(OrderId(7))
    order.pay(350)
    order.finish(2)
    println(describe(order.state))
    println(order.history)
}`,
    tests: kt`
test("order numbers are checked") { assertThrows<IllegalArgumentException> { OrderId(0) } }
test("the normal way") {
    val o = Order(OrderId(1))
    assertTrue(o.pay(350)); assertTrue(o.finish(2))
    assertEquals(State.Ready(2), o.state)
    assertEquals(listOf("Paid(cents=350)", "Ready(shelf=2)"), o.history.toList())
}
test("no shortcuts") {
    val o = Order(OrderId(2))
    assertFalse(o.finish(1)); assertEquals(State.New, o.state)
    o.pay(100); assertFalse(o.pay(100))
}
test("cancelling") {
    val o = Order(OrderId(3))
    o.pay(100); assertTrue(o.cancel("no milk"))
    assertFalse(o.finish(1)); assertFalse(o.cancel("again"))
    val p = Order(OrderId(4)); p.pay(1); p.finish(1); assertFalse(p.cancel("too late"))
}
test("descriptions") { assertEquals(listOf("waiting for payment", "paid 350", "ready on shelf 2", "cancelled: no milk"), listOf(State.New, State.Paid(350), State.Ready(2), State.Cancelled("no milk")).map { describe(it) }) }`
  }
});
