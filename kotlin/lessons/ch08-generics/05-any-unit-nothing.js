window.LESSONS.push({
  id: 'any-unit-nothing',
  title: 'Any, Unit and Nothing',
  summary: 'The three special types at the edges of the type system, and what they are good for.',
  sections: [
    {
      heading: 'Any: the top',
      html: `
        <p>Every class has <code>Any</code> as its topmost parent. It brings just three functions: <code>equals</code>, <code>hashCode</code> and <code>toString</code>. Above it there is only <code>Any?</code>, which includes null.</p>`,
      examples: [
        { code: kt`
fun describe(x: Any?): String = when (x) {
    null -> "nothing here"
    is String -> "text of length \${x.length}"
    is Int -> "a number"
    else -> "a \${x::class.simpleName}"
}

fun main() {
    println(listOf("tea", 3, null, 2.5).map { describe(it) })
}` }
      ]
    },
    {
      heading: 'Unit: nothing interesting',
      html: `
        <p>A function without a result returns <code>Unit</code>. It is a real type with exactly one value, which is also called <code>Unit</code>. Java has <code>void</code>, which is not a type, and so needs special cases everywhere. In Kotlin <code>(Int) -&gt; Unit</code> is a function type like all the others.</p>`,
      examples: [
        { code: kt`
fun hello() { println("hi") }

fun <T> timed(block: () -> T): T {
    println("start")
    return block().also { println("end") }
}

fun main() {
    println(hello())
    timed { hello() }            // T is Unit here
    println(timed { 6 * 7 })     // and Int here
}` }
      ]
    },
    {
      heading: 'Nothing: never comes back',
      html: `
        <p><code>Nothing</code> is the type with <b>no</b> value at all. A function with this result never returns normally: it always throws, or runs forever. The compiler uses that: code after it cannot be reached, and in an expression the branch does not matter for the type.</p>
        <p><code>throw</code>, <code>return</code>, <code>break</code> and <code>continue</code> are expressions of type <code>Nothing</code>. That is why they fit on the right side of <code>?:</code>.</p>`,
      examples: [
        { code: kt`
fun fail(what: String): Nothing = throw IllegalArgumentException("wrong: $what")

fun price(name: String): Int = when (name) {
    "tea" -> 2
    "cake" -> 5
    else -> fail(name)          // no Int needed here
}

fun main() {
    println(price("tea"))
    val drink: String? = null
    val name = drink ?: "water"
    println(name)
    println(runCatching { price("shoe") }.exceptionOrNull()?.message)
}` }
      ]
    },
    {
      heading: 'The bottom of the tree',
      html: `
        <p>Nothing is a subtype of <b>every</b> other type. That sounds strange, but it is safe: you will never hold a value of it. It explains some types you may meet:</p>
        <ul>
          <li><code>emptyList()</code> is internally a <code>List&lt;Nothing&gt;</code>. Because of <code>out</code> it fits wherever a list is wanted.</li>
          <li><code>null</code> alone has the type <code>Nothing?</code>. It fits every nullable type.</li>
          <li><code>data object Loading : State&lt;Nothing&gt;</code>: a state without data, which fits for any type of data.</li>
        </ul>`,
      examples: [
        { code: kt`
sealed interface State<out T>
data class Ready<T>(val data: T) : State<T>
data class Failed(val why: String) : State<Nothing>
data object Loading : State<Nothing>

fun show(state: State<List<String>>): String = when (state) {
    is Ready -> state.data.joinToString()
    is Failed -> "Sorry: \${state.why}"
    Loading -> "..."
}

fun main() {
    println(show(Loading))
    println(show(Ready(listOf("tea", "cake"))))
    println(show(Failed("no network")))
}` }
      ],
      tip: '<code>TODO()</code> returns <code>Nothing</code> too. So you can write <code>fun price(): Int = TODO()</code>, and everything compiles until somebody calls it.'
    }
  ],
  exercises: [
    {
      id: 'an-nothing',
      title: 'Stop with a message',
      instructions: '<p>Write <code>reject(field)</code>, which always throws an <code>IllegalArgumentException</code> with the message <code>"field is missing"</code> (with the real name). Choose its result type so that <code>register</code> compiles without change.</p>',
      starter: kt`
fun reject(field: String) {
    throw IllegalArgumentException("$field is missing")
}

fun register(name: String?, age: Int?): String {
    val n: String = name ?: reject("name")
    val a: Int = age ?: reject("age")
    return "$n, $a"
}

fun main() {
    println(register("Ada", 36))
}`,
      hint: 'fun reject(field: String): Nothing',
      solution: kt`
fun reject(field: String): Nothing {
    throw IllegalArgumentException("$field is missing")
}

fun register(name: String?, age: Int?): String {
    val n: String = name ?: reject("name")
    val a: Int = age ?: reject("age")
    return "$n, $a"
}

fun main() {
    println(register("Ada", 36))
}`,
      tests: kt`
test("complete") { assertEquals("Ada, 36", register("Ada", 36)) }
test("name missing") { assertEquals("name is missing", assertThrows<IllegalArgumentException> { register(null, 3) }.message) }
test("age missing") { assertEquals("age is missing", assertThrows<IllegalArgumentException> { register("Ada", null) }.message) }`
    },
    {
      id: 'an-result',
      title: 'Success or failure',
      instructions: `<p>Build your own small result type.</p>
        <ol>
          <li>A sealed interface <code>Outcome</code> with a type parameter that only comes out.</li>
          <li><code>data class Success</code> with a <code>value</code>, <code>data class Failure</code> with a <code>message: String</code> and no data type.</li>
          <li>A function <code>map</code> on <code>Outcome</code> that changes the value of a success and leaves a failure alone.</li>
          <li><code>getOr(other)</code>, which gives the value or something else.</li>
        </ol>`,
      starter: kt`
// your code here

fun main() {
    // val a: Outcome<Int> = Success(4)
    // println(a.map { it * 2 }.getOr(0))
}`,
      hint: 'fun <T, R> Outcome<T>.map(change: (T) -> R): Outcome<R> = when (this) { is Success -> Success(change(value)); is Failure -> this }',
      solution: kt`
sealed interface Outcome<out T>
data class Success<T>(val value: T) : Outcome<T>
data class Failure(val message: String) : Outcome<Nothing>

fun <T, R> Outcome<T>.map(change: (T) -> R): Outcome<R> = when (this) {
    is Success -> Success(change(value))
    is Failure -> this
}

fun <T> Outcome<T>.getOr(other: T): T = when (this) {
    is Success -> value
    is Failure -> other
}

fun main() {
    val a: Outcome<Int> = Success(4)
    println(a.map { it * 2 }.getOr(0))
}`,
      tests: kt`
val good: Outcome<Int> = Success(4)
val bad: Outcome<Int> = Failure("no")
test("map changes a success") { assertEquals<Any>(Success("44"), good.map { "$it$it" }) }
test("map leaves a failure") { assertEquals<Any>(Failure("no"), bad.map { it + 1 }) }
test("getOr") { assertEquals(4, good.getOr(0)); assertEquals(0, bad.getOr(0)) }
test("fits a wider type") { val any: Outcome<Any> = good; assertEquals<Any>(4, any.getOr("x")) }`
    }
  ],
  quiz: [
    { q: 'How many values does <code>Unit</code> have?', options: ['None', 'One', 'Two', 'Endless'], answer: 1, explain: 'And Nothing has none.' },
    { q: 'What does the result type <code>Nothing</code> say?', options: ['The function returns null', 'The function never returns normally', 'The function does nothing', 'The result is ignored'], answer: 1, explain: 'It always throws, or never ends.' },
    { q: 'Why may you write <code>val n: String = x ?: return</code>?', options: ['return gives a String', 'return has the type Nothing, which fits every type', 'It is a special rule for ?:', 'You may not'], answer: 1, explain: 'If return is reached, n never gets a value.' },
    { q: 'What is the type of <code>null</code> on its own?', options: ['Any?', 'Nothing?', 'Unit?', 'It has none'], answer: 1, explain: 'So it fits every nullable type and no other.' },
    { q: 'Why is a loading state often <code>State&lt;Nothing&gt;</code>?', options: ['It is faster', 'It has no data and, with out, fits a State of anything', 'It cannot be printed', 'Because it is an object'], answer: 1, explain: 'Nothing is a subtype of every type.' }
  ],
  project: {
    id: 'an-registry',
    title: 'Project: A typed settings store',
    instructions: `<p>Build a store for settings of different types that never needs a cast from the outside.</p>
      <ol>
        <li><code>class Key&lt;T : Any&gt;(val name: String, val default: T)</code></li>
        <li><code>class Settings</code> with <code>operator fun &lt;T : Any&gt; set(key: Key&lt;T&gt;, value: T)</code> and <code>operator fun &lt;T : Any&gt; get(key: Key&lt;T&gt;): T</code>. Without a stored value, <code>get</code> gives the default.</li>
        <li><code>onChange(key) { old, new -> }</code> registers a listener with the right types. It is called only if the value really changed.</li>
        <li><code>names()</code>: the names of all stored keys, sorted.</li>
      </ol>
      <p>Inside the class you will need one unchecked cast. Hide it there, with <code>@Suppress("UNCHECKED_CAST")</code>, so nobody else ever has to.</p>`,
    starter: kt`
class Key<T : Any>(val name: String, val default: T)

class Settings {
    // your code here
}

val Volume = Key("volume", 5)
val Theme = Key("theme", "warm")

fun main() {
    // val s = Settings()
    // s[Volume] = 8
    // println(s[Volume] + 1)
    // println(s[Theme].uppercase())
}`,
    hint: 'Store values in a mutableMapOf<Key<*>, Any>() and listeners in a mutableMapOf<Key<*>, MutableList<(Any, Any) -> Unit>>(). onChange wraps the typed lambda: { old, new -> action(old as T, new as T) }.',
    solution: kt`
class Key<T : Any>(val name: String, val default: T)

@Suppress("UNCHECKED_CAST")
class Settings {
    private val values = mutableMapOf<Key<*>, Any>()
    private val listeners = mutableMapOf<Key<*>, MutableList<(Any, Any) -> Unit>>()

    operator fun <T : Any> get(key: Key<T>): T = values[key] as T? ?: key.default

    operator fun <T : Any> set(key: Key<T>, value: T) {
        val old = get(key)
        values[key] = value
        if (old != value) listeners[key]?.forEach { it(old, value) }
    }

    fun <T : Any> onChange(key: Key<T>, action: (T, T) -> Unit) {
        listeners.getOrPut(key) { mutableListOf() }.add { old, new -> action(old as T, new as T) }
    }

    fun names(): List<String> = values.keys.map { it.name }.sorted()
}

val Volume = Key("volume", 5)
val Theme = Key("theme", "warm")

fun main() {
    val s = Settings()
    s[Volume] = 8
    println(s[Volume] + 1)
    println(s[Theme].uppercase())
}`,
    tests: kt`
test("defaults") { val s = Settings(); assertEquals(5, s[Volume]); assertEquals("warm", s[Theme]) }
test("stored values keep their type") { val s = Settings(); s[Volume] = 8; assertEquals(9, s[Volume] + 1); s[Theme] = "dark"; assertEquals(4, s[Theme].length) }
test("listeners") { val s = Settings(); val log = mutableListOf<String>(); s.onChange(Volume) { old, new -> log.add("\${old + 0} to \${new + 0}") }; s[Volume] = 7; s[Volume] = 7; s[Theme] = "x"; assertEquals(listOf("5 to 7"), log.toList()) }
test("names") { val s = Settings(); s[Volume] = 1; s[Theme] = "x"; assertEquals(listOf("theme", "volume"), s.names()) }`
  }
});
