window.LESSONS.push({
  id: 'extension-rules',
  title: 'Extension Properties and Conflicts',
  summary: 'Extensions as properties, who wins when names clash, and when an extension is good taste.',
  sections: [
    {
      heading: 'Extension properties',
      html: `
        <p>An extension can also look like a property. It cannot store anything, because the object has no room for it. So it always needs a getter.</p>`,
      examples: [
        { code: kt`
val String.lastWord: String get() = substringAfterLast(" ")
val <T> List<T>.middle: T get() = this[size / 2]

fun main() {
    println("a cup of tea".lastWord)
    println(listOf(3, 5, 9).middle)
}` },
        { expectError: true, caption: 'No place to store a value:', code: kt`
var String.color: String = "red"

fun main() {
    println("tea".color)
}` }
      ]
    },
    {
      heading: 'Members always win',
      html: `
        <p>If a class has a member with the same name and parameters, the <b>member</b> is called and your extension is ignored. The compiler gives a warning. This also means: if a library adds a member with the name of your extension one day, your program silently starts using theirs.</p>`,
      examples: [
        { warns: true, code: kt`
class Cup(val drink: String) {
    fun label() = "member: $drink"
}

fun Cup.label() = "extension: $drink"
fun Cup.label(size: Int) = "extension: $size ml $drink"

fun main() {
    val cup = Cup("tea")
    println(cup.label())
    println(cup.label(250))      // other parameters, so no clash
}` }
      ]
    },
    {
      heading: 'Same name from two places',
      html: `
        <p>Two packages may offer an extension with the same name. The one you import wins. If you need both, rename one with <code>import ... as</code>. An extension declared in the same file beats a star import, and an explicit import beats both.</p>`,
      examples: [
        { noRun: true, caption: 'Two libraries, both with String.clean():', code: kt`
import com.example.text.clean
import com.example.html.clean as cleanHtml

fun main() {
    println("  tea ".clean())
    println("<b>tea</b>".cleanHtml())
}` }
      ]
    },
    {
      heading: 'Good taste',
      html: `
        <table class="tbl">
          <tr><th>Write an extension when</th><th>Write something else when</th></tr>
          <tr><td>you do not own the type</td><td>you own it and it is core to the type: make it a member</td></tr>
          <tr><td>it is a convenience on top of public functions</td><td>it needs private data: member</td></tr>
          <tr><td>it converts between layers: <code>UserRow.toUser()</code></td><td>it needs a network or a database: a class with a clear name</td></tr>
          <tr><td>it should not burden the class itself</td><td>subclasses should change it: <code>open</code> member</td></tr>
        </table>`,
      tip: 'The most useful pattern in real projects: keep classes small with the essentials as members, and put conversions and formatting into extensions beside them.'
    }
  ],
  exercises: [
    {
      id: 'er-property',
      title: 'Prices with a name',
      instructions: '<p>Write an extension property <code>Int.euros: String</code> that treats the number as cents: <code>1250.euros</code> is <code>"12.50 €"</code> and <code>5.euros</code> is <code>"0.05 €"</code>.</p>',
      starter: kt`
// your extension property here

fun main() {
}`,
      hint: 'val Int.euros: String get() = ... with this / 100 and (this % 100).toString().padStart(2, \'0\')',
      solution: kt`
val Int.euros: String get() = "\${this / 100}.\${(this % 100).toString().padStart(2, '0')} €"

fun main() {
    println(1250.euros)
}`,
      tests: kt`
test("12.50") { assertEquals("12.50 €", 1250.euros) }
test("cents need two digits") { assertEquals("0.05 €", 5.euros) }
test("full euros") { assertEquals("3.00 €", 300.euros) }`
    },
    {
      id: 'er-convert',
      title: 'Between two layers',
      instructions: '<p>Write <code>UserRow.toUser(): User?</code> as an extension. The name is trimmed. If the id is not a number, the result is null. An empty <code>email</code> becomes null in the <code>User</code>.</p>',
      starter: kt`
class UserRow(val id: String, val name: String, val email: String)
data class User(val id: Int, val name: String, val email: String?)

// your extension here

fun main() {
}`,
      hint: 'fun UserRow.toUser(): User? { val number = id.toIntOrNull() ?: return null ... }',
      solution: kt`
class UserRow(val id: String, val name: String, val email: String)
data class User(val id: Int, val name: String, val email: String?)

fun UserRow.toUser(): User? {
    val number = id.toIntOrNull() ?: return null
    return User(number, name.trim(), email.ifEmpty { null })
}

fun main() {
    println(UserRow("7", " Ada ", "").toUser())
}`,
      tests: kt`
test("a good row") { assertEquals(User(7, "Ada", "a@b.org"), UserRow("7", " Ada ", "a@b.org").toUser()) }
test("no email") { assertEquals(null, UserRow("7", "Ada", "").toUser()?.email) }
test("a broken id") { assertEquals(null, UserRow("x", "Ada", "").toUser()) }`
    }
  ],
  quiz: [
    { q: 'Why can an extension property not have an initial value?', options: ['It would be too slow', 'There is nowhere to store it in the object', 'Properties must be private', 'It can'], answer: 1, explain: 'It is only a getter (and perhaps a setter) called with a dot.' },
    { q: 'A class has <code>fun a()</code>, and you add <code>fun ThatClass.a()</code>. Which one runs?', options: ['Yours', 'The member', 'Both', 'It does not compile'], answer: 1, explain: 'Members always win. You only get a warning.' },
    { q: 'You own the class, and the function needs a private property. What do you write?', options: ['An extension', 'A member', 'A typealias', 'A companion object'], answer: 1, explain: 'An extension cannot see private parts.' },
    { q: 'What is a typical good extension?', options: ['<code>String.saveToDatabase()</code>', '<code>UserRow.toUser()</code>', '<code>Any.log()</code>', '<code>Int.magic()</code>'], answer: 1, explain: 'It converts between two layers, uses only public parts, and burdens neither class.' }
  ]
});
