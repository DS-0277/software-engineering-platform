window.LESSONS.push({
  id: 'equality',
  title: 'Equality: == and ===',
  summary: 'The difference between "looks the same" and "is the same object", and how a class decides.',
  sections: [
    {
      heading: 'Two questions, two operators',
      html: `
        <p><code>==</code> asks: do these have the <b>same content</b>? It calls the function <code>equals</code>, and it is safe with null.</p>
        <p><code>===</code> asks: are these the <b>same object</b> in memory? You need it rarely.</p>
        <p>If you come from Java, this is the other way around from what you are used to: Kotlin's <code>==</code> is Java's <code>equals</code>.</p>`,
      examples: [
        { code: kt`
fun main() {
    val a = listOf("tea", "cake")
    val b = listOf("tea", "cake")
    val c = a

    println(a == b)     // same content
    println(a === b)    // two different lists
    println(a === c)    // two names for one list

    val nothing: String? = null
    println(nothing == "tea")   // safe, simply false
}` }
      ]
    },
    {
      heading: 'Your own classes',
      html: `
        <p>A plain class does not know what "same content" means for it. Until you say so, two objects are equal only if they are the same object. A <b>data class</b> compares all the properties in its constructor for you.</p>`,
      examples: [
        { code: kt`
class Cup(val drink: String)
data class Order(val drink: String, val size: Int)

fun main() {
    println(Cup("tea") == Cup("tea"))
    println(Order("tea", 2) == Order("tea", 2))
    println(Order("tea", 2) == Order("tea", 3))
}` }
      ]
    },
    {
      heading: 'equals and hashCode belong together',
      html: `
        <p>To decide yourself, override <code>equals</code>. Then you must override <code>hashCode</code> as well. A hash code is a number that sets and maps use to find the right drawer quickly. The rule: <b>equal objects must have equal hash codes</b>. Break it, and a set cannot find what you put in.</p>`,
      examples: [
        { caption: 'A tag that ignores upper and lower case.', code: kt`
class Tag(val name: String) {
    override fun equals(other: Any?) = other is Tag && other.name.lowercase() == name.lowercase()
    override fun hashCode() = name.lowercase().hashCode()
}

fun main() {
    println(Tag("Kotlin") == Tag("kotlin"))
    val tags = setOf(Tag("Kotlin"), Tag("KOTLIN"), Tag("Java"))
    println(tags.size)
    println(Tag("java") in tags)
}` }
      ],
      tip: 'Do not build equality on properties that change. An object whose hash code changes while it sits in a set gets lost there.'
    },
    {
      heading: 'Arrays and decimals',
      html: `
        <p>Two cases surprise people:</p>
        <ul>
          <li><b>Arrays</b> compare as objects, not by content. Use <code>contentEquals</code>, or use lists.</li>
          <li><b>NaN</b>, the "not a number" value of a <code>Double</code>, is not equal to anything, not even itself. Check it with <code>isNaN()</code>.</li>
        </ul>`,
      examples: [
        { warns: true, caption: 'The compiler warns about line 4, because it is almost never what you mean.', code: kt`
fun main() {
    val x = arrayOf(1, 2)
    val y = arrayOf(1, 2)
    println(x == y)
    println(x.contentEquals(y))

    val broken = 0.0 / 0.0
    println(broken == broken)
    println(broken.isNaN())
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'eq-money',
      title: 'Equal amounts',
      instructions: '<p>Two <code>Money</code> objects should be equal when they are worth the same number of cents: <code>Money(1, 50)</code> equals <code>Money(0, 150)</code>. Override <code>equals</code> and <code>hashCode</code>.</p>',
      starter: kt`
class Money(val euros: Int, val cents: Int) {
    val total get() = euros * 100 + cents
}

fun main() {
    println(Money(1, 50) == Money(0, 150))
}`,
      hint: 'other is Money && other.total == total. The hash code can simply be total.',
      solution: kt`
class Money(val euros: Int, val cents: Int) {
    val total get() = euros * 100 + cents
    override fun equals(other: Any?) = other is Money && other.total == total
    override fun hashCode() = total
}

fun main() {
    println(Money(1, 50) == Money(0, 150))
}`,
      tests: kt`
test("worth the same") { assertTrue(Money(1, 50) == Money(0, 150)) }
test("worth something else") { assertFalse(Money(1, 50) == Money(1, 51)) }
test("not equal to text") { assertFalse(Money(1, 0).equals("1")) }
test("a set finds them") { assertEquals(1, setOf(Money(1, 50), Money(0, 150)).size) }`
    },
    {
      id: 'eq-same',
      title: 'Same content, same object, or different',
      instructions: '<p>Complete <code>compare</code>. Return <code>"same object"</code>, <code>"same content"</code> or <code>"different"</code>.</p>',
      starter: kt`
fun compare(a: List<Int>, b: List<Int>): String {
    return "different"
}

fun main() {
    val list = listOf(1, 2)
    println(compare(list, list))
}`,
      hint: 'Check === first, because the same object also has the same content.',
      solution: kt`
fun compare(a: List<Int>, b: List<Int>): String = when {
    a === b -> "same object"
    a == b -> "same content"
    else -> "different"
}

fun main() {
    val list = listOf(1, 2)
    println(compare(list, list))
}`,
      tests: kt`
val one = listOf(1, 2)
test("one list") { assertEquals("same object", compare(one, one)) }
test("two equal lists") { assertEquals("same content", compare(one, mutableListOf(1, 2))) }
test("different lists") { assertEquals("different", compare(one, listOf(2, 1))) }`
    }
  ],
  quiz: [
    { q: 'What does <code>a == b</code> call?', options: ['hashCode', 'equals', 'compareTo', 'toString'], answer: 1, explain: 'And it checks for null first, so it never crashes.' },
    { q: 'Two objects are equal. What must also be true?', options: ['They are the same object', 'Their hash codes are equal', 'They have different types', 'Nothing'], answer: 1, explain: 'Sets and maps depend on it.' },
    { q: '<code>class P(val n: Int)</code>. What is <code>P(1) == P(1)</code>?', options: ['true', 'false', 'A compile error', 'null'], answer: 1, explain: 'A plain class compares by identity until you override equals or make it a data class.' },
    { q: 'How do you compare the content of two arrays?', options: ['<code>a == b</code>', '<code>a === b</code>', '<code>a.contentEquals(b)</code>', '<code>a.equals(b)</code>'], answer: 2, explain: 'Arrays inherit the plain identity check.' }
  ]
});
