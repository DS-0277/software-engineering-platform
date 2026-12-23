window.LESSONS.push({
  id: 'kotlin-test',
  title: 'Tests with kotlin.test',
  summary: 'Small programs that check your program: write one, read a failure, and find the cases worth testing.',
  sections: [
    {
      heading: 'A test is a function with @Test',
      html: `
        <p>In every exercise of this course, checks have looked at your code. Now you write them yourself. A test calls your function and compares the result with what you expect. The library <code>kotlin.test</code> belongs to Kotlin and works on all platforms.</p>
        <p>Tests live in <code>src/test/kotlin</code>, in a class that is usually named after the thing it tests. Names in backticks may contain spaces, so the name can say what the test is about.</p>`,
      examples: [
        { caption: 'Without main: the Run button behaves like a test runner here.', code: kt`
import kotlin.test.Test
import kotlin.test.assertEquals

fun price(age: Int): Int = when {
    age < 6 -> 0
    age < 18 -> 5
    else -> 10
}

class PriceTest {
    @Test fun \`children under six go free\`() {
        assertEquals(0, price(5))
    }

    @Test fun \`adults pay the full price\`() {
        assertEquals(10, price(30))
    }
}` }
      ]
    },
    {
      heading: 'Read a failure',
      html: `
        <p><code>assertEquals(expected, actual)</code>: first what you <b>want</b>, then what you <b>get</b>. If you mix them up, the message lies to you. Below, one test fails. Is the mistake in the function or in the test?</p>`,
      examples: [
        { code: kt`
import kotlin.test.Test
import kotlin.test.assertEquals

fun price(age: Int): Int = when {
    age <= 6 -> 0
    age < 18 -> 5
    else -> 10
}

class PriceTest {
    @Test fun \`five is free\`() = assertEquals(0, price(5))
    @Test fun \`six pays half\`() = assertEquals(5, price(6))
}` }
      ]
    },
    {
      heading: 'The assertions you need',
      html: `
        <table class="tbl">
          <tr><td><code>assertEquals(a, b)</code></td><td>equal, as with <code>==</code></td></tr>
          <tr><td><code>assertTrue(x)</code>, <code>assertFalse(x)</code></td><td>a condition</td></tr>
          <tr><td><code>assertNull(x)</code>, <code>assertNotNull(x)</code></td><td>afterwards, <code>x</code> is smart cast</td></tr>
          <tr><td><code>assertIs&lt;T&gt;(x)</code></td><td>the type, with a smart cast as well</td></tr>
          <tr><td><code>assertContains(list, x)</code></td><td>better message than <code>assertTrue(x in list)</code></td></tr>
          <tr><td><code>assertContentEquals(a, b)</code></td><td>for arrays, where <code>==</code> compares only identity</td></tr>
          <tr><td><code>assertFailsWith&lt;E&gt; { }</code></td><td>the block must throw, and you get the exception</td></tr>
        </table>
        <p>Each takes a message as its last parameter, for the case that the values alone say too little.</p>`,
      examples: [
        { code: kt`
import kotlin.test.*

fun parseAge(text: String): Int {
    val age = requireNotNull(text.toIntOrNull()) { "not a number: $text" }
    require(age in 0..150) { "impossible age: $age" }
    return age
}

class ParseAgeTest {
    @Test fun works() = assertEquals(42, parseAge("42"))

    @Test fun \`says what is wrong\`() {
        val e = assertFailsWith<IllegalArgumentException> { parseAge("old") }
        assertEquals("not a number: old", e.message)
    }
}` }
      ]
    },
    {
      heading: 'Before each test',
      html: `
        <p>Each test gets a <b>new</b> object of the test class, so properties start fresh. For more preparation there are <code>@BeforeTest</code> and <code>@AfterTest</code>. Tests must not depend on each other, and their order is not fixed.</p>
        <p>Often a small helper function with default values is better than <code>@BeforeTest</code>: every test then shows what matters to it.</p>`,
      examples: [
        { code: kt`
import kotlin.test.*

data class Guest(val name: String, val age: Int, val vip: Boolean)
fun canEnter(g: Guest) = g.vip || g.age >= 18

class EntryTest {
    // only what matters appears in the test
    private fun guest(age: Int = 30, vip: Boolean = false) = Guest("Ada", age, vip)

    @Test fun adults() = assertTrue(canEnter(guest(age = 18)))
    @Test fun children() = assertFalse(canEnter(guest(age = 17)))
    @Test fun \`young stars\`() = assertTrue(canEnter(guest(age = 17, vip = true)))
}` }
      ]
    },
    {
      heading: 'What should I test?',
      html: `
        <ul>
          <li><b>The borders</b>: if something changes at 6, test 5 and 6. Most mistakes sit there.</li>
          <li><b>The empty and the strange</b>: an empty list, a blank text, 0, a negative number.</li>
          <li><b>What went wrong once</b>: write a test that shows the mistake, then repair it. It will never come back unnoticed.</li>
          <li><b>Behaviour, not construction</b>: test what comes out, not how it is done inside. Then you can rebuild the inside, and the tests stay.</li>
        </ul>`,
      tip: 'See every new test fail once before you believe it: break the function for a moment. A test that is always green checks nothing.'
    }
  ],
  exercises: [
    {
      id: 'kq-catch',
      title: 'Catch the broken ones',
      instructions: `<p>Now you write the test. <code>checkShipping</code> gets some implementation of this rule:</p>
        <p><i>Up to 2 kg cost 4, above that up to 10 kg cost 9, and above 10 kg an <code>IllegalArgumentException</code> is thrown, as it is for 0 and negative weights.</i></p>
        <p>Your assertions must accept a correct implementation and fail for each of the broken ones that the checks hand in.</p>`,
      starter: kt`
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

fun shipping(kg: Double): Int {
    require(kg > 0 && kg <= 10) { "weight must be above 0 and at most 10 kg" }
    return if (kg <= 2) 4 else 9
}

fun checkShipping(cost: (Double) -> Int) {
    assertEquals(4, cost(1.0))
    // more, please
}

fun main() {
    checkShipping(::shipping)
    println("accepted")
}`,
      hint: 'Test the borders: 2.0, 2.1, 10.0, 10.1, 0.0 and -1.0.',
      solution: kt`
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

fun shipping(kg: Double): Int {
    require(kg > 0 && kg <= 10) { "weight must be above 0 and at most 10 kg" }
    return if (kg <= 2) 4 else 9
}

fun checkShipping(cost: (Double) -> Int) {
    assertEquals(4, cost(1.0))
    assertEquals(4, cost(2.0))
    assertEquals(9, cost(2.1))
    assertEquals(9, cost(10.0))
    assertFailsWith<IllegalArgumentException> { cost(10.1) }
    assertFailsWith<IllegalArgumentException> { cost(0.0) }
    assertFailsWith<IllegalArgumentException> { cost(-1.0) }
}

fun main() {
    checkShipping(::shipping)
    println("accepted")
}`,
      tests: kt`
fun caught(broken: (Double) -> Int) = try { checkShipping(broken); false } catch (e: Throwable) { true }
fun wrong(limit: IllegalArgumentException? = IllegalArgumentException("no"), rule: (Double) -> Int?): (Double) -> Int = { kg -> rule(kg) ?: throw limit!! }
test("accepts the correct one") { checkShipping(::shipping) }
test("catches: 2 kg already costs 9") { assertTrue(caught(wrong { if (it <= 0 || it > 10) null else if (it < 2) 4 else 9 }), "2 kg is still the cheap price.") }
test("catches: the limit is at 3 kg") { assertTrue(caught(wrong { if (it <= 0 || it > 10) null else if (it <= 2.05) 4 else if (it < 3) 4 else 9 }), "Just above 2 kg must cost 9.") }
test("catches: 10 kg is refused") { assertTrue(caught(wrong { if (it <= 0 || it >= 10) null else if (it <= 2) 4 else 9 }), "10 kg is still allowed.") }
test("catches: no upper limit") { assertTrue(caught(wrong { if (it <= 0) null else if (it <= 2) 4 else 9 }), "Above 10 kg there must be an exception.") }
test("catches: 0 kg is accepted") { assertTrue(caught(wrong { if (it < 0 || it > 10) null else if (it <= 2) 4 else 9 }), "0 kg must be refused.") }
test("catches: negative weights are accepted") { assertTrue(caught(wrong { if (it == 0.0 || it > 10) null else if (it <= 2) 4 else 9 }), "-1 kg must be refused.") }`
    },
    {
      id: 'kq-green',
      title: 'From red to green',
      instructions: '<p>The tests are there, the function is not. Write <code>initials</code> so that all tests pass. Do not change the tests.</p>',
      starter: kt`
import kotlin.test.*

fun initials(name: String): String = ""

class InitialsTest {
    @Test fun two() = assertEquals("AL", initials("Ada Lovelace"))
    @Test fun \`small letters\`() = assertEquals("AL", initials("ada lovelace"))
    @Test fun \`many spaces\`() = assertEquals("AL", initials("  Ada   Lovelace "))
    @Test fun \`first and last only\`() = assertEquals("AL", initials("Ada King Lovelace"))
    @Test fun \`one word\`() = assertEquals("A", initials("Ada"))
    @Test fun nothing() = assertEquals("?", initials("  "))
}`,
      hint: 'val words = name.split(" ").filter { it.isNotEmpty() }. With one word, first and last are the same.',
      solution: kt`
import kotlin.test.*

fun initials(name: String): String {
    val words = name.split(" ").filter { it.isNotEmpty() }
    return when (words.size) {
        0 -> "?"
        1 -> words[0].take(1).uppercase()
        else -> (words.first().take(1) + words.last().take(1)).uppercase()
    }
}

class InitialsTest {
    @Test fun two() = assertEquals("AL", initials("Ada Lovelace"))
    @Test fun \`small letters\`() = assertEquals("AL", initials("ada lovelace"))
    @Test fun \`many spaces\`() = assertEquals("AL", initials("  Ada   Lovelace "))
    @Test fun \`first and last only\`() = assertEquals("AL", initials("Ada King Lovelace"))
    @Test fun \`one word\`() = assertEquals("A", initials("Ada"))
    @Test fun nothing() = assertEquals("?", initials("  "))
}`,
      tests: kt`
test("two words") { assertEquals("AL", initials("Ada Lovelace")); assertEquals("GH", initials("grace hopper")) }
test("spaces") { assertEquals("AL", initials("  Ada   Lovelace ")) }
test("first and last") { assertEquals("AL", initials("Ada King Lovelace")) }
test("one word") { assertEquals("A", initials("ada")) }
test("nothing") { assertEquals("?", initials("")); assertEquals("?", initials("  ")) }`
    }
  ],
  quiz: [
    { q: 'What is the order in <code>assertEquals</code>?', options: ['actual, expected', 'expected, actual', 'It does not matter at all', 'message, value'], answer: 1, explain: 'The test works either way, but the message would be wrong.' },
    { q: 'A price changes at the age of 18. Which tests are the most useful?', options: ['10 and 40', '17 and 18', '18 and 19', '1 to 100'], answer: 1, explain: 'One on each side of the border.' },
    { q: 'How do you test that a function throws?', options: ['try and catch in every test', '<code>assertFailsWith&lt;E&gt; { }</code>', '<code>assertThrown(f)</code>', 'You cannot'], answer: 1, explain: 'It also returns the exception, so you can check its message.' },
    { q: 'Test A puts something in a list, test B expects it there. What is wrong?', options: ['Nothing', 'Tests must not depend on each other', 'Lists are forbidden in tests', 'B must come first'], answer: 1, explain: 'The order is not fixed, and you may run B alone.' }
  ]
});
