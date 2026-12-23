window.LESSONS.push({
  id: 'transforming',
  title: 'Transforming Collections',
  summary: 'filter, map, flatMap, zip and friends: saying what you want instead of how to loop.',
  sections: [
    {
      heading: 'filter and map',
      html: `
        <p><code>filter</code> keeps the elements for which the lambda says <code>true</code>. <code>map</code> turns every element into something else. Both leave the original alone and give a new list, so you can chain them.</p>`,
      examples: [
        { code: kt`
data class Item(val name: String, val price: Int, val vegan: Boolean)

fun main() {
    val menu = listOf(Item("soup", 6, true), Item("steak", 24, false), Item("salad", 9, true))
    val names = menu
        .filter { it.vegan }
        .map { it.name.uppercase() }
    println(names)
    println(menu.filterNot { it.vegan }.size)
    println(menu.partition { it.price < 10 }.second.map { it.name })
}` }
      ],
      tip: '<code>partition</code> gives both halves at once: those that fit and those that do not.'
    },
    {
      heading: 'flatMap: lists inside lists',
      html: `
        <p>If each element leads to a list, <code>map</code> gives a list of lists. <code>flatMap</code> pours them all into one. <code>flatten()</code> does the same when you already have a list of lists.</p>`,
      examples: [
        { code: kt`
class Table(val number: Int, val guests: List<String>)

fun main() {
    val tables = listOf(Table(1, listOf("Ada", "Ben")), Table(2, listOf()), Table(3, listOf("Cleo")))
    println(tables.map { it.guests })
    println(tables.flatMap { it.guests })
}` }
      ]
    },
    {
      heading: 'zip, windowed and chunked',
      html: `
        <p><code>zip</code> walks through two lists side by side and stops at the end of the shorter one. <code>chunked</code> cuts a list into pieces, and <code>windowed</code> slides a frame over it. <code>zipWithNext</code> compares each element with its neighbour.</p>`,
      examples: [
        { code: kt`
fun main() {
    val names = listOf("Ada", "Ben", "Cleo")
    println(names.zip(listOf(4, 7)))
    println(names.zip(1..3) { name, n -> "$n. $name" })

    println((1..7).chunked(3))
    println((1..5).windowed(3))
    println(listOf(3, 8, 6).zipWithNext { a, b -> b - a })
}` }
      ]
    },
    {
      heading: 'Finding and asking',
      html: `
        <table class="tbl">
          <tr><th>Question</th><th>Function</th></tr>
          <tr><td>Is there one? Are all? Is there none?</td><td><code>any</code>, <code>all</code>, <code>none</code></td></tr>
          <tr><td>How many?</td><td><code>count { }</code></td></tr>
          <tr><td>The first that fits, or null</td><td><code>find</code>, the same as <code>firstOrNull</code></td></tr>
          <tr><td>The largest, by some property</td><td><code>maxByOrNull</code>, <code>minByOrNull</code></td></tr>
          <tr><td>Sort by several things</td><td><code>sortedWith(compareBy({ ... }, { ... }))</code></td></tr>
        </table>`,
      examples: [
        { code: kt`
data class Guest(val name: String, val age: Int)

fun main() {
    val guests = listOf(Guest("Ben", 41), Guest("Ada", 36), Guest("Cleo", 36))
    println(guests.any { it.age > 40 })
    println(guests.all { it.name.length > 3 })
    println(guests.find { it.name.startsWith("C") })
    println(guests.sortedWith(compareBy({ it.age }, { it.name })).map { it.name })
    println(guests.maxByOrNull { it.age }?.name)
    println(emptyList<Int>().all { it > 5 })      // true: nobody disagrees
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'tr-invite',
      title: 'Invitations',
      instructions: '<p>Complete <code>invite</code>: from all people who are 18 or older, make <code>"Dear NAME"</code>, sorted by name.</p>',
      starter: kt`
data class Person(val name: String, val age: Int)

fun invite(people: List<Person>): List<String> {
    return emptyList()
}

fun main() {
    println(invite(listOf(Person("Cleo", 40), Person("Tim", 9), Person("Ada", 36))))
}`,
      hint: 'filter, then sortedBy { it.name }, then map.',
      solution: kt`
data class Person(val name: String, val age: Int)

fun invite(people: List<Person>): List<String> =
    people.filter { it.age >= 18 }.sortedBy { it.name }.map { "Dear \${it.name}" }

fun main() {
    println(invite(listOf(Person("Cleo", 40), Person("Tim", 9), Person("Ada", 36))))
}`,
      tests: kt`
test("adults, sorted") { assertEquals(listOf("Dear Ada", "Dear Cleo"), invite(listOf(Person("Cleo", 40), Person("Tim", 9), Person("Ada", 36)))) }
test("18 is enough") { assertEquals(listOf("Dear Bo"), invite(listOf(Person("Bo", 18)))) }`
    },
    {
      id: 'tr-tags',
      title: 'All tags',
      instructions: '<p>Complete <code>allTags</code>: all tags of all posts, each only once, in alphabetical order.</p>',
      starter: kt`
class Post(val title: String, val tags: List<String>)

fun allTags(posts: List<Post>): List<String> {
    return emptyList()
}

fun main() {
    println(allTags(listOf(Post("a", listOf("tea", "home")), Post("b", listOf("tea")))))
}`,
      hint: 'flatMap { it.tags }, distinct(), sorted()',
      solution: kt`
class Post(val title: String, val tags: List<String>)

fun allTags(posts: List<Post>): List<String> = posts.flatMap { it.tags }.distinct().sorted()

fun main() {
    println(allTags(listOf(Post("a", listOf("tea", "home")), Post("b", listOf("tea")))))
}`,
      tests: kt`
test("once each, sorted") { assertEquals(listOf("home", "tea", "zen"), allTags(listOf(Post("a", listOf("zen", "tea")), Post("b", listOf("tea", "home"))))) }
test("no posts") { assertEquals(emptyList<String>(), allTags(emptyList())) }`
    },
    {
      id: 'tr-trend',
      title: 'Is it getting warmer?',
      instructions: '<p>Complete <code>rising</code>: true if every value is larger than the one before it. Use <code>zipWithNext</code>. A single value counts as rising.</p>',
      starter: kt`
fun rising(values: List<Int>): Boolean {
    return false
}

fun main() {
    println(rising(listOf(3, 5, 9)))
}`,
      hint: 'values.zipWithNext().all { (a, b) -> b > a }',
      solution: kt`
fun rising(values: List<Int>): Boolean = values.zipWithNext().all { (a, b) -> b > a }

fun main() {
    println(rising(listOf(3, 5, 9)))
}`,
      tests: kt`
test("rising") { assertTrue(rising(listOf(3, 5, 9))) }
test("not rising") { assertFalse(rising(listOf(3, 5, 5))); assertFalse(rising(listOf(9, 1))) }
test("one value") { assertTrue(rising(listOf(7))) }`
    }
  ],
  quiz: [
    { q: 'What is the size of <code>list.map { ... }</code>?', options: ['Smaller than list', 'The same as list', 'Larger', 'It depends'], answer: 1, explain: 'map turns each element into exactly one new one.' },
    { q: 'Each order has a list of items. You want one list of all items. Which one?', options: ['map', 'filter', 'flatMap', 'zip'], answer: 2, explain: 'map would give a list of lists.' },
    { q: 'What is <code>emptyList&lt;Int&gt;().all { it > 5 }</code>?', options: ['true', 'false', 'null', 'An exception'], answer: 0, explain: 'No element says otherwise. Check isNotEmpty() too if that matters.' },
    { q: 'What does <code>(1..6).chunked(4)</code> give?', options: ['[[1, 2, 3, 4], [5, 6]]', '[[1, 2, 3, 4]]', '[4, 2]', 'An exception'], answer: 0, explain: 'The last piece may be shorter.' }
  ]
});
