window.LESSONS.push({
  id: 'inheritance',
  title: 'Inheritance',
  summary: 'Building one class on another: open, override, super, abstract, and why classes are closed by default.',
  sections: [
    {
      heading: 'Closed unless you say open',
      html: `
        <p>A class can <b>inherit</b> from another: it gets everything the other has and can change parts of it. In Kotlin this is off by default. Only a class marked <code>open</code> can be extended, and only functions marked <code>open</code> can be replaced.</p>
        <p>The reason: a class that was never meant to be extended breaks easily when someone does. Every replacement is marked with <code>override</code>, so nothing is replaced by accident.</p>`,
      examples: [
        { code: kt`
open class Drink(val name: String) {
    open fun prepare() = "pour the $name"
    fun serve() = "\${prepare()}, then serve"
}

class Tea(name: String, val minutes: Int) : Drink(name) {
    override fun prepare() = "steep the $name for $minutes min"
}

fun main() {
    println(Drink("juice").serve())
    println(Tea("green tea", 3).serve())
}` },
        { expectError: true, caption: 'Without open:', code: kt`
class Drink(val name: String)

class Tea : Drink("tea")

fun main() {
    println(Tea().name)
}` }
      ]
    },
    {
      heading: 'super: use the original, and add to it',
      html: `
        <p>Inside an <code>override</code>, <code>super.prepare()</code> calls the version you are replacing. The base class is always built first: its constructor runs before anything in yours.</p>`,
      examples: [
        { code: kt`
open class Drink(val name: String) {
    init { println("Drink is ready to be made") }
    open fun prepare() = "pour the $name"
}

class Latte(val art: String) : Drink("latte") {
    init { println("Latte adds the art") }
    override fun prepare() = super.prepare() + ", draw a $art"
}

fun main() {
    println(Latte("heart").prepare())
}` }
      ],
      tip: 'Do not call an <code>open</code> function from a constructor or <code>init</code>. The subclass version would run before the subclass has its own properties.'
    },
    {
      heading: 'Abstract classes',
      html: `
        <p>An <code>abstract</code> class is unfinished on purpose. You cannot create objects of it. Its abstract members have no body, and every subclass must supply them. Use it when several classes share code but each has its own missing piece.</p>`,
      examples: [
        { code: kt`
abstract class Report(val title: String) {
    abstract fun rows(): List<String>

    fun print() {
        println("== $title ==")
        rows().forEach { println("- $it") }
    }
}

class StockReport(val stock: Map<String, Int>) : Report("Stock") {
    override fun rows() = stock.map { (item, n) -> "$item: $n" }
}

fun main() {
    StockReport(mapOf("tea" to 12, "milk" to 3)).print()
}` }
      ]
    },
    {
      heading: 'The object decides, not the variable',
      html: `
        <p>A variable of type <code>Drink</code> can hold a <code>Tea</code>. When you call <code>prepare()</code>, the <b>object</b> decides which version runs. That is <b>polymorphism</b>, and it is the reason a list of drinks can hold every kind.</p>
        <p>An <code>override</code> stays open for further subclasses. Write <code>final override</code> to end it there.</p>`,
      examples: [
        { code: kt`
abstract class Shape { abstract fun area(): Double }
class Square(val side: Double) : Shape() { override fun area() = side * side }
class Circle(val r: Double) : Shape() { override fun area() = 3.14 * r * r }

fun main() {
    val shapes: List<Shape> = listOf(Square(2.0), Circle(1.0))
    for (s in shapes) println("\${s::class.simpleName}: \${s.area()}")
    println(shapes.sumOf { it.area() })
}` }
      ],
      tip: 'Inherit when "is a" is true and stays true. If you only want to use another class\'s code, keep an object of it in a property instead. Lesson 5.5 makes that very short.'
    }
  ],
  exercises: [
    {
      id: 'in-animal',
      title: 'Override and add',
      instructions: '<p>Make <code>Employee</code> extendable. Then write <code>Manager</code>, with the same constructor plus <code>team: Int</code>. Its <code>describe()</code> gives the original text followed by <code>", leads 4"</code>.</p>',
      starter: kt`
class Employee(val name: String) {
    fun describe() = "$name works here"
}

fun main() {
    println(Employee("Ada").describe())
}`,
      hint: 'open on the class and on describe. Then class Manager(name: String, val team: Int) : Employee(name).',
      solution: kt`
open class Employee(val name: String) {
    open fun describe() = "$name works here"
}

class Manager(name: String, val team: Int) : Employee(name) {
    override fun describe() = super.describe() + ", leads $team"
}

fun main() {
    println(Manager("Ada", 4).describe())
}`,
      tests: kt`
test("an employee") { assertEquals("Ben works here", Employee("Ben").describe()) }
test("a manager") { assertEquals("Ada works here, leads 4", Manager("Ada", 4).describe()) }
test("a manager is an employee") { val e: Employee = Manager("Cleo", 2); assertEquals("Cleo works here, leads 2", e.describe()) }`
    },
    {
      id: 'in-abstract',
      title: 'Fill in the missing piece',
      instructions: '<p>Write two subclasses of <code>Discount</code>: <code>PercentOff(percent: Int)</code> and <code>AmountOff(amount: Int)</code>. <code>finalPrice</code> is finished already: do not change it. A price never goes below 0.</p>',
      starter: kt`
abstract class Discount {
    abstract fun reduce(price: Int): Int
    fun finalPrice(price: Int): Int = maxOf(0, reduce(price))
}

fun main() {
}`,
      hint: 'class PercentOff(val percent: Int) : Discount() { override fun reduce(price: Int) = price - price * percent / 100 }',
      solution: kt`
abstract class Discount {
    abstract fun reduce(price: Int): Int
    fun finalPrice(price: Int): Int = maxOf(0, reduce(price))
}

class PercentOff(val percent: Int) : Discount() {
    override fun reduce(price: Int) = price - price * percent / 100
}

class AmountOff(val amount: Int) : Discount() {
    override fun reduce(price: Int) = price - amount
}

fun main() {
    println(PercentOff(20).finalPrice(50))
}`,
      tests: kt`
test("20 percent off 50") { assertEquals(40, PercentOff(20).finalPrice(50)) }
test("15 off 50") { assertEquals(35, AmountOff(15).finalPrice(50)) }
test("never below zero") { assertEquals(0, AmountOff(80).finalPrice(50)) }
test("both are discounts") { val all: List<Discount> = listOf(PercentOff(10), AmountOff(5)); assertEquals(listOf(90, 95), all.map { it.finalPrice(100) }) }`
    }
  ],
  quiz: [
    { q: 'What is a class without any word in front, regarding inheritance?', options: ['open', 'final', 'abstract', 'sealed'], answer: 1, explain: 'Nobody can extend it until you write open.' },
    { q: 'What can you not do with an abstract class?', options: ['Give it properties', 'Give it finished functions', 'Create an object of it', 'Extend it'], answer: 2, explain: 'Something is missing in it, so only its complete subclasses can become objects.' },
    { q: '<code>val d: Drink = Tea("mint", 3)</code>, then <code>d.prepare()</code>. Whose version runs?', options: ['Drink\'s', 'Tea\'s', 'Both', 'It does not compile'], answer: 1, explain: 'The object decides, not the type of the variable.' },
    { q: 'Which constructor runs first?', options: ['The subclass\'s', 'The base class\'s', 'Both at the same time', 'The one written first'], answer: 1, explain: 'The foundation is built before what stands on it.' }
  ]
});
