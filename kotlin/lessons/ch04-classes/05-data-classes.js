window.LESSONS.push({
  id: 'data-classes',
  title: 'Data Classes',
  summary: 'Classes that mainly hold data: what the compiler writes for you, copying with changes, and the traps.',
  sections: [
    {
      heading: 'One word, five functions',
      html: `
        <p>Many classes only hold values. Put <code>data</code> in front, and the compiler writes the useful functions from the properties in the constructor: <code>equals</code>, <code>hashCode</code>, <code>toString</code>, <code>copy</code> and <code>componentN</code> (for unpacking, see the next lesson).</p>`,
      examples: [
        { code: kt`
data class Order(val drink: String, val cups: Int, val toGo: Boolean = false)

fun main() {
    val order = Order("latte", 2)
    println(order)
    println(order == Order("latte", 2))
    println(setOf(order, Order("latte", 2)).size)
}` }
      ]
    },
    {
      heading: 'copy: the same, except',
      html: `
        <p>Objects that never change are easy to reason about. Instead of changing one, make a new one that differs in a detail. <code>copy</code> takes the changes as named arguments and keeps everything else.</p>`,
      examples: [
        { code: kt`
data class Order(val drink: String, val cups: Int, val toGo: Boolean = false)

fun main() {
    val first = Order("latte", 2)
    val second = first.copy(cups = 3)
    val third = second.copy(toGo = true)
    println(first)
    println(second)
    println(third)
}` }
      ]
    },
    {
      heading: 'Only the constructor counts',
      html: `
        <p>Properties declared in the <b>body</b> of the class are left out of <code>equals</code>, <code>toString</code> and <code>copy</code>. That can be useful, and it can surprise you.</p>`,
      examples: [
        { code: kt`
data class Guest(val name: String) {
    var visits = 0
}

fun main() {
    val a = Guest("Ada").also { it.visits = 9 }
    val b = Guest("Ada")
    println(a == b)
    println(a)
    println(a.copy().visits)
}` }
      ]
    },
    {
      heading: 'copy is shallow',
      html: `
        <p><code>copy</code> copies the properties, not the things they point to. If one is a mutable list, the original and the copy share <b>the same list</b>. Use read-only lists in data classes, and this problem disappears.</p>`,
      examples: [
        { code: kt`
data class Cart(val owner: String, val items: MutableList<String>)
data class SafeCart(val owner: String, val items: List<String>)

fun main() {
    val a = Cart("Ada", mutableListOf("tea"))
    val b = a.copy(owner = "Ben")
    b.items.add("cake")
    println(a)                         // Ada has cake too

    val c = SafeCart("Ada", listOf("tea"))
    val d = c.copy(owner = "Ben", items = c.items + "cake")
    println(c)
    println(d)
}` }
      ],
      tip: 'A data class needs at least one <code>val</code> or <code>var</code> in its constructor and cannot be <code>open</code>, <code>abstract</code>, <code>sealed</code> or <code>inner</code>. It may implement interfaces.'
    },
    {
      heading: 'When not to use one',
      html: `
        <p>Use a data class for values: a point, an address, a line on a receipt. Do not use one for things with a life of their own, such as a database connection or a user session. Two sessions with the same fields are still two sessions.</p>
        <p>For quick pairs there are <code>Pair</code> and <code>Triple</code>. As soon as the parts mean something, a data class with names reads better than <code>first</code> and <code>second</code>.</p>`
    }
  ],
  exercises: [
    {
      id: 'dc-move',
      title: 'Move without changing',
      instructions: '<p>Write a data class <code>Point</code> with <code>x</code> and <code>y</code> (<code>Int</code>), and a function <code>right(steps: Int)</code> in it that returns a <b>new</b> point. Use <code>copy</code>.</p>',
      starter: kt`
class Point(val x: Int, val y: Int)

fun main() {
    println(Point(1, 2))
}`,
      hint: 'fun right(steps: Int) = copy(x = x + steps)',
      solution: kt`
data class Point(val x: Int, val y: Int) {
    fun right(steps: Int) = copy(x = x + steps)
}

fun main() {
    println(Point(1, 2).right(3))
}`,
      tests: kt`
val p = Point(1, 2)
test("moves") { assertEquals(Point(4, 2), p.right(3)) }
test("the original stays") { assertEquals(1, p.x) }
test("prints its values") { assertEquals("Point(x=1, y=2)", p.toString()) }`
    },
    {
      id: 'dc-cart',
      title: 'Add to a cart safely',
      instructions: '<p>Complete <code>add</code>. It returns a new <code>Cart</code>. If the item is already in the cart, its count goes up by one, otherwise it is added with count 1. The old cart must not change.</p>',
      starter: kt`
data class Line(val item: String, val count: Int)
data class Cart(val lines: List<Line> = emptyList())

fun Cart.add(item: String): Cart {
    return this
}

fun main() {
    println(Cart().add("tea").add("tea").add("cake"))
}`,
      hint: 'If lines.any { it.item == item }: copy(lines = lines.map { if (it.item == item) it.copy(count = it.count + 1) else it }).',
      solution: kt`
data class Line(val item: String, val count: Int)
data class Cart(val lines: List<Line> = emptyList())

fun Cart.add(item: String): Cart =
    if (lines.any { it.item == item }) {
        copy(lines = lines.map { if (it.item == item) it.copy(count = it.count + 1) else it })
    } else {
        copy(lines = lines + Line(item, 1))
    }

fun main() {
    println(Cart().add("tea").add("tea").add("cake"))
}`,
      tests: kt`
val one = Cart().add("tea")
test("first item") { assertEquals(Cart(listOf(Line("tea", 1))), one) }
test("the same again") { assertEquals(Cart(listOf(Line("tea", 2))), one.add("tea")) }
test("another item") { assertEquals(Cart(listOf(Line("tea", 1), Line("cake", 1))), one.add("cake")) }
test("the old cart did not change") { assertEquals(1, one.lines.single().count) }`
    }
  ],
  quiz: [
    { q: 'Which properties does a data class compare?', options: ['All of them', 'Those in the primary constructor', 'Only the val ones', 'Only the first two'], answer: 1, explain: 'Properties in the body are ignored.' },
    { q: 'What does <code>copy(cups = 3)</code> change?', options: ['The object itself', 'Nothing: it returns a new object', 'All copies', 'The class'], answer: 1, explain: 'The original stays as it was.' },
    { q: 'Why is a <code>MutableList</code> in a data class risky?', options: ['It does not compile', 'Copies share the same list', 'It is slow', 'equals stops working'], answer: 1, explain: 'copy is shallow: it copies the reference, not the list.' },
    { q: 'Which is a good data class?', options: ['A database connection', 'An address', 'A background worker', 'A window on the screen'], answer: 1, explain: 'Two addresses with the same content are the same address. That is what a data class expresses.' }
  ]
});
