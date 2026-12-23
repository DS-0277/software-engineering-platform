window.LESSONS.push({
  id: 'nested-inner',
  title: 'Nested, Inner and Anonymous Classes',
  summary: 'Classes inside classes, and exactly what each kind can reach.',
  sections: [
    {
      heading: 'Nested: a neighbour with an address',
      html: `
        <p>A class declared inside another is <b>nested</b>. It only borrows the name: <code>Order.Line</code>. It has no connection to an <code>Order</code> object, and you can create one without the other. Use it for small types that belong to the bigger one.</p>
        <p>In Java this is a <code>static</code> nested class. In Kotlin it is the default.</p>`,
      examples: [
        { code: kt`
class Order(val lines: List<Line>) {
    class Line(val item: String, val price: Int)

    val total get() = lines.sumOf { it.price }
}

fun main() {
    val line = Order.Line("tea", 3)          // no Order needed
    println(Order(listOf(line, Order.Line("cake", 5))).total)
}` },
        { expectError: true, caption: 'It cannot see the outer object, because there may be none.', code: kt`
class Order(val number: Int) {
    class Line(val item: String) {
        fun label() = "$number: $item"
    }
}

fun main() {
    println(Order.Line("tea").label())
}` }
      ]
    },
    {
      heading: 'inner: tied to one object',
      html: `
        <p>With the word <code>inner</code>, each object belongs to an object of the outer class and can use everything in it, private parts included. You create it <b>through</b> an outer object. If both have a member with the same name, <code>this@Outer</code> means the outer one.</p>`,
      examples: [
        { code: kt`
class Team(val name: String) {
    private var points = 0

    inner class Player(val name: String) {
        fun score() { points += 3 }
        fun badge() = "$name of \${this@Team.name}"
    }

    fun report() = "$name: $points points"
}

fun main() {
    val team = Team("Kotlins")
    val ada = team.Player("Ada")
    val ben = team.Player("Ben")
    ada.score()
    ben.score()
    println(ada.badge())
    println(team.report())
}` }
      ],
      tip: 'An inner object keeps its outer object alive as long as it exists. On Android this has caused many memory leaks. Leave <code>inner</code> out unless you need it.'
    },
    {
      heading: 'Local and anonymous',
      html: `
        <p>A class inside a function is <b>local</b>: nobody else can see it. An object expression, <code>object : Something { }</code>, is <b>anonymous</b>: a class with no name at all. Both can use the variables of the function around them, and even change them.</p>`,
      examples: [
        { code: kt`
interface Timer { fun tick(): Int }

fun countdown(from: Int): Timer {
    var left = from
    return object : Timer {
        override fun tick() = left--
    }
}

fun main() {
    data class Row(val label: String, val value: Int)      // local class

    val timer = countdown(3)
    val rows = listOf(Row("first", timer.tick()), Row("second", timer.tick()))
    println(rows)
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ni-library',
      title: 'A shelf in a library',
      instructions: '<p><code>Shelf</code> needs to read <code>name</code> of the library it stands in. Fix the class so that <code>library.Shelf(3).label()</code> gives <code>"City Library, shelf 3"</code>.</p>',
      starter: kt`
class Library(val name: String) {
    class Shelf(val number: Int) {
        fun label() = "$name, shelf $number"
    }
}

fun main() {
}`,
      hint: 'One word in front of class Shelf.',
      solution: kt`
class Library(val name: String) {
    inner class Shelf(val number: Int) {
        fun label() = "$name, shelf $number"
    }
}

fun main() {
    println(Library("City Library").Shelf(3).label())
}`,
      tests: kt`
test("knows its library") { assertEquals("City Library, shelf 3", Library("City Library").Shelf(3).label()) }
test("each library has its own") { assertEquals("Small, shelf 1", Library("Small").Shelf(1).label()) }`
    },
    {
      id: 'ni-anon',
      title: 'An object without a name',
      instructions: '<p>Complete <code>alternating</code>. It returns a <code>Source</code> whose <code>next()</code> gives <code>first</code>, <code>second</code>, <code>first</code>, <code>second</code> and so on. Use an object expression.</p>',
      starter: kt`
interface Source { fun next(): String }

fun alternating(first: String, second: String): Source {
    TODO("return an object")
}

fun main() {
    val s = alternating("tick", "tock")
    println(s.next() + s.next() + s.next())
}`,
      hint: 'Keep a private var useFirst = true inside the object, or a counter outside it.',
      solution: kt`
interface Source { fun next(): String }

fun alternating(first: String, second: String): Source {
    var count = 0
    return object : Source {
        override fun next() = if (count++ % 2 == 0) first else second
    }
}

fun main() {
    val s = alternating("tick", "tock")
    println(s.next() + s.next() + s.next())
}`,
      tests: kt`
val s = alternating("a", "b")
test("takes turns") { assertEquals("abab", List(4) { s.next() }.joinToString("")) }
test("each source counts alone") { assertEquals("x", alternating("x", "y").next()) }`
    }
  ],
  quiz: [
    { q: 'What can a nested class (without <code>inner</code>) use from the outer class?', options: ['All properties of the outer object', 'Nothing that needs an outer object', 'Only private members', 'Only functions'], answer: 1, explain: 'It is not connected to any outer object.' },
    { q: 'How do you create an inner class object?', options: ['<code>Outer.Inner()</code>', '<code>outerObject.Inner()</code>', '<code>Inner()</code> anywhere', '<code>new Inner(outer)</code>'], answer: 1, explain: 'It always belongs to one specific outer object.' },
    { q: 'What does <code>this@Team</code> mean inside an inner class?', options: ['The inner object', 'The outer object', 'The class Team itself', 'A label for a loop'], answer: 1, explain: 'It is needed when both have a member with the same name.' },
    { q: 'What is a risk of <code>inner</code>?', options: ['It cannot have functions', 'It keeps the outer object in memory', 'It is slower to call', 'It cannot be private'], answer: 1, explain: 'As long as the inner object lives, the outer one cannot be freed.' }
  ]
});
