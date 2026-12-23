window.LESSONS.push({
  id: 'operators',
  title: 'Operator Overloading',
  summary: 'Give your own types plus, minus, brackets and calls, by implementing functions with fixed names.',
  sections: [
    {
      heading: 'An operator is a function',
      html: `
        <p>When you write <code>a + b</code>, Kotlin calls <code>a.plus(b)</code>. Any type can take part: write a function called <code>plus</code> and mark it with <code>operator</code>. It can be a member or an extension. You cannot invent new symbols, only give a meaning to the existing ones.</p>`,
      examples: [
        { code: kt`
data class Money(val cents: Int) {
    operator fun plus(other: Money) = Money(cents + other.cents)
    operator fun times(n: Int) = Money(cents * n)
    operator fun unaryMinus() = Money(-cents)
    override fun toString() = "\${cents / 100}.\${(cents % 100).toString().padStart(2, '0')}"
}

operator fun Int.times(m: Money) = m * this

fun main() {
    val tea = Money(250)
    println(tea + Money(125))
    println(tea * 3)
    println(2 * tea)
    println(listOf(tea, tea).reduce { a, b -> a + b })
}` }
      ]
    },
    {
      heading: 'Brackets, in and calls',
      html: `
        <p>Brackets are operators as well. <code>m[1, 2]</code> becomes <code>m.get(1, 2)</code>, <code>m[1, 2] = x</code> becomes <code>m.set(1, 2, x)</code>, <code>x in m</code> becomes <code>m.contains(x)</code>. And with <code>invoke</code>, an object can be called like a function.</p>`,
      examples: [
        { code: kt`
class Board(val width: Int, val height: Int) {
    private val cells = CharArray(width * height) { '.' }
    operator fun get(x: Int, y: Int) = cells[y * width + x]
    operator fun set(x: Int, y: Int, c: Char) { cells[y * width + x] = c }
    operator fun contains(p: Pair<Int, Int>) = p.first in 0..<width && p.second in 0..<height
    override fun toString() = cells.joinToString("").chunked(width).joinToString("\n")
}

class Greeter(val greeting: String) {
    operator fun invoke(name: String) = "$greeting, $name!"
}

fun main() {
    val board = Board(3, 2)
    board[1, 0] = 'X'
    println(board)
    println((5 to 5) in board)
    val hello = Greeter("Hello")
    println(hello("Ada"))
}` }
      ]
    },
    {
      heading: 'Comparing and looping',
      html: `
        <p>All of <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code> and <code>&gt;=</code> come from one function, <code>compareTo</code>. Implement the interface <code>Comparable</code>, and sorting works as well. A <code>for</code> loop needs <code>iterator()</code>. <code>==</code> is always <code>equals</code>.</p>`,
      examples: [
        { code: kt`
data class Version(val major: Int, val minor: Int) : Comparable<Version> {
    override fun compareTo(other: Version) = compareValuesBy(this, other, { it.major }, { it.minor })
    override fun toString() = "$major.$minor"
}

class Countdown(val from: Int) {
    operator fun iterator() = (from downTo 1).iterator()
}

fun main() {
    println(Version(2, 10) > Version(2, 9))
    println(listOf(Version(2, 1), Version(1, 9)).sorted())
    println(Version(2, 3) in Version(2, 0)..Version(3, 0))
    for (n in Countdown(3)) print("$n ")
    println()
}` }
      ]
    },
    {
      heading: '+= and good taste',
      html: `
        <p><code>a += b</code> means <code>a = a + b</code>, unless the type has its own <code>plusAssign</code>. Lists show both: with a <code>var</code> and a read-only list you get a new list, with a <code>val</code> and a mutable list the element is added. If both would be possible, a mutable list is changed in place. Older compilers refused such a line as ambiguous.</p>
        <p>Overload an operator only if everybody guesses the meaning. Money plus money is clear. User plus order is not. Then a function with a name is better.</p>`,
      examples: [
        { code: kt`
fun main() {
    var a = listOf(1)
    val before = a
    a += 2                    // a new list, stored in a
    println("$a $before")

    val b = mutableListOf(1)
    val same = b
    b += 2                    // b.plusAssign(2), the same list
    println("$b $same")
}` },
        { caption: 'A var with a mutable list: nothing new is created here either.', code: kt`
fun main() {
    var list = mutableListOf(1)
    val same = list
    list += 2
    println(same)
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'op-vector',
      title: 'Arrows on a map',
      instructions: '<p>Give <code>Vec</code> the operators <code>+</code>, <code>-</code>, <code>* Int</code> and the minus sign in front (<code>-v</code>).</p>',
      starter: kt`
data class Vec(val x: Int, val y: Int)

fun main() {
    // println(Vec(1, 2) + Vec(3, 4) * 2)
}`,
      hint: 'operator fun plus, minus, times and unaryMinus.',
      solution: kt`
data class Vec(val x: Int, val y: Int) {
    operator fun plus(o: Vec) = Vec(x + o.x, y + o.y)
    operator fun minus(o: Vec) = Vec(x - o.x, y - o.y)
    operator fun times(n: Int) = Vec(x * n, y * n)
    operator fun unaryMinus() = Vec(-x, -y)
}

fun main() {
    println(Vec(1, 2) + Vec(3, 4) * 2)
}`,
      tests: kt`
test("plus and minus") { assertEquals(Vec(4, 6), Vec(1, 2) + Vec(3, 4)); assertEquals(Vec(-2, -2), Vec(1, 2) - Vec(3, 4)) }
test("times comes first") { assertEquals(Vec(7, 10), Vec(1, 2) + Vec(3, 4) * 2) }
test("minus sign") { assertEquals(Vec(-1, 2), -Vec(1, -2)) }`
    },
    {
      id: 'op-inventory',
      title: 'An inventory with brackets',
      instructions: `<p>Make these lines work for <code>Inventory</code>:</p>
        <ul><li><code>inv["tea"]</code> gives the count, 0 if unknown</li><li><code>inv["tea"] = 5</code>, and with 0 the item disappears</li><li><code>"tea" in inv</code></li><li><code>inv["tea"] += 2</code> (comes for free)</li></ul>`,
      starter: kt`
class Inventory {
    private val items = mutableMapOf<String, Int>()
    val size: Int get() = items.size
}

fun main() {
    val inv = Inventory()
    println(inv.size)
}`,
      hint: 'operator fun get(name: String): Int, operator fun set(name: String, count: Int), operator fun contains(name: String): Boolean',
      solution: kt`
class Inventory {
    private val items = mutableMapOf<String, Int>()
    val size: Int get() = items.size

    operator fun get(name: String): Int = items[name] ?: 0
    operator fun set(name: String, count: Int) {
        if (count == 0) items.remove(name) else items[name] = count
    }
    operator fun contains(name: String): Boolean = name in items
}

fun main() {
    val inv = Inventory()
    inv["tea"] = 5
    inv["tea"] += 2
    println(inv["tea"])
}`,
      tests: kt`
test("get and set") { val i = Inventory(); i["tea"] = 5; assertEquals(5, i["tea"]); assertEquals(0, i["cake"]) }
test("in") { val i = Inventory(); i["tea"] = 5; assertTrue("tea" in i); assertFalse("cake" in i) }
test("plus assign") { val i = Inventory(); i["tea"] += 2; i["tea"] += 2; assertEquals(4, i["tea"]) }
test("zero removes") { val i = Inventory(); i["tea"] = 5; i["tea"] = 0; assertEquals(0, i.size) }`
    }
  ],
  quiz: [
    { q: 'Which function stands behind <code>a[i]</code>?', options: ['at', 'get', 'index', 'item'], answer: 1, explain: 'And set for writing.' },
    { q: 'Can you define a new operator such as <code>**</code>?', options: ['Yes', 'No, only the existing ones can be given a meaning', 'Only in Kotlin/JS', 'Only for numbers'], answer: 1, explain: 'An infix function with a name comes close: 2 pow 3.' },
    { q: 'Which function makes <code>&lt;</code> and <code>&gt;=</code> work?', options: ['less', 'compareTo', 'equals', 'order'], answer: 1, explain: 'One function for all four.' },
    { q: 'What does <code>invoke</code> allow?', options: ['Calling an object like a function', 'Calling private functions', 'Starting a thread', 'Reflection'], answer: 0, explain: 'greeter("Ada") becomes greeter.invoke("Ada").' }
  ]
});
