window.LESSONS.push({
  id: 'nullable-types',
  title: 'Nullable Types',
  summary: 'Why a missing value has its own type in Kotlin, and what the compiler refuses because of it.',
  sections: [
    {
      heading: 'The value that is not there',
      html: `
        <p><code>null</code> means "no value": no middle name, no search result, nobody at table 4. In many languages any variable can be null without telling you, and using it crashes the program. That crash is so common that its inventor called it his billion-dollar mistake.</p>
        <p>Kotlin puts the possibility into the <b>type</b>. <code>String</code> always holds text. <code>String?</code>, with a question mark, holds text <b>or</b> null.</p>`,
      examples: [
        { code: kt`
fun main() {
    val name: String = "Ada"
    val nickname: String? = null
    println(name.length)
    println(nickname)
}` },
        { expectError: true, caption: 'A String can never be null. The compiler makes sure of it.', code: kt`
fun main() {
    val name: String = null
    println(name)
}` }
      ]
    },
    {
      heading: 'What the compiler refuses',
      html: `
        <p>With a <code>String?</code> you may not simply call <code>.length</code>, because there may be nothing to ask. You have to deal with the null first. The error tells you your options.</p>`,
      examples: [
        { expectError: true, code: kt`
fun main() {
    val nickname: String? = "Countess"
    println(nickname.length)
}` },
        { caption: 'After a check, the compiler knows better. Inside the if, nickname is a String.', code: kt`
fun shout(nickname: String?): String {
    if (nickname != null) {
        return nickname.uppercase()
    }
    return "(no nickname)"
}

fun main() {
    println(shout("Countess"))
    println(shout(null))
}` }
      ]
    },
    {
      heading: 'One direction only',
      html: `
        <p>A <code>String</code> fits wherever a <code>String?</code> is expected: something that is always there is fine where it may be missing. The other direction does not compile.</p>
        <p>The question mark works on every type, and its position matters:</p>
        <table class="tbl">
          <tr><th>Type</th><th>Meaning</th></tr>
          <tr><td><code>List&lt;String&gt;</code></td><td>a list, full of real text</td></tr>
          <tr><td><code>List&lt;String?&gt;</code></td><td>a list, and some entries may be null</td></tr>
          <tr><td><code>List&lt;String&gt;?</code></td><td>maybe no list at all</td></tr>
          <tr><td><code>List&lt;String?&gt;?</code></td><td>both. Try to avoid it.</td></tr>
        </table>`,
      examples: [
        { code: kt`
fun main() {
    val answers: List<String?> = listOf("yes", null, "no")
    println(answers.size)
    println(answers.filterNotNull())

    val sure: String = "tea"
    val maybe: String? = sure        // fine
    println(maybe)
}` }
      ]
    },
    {
      heading: 'Where nulls come from',
      html: `
        <p>You meet null at the edges of a program and wherever a search can fail:</p>
        <ul>
          <li><code>map["key"]</code>, when the key is not there</li>
          <li><code>list.find { ... }</code> and <code>firstOrNull()</code></li>
          <li><code>"x".toIntOrNull()</code> and <code>readlnOrNull()</code></li>
          <li>optional fields in forms, databases and web services</li>
        </ul>
        <p>In your own code, null is a good way to say "there is none". It is a bad way to say "something went wrong", because it does not say what.</p>`,
      examples: [
        { code: kt`
fun main() {
    val prices = mapOf("tea" to 2, "latte" to 4)
    val price = prices["juice"]
    println(price)
    println(listOf("tea", "latte").find { it.length > 10 })
    println("12a".toIntOrNull())
}` }
      ],
      tip: 'Before you write a question mark, ask: can this really be missing? Every nullable type makes all the code that uses it a little longer.'
    }
  ],
  exercises: [
    {
      id: 'nt-length',
      title: 'Length or zero',
      instructions: '<p>Complete <code>safeLength</code>. It returns the length of the text, or 0 when the text is null. Use an <code>if</code>.</p>',
      starter: kt`
fun safeLength(text: String?): Int {
    return 0
}

fun main() {
    println(safeLength("latte"))
}`,
      hint: 'if (text != null) return text.length',
      solution: kt`
fun safeLength(text: String?): Int {
    if (text != null) return text.length
    return 0
}

fun main() {
    println(safeLength("latte"))
}`,
      tests: kt`
test("with text") { assertEquals(5, safeLength("latte")) }
test("with null") { assertEquals(0, safeLength(null)) }`
    },
    {
      id: 'nt-type',
      title: 'Choose the honest type',
      instructions: '<p><code>findTable</code> returns 0 when a guest has no table, and 0 looks like a real number. Change the return type so that it returns <code>null</code> instead.</p>',
      starter: kt`
val tables = mapOf("Ada" to 4, "Ben" to 7)

fun findTable(guest: String): Int {
    if (guest in tables) return tables.getValue(guest)
    return 0
}

fun main() {
    println(findTable("Ada"))
    println(findTable("Cleo"))
}`,
      hint: 'The return type becomes Int?. Then tables[guest] already gives exactly what you need.',
      solution: kt`
val tables = mapOf("Ada" to 4, "Ben" to 7)

fun findTable(guest: String): Int? = tables[guest]

fun main() {
    println(findTable("Ada"))
    println(findTable("Cleo"))
}`,
      tests: kt`
test("a guest with a table") { assertEquals(4, findTable("Ada")) }
test("a guest without one") { val t: Int? = findTable("Cleo"); assertEquals(null, t) }`
    }
  ],
  quiz: [
    { q: 'What can a variable of type <code>String</code> hold?', options: ['Text or null', 'Only text', 'Anything', 'Text, null or a number'], answer: 1, explain: 'null needs the type String?.' },
    { q: 'What does <code>List&lt;String&gt;?</code> mean?', options: ['A list with some null entries', 'A list, or no list at all', 'An empty list', 'A list of any type'], answer: 1, explain: 'The question mark belongs to the whole list type.' },
    { q: 'You have a <code>String?</code> and call <code>.length</code>. What happens?', options: ['It returns 0 for null', 'It crashes for null', 'It does not compile', 'It returns null'], answer: 2, explain: 'The compiler wants you to say what should happen with null first.' },
    { q: 'What is <code>mapOf("a" to 1)["b"]</code>?', options: ['0', 'null', 'An exception', 'An empty string'], answer: 1, explain: 'Reading a missing key gives null, and the type Int? says so.' }
  ]
});
