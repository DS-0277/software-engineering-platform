window.LESSONS.push({
  id: 'strings',
  title: 'Strings and Templates',
  summary: 'Building text with templates, raw strings over several lines, single characters, and the functions you use most.',
  sections: [
    {
      heading: 'Templates put values into text',
      html: `
        <p>Inside double quotes, <code>$name</code> is replaced by the value of <code>name</code>. For anything more than a plain name, use braces: <code>\${...}</code>. Any expression fits between them, even a function call.</p>`,
      examples: [
        { code: kt`
fun main() {
    val item = "scone"
    val price = 3
    println("One $item costs $price")
    println("Four cost \${price * 4}")
    println("\${item.uppercase()} has \${item.length} letters")
    println("A real dollar sign: \$5")
}` }
      ],
      tip: 'Prefer templates to <code>+</code>. They are easier to read and you cannot forget a space as easily.'
    },
    {
      heading: 'Escapes and raw strings',
      html: `
        <p>A backslash starts a special character: <code>\\n</code> is a new line, <code>\\t</code> a tab, <code>\\"</code> a quote. When text has many lines, quotes or backslashes, use a <b>raw string</b> between triple quotes. Nothing is escaped there, and new lines are kept.</p>
        <p><code>trimIndent()</code> removes the spaces that are only there to line up your code.</p>`,
      examples: [
        { code: kt`
fun main() {
    println("Line one\nLine two")
    val card = """
        "Kaffee" means coffee.
          C:\menus\today.txt
    """.trimIndent()
    println(card)
}` }
      ]
    },
    {
      heading: 'Raw text with dollar signs',
      html: `
        <p>In a raw string you cannot write <code>\\$</code>. If the text itself is full of dollar signs, such as JSON schemas or price lists, put two dollar signs in front of the quotes. Then only <code>$$name</code> is a template and a single <code>$</code> is just a character.</p>`,
      examples: [
        { code: kt`
fun main() {
    val total = 12
    val text = $$"""
        { "$currency": "USD", "total": $$total }
    """.trimIndent()
    println(text)
}` }
      ]
    },
    {
      heading: 'Characters',
      html: `
        <p>A <code>Char</code> is one character in single quotes. You reach the characters of a string by position, and positions start at 0. A <code>String</code> cannot be changed: every function that seems to change it gives you a new one.</p>`,
      examples: [
        { code: kt`
fun main() {
    val word = "kotlin"
    println(word[0])
    println(word.last())
    println(word[0].uppercaseChar() + word.substring(1))
    println('7'.isDigit())
    println('7'.digitToInt() + 1)
    println(word)                 // still the same
}` }
      ]
    },
    {
      heading: 'The functions you will use most',
      html: `
        <table class="tbl">
          <tr><th>You want to</th><th>Use</th></tr>
          <tr><td>change case</td><td><code>uppercase()</code>, <code>lowercase()</code></td></tr>
          <tr><td>remove spaces at the ends</td><td><code>trim()</code></td></tr>
          <tr><td>look inside</td><td><code>contains</code>, <code>startsWith</code>, <code>endsWith</code>, <code>indexOf</code></td></tr>
          <tr><td>take parts</td><td><code>substringBefore</code>, <code>substringAfter</code>, <code>take</code>, <code>drop</code></td></tr>
          <tr><td>split and join</td><td><code>split</code>, <code>lines</code>, <code>joinToString</code></td></tr>
          <tr><td>fill up to a width</td><td><code>padStart</code>, <code>padEnd</code></td></tr>
          <tr><td>check for nothing</td><td><code>isEmpty()</code>, <code>isBlank()</code></td></tr>
        </table>`,
      examples: [
        { code: kt`
fun main() {
    val email = "  Maya@Example.com "
    val clean = email.trim().lowercase()
    println(clean.substringBefore("@"))
    println("example" in clean)
    println("tea,latte,mocha".split(",").joinToString(" | "))
    println("tea".padEnd(8, '.') + "2".padStart(3))
    println("   ".isBlank())
}` }
      ],
      tip: 'To build text in a loop, use <code>buildString { append(...) }</code>. Adding with <code>+=</code> makes a new string every time.'
    }
  ],
  exercises: [
    {
      id: 'st-label',
      title: 'A shelf label',
      instructions: '<p>Complete <code>label</code> so that <code>label("oat milk", 4)</code> gives <code>"OAT MILK x4 (8 letters)"</code>. The letter count includes the space.</p>',
      starter: kt`
fun label(name: String, count: Int): String {
    return name
}

fun main() {
    println(label("oat milk", 4))
}`,
      hint: 'Use one template with three parts: name.uppercase(), count and name.length.',
      solution: kt`
fun label(name: String, count: Int): String {
    return "\${name.uppercase()} x$count (\${name.length} letters)"
}

fun main() {
    println(label("oat milk", 4))
}`,
      tests: kt`
test("oat milk") { assertEquals("OAT MILK x4 (8 letters)", label("oat milk", 4)) }
test("tea") { assertEquals("TEA x1 (3 letters)", label("tea", 1)) }`
    },
    {
      id: 'st-initials',
      title: 'Initials',
      instructions: '<p>Complete <code>initials</code>. It gets a first and a last name, perhaps with spaces around them and in any case, and returns the initials: <code>initials(" ada ", "lovelace")</code> gives <code>"A.L."</code>.</p>',
      starter: kt`
fun initials(first: String, last: String): String {
    return ""
}

fun main() {
    println(initials(" ada ", "lovelace"))
}`,
      hint: 'Trim first, then take the first character with first() and make it a capital with uppercaseChar().',
      solution: kt`
fun initials(first: String, last: String): String {
    val a = first.trim().first().uppercaseChar()
    val b = last.trim().first().uppercaseChar()
    return "$a.$b."
}

fun main() {
    println(initials(" ada ", "lovelace"))
}`,
      tests: kt`
test("lower case and spaces") { assertEquals("A.L.", initials(" ada ", "lovelace")) }
test("already capitals") { assertEquals("G.H.", initials("Grace", "Hopper")) }`
    },
    {
      id: 'st-user',
      title: 'Split an email address',
      instructions: '<p>Complete <code>describe</code>. For <code>"Lin@Post.org"</code> it returns <code>"lin at post.org"</code>. If the text has no <code>@</code>, it returns <code>"not an email"</code>.</p>',
      starter: kt`
fun describe(email: String): String {
    return email
}

fun main() {
    println(describe("Lin@Post.org"))
}`,
      hint: 'Check with if ("@" !in email) return ... first. Then substringBefore("@") and substringAfter("@").',
      solution: kt`
fun describe(email: String): String {
    if ("@" !in email) return "not an email"
    val clean = email.lowercase()
    return "\${clean.substringBefore("@")} at \${clean.substringAfter("@")}"
}

fun main() {
    println(describe("Lin@Post.org"))
}`,
      tests: kt`
test("a normal address") { assertEquals("lin at post.org", describe("Lin@Post.org")) }
test("no @") { assertEquals("not an email", describe("hello")) }`
    }
  ],
  quiz: [
    { q: 'What does <code>"Total: ${2 + 3}"</code> give?', options: ['Total: 2 + 3', 'Total: 5', 'Total: ${2 + 3}', 'An error'], answer: 1, explain: 'Anything between the braces is calculated first.' },
    { q: 'What is the difference between <code>\'a\'</code> and <code>"a"</code>?', options: ['None', 'A Char and a String', 'A String and a Char', 'The first is an error'], answer: 1, explain: 'Single quotes hold exactly one character.' },
    { q: 'After <code>val s = "tea"; s.uppercase()</code>, what is <code>s</code>?', options: ['"TEA"', '"tea"', 'An empty string', 'null'], answer: 1, explain: 'Strings never change. uppercase() returned a new string that nobody kept.' },
    { q: 'What do two dollar signs in front of a raw string do?', options: ['Print the text twice', 'Make single dollar signs ordinary characters', 'Turn templates off completely', 'Format money'], answer: 1, explain: 'Only $$name is a template then, so a single $ needs no trick.' }
  ],
  project: {
    id: 'st-ticket',
    title: 'Project: Print a ticket',
    instructions: `<p>Write <code>ticket(name: String, film: String, seat: Int): String</code>. It returns three lines of exactly 20 characters:</p>
      <pre>+------------------+
|LIN        SEAT 07|
|Night Train.......|</pre>
      <ol><li>The first line is a plus, 18 dashes, a plus.</li><li>The second has the name in capitals on the left and the seat on the right, with the seat padded to two digits. Between the bars there are 18 characters.</li><li>The third has the film, filled with dots up to 18 characters.</li></ol>`,
    starter: kt`
fun ticket(name: String, film: String, seat: Int): String {
    val line = "+" + "-".repeat(18) + "+"
    return line
}

fun main() {
    println(ticket("Lin", "Night Train", 7))
}`,
    hint: 'The seat text is "SEAT " plus seat.toString().padStart(2, \'0\'), always 7 characters. So the name gets padEnd(11).',
    solution: kt`
fun ticket(name: String, film: String, seat: Int): String {
    val line = "+" + "-".repeat(18) + "+"
    val seatText = "SEAT " + seat.toString().padStart(2, '0')
    val second = "|" + name.uppercase().padEnd(11) + seatText + "|"
    val third = "|" + film.padEnd(18, '.') + "|"
    return "$line\n$second\n$third"
}

fun main() {
    println(ticket("Lin", "Night Train", 7))
}`,
    tests: kt`
test("Lin's ticket") { assertEquals("+------------------+\n|LIN        SEAT 07|\n|Night Train.......|", ticket("Lin", "Night Train", 7)) }
test("a two-digit seat") { assertEquals("|OMAR       SEAT 23|", ticket("Omar", "Up", 23).lines()[1]) }
test("every line has 20 characters") { assertTrue(ticket("Ada", "Up", 3).lines().all { it.length == 20 }) }`
  }
});
