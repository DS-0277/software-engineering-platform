window.LESSONS.push({
  id: 'kotest-mockk',
  title: 'Kotest and MockK',
  summary: 'More expressive tests, hundreds of cases from one rule, and stand-ins for the things you cannot call.',
  sections: [
    {
      heading: 'Kotest: another way to write tests',
      html: `
        <p><b>Kotest</b> is a popular library written in Kotlin. Its tests are lambdas in the style you choose, and its matchers read like sentences: <code>result shouldBe 5</code>. You can also use only the matchers and keep <code>@Test</code>.</p>
        <p>Libraries cannot be added here, so the code is shown, not run. But you can build the heart of it yourself: an infix function.</p>`,
      examples: [
        { noRun: true, caption: 'With Kotest', code: kt`
class PriceSpec : FunSpec({
    test("children under six go free") {
        price(5) shouldBe 0
    }
    context("a group") {
        test("of ten gets a discount") {
            groupPrice(List(10) { 30 }) shouldBeLessThan 100
        }
    }
})` },
        { caption: 'The idea in three lines:', code: kt`
infix fun <T> T.shouldBe(expected: T) {
    if (this != expected) throw AssertionError("expected <$expected> but was <$this>")
}

fun main() {
    2 + 3 shouldBe 5
    println("fine")
    try {
        "tea".length shouldBe 4
    } catch (e: AssertionError) {
        println(e.message)
    }
}` }
      ]
    },
    {
      heading: 'One test, many rows',
      html: `
        <p>If ten tests differ only in their numbers, write a table. In plain Kotlin, a list of pairs and a loop are enough. Put the input into the message, or you will not know which row has failed.</p>`,
      examples: [
        { code: kt`
import kotlin.test.*

fun isLeap(year: Int) = year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)

class LeapTest {
    @Test fun table() {
        listOf(2024 to true, 2026 to false, 1900 to false, 2000 to true).forEach { (year, expected) ->
            assertEquals(expected, isLeap(year), "year $year")
        }
    }
}` }
      ]
    },
    {
      heading: 'Property tests: rules instead of examples',
      html: `
        <p>An example checks one case. A <b>property</b> is a rule that must hold for <b>all</b> inputs: "sorting twice is the same as sorting once", "decode(encode(x)) is x". The test tries it with hundreds of random values. If one fails, Kotest looks for the smallest input that still fails, and shows you that one.</p>`,
      examples: [
        { noRun: true, caption: 'With Kotest', code: kt`
checkAll<String> { text ->
    decode(encode(text)) shouldBe text
}` },
        { caption: 'Small, and homemade. It finds the mistake:', code: kt`
import kotlin.random.Random

// "aaab" -> "3a1b"
fun encode(text: String): String = buildString {
    var i = 0
    while (i < text.length) {
        var n = 1
        while (i + n < text.length && text[i + n] == text[i]) n++
        append(n).append(text[i])
        i += n
    }
}
fun decode(code: String): String = code.chunked(2).joinToString("") { it[1].toString().repeat(it[0].digitToInt()) }

fun main() {
    val random = Random(1)
    val bad = (1..500).map { List(random.nextInt(15)) { if (random.nextInt(9) == 0) 'b' else 'a' }.joinToString("") }
        .filter { text -> runCatching { decode(encode(text)) }.getOrNull() != text }
        .minByOrNull { it.length }
    println("smallest failure: $bad, encoded as \${bad?.let(::encode)}")
}` }
      ]
    },
    {
      heading: 'Stand-ins: fake or mock?',
      html: `
        <p>A test must not send real mails or ask a real bank. Give your class a stand-in:</p>
        <ul>
          <li>A <b>fake</b> is a small working implementation that you write yourself, such as a store in a map.</li>
          <li>A <b>mock</b> is made by a library. With <b>MockK</b> you tell it what to answer, and ask afterwards what was called. It can also replace classes, objects and suspending functions.</li>
        </ul>
        <p>Prefer the fake if there is an interface. It survives a rebuild of your code, while a mock knows exactly which calls you make.</p>`,
      examples: [
        { noRun: true, caption: 'With MockK', code: kt`
@Test fun \`sends a receipt\`() = runTest {
    val mail = mockk<Mailer>()
    coEvery { mail.send(any(), any()) } returns true

    Shop(mail).buy("ada@x.org", "tea")

    coVerify(exactly = 1) { mail.send("ada@x.org", match { "tea" in it }) }
}` },
        { caption: 'The same with a fake:', code: kt`
import kotlin.test.*

interface Mailer { fun send(to: String, text: String): Boolean }

class FakeMailer(var works: Boolean = true) : Mailer {
    val sent = mutableListOf<Pair<String, String>>()
    override fun send(to: String, text: String): Boolean { if (works) sent += to to text; return works }
}

class Shop(private val mail: Mailer) {
    fun buy(customer: String, item: String) =
        if (mail.send(customer, "Thank you for buying $item")) "sold" else "sold, but no receipt"
}

class ShopTest {
    @Test fun \`sends a receipt\`() {
        val mail = FakeMailer()
        Shop(mail).buy("ada@x.org", "tea")
        assertContains(mail.sent.single().second, "tea")
    }
    @Test fun \`sells without mail\`() = assertEquals("sold, but no receipt", Shop(FakeMailer(works = false)).buy("a", "b"))
}` }
      ],
      tip: 'If a class needs five mocks to be tested, the class is telling you something: it does too much.'
    }
  ],
  exercises: [
    {
      id: 'km-matchers',
      title: 'Your own matchers',
      instructions: `<p>Write three infix matchers that throw an <code>AssertionError</code> with exactly this message if they do not hold, and return the value on their left otherwise:</p>
        <ul>
          <li><code>5 shouldBeIn 1..3</code>: <code>5 should be in 1..3</code></li>
          <li><code>"tea" shouldStartWith "co"</code>: <code>"tea" should start with "co"</code></li>
          <li><code>listOf(1, 2) shouldHaveSize 3</code>: <code>[1, 2] should have size 3 but has 2</code></li>
        </ul>`,
      starter: kt`
infix fun Int.shouldBeIn(range: IntRange): Int = this
infix fun String.shouldStartWith(start: String): String = this
infix fun <T> Collection<T>.shouldHaveSize(size: Int): Collection<T> = this

fun main() {
    2 shouldBeIn 1..3
    println("fine")
}`,
      hint: 'Write a helper: fun check(ok: Boolean, message: () -> String) { if (!ok) throw AssertionError(message()) }. Return this, and mark the functions with @IgnorableReturnValue so that nobody has to use the result.',
      solution: kt`
private fun verify(ok: Boolean, message: () -> String) {
    if (!ok) throw AssertionError(message())
}

@IgnorableReturnValue
infix fun Int.shouldBeIn(range: IntRange): Int {
    verify(this in range) { "$this should be in $range" }
    return this
}

@IgnorableReturnValue
infix fun String.shouldStartWith(start: String): String {
    verify(startsWith(start)) { "\"$this\" should start with \"$start\"" }
    return this
}

@IgnorableReturnValue
infix fun <T> Collection<T>.shouldHaveSize(size: Int): Collection<T> {
    verify(this.size == size) { "$this should have size $size but has \${this.size}" }
    return this
}

fun main() {
    2 shouldBeIn 1..3
    println("fine")
}`,
      tests: kt`
test("they pass and return the value") { assertEquals(2, 2 shouldBeIn 1..3); assertEquals("coffee", "coffee" shouldStartWith "co"); assertEquals(listOf(1), listOf(1) shouldHaveSize 1) }
test("messages") { assertEquals("5 should be in 1..3", assertThrows<AssertionError> { 5 shouldBeIn 1..3 }.message); assertEquals("\"tea\" should start with \"co\"", assertThrows<AssertionError> { "tea" shouldStartWith "co" }.message); assertEquals("[1, 2] should have size 3 but has 2", assertThrows<AssertionError> { listOf(1, 2) shouldHaveSize 3 }.message) }`
    },
    {
      id: 'km-fake',
      title: 'A fake for the bank',
      instructions: `<p><code>Checkout</code> needs a <code>Bank</code>. Write the class <code>FakeBank</code> for the tests:</p>
        <ul>
          <li>It is created with the balances: <code>FakeBank("ada" to 50)</code>.</li>
          <li><code>charge(customer, amount)</code> takes the money away and returns <code>true</code>. If there is not enough, or the customer is unknown, it returns <code>false</code> and changes nothing.</li>
          <li><code>balanceOf(customer)</code>, and <code>charges</code>: the list of all successful amounts in order.</li>
          <li>If <code>offline = true</code> is set, <code>charge</code> throws an <code>IllegalStateException</code>.</li>
        </ul>`,
      starter: kt`
interface Bank { fun charge(customer: String, amount: Int): Boolean }

class Checkout(private val bank: Bank) {
    fun pay(customer: String, amount: Int): String = try {
        if (bank.charge(customer, amount)) "paid" else "refused"
    } catch (e: IllegalStateException) { "try again later" }
}

class FakeBank : Bank {
    override fun charge(customer: String, amount: Int) = true
}

fun main() {
    println(Checkout(FakeBank()).pay("ada", 20))
}`,
      hint: 'class FakeBank(vararg accounts: Pair<String, Int>) : Bank { private val balances = mutableMapOf(*accounts) ... }',
      solution: kt`
interface Bank { fun charge(customer: String, amount: Int): Boolean }

class Checkout(private val bank: Bank) {
    fun pay(customer: String, amount: Int): String = try {
        if (bank.charge(customer, amount)) "paid" else "refused"
    } catch (e: IllegalStateException) { "try again later" }
}

class FakeBank(vararg accounts: Pair<String, Int>) : Bank {
    private val balances = mutableMapOf(*accounts)
    val charges = mutableListOf<Int>()
    var offline = false

    fun balanceOf(customer: String): Int? = balances[customer]

    override fun charge(customer: String, amount: Int): Boolean {
        check(!offline) { "bank is offline" }
        val balance = balances[customer] ?: return false
        if (balance < amount) return false
        balances[customer] = balance - amount
        charges += amount
        return true
    }
}

fun main() {
    println(Checkout(FakeBank("ada" to 50)).pay("ada", 20))
}`,
      tests: kt`
test("paid") { val b = FakeBank("ada" to 50); assertEquals("paid", Checkout(b).pay("ada", 20)); assertEquals("paid", Checkout(b).pay("ada", 30)); assertEquals(0, b.balanceOf("ada")); assertEquals(listOf(20, 30), b.charges.toList()) }
test("refused changes nothing") { val b = FakeBank("ada" to 50); assertEquals("refused", Checkout(b).pay("ada", 51)); assertEquals("refused", Checkout(b).pay("ben", 1)); assertEquals(50, b.balanceOf("ada")); assertTrue(b.charges.isEmpty()) }
test("offline") { val b = FakeBank("ada" to 50); b.offline = true; assertEquals("try again later", Checkout(b).pay("ada", 1)); assertEquals(50, b.balanceOf("ada")) }`
    }
  ],
  quiz: [
    { q: 'What is a property test?', options: ['A test for val and var', 'A rule that is tried with many random inputs', 'A test of getters', 'A test in production'], answer: 1, explain: 'For example: decoding what was encoded gives the original.' },
    { q: 'What is the difference between a fake and a mock?', options: ['None', 'A fake is a small working version, a mock is made and questioned through a library', 'A fake is slower', 'Mocks are written by hand'], answer: 1, explain: 'With an interface, a fake is often simpler and lasts longer.' },
    { q: 'What is <code>shouldBe</code> in Kotest?', options: ['A keyword', 'An infix function', 'An annotation', 'A plugin'], answer: 1, explain: 'You could write it yourself, as you have seen.' },
    { q: 'How do you mock a suspending function with MockK?', options: ['<code>every { }</code>', '<code>coEvery { }</code>', '<code>suspendMock { }</code>', 'It is not possible'], answer: 1, explain: 'And coVerify checks the call.' }
  ]
});
