window.LESSONS.push({
  id: 'function-forms',
  title: 'Vararg, Local, Infix and tailrec',
  summary: 'Four forms of functions that make some code shorter, safer or clearer.',
  sections: [
    {
      heading: 'vararg: any number of arguments',
      html: `
        <p>A <code>vararg</code> parameter collects any number of values. Inside the function it is an array. <code>listOf</code> works this way.</p>
        <p>If you already have an array, spread it into the call with a star: <code>*array</code>. You can mix spread and single values.</p>`,
      examples: [
        { code: kt`
fun total(label: String, vararg amounts: Int): String {
    return "$label: \${amounts.sum()} from \${amounts.size}"
}

fun main() {
    println(total("tips", 3, 5, 2))
    println(total("nothing"))
    val monday = intArrayOf(4, 6)
    println(total("week", *monday, 10))
}` }
      ]
    },
    {
      heading: 'Local functions',
      html: `
        <p>A function can live inside another function. It can use everything around it, and nobody outside can call it. Good for a small step that repeats but only makes sense here.</p>`,
      examples: [
        { code: kt`
fun register(name: String, email: String): List<String> {
    val problems = mutableListOf<String>()

    fun check(ok: Boolean, message: String) {
        if (!ok) problems.add(message)
    }

    check(name.isNotBlank(), "name is empty")
    check("@" in email, "email has no @")
    check(email.length < 40, "email is too long")
    return problems
}

fun main() {
    println(register("", "ada.example.com"))
    println(register("Ada", "ada@example.com"))
}` }
      ]
    },
    {
      heading: 'infix: functions that read like words',
      html: `
        <p>A function marked <code>infix</code> can be called without dot and brackets: <code>a to b</code>. It has to be a member or an extension function (Chapter 6) with exactly one parameter. You have used several already: <code>to</code>, <code>until</code>, <code>downTo</code>, <code>step</code>.</p>`,
      examples: [
        { code: kt`
infix fun Int.percentOf(whole: Int): Double = this * whole / 100.0

infix fun String.times(count: Int): String = this.repeat(count)

fun main() {
    println(20 percentOf 350)
    println("ha" times 3)
    println("latte" to 4)
}` }
      ],
      tip: 'Use it rarely. It pays off when the call reads like a sentence and the order of the two sides is obvious.'
    },
    {
      heading: 'tailrec: recursion without the stack',
      html: `
        <p>A function that calls itself uses a bit of memory, called a stack frame, for every call. Too many calls and the program stops with a <code>StackOverflowError</code>.</p>
        <p>If the call to itself is the very <b>last</b> thing the function does, mark it <code>tailrec</code>. The compiler turns it into a loop. If it is not the last thing, you get a warning.</p>`,
      examples: [
        { expectError: true, caption: 'Deep recursion runs out of stack.', code: kt`
fun sumTo(n: Int): Long = if (n == 0) 0 else n + sumTo(n - 1)

fun main() {
    println(sumTo(100))
    println(sumTo(1_000_000))
}` },
        { caption: 'Pass the result along, and nothing is left to do after the call.', code: kt`
tailrec fun sumTo(n: Int, soFar: Long = 0): Long =
    if (n == 0) soFar else sumTo(n - 1, soFar + n)

fun main() {
    println(sumTo(1_000_000))
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ff-join',
      title: 'A sentence from parts',
      instructions: '<p>Write <code>sentence</code> with a <code>vararg</code> of words. It joins them with spaces, starts with a capital and ends with a period: <code>sentence("tea", "is", "ready")</code> gives <code>"Tea is ready."</code>. Without words it returns an empty string.</p>',
      starter: kt`
fun sentence(words: String): String {
    return words
}

fun main() {
    println(sentence("tea"))
}`,
      hint: 'vararg words: String. Then words.joinToString(" "), and replaceFirstChar { it.uppercase() }.',
      solution: kt`
fun sentence(vararg words: String): String {
    if (words.isEmpty()) return ""
    return words.joinToString(" ").replaceFirstChar { it.uppercase() } + "."
}

fun main() {
    println(sentence("tea", "is", "ready"))
}`,
      tests: kt`
test("three words") { assertEquals("Tea is ready.", sentence("tea", "is", "ready")) }
test("no words") { assertEquals("", sentence()) }
test("an array can be spread") { assertEquals("Open at nine.", sentence(*arrayOf("open", "at", "nine"))) }`
    },
    {
      id: 'ff-infix',
      title: 'Is it divisible?',
      instructions: '<p>Write an infix function on <code>Int</code> so that <code>12 divisibleBy 4</code> is <code>true</code>. Dividing by 0 should give <code>false</code> instead of stopping the program.</p>',
      starter: kt`
// write divisibleBy here

fun main() {
}`,
      hint: 'infix fun Int.divisibleBy(other: Int): Boolean = ... Inside, this is the number on the left.',
      solution: kt`
infix fun Int.divisibleBy(other: Int): Boolean = other != 0 && this % other == 0

fun main() {
    println(12 divisibleBy 4)
}`,
      tests: kt`
test("12 by 4") { assertTrue(12 divisibleBy 4) }
test("12 by 5") { assertFalse(12 divisibleBy 5) }
test("by zero") { assertFalse(12 divisibleBy 0) }`
    },
    {
      id: 'ff-tail',
      title: 'Make it a tail call',
      instructions: '<p><code>countDigits</code> works, but adds 1 <b>after</b> calling itself. Give it a second parameter with a default, mark it <code>tailrec</code>, and make the call to itself the last step.</p>',
      starter: kt`
fun countDigits(n: Long): Int =
    if (n < 10) 1 else 1 + countDigits(n / 10)

fun main() {
    println(countDigits(12345))
}`,
      hint: 'Carry the count along: tailrec fun countDigits(n: Long, count: Int = 1): Int',
      solution: kt`
tailrec fun countDigits(n: Long, count: Int = 1): Int =
    if (n < 10) count else countDigits(n / 10, count + 1)

fun main() {
    println(countDigits(12345))
}`,
      tests: kt`
test("one digit") { assertEquals(1, countDigits(7)) }
test("five digits") { assertEquals(5, countDigits(12345)) }
test("the largest Long") { assertEquals(19, countDigits(Long.MAX_VALUE)) }
test("is marked tailrec") { assertTrue("tailrec" in source, "Put tailrec in front of fun.") }
test("nothing is added after the call") { assertFalse(Regex("\\d\\s*\\+\\s*countDigits").containsMatchIn(source), "The call has to be the last step.") }`
    }
  ],
  quiz: [
    { q: 'You have <code>val a = arrayOf("x", "y")</code>. How do you pass its elements to a vararg?', options: ['<code>f(a)</code>', '<code>f(*a)</code>', '<code>f(...a)</code>', '<code>f(a[])</code>'], answer: 1, explain: 'The star spreads the array into separate arguments.' },
    { q: 'What can a local function do that a normal one cannot?', options: ['Run faster', 'Use the names of the function around it', 'Return several values', 'Be called from other files'], answer: 1, explain: 'It captures the surrounding variables, so you do not have to pass them.' },
    { q: 'When does <code>tailrec</code> work?', options: ['For every recursive function', 'When the call to itself is the last step', 'Only for functions that return Unit', 'Only for small numbers'], answer: 1, explain: 'If something is left to do after the call, its stack frame is still needed.' },
    { q: 'How many parameters does an infix function have?', options: ['None', 'Exactly one', 'Two or more', 'Any number'], answer: 1, explain: 'One value on the left, one on the right.' }
  ]
});
