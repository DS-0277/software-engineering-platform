window.LESSONS.push({
  id: 'projections',
  title: 'Type Projections and the Star',
  summary: 'Deciding about in and out at the place of use, and what to write when you do not care about the type.',
  sections: [
    {
      heading: 'out at the place of use',
      html: `
        <p>You cannot change <code>MutableList</code>, and it both takes and gives. But <b>your</b> function may only read from it. Then promise that in the parameter: <code>MutableList&lt;out Number&gt;</code>. Now a <code>MutableList&lt;Int&gt;</code> fits. In return, the compiler blocks everything that would put something in.</p>`,
      examples: [
        { code: kt`
fun total(numbers: MutableList<out Number>): Double = numbers.sumOf { it.toDouble() }

fun main() {
    val ints: MutableList<Int> = mutableListOf(1, 2, 3)
    val doubles: MutableList<Double> = mutableListOf(0.5, 0.25)
    println(total(ints))
    println(total(doubles))
}` },
        { expectError: true, caption: 'No adding through an out projection.', code: kt`
fun sneak(numbers: MutableList<out Number>) {
    numbers.add(3.14)     // it could be a list of Int
}

fun main() {}` }
      ]
    },
    {
      heading: 'in at the place of use',
      html: `
        <p>If your function only puts things in, use <code>in</code>. The classic example is copying: read from the first, write to the second.</p>`,
      examples: [
        { code: kt`
fun <T> copy(from: Array<out T>, to: Array<in T>) {
    for (i in from.indices) to[i] = from[i]
}

fun main() {
    val words = arrayOf("tea", "cake")
    val things = arrayOf<Any>(0, 0, 0)
    copy(words, things)
    println(things.joinToString())
}` }
      ],
      tip: 'If <code>List</code> instead of <code>MutableList</code> is enough for your function, you need no projection at all.'
    },
    {
      heading: 'The star: some type, I do not know which',
      html: `
        <p><code>List&lt;*&gt;</code> is a list of <b>one certain</b> type that you do not know. You may read, and get <code>Any?</code>. You cannot put anything in, because nothing is sure to fit. Use it when the elements do not matter, for example to get the size.</p>
        <p>That is different from <code>List&lt;Any?&gt;</code>, a list that is known to take everything. For <code>MutableList</code> you notice the difference.</p>`,
      examples: [
        { code: kt`
fun describe(list: List<*>): String = "\${list.size} things, first: \${list.firstOrNull()}"

fun check(x: Any): String = when (x) {
    is List<*> -> describe(x)
    is Map<*, *> -> "a map with \${x.size} keys"
    else -> "something else"
}

fun main() {
    println(check(listOf(1, 2, 3)))
    println(check(mapOf("a" to 1)))
    println(check("tea"))
}` },
        { expectError: true, code: kt`
fun main() {
    val list: MutableList<*> = mutableListOf(1, 2)
    list.add(3)
}` }
      ]
    },
    {
      heading: 'Which do I write?',
      html: `
        <ul>
          <li>Writing your own class that only gives or only takes: <code>out</code> or <code>in</code> <b>at the class</b>.</li>
          <li>Using a class that does both, but you use only one side: <code>out</code> or <code>in</code> <b>at the parameter</b>.</li>
          <li>The type is of no interest: <code>*</code>.</li>
          <li>The type connects two parameters, or a parameter with the result: a type parameter <code>&lt;T&gt;</code>.</li>
        </ul>`
    }
  ],
  exercises: [
    {
      id: 'pj-move',
      title: 'Move everything',
      instructions: '<p><code>moveAll</code> should take everything out of <code>from</code> and add it to <code>to</code>. The call in <code>main</code> does not compile yet: moving <code>Int</code> into a list of <code>Any</code>. Add the right projection.</p>',
      starter: kt`
fun <T> moveAll(from: MutableList<T>, to: MutableList<T>) {
    to.addAll(from)
    from.clear()
}

fun main() {
    val ints: MutableList<Int> = mutableListOf(1, 2)
    val all: MutableList<Any> = mutableListOf("tea")
    moveAll(ints, all)
    println(all)
}`,
      hint: 'to is only written to: MutableList<in T>.',
      solution: kt`
fun <T> moveAll(from: MutableList<T>, to: MutableList<in T>) {
    to.addAll(from)
    from.clear()
}

fun main() {
    val ints: MutableList<Int> = mutableListOf(1, 2)
    val all: MutableList<Any> = mutableListOf("tea")
    moveAll(ints, all)
    println(all)
}`,
      tests: kt`
test("moves Int into Any") { val a: MutableList<Int> = mutableListOf(1, 2); val b: MutableList<Any> = mutableListOf("tea"); moveAll(a, b); assertEquals(listOf<Any>("tea", 1, 2), b.toList()); assertEquals(0, a.size) }
test("same type") { val a = mutableListOf("x"); val b = mutableListOf("y"); moveAll(a, b); assertEquals(listOf("y", "x"), b.toList()) }`
    },
    {
      id: 'pj-depth',
      title: 'How deep?',
      instructions: '<p>Complete <code>depth</code>. A value that is no list has depth 0. A list has a depth of 1 plus the deepest of its elements; an empty list has depth 1.</p>',
      starter: kt`
fun depth(x: Any?): Int {
    return 0
}

fun main() {
    println(depth(listOf(1, listOf(2, listOf(3)))))
}`,
      hint: 'if (x is List<*>) 1 + (x.maxOfOrNull { depth(it) } ?: 0) else 0',
      solution: kt`
fun depth(x: Any?): Int =
    if (x is List<*>) 1 + (x.maxOfOrNull { depth(it) } ?: 0) else 0

fun main() {
    println(depth(listOf(1, listOf(2, listOf(3)))))
}`,
      tests: kt`
test("three deep") { assertEquals(3, depth(listOf(1, listOf(2, listOf(3))))) }
test("no list") { assertEquals(0, depth("tea")); assertEquals(0, depth(null)) }
test("empty list") { assertEquals(1, depth(emptyList<Int>())) }`
    }
  ],
  quiz: [
    { q: 'What can you do with a <code>MutableList&lt;out Number&gt;</code>?', options: ['Add numbers', 'Read elements as Number', 'Both', 'Nothing'], answer: 1, explain: 'It may be a list of Int, so adding a Double is not safe.' },
    { q: 'What is the type of an element of <code>List&lt;*&gt;</code>?', options: ['*', 'Any?', 'Nothing', 'Unit'], answer: 1, explain: 'It has some type, but you know nothing about it.' },
    { q: 'How does <code>List&lt;*&gt;</code> differ from <code>MutableList&lt;Any?&gt;</code>?', options: ['Not at all', 'The star is one unknown type, Any? is known to accept everything', 'The star is faster', 'The star cannot be read'], answer: 1, explain: 'You can add anything to MutableList&lt;Any?&gt;.' },
    { q: 'You write <code>x is List&lt;*&gt;</code>. Why not <code>x is List&lt;String&gt;</code>?', options: ['It would be slower', 'The type of the elements is not known at run time', 'String is final', 'Lists cannot be checked'], answer: 1, explain: 'That is called erasure, and it is the topic of the next lesson.' }
  ]
});
