window.LESSONS.push({
  id: 'function-references',
  title: 'Function References',
  summary: 'Using a function that already exists as a value, with two colons.',
  sections: [
    {
      heading: 'Two colons, no brackets',
      html: `
        <p><code>isEven(4)</code> calls a function. <code>::isEven</code> means the function <b>itself</b>. Wherever a lambda would only pass its argument on, a reference says it more directly.</p>`,
      examples: [
        { code: kt`
fun isEven(n: Int) = n % 2 == 0

fun main() {
    val numbers = listOf(1, 2, 3, 4)
    println(numbers.filter { isEven(it) })
    println(numbers.filter(::isEven))         // the same
    numbers.forEach(::println)
}` }
      ]
    },
    {
      heading: 'Members, bound and unbound',
      html: `
        <p>For members there are two forms, and the difference matters:</p>
        <ul>
          <li><code>String::length</code> is <b>unbound</b>. It does not know which string, so the string becomes its first parameter.</li>
          <li><code>menu::contains</code> is <b>bound</b> to one object. That object is already inside.</li>
        </ul>`,
      examples: [
        { code: kt`
fun main() {
    val words = listOf("tea", "latte", "mocha")
    println(words.map(String::length))          // (String) -> Int
    println(words.map(String::uppercase))

    val menu = setOf("tea", "cake")
    println(words.filter(menu::contains))       // asks this menu
}` }
      ]
    },
    {
      heading: 'Constructors and properties',
      html: `
        <p>A constructor is a function too: <code>::Order</code> takes its parameters and gives an object. Properties work as well, which makes sorting pleasant to read.</p>`,
      examples: [
        { code: kt`
data class Guest(val name: String, val age: Int)

fun main() {
    val names = listOf("Cleo", "Ada", "Ben")
    val ages = listOf(41, 36, 29)
    val guests = names.zip(ages, ::Guest)
    println(guests.first())
    println(guests.sortedBy(Guest::age).map(Guest::name))
    println(guests.maxBy(Guest::age).name)
}` }
      ]
    },
    {
      heading: 'When names are not unique',
      html: `
        <p>If several functions share a name, the compiler picks by the expected type. If it cannot, give it a hint by writing the type. Often a lambda is then the simpler choice.</p>`,
      examples: [
        { code: kt`
fun show(n: Int) = "number $n"
fun show(s: String) = "text $s"

fun main() {
    println(listOf(1, 2).map(::show))
    val f: (String) -> String = ::show
    println(f("tea"))
}` }
      ],
      tip: 'References are not faster than lambdas, only shorter. If someone has to think about <code>Guest::name</code>, <code>{ it.name }</code> is just as good.'
    }
  ],
  exercises: [
    {
      id: 'fr-replace',
      title: 'Lambdas to references',
      instructions: '<p>Replace all three lambdas in <code>report</code> with references. The result stays the same.</p>',
      starter: kt`
data class Item(val name: String, val price: Int)

fun isCheap(item: Item) = item.price < 5

fun report(items: List<Item>): String =
    items.filter { isCheap(it) }
        .sortedBy { it.price }
        .map { it.name }
        .joinToString()

fun main() {
    println(report(listOf(Item("cake", 4), Item("tea", 2), Item("lunch", 12))))
}`,
      hint: 'filter(::isCheap), sortedBy(Item::price), map(Item::name)',
      solution: kt`
data class Item(val name: String, val price: Int)

fun isCheap(item: Item) = item.price < 5

fun report(items: List<Item>): String =
    items.filter(::isCheap)
        .sortedBy(Item::price)
        .map(Item::name)
        .joinToString()

fun main() {
    println(report(listOf(Item("cake", 4), Item("tea", 2), Item("lunch", 12))))
}`,
      tests: kt`
test("same result") { assertEquals("tea, cake", report(listOf(Item("cake", 4), Item("tea", 2), Item("lunch", 12)))) }
test("three references") { assertTrue(Regex("::").findAll(source).count() >= 3, "Use :: three times.") }`
    },
    {
      id: 'fr-pipeline',
      title: 'A list of steps',
      instructions: '<p>Complete <code>process</code>: it sends the text through all steps, one after the other. Then fill <code>steps</code> with references to <code>String::trim</code>, <code>::capital</code> and <code>::shout</code>, in that order.</p>',
      starter: kt`
fun capital(s: String) = s.replaceFirstChar { it.uppercase() }
fun shout(s: String) = "$s!"

val steps: List<(String) -> String> = listOf()

fun process(text: String, steps: List<(String) -> String>): String {
    return text
}

fun main() {
    println(process("  tea is ready ", steps))
}`,
      hint: 'fold does it: steps.fold(text) { current, step -> step(current) }',
      solution: kt`
fun capital(s: String) = s.replaceFirstChar { it.uppercase() }
fun shout(s: String) = "$s!"

val steps: List<(String) -> String> = listOf(String::trim, ::capital, ::shout)

fun process(text: String, steps: List<(String) -> String>): String =
    steps.fold(text) { current, step -> step(current) }

fun main() {
    println(process("  tea is ready ", steps))
}`,
      tests: kt`
test("all three steps") { assertEquals("Tea is ready!", process("  tea is ready ", steps)) }
test("no steps") { assertEquals("x", process("x", emptyList())) }
test("the order counts") { assertEquals("AB", process("", listOf({ it + "A" }, { it + "B" }))) }`
    }
  ],
  quiz: [
    { q: 'What is the difference between <code>f</code> with brackets and <code>::f</code>?', options: ['None', 'f() calls it, ::f is the function as a value', '::f calls it twice', '::f is private'], answer: 1, explain: 'A reference does not run anything.' },
    { q: 'What is the type of <code>String::length</code>?', options: ['Int', '(String) -> Int', '() -> Int', 'String'], answer: 1, explain: 'It is unbound, so the string is its parameter.' },
    { q: 'And <code>"latte"::length</code>, bound to one string?', options: ['(String) -> Int', '() -> Int', 'Int', 'It does not compile'], answer: 1, explain: 'The object is already fixed, so nothing has to be passed.' },
    { q: 'What does <code>::Order</code> refer to for a class Order?', options: ['The class name as text', 'Its constructor', 'Its companion object', 'An existing order'], answer: 1, explain: 'You can pass it wherever a function creating orders is wanted.' }
  ]
});
