window.LESSONS.push({
  id: 'enums',
  title: 'Enum Classes',
  summary: 'A fixed set of named values, with their own properties and behaviour.',
  sections: [
    {
      heading: 'A closed list of values',
      html: `
        <p>Some things come in a fixed number of kinds: sizes, directions, states of an order. An <code>enum class</code> lists them. Compared with text such as <code>"small"</code>, a typo is now a compile error, and <code>when</code> can check that no case is forgotten.</p>`,
      examples: [
        { code: kt`
enum class Size { SMALL, MEDIUM, LARGE }

fun millilitres(size: Size) = when (size) {
    Size.SMALL -> 200
    Size.MEDIUM -> 300
    Size.LARGE -> 450
}

fun main() {
    println(millilitres(Size.MEDIUM))
    println(Size.LARGE > Size.SMALL)     // the order they are written in
    println(Size.SMALL.name + " " + Size.SMALL.ordinal)
}` }
      ]
    },
    {
      heading: 'Properties and functions',
      html: `
        <p>Enum values can carry data. The class gets a constructor, and each value passes its arguments. Then the <code>when</code> from above is not needed at all. A semicolon separates the values from the rest: the one place in Kotlin where you need it.</p>`,
      examples: [
        { code: kt`
enum class Size(val ml: Int) {
    SMALL(200), MEDIUM(300), LARGE(450);

    val label get() = name.lowercase()
    fun price(perLitre: Int) = ml * perLitre / 1000.0
}

fun main() {
    for (size in Size.entries) println("\${size.label}: \${size.ml} ml, \${size.price(12)}")
}` }
      ]
    },
    {
      heading: 'entries and finding a value',
      html: `
        <p><code>Size.entries</code> is a list of all values. (Older code uses <code>values()</code>, which creates a new array on every call.) <code>Size.valueOf("SMALL")</code> finds one by its exact name and throws if there is none. For text from outside, search in <code>entries</code> and allow for null.</p>`,
      examples: [
        { code: kt`
enum class Size { SMALL, MEDIUM, LARGE }

fun parse(text: String): Size? = Size.entries.find { it.name.equals(text.trim(), ignoreCase = true) }

fun main() {
    println(Size.valueOf("SMALL"))
    println(parse(" large "))
    println(parse("huge"))
    println(Size.entries.last())
}` }
      ],
      tip: 'Do not save the <code>ordinal</code> in a file or database. If someone inserts a value in the middle, all numbers after it shift. Save the <code>name</code>, or a code of your own.'
    },
    {
      heading: 'Each value with its own behaviour',
      html: `
        <p>If the values behave differently, declare an abstract function and let each value implement it. Enums can implement interfaces, too.</p>
        <p>An enum value exists <b>once</b> in the whole program. If each case needs different data every time, such as an error with a message, use a sealed class (Chapter 5).</p>`,
      examples: [
        { code: kt`
enum class Op(val sign: String) {
    PLUS("+") { override fun run(a: Int, b: Int) = a + b },
    TIMES("*") { override fun run(a: Int, b: Int) = a * b };

    abstract fun run(a: Int, b: Int): Int
}

fun main() {
    for (op in Op.entries) println("6 \${op.sign} 7 = \${op.run(6, 7)}")
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'en-light',
      title: 'Traffic light',
      instructions: '<p>Write an enum <code>Light</code> with <code>RED</code>, <code>GREEN</code>, <code>AMBER</code>, each with <code>seconds</code>: 30, 25 and 5. Add a function <code>next()</code>: red, green, amber, and red again.</p>',
      starter: kt`
enum class Light { RED, GREEN, AMBER }

fun main() {
    println(Light.RED)
}`,
      hint: 'The next one is entries[(ordinal + 1) % entries.size]. Do not forget the semicolon after the last value.',
      solution: kt`
enum class Light(val seconds: Int) {
    RED(30), GREEN(25), AMBER(5);

    fun next() = entries[(ordinal + 1) % entries.size]
}

fun main() {
    println(Light.RED.next())
}`,
      tests: kt`
test("seconds") { assertEquals(listOf(30, 25, 5), Light.entries.map { it.seconds }) }
test("the order") { assertEquals(listOf(Light.GREEN, Light.AMBER, Light.RED), Light.entries.map { it.next() }) }`
    },
    {
      id: 'en-parse',
      title: 'Read a level',
      instructions: '<p>Complete <code>parseLevel</code>: it finds the level by its <code>code</code>, and returns <code>Level.INFO</code> when nothing fits.</p>',
      starter: kt`
enum class Level(val code: String) {
    ERROR("e"), WARNING("w"), INFO("i")
}

fun parseLevel(code: String): Level {
    return Level.INFO
}

fun main() {
    println(parseLevel("w"))
}`,
      hint: 'Level.entries.find { it.code == code } ?: Level.INFO',
      solution: kt`
enum class Level(val code: String) {
    ERROR("e"), WARNING("w"), INFO("i")
}

fun parseLevel(code: String): Level = Level.entries.find { it.code == code } ?: Level.INFO

fun main() {
    println(parseLevel("w"))
}`,
      tests: kt`
test("all codes") { assertEquals(Level.entries.toList(), listOf("e", "w", "i").map { parseLevel(it) }) }
test("unknown") { assertEquals(Level.INFO, parseLevel("?")) }`
    }
  ],
  quiz: [
    { q: 'What does <code>Size.entries</code> give?', options: ['The number of values', 'A list of all values', 'The names as text', 'The first value'], answer: 1, explain: 'It is the modern replacement for values().' },
    { q: 'What does <code>Size.valueOf("tiny")</code> do if there is no such value?', options: ['Returns null', 'Throws an exception', 'Creates it', 'Returns the first value'], answer: 1, explain: 'For text from outside, search in entries with find.' },
    { q: 'Why should you not store <code>ordinal</code> in a database?', options: ['It is private', 'It changes when values are inserted or moved', 'It is text', 'It is always 0'], answer: 1, explain: 'Store the name or your own code.' },
    { q: 'Each error needs its own message every time. Enum or not?', options: ['Enum with a var', 'No, a sealed class fits better', 'Enum with entries', 'Enum with ordinal'], answer: 1, explain: 'An enum value exists once, so it cannot carry different data each time.' }
  ]
});
