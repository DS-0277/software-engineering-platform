window.LESSONS.push({
  id: 'smart-casts',
  title: 'Smart Casts',
  summary: 'How the compiler remembers your checks, and when it cannot.',
  sections: [
    {
      heading: 'Check once, use directly',
      html: `
        <p>In many languages you check a type and then convert the value yourself. In Kotlin the check is enough. After <code>if (value is String)</code>, the compiler treats <code>value</code> as a <code>String</code> inside that branch. This is a <b>smart cast</b>.</p>
        <p>It also works after a null check, after an early return, and on the right side of <code>&amp;&amp;</code>.</p>`,
      examples: [
        { code: kt`
fun size(value: Any?): Int {
    if (value == null) return 0            // below here: Any
    if (value is String) return value.length
    if (value is List<*> && value.isNotEmpty()) return value.size
    return 1
}

fun main() {
    println(size("latte"))
    println(size(listOf(1, 2)))
    println(size(null))
    println(size(3.5))
}` }
      ]
    },
    {
      heading: 'The compiler follows the logic',
      html: `
        <p>The compiler also understands negation, <code>when</code>, and checks you store in a local <code>val</code> first.</p>`,
      examples: [
        { code: kt`
fun label(value: Any): String {
    if (value !is Int) return "not a number"
    return "number, plus one is \${value + 1}"
}

fun greet(name: String?): String {
    val known = name != null && name.isNotBlank()
    return if (known) "Hi \${name.trim()}" else "Hi stranger"
}

fun main() {
    println(label(4))
    println(label("4"))
    println(greet(" Ada "))
    println(greet(null))
}` }
      ]
    },
    {
      heading: 'When a smart cast is lost',
      html: `
        <p>A smart cast is only allowed when nothing can change the value between the check and the use. A <code>var</code> <b>property</b> can be changed by other code at any time, so the compiler refuses. It also refuses properties with a custom getter, which may answer differently each time.</p>`,
      examples: [
        { expectError: true, code: kt`
class Order {
    var note: String? = "no sugar"

    fun print() {
        if (note != null) {
            println(note.uppercase())
        }
    }
}

fun main() {
    Order().print()
}` },
        { caption: 'The fix: take a copy. Nobody else can change a local val.', code: kt`
class Order {
    var note: String? = "no sugar"

    fun print() {
        val current = note
        if (current != null) {
            println(current.uppercase())
        }
        println(note?.uppercase())      // often even shorter
    }
}

fun main() {
    Order().print()
}` }
      ],
      tip: 'A local <code>var</code> does get smart casts, as long as no lambda changes it. After an assignment the compiler starts over with the new value.'
    },
    {
      heading: 'Casting by hand',
      html: `
        <p>Sometimes you know more than the compiler. <code>value as String</code> converts and throws a <code>ClassCastException</code> if you are wrong. <code>value as? String</code> gives null instead, which goes well with <code>?:</code>.</p>`,
      examples: [
        { code: kt`
fun main() {
    val value: Any = 42
    println(value as? String ?: "not text")
    println((value as Int) + 1)
}` },
        { expectError: true, code: kt`
fun main() {
    val value: Any = 42
    println(value as String)
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'sm-double',
      title: 'Double anything',
      instructions: '<p>Complete <code>doubled</code>: an <code>Int</code> is multiplied by two, a <code>String</code> is repeated twice, a <code>List</code> gives its size times two. Everything else, also null, gives <code>null</code>. Do not use <code>as</code>.</p>',
      starter: kt`
fun doubled(value: Any?): Any? {
    return null
}

fun main() {
    println(doubled("ha"))
}`,
      hint: 'when (value) { is Int -> value * 2 ... }. For lists write is List<*>.',
      solution: kt`
fun doubled(value: Any?): Any? = when (value) {
    is Int -> value * 2
    is String -> value.repeat(2)
    is List<*> -> value.size * 2
    else -> null
}

fun main() {
    println(doubled("ha"))
}`,
      tests: kt`
test("a number") { assertEquals(14, doubled(7)) }
test("text") { assertEquals("haha", doubled("ha")) }
test("a list") { assertEquals(6, doubled(listOf(1, 2, 3))) }
test("something else") { assertEquals(null, doubled(1.5)); assertEquals(null, doubled(null)) }
test("no as") { assertFalse(Regex("\\bas\\b").containsMatchIn(source), "The smart cast does it for you.") }`
    },
    {
      id: 'sm-property',
      title: 'Fix the lost smart cast',
      instructions: '<p>This class does not compile, because <code>nickname</code> is a <code>var</code> property. Fix <code>badge</code> without changing the property. It returns <code>"[COUNTESS]"</code>, or <code>"[none]"</code> without a nickname.</p>',
      starter: kt`
class Guest(var nickname: String?) {
    fun badge(): String {
        if (nickname != null) {
            return "[" + nickname.uppercase() + "]"
        }
        return "[none]"
    }
}

fun main() {
    println(Guest("Countess").badge())
}`,
      hint: 'val n = nickname, and then check and use n.',
      solution: kt`
class Guest(var nickname: String?) {
    fun badge(): String {
        val n = nickname
        if (n != null) {
            return "[" + n.uppercase() + "]"
        }
        return "[none]"
    }
}

fun main() {
    println(Guest("Countess").badge())
}`,
      tests: kt`
test("with a nickname") { assertEquals("[COUNTESS]", Guest("Countess").badge()) }
test("without") { assertEquals("[none]", Guest(null).badge()) }
test("no !!") { assertFalse("!!" in source, "There is a safer way than !!.") }`
    }
  ],
  quiz: [
    { q: 'After <code>if (x !is String) return</code>, what is the type of <code>x</code>?', options: ['Any', 'String', 'String?', 'Nothing'], answer: 1, explain: 'Everything that is not a String has already left the function.' },
    { q: 'Why does a <code>var</code> property get no smart cast?', options: ['It is slower', 'Other code could change it after the check', 'Properties have no type', 'It must be private'], answer: 1, explain: 'Copy it into a local val, and the check holds.' },
    { q: 'What does <code>5 as? String</code> give?', options: ['"5"', 'null', 'A ClassCastException', '5'], answer: 1, explain: 'as? never throws.' },
    { q: 'In <code>s != null && s.length > 3</code>, why is <code>s.length</code> allowed?', options: ['It is not', 'The right side only runs if s is not null', 'length works on null', 'Because of the brackets'], answer: 1, explain: '&& stops when the left side is false, and the compiler knows it.' }
  ]
});
