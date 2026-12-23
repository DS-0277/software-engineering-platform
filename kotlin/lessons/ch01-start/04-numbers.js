window.LESSONS.push({
  id: 'numbers',
  title: 'Numbers and Booleans',
  summary: 'Int, Long and Double, why conversions are explicit, what overflow is, and working with true and false.',
  sections: [
    {
      heading: 'The number types',
      html: `
        <p>Whole numbers are <code>Int</code> unless they are too large, then they become <code>Long</code>. Numbers with a decimal point are <code>Double</code>.</p>
        <table class="tbl">
          <tr><th>Type</th><th>Holds</th><th>Written as</th></tr>
          <tr><td><code>Int</code></td><td>about ±2.1 billion</td><td><code>42</code>, <code>1_000_000</code></td></tr>
          <tr><td><code>Long</code></td><td>about ±9 quintillion (19 digits)</td><td><code>42L</code></td></tr>
          <tr><td><code>Double</code></td><td>decimals, about 15 digits exact</td><td><code>2.5</code>, <code>1e6</code></td></tr>
          <tr><td><code>Float</code></td><td>decimals, about 6 digits exact</td><td><code>2.5f</code></td></tr>
          <tr><td><code>Byte</code>, <code>Short</code></td><td>small whole numbers, for large arrays</td><td>need a type: <code>val b: Byte = 1</code></td></tr>
          <tr><td><code>UInt</code>, <code>ULong</code></td><td>no negatives, twice the range upwards</td><td><code>42u</code></td></tr>
        </table>`,
      examples: [
        { code: kt`
fun main() {
    val people = 8_100_000_000    // too big for Int, so this is a Long
    println(people)
    println(Int.MAX_VALUE)
    println(Long.MAX_VALUE)
    println(0b1010 + 0xFF)        // binary and hexadecimal
}` }
      ]
    },
    {
      heading: 'Dividing whole numbers',
      html: `
        <p>Dividing two whole numbers gives a whole number: the part after the point is thrown away. The remainder operator <code>%</code> gives what is left over. If you want decimals, at least one side has to be a <code>Double</code>.</p>`,
      examples: [
        { code: kt`
fun main() {
    println(7 / 2)
    println(7 % 2)
    println(7 / 2.0)
    val minutes = 135
    println("\${minutes / 60} h \${minutes % 60} min")
}` },
        { caption: 'Dividing a whole number by zero stops the program.', expectError: true, code: kt`
fun main() {
    val guests = 0
    println(100 / guests)
}` }
      ]
    },
    {
      heading: 'Conversions are always written',
      html: `
        <p>Kotlin never changes a number's type behind your back. An <code>Int</code> does not quietly become a <code>Long</code> or a <code>Double</code>. You ask for it: <code>toLong()</code>, <code>toDouble()</code>, <code>toInt()</code>.</p>
        <p>Calculations are the exception: <code>Int * Double</code> is allowed and gives a <code>Double</code>.</p>`,
      examples: [
        { expectError: true, caption: 'This does not compile. Add .toDouble() to fix it.', code: kt`
fun main() {
    val cups = 3
    val litres: Double = cups
    println(litres)
}` },
        { code: kt`
import kotlin.math.roundToInt

fun main() {
    println(9.99.toInt())          // cuts off, does not round
    println(9.99.roundToInt())     // rounds
    println(3 * 0.5)
    println("250".toInt() + 1)
}` }
      ]
    },
    {
      heading: 'Overflow: when a number runs out of room',
      html: `
        <p>An <code>Int</code> has 32 bits. One step past the largest value wraps around to the smallest, without any error. This has caused real bugs, from broken counters to wrong bank balances. When a result can grow past two billion, use <code>Long</code>, and make one of the inputs a <code>Long</code> so the calculation itself has room.</p>`,
      examples: [
        { code: kt`
fun main() {
    val big = Int.MAX_VALUE
    println(big + 1)

    val msPerYear = 1000 * 60 * 60 * 24 * 365
    println(msPerYear)                       // wrong
    println(1000L * 60 * 60 * 24 * 365)      // right
}` }
      ]
    },
    {
      heading: 'Decimals are not exact',
      html: `
        <p>A <code>Double</code> stores numbers in binary, and 0.1 has no exact binary form, just as 1/3 has no exact decimal form. Small errors appear. For money, count whole cents in an <code>Int</code> or <code>Long</code>. To show a fixed number of decimals, use <code>format</code>.</p>`,
      examples: [
        { code: kt`
fun main() {
    println(0.1 + 0.2)
    println("%.2f".format(0.1 + 0.2))

    val priceInCents = 349
    println("Total: %.2f".format(priceInCents * 3 / 100.0))
}` }
      ]
    },
    {
      heading: 'Booleans',
      html: `
        <p>A <code>Boolean</code> is <code>true</code> or <code>false</code>. You get one from a comparison, and combine them with <code>&amp;&amp;</code> (and), <code>||</code> (or) and <code>!</code> (not). <code>&amp;&amp;</code> and <code>||</code> stop as soon as the answer is known, so the right side may never run.</p>`,
      examples: [
        { code: kt`
fun main() {
    val hour = 20
    val weekend = true
    val open = hour in 8..18 || (weekend && hour < 22)
    println(open)

    val guests = 0
    println(guests != 0 && 10 / guests > 1)   // never divides
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'nm-time',
      title: 'Seconds to minutes',
      instructions: '<p>Complete <code>asMinutes</code> so that 135 seconds become <code>"2 min 15 s"</code>.</p>',
      starter: kt`
fun asMinutes(seconds: Int): String {
    return "$seconds s"
}

fun main() {
    println(asMinutes(135))
}`,
      hint: 'Whole minutes are seconds / 60. What is left over is seconds % 60.',
      solution: kt`
fun asMinutes(seconds: Int): String {
    return "\${seconds / 60} min \${seconds % 60} s"
}

fun main() {
    println(asMinutes(135))
}`,
      tests: kt`
test("135 seconds") { assertEquals("2 min 15 s", asMinutes(135)) }
test("exactly an hour") { assertEquals("60 min 0 s", asMinutes(3600)) }
test("less than a minute") { assertEquals("0 min 9 s", asMinutes(9)) }`
    },
    {
      id: 'nm-average',
      title: 'A true average',
      instructions: '<p><code>average</code> gives 2.0 for 5 people and 2 tables, because it divides whole numbers first. Fix it so the answer is 2.5.</p>',
      starter: kt`
fun average(people: Int, tables: Int): Double {
    return (people / tables).toDouble()
}

fun main() {
    println(average(5, 2))
}`,
      hint: 'Convert before dividing, not after.',
      solution: kt`
fun average(people: Int, tables: Int): Double {
    return people.toDouble() / tables
}

fun main() {
    println(average(5, 2))
}`,
      tests: kt`
test("5 people, 2 tables") { assertEquals(2.5, average(5, 2)) }
test("7 people, 4 tables") { assertEquals(1.75, average(7, 4)) }`
    },
    {
      id: 'nm-views',
      title: 'Stop the overflow',
      instructions: '<p>A video gets <code>perDay</code> views every day. <code>viewsAfter</code> should give the total after a number of days, but it goes negative for big numbers. Change the function so that it returns the right <code>Long</code>.</p>',
      starter: kt`
fun viewsAfter(perDay: Int, days: Int): Long {
    val total = perDay * days
    return total.toLong()
}

fun main() {
    println(viewsAfter(10_000_000, 365))
}`,
      hint: 'The multiplication overflows before it is converted. Make one side a Long first.',
      solution: kt`
fun viewsAfter(perDay: Int, days: Int): Long {
    return perDay.toLong() * days
}

fun main() {
    println(viewsAfter(10_000_000, 365))
}`,
      tests: kt`
test("ten million a day for a year") { assertEquals(3_650_000_000L, viewsAfter(10_000_000, 365)) }
test("small numbers still work") { assertEquals(20L, viewsAfter(10, 2)) }`
    }
  ],
  quiz: [
    { q: 'What is <code>9 / 4</code>?', options: ['2.25', '2', '2.0', '3'], answer: 1, explain: 'Both sides are Int, so the result is an Int and the remainder is dropped.' },
    { q: 'What happens at <code>Int.MAX_VALUE + 1</code>?', options: ['A compile error', 'An exception', 'It becomes a Long', 'It wraps around to a negative number'], answer: 3, explain: 'Overflow is silent. Use Long when numbers can get that large.' },
    { q: 'Which line compiles?', options: ['<code>val d: Double = 3</code>', '<code>val l: Long = 3.toInt()</code>', '<code>val d: Double = 3.toDouble()</code>', '<code>val i: Int = 3.0</code>'], answer: 2, explain: 'Conversions between number types are always written out.' },
    { q: 'What is <code>7.9.toInt()</code>?', options: ['8', '7', '7.0', 'An error'], answer: 1, explain: 'toInt cuts off the decimals. Use roundToInt to round.' },
    { q: 'How should a shop store prices?', options: ['As Double', 'As Float', 'As whole cents in an Int or Long', 'As text'], answer: 2, explain: 'Double cannot store most decimal amounts exactly, and the errors add up.' }
  ]
});
