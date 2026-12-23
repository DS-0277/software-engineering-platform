window.LESSONS.push({
  id: 'reified',
  title: 'Reified Type Parameters',
  summary: 'The type in the angle brackets disappears before the program runs, unless you keep it.',
  sections: [
    {
      heading: 'Erasure',
      html: `
        <p>Type parameters are there for the compiler. When it has checked everything, it removes them. While the program runs, a <code>List&lt;String&gt;</code> is just a <code>List</code>. This is called <b>type erasure</b>, and it comes from the JVM, but the rules are the same on every platform.</p>
        <p>So you cannot ask <code>x is T</code> in a normal function, and not <code>x is List&lt;String&gt;</code> either.</p>`,
      examples: [
        { expectError: true, code: kt`
fun <T> isA(x: Any): Boolean = x is T

fun main() {
    println(isA<String>("tea"))
}` },
        { expectError: true, code: kt`
fun main() {
    val x: Any = listOf("tea")
    if (x is List<String>) println("text")
}` }
      ]
    },
    {
      heading: 'inline and reified',
      html: `
        <p>An <code>inline</code> function is copied to the place of the call, and there the real type is known. Mark the type parameter as <code>reified</code> ("made real"), and you may use T like a normal type: <code>x is T</code>, <code>T::class</code>.</p>`,
      examples: [
        { code: kt`
inline fun <reified T> isA(x: Any): Boolean = x is T

inline fun <reified T> List<Any>.only(): List<T> {
    val result = mutableListOf<T>()
    for (x in this) if (x is T) result.add(x)
    return result
}

fun main() {
    println(isA<String>("tea"))
    println(isA<Int>("tea"))
    println(listOf(1, "tea", 2.5, "cake").only<String>())
    println(listOf(1, "tea", 2.5).filterIsInstance<Number>())   // the library has it already
}` }
      ]
    },
    {
      heading: 'What it is used for',
      html: `
        <p>You meet reified functions all the time, because they replace the class you would have to pass along otherwise:</p>
        <ul>
          <li><code>filterIsInstance&lt;String&gt;()</code></li>
          <li><code>Json.decodeFromString&lt;User&gt;(text)</code>: which class should be built?</li>
          <li><code>assertFailsWith&lt;IllegalStateException&gt; { }</code> in tests</li>
          <li><code>enumValueOf&lt;Color&gt;("RED")</code></li>
        </ul>`,
      examples: [
        { caption: 'A small storage that finds things by type.', code: kt`
import kotlin.reflect.KClass

class Toolbox {
    val tools = mutableMapOf<KClass<*>, Any>()
    inline fun <reified T : Any> put(tool: T) { tools[T::class] = tool }
    inline fun <reified T : Any> get(): T = tools[T::class] as? T ?: error("no \${T::class.simpleName}")
}

class Hammer { fun hit() = "bang" }

fun main() {
    val box = Toolbox()
    box.put(Hammer())
    println(box.get<Hammer>().hit())
    val h: Hammer = box.get()          // the type comes from the left
    println(h.hit())
}` }
      ]
    },
    {
      heading: 'Limits',
      html: `
        <ul>
          <li>Only for <code>inline</code> functions. Classes cannot have reified parameters.</li>
          <li>You need a real type at the call. A normal <code>T</code> of another function will not do.</li>
          <li>You still cannot write <code>T()</code>. Pass a constructor reference: <code>create: () -&gt; T</code>.</li>
          <li>Java code cannot call reified functions.</li>
        </ul>
        <p>And <code>x is T</code> looks at the outer class only. If you ask for <code>List&lt;Int&gt;</code>, only "is it a list?" is checked. <code>typeOf&lt;T&gt;()</code> gives you the complete type.</p>`,
      examples: [
        { code: kt`
import kotlin.reflect.typeOf

inline fun <reified T> nameOf() = T::class.simpleName
inline fun <reified T> fullNameOf() = typeOf<T>().toString()

fun main() {
    println(nameOf<List<String>>())
    println(fullNameOf<List<String>>())
}` }
      ],
      tip: 'Keep reified functions small. They are copied to every call, so put the real work into a normal function that takes a <code>KClass</code>.'
    }
  ],
  exercises: [
    {
      id: 're-first',
      title: 'The first of a kind',
      instructions: '<p>Write <code>firstOf&lt;T&gt;()</code>, an extension of <code>List&lt;Any&gt;</code> that returns the first element of type <code>T</code>, or null.</p>',
      starter: kt`
fun <T> List<Any>.firstOf(): T? {
    return null
}

fun main() {
    println(listOf(1, "tea", 2.5).firstOf<String>())
}`,
      hint: 'inline fun <reified T> ... = firstOrNull { it is T } as T?',
      solution: kt`
inline fun <reified T> List<Any>.firstOf(): T? = firstOrNull { it is T } as T?

fun main() {
    println(listOf(1, "tea", 2.5).firstOf<String>())
}`,
      tests: kt`
val mixed = listOf(1, "tea", 2.5, "cake", 7)
test("text") { assertEquals("tea", mixed.firstOf<String>()) }
test("Double") { assertEquals(2.5, mixed.firstOf<Double>()) }
test("not there") { assertEquals(null, mixed.firstOf<Boolean>()) }`
    },
    {
      id: 're-bus',
      title: 'An event bus',
      instructions: `<p>Complete the <code>Bus</code>. <code>on&lt;E&gt; { }</code> registers a listener for one kind of event. <code>send(event)</code> calls all listeners that fit.</p>
        <p>Hint for the design: store a list of <code>(Any) -> Unit</code>. Each stored lambda checks the type itself.</p>`,
      starter: kt`
class Bus {
    val listeners = mutableListOf<(Any) -> Unit>()
    fun <E> on(action: (E) -> Unit) {}
    fun send(event: Any) {}
}

data class Paid(val sum: Int)
data class Left(val name: String)

fun main() {
    val bus = Bus()
    bus.on<Paid> { println("got \${it.sum}") }
    bus.send(Paid(5))
    bus.send(Left("Ada"))
}`,
      hint: 'inline fun <reified E> on(crossinline action: (E) -> Unit) { listeners.add { event -> if (event is E) action(event) } }',
      solution: kt`
class Bus {
    val listeners = mutableListOf<(Any) -> Unit>()
    inline fun <reified E> on(crossinline action: (E) -> Unit) {
        listeners.add { event -> if (event is E) action(event) }
    }
    fun send(event: Any) { listeners.forEach { it(event) } }
}

data class Paid(val sum: Int)
data class Left(val name: String)

fun main() {
    val bus = Bus()
    bus.on<Paid> { println("got \${it.sum}") }
    bus.send(Paid(5))
    bus.send(Left("Ada"))
}`,
      tests: kt`
test("only the right kind") { val b = Bus(); val log = mutableListOf<String>(); b.on<Paid> { log.add("paid \${it.sum}") }; b.on<Left> { log.add("left \${it.name}") }; b.send(Paid(5)); b.send(Left("Ada")); assertEquals(listOf("paid 5", "left Ada"), log.toList()) }
test("two listeners for one kind") { val b = Bus(); var n = 0; b.on<Paid> { n++ }; b.on<Paid> { n++ }; b.send(Paid(1)); assertEquals(2, n) }`
    }
  ],
  quiz: [
    { q: 'What is type erasure?', options: ['Variables are deleted', 'Type arguments such as &lt;String&gt; are gone at run time', 'The compiler skips checks', 'Casts are removed'], answer: 1, explain: 'A List&lt;String&gt; is then only a List.' },
    { q: 'What does a <code>reified</code> parameter need?', options: ['An inline function', 'A class', 'Reflection on the JVM', 'A bound'], answer: 0, explain: 'The code is copied to the call, and the real type is written there.' },
    { q: 'Which is possible with a reified T?', options: ['<code>T()</code>', '<code>x is T</code>', 'Using it from Java', 'Using it in a class header'], answer: 1, explain: 'And T::class.' },
    { q: 'Which library function uses a reified type?', options: ['map', 'filterIsInstance&lt;T&gt;()', 'sorted', 'println'], answer: 1, explain: 'It has to check each element against T.' }
  ]
});
