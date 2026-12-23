window.LESSONS.push({
  id: 'style',
  title: 'Style and Static Analysis',
  summary: 'What "idiomatic" means, and the tools that check it while you type.',
  sections: [
    {
      heading: 'The official conventions',
      html: `
        <p>Kotlin has one official style guide, and almost all projects follow it. IntelliJ IDEA formats accordingly. The most important points:</p>
        <table class="tbl">
          <tr><td>Classes, objects</td><td><code>ShoppingCart</code></td></tr>
          <tr><td>Functions, properties, local names</td><td><code>addItem</code>, <code>itemCount</code></td></tr>
          <tr><td>Constants (<code>const</code>, or deeply immutable top-level values)</td><td><code>MAX_ITEMS</code></td></tr>
          <tr><td>Packages</td><td>all small letters: <code>com.example.shop</code></td></tr>
          <tr><td>Tests</td><td>sentences in backticks are fine</td></tr>
          <tr><td>Indent</td><td>4 spaces, no tabs, no semicolons</td></tr>
          <tr><td>Long parameter lists</td><td>one per line, with a comma after the last</td></tr>
        </table>`
    },
    {
      heading: 'From correct to idiomatic',
      html: `
        <p>Code can be right and still look like translated Java. Idiomatic Kotlin says <b>what</b> is wanted, not how to loop for it. Both functions do the same:</p>`,
      examples: [
        { code: kt`
data class User(val name: String?, val age: Int)

fun namesBefore(users: List<User>): List<String> {
    val result = ArrayList<String>()
    for (i in 0..users.size - 1) {
        val user = users.get(i)
        if (user.age >= 18) {
            if (user.name != null) {
                result.add(user.name.uppercase())
            }
        }
    }
    return result
}

fun namesAfter(users: List<User>) = users
    .filter { it.age >= 18 }
    .mapNotNull { it.name?.uppercase() }

fun main() {
    val users = listOf(User("Ada", 36), User(null, 50), User("Tim", 9))
    println(namesBefore(users))
    println(namesAfter(users))
}` }
      ]
    },
    {
      heading: 'Do not overdo it',
      html: `
        <p>Short is not the same as clear. A chain of <code>?.let</code>, <code>?.also</code> and <code>?: run</code> may fit in one line and still take a minute to read. If you have to explain the line, write a plain <code>if</code>.</p>`,
      examples: [
        { code: kt`
fun greetClever(name: String?) = name?.takeIf { it.isNotBlank() }?.let { "Hello, $it" } ?: run { "Hello, stranger" }

fun greetClear(name: String?): String {
    if (name.isNullOrBlank()) return "Hello, stranger"
    return "Hello, $name"
}

fun main() {
    println(greetClever(" "))
    println(greetClear("Ada"))
}` }
      ]
    },
    {
      heading: 'Let machines argue about spaces',
      html: `
        <table class="tbl">
          <tr><th>Tool</th><th>What it does</th></tr>
          <tr><td>The compiler</td><td>Its warnings are the best place to start. With <code>allWarningsAsErrors = true</code> none is ignored.</td></tr>
          <tr><td><b>ktlint</b></td><td>checks the format and repairs it: <code>ktlint --format</code></td></tr>
          <tr><td><b>ktfmt</b></td><td>formats every file in the same way, with almost no settings</td></tr>
          <tr><td><b>detekt</b></td><td>looks for smells: functions that are too long, empty <code>catch</code> blocks, too much nesting</td></tr>
          <tr><td>IntelliJ inspections</td><td>suggest the idiomatic form while you type, and change it with one key</td></tr>
        </table>
        <p>Run them in the build. Then a review can talk about what the code does.</p>`,
      examples: [
        { noRun: true, caption: 'build.gradle.kts', code: kt`
plugins {
    id("org.jlleitschuh.gradle.ktlint") version "..."
    id("dev.detekt") version "..."
}

kotlin {
    compilerOptions { allWarningsAsErrors = true }
}` }
      ]
    },
    {
      heading: 'The forgotten result',
      html: `
        <p>A classic mistake: <code>sorted()</code> gives a new list, but nobody uses it. For a long time the compiler said nothing. Now it checks functions whose result matters, such as most of the standard library, and warns if you drop it.</p>
        <ul>
          <li>You really do not need the result: <code>val _ = queue.removeFirst()</code>.</li>
          <li>Your own functions should be checked as well: mark a class or file with <code>@MustUseReturnValues</code>, or set the checker to <code>full</code> in the build file.</li>
          <li>One of them is fine to ignore: <code>@IgnorableReturnValue</code>, as on <code>add</code>, which returns a Boolean that hardly anyone wants.</li>
        </ul>`,
      examples: [
        { warns: true, caption: 'Read the warning, then repair the program:', code: kt`
fun main() {
    val prices = mutableListOf(9, 3, 5)
    prices.sorted()
    println(prices)
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'sy-makeover',
      title: 'The makeover',
      instructions: `<p>This function works, but it is translated Java. Rewrite it idiomatically. Its behaviour must stay the same. The checks do not want to see <code>!!</code>, <code>ArrayList</code>, <code>.get(</code> or a <code>for</code> loop.</p>`,
      starter: kt`
data class Order(val customer: String?, val cents: Int, val paid: Boolean)

fun summary(orders: List<Order>): String {
    val names = ArrayList<String>()
    var total = 0
    for (i in 0..orders.size - 1) {
        val order = orders.get(i)
        if (order.paid == true) {
            total = total + order.cents
            if (order.customer != null) {
                if (!names.contains(order.customer!!)) {
                    names.add(order.customer!!)
                }
            }
        }
    }
    names.sort()
    var text = ""
    for (name in names) {
        if (text != "") {
            text = text + ", "
        }
        text = text + name
    }
    return text + ": " + total
}

fun main() {
    println(summary(listOf(Order("Ben", 300, true), Order("Ada", 200, true), Order("Tim", 900, false))))
}`,
      hint: 'val paid = orders.filter { it.paid }. Names: paid.mapNotNull { it.customer }.distinct().sorted().joinToString(). Total: paid.sumOf { it.cents }.',
      solution: kt`
data class Order(val customer: String?, val cents: Int, val paid: Boolean)

fun summary(orders: List<Order>): String {
    val paid = orders.filter { it.paid }
    val names = paid.mapNotNull { it.customer }.distinct().sorted().joinToString()
    return "$names: \${paid.sumOf { it.cents }}"
}

fun main() {
    println(summary(listOf(Order("Ben", 300, true), Order("Ada", 200, true), Order("Tim", 900, false))))
}`,
      tests: kt`
test("same result") { assertEquals("Ada, Ben: 500", summary(listOf(Order("Ben", 300, true), Order("Ada", 200, true), Order("Tim", 900, false)))) }
test("duplicates and null") { assertEquals("Ada: 60", summary(listOf(Order("Ada", 10, true), Order(null, 20, true), Order("Ada", 30, true)))) }
test("nothing") { assertEquals(": 0", summary(emptyList())) }
test("no Java left") { listOf("!!", "ArrayList", ".get(", "for (").forEach { assertFalse(it in source, "There is still a '" + it + "' in the code.") } }`
    },
    {
      id: 'sy-lint',
      title: 'A tiny linter',
      instructions: `<p>Write <code>lint(code)</code>, which returns messages such as <code>3: tab</code> with the number of the line (from 1). Per line, report in this order:</p>
        <ul>
          <li><code>tab</code>: the line contains a tab (<code>\\t</code>)</li>
          <li><code>semicolon</code>: the line, without spaces at its end, ends with <code>;</code></li>
          <li><code>too long</code>: more than 100 characters</li>
          <li><code>!!</code>: the line contains <code>!!</code>, but not if it is a comment line that starts with <code>//</code></li>
        </ul>`,
      starter: kt`
fun lint(code: String): List<String> = emptyList()

fun main() {
    lint("val a = 1;\n\tval b = a!!").forEach { println(it) }
}`,
      hint: 'A list of rules: listOf<Pair<String, (String) -> Boolean>>("tab" to { "\t" in it }, ...). Then lineSequence().withIndex() and flatMap.',
      solution: kt`
private val rules: List<Pair<String, (String) -> Boolean>> = listOf(
    "tab" to { "\t" in it },
    "semicolon" to { it.trimEnd().endsWith(";") },
    "too long" to { it.length > 100 },
    "!!" to { "!!" in it && !it.trim().startsWith("//") }
)

fun lint(code: String): List<String> =
    code.lines().flatMapIndexed { i, line ->
        rules.filter { (_, broken) -> broken(line) }.map { (name, _) -> "\${i + 1}: $name" }
    }

fun main() {
    lint("val a = 1;\n\tval b = a!!").forEach { println(it) }
}`,
      tests: kt`
test("finds them in order") { assertEquals(listOf("1: semicolon", "2: tab", "2: !!"), lint("val a = 1;  \n\tval b = a!!")) }
test("length") { assertEquals(listOf("1: too long"), lint("x".repeat(101))); assertEquals(emptyList<String>(), lint("x".repeat(100))) }
test("comments may shout") { assertEquals(emptyList<String>(), lint("    // wow!!")) }
test("clean code") { assertEquals(emptyList<String>(), lint("fun main() {\n    println(1)\n}")) }`
    }
  ],
  quiz: [
    { q: 'How do you name a constant <code>const val</code>?', options: ['<code>maxItems</code>', '<code>MAX_ITEMS</code>', '<code>MaxItems</code>', '<code>kMaxItems</code>'], answer: 1, explain: 'Capital letters with underscores.' },
    { q: 'The line <code>names.sorted()</code> stands alone. What does the compiler say?', options: ['Nothing', 'It warns: the result is not used', 'It is an error', 'It sorts names'], answer: 1, explain: 'sorted() gives a new list. sort() changes a mutable one.' },
    { q: 'What is the difference between ktlint and detekt?', options: ['None', 'ktlint cares about the format, detekt about suspicious code', 'detekt is for Java', 'ktlint runs the tests'], answer: 1, explain: 'Many projects use both.' },
    { q: 'When is a chain of scope functions a bad idea?', options: ['Never', 'When a plain if is easier to read', 'When it is shorter', 'In tests'], answer: 1, explain: 'Clear beats clever.' }
  ]
});
