window.LESSONS.push({
  id: 'lambdas',
  title: 'Lambdas and Function Types',
  summary: 'Functions as values: how to write them, what their types look like, and the short forms everyone uses.',
  sections: [
    {
      heading: 'A function you can hold',
      html: `
        <p>A <b>lambda</b> is a piece of code in curly braces that you can store in a variable and pass around. It runs only when somebody calls it.</p>
        <p>Its parameters stand before the arrow, the body after it. The <b>last expression</b> is the result. There is no <code>return</code>.</p>`,
      examples: [
        { code: kt`
fun main() {
    val double = { n: Int -> n * 2 }
    println(double(21))

    val greet: (String) -> String = { name ->
        val clean = name.trim()
        "Hello, $clean"
    }
    println(greet(" Ada "))
}` }
      ]
    },
    {
      heading: 'Function types',
      html: `
        <p>The type of a function lists what goes in and what comes out:</p>
        <table class="tbl">
          <tr><th>Type</th><th>Takes</th><th>Gives</th></tr>
          <tr><td><code>(Int) -> Boolean</code></td><td>an Int</td><td>a Boolean</td></tr>
          <tr><td><code>(String, Int) -> String</code></td><td>two values</td><td>text</td></tr>
          <tr><td><code>() -> Unit</code></td><td>nothing</td><td>nothing useful</td></tr>
          <tr><td><code>((Int) -> Int)?</code></td><td colspan="2">maybe a function, maybe null. Call it with <code>f?.invoke(3)</code>.</td></tr>
        </table>`,
      examples: [
        { code: kt`
fun main() {
    val isLarge: (Int) -> Boolean = { it > 100 }
    val label: (String, Int) -> String = { name, count -> "$count x $name" }
    val onClose: (() -> Unit)? = null

    println(isLarge(250))
    println(label("tea", 2))
    onClose?.invoke()
    println("still here")
}` }
      ]
    },
    {
      heading: 'it, and the trailing lambda',
      html: `
        <p>Two short forms make Kotlin look the way it does:</p>
        <ul>
          <li>A lambda with <b>one</b> parameter may leave it out. It is then called <code>it</code>.</li>
          <li>If the <b>last</b> argument of a call is a lambda, it may stand outside the brackets. If it is the only argument, the brackets disappear.</li>
        </ul>
        <p>These four lines mean the same:</p>`,
      examples: [
        { code: kt`
fun main() {
    val drinks = listOf("tea", "latte", "mocha")
    println(drinks.filter({ drink: String -> drink.length > 3 }))
    println(drinks.filter({ drink -> drink.length > 3 }))
    println(drinks.filter({ it.length > 3 }))
    println(drinks.filter { it.length > 3 })
}` }
      ],
      tip: 'Use <code>it</code> for short, obvious lambdas. In a lambda with several lines, or a lambda inside another, a real name helps the reader.'
    },
    {
      heading: 'Unused, and leaving early',
      html: `
        <p>A parameter you do not need is called <code>_</code>. To leave a lambda early, <code>return</code> needs a label: <code>return@filter false</code>. A plain <code>return</code> would leave the function around it, which is only possible with some lambdas (lesson 6.3).</p>`,
      examples: [
        { code: kt`
fun main() {
    val prices = mapOf("tea" to 2, "cake" to 5, "gift" to 0)
    println(prices.filter { (_, price) -> price > 0 })

    val names = prices.keys.map {
        if (it == "gift") return@map "(hidden)"
        it.uppercase()
    }
    println(names)
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'la-three',
      title: 'Three small lambdas',
      instructions: '<p>Declare three values outside <code>main</code>, with their types:</p><ul><li><code>square</code>, of type <code>(Int) -> Int</code></li><li><code>isShort</code>, of type <code>(String) -> Boolean</code>: true for fewer than 5 characters</li><li><code>join</code>, of type <code>(String, String) -> String</code>: both with <code>" & "</code> between</li></ul>',
      starter: kt`
// your three values here

fun main() {
}`,
      hint: 'val square: (Int) -> Int = { it * it }. With two parameters you need names: { a, b -> ... }.',
      solution: kt`
val square: (Int) -> Int = { it * it }
val isShort: (String) -> Boolean = { it.length < 5 }
val join: (String, String) -> String = { a, b -> "$a & $b" }

fun main() {
    println(square(7))
}`,
      tests: kt`
test("square") { assertEquals(49, square(7)) }
test("isShort") { assertTrue(isShort("tea")); assertFalse(isShort("latte")) }
test("join") { assertEquals("tea & cake", join("tea", "cake")) }`
    },
    {
      id: 'la-trailing',
      title: 'Tidy up the call',
      instructions: '<p>Rewrite the two calls in <code>cheap</code> in the short form: with <code>it</code>, and with the lambda outside the brackets.</p>',
      starter: kt`
data class Item(val name: String, val price: Int)

fun cheap(items: List<Item>): List<String> =
    items.filter({ item: Item -> item.price < 5 }).map({ item: Item -> item.name })

fun main() {
    println(cheap(listOf(Item("tea", 2), Item("lunch", 12))))
}`,
      hint: 'items.filter { it.price < 5 }.map { ... }',
      solution: kt`
data class Item(val name: String, val price: Int)

fun cheap(items: List<Item>): List<String> =
    items.filter { it.price < 5 }.map { it.name }

fun main() {
    println(cheap(listOf(Item("tea", 2), Item("lunch", 12))))
}`,
      tests: kt`
test("still works") { assertEquals(listOf("tea", "bun"), cheap(listOf(Item("tea", 2), Item("lunch", 12), Item("bun", 4)))) }
test("no brackets around the lambdas") { assertFalse(Regex("\\(\\s*\\{").containsMatchIn(source), "Move the lambdas out of the round brackets.") }
test("uses it") { assertTrue(Regex("\\bit\\.price").containsMatchIn(source), "With one parameter you can use it.") }`
    }
  ],
  quiz: [
    { q: 'What does a lambda return?', options: ['Always Unit', 'Its last expression', 'What stands after return', 'Its first line'], answer: 1, explain: 'No return is needed, and a plain one would mean something else.' },
    { q: 'What is the type of <code>{ a: Int, b: Int -> a > b }</code>?', options: ['(Int, Int) -> Int', '(Int, Int) -> Boolean', '(Boolean) -> Int', 'Unit'], answer: 1, explain: 'Two Ints go in, a comparison comes out.' },
    { q: 'When can you use <code>it</code>?', options: ['Always', 'When the lambda has exactly one parameter', 'When the lambda has no parameters', 'Only in filter'], answer: 1, explain: 'With two or more parameters you have to name them.' },
    { q: 'Which call is the same as <code>f(1, { println() })</code>?', options: ['<code>f { println() }</code>', '<code>f(1) { println() }</code>', '<code>f(1).println()</code>', '<code>{ f(1) }</code>'], answer: 1, explain: 'Only the last argument moves outside the brackets.' }
  ]
});
