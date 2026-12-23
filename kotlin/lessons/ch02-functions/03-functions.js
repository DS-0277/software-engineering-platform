window.LESSONS.push({
  id: 'functions',
  title: 'Functions and Named Arguments',
  summary: 'Declaring functions, leaving arguments out, naming them, and what a function gives back when it gives nothing.',
  sections: [
    {
      heading: 'Declaring a function',
      html: `
        <p>A function has a name, <b>parameters</b> with their types, and a return type after a colon. Parameter types are always written. They are a promise to everyone who calls the function.</p>
        <p>When the body is a single expression, use <code>=</code> and drop the braces. The return type can then be inferred.</p>`,
      examples: [
        { code: kt`
fun area(width: Int, height: Int): Int {
    return width * height
}

fun perimeter(width: Int, height: Int) = 2 * (width + height)

fun main() {
    println(area(4, 3))
    println(perimeter(4, 3))
}` }
      ],
      tip: 'For functions other people use, write the return type even when it could be inferred. Then a change inside cannot quietly change the promise.'
    },
    {
      heading: 'Default values',
      html: `
        <p>A parameter can have a default. Callers may then leave it out. In Java this takes several versions of the same function, here it takes one. A default can even use the parameters before it.</p>`,
      examples: [
        { code: kt`
fun brew(drink: String, size: Int = 250, sugar: Int = 0, label: String = "$size ml $drink"): String {
    return "$label, sugar: $sugar"
}

fun main() {
    println(brew("tea"))
    println(brew("latte", 400))
    println(brew("mocha", 300, 2))
}` }
      ]
    },
    {
      heading: 'Named arguments',
      html: `
        <p>Write the parameter's name in the call, and the order no longer matters. You can also skip the ones in the middle. Name your arguments whenever a bare value would make the reader wonder, above all <code>true</code>, <code>false</code> and numbers.</p>`,
      examples: [
        { code: kt`
fun book(name: String, seats: Int = 2, window: Boolean = false, pets: Boolean = false) =
    "$name: $seats seats, window=$window, pets=$pets"

fun main() {
    println(book("Ada", 2, false, true))         // what does true mean here?
    println(book("Ada", pets = true))            // now it is clear
    println(book(window = true, name = "Ben"))
}` },
        { expectError: true, caption: 'A plain argument cannot follow one that was named out of order.', code: kt`
fun book(name: String, seats: Int = 2, window: Boolean = false) = "$name $seats $window"

fun main() {
    println(book(window = true, "Ben"))
}` }
      ]
    },
    {
      heading: 'Unit: when there is nothing to return',
      html: `
        <p>A function without a return type returns <code>Unit</code>, a real type with exactly one value. You rarely write it. It matters later, when functions are passed around as values: "takes text, returns nothing useful" is written <code>(String) -> Unit</code>.</p>
        <p>One trap: with <code>=</code> the function returns the value. With braces and no <code>return</code> it returns Unit. Mixing the two, <code>= { ... }</code>, gives you something else entirely: a function that returns a function.</p>`,
      examples: [
        { warns: true, code: kt`
fun greet(name: String) {
    println("Hi $name")
}

fun trap() = { println("never printed") }

fun main() {
    val result = greet("Lin")
    println(result)
    trap()            // creates a function and throws it away
    trap()()          // calls it
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'fn-tip',
      title: 'Bill with a tip',
      instructions: '<p>Write <code>bill</code> as a single-expression function. It takes <code>amount: Int</code>, <code>tipPercent: Int</code> with default 10, and <code>people: Int</code> with default 1. It returns the amount per person as a <code>Double</code>.</p><p><code>bill(100)</code> is <code>110.0</code>, and <code>bill(100, people = 2)</code> is <code>55.0</code>.</p>',
      starter: kt`
fun bill(amount: Int): Double = 0.0

fun main() {
    println(bill(100))
}`,
      hint: 'amount * (100 + tipPercent) / 100.0 / people',
      solution: kt`
fun bill(amount: Int, tipPercent: Int = 10, people: Int = 1): Double =
    amount * (100 + tipPercent) / 100.0 / people

fun main() {
    println(bill(100))
}`,
      tests: kt`
test("defaults") { assertClose(110.0, bill(100)) }
test("split") { assertClose(55.0, bill(100, people = 2)) }
test("another tip") { assertClose(30.0, bill(75, tipPercent = 20, people = 3)) }`
    },
    {
      id: 'fn-named',
      title: 'Make the call readable',
      instructions: '<p>The call in <code>main</code> passes four bare values. Rewrite it so that it books for <b>Omar</b>, with pets allowed and everything else left at its default. Name the argument that is not obvious. Do not change <code>book</code>.</p>',
      starter: kt`
fun book(name: String, seats: Int = 2, window: Boolean = false, pets: Boolean = false) =
    "$name: $seats seats, window=$window, pets=$pets"

fun main() {
    println(book("Omar", 2, false, false))
}`,
      hint: 'Two arguments are enough: the name, and pets = true.',
      solution: kt`
fun book(name: String, seats: Int = 2, window: Boolean = false, pets: Boolean = false) =
    "$name: $seats seats, window=$window, pets=$pets"

fun main() {
    println(book("Omar", pets = true))
}`,
      tests: kt`
test("prints the booking") { assertEquals("Omar: 2 seats, window=false, pets=true", output) }
test("pets is named") { assertTrue(Regex("pets\\s*=\\s*true").containsMatchIn(source), "Write pets = true in the call.") }
test("defaults are left out") { assertFalse(Regex("book\\(\"Omar\",\\s*(2|seats)").containsMatchIn(source), "Leave the seats at their default.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>fun f(x: Int) = x + 1</code> return?', options: ['Unit', 'Int', 'Any', 'It does not compile'], answer: 1, explain: 'The type is inferred from the expression.' },
    { q: 'Which call skips a parameter in the middle?', options: ['<code>f(1, , 3)</code>', '<code>f(1, c = 3)</code>', '<code>f(1, _, 3)</code>', '<code>f(1, null, 3)</code>'], answer: 1, explain: 'Name the one you want to set. The one in between uses its default.' },
    { q: 'What is wrong with <code>fun hi() = { println("hi") }</code>?', options: ['Nothing', 'Calling hi() prints nothing: it returns a function', 'It prints twice', 'It needs a return type'], answer: 1, explain: 'After =, braces are a lambda. Use either = or braces, not both.' },
    { q: 'What is <code>Unit</code>?', options: ['The same as null', 'A type with one value, returned when there is nothing useful to return', 'An error type', 'A number'], answer: 1, explain: 'It plays the part of void, but it is a real type, so functions fit together everywhere.' }
  ]
});
