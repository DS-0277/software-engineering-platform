window.LESSONS.push({
  id: 'variance',
  title: 'Variance: out and in',
  summary: 'Why a box of apples is not a box of fruit, and the two small words that sometimes make it one.',
  sections: [
    {
      heading: 'A box of apples is not a box of fruit',
      html: `
        <p>Every apple is a fruit. Is a <code>Box&lt;Apple&gt;</code> a <code>Box&lt;Fruit&gt;</code>? If it were, somebody could put a banana into it, and the owner of the apple box would be in for a surprise. So for a normal type parameter the answer is no. The types are called <b>invariant</b>.</p>`,
      examples: [
        { expectError: true, code: kt`
open class Fruit
class Apple : Fruit()
class Banana : Fruit()

class Box<T>(var item: T)

fun main() {
    val apples = Box(Apple())
    val fruit: Box<Fruit> = apples   // not allowed, because
    fruit.item = Banana()            // this would break apples
}` }
      ]
    },
    {
      heading: 'out: things only come out',
      html: `
        <p>The trouble came from putting something <b>in</b>. If a class only ever gives out a T, there is no danger. Say so with <code>out T</code>. Then a <code>Source&lt;Apple&gt;</code> may be used wherever a <code>Source&lt;Fruit&gt;</code> is wanted.</p>
        <p>The compiler holds you to it: <code>T</code> may then only be a result, never a parameter. The read-only <code>List&lt;out E&gt;</code> works like this, and that is why a <code>List&lt;Apple&gt;</code> is a <code>List&lt;Fruit&gt;</code>. A <code>MutableList</code> is not.</p>`,
      examples: [
        { code: kt`
open class Fruit(val name: String)
class Apple : Fruit("apple")

interface Source<out T> { fun next(): T }
class AppleTree : Source<Apple> { override fun next() = Apple() }

fun eat(source: Source<Fruit>) = println("eating an \${source.next().name}")

fun main() {
    eat(AppleTree())
    val apples: List<Apple> = listOf(Apple())
    val fruit: List<Fruit> = apples
    println(fruit.size)
}` },
        { expectError: true, caption: 'out is a promise. The compiler checks it.', code: kt`
interface Source<out T> {
    fun next(): T
    fun giveBack(item: T)
}

fun main() {}` }
      ]
    },
    {
      heading: 'in: things only go in',
      html: `
        <p>The opposite: something that only <b>takes</b> a T. A juicer for any fruit can surely handle apples. So a <code>Juicer&lt;Fruit&gt;</code> may be used where a <code>Juicer&lt;Apple&gt;</code> is wanted. The direction turns around. Write <code>in T</code>.</p>
        <p>In the standard library, <code>Comparable&lt;in T&gt;</code> is an example, and so are the parameters of a function type.</p>`,
      examples: [
        { code: kt`
open class Fruit(val name: String)
class Apple : Fruit("apple")

interface Juicer<in T> { fun press(item: T) }

class AnyFruit : Juicer<Fruit> {
    override fun press(item: Fruit) = println("\${item.name} juice")
}

fun appleBar(juicer: Juicer<Apple>) = juicer.press(Apple())

fun main() {
    appleBar(AnyFruit())

    val nameOf: (Fruit) -> String = { it.name }
    val forApples: (Apple) -> Any = nameOf   // takes less, gives more
    println(forApples(Apple()))
}` }
      ]
    },
    {
      heading: 'How to remember it',
      html: `
        <table class="tbl">
          <tr><th></th><th><code>out T</code></th><th><code>in T</code></th><th>just <code>T</code></th></tr>
          <tr><td>The class</td><td>gives T, a producer</td><td>takes T, a consumer</td><td>does both</td></tr>
          <tr><td>T appears as</td><td>a result</td><td>a parameter</td><td>both</td></tr>
          <tr><td>With Apple a Fruit</td><td>X&lt;Apple&gt; is an X&lt;Fruit&gt;</td><td>X&lt;Fruit&gt; is an X&lt;Apple&gt;</td><td>neither</td></tr>
          <tr><td>Examples</td><td>List, Flow, Deferred</td><td>Comparable</td><td>MutableList, Box</td></tr>
        </table>
        <p>If you come from Java: <code>out T</code> is <code>? extends T</code>, <code>in T</code> is <code>? super T</code>. In Kotlin you write it once at the class instead of at each use.</p>`,
      tip: 'When you write an interface that only returns T, add <code>out</code>. It costs nothing and makes the type easier to use.'
    }
  ],
  exercises: [
    {
      id: 'va-shelf',
      title: 'A shelf for reading',
      instructions: '<p>The call at the bottom does not compile, because <code>Shelf&lt;Novel&gt;</code> is not a <code>Shelf&lt;Book&gt;</code>. A shelf only gives books out. Change <b>one word</b> in <code>Shelf</code>.</p>',
      starter: kt`
open class Book(val title: String)
class Novel(title: String) : Book(title)

class Shelf<T>(private val items: List<T>) {
    fun first(): T = items.first()
    val size: Int get() = items.size
}

fun describe(shelf: Shelf<Book>) = "\${shelf.size} books, first: \${shelf.first().title}"

fun main() {
    println(describe(Shelf<Novel>(listOf(Novel("Emma")))))
}`,
      hint: 'class Shelf<out T>',
      solution: kt`
open class Book(val title: String)
class Novel(title: String) : Book(title)

class Shelf<out T>(private val items: List<T>) {
    fun first(): T = items.first()
    val size: Int get() = items.size
}

fun describe(shelf: Shelf<Book>) = "\${shelf.size} books, first: \${shelf.first().title}"

fun main() {
    println(describe(Shelf<Novel>(listOf(Novel("Emma")))))
}`,
      tests: kt`
test("novels are books") { val novels: Shelf<Novel> = Shelf(listOf(Novel("Emma"), Novel("Dune"))); assertEquals("2 books, first: Emma", describe(novels)) }`
    },
    {
      id: 'va-printer',
      title: 'A printer for everything',
      instructions: '<p>Make <code>Printer</code> usable the other way round, so that a <code>Printer&lt;Any&gt;</code> fits where a <code>Printer&lt;Int&gt;</code> is wanted. Then complete <code>printAll</code>: print every number with the printer and return how many there were.</p>',
      starter: kt`
interface Printer<T> { fun print(item: T): String }

object AnyPrinter : Printer<Any> {
    override fun print(item: Any) = "<$item>"
}

fun printAll(numbers: List<Int>, printer: Printer<Int>): String = ""

fun main() {
    // println(printAll(listOf(1, 2), AnyPrinter))
}`,
      hint: 'interface Printer<in T>. Then numbers.joinToString("") { printer.print(it) }.',
      solution: kt`
interface Printer<in T> { fun print(item: T): String }

object AnyPrinter : Printer<Any> {
    override fun print(item: Any) = "<$item>"
}

fun printAll(numbers: List<Int>, printer: Printer<Int>): String =
    numbers.joinToString("") { printer.print(it) }

fun main() {
    println(printAll(listOf(1, 2), AnyPrinter))
}`,
      tests: kt`
test("AnyPrinter prints numbers") { assertEquals("<1><2>", printAll(listOf(1, 2), AnyPrinter)) }
test("a printer for Int still works") { assertEquals("2", printAll(listOf(1), object : Printer<Int> { override fun print(item: Int) = "\${item * 2}" })) }`
    }
  ],
  quiz: [
    { q: 'Why is <code>MutableList&lt;Apple&gt;</code> not a <code>MutableList&lt;Fruit&gt;</code>?', options: ['It would be too slow', 'Somebody could add a banana to the list of apples', 'Lists cannot be converted', 'It is, just not in older versions'], answer: 1, explain: 'Reading alone would be safe. Writing is not.' },
    { q: 'What may a class do with <code>out T</code>?', options: ['Take T as a parameter', 'Give T as a result', 'Both', 'Create a T'], answer: 1, explain: 'out: it only comes out.' },
    { q: 'Which direction does <code>in T</code> allow?', options: ['X&lt;Apple&gt; used as X&lt;Fruit&gt;', 'X&lt;Fruit&gt; used as X&lt;Apple&gt;', 'Both', 'None'], answer: 1, explain: 'Whoever can handle all fruit can handle apples.' },
    { q: 'Why does <code>List&lt;Apple&gt;</code> fit where <code>List&lt;Fruit&gt;</code> is wanted?', options: ['Lists are special to the compiler', 'List is declared with out', 'The list is copied', 'It does not fit'], answer: 1, explain: 'A read-only List only gives elements out.' }
  ]
});
