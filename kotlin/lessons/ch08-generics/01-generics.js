window.LESSONS.push({
  id: 'generics',
  title: 'Generic Functions and Classes',
  summary: 'Code that works for any type and still knows exactly which one it has.',
  sections: [
    {
      heading: 'A type as a parameter',
      html: `
        <p>A box can hold tea, a book or a number. You do not want to write three classes, and you do not want to forget what is inside. A <b>type parameter</b> solves both: <code>Box&lt;T&gt;</code> means "a box of something, call it T".</p>
        <p>When you use the class, T is replaced by a real type. Usually the compiler finds it by itself.</p>`,
      examples: [
        { code: kt`
class Box<T>(var item: T)

fun main() {
    val a = Box("tea")          // Box<String>
    val b: Box<Int> = Box(42)
    println(a.item.uppercase()) // known to be a String
    println(b.item + 1)
    a.item = "coffee"
    println(a.item)
}` },
        { expectError: true, caption: 'The box remembers its type.', code: kt`
class Box<T>(var item: T)

fun main() {
    val a = Box("tea")
    a.item = 42
}` }
      ]
    },
    {
      heading: 'Generic functions',
      html: `
        <p>For a function, the type parameter comes <b>before</b> the name. It connects the types of the parameters with the type of the result.</p>
        <p>Compare with <code>Any</code>: a function that takes and gives <code>Any</code> also accepts everything, but you get back something you know nothing about.</p>`,
      examples: [
        { code: kt`
fun <T> middle(items: List<T>): T = items[items.size / 2]
fun <A, B> Pair<A, B>.swap(): Pair<B, A> = second to first

fun main() {
    val word = middle(listOf("tea", "latte", "mocha"))
    println(word.length)                 // word is a String
    println(middle(listOf(1, 2, 3)) * 10)
    println(("Ada" to 36).swap())
}` }
      ],
      tip: 'If the compiler cannot find the type, say it: <code>emptyList&lt;String&gt;()</code>. With several type parameters you can write <code>_</code> for the ones it should find itself.'
    },
    {
      heading: 'Bounds: not just any type',
      html: `
        <p>With a plain <code>T</code> you can do almost nothing, because it could be anything. A <b>bound</b> says what T must be at least. After <code>&lt;T : Comparable&lt;T&gt;&gt;</code> you may compare. For more than one bound, use <code>where</code>.</p>`,
      examples: [
        { code: kt`
fun <T : Comparable<T>> larger(a: T, b: T): T = if (a > b) a else b

interface Priced { val price: Int }
data class Drink(val name: String, override val price: Int) : Priced

fun <T : Priced> cheapest(items: List<T>): T = items.minBy { it.price }

fun main() {
    println(larger(3, 8))
    println(larger("pear", "apple"))
    val best = cheapest(listOf(Drink("latte", 4), Drink("tea", 2)))
    println(best.name)       // still a Drink, not only a Priced
}` },
        { expectError: true, caption: 'Cup is not comparable, so no T fits.', code: kt`
fun <T : Comparable<T>> larger(a: T, b: T): T = if (a > b) a else b

class Cup

fun main() {
    println(larger(Cup(), Cup()))
}` }
      ]
    },
    {
      heading: 'T can be nullable',
      html: `
        <p>A <code>T</code> without a bound may also stand for <code>String?</code>, so inside the function it could be null. Write <code>&lt;T : Any&gt;</code> to rule that out. The type <code>T &amp; Any</code> means "T, but surely not null".</p>`,
      examples: [
        { code: kt`
fun <T> orElse(value: T, other: T & Any): T & Any = value ?: other
fun <T : Any> show(value: T) = println(value::class.simpleName)

fun main() {
    val nick: String? = null
    println(orElse(nick, "nobody").length)
    show("tea")
    show(3.5)
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ge-stack',
      title: 'A stack for anything',
      instructions: '<p>Turn <code>Stack</code> into a generic class. <code>push</code> puts something on top, <code>pop</code> takes the top one off and gives null when it is empty, <code>peek</code> only looks.</p>',
      starter: kt`
class Stack {
    private val items = mutableListOf<String>()
    fun push(item: String) { items.add(item) }
    fun pop(): String? = null
    fun peek(): String? = null
}

fun main() {
    val s = Stack()
    s.push("plate")
    println(s.peek())
}`,
      hint: 'class Stack<T>, then T instead of String. removeLastOrNull() and lastOrNull() help.',
      solution: kt`
class Stack<T> {
    private val items = mutableListOf<T>()
    fun push(item: T) { items.add(item) }
    fun pop(): T? = items.removeLastOrNull()
    fun peek(): T? = items.lastOrNull()
}

fun main() {
    val s = Stack<String>()
    s.push("plate")
    println(s.peek())
}`,
      tests: kt`
test("last in, first out") { val s = Stack<Int>(); s.push(1); s.push(2); assertEquals(2, s.pop()); assertEquals(1, s.pop()); assertEquals(null, s.pop()) }
test("peek leaves it there") { val s = Stack<String>(); s.push("a"); assertEquals("a", s.peek()); assertEquals("a", s.pop()) }`
    },
    {
      id: 'ge-most',
      title: 'The most frequent',
      instructions: '<p>Write a generic function <code>mostFrequent</code>. It takes a <code>List</code> of anything and returns the element that occurs most often, or null for an empty list.</p>',
      starter: kt`
fun mostFrequent(items: List<String>): String? {
    return items.firstOrNull()
}

fun main() {
    println(mostFrequent(listOf("tea", "cake", "cake")))
}`,
      hint: 'fun <T> mostFrequent(items: List<T>): T? with groupingBy { it }.eachCount().maxByOrNull { it.value }?.key',
      solution: kt`
fun <T> mostFrequent(items: List<T>): T? =
    items.groupingBy { it }.eachCount().maxByOrNull { it.value }?.key

fun main() {
    println(mostFrequent(listOf("tea", "cake", "cake")))
}`,
      tests: kt`
test("text") { assertEquals("cake", mostFrequent(listOf("tea", "cake", "cake"))) }
test("numbers") { assertEquals(7, mostFrequent(listOf(7, 1, 7))) }
test("empty") { assertEquals(null, mostFrequent(emptyList<Int>())) }`
    },
    {
      id: 'ge-sorted',
      title: 'In order?',
      instructions: '<p>Write <code>isSorted</code> for lists of anything that can be compared. Equal neighbours are fine.</p>',
      starter: kt`
fun <T> isSorted(items: List<T>): Boolean {
    return true
}

fun main() {
    println(isSorted(listOf(1, 2, 2, 5)))
}`,
      hint: 'You need the bound <T : Comparable<T>>. zipWithNext().all { (a, b) -> a <= b }',
      solution: kt`
fun <T : Comparable<T>> isSorted(items: List<T>): Boolean =
    items.zipWithNext().all { (a, b) -> a <= b }

fun main() {
    println(isSorted(listOf(1, 2, 2, 5)))
}`,
      tests: kt`
test("numbers") { assertTrue(isSorted(listOf(1, 2, 2, 5))); assertFalse(isSorted(listOf(2, 1))) }
test("words") { assertTrue(isSorted(listOf("apple", "pear"))); assertFalse(isSorted(listOf("pear", "apple"))) }
test("short lists") { assertTrue(isSorted(listOf(1))) }`
    }
  ],
  quiz: [
    { q: 'What is the advantage of <code>Box&lt;T&gt;</code> over a box with <code>Any</code>?', options: ['It is shorter', 'The compiler knows what comes out', 'It uses less memory', 'It can hold null'], answer: 1, explain: 'No casts, and no wrong type goes in.' },
    { q: 'Where does the type parameter of a function go?', options: ['After the name', 'Before the name: <code>fun &lt;T&gt; name()</code>', 'After the result', 'In the body'], answer: 1, explain: 'For classes it comes after the name: class Box&lt;T&gt;.' },
    { q: 'What does <code>&lt;T : Comparable&lt;T&gt;&gt;</code> allow in the body?', options: ['Creating a T', 'Comparing two T with < and >', 'Printing a T', 'Nothing new'], answer: 1, explain: 'Printing always works. Creating a T is never possible this way.' },
    { q: 'How do you say that T must not be nullable?', options: ['<code>&lt;T!&gt;</code>', '<code>&lt;T : Any&gt;</code>', '<code>&lt;T?&gt;</code>', '<code>&lt;T : Nothing&gt;</code>'], answer: 1, explain: 'Without a bound, T could stand for String?.' }
  ]
});
