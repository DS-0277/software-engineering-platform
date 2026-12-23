window.LESSONS.push({
  id: 'building-collections',
  title: 'Building Collections',
  summary: 'buildList and its family, spreading, converting, and a look at the coming bracket literals.',
  sections: [
    {
      heading: 'buildList',
      html: `
        <p>When a list depends on conditions, you do not have to keep a <code>MutableList</code> around. Inside <code>buildList { }</code> it is mutable. What comes out is read-only. There are also <code>buildSet</code>, <code>buildMap</code> and <code>buildString</code>.</p>`,
      examples: [
        { code: kt`
fun toppings(vegan: Boolean, hungry: Boolean): List<String> = buildList {
    add("tomato")
    if (!vegan) add("cheese")
    if (hungry) addAll(listOf("beans", "rice"))
}

fun main() {
    println(toppings(vegan = true, hungry = true))

    val squares = buildMap {
        for (n in 1..3) put(n, n * n)
    }
    println(squares)
}` }
      ]
    },
    {
      heading: 'From a formula',
      html: `
        <p><code>List(5) { i -> ... }</code> makes a list from positions, <code>(1..5).map { }</code> from a range. <code>listOfNotNull</code> leaves out nulls. To repeat one value, ignore the position.</p>`,
      examples: [
        { code: kt`
fun main() {
    println(List(5) { it * it })
    println(List(3) { "-" })
    println(('a'..'e').toList())
    println((0..20 step 5).toList())
    println(listOfNotNull("tea", null, "cake"))
}` }
      ]
    },
    {
      heading: 'Between kinds',
      html: `
        <p>Every collection converts to every other. Note that each <code>to...</code> function makes a <b>copy</b>, while <code>as...</code> functions only give another view of the same data.</p>`,
      examples: [
        { code: kt`
fun main() {
    val list = listOf("tea", "cake", "tea")
    println(list.toSet())
    println(list.toMutableList().apply { add("pie") })
    println(list.size)                       // the copy grew, not the list

    println(mapOf("a" to 1).toList())
    println(listOf("b" to 2).toMap())
    println(listOf(1, 2, 3).joinToString(prefix = "[", postfix = "]", separator = "; "))
}` }
      ]
    },
    {
      heading: 'Bracket literals: coming, but not here yet',
      html: `
        <p>Kotlin 2.5 contains an <b>experimental</b> feature called collection literals: <code>val menu: List&lt;String&gt; = ["tea", "cake"]</code>. It has to be switched on with a compiler option, and it may still change. For real projects, stay with <code>listOf</code>. Inside annotations, brackets have been allowed for years.</p>`,
      examples: [
        { noRun: true, caption: 'Only with -Xcollection-literals:', code: kt`
val menu: List<String> = ["tea", "cake"]
val unique: Set<Int> = [1, 2, 2]
val empty: MutableList<String> = []` }
      ],
      tip: 'Experimental features are fun to try and a burden in a product: every update of the compiler can break your code.'
    }
  ],
  exercises: [
    {
      id: 'bc-build',
      title: 'A packing list',
      instructions: '<p>Complete <code>pack</code> with <code>buildList</code>. Always <code>"passport"</code>. One <code>"shirt 1"</code>, <code>"shirt 2"</code>... for each day. If it is <code>cold</code>, <code>"coat"</code> at the end.</p>',
      starter: kt`
fun pack(days: Int, cold: Boolean): List<String> {
    return listOf("passport")
}

fun main() {
    println(pack(2, cold = true))
}`,
      hint: 'Inside buildList: add("passport"), a for loop over 1..days, and an if.',
      solution: kt`
fun pack(days: Int, cold: Boolean): List<String> = buildList {
    add("passport")
    for (day in 1..days) add("shirt $day")
    if (cold) add("coat")
}

fun main() {
    println(pack(2, cold = true))
}`,
      tests: kt`
test("two cold days") { assertEquals(listOf("passport", "shirt 1", "shirt 2", "coat"), pack(2, true)) }
test("no days") { assertEquals(listOf("passport"), pack(0, false)) }
test("uses buildList") { assertTrue("buildList" in source, "Use buildList.") }`
    },
    {
      id: 'bc-board',
      title: 'A chess board',
      instructions: '<p>Complete <code>board(size: Int)</code>: a list of rows, each a string. Fields alternate between <code>#</code> and <code>.</code>, and the top left is <code>#</code>. For 3 the first row is <code>"#.#"</code>, the second <code>".#."</code>.</p>',
      starter: kt`
fun board(size: Int): List<String> {
    return emptyList()
}

fun main() {
    board(4).forEach(::println)
}`,
      hint: 'List(size) { row -> (0..<size).joinToString("") { col -> if ((row + col) % 2 == 0) "#" else "." } }',
      solution: kt`
fun board(size: Int): List<String> =
    List(size) { row -> (0..<size).joinToString("") { col -> if ((row + col) % 2 == 0) "#" else "." } }

fun main() {
    board(4).forEach(::println)
}`,
      tests: kt`
test("size 3") { assertEquals(listOf("#.#", ".#.", "#.#"), board(3)) }
test("size 1") { assertEquals(listOf("#"), board(1)) }`
    }
  ],
  quiz: [
    { q: 'What is the type of the result of <code>buildList { add(1) }</code>?', options: ['MutableList&lt;Int&gt;', 'List&lt;Int&gt;', 'Array&lt;Int&gt;', 'Unit'], answer: 1, explain: 'It is mutable only inside the block.' },
    { q: 'What does <code>List(3) { it }</code> give?', options: ['[3]', '[0, 1, 2]', '[1, 2, 3]', '[it, it, it]'], answer: 1, explain: 'The lambda gets the position.' },
    { q: 'You change the result of <code>list.toMutableList()</code>. What happens to <code>list</code>?', options: ['It changes too', 'Nothing, it was a copy', 'It becomes mutable', 'An exception'], answer: 1, explain: 'Functions starting with to make a copy.' },
    { q: 'Should you use <code>["tea"]</code> literals in a product today?', options: ['Yes, they are stable', 'No, they are experimental and may change', 'Only for sets', 'Only on Android'], answer: 1, explain: 'listOf does the job in the meantime.' }
  ],
  project: {
    id: 'bc-sales',
    title: 'Project: A sales report',
    instructions: `<p>A café exports its sales as lines: <code>Mon;tea;2;3</code> (day, item, count, price for one). Turn them into a report.</p>
      <ol>
        <li><code>parse(lines: List&lt;String&gt;): List&lt;Sale&gt;</code>: skip lines that do not have four parts or whose numbers are broken.</li>
        <li><code>revenueByDay(sales)</code>: a map from day to the sum of count times price.</li>
        <li><code>bestSeller(sales)</code>: the item with the highest total <b>count</b>, or null.</li>
        <li><code>report(lines)</code>: one line per day in the order of the data, such as <code>Mon: 11</code>, and at the end <code>best: tea</code>. For no valid sales: <code>nothing sold</code>.</li>
      </ol>`,
    starter: kt`
data class Sale(val day: String, val item: String, val count: Int, val price: Int)

fun parse(lines: List<String>): List<Sale> = emptyList()
fun revenueByDay(sales: List<Sale>): Map<String, Int> = emptyMap()
fun bestSeller(sales: List<Sale>): String? = null
fun report(lines: List<String>): String = ""

fun main() {
    println(report(listOf("Mon;tea;2;3", "Mon;cake;1;5", "broken", "Tue;tea;1;3")))
}`,
    hint: 'parse: mapNotNull { line -> val p = line.split(";"); if (p.size != 4) return@mapNotNull null ... }. bestSeller: groupBy the item, sum the counts, maxByOrNull { it.value }?.key.',
    solution: kt`
data class Sale(val day: String, val item: String, val count: Int, val price: Int)

fun parse(lines: List<String>): List<Sale> = lines.mapNotNull { line ->
    val parts = line.split(";")
    if (parts.size != 4) return@mapNotNull null
    val count = parts[2].toIntOrNull() ?: return@mapNotNull null
    val price = parts[3].toIntOrNull() ?: return@mapNotNull null
    Sale(parts[0], parts[1], count, price)
}

fun revenueByDay(sales: List<Sale>): Map<String, Int> =
    sales.groupBy { it.day }.mapValues { (_, list) -> list.sumOf { it.count * it.price } }

fun bestSeller(sales: List<Sale>): String? =
    sales.groupBy { it.item }
        .mapValues { (_, list) -> list.sumOf { it.count } }
        .maxByOrNull { it.value }?.key

fun report(lines: List<String>): String {
    val sales = parse(lines)
    if (sales.isEmpty()) return "nothing sold"
    return buildList {
        for ((day, sum) in revenueByDay(sales)) add("$day: $sum")
        add("best: \${bestSeller(sales)}")
    }.joinToString("\n")
}

fun main() {
    println(report(listOf("Mon;tea;2;3", "Mon;cake;1;5", "broken", "Tue;tea;1;3")))
}`,
    tests: kt`
val lines = listOf("Mon;tea;2;3", "Mon;cake;1;5", "broken", "Tue;tea;x;3", "Tue;tea;1;3")
test("parse skips broken lines") { assertEquals(3, parse(lines).size); assertEquals(Sale("Mon", "tea", 2, 3), parse(lines).first()) }
test("revenue by day") { assertEquals(mapOf("Mon" to 11, "Tue" to 3), revenueByDay(parse(lines))) }
test("best seller by count") { assertEquals("tea", bestSeller(parse(lines))); assertEquals(null, bestSeller(emptyList())) }
test("the report") { assertEquals("Mon: 11\nTue: 3\nbest: tea", report(lines)) }
test("nothing sold") { assertEquals("nothing sold", report(listOf("?"))) }`
  }
});
