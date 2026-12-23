window.LESSONS.push({
  id: 'destructuring',
  title: 'Destructuring by Name and by Position',
  summary: 'Unpacking an object into variables, the older way by position and the newer, safer way by name.',
  sections: [
    {
      heading: 'By position',
      html: `
        <p><b>Destructuring</b> unpacks an object into several names at once. With square brackets the values come in <b>order</b>: first, second, third. It works for data classes, pairs, lists and map entries. Use an underscore for a value you do not need.</p>`,
      examples: [
        { code: kt`
data class Order(val drink: String, val cups: Int, val price: Int)

fun main() {
    val [drink, cups] = Order("latte", 2, 4)
    println("$cups x $drink")

    val [_, second] = listOf("tea", "cake", "soup")
    println(second)

    for ([name, age] in mapOf("Ada" to 36, "Ben" to 41)) println("$name is $age")
}` }
      ],
      tip: 'In older code you will see round brackets for this: <code>val (drink, cups) = order</code>. That still works by position. Brackets of your choice, but read on for the danger in it.'
    },
    {
      heading: 'The trap in positions',
      html: `
        <p>Positions do not look at names. Swap two of them, or let someone insert a property into the class, and the values land in the wrong variables. If the types happen to match, nobody complains.</p>`,
      examples: [
        { warns: true, caption: 'It compiles, it runs, and it is wrong.', code: kt`
data class Person(val firstName: String, val lastName: String)

fun main() {
    val (lastName, firstName) = Person("Ada", "Lovelace")
    println("Dear $firstName $lastName")
}` }
      ]
    },
    {
      heading: 'By name',
      html: `
        <p>Kotlin 2.5 makes unpacking <b>by name</b> a stable part of the language. Write <code>val</code> in front of each name, inside the round brackets. The name must be a property of the object, the order does not matter, and you take only what you need. To use another name for it, write <code>val new = old</code>.</p>`,
      examples: [
        { code: kt`
data class Person(val firstName: String, val lastName: String, val city: String)

fun main() {
    val ada = Person("Ada", "Lovelace", "London")
    (val lastName, val firstName) = ada
    println("Dear $firstName $lastName")

    (val town = city) = ada
    println(town)
}` },
        { expectError: true, caption: 'A name that does not exist is a compile error, not a wrong value.', code: kt`
data class Person(val firstName: String, val lastName: String)

fun main() {
    (val surname) = Person("Ada", "Lovelace")
    println(surname)
}` }
      ]
    },
    {
      heading: 'In lambdas and loops',
      html: `
        <p>Both forms also work for the parameters of a lambda and in <code>for</code> loops. That is where you will use them most, above all with maps.</p>
        <p>Behind positions stand functions called <code>component1()</code>, <code>component2()</code> and so on. A data class has them, and you can add them to other classes with the word <code>operator</code>.</p>`,
      examples: [
        { code: kt`
data class Order(val drink: String, val cups: Int)

class Rgb(val hex: String) {
    operator fun component1() = hex.substring(0, 2)
    operator fun component2() = hex.substring(2, 4)
    operator fun component3() = hex.substring(4, 6)
}

fun main() {
    val orders = listOf(Order("tea", 1), Order("latte", 3))
    println(orders.map { (val cups, val drink) -> "$cups $drink" })
    println(mapOf("tea" to 2).map { [name, price] -> "$name costs $price" })

    val [red, green, blue] = Rgb("d9622b")
    println("$red $green $blue")
}` }
      ],
      tip: 'Rule of thumb: by position for pairs, map entries and lists, where the order is the meaning. By name for your own classes.'
    }
  ],
  exercises: [
    {
      id: 'ds-name',
      title: 'Fix it with names',
      instructions: '<p><code>label</code> unpacks by position and mixes up the values. Change it to unpack <b>by name</b>. Do not change the class or the text. The result should be <code>"Oslo, Norway: -3"</code>.</p>',
      starter: kt`
data class Weather(val city: String, val degrees: String, val country: String)

fun label(w: Weather): String {
    val (city, country, degrees) = w
    return "$city, $country: $degrees"
}

fun main() {
    println(label(Weather("Oslo", "-3", "Norway")))
}`,
      hint: '(val city, val country, val degrees) = w',
      solution: kt`
data class Weather(val city: String, val degrees: String, val country: String)

fun label(w: Weather): String {
    (val city, val country, val degrees) = w
    return "$city, $country: $degrees"
}

fun main() {
    println(label(Weather("Oslo", "-3", "Norway")))
}`,
      tests: kt`
test("Oslo") { assertEquals("Oslo, Norway: -3", label(Weather("Oslo", "-3", "Norway"))) }
test("unpacks by name") { assertTrue(Regex("\\(\\s*val\\s+").containsMatchIn(source.substringAfter("fun label")), "Write val in front of the names, inside the brackets.") }`
    },
    {
      id: 'ds-map',
      title: 'The most expensive',
      instructions: '<p>Complete <code>top</code>. It gets a map of prices and returns the name and price of the most expensive item as <code>"latte (4)"</code>. Unpack the entry. For an empty map return <code>"nothing"</code>.</p>',
      starter: kt`
fun top(prices: Map<String, Int>): String {
    return "nothing"
}

fun main() {
    println(top(mapOf("tea" to 2, "latte" to 4)))
}`,
      hint: 'val [name, price] = prices.maxByOrNull { it.value } ?: return "nothing"',
      solution: kt`
fun top(prices: Map<String, Int>): String {
    val [name, price] = prices.maxByOrNull { it.value } ?: return "nothing"
    return "$name ($price)"
}

fun main() {
    println(top(mapOf("tea" to 2, "latte" to 4)))
}`,
      tests: kt`
test("latte wins") { assertEquals("latte (4)", top(mapOf("tea" to 2, "latte" to 4))) }
test("an empty map") { assertEquals("nothing", top(emptyMap())) }`
    }
  ],
  quiz: [
    { q: 'What does <code>val [a, b] = listOf(1, 2, 3)</code> do?', options: ['An error, there are three values', 'a is 1, b is 2', 'a is 1, b is [2, 3]', 'a and b are lists'], answer: 1, explain: 'Extra values are ignored.' },
    { q: 'Someone inserts a new property at the front of a data class. Which unpacking still works?', options: ['By position', 'By name', 'Both', 'Neither'], answer: 1, explain: 'Names do not care about order.' },
    { q: 'What is <code>_</code> for when unpacking?', options: ['A default value', 'A value you do not need', 'null', 'The rest of the values'], answer: 1, explain: 'It keeps the position but creates no variable.' },
    { q: 'What makes unpacking by position possible for your own class?', options: ['The functions component1(), component2()...', 'toString()', 'A secondary constructor', 'An interface'], answer: 0, explain: 'A data class gets them automatically.' }
  ]
});
