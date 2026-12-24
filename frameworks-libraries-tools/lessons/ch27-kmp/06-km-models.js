window.LESSONS.push({
  id: 'km-models',
  title: 'Shared models and rules',
  summary: 'The first thing every team shares: data classes and pure functions. Money without rounding errors, time without java.time, results that name what went wrong, and what makes a rule good to share.',
  sections: [
    { heading: 'The problem', html: fm`
Two bags with the same buns, two phones, two prices: €13.68 and €13.67. Nobody did anything wrong. One developer rounded each line and then added them up. The other added them up and then rounded.

This is the sort of mistake that costs hours, because both sides look right. A rule that exists once can't disagree with itself. So models and rules are the first and the best thing to share, and this lesson shows how to write them so that they behave the same on every phone.` },
    { heading: 'How it works', html: fm`
A **model** says what something is. A **rule** decides something about it. Both are plain Kotlin with no word about phones:

~~~
data class Bun(val name: String, val cents: Int)

data class Line(val bun: Bun, val count: Int) {
    val cents get() = bun.cents * count
}

fun total(lines: List<Line>): Int {
    val full = lines.sumOf { it.cents }
    val count = lines.sumOf { it.count }
    return if (count >= 6) full * 90 / 100 else full
}
~~~

Three habits make such code safe to share:

1. **Values in, value out.** The function asks nobody: not the clock, not the network, not the settings. If it needs the time, it gets the time.
2. **Money in cents, as ‹Int› or ‹Long›.** ‹0.1 + 0.2› is ‹0.30000000000000004› in every language that uses ‹Double›. Cents are whole numbers. Turn them into text only at the very end.
3. **Say what went wrong with types.** A sealed interface with the possible results is better than ‹null› or an exception, because both screens must then handle all cases.` },
    { heading: 'Under the hood', html: fm`
**Time.** ‹java.time› does not exist on the iPhone. Kotlin has two parts that work everywhere:

- ‹kotlin.time› is built in: ‹Instant› is a moment, ‹Duration› a length such as ‹15.minutes›, and ‹Clock.System.now()› the time now.
- **kotlinx-datetime** is a library for what people read on a calendar and a clock: ‹LocalDate›, ‹LocalTime›, ‹DayOfWeek›, ‹TimeZone›.

The step from a moment to a clock on the wall always needs a time zone. "18:00" is another moment in Lisbon than in Berlin:

~~~
val now: Instant = Clock.System.now()
val here = now.toLocalDateTime(TimeZone.of("Europe/Berlin"))
val open = here.time >= LocalTime(7, 0) && here.time < LocalTime(18, 0)
~~~

**Showing** a date or a price is another matter. How a price is written depends on the language and the country. Give the screen the value, and let the platform write the text: with ‹NumberFormat› on Android, ‹NSNumberFormatter› or ‹.formatted()› on the iPhone.

**Does Kotlin really calculate the same everywhere?** Yes. ‹Int› has 32 bits and ‹Long› 64 bits on every platform, and dividing cuts off the rest in the same way. The one thing to watch is the browser, if you compile to JavaScript: there, very large ‹Long› values are slower.` },
    { heading: 'Worked example', html: fm`
**Can this order be picked up at that time?** Four answers are possible, so the type has four cases. The clock is not read inside. It comes in as a parameter, which makes the test easy.

Run it, then try the ideas below the code.` },
    { heading: 'In real tools', html: fm`
- Add the library: ‹implementation("org.jetbrains.kotlinx:kotlinx-datetime:0.9.1")› in ‹commonMain›.
- **Share models with your server.** If the server is written in Kotlin too, a module ‹core› can hold the classes for both. A field that is renamed then breaks the build, not the app.
- **Tests come along for free.** A test in ‹commonTest› checks the rule on both phones. More in [[#km-testing|lesson 27.22]].
- Text is not a model. Give the screen ‹PickupAnswer.Closed›, not the sentence "Sorry, we are closed". Sentences need translations, and they belong to the screens.` },
    { heading: 'Common mistakes', html: fm`
- **‹Double› for money.** It looks fine until the first €0.01.
- **‹Clock.System.now()› inside a rule.** The test then depends on the time of day. Pass it in.
- **Models with annotations of one platform,** such as ‹@Parcelize›. They tie the class to Android.
- **One class for everything.** The answer of the server, the row in the database and the thing on the screen look the same at first. If one of them changes often, give it its own class.` },
    { heading: 'Best practices', html: fm`
- Move rules together with their tests, one rule at a time.
- Before you move a rule, write down the examples where the two apps differ. Ask which one is right.
- Use ‹value class› or clear names for units: ‹cents›, ‹minutes›. ‹price: Int› makes people guess.
- Keep the shared types simple: numbers, texts, lists, data classes, sealed interfaces. Swift understands those well.` }
  ],
  shared: [
    { id: 'pickup-rule', title: 'Live: when can I pick it up?', after: 'Worked example',
      brief: 'A rule with four possible answers. The time comes in from outside.',
      code: fl`
// === commonMain/Pickup.kt ===
import kotlinx.datetime.DayOfWeek
import kotlinx.datetime.LocalDate
import kotlinx.datetime.LocalTime

sealed interface PickupAnswer {
    data class Fine(val at: LocalTime) : PickupAnswer
    data class TooEarly(val opens: LocalTime) : PickupAnswer
    data class TooLate(val closes: LocalTime) : PickupAnswer
    data object ClosedThatDay : PickupAnswer
}

fun checkPickup(day: LocalDate, at: LocalTime): PickupAnswer {
    val opens = LocalTime(7, 0)
    val closes = if (day.dayOfWeek == DayOfWeek.SATURDAY) LocalTime(13, 0) else LocalTime(18, 0)
    return when {
        day.dayOfWeek == DayOfWeek.SUNDAY -> PickupAnswer.ClosedThatDay
        at < opens -> PickupAnswer.TooEarly(opens)
        at >= closes -> PickupAnswer.TooLate(closes)
        else -> PickupAnswer.Fine(at)
    }
}
// === commonMain/Main.kt ===
import kotlinx.datetime.LocalDate
import kotlinx.datetime.LocalTime

fun main() {
    val thursday = LocalDate(2026, 12, 24)
    println(checkPickup(thursday, LocalTime(9, 30)))
    println(checkPickup(thursday, LocalTime(6, 15)))
    println(checkPickup(LocalDate(2026, 12, 26), LocalTime(14, 0)))
    println(checkPickup(LocalDate(2026, 12, 27), LocalTime(10, 0)))
}
`,
      tryit: ['On 24 December the bakery closes at 13:00 too. Change the rule and look at both phones.', 'Add a case <code>Full</code> for days with too many orders. The compiler leads you to every <code>when</code> that must know it.', 'On this page, kotlinx-datetime is a small stand-in with these three classes.'] }
  ],
  recap: [
    'Models and rules are the first thing to share: plain Kotlin, no phone in it.',
    'Values go in, one value comes out. The clock is a value too.',
    'Money is counted in cents, as whole numbers.',
    'kotlin.time and kotlinx-datetime replace java.time in shared code.',
    'Sealed results make both screens handle every case.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-bag-total', title: 'One price for both phones',
      instructions: '<p>The two apps had different prices, because one of them rounded too early. Write the shared rule.</p><ul><li><code>fullPrice(lines)</code>: the sum of all lines, in cents.</li><li><code>discount(lines)</code>: from 6 pieces on, 10 % of the full price. A half cent is rounded <b>up</b>, in favour of the customer. Below 6 pieces it is 0.</li><li><code>total(lines)</code>: the full price minus the discount.</li></ul><p>Work with <code>Int</code> only, without <code>Double</code>.</p>',
      starter: fl`
// === commonMain/Price.kt ===
data class Line(val name: String, val cents: Int, val count: Int)

fun fullPrice(lines: List<Line>): Int = 0

fun discount(lines: List<Line>): Int = 0

fun total(lines: List<Line>): Int = 0
// === commonMain/Main.kt ===
fun main() {
    val bag = listOf(Line("Cinnamon bun", 325, 3), Line("Pretzel", 140, 4))
    println("Full price \${fullPrice(bag)}, discount \${discount(bag)}, to pay \${total(bag)}")
}
`,
      solution: fl`
// === commonMain/Price.kt ===
data class Line(val name: String, val cents: Int, val count: Int)

fun fullPrice(lines: List<Line>): Int = lines.sumOf { it.cents * it.count }

fun discount(lines: List<Line>): Int {
    val pieces = lines.sumOf { it.count }
    return if (pieces >= 6) (fullPrice(lines) * 10 + 50) / 100 else 0
}

fun total(lines: List<Line>): Int = fullPrice(lines) - discount(lines)
// === commonMain/Main.kt ===
fun main() {
    val bag = listOf(Line("Cinnamon bun", 325, 3), Line("Pretzel", 140, 4))
    println("Full price \${fullPrice(bag)}, discount \${discount(bag)}, to pay \${total(bag)}")
}
`,
      tests: fl`
test("the full price adds up all lines") { assertEquals(1535, fullPrice(listOf(Line("Bun", 325, 3), Line("Pretzel", 140, 4)))) }
test("five pieces: no discount") { assertEquals(0, discount(listOf(Line("Bun", 300, 5)))) }
test("six pieces: 10 % off") { assertEquals(180, discount(listOf(Line("Bun", 300, 6)))) }
test("a half cent goes to the customer") { assertEquals(154, discount(listOf(Line("Bun", 325, 3), Line("Pretzel", 140, 4))), "10 % of 1535 is 153.5.") }
test("the total") { assertEquals(1381, total(listOf(Line("Bun", 325, 3), Line("Pretzel", 140, 4)))) }
test("an empty bag costs nothing") { assertEquals(0, total(emptyList())) }
test("no Double") { assertFalse(Regex("Double|toDouble|0\\.1|Float").containsMatchIn(source), "Use whole cents.") }
`,
      hint: 'Dividing two Ints cuts off the rest. Add half of the divisor first: (x * 10 + 50) / 100.' },
    { kind: 'kmp', id: 'kx-check-order', title: 'Say what is wrong',
      instructions: '<p>Write <code>checkOrder(pieces, pickup, now)</code>. It gives back one of the cases of <code>OrderCheck</code>, in this order:</p><ol><li>No pieces: <code>Empty</code>.</li><li>More than 50 pieces: <code>TooMany</code> with the limit.</li><li>Pickup less than 30 minutes after now: <code>TooSoon</code> with the earliest possible time.</li><li>Otherwise <code>Ok</code>.</li></ol><p>All times are minutes since midnight. Then write <code>describe(check)</code> with a <code>when</code> without <code>else</code>. The texts are in the comments.</p>',
      starter: fl`
// === commonMain/OrderCheck.kt ===
sealed interface OrderCheck {
    data object Ok : OrderCheck                          // "See you soon"
    data object Empty : OrderCheck                       // "Your bag is empty"
    data class TooMany(val limit: Int) : OrderCheck      // "At most 50 pieces"
    data class TooSoon(val earliest: Int) : OrderCheck   // "Ready at 10:05 at the earliest"
}

fun checkOrder(pieces: Int, pickup: Int, now: Int): OrderCheck {
    return OrderCheck.Ok
}

fun describe(check: OrderCheck): String = ""

fun clock(minutes: Int) = "\${minutes / 60}:\${(minutes % 60).toString().padStart(2, '0')}"

fun main() {
    println(describe(checkOrder(pieces = 4, pickup = 600, now = 575)))
    println(describe(checkOrder(pieces = 0, pickup = 700, now = 575)))
}
`,
      solution: fl`
// === commonMain/OrderCheck.kt ===
sealed interface OrderCheck {
    data object Ok : OrderCheck                          // "See you soon"
    data object Empty : OrderCheck                       // "Your bag is empty"
    data class TooMany(val limit: Int) : OrderCheck      // "At most 50 pieces"
    data class TooSoon(val earliest: Int) : OrderCheck   // "Ready at 10:05 at the earliest"
}

fun checkOrder(pieces: Int, pickup: Int, now: Int): OrderCheck {
    val limit = 50
    val earliest = now + 30
    return when {
        pieces == 0 -> OrderCheck.Empty
        pieces > limit -> OrderCheck.TooMany(limit)
        pickup < earliest -> OrderCheck.TooSoon(earliest)
        else -> OrderCheck.Ok
    }
}

fun describe(check: OrderCheck): String = when (check) {
    OrderCheck.Ok -> "See you soon"
    OrderCheck.Empty -> "Your bag is empty"
    is OrderCheck.TooMany -> "At most \${check.limit} pieces"
    is OrderCheck.TooSoon -> "Ready at \${clock(check.earliest)} at the earliest"
}

fun clock(minutes: Int) = "\${minutes / 60}:\${(minutes % 60).toString().padStart(2, '0')}"

fun main() {
    println(describe(checkOrder(pieces = 4, pickup = 600, now = 575)))
    println(describe(checkOrder(pieces = 0, pickup = 700, now = 575)))
}
`,
      tests: fl`
test("a good order") { assertEquals(OrderCheck.Ok, checkOrder(4, 700, 575)) }
test("exactly 30 minutes is enough") { assertEquals(OrderCheck.Ok, checkOrder(4, 605, 575)) }
test("too soon, with the earliest time") { assertEquals(OrderCheck.TooSoon(605), checkOrder(4, 604, 575)) }
test("an empty bag comes first") { assertEquals(OrderCheck.Empty, checkOrder(0, 0, 575)) }
test("51 pieces are too many") { assertEquals(OrderCheck.TooMany(50), checkOrder(51, 700, 575)) }
test("the texts") { assertEquals("Ready at 10:05 at the earliest", describe(OrderCheck.TooSoon(605))); assertEquals("At most 50 pieces", describe(OrderCheck.TooMany(50))); assertEquals("Your bag is empty", describe(OrderCheck.Empty)) }
test("when without else in describe") { assertFalse(source.substringAfter("fun describe").substringBefore("fun clock").contains("else"), "Name every case, so the compiler can warn you about new ones.") }
`,
      hint: 'A when without a subject checks one condition after the other. In describe, use "is" for the two data classes.' }
  ],
  quiz: [
    { q: 'Why is money counted in cents, as whole numbers?', options: ['Double can\'t hold many amounts exactly', 'Int looks nicer', 'The iPhone has no Double', 'The stores demand it'], answer: 0, explain: '0.1 + 0.2 is not exactly 0.3 with Double.' },
    { q: 'What replaces java.time in shared code?', options: ['kotlin.time and kotlinx-datetime', 'NSDate', 'System.currentTimeMillis()', 'Nothing, dates can\'t be shared'], answer: 0, explain: 'java.time exists only on Java.' },
    { q: 'A rule needs the current time. What is the best way?', options: ['It gets the time as a parameter', 'It calls Clock.System.now()', 'It asks the server each time', 'It uses a global variable'], answer: 0, explain: 'Then a test can choose any time.' },
    { q: 'Why return a sealed interface and not null?', options: ['Each screen learns what is wrong, and must handle each case', 'It uses less memory', 'null does not exist in Kotlin', 'Swift can\'t read numbers'], answer: 0, explain: 'null only says "no". A sealed type says why.' },
    { q: 'Where is "Sorry, we are closed" written?', options: ['In the screens, from a case such as Closed', 'In the shared rule', 'In the database', 'In the build file'], answer: 0, explain: 'Sentences need translations. Rules return facts.' }
  ],
  project: { id: 'km-models-project', title: 'Move one rule', kind: 'decision',
    instructions: '<p>Choose one rule that exists twice in an app you know: a price, a check, a limit. Plan its move into shared code.</p>',
    prompts: [{ label: 'The rule in words, with five examples: values in, result out', rows: 6 }, { label: 'The Kotlin function: name, parameters, return type', rows: 3 }, { label: 'Where could the two apps differ today? Which one is right?', rows: 3 }],
    checklist: ['The function gets everything it needs as parameters.', 'There are examples at the limits, such as 5 and 6 pieces.', 'Money and time have clear units.', 'Somebody from the business has decided which version is right.'],
    model: '<p><b>Rule:</b> delivery is free from €25, otherwise €2.90, and never on Sundays. <b>Examples:</b> 2499 cents on Monday: 290. 2500 on Monday: 0. 100 on Monday: 290. 3000 on Sunday: not possible. 0: not possible, the bag is empty. <b>Function:</b> <code>fun deliveryFee(cents: Int, day: DayOfWeek): DeliveryAnswer</code>, a sealed interface with <code>Fee(cents)</code>, <code>ClosedOnSunday</code> and <code>EmptyBag</code>. <b>Difference:</b> Android compares with "more than 25", the iPhone with "25 or more". The shop owner says: 25 or more.</p>',
    hint: 'Look at the edges. Nearly all differences are at 0, at a limit, or in rounding.' }
});
