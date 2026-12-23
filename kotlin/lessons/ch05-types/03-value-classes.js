window.LESSONS.push({
  id: 'value-classes',
  title: 'Value Classes',
  summary: 'Giving a plain number or text a type of its own, at almost no cost.',
  sections: [
    {
      heading: 'Two Strings are not the same thing',
      html: `
        <p>A function that takes a user id and an order id, both <code>Int</code>, can be called with the two swapped. Nothing complains. Wrap each in its own type, and the mistake becomes a compile error.</p>
        <p>A <b>value class</b> is such a wrapper around exactly one property. The compiler removes it wherever it can, so at run time only the plain value is left.</p>`,
      examples: [
        { code: kt`
@JvmInline value class UserId(val value: Int)
@JvmInline value class OrderId(val value: Int)

fun open(user: UserId, order: OrderId) = "user \${user.value} opens order \${order.value}"

fun main() {
    println(open(UserId(7), OrderId(1001)))
    println(UserId(7) == UserId(7))
    println(UserId(7))
}` },
        { expectError: true, caption: 'Swapped by accident:', code: kt`
@JvmInline value class UserId(val value: Int)
@JvmInline value class OrderId(val value: Int)

fun open(user: UserId, order: OrderId) = "user \${user.value} opens order \${order.value}"

fun main() {
    println(open(OrderId(1001), UserId(7)))
}` }
      ],
      tip: 'The annotation <code>@JvmInline</code> is needed when compiling for the JVM. Write it always, then the code works everywhere.'
    },
    {
      heading: 'A type can guarantee something',
      html: `
        <p>A value class can have an <code>init</code> block, functions and calculated properties. So it can promise that its content is valid: whoever holds a <code>Percent</code> does not have to check it again.</p>`,
      examples: [
        { code: kt`
@JvmInline value class Percent(val value: Int) {
    init { require(value in 0..100) { "not a percentage: $value" } }
    fun of(amount: Int) = amount * value / 100
    override fun toString() = "$value%"
}

fun main() {
    val tip = Percent(15)
    println("$tip of 60 is \${tip.of(60)}")
    println(runCatching { Percent(140) }.exceptionOrNull()?.message)
}` }
      ]
    },
    {
      heading: 'Units you cannot mix up',
      html: `
        <p>Numbers with units are the other good use. The standard library does it itself: <code>Duration</code> is a value class around a <code>Long</code>. You write <code>5.seconds</code>, and nobody has to guess whether 5 means seconds or milliseconds.</p>`,
      examples: [
        { code: kt`
import kotlin.time.Duration.Companion.minutes
import kotlin.time.Duration.Companion.seconds

@JvmInline value class Cents(val value: Long) {
    operator fun plus(other: Cents) = Cents(value + other.value)
    override fun toString() = "\${value / 100}.\${(value % 100).toString().padStart(2, '0')}"
}

fun main() {
    println(Cents(350) + Cents(275))
    println(1.minutes + 30.seconds)
}` }
      ]
    },
    {
      heading: 'When the wrapper is real after all',
      html: `
        <p>The compiler has to create a real object when the value is used as something more general: as a nullable type (<code>UserId?</code>, when it wraps a basic type), as a generic <code>T</code>, in a <code>List&lt;UserId&gt;</code>, or as an interface it implements. The code stays correct, it only costs a little.</p>
        <p>Not to be confused with a <code>typealias</code>. That is only another name for the same type, and it protects you from nothing.</p>`,
      examples: [
        { code: kt`
typealias Name = String

fun hello(name: Name) = "hello $name"

fun main() {
    val city: String = "Oslo"
    println(hello(city))        // allowed: Name and String are the same type
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'vc-temp',
      title: 'Celsius and Fahrenheit',
      instructions: '<p>Write two value classes around a <code>Double</code>: <code>Celsius</code> and <code>Fahrenheit</code>, both with a property <code>degrees</code>. Give <code>Celsius</code> a function <code>toFahrenheit()</code>. The formula is degrees × 1.8 + 32.</p>',
      starter: kt`
class Celsius(val degrees: Double)

fun main() {
    println(Celsius(20.0).degrees)
}`,
      hint: '@JvmInline value class Fahrenheit(val degrees: Double)',
      solution: kt`
@JvmInline value class Fahrenheit(val degrees: Double)

@JvmInline value class Celsius(val degrees: Double) {
    fun toFahrenheit() = Fahrenheit(degrees * 1.8 + 32)
}

fun main() {
    println(Celsius(20.0).toFahrenheit())
}`,
      tests: kt`
test("20 degrees") { val f: Fahrenheit = Celsius(20.0).toFahrenheit(); assertClose(68.0, f.degrees) }
test("freezing") { assertClose(32.0, Celsius(0.0).toFahrenheit().degrees) }
test("both are value classes") { assertTrue(Regex("value\\s+class").findAll(source).count() >= 2, "Use value class for both.") }`
    },
    {
      id: 'vc-email',
      title: 'An address you can trust',
      instructions: '<p>Write a value class <code>Email</code> around <code>value: String</code>. Creating one without an <code>@</code> throws an <code>IllegalArgumentException</code>. A calculated property <code>domain</code> gives the part after the <code>@</code>.</p>',
      starter: kt`
@JvmInline value class Email(val value: String)

fun main() {
    println(Email("ada@example.com"))
}`,
      hint: 'init { require("@" in value) } and val domain get() = value.substringAfter("@")',
      solution: kt`
@JvmInline value class Email(val value: String) {
    init { require("@" in value) { "not an email: $value" } }
    val domain get() = value.substringAfter("@")
}

fun main() {
    println(Email("ada@example.com").domain)
}`,
      tests: kt`
test("the domain") { assertEquals("example.com", Email("ada@example.com").domain) }
test("refuses nonsense") { assertThrows<IllegalArgumentException> { Email("ada") } }
test("equal by content") { assertEquals(Email("a@b.org"), Email("a@b.org")) }`
    }
  ],
  quiz: [
    { q: 'How many properties can a value class wrap?', options: ['Exactly one', 'Up to two', 'Any number', 'None'], answer: 0, explain: 'That one value takes its place at run time.' },
    { q: 'What does a <code>typealias</code> protect you from?', options: ['Swapped arguments', 'Null', 'Nothing, it is just another name', 'Overflow'], answer: 2, explain: 'Both names mean the same type.' },
    { q: 'When does a value class become a real object?', options: ['Always', 'Never', 'When used as a generic type, for example in a list', 'When it has functions'], answer: 2, explain: 'There the general form is needed. The result is the same, it only costs an object.' },
    { q: 'Why wrap a <code>String</code> in <code>Email</code>?', options: ['Shorter code', 'The type then guarantees that it was checked', 'It uses less memory than a String', 'Strings are deprecated'], answer: 1, explain: 'Check once when creating it, trust it everywhere after.' }
  ]
});
