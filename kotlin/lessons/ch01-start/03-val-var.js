window.LESSONS.push({
  id: 'val-var',
  title: 'val, var and Type Inference',
  summary: 'Names that stay put and names that can change, and how the compiler works out types for you.',
  sections: [
    {
      heading: 'val: a name that keeps its value',
      html: `
        <p>You give a value a name with <code>val</code>. After that, the name always means the same value. Trying to assign it again is a compile error, not a surprise at run time.</p>`,
      examples: [
        { code: kt`
fun main() {
    val tables = 12
    val seats = tables * 4
    println(seats)
}` },
        { caption: 'Assigning a val twice. Read the error, then fix it.', expectError: true, code: kt`
fun main() {
    val tables = 12
    tables = 13
    println(tables)
}` }
      ]
    },
    {
      heading: 'var: a name that can change',
      html: `
        <p>Use <code>var</code> when the value really has to change, such as a counter. You can shorten <code>cups = cups + 1</code> to <code>cups += 1</code> or <code>cups++</code>.</p>
        <p>Kotlin programmers start with <code>val</code> and switch to <code>var</code> only when needed. When you read <code>val</code>, you know nothing further down changes it.</p>`,
      examples: [
        { code: kt`
fun main() {
    var cups = 0
    cups = cups + 1
    cups += 2
    cups++
    println(cups)
}` }
      ]
    },
    {
      heading: 'The compiler works out the type',
      html: `
        <p>Every name has a <b>type</b>: the kind of value it holds. You can write it after a colon, but usually you do not have to. The compiler looks at the value on the right and infers the type.</p>
        <p>Inferred is not the same as loose. Once <code>count</code> is an <code>Int</code>, it stays an <code>Int</code>.</p>`,
      examples: [
        { code: kt`
fun main() {
    val count = 3                 // Int
    val price = 2.5               // Double
    val name = "latte"            // String
    val open: Boolean = true      // you can write the type yourself
    println(count * price)
    println("$name $open")
}` },
        { caption: 'A var can get a new value, but only one of the same type.', expectError: true, code: kt`
fun main() {
    var count = 3
    count = "four"
    println(count)
}` }
      ],
      tip: 'Write the type when it helps the reader, when there is no value yet, or when you want a different type than the compiler would pick: <code>val total: Long = 0</code>.'
    },
    {
      heading: 'Declare now, assign later',
      html: `
        <p>A <code>val</code> does not need its value right away. You can declare it with a type and assign it once later. The compiler follows every path through your code and refuses to let you read it before it has a value.</p>`,
      examples: [
        { code: kt`
fun main() {
    val hour = 9
    val greeting: String
    if (hour < 12) {
        greeting = "Good morning"
    } else {
        greeting = "Good afternoon"
    }
    println(greeting)
}` }
      ]
    },
    {
      heading: 'val fixes the name, not the thing',
      html: `
        <p>This is the detail people trip over. <code>val</code> means the <b>name</b> cannot be pointed at something else. If the thing itself can change, it still can. The list below is a <code>val</code>, and it grows anyway.</p>
        <p>For a value that is known before the program even runs, there is also <code>const val</code>. It goes outside functions and only holds numbers, text and Booleans.</p>`,
      examples: [
        { code: kt`
const val MAX_ORDERS = 3

fun main() {
    val orders = mutableListOf("tea")
    orders.add("latte")          // allowed: the list changes, the name does not
    println(orders)
    println("Room for \${MAX_ORDERS - orders.size} more")
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'vv-counter',
      title: 'Count the visitors',
      instructions: '<p>Start a changeable <code>visitors</code> at 0. Add 4, then add 3 more, then take 2 away, each in its own statement. Print the result.</p>',
      starter: kt`
fun main() {
    val visitors = 0
    println(visitors)
}`,
      hint: 'val cannot change. Use var, then +=, += and -=.',
      solution: kt`
fun main() {
    var visitors = 0
    visitors += 4
    visitors += 3
    visitors -= 2
    println(visitors)
}`,
      tests: kt`
test("prints 5") { assertEquals("5", output) }
test("uses var") { assertTrue(Regex("var\\s+visitors").containsMatchIn(source), "visitors has to change, so declare it with var.") }`
    },
    {
      id: 'vv-types',
      title: 'Write the types',
      instructions: '<p>Outside <code>main</code>, declare three read-only values and write their types yourself:</p><ul><li><code>city</code>, a <code>String</code> with <code>"Oslo"</code></li><li><code>degrees</code>, a <code>Double</code> with <code>-3.5</code></li><li><code>snowing</code>, a <code>Boolean</code> with <code>true</code></li></ul>',
      starter: kt`
// declare city, degrees and snowing here

fun main() {
}`,
      hint: 'The pattern is: val name: Type = value',
      solution: kt`
val city: String = "Oslo"
val degrees: Double = -3.5
val snowing: Boolean = true

fun main() {
    println("$city $degrees $snowing")
}`,
      tests: kt`
test("city") { val c: String = city; assertEquals("Oslo", c) }
test("degrees") { val d: Double = degrees; assertEquals(-3.5, d) }
test("snowing") { val s: Boolean = snowing; assertEquals(true, s) }
test("the types are written out") { assertTrue(Regex(":\\s*(String|Double|Boolean)").findAll(source).count() >= 3, "Write the type after each name.") }`
    },
    {
      id: 'vv-price',
      title: 'Assign once, later',
      instructions: '<p>Complete <code>ticketPrice</code>. Declare <code>val price: Int</code> without a value, give it 5 when <code>age</code> is under 12 and 9 otherwise, then return it.</p>',
      starter: kt`
fun ticketPrice(age: Int): Int {
    return 0
}

fun main() {
    println(ticketPrice(8))
}`,
      hint: 'Assign price in both branches of an if. The compiler checks that no path is forgotten.',
      solution: kt`
fun ticketPrice(age: Int): Int {
    val price: Int
    if (age < 12) {
        price = 5
    } else {
        price = 9
    }
    return price
}

fun main() {
    println(ticketPrice(8))
}`,
      tests: kt`
test("children pay 5") { assertEquals(5, ticketPrice(11)) }
test("from 12 it is 9") { assertEquals(9, ticketPrice(12)) }
test("no var needed") { assertFalse(Regex("\\bvar\\b").containsMatchIn(source), "A val is enough here: it is assigned once.") }`
    }
  ],
  quiz: [
    { q: 'When should you pick <code>var</code>?', options: ['Always, it is more flexible', 'Only when the value has to change', 'For numbers', 'For text'], answer: 1, explain: 'Start with val. A reader then knows which names can change.' },
    { q: 'What is the type of <code>x</code> in <code>val x = 7.0</code>?', options: ['Int', 'Double', 'Any', 'It has no type'], answer: 1, explain: 'A number with a decimal point is a Double.' },
    { q: '<code>val list = mutableListOf(1)</code>. What is not allowed?', options: ['<code>list.add(2)</code>', '<code>list.clear()</code>', '<code>list = mutableListOf(2)</code>', '<code>println(list)</code>'], answer: 2, explain: 'val stops you from pointing the name at another list. The list itself can still change.' },
    { q: '<code>var n = 1</code> and then <code>n = "one"</code>. What happens?', options: ['n becomes text', 'A compile error', 'The program crashes when it runs', 'n becomes 0'], answer: 1, explain: 'n was inferred as Int, and that never changes.' }
  ]
});
