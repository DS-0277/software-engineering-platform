window.LESSONS.push({
  id: 'nulls-outside',
  title: 'Nulls from Outside',
  summary: 'Java code, generic types and data from the network: the places where the compiler needs your help.',
  sections: [
    {
      heading: 'Java does not say',
      html: `
        <p>Kotlin's promise holds for Kotlin code. A Java method that returns <code>String</code> may return null, and nothing in its type says so. Kotlin shows such a type as <code>String!</code> in error messages: a <b>platform type</b>. You cannot write it yourself.</p>
        <p>With a platform type the compiler trusts you. You may treat it as <code>String</code> or as <code>String?</code>. If you choose <code>String</code> and are wrong, the program throws at that line.</p>`,
      examples: [
        { noRun: true, caption: 'On the JVM, with a Java class next to your code:', code: kt`
// Java:  public class Directory { public String phoneOf(String name) { ... return null; } }

val directory = Directory()

val a: String? = directory.phoneOf("Ada")   // careful: you decide it may be null
val b: String = directory.phoneOf("Ada")    // throws NullPointerException right here if it is null
val c = directory.phoneOf("Ada")            // String! : no checks, the crash may come much later` }
      ],
      tip: 'Write the type yourself whenever a value comes from Java. Then the decision is made at the border, and everything behind it is safe. Java code with <code>@Nullable</code> and <code>@NotNull</code> annotations tells Kotlin the truth.'
    },
    {
      heading: 'Generic types can be nullable too',
      html: `
        <p>A type parameter <code>T</code> stands for <b>any</b> type, and that includes nullable ones. So inside a generic function, a <code>T</code> may be null. If that makes no sense for your function, restrict it: <code>&lt;T : Any&gt;</code>.</p>`,
      examples: [
        { code: kt`
fun <T> describe(value: T): String = value?.toString() ?: "nothing"

fun <T : Any> firstOr(list: List<T?>, default: T): T {
    for (item in list) if (item != null) return item
    return default
}

fun main() {
    println(describe("tea"))
    println(describe<Int?>(null))
    println(firstOr(listOf(null, null, 7), 0))
}` },
        { expectError: true, caption: 'T : Any does not accept a nullable type.', code: kt`
fun <T : Any> pack(value: T) = "[$value]"

fun main() {
    val nothing: String? = null
    println(pack(nothing))
}` }
      ]
    },
    {
      heading: 'Data from the network',
      html: `
        <p>A web service or a file does not know your types. Fields are missing, empty or misspelled. The best habit is to have two shapes: one that admits everything may be missing, and one you are happy to work with. Convert from the first to the second <b>once</b>, at the border.</p>`,
      examples: [
        { code: kt`
class OrderInput(val drink: String?, val cups: String?)      // what arrives
class Order(val drink: String, val cups: Int)                // what we work with

fun parse(input: OrderInput): Order? {
    val drink = input.drink?.trim()?.ifEmpty { null } ?: return null
    val cups = input.cups?.toIntOrNull() ?: 1
    return Order(drink, cups)
}

fun main() {
    val arrived = listOf(OrderInput(" tea ", "2"), OrderInput(null, "1"), OrderInput("latte", "many"))
    val orders = arrived.mapNotNull { parse(it) }
    for (o in orders) println("\${o.cups} x \${o.drink}")
}` }
      ]
    },
    {
      heading: 'Lists without holes',
      html: `
        <p>Three functions keep nulls out of collections: <code>listOfNotNull(a, b)</code> skips nulls while building, <code>mapNotNull { }</code> while converting, and <code>filterNotNull()</code> afterwards. All three give a list whose element type has no question mark.</p>`,
      examples: [
        { code: kt`
fun main() {
    val middle: String? = null
    println(listOfNotNull("Ada", middle, "Lovelace").joinToString(" "))
    println(listOf("4", "x", "6").mapNotNull { it.toIntOrNull() }.sum())
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'no-name',
      title: 'Full name',
      instructions: '<p>Complete <code>fullName</code>. Any part may be null. Join the parts that exist with one space. If all are missing, return <code>"anonymous"</code>.</p>',
      starter: kt`
fun fullName(first: String?, middle: String?, last: String?): String {
    return "$first $middle $last"
}

fun main() {
    println(fullName("Ada", null, "Lovelace"))
}`,
      hint: 'listOfNotNull(...).joinToString(" ").ifEmpty { "anonymous" }',
      solution: kt`
fun fullName(first: String?, middle: String?, last: String?): String =
    listOfNotNull(first, middle, last).joinToString(" ").ifEmpty { "anonymous" }

fun main() {
    println(fullName("Ada", null, "Lovelace"))
}`,
      tests: kt`
test("no middle name") { assertEquals("Ada Lovelace", fullName("Ada", null, "Lovelace")) }
test("all three") { assertEquals("Ada King Lovelace", fullName("Ada", "King", "Lovelace")) }
test("nothing") { assertEquals("anonymous", fullName(null, null, null)) }`
    },
    {
      id: 'no-parse',
      title: 'Guard the border',
      instructions: '<p>Complete <code>parseUser</code>. The name must exist and not be blank, otherwise return null. The age is optional: a missing or broken age becomes null in the <code>User</code>. Trim the name.</p>',
      starter: kt`
data class User(val name: String, val age: Int?)

fun parseUser(data: Map<String, String?>): User? {
    return null
}

fun main() {
    println(parseUser(mapOf("name" to " Ada ", "age" to "36")))
}`,
      hint: 'val name = data["name"]?.trim()?.ifEmpty { null } ?: return null',
      solution: kt`
data class User(val name: String, val age: Int?)

fun parseUser(data: Map<String, String?>): User? {
    val name = data["name"]?.trim()?.ifEmpty { null } ?: return null
    return User(name, data["age"]?.toIntOrNull())
}

fun main() {
    println(parseUser(mapOf("name" to " Ada ", "age" to "36")))
}`,
      tests: kt`
test("complete") { assertEquals(User("Ada", 36), parseUser(mapOf("name" to " Ada ", "age" to "36"))) }
test("broken age") { assertEquals(User("Ben", null), parseUser(mapOf("name" to "Ben", "age" to "old"))) }
test("no name") { assertEquals(null, parseUser(mapOf("age" to "36"))) }
test("blank name") { assertEquals(null, parseUser(mapOf("name" to "  "))) }`
    }
  ],
  quiz: [
    { q: 'What is a platform type such as <code>String!</code>?', options: ['A type that is never null', 'A Java type whose nullability Kotlin does not know', 'A type only for Android', 'A deprecated type'], answer: 1, explain: 'The compiler leaves the decision, and the risk, to you.' },
    { q: 'What does <code>&lt;T : Any&gt;</code> say?', options: ['T can be anything, null included', 'T cannot be a nullable type', 'T must be a class you wrote', 'T is Any'], answer: 1, explain: 'Any is the top of all types that are not nullable.' },
    { q: 'What does <code>listOf("1", "x").mapNotNull { it.toIntOrNull() }</code> give?', options: ['[1, null]', '[1]', '[1, 0]', 'An exception'], answer: 1, explain: 'Results that are null are left out.' },
    { q: 'Where is the best place to handle missing fields of incoming data?', options: ['Wherever they are used', 'Once, where the data comes in', 'In the user interface', 'Nowhere'], answer: 1, explain: 'Behind that border the types are honest and the code stays short.' }
  ],
  project: {
    id: 'no-contacts',
    title: 'Project: Clean up a contact list',
    instructions: `<p>A contact list arrives as lines of text: <code>name;email;phone</code>. Parts may be empty or missing. Write these functions:</p>
      <ol>
        <li><code>parse(line: String): Contact?</code>: trims every part. An empty part becomes null. Without a name, or without both email and phone, return null.</li>
        <li><code>Contact.best(): String</code>: the email if there is one, otherwise the phone.</li>
        <li><code>report(lines: List&lt;String>): String</code>: one line per valid contact, such as <code>Ada: ada@example.com</code>, and at the end <code>skipped: 1</code> with the number of lines that were left out.</li>
      </ol>`,
    starter: kt`
data class Contact(val name: String, val email: String?, val phone: String?)

fun parse(line: String): Contact? {
    val parts = line.split(";")
    return null
}

fun Contact.best(): String = ""

fun report(lines: List<String>): String {
    return ""
}

fun main() {
    println(report(listOf("Ada; ada@example.com;", "Ben;;555-0101", ";x@example.com;", "Cleo")))
}`,
    hint: 'A local function helps: fun part(i: Int) = parts.getOrNull(i)?.trim()?.ifEmpty { null }. In best(), requireNotNull is fair, because parse never lets both be null: email ?: phone ?: "".',
    solution: kt`
data class Contact(val name: String, val email: String?, val phone: String?)

fun parse(line: String): Contact? {
    val parts = line.split(";")
    fun part(i: Int) = parts.getOrNull(i)?.trim()?.ifEmpty { null }
    val name = part(0) ?: return null
    val email = part(1)
    val phone = part(2)
    if (email == null && phone == null) return null
    return Contact(name, email, phone)
}

fun Contact.best(): String = email ?: phone ?: ""

fun report(lines: List<String>): String {
    val contacts = lines.mapNotNull { parse(it) }
    val rows = contacts.map { "\${it.name}: \${it.best()}" }
    return (rows + "skipped: \${lines.size - contacts.size}").joinToString("\n")
}

fun main() {
    println(report(listOf("Ada; ada@example.com;", "Ben;;555-0101", ";x@example.com;", "Cleo")))
}`,
    tests: kt`
test("a full line") { assertEquals(Contact("Ada", "a@example.com", "555"), parse(" Ada ; a@example.com ; 555 ")) }
test("missing parts are null") { assertEquals(Contact("Ben", null, "555"), parse("Ben;;555")) }
test("no name, or nothing to reach them") { assertEquals(listOf(null, null), listOf(parse(";a@example.com;"), parse("Cleo"))) }
test("best prefers the email") { assertEquals("e", Contact("A", "e", "p").best()); assertEquals("p", Contact("A", null, "p").best()) }
test("the report") { assertEquals("Ada: ada@example.com\nBen: 555-0101\nskipped: 2", report(listOf("Ada; ada@example.com;", "Ben;;555-0101", ";x@example.com;", "Cleo"))) }`
  }
});
