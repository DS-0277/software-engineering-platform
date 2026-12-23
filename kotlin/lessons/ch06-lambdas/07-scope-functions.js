window.LESSONS.push({
  id: 'scope-functions',
  title: 'Scope Functions',
  summary: 'let, run, with, apply and also: two questions that tell them apart.',
  sections: [
    {
      heading: 'Two questions',
      html: `
        <p>Five small functions run a block on an object. They differ in only two things:</p>
        <ul>
          <li>What is the object called inside? <code>this</code> or <code>it</code>.</li>
          <li>What comes out? The <b>object itself</b>, or the <b>last line</b> of the block.</li>
        </ul>
        <table class="tbl">
          <tr><th></th><th>gives the last line</th><th>gives the object</th></tr>
          <tr><th>it</th><td><code>let</code></td><td><code>also</code></td></tr>
          <tr><th>this</th><td><code>run</code>, <code>with</code></td><td><code>apply</code></td></tr>
        </table>`,
      examples: [
        { code: kt`
class Cup { var drink = ""; var sugar = 0; override fun toString() = "$drink, sugar $sugar" }

fun main() {
    val cup = Cup().apply { drink = "tea"; sugar = 2 }     // the object
    val size = cup.run { drink.length + sugar }            // the last line
    val text = cup.let { "a cup of \${it.drink}" }          // the last line
    val same = cup.also { println("made: $it") }           // the object
    println("$size, $text, \${same === cup}")
}` }
      ]
    },
    {
      heading: 'apply and also: keep the object',
      html: `
        <p><code>apply</code> is for <b>setting up</b>: several assignments to the same object, without repeating its name. <code>also</code> is for <b>a side step</b>: log it, check it, add it somewhere, and carry on with the object.</p>`,
      examples: [
        { code: kt`
class Request {
    var url = ""
    var timeout = 10
    val headers = mutableMapOf<String, String>()
}

fun main() {
    val request = Request().apply {
        url = "https://example.com"
        timeout = 30
        headers["Accept"] = "text/plain"
    }
    println("\${request.url} \${request.timeout} \${request.headers}")

    val numbers = listOf(3, 1, 2)
        .also { println("before: $it") }
        .sorted()
        .also { println("after: $it") }
    println(numbers.first())
}` }
      ]
    },
    {
      heading: 'let, run and with: calculate something',
      html: `
        <p><code>let</code> you know from null safety: <code>?.let { }</code>. <code>with(x) { }</code> reads as "with this object, do the following" and suits several calls on one object. <code>run</code> is the same with a dot, so it goes well with <code>?.</code>. Without an object, <code>run { }</code> is just a block that gives a value.</p>`,
      examples: [
        { code: kt`
data class Order(val item: String, val cups: Int, val price: Int)

fun main() {
    val order = Order("latte", 3, 4)
    val receipt = with(order) {
        val total = cups * price
        "$cups x $item = $total"
    }
    println(receipt)

    val maybe: Order? = null
    println(maybe?.run { cups * price } ?: 0)

    val greeting = run {
        val hour = 9
        if (hour < 12) "Good morning" else "Hello"
    }
    println(greeting)
}` }
      ]
    },
    {
      heading: 'When it gets too much',
      html: `
        <p>Scope functions make code shorter, not always clearer. Two warnings:</p>
        <ul>
          <li><b>Do not nest them.</b> With two <code>it</code>s or two <code>this</code>es, nobody knows which is which. Give the parameter a name, or use an ordinary variable.</li>
          <li><b>Mind the result.</b> <code>apply</code> gives the object even if your last line looks like an answer.</li>
        </ul>`,
      examples: [
        { caption: 'The same thing twice. Which one would you like to find in a year?', code: kt`
data class User(val name: String, val city: String?)

fun a(user: User?) = user?.let { it.city?.let { it.uppercase().let { "from $it" } } } ?: "unknown"

fun b(user: User?): String {
    val city = user?.city ?: return "unknown"
    return "from \${city.uppercase()}"
}

fun main() {
    println(a(User("Ada", "London")) == b(User("Ada", "London")))
    println(a(null) == b(null))
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'sf-apply',
      title: 'Set it up',
      instructions: '<p>Rewrite <code>build</code> with <code>apply</code>, so that the name <code>lamp</code> is no longer needed. The function becomes a single expression.</p>',
      starter: kt`
class Lamp { var color = "white"; var watts = 0; var on = false }

fun build(): Lamp {
    val lamp = Lamp()
    lamp.color = "amber"
    lamp.watts = 7
    lamp.on = true
    return lamp
}

fun main() {
    println(build().color)
}`,
      hint: 'fun build() = Lamp().apply { color = "amber" ... }',
      solution: kt`
class Lamp { var color = "white"; var watts = 0; var on = false }

fun build(): Lamp = Lamp().apply {
    color = "amber"
    watts = 7
    on = true
}

fun main() {
    println(build().color)
}`,
      tests: kt`
test("the lamp is ready") { val l = build(); assertEquals("amber", l.color); assertEquals(7, l.watts); assertTrue(l.on) }
test("uses apply") { assertTrue(Regex("\\.apply\\s*\\{").containsMatchIn(source), "Use apply.") }
test("no name needed") { assertFalse("val lamp" in source, "The variable is no longer needed.") }`
    },
    {
      id: 'sf-choose',
      title: 'Choose the right one',
      instructions: `<p>Replace each <code>TODO()</code> with one scope function call:</p>
        <ol>
          <li><code>first</code>: add <code>name</code> to <code>log</code> and return <code>name</code> itself.</li>
          <li><code>second</code>: for a name that is not null return <code>"Hi NAME"</code>, otherwise <code>"Hi stranger"</code>.</li>
        </ol>`,
      starter: kt`
val log = mutableListOf<String>()

fun first(name: String): String = TODO()

fun second(name: String?): String = TODO()

fun main() {
    println(second("Ada"))
}`,
      hint: 'The first gives the object back after a side step: also. The second calculates something new: let.',
      solution: kt`
val log = mutableListOf<String>()

fun first(name: String): String = name.also { log.add(it) }

fun second(name: String?): String = name?.let { "Hi $it" } ?: "Hi stranger"

fun main() {
    println(second("Ada"))
}`,
      tests: kt`
test("first returns the name and logs it") { log.clear(); assertEquals("Ada", first("Ada")); assertEquals(listOf("Ada"), log.toList()) }
test("second") { assertEquals("Hi Ada", second("Ada")); assertEquals("Hi stranger", second(null)) }
test("scope functions") { assertTrue(Regex("\\.(also|apply)\\s*\\{").containsMatchIn(source) && Regex("\\.(let|run)\\s*\\{").containsMatchIn(source), "Use one that gives the object and one that gives the last line.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>apply</code> give back?', options: ['The last line', 'The object', 'Unit', 'A Boolean'], answer: 1, explain: 'That is why it is good for setting up new objects.' },
    { q: 'Which pair calls the object <code>it</code>?', options: ['apply and run', 'let and also', 'with and run', 'apply and also'], answer: 1, explain: 'The other three use this.' },
    { q: 'You want to log a value in the middle of a chain without changing it. Which one?', options: ['let', 'run', 'also', 'with'], answer: 2, explain: 'It hands the same object on.' },
    { q: 'What is the value of <code>"tea".let { it.length }</code>?', options: ['"tea"', '3', 'Unit', 'null'], answer: 1, explain: 'let gives the last line of the block.' }
  ],
  project: {
    id: 'sf-validator',
    title: 'Project: A small validator',
    instructions: `<p>Build a tool that checks values with rules, using what you learned in this chapter.</p>
      <ol>
        <li>A <code>typealias Rule&lt;T&gt; = (T) -> String?</code>. A rule returns null when the value is fine, or a message.</li>
        <li><code>rule(message, check)</code> builds a rule from a condition: <code>rule("too short") { it.length > 3 }</code>.</li>
        <li>An infix function <code>and</code> on <code>Rule&lt;T&gt;</code>: checks the first rule, and the second only if the first is fine.</li>
        <li>An extension <code>T.check(vararg rules: Rule&lt;T&gt;): List&lt;String&gt;</code> that gives all messages.</li>
        <li><code>passwordRules</code>: longer than 7 characters (<code>"too short"</code>), and only then a digit (<code>"needs a digit"</code>), joined with <code>and</code>.</li>
      </ol>`,
    starter: kt`
typealias Rule<T> = (T) -> String?

fun <T> rule(message: String, check: (T) -> Boolean): Rule<T> = { null }

// and, check and passwordRules here

fun main() {
}`,
    hint: 'infix fun <T> Rule<T>.and(other: Rule<T>): Rule<T> = { value -> this(value) ?: other(value) }. And check is rules.mapNotNull { it(this) }.',
    solution: kt`
typealias Rule<T> = (T) -> String?

fun <T> rule(message: String, check: (T) -> Boolean): Rule<T> = { value -> if (check(value)) null else message }

infix fun <T> Rule<T>.and(other: Rule<T>): Rule<T> = { value -> this(value) ?: other(value) }

fun <T> T.check(vararg rules: Rule<T>): List<String> = rules.mapNotNull { it(this) }

val passwordRules: Rule<String> =
    rule<String>("too short") { it.length > 7 } and rule("needs a digit") { text -> text.any { it.isDigit() } }

fun main() {
    println("tea".check(passwordRules))
    println("strongtea".check(passwordRules))
    println("strongtea7".check(passwordRules))
}`,
    tests: kt`
test("rule") { val r = rule<Int>("too big") { it < 10 }; assertEquals(null, r(3)); assertEquals("too big", r(12)) }
test("and stops at the first problem") { assertEquals(listOf("too short"), "tea".check(passwordRules)) }
test("the second rule") { assertEquals(listOf("needs a digit"), "strongtea".check(passwordRules)) }
test("all fine") { assertEquals(emptyList<String>(), "strongtea7".check(passwordRules)) }
test("check collects several rules") { assertEquals(listOf("a", "b"), 5.check(rule("a") { it > 9 }, rule("ok") { true }, rule("b") { it < 0 })) }`
  }
});
