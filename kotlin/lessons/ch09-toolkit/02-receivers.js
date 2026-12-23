window.LESSONS.push({
  id: 'receivers',
  title: 'Lambdas with Receiver',
  summary: 'A lambda that runs as if it were written inside another object: the idea behind apply, buildList and every Kotlin DSL.',
  sections: [
    {
      heading: 'T.() -> Unit',
      html: `
        <p>In <code>buildString { append("hi") }</code>, who does <code>append</code> belong to? There is a <code>StringBuilder</code>, but you never see its name. Inside the braces it is <code>this</code>.</p>
        <p>The type of such a lambda has the object in front of a dot: <code>StringBuilder.() -&gt; Unit</code>. Read it as "a function that is run <b>on</b> a StringBuilder".</p>`,
      examples: [
        { code: kt`
fun text(write: StringBuilder.() -> Unit): String {
    val sb = StringBuilder()
    sb.write()            // run the lambda on this object
    return sb.toString()
}

fun main() {
    val menu = text {
        append("tea")     // this.append("tea")
        append(", ")
        append("cake")
        println(length)   // properties too
    }
    println(menu)
}` }
      ]
    },
    {
      heading: 'it or this?',
      html: `
        <p>Compare the two types. With <code>(Lamp) -&gt; Unit</code> the lamp is a parameter, called <code>it</code>. With <code>Lamp.() -&gt; Unit</code> it is <code>this</code>, and you can leave it out. For the machine they are the same: the lamp is passed as the first argument.</p>`,
      examples: [
        { code: kt`
class Lamp { var watts = 0; var color = "white" }

fun withParameter(set: (Lamp) -> Unit) = Lamp().also { set(it) }
fun withReceiver(set: Lamp.() -> Unit) = Lamp().also { it.set() }

fun main() {
    val a = withParameter { it.watts = 5; it.color = "red" }
    val b = withReceiver { watts = 7; color = "amber" }
    println("\${a.watts} \${a.color}, \${b.watts} \${b.color}")

    val dim: Lamp.() -> Unit = { watts /= 2 }
    b.dim()
    dim(b)            // the same call, written the other way
    println(b.watts)
}` }
      ]
    },
    {
      heading: 'Make your own apply',
      html: `
        <p>Now you can read the source of the scope functions. This is all there is to them:</p>`,
      examples: [
        { code: kt`
inline fun <T> T.myApply(block: T.() -> Unit): T {
    block()
    return this
}

inline fun <T, R> T.myRun(block: T.() -> R): R = block()

fun main() {
    val list = mutableListOf(3, 1, 2).myApply { sort(); add(9) }
    println(list)
    println(list.myRun { first() + last() })
}` }
      ]
    },
    {
      heading: 'Rooms inside rooms',
      html: `
        <p>When such lambdas are nested, there are several <code>this</code>. A name is looked up in the innermost one first, then in the next one out. To reach a certain one, use its label: <code>this@outer</code>.</p>`,
      examples: [
        { code: kt`
class House(val name: String) {
    fun room(name: String, block: Room.() -> Unit) = Room(name).block()
}
class Room(val name: String)

fun house(name: String, block: House.() -> Unit) = House(name).block()

fun main() {
    house("Oak Lane") {
        room("Kitchen") {
            println(name)
            println(this@house.name)
        }
        println(name)
    }
}` }
      ],
      tip: 'A receiver is good for "set this up" and "build this". When a block is long, or calls many functions from outside, a named parameter is clearer.'
    }
  ],
  exercises: [
    {
      id: 'rc-html',
      title: 'Indented lines',
      instructions: '<p>Write <code>page(block)</code>, which runs the block on a new <code>Page</code> and returns its text. <code>line</code> is given. In <code>main</code> you see how it should be used.</p>',
      starter: kt`
class Page {
    private val lines = mutableListOf<String>()
    fun line(text: String) { lines.add(text) }
    override fun toString() = lines.joinToString("\n")
}

// your function here

fun main() {
    // println(page {
    //     line("Menu")
    //     repeat(2) { line("- item \${it + 1}") }
    // })
}`,
      hint: 'fun page(block: Page.() -> Unit): String = Page().apply(block).toString()',
      solution: kt`
class Page {
    private val lines = mutableListOf<String>()
    fun line(text: String) { lines.add(text) }
    override fun toString() = lines.joinToString("\n")
}

fun page(block: Page.() -> Unit): String = Page().apply(block).toString()

fun main() {
    println(page {
        line("Menu")
        repeat(2) { line("- item \${it + 1}") }
    })
}`,
      tests: kt`
test("lines") { assertEquals("a\nb", page { line("a"); line("b") }) }
test("empty") { assertEquals("", page { }) }
test("no it needed") { assertEquals("0\n1", page { repeat(2) { line("$it") } }) }`
    },
    {
      id: 'rc-robot',
      title: 'Programs for a robot',
      instructions: '<p>Complete <code>Robot.play(times, program)</code>: run the program, a lambda with a robot as receiver, <code>times</code> times on this robot. Return the robot, so that calls can be chained.</p>',
      starter: kt`
class Robot(var x: Int = 0, var y: Int = 0) {
    fun right(n: Int) { x += n }
    fun up(n: Int) { y += n }
}

fun main() {
    // val r = Robot().play(3) { right(2); up(1) }.play(1) { up(10) }
    // println("\${r.x}, \${r.y}")
}`,
      hint: 'fun Robot.play(times: Int, program: Robot.() -> Unit): Robot { repeat(times) { program() }; return this }',
      solution: kt`
class Robot(var x: Int = 0, var y: Int = 0) {
    fun right(n: Int) { x += n }
    fun up(n: Int) { y += n }
}

fun Robot.play(times: Int, program: Robot.() -> Unit): Robot {
    repeat(times) { program() }
    return this
}

fun main() {
    val r = Robot().play(3) { right(2); up(1) }.play(1) { up(10) }
    println("\${r.x}, \${r.y}")
}`,
      tests: kt`
test("three times") { val r = Robot().play(3) { right(2); up(1) }; assertEquals(6 to 3, r.x to r.y) }
test("chained") { val r = Robot().play(1) { right(1) }.play(2) { up(5) }; assertEquals(1 to 10, r.x to r.y) }
test("the same robot") { val r = Robot(); assertTrue(r.play(1) { up(1) } === r) }`
    }
  ],
  quiz: [
    { q: 'What does the type <code>Page.() -&gt; Unit</code> mean?', options: ['A function that returns a Page', 'A function that runs with a Page as this', 'A member of Page', 'A constructor'], answer: 1, explain: 'The receiver stands before the dot.' },
    { q: 'You have <code>val f: Lamp.() -&gt; Unit</code>. How can you call it?', options: ['Only <code>lamp.f()</code>', 'Only <code>f(lamp)</code>', 'Both', 'f() alone'], answer: 2, explain: 'The receiver is simply the first argument.' },
    { q: 'Which scope functions take a lambda with receiver?', options: ['let and also', 'apply, run and with', 'All five', 'None'], answer: 1, explain: 'let and also pass the object as it.' },
    { q: 'What does <code>this@house</code> do?', options: ['Creates a house', 'Names the receiver of the lambda belonging to house', 'Adds an annotation', 'Imports house'], answer: 1, explain: 'Useful when an inner receiver has the same property.' }
  ]
});
