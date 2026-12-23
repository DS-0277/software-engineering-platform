window.LESSONS.push({
  id: 'extension-functions',
  title: 'Extension Functions',
  summary: 'Adding a function to a type you do not own, and what really happens behind it.',
  sections: [
    {
      heading: 'Teaching an old type a new trick',
      html: `
        <p>You cannot change the class <code>String</code>. But you can write a function that is called <b>as if</b> it were part of it. Put the type in front of the name. Inside, <code>this</code> is the value on the left of the dot, and usually you can leave it out.</p>`,
      examples: [
        { code: kt`
fun String.initials(): String = split(" ").joinToString("") { it.take(1).uppercase() }

fun Int.isEven() = this % 2 == 0

fun main() {
    println("ada king lovelace".initials())
    println(7.isEven())
    println(listOf(1, 2, 3, 4).filter { it.isEven() })
}` }
      ],
      tip: 'Most of the standard library is made of extensions: <code>map</code>, <code>filter</code>, <code>trim</code>, <code>first</code>. The class <code>List</code> itself is small.'
    },
    {
      heading: 'What it really is',
      html: `
        <p>An extension changes nothing in the class. The compiler turns <code>name.initials()</code> into a plain call, <code>initials(name)</code>. Two things follow:</p>
        <ul>
          <li>It can only use the <b>public</b> parts of the type. Private things stay private.</li>
          <li>It is chosen by the <b>declared type</b> of the variable, when the program is compiled. The object at run time plays no part.</li>
        </ul>`,
      examples: [
        { caption: 'Compare with override: there the object decides.', code: kt`
open class Drink
class Tea : Drink()

fun Drink.label() = "some drink"
fun Tea.label() = "tea"

fun main() {
    val tea = Tea()
    val drink: Drink = tea
    println(tea.label())
    println(drink.label())       // same object, other answer
}` }
      ]
    },
    {
      heading: 'Extensions on nullable types',
      html: `
        <p>The type in front may have a question mark. Then the function can be called on null, and it handles that itself. This is how <code>orEmpty()</code> and <code>isNullOrBlank()</code> work.</p>`,
      examples: [
        { code: kt`
fun String?.orGuest(): String = if (isNullOrBlank()) "Guest" else this

fun main() {
    val name: String? = null
    println(name.orGuest())        // no ?. needed
    println("Ada".orGuest())
}` }
      ]
    },
    {
      heading: 'Where to put them',
      html: `
        <p>At the top of a file, they are visible in the whole project and need an import from other packages. If a helper makes sense only in one file, make it <code>private</code>. You can also declare one inside a class. Then it is available only there, and can use both the class and the extended type.</p>`,
      examples: [
        { code: kt`
class Menu(val currency: String) {
    private fun Int.asPrice() = "$currency\${this / 100}.\${(this % 100).toString().padStart(2, '0')}"

    fun line(item: String, cents: Int) = "$item \${cents.asPrice()}"
}

fun main() {
    println(Menu("€").line("tea", 250))
}` }
      ],
      tip: 'An extension on a general type, such as <code>String.toOrder()</code>, shows up in everyone\'s suggestions for every string. Keep such ones private or close to where they are used.'
    }
  ],
  exercises: [
    {
      id: 'ext-vowels',
      title: 'Count the vowels',
      instructions: '<p>Write an extension function <code>String.vowels(): Int</code>. It counts a, e, i, o, u in lower and upper case.</p>',
      starter: kt`
// your extension here

fun main() {
}`,
      hint: 'count { it.lowercaseChar() in "aeiou" }',
      solution: kt`
fun String.vowels(): Int = count { it.lowercaseChar() in "aeiou" }

fun main() {
    println("Latte".vowels())
}`,
      tests: kt`
test("latte") { assertEquals(2, "Latte".vowels()) }
test("capitals") { assertEquals(3, "AEtO".vowels()) }
test("none") { assertEquals(0, "rhythm".vowels()) }`
    },
    {
      id: 'ext-second',
      title: 'The second element',
      instructions: '<p>Write a generic extension <code>&lt;T&gt; List&lt;T&gt;.secondOrNull(): T?</code>, in the style of <code>firstOrNull</code>.</p>',
      starter: kt`
// your extension here

fun main() {
}`,
      hint: 'fun <T> List<T>.secondOrNull(): T? = getOrNull(1)',
      solution: kt`
fun <T> List<T>.secondOrNull(): T? = getOrNull(1)

fun main() {
    println(listOf("tea", "cake").secondOrNull())
}`,
      tests: kt`
test("two elements") { assertEquals("cake", listOf("tea", "cake").secondOrNull()) }
test("one or none") { assertEquals(null, listOf(1).secondOrNull()); assertEquals(null, emptyList<Int>().secondOrNull()) }`
    },
    {
      id: 'ext-null',
      title: 'Friendly to null',
      instructions: '<p>Write <code>Int?.orDash(): String</code>, which gives the number as text, or <code>"-"</code> for null. Then use it in <code>row</code>, so that <code>row("tea", null)</code> is <code>"tea: -"</code>.</p>',
      starter: kt`
fun row(name: String, price: Int?): String {
    return "$name: $price"
}

fun main() {
    println(row("tea", null))
}`,
      hint: 'fun Int?.orDash() = this?.toString() ?: "-"',
      solution: kt`
fun Int?.orDash(): String = this?.toString() ?: "-"

fun row(name: String, price: Int?): String {
    return "$name: \${price.orDash()}"
}

fun main() {
    println(row("tea", null))
}`,
      tests: kt`
test("null") { assertEquals("-", null.orDash()); assertEquals("tea: -", row("tea", null)) }
test("a number") { assertEquals("tea: 3", row("tea", 3)) }`
    }
  ],
  quiz: [
    { q: 'What does an extension function change in the class?', options: ['It adds a method', 'Nothing', 'It makes it open', 'It adds a field'], answer: 1, explain: 'It is a plain function that is called with a dot.' },
    { q: 'Can an extension read private properties of the type?', options: ['Yes', 'No', 'Only in the same package', 'Only with this'], answer: 1, explain: 'It sees what everyone else sees.' },
    { q: 'Which extension runs for a <code>Tea</code> in a variable of type <code>Drink</code>?', options: ['The one for Tea', 'The one for Drink', 'Both', 'Neither'], answer: 1, explain: 'The declared type decides, at compile time.' },
    { q: 'How can <code>name.orEmpty()</code> work when name is null?', options: ['Magic of the compiler', 'It is an extension on String?', 'It throws and catches', 'orEmpty is a member'], answer: 1, explain: 'The nullable type in front allows null as this.' }
  ]
});
