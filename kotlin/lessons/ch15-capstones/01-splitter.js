window.LESSONS.push({
  id: 'cap-splitter',
  title: 'Expense Splitter',
  summary: 'Three friends, a weekend and many receipts: who owes whom how much? Functions, collections and null safety.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>A group of friends travels together. Sometimes Ada pays, sometimes Ben. At the end, a few payments should settle everything. The program reads lines like these and prints who pays whom:</p>
        <p>In every capstone, the exercises are the <b>milestones</b>. Solve them in order. The project at the end puts them together. You may copy your own code from the milestones, and you should.</p>`,
      examples: [
        { noRun: true, lang: 'text', caption: 'Input and output', code: `
Ada 90.00 hotel: Ada, Ben, Cleo
Ben 30.00 dinner: Ada, Ben
Cleo 9.00 coffee: Ada, Ben, Cleo

Cleo pays Ada 24.00
Ben pays Ada 18.00` }
      ]
    },
    {
      heading: 'Money is a whole number',
      html: `
        <p>Never count money with <code>Double</code>: 0.1 + 0.2 is not 0.3. We count in <b>cents</b>, with <code>Int</code>, and turn it into text only at the very end.</p>
        <p>Then there is the cent that cannot be divided. 10.00 for three people is 3.34, 3.33 and 3.33. If you simply divide, a cent disappears with each receipt. So the rest is handed out, one cent each, from the first person on.</p>`,
      examples: [
        { code: kt`
fun main() {
    println(0.1 + 0.2)
    println(10.0 / 3)
    val cents = 1000
    println("each \${cents / 3}, left over \${cents % 3}")
}` }
      ]
    },
    {
      heading: 'Balances: the whole truth in one map',
      html: `
        <p>We do not remember who owes whom for which coffee. One number for each person is enough: what they have <b>paid</b> minus what they have <b>used</b>. A positive balance: gets money back. A negative one: has to pay. All balances together are always 0. That is a good check.</p>`,
      examples: [
        { code: kt`
fun main() {
    // Ada pays 900 for Ada, Ben and Cleo
    val balance = mutableMapOf<String, Int>()
    balance.merge("Ada", 900)
    for (name in listOf("Ada", "Ben", "Cleo")) balance.merge(name, -300)
    println(balance)
    println("sum: \${balance.values.sum()}")
}

fun MutableMap<String, Int>.merge(name: String, cents: Int) {
    this[name] = (this[name] ?: 0) + cents
}` }
      ]
    },
    {
      heading: 'Settling: the largest first',
      html: `
        <p>Take the person who owes most and the person who gets most. One pays the other the smaller of the two amounts. Now at least one of them is at 0. Repeat until nobody is left. With n people this needs at most n − 1 payments.</p>
        <p>What if two owe the same? Then the program needs a rule, or its result would depend on chance. Ours: by name.</p>`,
      tip: 'Before you write the project, take a sheet of paper and play the example from the top once by hand. The balances are Ada +42, Ben −18 and Cleo −24.'
    }
  ],
  exercises: [
    {
      id: 'sp-share',
      title: 'Milestone 1: share out the cents',
      instructions: '<p>Write <code>share(cents, people)</code>, which gives a map from name to share. The rest goes to the first people in the list, one cent each. If the list is empty, throw an <code>IllegalArgumentException</code>.</p>',
      starter: kt`
fun share(cents: Int, people: List<String>): Map<String, Int> = emptyMap()

fun main() {
    println(share(1000, listOf("Ada", "Ben", "Cleo")))
}`,
      hint: 'val base = cents / people.size, val rest = cents % people.size. people.withIndex().associate { (i, name) -> name to base + if (i < rest) 1 else 0 }',
      solution: kt`
fun share(cents: Int, people: List<String>): Map<String, Int> {
    require(people.isNotEmpty()) { "nobody to share with" }
    val base = cents / people.size
    val rest = cents % people.size
    return people.withIndex().associate { (i, name) -> name to base + (if (i < rest) 1 else 0) }
}

fun main() {
    println(share(1000, listOf("Ada", "Ben", "Cleo")))
}`,
      tests: kt`
test("even") { assertEquals(mapOf("a" to 50, "b" to 50), share(100, listOf("a", "b"))) }
test("with a rest") { assertEquals(mapOf("a" to 334, "b" to 333, "c" to 333), share(1000, listOf("a", "b", "c"))); assertEquals(mapOf("a" to 1, "b" to 1, "c" to 0), share(2, listOf("a", "b", "c"))) }
test("no cent is lost") { for (n in 1..7) assertEquals(1001, share(1001, List(n) { "p" + it }).values.sum()) }
test("nobody") { assertThrows<IllegalArgumentException> { share(5, emptyList()) } }`
    },
    {
      id: 'sp-settle',
      title: 'Milestone 2: settle the balances',
      instructions: '<p>Write <code>settle(balances)</code>, which gives a list of <code>Payment(from, to, cents)</code>. Always take the person with the <b>lowest</b> and the one with the <b>highest</b> balance. If several are equal, the first by name.</p>',
      starter: kt`
data class Payment(val from: String, val to: String, val cents: Int)

fun settle(balances: Map<String, Int>): List<Payment> = emptyList()

fun main() {
    settle(mapOf("Ada" to 4200, "Ben" to -1800, "Cleo" to -2400)).forEach { println(it) }
}`,
      hint: 'Copy into a sorted mutable map: balances.toList().sortedBy { it.first }.toMap().toMutableMap(). While any value is not 0: minByOrNull and maxByOrNull give the first of several equal ones.',
      solution: kt`
data class Payment(val from: String, val to: String, val cents: Int)

fun settle(balances: Map<String, Int>): List<Payment> {
    val open = balances.toList().sortedBy { it.first }.toMap().toMutableMap()
    return buildList {
        while (open.values.any { it != 0 }) {
            val from = open.minBy { it.value }
            val to = open.maxBy { it.value }
            val cents = minOf(-from.value, to.value)
            check(cents > 0) { "the balances do not add up to 0" }
            add(Payment(from.key, to.key, cents))
            open[from.key] = open.getValue(from.key) + cents
            open[to.key] = open.getValue(to.key) - cents
        }
    }
}

fun main() {
    settle(mapOf("Ada" to 4200, "Ben" to -1800, "Cleo" to -2400)).forEach { println(it) }
}`,
      tests: kt`
test("the example") { assertEquals(listOf(Payment("Cleo", "Ada", 2400), Payment("Ben", "Ada", 1800)), settle(mapOf("Ada" to 4200, "Ben" to -1800, "Cleo" to -2400))) }
test("nothing to do") { assertEquals(emptyList<Payment>(), settle(mapOf("a" to 0, "b" to 0))); assertEquals(emptyList<Payment>(), settle(emptyMap())) }
test("equal ones by name") { assertEquals(listOf(Payment("a", "d", 5), Payment("b", "c", 3), Payment("b", "d", 2)), settle(mapOf("b" to -5, "a" to -5, "d" to 7, "c" to 3))) }
test("at most n - 1 payments") { val b = mapOf("a" to -10, "b" to -20, "c" to -30, "d" to 25, "e" to 35); assertTrue(settle(b).size <= 4) }`
    }
  ],
  quiz: [
    { q: 'Why do we count in cents with <code>Int</code>?', options: ['It is shorter', '<code>Double</code> cannot store most amounts exactly', '<code>Double</code> is too small', 'For the output'], answer: 1, explain: '0.1 has no exact binary form.' },
    { q: 'What must the sum of all balances be?', options: ['The total of all receipts', '0', 'Positive', 'It depends'], answer: 1, explain: 'Every cent that somebody paid was used by somebody.' },
    { q: 'Why does the program need a rule for equal balances?', options: ['To be faster', 'So that the same input always gives the same output', 'The compiler asks for it', 'To save payments'], answer: 1, explain: 'Otherwise it could not even be tested.' },
    { q: 'A line of the input makes no sense. What is best for the user?', options: ['Ignore it silently', 'Say which line is wrong, and why', 'Stop with a stack trace', 'Guess the amount'], answer: 1, explain: 'With money, silent mistakes are the worst ones.' }
  ],
  project: {
    id: 'sp-project',
    title: 'Capstone: The expense splitter',
    instructions: `<p>Write <code>split(text)</code>. It takes the whole input and returns the whole output.</p>
      <ol>
        <li>A line: <code>Ada 90.00 hotel: Ada, Ben, Cleo</code>. That is the payer, the amount, a description of any length, a colon, and the names. Skip empty lines.</li>
        <li>Amounts: <code>90</code>, <code>90.5</code> and <code>90.50</code> are allowed. Turn them into cents <b>without</b> <code>Double</code>.</li>
        <li>Share out as in milestone 1 (in the order of the line), and settle as in milestone 2.</li>
        <li>Output: one line for each payment, such as <code>Cleo pays Ada 24.00</code>. If nobody owes anything: <code>all settled</code>.</li>
        <li>For a line that makes no sense, throw an <code>IllegalArgumentException</code> with the message <code>line 3: cannot read "..."</code>, with the line as it stands. Empty lines count.</li>
      </ol>`,
    starter: kt`
fun split(text: String): String {
    return "all settled"
}

fun main() {
    println(split("""
        Ada 90.00 hotel: Ada, Ben, Cleo
        Ben 30.00 dinner: Ada, Ben
        Cleo 9.00 coffee: Ada, Ben, Cleo
    """.trimIndent()))
}`,
    hint: 'A regular expression reads the line: Regex("""(\\w+) (\\d+)(?:\\.(\\d{1,2}))? .*: (.+)"""). The cents: group 3, or "", padEnd(2, \'0\'). matchEntire returns null if the line does not fit.',
    solution: kt`
data class Expense(val payer: String, val cents: Int, val people: List<String>)
data class Payment(val from: String, val to: String, val cents: Int)

private val LINE = Regex("""(\w+) (\d+)(?:\.(\d{1,2}))? (.*): (.+)""")

fun parse(number: Int, line: String): Expense {
    val match = LINE.matchEntire(line.trim())
        ?: throw IllegalArgumentException("line $number: cannot read \"$line\"")
    val (payer, whole, fraction, _, names) = match.destructured
    val cents = whole.toInt() * 100 + fraction.padEnd(2, '0').toInt()
    return Expense(payer, cents, names.split(",").map { it.trim() })
}

fun share(cents: Int, people: List<String>): Map<String, Int> {
    val base = cents / people.size
    val rest = cents % people.size
    return people.withIndex().associate { (i, name) -> name to base + (if (i < rest) 1 else 0) }
}

fun balances(expenses: List<Expense>): Map<String, Int> {
    val result = mutableMapOf<String, Int>()
    fun change(name: String, cents: Int) { result[name] = (result[name] ?: 0) + cents }
    for (expense in expenses) {
        change(expense.payer, expense.cents)
        for ((name, cents) in share(expense.cents, expense.people)) change(name, -cents)
    }
    return result
}

fun settle(balances: Map<String, Int>): List<Payment> {
    val open = balances.toList().sortedBy { it.first }.toMap().toMutableMap()
    return buildList {
        while (open.values.any { it != 0 }) {
            val from = open.minBy { it.value }
            val to = open.maxBy { it.value }
            val cents = minOf(-from.value, to.value)
            add(Payment(from.key, to.key, cents))
            open[from.key] = open.getValue(from.key) + cents
            open[to.key] = open.getValue(to.key) - cents
        }
    }
}

fun Int.asMoney() = "\${this / 100}.\${(this % 100).toString().padStart(2, '0')}"

fun split(text: String): String {
    val expenses = text.lines().mapIndexedNotNull { i, line ->
        if (line.isBlank()) null else parse(i + 1, line)
    }
    return settle(balances(expenses))
        .joinToString("\n") { "\${it.from} pays \${it.to} \${it.cents.asMoney()}" }
        .ifEmpty { "all settled" }
}

fun main() {
    println(split("""
        Ada 90.00 hotel: Ada, Ben, Cleo
        Ben 30.00 dinner: Ada, Ben
        Cleo 9.00 coffee: Ada, Ben, Cleo
    """.trimIndent()))
}`,
    tests: kt`
test("the example") { assertEquals("Cleo pays Ada 24.00\nBen pays Ada 18.00", split("Ada 90.00 hotel: Ada, Ben, Cleo\nBen 30.00 dinner: Ada, Ben\nCleo 9.00 coffee: Ada, Ben, Cleo")) }
test("all forms of amounts") { assertEquals("Ben pays Ada 1.05", split("Ada 1 a: Ben\n\nAda 0.05 b: Ben")); assertEquals("Ben pays Ada 2.50", split("Ada 2.5 a: Ben")) }
test("no cent is lost") { assertEquals("Ben pays Ada 3.33\nCleo pays Ada 3.33", split("Ada 10.00 tea: Ada, Ben, Cleo")) }
test("a payer who did not take part, and a long description") { assertEquals("Ben pays Dan 4.00", split("Dan 4 taxi to the old town: Ben")) }
test("settled") { assertEquals("all settled", split("")); assertEquals("all settled", split("Ada 5 a: Ben\nBen 5 b: Ada")) }
test("a wrong line") { assertEquals("line 3: cannot read \"Ben paid something\"", assertThrows<IllegalArgumentException> { split("Ada 5 a: Ben\n\nBen paid something") }.message); assertThrows<IllegalArgumentException> { split("Ada 5.123 a: Ben") } }`
  }
});
