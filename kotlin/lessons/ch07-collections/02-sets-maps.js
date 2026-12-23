window.LESSONS.push({
  id: 'sets-maps',
  title: 'Sets and Maps',
  summary: 'Collections without duplicates, and collections that find a value by its key.',
  sections: [
    {
      heading: 'Set: each thing once',
      html: `
        <p>A <code>Set</code> contains every element at most once, and answers "is it in there?" quickly, however large it is. Kotlin's normal sets keep the order in which you added things.</p>
        <p>Sets can be combined: <code>union</code>, <code>intersect</code> (in both) and <code>subtract</code>.</p>`,
      examples: [
        { code: kt`
fun main() {
    val guests = mutableSetOf("Ada", "Ben")
    println(guests.add("Ada"))       // already there
    println(guests.add("Cleo"))
    println(guests)

    val vegan = setOf("Ben", "Dan")
    println(guests intersect vegan)
    println(guests - vegan)
    println(listOf(3, 1, 3, 2).toSet())
}` }
      ]
    },
    {
      heading: 'Map: find by key',
      html: `
        <p>A <code>Map</code> connects keys with values. Create one with <code>to</code> pairs. Reading with <code>[ ]</code> gives null for an unknown key. That is why the result has a question mark.</p>`,
      examples: [
        { code: kt`
fun main() {
    val prices = mutableMapOf("tea" to 2, "latte" to 4)
    prices["cake"] = 5
    prices["tea"] = 3
    println(prices["tea"])
    println(prices["juice"])
    println("cake" in prices)
    prices.remove("latte")

    for ((name, price) in prices) println("$name: $price")
    println(prices.keys + prices.values)
}` }
      ]
    },
    {
      heading: 'Missing keys, five ways',
      html: `
        <table class="tbl">
          <tr><th>Write</th><th>For an unknown key</th></tr>
          <tr><td><code>map[key]</code></td><td>gives null</td></tr>
          <tr><td><code>map.getValue(key)</code></td><td>throws, with the key in the message</td></tr>
          <tr><td><code>map.getOrDefault(key, 0)</code></td><td>gives 0</td></tr>
          <tr><td><code>map.getOrElse(key) { ... }</code></td><td>calculates a value, does not store it</td></tr>
          <tr><td><code>map.getOrPut(key) { ... }</code></td><td>calculates a value <b>and stores it</b></td></tr>
        </table>`,
      examples: [
        { caption: 'getOrPut is made for grouping by hand.', code: kt`
fun main() {
    val tables = mutableMapOf<Int, MutableList<String>>()
    for ((table, guest) in listOf(1 to "Ada", 2 to "Ben", 1 to "Cleo")) {
        tables.getOrPut(table) { mutableListOf() }.add(guest)
    }
    println(tables)

    val counts = mutableMapOf<Char, Int>()
    for (c in "mocha macchiato") counts[c] = (counts[c] ?: 0) + 1
    println(counts['c'])
}` }
      ]
    },
    {
      heading: 'Order, and changing whole maps',
      html: `
        <p>Maps keep insertion order as well. For keys in order use <code>toSortedMap()</code> on the JVM, or sort the entries. <code>filterValues</code>, <code>filterKeys</code>, <code>mapValues</code> and <code>mapKeys</code> build a new map from an old one.</p>`,
      examples: [
        { code: kt`
fun main() {
    val stock = mapOf("tea" to 12, "milk" to 0, "cake" to 3)
    println(stock.filterValues { it > 0 })
    println(stock.mapValues { (_, n) -> n * 2 })
    println(stock.entries.sortedByDescending { it.value }.map { it.key })
    println(stock + ("jam" to 1) - "milk")
    println(stock.toList().first())
}` }
      ],
      tip: 'Keys should be things that do not change: text, numbers, enums, data classes with <code>val</code>. If a key changes while it is in the map, it cannot be found again.'
    }
  ],
  exercises: [
    {
      id: 'sm-count',
      title: 'Count the words',
      instructions: '<p>Complete <code>countWords</code>. It returns a map from each word (in lower case) to how often it occurs. Words are separated by spaces.</p>',
      starter: kt`
fun countWords(text: String): Map<String, Int> {
    return emptyMap()
}

fun main() {
    println(countWords("Tea or tea or coffee"))
}`,
      hint: 'Loop over text.lowercase().split(" ") and add 1 to (counts[word] ?: 0).',
      solution: kt`
fun countWords(text: String): Map<String, Int> {
    val counts = mutableMapOf<String, Int>()
    for (word in text.lowercase().split(" ")) counts[word] = (counts[word] ?: 0) + 1
    return counts
}

fun main() {
    println(countWords("Tea or tea or coffee"))
}`,
      tests: kt`
test("counts") { assertEquals(mapOf("tea" to 2, "or" to 2, "coffee" to 1), countWords("Tea or tea or coffee")) }
test("one word") { assertEquals(mapOf("tea" to 1), countWords("TEA")) }`
    },
    {
      id: 'sm-allergy',
      title: 'What can we serve?',
      instructions: '<p>Complete <code>safe</code>. <code>recipes</code> maps a dish to its ingredients. Return the names of the dishes that contain none of the <code>allergies</code>, in the same order.</p>',
      starter: kt`
fun safe(recipes: Map<String, Set<String>>, allergies: Set<String>): List<String> {
    return recipes.keys.toList()
}

fun main() {
    val recipes = mapOf("pesto" to setOf("basil", "nuts"), "salad" to setOf("tomato", "basil"))
    println(safe(recipes, setOf("nuts")))
}`,
      hint: 'recipes.filterValues { (it intersect allergies).isEmpty() }.keys.toList()',
      solution: kt`
fun safe(recipes: Map<String, Set<String>>, allergies: Set<String>): List<String> =
    recipes.filterValues { (it intersect allergies).isEmpty() }.keys.toList()

fun main() {
    val recipes = mapOf("pesto" to setOf("basil", "nuts"), "salad" to setOf("tomato", "basil"))
    println(safe(recipes, setOf("nuts")))
}`,
      tests: kt`
val r = mapOf("pesto" to setOf("basil", "nuts"), "salad" to setOf("tomato", "basil"), "bread" to setOf("flour"))
test("nuts") { assertEquals(listOf("salad", "bread"), safe(r, setOf("nuts"))) }
test("two allergies") { assertEquals(listOf("bread"), safe(r, setOf("nuts", "tomato"))) }
test("none") { assertEquals(3, safe(r, emptySet()).size) }`
    },
    {
      id: 'sm-cache',
      title: 'Remember the answers',
      instructions: '<p>Write a class <code>Cache(private val load: (String) -> Int)</code> with <code>get(key: String): Int</code>. It calls <code>load</code> only the first time a key is asked for.</p>',
      starter: kt`
class Cache(private val load: (String) -> Int) {
    fun get(key: String): Int = load(key)
}

fun main() {
    val cache = Cache { println("loading $it"); it.length }
    println(cache.get("tea"))
    println(cache.get("tea"))
}`,
      hint: 'A private mutableMapOf<String, Int>() and getOrPut(key) { load(key) }.',
      solution: kt`
class Cache(private val load: (String) -> Int) {
    private val known = mutableMapOf<String, Int>()
    fun get(key: String): Int = known.getOrPut(key) { load(key) }
}

fun main() {
    val cache = Cache { println("loading $it"); it.length }
    println(cache.get("tea"))
    println(cache.get("tea"))
}`,
      tests: kt`
var calls = 0
val cache = Cache { calls++; it.length }
test("right answers") { assertEquals(3, cache.get("tea")); assertEquals(5, cache.get("latte")) }
test("each key is loaded once") { cache.get("tea"); cache.get("latte"); assertEquals(2, calls) }`
    }
  ],
  quiz: [
    { q: 'What does <code>set.add(x)</code> return if x is already in the set?', options: ['true', 'false', 'null', 'An exception'], answer: 1, explain: 'false means: nothing changed.' },
    { q: 'What is the type of <code>map["tea"]</code> for a <code>Map&lt;String, Int&gt;</code>?', options: ['Int', 'Int?', 'String', 'Any'], answer: 1, explain: 'The key may be missing.' },
    { q: 'What does <code>getOrPut</code> do that <code>getOrElse</code> does not?', options: ['It throws', 'It stores the new value in the map', 'It sorts the map', 'It removes the key'], answer: 1, explain: 'So the next read finds it.' },
    { q: 'In which order does a loop go through a map made with <code>mapOf</code>?', options: ['Random', 'Alphabetical', 'The order the pairs were added', 'By value'], answer: 2, explain: 'Kotlin\'s standard maps and sets remember insertion order.' }
  ]
});
