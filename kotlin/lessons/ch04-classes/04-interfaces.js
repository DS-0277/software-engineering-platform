window.LESSONS.push({
  id: 'interfaces',
  title: 'Interfaces',
  summary: 'Describing what something can do, with finished functions included, and choosing between interface and abstract class.',
  sections: [
    {
      heading: 'A promise without a parent',
      html: `
        <p>An <b>interface</b> lists what something can do. A class that implements it promises to do all of it. A class has at most <b>one</b> base class, but any number of interfaces.</p>
        <p>Members of an interface are open automatically. You still write <code>override</code>.</p>`,
      examples: [
        { code: kt`
interface Playable { fun play(): String }
interface Payable { val price: Int }

class Song(val title: String) : Playable {
    override fun play() = "♪ $title"
}

class Concert(val band: String, override val price: Int) : Playable, Payable {
    override fun play() = "$band is on stage"
}

fun main() {
    val evening: List<Playable> = listOf(Song("Blue"), Concert("The Kotlins", 25))
    evening.forEach { println(it.play()) }
    println(evening.filterIsInstance<Payable>().sumOf { it.price })
}` }
      ]
    },
    {
      heading: 'Interfaces can bring code',
      html: `
        <p>A function in an interface may have a body. Classes get it for free and can replace it. An interface can also ask for properties, or calculate them, but it cannot <b>store</b> anything: there are no backing fields and no constructor.</p>`,
      examples: [
        { code: kt`
interface Named {
    val name: String
    val initials: String get() = name.split(" ").joinToString("") { it.take(1) }
    fun greet() = "Hello, $name"
}

class Guest(override val name: String) : Named

class Robot(val serial: Int) : Named {
    override val name get() = "Unit $serial"
    override fun greet() = "BEEP. " + super.greet()
}

fun main() {
    println(Guest("Ada Lovelace").initials)
    println(Robot(7).greet())
}` }
      ]
    },
    {
      heading: 'Two interfaces, one name',
      html: `
        <p>If two interfaces bring a function with the same name, the compiler does not guess. You have to override it. With <code>super&lt;Name&gt;</code> you can use either version, or both.</p>`,
      examples: [
        { expectError: true, code: kt`
interface Swims { fun move() = "swims" }
interface Walks { fun move() = "walks" }

class Duck : Swims, Walks

fun main() {
    println(Duck().move())
}` },
        { code: kt`
interface Swims { fun move() = "swims" }
interface Walks { fun move() = "walks" }

class Duck : Swims, Walks {
    override fun move() = super<Walks>.move() + " and " + super<Swims>.move()
}

fun main() {
    println(Duck().move())
}` }
      ]
    },
    {
      heading: 'fun interface',
      html: `
        <p>If an interface has exactly one unfinished function, mark it <code>fun interface</code>. Then a lambda can stand in for a whole class. Kotlin does this for Java interfaces too, which is why <code>Runnable { ... }</code> works.</p>`,
      examples: [
        { code: kt`
fun interface PriceRule {
    fun apply(price: Int): Int
}

fun main() {
    val rules = listOf(
        PriceRule { it - 5 },
        PriceRule { if (it > 20) it * 9 / 10 else it }
    )
    println(rules.fold(45) { price, rule -> rule.apply(price) })
}` }
      ],
      tip: 'A plain function type such as <code>(Int) -> Int</code> does nearly the same. Prefer a <code>fun interface</code> when the thing deserves a name of its own.'
    }
  ],
  exercises: [
    {
      id: 'if-shape',
      title: 'Two kinds of storage',
      instructions: `<p>Write a class <code>MemoryNotes</code> that implements <code>Notes</code> by keeping the notes in a list. Do not implement <code>isEmpty</code>: it already works through <code>all()</code>.</p>`,
      starter: kt`
interface Notes {
    fun add(text: String)
    fun all(): List<String>
    fun isEmpty() = all().isEmpty()
}

fun main() {
}`,
      hint: 'A private mutableListOf<String>(), and two functions with override.',
      solution: kt`
interface Notes {
    fun add(text: String)
    fun all(): List<String>
    fun isEmpty() = all().isEmpty()
}

class MemoryNotes : Notes {
    private val notes = mutableListOf<String>()
    override fun add(text: String) { notes.add(text) }
    override fun all(): List<String> = notes
}

fun main() {
    val notes = MemoryNotes()
    notes.add("buy milk")
    println(notes.all())
}`,
      tests: kt`
val notes: Notes = MemoryNotes()
test("starts empty") { assertTrue(notes.isEmpty()) }
test("keeps notes in order") { notes.add("milk"); notes.add("tea"); assertEquals(listOf("milk", "tea"), notes.all()) }
test("is no longer empty") { assertFalse(notes.isEmpty()) }`
    },
    {
      id: 'if-conflict',
      title: 'Settle the conflict',
      instructions: '<p><code>Phone</code> implements both interfaces, and both have <code>status()</code>. Fix the class so that <code>status()</code> returns <code>"camera ready, radio ready"</code>, using both original versions.</p>',
      starter: kt`
interface Camera { fun status() = "camera ready" }
interface Radio { fun status() = "radio ready" }

class Phone : Camera, Radio

fun main() {
    println(Phone().status())
}`,
      hint: 'super<Camera>.status() is the version from Camera.',
      solution: kt`
interface Camera { fun status() = "camera ready" }
interface Radio { fun status() = "radio ready" }

class Phone : Camera, Radio {
    override fun status() = super<Camera>.status() + ", " + super<Radio>.status()
}

fun main() {
    println(Phone().status())
}`,
      tests: kt`
test("both of them") { assertEquals("camera ready, radio ready", Phone().status()) }
test("uses super") { assertTrue("super<" in source, "Call the original versions with super&lt;Name>.") }`
    }
  ],
  quiz: [
    { q: 'How many interfaces can a class implement?', options: ['One', 'Two', 'As many as you like', 'None, if it has a base class'], answer: 2, explain: 'Only the number of base classes is limited to one.' },
    { q: 'What can an interface not have?', options: ['Finished functions', 'Calculated properties', 'A property that stores a value', 'Several functions'], answer: 2, explain: 'There is no backing field in an interface. The class has to provide the storage.' },
    { q: 'Two interfaces offer the same finished function. What happens?', options: ['The first wins', 'You must override it', 'Both run', 'The last wins'], answer: 1, explain: 'And with super&lt;Name> you can call the version you want.' },
    { q: 'What does <code>fun interface</code> allow?', options: ['Interfaces without functions', 'Writing a lambda where the interface is expected', 'Faster calls', 'Private functions'], answer: 1, explain: 'It works because there is exactly one function to fill in.' }
  ]
});
