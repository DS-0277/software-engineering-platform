window.LESSONS.push({
  id: 'exhaustive-when',
  title: 'Exhaustive when and Guards',
  summary: 'Letting the compiler check your branches, and adding conditions to a branch.',
  sections: [
    {
      heading: 'What exhaustive means',
      html: `
        <p>A <code>when</code> is <b>exhaustive</b> if every possible value has a branch. For enums, Booleans, sealed families and their nullable versions the compiler can check that. It does so for a <code>when</code> that gives a value, and also for one that only does something.</p>`,
      examples: [
        { expectError: true, caption: 'Even as a statement: one kind is missing.', code: kt`
sealed interface Event
data class Click(val x: Int) : Event
data class Key(val name: String) : Event
data object Close : Event

fun handle(event: Event) {
    when (event) {
        is Click -> println("click at \${event.x}")
        is Key -> println("key \${event.name}")
    }
}

fun main() {
    handle(Close)
}` },
        { caption: 'A nullable subject needs a branch for null.', code: kt`
fun answer(yes: Boolean?) = when (yes) {
    true -> "yes"
    false -> "no"
    null -> "no answer yet"
}

fun main() {
    println(answer(true))
    println(answer(null))
}` }
      ]
    },
    {
      heading: 'Guards: a branch with a condition',
      html: `
        <p>Sometimes the type is not enough: a card payment <b>above 100</b> needs a signature. Add <code>if</code> and a condition to the branch. This is called a <b>guard</b>. In the condition the smart cast already works.</p>
        <p>If the guard is false, the search goes on with the next branch. So you still need a branch for the rest.</p>`,
      examples: [
        { code: kt`
sealed interface Payment { val amount: Int }
data class Cash(override val amount: Int) : Payment
data class Card(override val amount: Int, val contactless: Boolean) : Payment

fun check(p: Payment): String = when (p) {
    is Card if p.contactless && p.amount > 50 -> "please enter your PIN"
    is Card -> "approved"
    is Cash if p.amount > 10_000 -> "please show your passport"
    is Cash -> "thank you"
}

fun main() {
    println(check(Card(80, contactless = true)))
    println(check(Card(20, contactless = true)))
    println(check(Cash(5)))
}` },
        { expectError: true, caption: 'A guarded branch does not count as complete.', code: kt`
fun size(n: Int?) = when (n) {
    null -> "none"
    is Int if n > 100 -> "large"
}

fun main() {
    println(size(3))
}` }
      ]
    },
    {
      heading: 'else if inside when',
      html: `
        <p>The <code>else</code> branch can have a condition too: <code>else if</code>. It helps when a few leftovers need one more question. Several values with commas cannot have a guard: split them into separate branches.</p>`,
      examples: [
        { code: kt`
enum class Day { MON, TUE, WED, THU, FRI, SAT, SUN }

fun opens(day: Day, holiday: Boolean) = when (day) {
    Day.SUN -> "closed"
    Day.SAT if holiday -> "closed"
    Day.SAT -> "10:00"
    else if holiday -> "11:00"
    else -> "8:00"
}

fun main() {
    println(opens(Day.SAT, holiday = false))
    println(opens(Day.TUE, holiday = true))
    println(opens(Day.TUE, holiday = false))
}` }
      ]
    },
    {
      heading: 'Say no to a lazy else',
      html: `
        <p>With sealed types and enums, an <code>else</code> switches the compiler's help off. It is fine when "everything else" is truly one case. It is a trap when you write it only to make the error go away.</p>`,
      tip: 'If several kinds share a result, list them: <code>is Click, is Key -> ...</code>. It is one line longer and stays honest when a new kind arrives.'
    }
  ],
  exercises: [
    {
      id: 'ew-traffic',
      title: 'Handle every message',
      instructions: `<p>Complete <code>show</code> without <code>else</code>, using guards:</p>
        <ul><li><code>Text</code> longer than 10 characters: the first 10 and then <code>"..."</code></li><li>any other <code>Text</code>: its content</li><li><code>Photo</code>: <code>"[photo 3x4]"</code> with width and height</li><li><code>Deleted</code>: <code>"(deleted)"</code></li></ul>`,
      starter: kt`
sealed interface Message
data class Text(val content: String) : Message
data class Photo(val width: Int, val height: Int) : Message
data object Deleted : Message

fun show(message: Message): String = when (message) {
    else -> ""
}

fun main() {
    println(show(Text("see you at the café")))
}`,
      hint: 'is Text if message.content.length > 10 -> message.content.take(10) + "..."',
      solution: kt`
sealed interface Message
data class Text(val content: String) : Message
data class Photo(val width: Int, val height: Int) : Message
data object Deleted : Message

fun show(message: Message): String = when (message) {
    is Text if message.content.length > 10 -> message.content.take(10) + "..."
    is Text -> message.content
    is Photo -> "[photo \${message.width}x\${message.height}]"
    Deleted -> "(deleted)"
}

fun main() {
    println(show(Text("see you at the café")))
}`,
      tests: kt`
test("long text") { assertEquals("see you at...", show(Text("see you at the café"))) }
test("short text") { assertEquals("hi", show(Text("hi"))); assertEquals("0123456789", show(Text("0123456789"))) }
test("photo") { assertEquals("[photo 3x4]", show(Photo(3, 4))) }
test("deleted") { assertEquals("(deleted)", show(Deleted)) }
test("no else") { assertFalse(Regex("\\belse\\b").containsMatchIn(source), "Name the cases instead of using else.") }`
    },
    {
      id: 'ew-order',
      title: 'Guards in the right order',
      instructions: '<p><code>fee</code> returns the wrong fee for a large express parcel. Reorder and correct the branches: express and over 10 kg costs 30, express 20, over 10 kg 12, everything else 5.</p>',
      starter: kt`
data class Parcel(val kilos: Int, val express: Boolean)

fun fee(p: Parcel): Int = when {
    p.express -> 20
    p.kilos > 10 -> 12
    p.express && p.kilos > 10 -> 30
    else -> 5
}

fun main() {
    println(fee(Parcel(15, express = true)))
}`,
      hint: 'The narrowest case has to come first.',
      solution: kt`
data class Parcel(val kilos: Int, val express: Boolean)

fun fee(p: Parcel): Int = when {
    p.express && p.kilos > 10 -> 30
    p.express -> 20
    p.kilos > 10 -> 12
    else -> 5
}

fun main() {
    println(fee(Parcel(15, express = true)))
}`,
      tests: kt`
test("all four") { assertEquals(listOf(30, 20, 12, 5), listOf(Parcel(15, true), Parcel(2, true), Parcel(15, false), Parcel(2, false)).map { fee(it) }) }`
    }
  ],
  quiz: [
    { q: 'What happens when a guard is false?', options: ['The when ends', 'The next branch is tried', 'An exception', 'The branch runs anyway'], answer: 1, explain: 'It is as if the branch did not match.' },
    { q: 'Does <code>is Card if x > 5</code> alone cover all cards?', options: ['Yes', 'No, a branch for the other cards is still needed', 'Only if x is an Int', 'Yes, with a warning'], answer: 1, explain: 'The compiler does not calculate conditions, so guarded branches never count as complete.' },
    { q: 'A <code>when</code> over a <code>Boolean?</code>: which branches make it complete?', options: ['true, false', 'true, false, null', 'only else', 'true, null'], answer: 1, explain: 'The question mark adds one more possible value.' },
    { q: 'What do you lose with <code>else</code> on a sealed type?', options: ['Speed', 'The error message when a new kind is added', 'Smart casts in the other branches', 'Nothing'], answer: 1, explain: 'The new kind silently goes into else.' }
  ]
});
