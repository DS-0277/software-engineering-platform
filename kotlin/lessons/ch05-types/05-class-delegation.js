window.LESSONS.push({
  id: 'class-delegation',
  title: 'Class Delegation with by',
  summary: 'Reusing another object instead of inheriting from it, without writing the boring part.',
  sections: [
    {
      heading: 'Have one, instead of being one',
      html: `
        <p>Inheritance ties your class to the inside of another. Often it is better to <b>have</b> an object and pass the work on to it. This is <b>composition</b>. The drawback is boring code: ten functions that only call the same function on another object.</p>
        <p>In Kotlin the boring part is one word. <code>class Loud(p: Printer) : Printer by p</code> implements all of <code>Printer</code> by passing every call to <code>p</code>. You write only what differs.</p>`,
      examples: [
        { code: kt`
interface Printer {
    fun print(text: String)
    fun status(): String
}

class DeskPrinter : Printer {
    override fun print(text: String) = println("printing: $text")
    override fun status() = "ready"
}

class CountingPrinter(private val inner: Printer) : Printer by inner {
    var pages = 0
        private set

    override fun print(text: String) {
        pages++
        inner.print(text)
    }
}

fun main() {
    val printer = CountingPrinter(DeskPrinter())
    printer.print("menu")
    printer.print("bill")
    println(printer.status())       // passed on, not written anywhere
    println(printer.pages)
}` }
      ]
    },
    {
      heading: 'Works with every interface',
      html: `
        <p>You can delegate to anything that implements the interface, also to interfaces of the standard library such as <code>List</code> or <code>Map</code>. A class can delegate several interfaces to several objects.</p>`,
      examples: [
        { code: kt`
class Playlist(val title: String, private val songs: List<String>) : List<String> by songs {
    override fun toString() = "$title ($size songs)"
}

fun main() {
    val p = Playlist("Sunday", listOf("Blue", "Red", "Gold"))
    println(p)
    println(p.first())
    println("Red" in p)
    println(p.map { it.length })
}` }
      ]
    },
    {
      heading: 'The delegate does not know you',
      html: `
        <p>Here is the difference to inheritance. If a function of the <b>inner</b> object calls another of its own functions, it calls its own version, not your override. There is no way back from the delegate to you.</p>`,
      examples: [
        { code: kt`
interface Bot {
    fun name(): String
    fun hello(): String
}

class BasicBot : Bot {
    override fun name() = "Basic"
    override fun hello() = "I am \${name()}"
}

class FancyBot(bot: Bot) : Bot by bot {
    override fun name() = "Fancy"
}

fun main() {
    val bot = FancyBot(BasicBot())
    println(bot.name())
    println(bot.hello())        // still says Basic
}` }
      ],
      tip: 'That is often an advantage: your changes cannot break the inside of the other class. If you do need the way back, inheritance is the right tool.'
    }
  ],
  exercises: [
    {
      id: 'cd-log',
      title: 'A store that remembers questions',
      instructions: '<p>Write <code>LoggingStore</code>. It takes a <code>Store</code>, delegates to it, and keeps a list <code>log</code> of all keys that <code>get</code> was asked for. Do not write <code>put</code> yourself.</p>',
      starter: kt`
interface Store {
    fun get(key: String): String?
    fun put(key: String, value: String)
}

class MemoryStore : Store {
    private val data = mutableMapOf<String, String>()
    override fun get(key: String) = data[key]
    override fun put(key: String, value: String) { data[key] = value }
}

// write LoggingStore here

fun main() {
}`,
      hint: 'class LoggingStore(private val inner: Store) : Store by inner { val log = mutableListOf<String>() ... }',
      solution: kt`
interface Store {
    fun get(key: String): String?
    fun put(key: String, value: String)
}

class MemoryStore : Store {
    private val data = mutableMapOf<String, String>()
    override fun get(key: String) = data[key]
    override fun put(key: String, value: String) { data[key] = value }
}

class LoggingStore(private val inner: Store) : Store by inner {
    val log = mutableListOf<String>()
    override fun get(key: String): String? {
        log.add(key)
        return inner.get(key)
    }
}

fun main() {
    val store = LoggingStore(MemoryStore())
    store.put("tea", "3")
    println(store.get("tea"))
    println(store.log)
}`,
      tests: kt`
val store = LoggingStore(MemoryStore())
test("still a store") { store.put("tea", "3"); assertEquals("3", store.get("tea")); assertEquals(null, store.get("cake")) }
test("remembers the keys") { assertEquals(listOf("tea", "cake"), store.log.toList()) }
test("put is delegated") { assertTrue(Regex("fun\\s+put").findAll(source).count() == 2, "Let by take care of put.") }`
    },
    {
      id: 'cd-list',
      title: 'A list with a name',
      instructions: '<p>Write <code>Menu(val title: String, items: List&lt;String&gt;)</code>, which <b>is</b> a <code>List&lt;String&gt;</code> by delegation. Add a function <code>show()</code> that returns <code>"Lunch: soup, bread"</code>.</p>',
      starter: kt`
class Menu(val title: String, val items: List<String>)

fun main() {
}`,
      hint: ': List<String> by items. Inside the class, joinToString() then works on the menu itself.',
      solution: kt`
class Menu(val title: String, items: List<String>) : List<String> by items {
    fun show() = "$title: \${joinToString()}"
}

fun main() {
    println(Menu("Lunch", listOf("soup", "bread")).show())
}`,
      tests: kt`
val menu = Menu("Lunch", listOf("soup", "bread"))
test("is a list") { val l: List<String> = menu; assertEquals(2, l.size); assertEquals("bread", l[1]) }
test("show") { assertEquals("Lunch: soup, bread", menu.show()) }`
    }
  ],
  quiz: [
    { q: 'What does <code>class A(b: B) : I by b</code> do?', options: ['A inherits from B', 'A implements I by passing all calls to b', 'A copies b', 'b becomes private'], answer: 1, explain: 'B only has to implement I. A is not a subclass of B.' },
    { q: 'What can you delegate to with <code>by</code>?', options: ['Abstract classes', 'Interfaces', 'Any class', 'Data classes only'], answer: 1, explain: 'The type on the left of by must be an interface.' },
    { q: 'The delegate\'s <code>hello()</code> calls <code>name()</code>, and you override <code>name()</code>. Which one runs?', options: ['Yours', 'The delegate\'s own', 'Both', 'It does not compile'], answer: 1, explain: 'The delegate does not know your object at all.' },
    { q: 'Why prefer composition over inheritance?', options: ['It is always faster', 'You do not depend on the inside of the other class', 'It needs no interface', 'It is older'], answer: 1, explain: 'And you can swap the inner object for another one, for example in tests.' }
  ]
});
