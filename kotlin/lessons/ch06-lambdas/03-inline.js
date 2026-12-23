window.LESSONS.push({
  id: 'inline-functions',
  title: 'Inline Functions',
  summary: 'What a lambda costs, how inline removes that cost, and the special return it makes possible.',
  sections: [
    {
      heading: 'The price of a lambda',
      html: `
        <p>A lambda that captures variables becomes an object each time the line runs, and calling it is a call through that object. Usually nobody notices. In a loop that runs a million times, it adds up.</p>
        <p>Write <code>inline</code> in front of a function, and the compiler copies the function's body <b>and the lambda's body</b> to the place of the call. No object, no call. <code>filter</code>, <code>map</code>, <code>forEach</code>, <code>let</code> and <code>repeat</code> are all inline.</p>`,
      examples: [
        { code: kt`
inline fun timesThree(action: (Int) -> Unit) {
    action(1)
    action(2)
    action(3)
}

fun main() {
    var sum = 0
    timesThree { sum += it }
    // After inlining there is no lambda left:
    //   sum += 1
    //   sum += 2
    //   sum += 3
    println(sum)
}` }
      ],
      tip: 'Use <code>inline</code> for small functions that take lambdas. For an ordinary function it only makes the program larger, and the compiler warns you.'
    },
    {
      heading: 'return leaves the outer function',
      html: `
        <p>Because the lambda's code ends up inside your function, a plain <code>return</code> in it can leave <b>your</b> function. This is a <b>non-local return</b>. It works only with inline functions. That is why you can <code>return</code> from inside a <code>forEach</code>. <code>break</code> and <code>continue</code> work in inlined lambdas as well.</p>`,
      examples: [
        { code: kt`
fun firstLong(words: List<String>): String? {
    words.forEach {
        if (it.length > 4) return it      // leaves firstLong
    }
    return null
}

fun main() {
    println(firstLong(listOf("tea", "latte", "mocha")))

    for (table in 1..3) {
        listOf("tea", "stop", "cake").forEach {
            if (it == "stop") continue     // next table
            println("$table $it")
        }
    }
}` },
        { expectError: true, caption: 'Without inline, a plain return is not possible.', code: kt`
fun each(words: List<String>, action: (String) -> Unit) {
    for (w in words) action(w)
}

fun find(words: List<String>): String? {
    each(words) { if (it.length > 4) return it }
    return null
}

fun main() {
    println(find(listOf("latte")))
}` }
      ]
    },
    {
      heading: 'noinline and crossinline',
      html: `
        <p>An inlined lambda no longer exists as an object. So you cannot store it or pass it to an ordinary function. If you need that for one of the parameters, mark it <code>noinline</code>.</p>
        <p><code>crossinline</code> is the middle way: the lambda is still inlined, but it is called from another place, such as inside an object or another lambda. There a <code>return</code> would make no sense, so it is forbidden.</p>`,
      examples: [
        { code: kt`
val saved = mutableListOf<() -> Unit>()

inline fun runAndSave(now: () -> Unit, noinline later: () -> Unit) {
    now()
    saved.add(later)          // needs a real object
}

inline fun safely(crossinline action: () -> Unit): () -> Unit = {
    try { action() } catch (e: Exception) { println("failed: \${e.message}") }
}

fun main() {
    runAndSave({ println("now") }, { println("later") })
    println("in between")
    saved.forEach { it() }
    safely { error("no milk") }()
}` }
      ]
    },
    {
      heading: 'What inline cannot do',
      html: `
        <ul>
          <li>A public inline function may only use public things, because its code is copied into other people's modules.</li>
          <li>Recursive functions cannot be inlined.</li>
          <li>If you change an inline function in a library, its users must recompile to get the change.</li>
        </ul>
        <p>Inline has one more talent: with it, a type parameter can survive until run time. That is <code>reified</code>, in lesson 8.4.</p>`
    }
  ],
  exercises: [
    {
      id: 'il-find',
      title: 'Leave from inside',
      instructions: '<p>Complete <code>firstNegative</code> with <code>forEach</code> and a non-local <code>return</code>. It returns the first number below 0, or 0 if there is none. No <code>for</code> loop and no <code>find</code>.</p>',
      starter: kt`
fun firstNegative(numbers: List<Int>): Int {
    return 0
}

fun main() {
    println(firstNegative(listOf(4, -2, -7)))
}`,
      hint: 'numbers.forEach { if (it < 0) return it }',
      solution: kt`
fun firstNegative(numbers: List<Int>): Int {
    numbers.forEach { if (it < 0) return it }
    return 0
}

fun main() {
    println(firstNegative(listOf(4, -2, -7)))
}`,
      tests: kt`
test("finds it") { assertEquals(-2, firstNegative(listOf(4, -2, -7))) }
test("none") { assertEquals(0, firstNegative(listOf(1, 2))) }
test("with forEach") { assertTrue("forEach" in source, "Use forEach here.") }`
    },
    {
      id: 'il-unless',
      title: 'Your own control structure',
      instructions: '<p>Write an <code>inline</code> function <code>unless(condition: Boolean, action: () -> Unit)</code> that runs the action when the condition is <b>false</b>. Then finish <code>open</code>: with <code>unless</code> and <code>return</code> it gives <code>"closed"</code> when there is no staff.</p>',
      starter: kt`
// write unless here

fun open(staff: Int): String {
    return "open"
}

fun main() {
    println(open(0))
}`,
      hint: 'inline fun unless(...) { if (!condition) action() }. In open: unless(staff > 0) { return "closed" }',
      solution: kt`
inline fun unless(condition: Boolean, action: () -> Unit) {
    if (!condition) action()
}

fun open(staff: Int): String {
    unless(staff > 0) { return "closed" }
    return "open"
}

fun main() {
    println(open(0))
}`,
      tests: kt`
test("runs when false") { var n = 0; unless(false) { n++ }; unless(true) { n++ }; assertEquals(1, n) }
test("open and closed") { assertEquals(listOf("closed", "open"), listOf(open(0), open(2))) }
test("is inline") { assertTrue(Regex("inline\\s+fun\\s+unless").containsMatchIn(source), "Mark unless as inline.") }`
    }
  ],
  quiz: [
    { q: 'What does <code>inline</code> do?', options: ['Runs the function in parallel', 'Copies the body to the place of the call', 'Makes the function private', 'Stores the result'], answer: 1, explain: 'The lambda\'s body is copied along, so no object is needed for it.' },
    { q: 'Inside <code>list.forEach { return }</code>, what is left?', options: ['Only the lambda', 'The function around it', 'The program', 'Nothing, it is an error'], answer: 1, explain: 'forEach is inline, so this is a non-local return.' },
    { q: 'You want to store a lambda parameter of an inline function. What do you need?', options: ['crossinline', 'noinline', 'lateinit', 'reified'], answer: 1, explain: 'An inlined lambda is not an object, so it cannot be stored.' },
    { q: 'When is <code>inline</code> worth it?', options: ['For every function', 'For small functions that take lambdas', 'For long functions', 'For recursive functions'], answer: 1, explain: 'That is where it saves objects and calls.' }
  ]
});
