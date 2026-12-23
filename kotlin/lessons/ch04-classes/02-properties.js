window.LESSONS.push({
  id: 'properties',
  title: 'Properties',
  summary: 'Getters, setters and backing fields: what stands behind a name like order.total.',
  sections: [
    {
      heading: 'A property is a pair of functions',
      html: `
        <p>Reading <code>order.total</code> looks like reading a variable, but it calls a small function, the <b>getter</b>. Writing calls the <b>setter</b>. Kotlin writes both for you, and you can replace them.</p>
        <p>A property with only a getter stores nothing. It is calculated each time you ask.</p>`,
      examples: [
        { code: kt`
class Order(val cups: Int, val price: Int) {
    val total: Int
        get() = cups * price

    val isLarge get() = cups > 5
}

fun main() {
    val order = Order(3, 4)
    println(order.total)
    println(order.isLarge)
}` }
      ],
      tip: 'Property or function? Use a property when it is cheap, has no side effects, and gives the same answer when asked twice. Otherwise write a function.'
    },
    {
      heading: 'get() = or just =',
      html: `
        <p>These two lines look alike and do different things. With <code>=</code> the value is calculated <b>once</b>, when the object is created. With <code>get() =</code> it is calculated <b>on every read</b>.</p>`,
      examples: [
        { code: kt`
class Cart {
    val items = mutableListOf<String>()
    val countAtStart = items.size
    val count get() = items.size
}

fun main() {
    val cart = Cart()
    cart.items.add("tea")
    cart.items.add("cake")
    println(cart.countAtStart)
    println(cart.count)
}` }
      ]
    },
    {
      heading: 'Setters and the word field',
      html: `
        <p>In a setter you can check or adjust the new value. The place where the value is stored is called the <b>backing field</b>, and its name is <code>field</code>. If you wrote the property's own name instead, the setter would call itself forever.</p>`,
      examples: [
        { code: kt`
class Oven {
    var temperature: Int = 20
        set(value) {
            field = value.coerceIn(20, 250)
        }

    var program: String = "off"
        set(value) {
            println("program: $field -> $value")
            field = value
        }
}

fun main() {
    val oven = Oven()
    oven.temperature = 900
    println(oven.temperature)
    oven.program = "bread"
}` }
      ]
    },
    {
      heading: 'One type inside, another outside',
      html: `
        <p>Very often a class changes a list itself, while everyone else should only read it. The classic solution uses two properties, one private with an underscore and one public.</p>
        <p>Newer Kotlin has <b>explicit backing fields</b>, which say the same in one place: outside the property is a <code>List</code>, inside the class it is a <code>MutableList</code>.</p>`,
      examples: [
        { caption: 'The classic way. You will see it in a lot of code.', code: kt`
class Kitchen {
    private val _orders = mutableListOf<String>()
    val orders: List<String> get() = _orders

    fun add(order: String) { _orders.add(order) }
}

fun main() {
    val kitchen = Kitchen()
    kitchen.add("soup")
    println(kitchen.orders)
}` },
        { caption: 'With an explicit backing field.', code: kt`
class Kitchen {
    val orders: List<String>
        field = mutableListOf()

    fun add(order: String) { orders.add(order) }
}

fun main() {
    val kitchen = Kitchen()
    kitchen.add("soup")
    println(kitchen.orders)
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'pr-rectangle',
      title: 'Calculated properties',
      instructions: '<p>Give <code>Rectangle</code> two calculated properties: <code>area</code> and <code>isSquare</code>. They must stay right when <code>width</code> changes.</p>',
      starter: kt`
class Rectangle(var width: Int, var height: Int) {
    val area = width * height
}

fun main() {
    val r = Rectangle(2, 3)
    r.width = 10
    println(r.area)
}`,
      hint: 'val area get() = width * height',
      solution: kt`
class Rectangle(var width: Int, var height: Int) {
    val area get() = width * height
    val isSquare get() = width == height
}

fun main() {
    val r = Rectangle(2, 3)
    r.width = 10
    println(r.area)
}`,
      tests: kt`
val r = Rectangle(2, 3)
test("area") { assertEquals(6, r.area) }
test("area after a change") { r.width = 3; assertEquals(9, r.area) }
test("isSquare") { assertTrue(r.isSquare); r.height = 1; assertFalse(r.isSquare) }`
    },
    {
      id: 'pr-volume',
      title: 'A volume knob',
      instructions: '<p>Write a class <code>Radio</code> with <code>var volume</code>, starting at 5. Setting it keeps it between 0 and 10. It also has a read-only <code>changes</code> that counts how often the volume was set from outside.</p>',
      starter: kt`
class Radio {
    var volume = 5
}

fun main() {
    val radio = Radio()
    radio.volume = 14
    println(radio.volume)
}`,
      hint: 'set(value) { field = value.coerceIn(0, 10); changes++ }. Give changes a private set, and declare it above volume.',
      solution: kt`
class Radio {
    var changes = 0
        private set

    var volume = 5
        set(value) {
            field = value.coerceIn(0, 10)
            changes++
        }
}

fun main() {
    val radio = Radio()
    radio.volume = 14
    println(radio.volume)
}`,
      tests: kt`
val radio = Radio()
test("starts at 5, unchanged") { assertEquals(5, radio.volume); assertEquals(0, radio.changes) }
test("too loud") { radio.volume = 14; assertEquals(10, radio.volume) }
test("too quiet") { radio.volume = -3; assertEquals(0, radio.volume) }
test("counts") { assertEquals(2, radio.changes) }`
    },
    {
      id: 'pr-readonly',
      title: 'Show the list, keep the control',
      instructions: '<p>Outside code can call <code>playlist.songs.clear()</code>. Change <code>Playlist</code> so that <code>songs</code> has the type <code>List&lt;String&gt;</code> for everyone else, while <code>add</code> still works.</p>',
      starter: kt`
class Playlist {
    val songs = mutableListOf<String>()

    fun add(song: String) { songs.add(song) }
}

fun main() {
    val playlist = Playlist()
    playlist.add("Blue")
    println(playlist.songs)
}`,
      hint: 'Either a private _songs with a public getter, or val songs: List<String> followed by field = mutableListOf().',
      solution: kt`
class Playlist {
    val songs: List<String>
        field = mutableListOf()

    fun add(song: String) { songs.add(song) }
}

fun main() {
    val playlist = Playlist()
    playlist.add("Blue")
    println(playlist.songs)
}`,
      tests: kt`
val p = Playlist()
test("add works") { p.add("Blue"); p.add("Red"); assertEquals(listOf("Blue", "Red"), p.songs) }
test("outside it is a List") { assertTrue(Regex("songs\\s*:\\s*List<String>").containsMatchIn(source), "Declare songs with the type List<String>.") }`
    }
  ],
  quiz: [
    { q: 'What is <code>field</code> inside a setter?', options: ['The class', 'The place where the property stores its value', 'A new variable', 'The old value only'], answer: 1, explain: 'It exists only inside the getter and setter of that property.' },
    { q: '<code>val total get() = a + b</code>. When is it calculated?', options: ['Once, at creation', 'On every read', 'When a changes', 'Never'], answer: 1, explain: 'It stores nothing, so it is always up to date.' },
    { q: 'What goes wrong with <code>set(value) { temperature = value }</code> inside the property temperature?', options: ['Nothing', 'It calls itself again and again', 'It sets it twice', 'It does not compile'], answer: 1, explain: 'Use field = value.' },
    { q: 'Why expose a <code>List</code> instead of a <code>MutableList</code>?', options: ['It is faster', 'Only the class itself should change it', 'Lists cannot be printed otherwise', 'MutableList is private'], answer: 1, explain: 'Then every change goes through your functions, where you can check it.' }
  ]
});
