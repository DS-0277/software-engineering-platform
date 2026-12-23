window.LESSONS.push({
  id: 'sequences',
  title: 'Sequences',
  summary: 'Lazy pipelines: another order of work, endless series, and when they pay off.',
  sections: [
    {
      heading: 'Step by step or one by one',
      html: `
        <p>On a list, every step finishes before the next one starts: all elements are filtered into a new list, then all are mapped into another. A <b>sequence</b> does it the other way around. It takes one element through all the steps, then the next. No lists in between.</p>`,
      examples: [
        { caption: 'Compare the order of the lines.', code: kt`
fun main() {
    println("--- list")
    listOf(1, 2, 3)
        .filter { print("filter $it  "); it != 2 }
        .map { print("map $it  "); it * 10 }
        .also { println(it) }

    println("--- sequence")
    listOf(1, 2, 3).asSequence()
        .filter { print("filter $it  "); it != 2 }
        .map { print("map $it  "); it * 10 }
        .toList()
        .also { println(it) }
}` }
      ]
    },
    {
      heading: 'Nothing happens until you ask',
      html: `
        <p>Steps such as <code>filter</code> and <code>map</code> on a sequence do no work. They only note what to do. The work starts with a <b>terminal</b> operation, one that needs a result: <code>toList</code>, <code>first</code>, <code>sum</code>, <code>forEach</code>. And it stops as soon as the answer is known.</p>`,
      examples: [
        { code: kt`
fun main() {
    var checked = 0
    val plan = (1..1_000_000).asSequence()
        .map { it * 2 }
        .filter { checked++; it % 7 == 0 }
    println("planned, checked $checked")
    println(plan.first())
    println("checked $checked")
}` }
      ],
      tip: 'Forgot the terminal operation? Then nothing happens at all, and there is no error.'
    },
    {
      heading: 'Making sequences',
      html: `
        <p><code>generateSequence</code> starts with a value and calculates the next from the last. It ends when the lambda gives null, or never. With <code>sequence { yield(x) }</code> you write any code you like and hand out values as you go. Endless sequences are fine as long as somebody takes only a part.</p>`,
      examples: [
        { code: kt`
fun main() {
    println(generateSequence(1) { it * 2 }.takeWhile { it < 100 }.toList())
    println(generateSequence(20) { if (it > 5) it - 5 else null }.toList())

    val opening = sequence {
        yield("Mon")
        println("(thinking about the weekend)")
        yieldAll(listOf("Sat", "Sun"))
    }
    println(opening.first())
    println(opening.toList())
}` }
      ]
    },
    {
      heading: 'When do they pay off?',
      html: `
        <table class="tbl">
          <tr><th>Use a sequence when</th><th>Stay with a list when</th></tr>
          <tr><td>there are many elements <b>and</b> several steps</td><td>the collection is small</td></tr>
          <tr><td>you need only the first few results</td><td>there is only one step</td></tr>
          <tr><td>the data has no end, or is read line by line</td><td>you need <code>size</code> or positions, or use the result several times</td></tr>
        </table>
        <p>Some steps, <code>sorted</code> for example, must see all elements first. They collect them in between, and part of the advantage is gone. And some sequences can be gone through only once.</p>`,
      examples: [
        { code: kt`
fun main() {
    val primes = generateSequence(2) { it + 1 }
        .filter { n -> (2..<n).takeWhile { it * it <= n }.none { n % it == 0 } }
    println(primes.take(10).toList())
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'sq-powers',
      title: 'Doubling until it is enough',
      instructions: '<p>A coin is doubled every day, starting with 1 on day 1. Complete <code>daysUntil(goal: Int)</code> with <code>generateSequence</code>: on which day is there at least <code>goal</code>?</p>',
      starter: kt`
fun daysUntil(goal: Int): Int {
    return 0
}

fun main() {
    println(daysUntil(100))
}`,
      hint: 'generateSequence(1) { it * 2 }.indexOfFirst { it >= goal } + 1',
      solution: kt`
fun daysUntil(goal: Int): Int = generateSequence(1) { it * 2 }.indexOfFirst { it >= goal } + 1

fun main() {
    println(daysUntil(100))
}`,
      tests: kt`
test("100") { assertEquals(8, daysUntil(100)) }
test("1 on the first day") { assertEquals(1, daysUntil(1)) }
test("exactly 16") { assertEquals(5, daysUntil(16)) }
test("uses a sequence") { assertTrue("generateSequence" in source, "Use generateSequence.") }`
    },
    {
      id: 'sq-lazy',
      title: 'Stop early',
      instructions: '<p><code>firstOpen</code> asks <b>every</b> shop, although it needs only the first that is open. <code>isOpen</code> is slow. Change one thing, so that it stops at the first open shop.</p>',
      starter: kt`
var asked = 0
fun isOpen(shop: String): Boolean { asked++; return shop.length > 3 }

fun firstOpen(shops: List<String>): String? =
    shops.map { it to isOpen(it) }
        .filter { (_, open) -> open }
        .map { (shop, _) -> shop }
        .firstOrNull()

fun main() {
    println(firstOpen(listOf("Bo", "Café", "Market", "Books")))
    println(asked)
}`,
      hint: 'asSequence() at the start is enough.',
      solution: kt`
var asked = 0
fun isOpen(shop: String): Boolean { asked++; return shop.length > 3 }

fun firstOpen(shops: List<String>): String? =
    shops.asSequence()
        .map { it to isOpen(it) }
        .filter { (_, open) -> open }
        .map { (shop, _) -> shop }
        .firstOrNull()

fun main() {
    println(firstOpen(listOf("Bo", "Café", "Market", "Books")))
    println(asked)
}`,
      tests: kt`
test("the right shop") { assertEquals("Café", firstOpen(listOf("Bo", "Café", "Market", "Books"))) }
test("asks only two shops") { asked = 0; firstOpen(listOf("Bo", "Café", "Market", "Books")); assertEquals(2, asked) }
test("none open") { assertEquals(null, firstOpen(listOf("Bo"))) }`
    }
  ],
  quiz: [
    { q: 'When does <code>seq.map { println(it) }</code> print?', options: ['At once', 'When a terminal operation asks for elements', 'At the end of the program', 'Never, map cannot print'], answer: 1, explain: 'Without one it only describes the work.' },
    { q: 'In which order does a sequence work?', options: ['All elements through step 1, then step 2', 'Each element through all steps, then the next element', 'Backwards', 'In parallel'], answer: 1, explain: 'So no lists are created between the steps.' },
    { q: 'Which of these is a terminal operation?', options: ['filter', 'map', 'first', 'take'], answer: 2, explain: 'It needs a real element, so the work has to start.' },
    { q: 'A list has 5 elements and one map step. List or sequence?', options: ['Sequence, always', 'List: simpler, and even a little faster', 'It does not compile with a list', 'Array'], answer: 1, explain: 'Sequences have a small cost per step, which pays off only with many elements.' }
  ]
});
