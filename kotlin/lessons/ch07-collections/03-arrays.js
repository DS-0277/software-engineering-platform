window.LESSONS.push({
  id: 'arrays',
  title: 'Arrays',
  summary: 'Fixed size, fast and close to the machine: when you meet arrays, and why lists are usually better.',
  sections: [
    {
      heading: 'A row of fixed length',
      html: `
        <p>An <b>array</b> has a size that never changes, but its elements can be replaced. You create one with values, or with a size and a lambda that calculates each element from its position.</p>`,
      examples: [
        { code: kt`
fun main() {
    val days = arrayOf("Mon", "Tue", "Wed")
    days[2] = "Fri"
    println(days.joinToString())
    println(days.size)

    val squares = Array(5) { i -> i * i }
    println(squares.toList())
}` }
      ]
    },
    {
      heading: 'IntArray and its family',
      html: `
        <p>An <code>Array&lt;Int&gt;</code> holds objects, each wrapping a number. An <code>IntArray</code> holds the plain numbers, side by side. It needs about a quarter of the memory and is faster. There is one for each basic type: <code>DoubleArray</code>, <code>LongArray</code>, <code>ByteArray</code>, <code>BooleanArray</code> and so on. A new one is filled with zeros.</p>`,
      examples: [
        { code: kt`
fun main() {
    val temperatures = intArrayOf(12, 15, 9)
    println(temperatures.sum())
    println(temperatures.max())

    val empty = IntArray(4)
    println(empty.joinToString())

    val bytes = "tea".encodeToByteArray()
    println(bytes.joinToString())
    println(bytes.decodeToString())
}` }
      ]
    },
    {
      heading: 'Two surprises',
      html: `
        <p>An array does not print its content, and <code>==</code> asks if it is the <b>same</b> array. Use <code>contentToString()</code> and <code>contentEquals()</code>. For arrays inside arrays there are <code>contentDeepToString()</code> and <code>contentDeepEquals()</code>.</p>
        <p>For the same reason, avoid arrays in data classes: <code>equals</code> will not do what you expect.</p>`,
      examples: [
        { code: kt`
fun main() {
    val a = intArrayOf(1, 2)
    println(a.contentToString())
    println(a.contentEquals(intArrayOf(1, 2)))

    val grid = Array(2) { row -> IntArray(3) { col -> row * 3 + col } }
    println(grid.contentDeepToString())
    println(grid[1][2])
}` }
      ]
    },
    {
      heading: 'List or array?',
      html: `
        <p>Use a <b>list</b> unless you have a reason. Reasons for an array are: large amounts of numbers, a Java or system function that wants one, and <code>vararg</code>, which is one inside. Converting is easy: <code>toList()</code>, <code>toTypedArray()</code>, <code>toIntArray()</code>.</p>`,
      examples: [
        { code: kt`
fun sum(vararg n: Int) = n.sum()

fun main() {
    val list = listOf(3, 4, 5)
    println(sum(*list.toIntArray()))
    println(intArrayOf(3, 1, 2).sortedArray().toList())
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'ar-days',
      title: 'Warm days',
      instructions: '<p>Complete <code>warmer</code>. It gets the temperatures of a week as an <code>IntArray</code> and returns a new <code>IntArray</code> in which every value is <code>by</code> higher. The original must not change.</p>',
      starter: kt`
fun warmer(week: IntArray, by: Int): IntArray {
    for (i in week.indices) week[i] += by
    return week
}

fun main() {
    println(warmer(intArrayOf(10, 12), 3).contentToString())
}`,
      hint: 'IntArray(week.size) { i -> week[i] + by }',
      solution: kt`
fun warmer(week: IntArray, by: Int): IntArray = IntArray(week.size) { i -> week[i] + by }

fun main() {
    println(warmer(intArrayOf(10, 12), 3).contentToString())
}`,
      tests: kt`
val week = intArrayOf(10, 12, 9)
test("three warmer") { assertEquals(listOf(13, 15, 12), warmer(week, 3).toList()) }
test("the original stays") { assertEquals(listOf(10, 12, 9), week.toList()) }`
    },
    {
      id: 'ar-grid',
      title: 'A seating plan',
      instructions: '<p>Complete <code>free</code>. The plan is an array of rows, each a <code>BooleanArray</code> where <code>true</code> means taken. Return the number of free seats.</p>',
      starter: kt`
fun free(plan: Array<BooleanArray>): Int {
    return 0
}

fun main() {
    val plan = Array(2) { BooleanArray(3) }
    plan[0][1] = true
    println(free(plan))
}`,
      hint: 'plan.sumOf { row -> row.count { taken -> !taken } }',
      solution: kt`
fun free(plan: Array<BooleanArray>): Int = plan.sumOf { row -> row.count { taken -> !taken } }

fun main() {
    val plan = Array(2) { BooleanArray(3) }
    plan[0][1] = true
    println(free(plan))
}`,
      tests: kt`
test("one taken") { val p = Array(2) { BooleanArray(3) }; p[0][1] = true; assertEquals(5, free(p)) }
test("all taken") { assertEquals(0, free(Array(3) { BooleanArray(2) { true } })) }
test("rows of different length") { assertEquals(3, free(arrayOf(BooleanArray(1), BooleanArray(2)))) }`
    }
  ],
  quiz: [
    { q: 'What can you change about an array?', options: ['Its size', 'Its elements', 'Both', 'Neither'], answer: 1, explain: 'The size is fixed when it is created.' },
    { q: 'What is <code>IntArray(3)</code>?', options: ['An array with the value 3', 'Three zeros', 'Three nulls', 'An error'], answer: 1, explain: 'Plain numbers cannot be null, so they start at 0.' },
    { q: 'How do you print the content of an array?', options: ['<code>println(a)</code>', '<code>println(a.contentToString())</code>', '<code>println(*a)</code>', '<code>a.print()</code>'], answer: 1, explain: 'joinToString() works as well.' },
    { q: 'When is <code>IntArray</code> better than <code>List&lt;Int&gt;</code>?', options: ['Always', 'For large amounts of numbers', 'For text', 'When the size changes'], answer: 1, explain: 'It stores plain numbers without an object for each.' }
  ]
});
