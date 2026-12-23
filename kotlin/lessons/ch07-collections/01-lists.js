window.LESSONS.push({
  id: 'lists',
  title: 'Lists: Read-Only and Mutable',
  summary: 'The two faces of a list, what read-only really promises, and the everyday functions.',
  sections: [
    {
      heading: 'Two interfaces',
      html: `
        <p><code>listOf</code> gives a <code>List</code>: you can read it, but it has no functions to change it. <code>mutableListOf</code> gives a <code>MutableList</code>, with <code>add</code>, <code>remove</code> and the rest.</p>
        <p>Positions start at 0. <code>list[9]</code> throws if there is no such position. <code>getOrNull(9)</code> gives null.</p>`,
      examples: [
        { code: kt`
fun main() {
    val menu = listOf("tea", "latte", "mocha")
    println(menu[0] + ", " + menu.last())
    println(menu.getOrNull(9) ?: "no such drink")
    println("tea" in menu)

    val orders = mutableListOf("tea")
    orders.add("cake")
    orders += "soup"
    orders.removeAt(0)
    orders[0] = "pie"
    println(orders)
}` },
        { expectError: true, caption: 'A read-only list has no add.', code: kt`
fun main() {
    val menu = listOf("tea", "latte")
    menu.add("mocha")
    println(menu)
}` }
      ]
    },
    {
      heading: 'Read-only is not the same as unchanging',
      html: `
        <p>A <code>List</code> only promises that <b>you</b> cannot change it through this name. Behind it may be a mutable list that somebody else still changes. If you need a snapshot, make a copy with <code>toList()</code>.</p>`,
      examples: [
        { code: kt`
fun main() {
    val kitchen = mutableListOf("soup")
    val window: List<String> = kitchen        // same list, read-only view
    val photo = kitchen.toList()              // a copy

    kitchen.add("pie")
    println(window)
    println(photo)
}` }
      ],
      tip: 'Give a <code>List</code> out of your classes, not a <code>MutableList</code>. If the list keeps changing inside, hand out a copy.'
    },
    {
      heading: 'New lists from old',
      html: `
        <p>With <code>+</code> and <code>-</code> you build a new list and leave the old one alone. The same goes for <code>sorted()</code>, <code>reversed()</code>, <code>take(n)</code>, <code>drop(n)</code> and <code>distinct()</code>. Mutable lists also have versions that work in place: <code>sort()</code>, <code>reverse()</code>, <code>shuffle()</code>.</p>
        <p>The rule of names: <b>sorted</b> gives something new, <b>sort</b> changes the list itself.</p>`,
      examples: [
        { code: kt`
fun main() {
    val a = listOf(3, 1, 2)
    println(a + 9)
    println(a - 1)
    println(a.sorted())
    println(a)

    val m = mutableListOf(3, 1, 2)
    m.sort()
    println(m)
    println(m.take(2) + m.drop(2) == m)
    println((1..10).toList().subList(2, 5))
}` }
      ]
    },
    {
      heading: 'Changing while looping',
      html: `
        <p>Removing elements in a <code>for</code> loop over the same list throws a <code>ConcurrentModificationException</code>. Say what you want instead: <code>removeAll { }</code> or <code>retainAll { }</code>, or build a new list with <code>filter</code>.</p>`,
      examples: [
        { expectError: true, code: kt`
fun main() {
    val orders = mutableListOf("tea", "", "cake", "")
    for (order in orders) {
        if (order.isEmpty()) orders.remove(order)
    }
    println(orders)
}` },
        { code: kt`
fun main() {
    val orders = mutableListOf("tea", "", "cake", "")
    orders.removeAll { it.isEmpty() }
    println(orders)
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'li-queue',
      title: 'A waiting line',
      instructions: '<p>Complete the class <code>Line</code>. <code>join</code> puts a guest at the end. <code>next</code> takes the first guest out and returns the name, or null if nobody waits. <code>waiting</code> gives a <b>copy</b> that later changes do not touch.</p>',
      starter: kt`
class Line {
    private val guests = mutableListOf<String>()

    fun join(name: String) {}
    fun next(): String? = null
    fun waiting(): List<String> = guests
}

fun main() {
    val line = Line()
    line.join("Ada")
    println(line.next())
}`,
      hint: 'removeFirstOrNull() does the second one, toList() the third.',
      solution: kt`
class Line {
    private val guests = mutableListOf<String>()

    fun join(name: String) { guests.add(name) }
    fun next(): String? = guests.removeFirstOrNull()
    fun waiting(): List<String> = guests.toList()
}

fun main() {
    val line = Line()
    line.join("Ada")
    println(line.next())
}`,
      tests: kt`
test("first come, first served") { val l = Line(); l.join("Ada"); l.join("Ben"); assertEquals(listOf("Ada", "Ben", null), listOf(l.next(), l.next(), l.next())) }
test("waiting is a copy") { val l = Line(); l.join("Ada"); val w = l.waiting(); l.join("Ben"); assertEquals(listOf("Ada"), w); assertEquals(2, l.waiting().size) }`
    },
    {
      id: 'li-top',
      title: 'The best three',
      instructions: '<p>Complete <code>podium</code>: the three highest different scores, highest first. Do not change the list you are given. Fewer than three scores are fine.</p>',
      starter: kt`
fun podium(scores: List<Int>): List<Int> {
    return scores
}

fun main() {
    println(podium(listOf(40, 90, 90, 70, 10)))
}`,
      hint: 'distinct(), sortedDescending(), take(3)',
      solution: kt`
fun podium(scores: List<Int>): List<Int> = scores.distinct().sortedDescending().take(3)

fun main() {
    println(podium(listOf(40, 90, 90, 70, 10)))
}`,
      tests: kt`
test("five scores") { assertEquals(listOf(90, 70, 40), podium(listOf(40, 90, 90, 70, 10))) }
test("two scores") { assertEquals(listOf(5, 2), podium(listOf(2, 5))) }
test("the original stays") { val m = mutableListOf(1, 3, 2); podium(m); assertEquals(listOf(1, 3, 2), m.toList()) }`
    }
  ],
  quiz: [
    { q: 'What does the type <code>List</code> promise?', options: ['The list never changes', 'You cannot change it through this name', 'It is sorted', 'It is a copy'], answer: 1, explain: 'Someone holding the MutableList behind it still can.' },
    { q: 'What is the difference between <code>sorted()</code> and <code>sort()</code>?', options: ['None', 'sorted gives a new list, sort changes the list itself', 'sort is slower', 'sorted works only on numbers'], answer: 1, explain: 'sort exists only on mutable lists.' },
    { q: 'What does <code>list.getOrNull(5)</code> give for a list of 3?', options: ['An exception', 'null', '0', 'The last element'], answer: 1, explain: 'With list[5] you would get an exception.' },
    { q: 'How do you remove all empty strings from a mutable list?', options: ['A for loop with remove', '<code>removeAll { it.isEmpty() }</code>', '<code>list - ""</code>', '<code>clear("")</code>'], answer: 1, explain: 'Removing in a loop over the same list throws.' }
  ]
});
