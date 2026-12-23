window.LESSONS.push({
  id: 'classes',
  title: 'Classes and Constructors',
  summary: 'Declaring a class in one line, what happens while an object is created, and when you need more than one constructor.',
  sections: [
    {
      heading: 'A class in one line',
      html: `
        <p>A <b>class</b> describes a kind of thing. An <b>object</b> is one of them. In Kotlin the constructor is part of the class header, and <code>val</code> or <code>var</code> in front of a parameter makes it a property at the same time.</p>
        <p>There is no <code>new</code>. Creating an object looks like calling a function.</p>`,
      examples: [
        { code: kt`
class Cup(val drink: String, var level: Int = 100) {
    fun sip() {
        level -= 10
    }
}

fun main() {
    val cup = Cup("tea")
    cup.sip()
    cup.sip()
    println("\${cup.drink}: \${cup.level}%")
}` }
      ],
      tip: 'A parameter without <code>val</code> or <code>var</code> exists only while the object is being created. If a function needs it later, make it a property.'
    },
    {
      heading: 'init blocks and creation order',
      html: `
        <p>Code that has to run while the object is created goes into an <code>init</code> block. It is the right place for checks. Property initialisers and <code>init</code> blocks run <b>in the order they are written</b>.</p>`,
      examples: [
        { code: kt`
class Table(number: Int, val seats: Int) {
    val label = "T$number".also { println("1. label is $it") }

    init {
        println("2. checking the seats")
        require(seats > 0) { "a table needs seats" }
    }

    val isLarge = (seats > 6).also { println("3. large? $it") }
}

fun main() {
    val table = Table(4, 8)
    println(table.label)
}` },
        { expectError: true, caption: 'Using a property before its turn. The compiler notices.', code: kt`
class Table(val seats: Int) {
    init {
        println(label)
    }
    val label = "table for $seats"
}

fun main() {
    Table(4)
}` }
      ]
    },
    {
      heading: 'Secondary constructors',
      html: `
        <p>Default values cover most cases where other languages need several constructors. If you do need another way in, add a <code>constructor</code> inside the class. It has to call the primary one with <code>: this(...)</code>.</p>
        <p>Often a plain function is clearer, because it has a name. Lesson 4.8 shows where to put it.</p>`,
      examples: [
        { code: kt`
class Time(val hours: Int, val minutes: Int) {
    constructor(text: String) : this(
        text.substringBefore(":").toInt(),
        text.substringAfter(":").toInt()
    )

    fun inMinutes() = hours * 60 + minutes
}

fun main() {
    println(Time(1, 30).inMinutes())
    println(Time("2:15").inMinutes())
}` }
      ]
    },
    {
      heading: 'Making a class readable',
      html: `
        <p>Printing an object of a plain class gives something like <code>Cup@1b2c6ec2</code>. Override <code>toString</code> to say something useful. Every class has <code>toString</code>, <code>equals</code> and <code>hashCode</code>, inherited from <code>Any</code>.</p>`,
      examples: [
        { code: kt`
class Cup(val drink: String, val level: Int) {
    override fun toString() = "$drink ($level%)"
}

fun main() {
    println(Cup("tea", 80))
    println("On the table: \${Cup("latte", 20)}")
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'cl-tank',
      title: 'A water tank',
      instructions: `<p>Write a class <code>Tank</code> with a read-only <code>capacity: Int</code> and a <code>level</code> that starts at 0.</p>
        <ul><li><code>fill(amount: Int)</code> adds water, but never above the capacity.</li><li><code>isFull()</code> tells whether it is full.</li></ul>`,
      starter: kt`
class Tank

fun main() {
}`,
      hint: 'class Tank(val capacity: Int) { var level = 0 ... }. In fill: level = minOf(capacity, level + amount)',
      solution: kt`
class Tank(val capacity: Int) {
    var level = 0
        private set

    fun fill(amount: Int) {
        level = minOf(capacity, level + amount)
    }

    fun isFull() = level == capacity
}

fun main() {
    val tank = Tank(10)
    tank.fill(4)
    println(tank.level)
}`,
      tests: kt`
val tank = Tank(10)
test("starts empty") { assertEquals(0, tank.level); assertEquals(10, tank.capacity) }
test("fills up") { tank.fill(4); assertEquals(4, tank.level); assertFalse(tank.isFull()) }
test("never overflows") { tank.fill(50); assertEquals(10, tank.level); assertTrue(tank.isFull()) }`
    },
    {
      id: 'cl-init',
      title: 'Refuse bad objects',
      instructions: '<p>Nobody should be able to create a <code>Booking</code> with 0 seats or a blank name. Add an <code>init</code> block with two <code>require</code> calls. The messages do not matter.</p>',
      starter: kt`
class Booking(val name: String, val seats: Int)

fun main() {
    println(Booking("Ada", 2).seats)
}`,
      hint: 'init { require(seats > 0) ... } inside the braces of the class.',
      solution: kt`
class Booking(val name: String, val seats: Int) {
    init {
        require(seats > 0) { "at least one seat" }
        require(name.isNotBlank()) { "a name is needed" }
    }
}

fun main() {
    println(Booking("Ada", 2).seats)
}`,
      tests: kt`
test("a good booking") { assertEquals("Ada", Booking("Ada", 2).name) }
test("no seats") { assertThrows<IllegalArgumentException> { Booking("Ada", 0) } }
test("no name") { assertThrows<IllegalArgumentException> { Booking(" ", 2) } }`
    }
  ],
  quiz: [
    { q: 'What does <code>class A(x: Int)</code> without <code>val</code> mean?', options: ['x is a private property', 'x is only available while the object is created', 'It does not compile', 'x is always 0'], answer: 1, explain: 'It is a constructor parameter, not a property.' },
    { q: 'In which order do <code>init</code> blocks and property initialisers run?', options: ['init first', 'properties first', 'In the order they are written', 'In no fixed order'], answer: 2, explain: 'That is why an init block can only use properties declared above it.' },
    { q: 'What must a secondary constructor do?', options: ['Call the primary constructor, if there is one', 'Return the object', 'Have a different name', 'Be private'], answer: 0, explain: 'With : this(...), so the object is always set up completely.' },
    { q: 'How do you create an object of class <code>Cup</code>?', options: ['<code>new Cup()</code>', '<code>Cup()</code>', '<code>Cup.create()</code>', '<code>create Cup</code>'], answer: 1, explain: 'There is no new in Kotlin.' }
  ]
});
