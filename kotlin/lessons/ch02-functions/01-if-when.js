window.LESSONS.push({
  id: 'if-when',
  title: 'if and when as Expressions',
  summary: 'Choosing between values with if and when, and the forms when can take.',
  sections: [
    {
      heading: 'if gives you a value',
      html: `
        <p>In many languages <code>if</code> only decides what to do. In Kotlin it is an <b>expression</b>: it produces a value you can store, return or print. That is why Kotlin has no <code>a ? b : c</code>.</p>
        <p>When a branch has several lines, its <b>last line</b> is the value.</p>`,
      examples: [
        { code: kt`
fun main() {
    val temperature = 27
    val advice = if (temperature > 25) "iced tea" else "hot tea"
    println(advice)

    val size = if (temperature > 30) {
        println("It is really hot")
        "large"
    } else {
        "small"
    }
    println(size)
}` },
        { expectError: true, caption: 'As a value, an if needs an else. What would it be otherwise?', code: kt`
fun main() {
    val open = false
    val sign = if (open) "Come in"
    println(sign)
}` }
      ]
    },
    {
      heading: 'when with a subject',
      html: `
        <p><code>when</code> compares one value, the <b>subject</b>, with a list of cases from top to bottom. The first case that fits wins and the rest are skipped, so there is no <code>break</code> to forget.</p>
        <p>One case can hold several values with commas, a range with <code>in</code>, or a type with <code>is</code>.</p>`,
      examples: [
        { code: kt`
fun price(drink: String): Int = when (drink) {
    "tea", "water" -> 2
    "latte", "mocha" -> 4
    else -> 3
}

fun describe(value: Any): String = when (value) {
    0 -> "zero"
    in 1..9 -> "one digit"
    is Int -> "a larger number"
    is String -> "text with \${value.length} letters"
    else -> "something else"
}

fun main() {
    println(price("latte"))
    println(describe(7))
    println(describe(70))
    println(describe("seven"))
}` }
      ],
      tip: 'Order matters. Put the narrow cases first: if <code>is Int</code> came first, <code>in 1..9</code> would never be reached.'
    },
    {
      heading: 'when without a subject',
      html: `
        <p>Leave the subject out, and every case is a condition of its own. This replaces a long chain of <code>else if</code>.</p>`,
      examples: [
        { code: kt`
fun shipping(weight: Double, express: Boolean): String = when {
    weight <= 0 -> "nothing to send"
    express && weight < 2 -> "drone"
    weight < 20 -> "van"
    else -> "truck"
}

fun main() {
    println(shipping(1.2, express = true))
    println(shipping(1.2, express = false))
    println(shipping(250.0, express = true))
}` }
      ]
    },
    {
      heading: 'when must cover everything',
      html: `
        <p>Used as a value, a <code>when</code> has to have an answer for every possible input. The compiler checks that. Usually you need <code>else</code>, but not when the cases are complete: both Booleans, all values of an enum, or all types of a sealed family (Chapter 5).</p>
        <p>You can also name the subject right in the brackets: <code>when (val n = readln().length)</code>. The name exists only inside the <code>when</code>.</p>`,
      examples: [
        { expectError: true, caption: 'One case is missing. Read which one, then add it.', code: kt`
enum class Light { RED, AMBER, GREEN }

fun action(light: Light) = when (light) {
    Light.RED -> "stop"
    Light.GREEN -> "go"
}

fun main() {
    println(action(Light.RED))
}` }
      ],
      tip: 'Leave out <code>else</code> when you can. If someone adds a new colour later, the compiler points at every <code>when</code> that needs a new line.'
    }
  ],
  exercises: [
    {
      id: 'iw-larger',
      title: 'The larger of two',
      instructions: '<p>Complete <code>larger</code> with one <code>if</code> expression, without using <code>maxOf</code>.</p>',
      starter: kt`
fun larger(a: Int, b: Int): Int {
    return a
}

fun main() {
    println(larger(3, 8))
}`,
      hint: 'return if (...) a else b',
      solution: kt`
fun larger(a: Int, b: Int): Int {
    return if (a > b) a else b
}

fun main() {
    println(larger(3, 8))
}`,
      tests: kt`
test("3 and 8") { assertEquals(8, larger(3, 8)) }
test("8 and 3") { assertEquals(8, larger(8, 3)) }
test("equal numbers") { assertEquals(5, larger(5, 5)) }
test("uses if") { assertFalse("maxOf" in source, "Use an if expression here.") }`
    },
    {
      id: 'iw-ticket',
      title: 'Ticket prices',
      instructions: '<p>Complete <code>ticket</code> with a <code>when</code>: ages 0 to 5 are <code>"free"</code>, 6 to 17 <code>"child"</code>, 18 to 64 <code>"adult"</code>, 65 and up <code>"senior"</code>. A negative age gives <code>"invalid"</code>.</p>',
      starter: kt`
fun ticket(age: Int): String {
    return "adult"
}

fun main() {
    println(ticket(12))
}`,
      hint: 'when (age) { in 0..5 -> "free" ... }. Without a subject, age < 0 can come first.',
      solution: kt`
fun ticket(age: Int): String = when {
    age < 0 -> "invalid"
    age <= 5 -> "free"
    age <= 17 -> "child"
    age <= 64 -> "adult"
    else -> "senior"
}

fun main() {
    println(ticket(12))
}`,
      tests: kt`
test("the groups") { assertEquals(listOf("free", "child", "adult", "senior"), listOf(3, 12, 40, 80).map { ticket(it) }) }
test("the edges") { assertEquals(listOf("free", "child", "child", "adult", "adult", "senior"), listOf(5, 6, 17, 18, 64, 65).map { ticket(it) }) }
test("a negative age") { assertEquals("invalid", ticket(-1)) }`
    },
    {
      id: 'iw-any',
      title: 'Describe anything',
      instructions: '<p>Complete <code>kind</code>: an empty string gives <code>"nothing"</code>, any other string its length as text such as <code>"4 letters"</code>, <code>true</code> or <code>false</code> gives <code>"yes or no"</code>, everything else <code>"unknown"</code>.</p>',
      starter: kt`
fun kind(value: Any): String = when (value) {
    else -> "unknown"
}

fun main() {
    println(kind("cake"))
}`,
      hint: 'The case "" has to come before is String. After is String, value.length works.',
      solution: kt`
fun kind(value: Any): String = when (value) {
    "" -> "nothing"
    is String -> "\${value.length} letters"
    is Boolean -> "yes or no"
    else -> "unknown"
}

fun main() {
    println(kind("cake"))
}`,
      tests: kt`
test("empty text") { assertEquals("nothing", kind("")) }
test("text") { assertEquals("4 letters", kind("cake")) }
test("a Boolean") { assertEquals("yes or no", kind(false)) }
test("a number") { assertEquals("unknown", kind(3.5)) }`
    }
  ],
  quiz: [
    { q: 'What is the value of an <code>if</code> branch with several lines?', options: ['The first line', 'Its last line', 'Always Unit', 'Whatever return gives'], answer: 1, explain: 'The last expression in the block is its value.' },
    { q: 'In a <code>when</code>, two cases fit. What happens?', options: ['Both run', 'The last one runs', 'The first one runs', 'A compile error'], answer: 2, explain: 'Cases are tried from top to bottom, and the first match ends the search.' },
    { q: 'When may you leave out <code>else</code> in a <code>when</code> that gives a value?', options: ['Never', 'When the cases cover every possible value', 'When there are more than three cases', 'When the subject is an Int'], answer: 1, explain: 'With enums, Booleans and sealed types the compiler can see that nothing is missing.' },
    { q: 'What does <code>when</code> without a subject compare?', options: ['Nothing, each case is its own condition', 'The previous line', 'null', 'The first case with the others'], answer: 0, explain: 'It reads like if, else if, else if, else.' }
  ]
});
