window.LESSONS.push({
  id: 'aggregating',
  title: 'Grouping and Aggregating',
  summary: 'From many elements to a map or a single value: groupBy, associate, sumOf and fold.',
  sections: [
    {
      heading: 'Sums and the like',
      html: `
        <p>For numbers there are <code>sum()</code>, <code>average()</code>, <code>max()</code> and <code>min()</code>. With <code>sumOf { }</code> you say what to add up. On an empty list <code>max()</code> throws, <code>maxOrNull()</code> gives null and <code>average()</code> gives <code>NaN</code>.</p>`,
      examples: [
        { code: kt`
data class Line(val item: String, val count: Int, val price: Int)

fun main() {
    val cart = listOf(Line("tea", 2, 3), Line("cake", 1, 5))
    println(cart.sumOf { it.count * it.price })
    println(cart.map { it.price }.average())
    println(emptyList<Int>().maxOrNull())
    println(emptyList<Int>().average())
}` }
      ]
    },
    {
      heading: 'groupBy: one list per key',
      html: `
        <p><code>groupBy</code> sorts elements into drawers. You say which drawer, and get a map from the key to a list. A second lambda chooses what goes into the drawer.</p>
        <p>If you only need the numbers, <code>groupingBy { }.eachCount()</code> counts without building the lists.</p>`,
      examples: [
        { code: kt`
data class Sale(val item: String, val day: String, val amount: Int)

fun main() {
    val sales = listOf(Sale("tea", "Mon", 3), Sale("cake", "Mon", 5), Sale("tea", "Tue", 4))
    println(sales.groupBy { it.day }.mapValues { (_, list) -> list.sumOf { it.amount } })
    println(sales.groupBy({ it.item }, { it.amount }))
    println(sales.groupingBy { it.item }.eachCount())
}` }
      ]
    },
    {
      heading: 'associate: one value per key',
      html: `
        <p>When each key belongs to exactly <b>one</b> element, you want a map without lists.</p>
        <ul>
          <li><code>associateBy { it.id }</code>: the lambda gives the <b>key</b>, the element is the value.</li>
          <li><code>associateWith { it.length }</code>: the element is the key, the lambda gives the <b>value</b>.</li>
          <li><code>associate { a to b }</code>: you give both.</li>
        </ul>
        <p>If a key appears twice, the <b>last</b> one wins, without a word.</p>`,
      examples: [
        { code: kt`
data class User(val id: Int, val name: String)

fun main() {
    val users = listOf(User(1, "Ada"), User(2, "Ben"), User(1, "Cleo"))
    val byId = users.associateBy { it.id }
    println(byId[1])
    println(byId.size)
    println(listOf("tea", "latte").associateWith { it.length })
    println(users.associate { it.name to it.id })
}` }
      ]
    },
    {
      heading: 'fold: carry something along',
      html: `
        <p><code>fold</code> is the general tool behind all of them. It starts with a value and updates it with every element. <code>reduce</code> does the same but starts with the first element, so it fails on an empty list. <code>runningFold</code> shows all the steps in between.</p>`,
      examples: [
        { code: kt`
fun main() {
    val changes = listOf(50, -20, 5)
    println(changes.fold(100) { balance, change -> balance + change })
    println(changes.runningFold(100) { balance, change -> balance + change })

    val longest = listOf("tea", "latte", "mocha").reduce { best, word ->
        if (word.length > best.length) word else best
    }
    println(longest)
}` }
      ],
      tip: 'If a named function exists, use it. <code>sumOf</code> and <code>maxByOrNull</code> tell the reader more than a <code>fold</code> that does the same.'
    }
  ],
  exercises: [
    {
      id: 'ag-average',
      title: 'Average per subject',
      instructions: '<p>Complete <code>averages</code>: a map from each subject to the average of its marks.</p>',
      starter: kt`
data class Mark(val subject: String, val points: Int)

fun averages(marks: List<Mark>): Map<String, Double> {
    return emptyMap()
}

fun main() {
    println(averages(listOf(Mark("art", 10), Mark("art", 7), Mark("math", 9))))
}`,
      hint: 'groupBy({ it.subject }, { it.points }).mapValues { ... }',
      solution: kt`
data class Mark(val subject: String, val points: Int)

fun averages(marks: List<Mark>): Map<String, Double> =
    marks.groupBy({ it.subject }, { it.points }).mapValues { (_, points) -> points.average() }

fun main() {
    println(averages(listOf(Mark("art", 10), Mark("art", 7), Mark("math", 9))))
}`,
      tests: kt`
test("two subjects") { assertEquals(mapOf("art" to 8.5, "math" to 9.0), averages(listOf(Mark("art", 10), Mark("art", 7), Mark("math", 9)))) }
test("no marks") { assertEquals(emptyMap<String, Double>(), averages(emptyList())) }`
    },
    {
      id: 'ag-first',
      title: 'Keep the first',
      instructions: '<p><code>associateBy</code> keeps the last element for a double key. Write <code>firstById</code>, which keeps the <b>first</b>.</p>',
      starter: kt`
data class User(val id: Int, val name: String)

fun firstById(users: List<User>): Map<Int, User> = users.associateBy { it.id }

fun main() {
    println(firstById(listOf(User(1, "Ada"), User(1, "Cleo"))))
}`,
      hint: 'distinctBy { it.id } keeps the first of each. Then associateBy.',
      solution: kt`
data class User(val id: Int, val name: String)

fun firstById(users: List<User>): Map<Int, User> = users.distinctBy { it.id }.associateBy { it.id }

fun main() {
    println(firstById(listOf(User(1, "Ada"), User(1, "Cleo"))))
}`,
      tests: kt`
test("the first stays") { assertEquals("Ada", firstById(listOf(User(1, "Ada"), User(1, "Cleo")))[1]?.name) }
test("others are kept") { assertEquals(setOf(1, 2), firstById(listOf(User(1, "Ada"), User(2, "Ben"), User(1, "Cleo"))).keys) }`
    },
    {
      id: 'ag-fold',
      title: 'An account with a limit',
      instructions: '<p>Complete <code>balance</code> with <code>fold</code>: start at 0 and apply all changes, but <b>skip</b> any that would take the balance below 0.</p>',
      starter: kt`
fun balance(changes: List<Int>): Int = changes.sum()

fun main() {
    println(balance(listOf(50, -80, -20)))
}`,
      hint: 'fold(0) { b, change -> if (b + change < 0) b else b + change }',
      solution: kt`
fun balance(changes: List<Int>): Int =
    changes.fold(0) { b, change -> if (b + change < 0) b else b + change }

fun main() {
    println(balance(listOf(50, -80, -20)))
}`,
      tests: kt`
test("one is skipped") { assertEquals(30, balance(listOf(50, -80, -20))) }
test("exactly zero is fine") { assertEquals(0, balance(listOf(5, -5))) }
test("nothing") { assertEquals(0, balance(emptyList())) }`
    }
  ],
  quiz: [
    { q: 'What is the type of <code>words.groupBy { it.length }</code>?', options: ['Map&lt;Int, String&gt;', 'Map&lt;Int, List&lt;String&gt;&gt;', 'List&lt;Int&gt;', 'Map&lt;String, Int&gt;'], answer: 1, explain: 'One list for each length.' },
    { q: '<code>associateBy</code> meets the same key twice. What happens?', options: ['An exception', 'The first wins', 'The last wins', 'Both are kept in a list'], answer: 2, explain: 'Silently. Use groupBy if you want to keep all.' },
    { q: 'Why can <code>reduce</code> throw where <code>fold</code> does not?', options: ['It is slower', 'It has no start value, so an empty list leaves it with nothing', 'It works only on Int', 'It changes the list'], answer: 1, explain: 'There is also reduceOrNull.' },
    { q: 'You want a map from each word to its length. Which one?', options: ['associateBy', 'associateWith', 'groupBy', 'zip'], answer: 1, explain: 'The element is the key, the lambda gives the value.' }
  ]
});
