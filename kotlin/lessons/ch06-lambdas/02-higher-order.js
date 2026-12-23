window.LESSONS.push({
  id: 'higher-order',
  title: 'Higher-Order Functions and Closures',
  summary: 'Functions that take or return functions, and lambdas that remember the variables around them.',
  sections: [
    {
      heading: 'Passing a function',
      html: `
        <p>A <b>higher-order function</b> takes a function as a parameter or returns one. It lets you write the frame once and leave the interesting part open.</p>`,
      examples: [
        { code: kt`
fun repeatUntil(limit: Int, action: (Int) -> Boolean): Int {
    for (attempt in 1..limit) {
        if (action(attempt)) return attempt
    }
    return -1
}

fun main() {
    val needed = repeatUntil(5) { attempt ->
        println("attempt $attempt")
        attempt * attempt > 5
    }
    println("done after $needed")
}` }
      ]
    },
    {
      heading: 'Returning a function',
      html: `
        <p>A function can build another one and hand it out. Below, <code>discount(20)</code> does not calculate a price. It gives you a function that will.</p>`,
      examples: [
        { code: kt`
fun discount(percent: Int): (Int) -> Int = { price -> price - price * percent / 100 }

fun main() {
    val summer = discount(20)
    val staff = discount(50)
    println(summer(100))
    println(staff(100))
    println(listOf(10, 40).map(summer))
}` }
      ]
    },
    {
      heading: 'Closures remember',
      html: `
        <p>A lambda can use the variables of the place where it was written, even after that place is long finished. Such a lambda is a <b>closure</b>. It does not take a copy. It holds the variable itself, so it sees later changes, and may even make them. In Java that is not allowed.</p>`,
      examples: [
        { code: kt`
fun counter(): () -> Int {
    var count = 0
    return { ++count }
}

fun main() {
    val a = counter()
    val b = counter()
    println(a())
    println(a())
    println(b())            // has its own count

    var total = 0
    listOf(3, 5, 2).forEach { total += it }
    println(total)
}` }
      ]
    },
    {
      heading: 'Defaults and optional functions',
      html: `
        <p>A function parameter can have a default, like any other. An empty lambda <code>{}</code> means "do nothing", which is often easier than allowing null.</p>`,
      examples: [
        { code: kt`
fun download(file: String, onProgress: (Int) -> Unit = {}, transform: (String) -> String = { it }): String {
    for (p in listOf(50, 100)) onProgress(p)
    return transform("content of $file")
}

fun main() {
    println(download("a.txt"))
    println(download("b.txt", onProgress = { println("$it%") }))
    println(download("c.txt") { it.uppercase() })
}` }
      ],
      tip: 'If a function takes several lambdas, name them in the call. Only the last one can stand outside the brackets, and the reader has to know which one that is.'
    }
  ],
  exercises: [
    {
      id: 'ho-twice',
      title: 'Do it twice',
      instructions: '<p>Write <code>twice(f: (Int) -> Int): (Int) -> Int</code>. It returns a function that applies <code>f</code> two times: <code>twice { it + 3 }(10)</code> is 16.</p>',
      starter: kt`
fun twice(f: (Int) -> Int): (Int) -> Int {
    return f
}

fun main() {
    println(twice { it + 3 }(10))
}`,
      hint: 'return { n -> f(f(n)) }',
      solution: kt`
fun twice(f: (Int) -> Int): (Int) -> Int {
    return { n -> f(f(n)) }
}

fun main() {
    println(twice { it + 3 }(10))
}`,
      tests: kt`
test("plus three, twice") { assertEquals(16, twice { it + 3 }(10)) }
test("doubling, twice") { assertEquals(20, twice { it * 2 }(5)) }
test("twice of twice") { assertEquals(4, twice(twice { it + 1 })(0)) }`
    },
    {
      id: 'ho-measure',
      title: 'Before and after',
      instructions: '<p>Write <code>logged(name: String, action: () -> Int): Int</code>. It prints <code>"start NAME"</code>, runs the action, prints <code>"end NAME"</code> and returns the result of the action.</p>',
      starter: kt`
fun logged(name: String, action: () -> Int): Int {
    return 0
}

fun main() {
    val sum = logged("sum") { 2 + 3 }
    println(sum)
}`,
      hint: 'Keep the result in a val, print the end line, then return it.',
      solution: kt`
fun logged(name: String, action: () -> Int): Int {
    println("start $name")
    val result = action()
    println("end $name")
    return result
}

fun main() {
    val sum = logged("sum") { 2 + 3 }
    println(sum)
}`,
      tests: kt`
test("returns the result") { assertEquals(42, logged("x") { 42 }) }
test("in the right order") { assertEquals("start tea\npour\nend tea", printed { logged("tea") { println("pour"); 1 } }) }`
    },
    {
      id: 'ho-limiter',
      title: 'Only the first few times',
      instructions: '<p>Write <code>limited(times: Int, action: () -> Unit): () -> Boolean</code>. The returned function runs the action and gives <code>true</code>, but only the first <code>times</code> calls. After that it does nothing and gives <code>false</code>.</p>',
      starter: kt`
fun limited(times: Int, action: () -> Unit): () -> Boolean {
    return { true }
}

fun main() {
    val ring = limited(2) { println("ding") }
    println(ring())
    println(ring())
    println(ring())
}`,
      hint: 'var left = times outside the returned lambda. Inside: if (left > 0) { left--; action(); true } else false',
      solution: kt`
fun limited(times: Int, action: () -> Unit): () -> Boolean {
    var left = times
    return {
        if (left > 0) {
            left--
            action()
            true
        } else {
            false
        }
    }
}

fun main() {
    val ring = limited(2) { println("ding") }
    println(ring())
    println(ring())
    println(ring())
}`,
      tests: kt`
var n = 0
val f = limited(2) { n++ }
test("the first two work") { assertEquals(listOf(true, true, false, false), List(4) { f() }) }
test("the action ran twice") { assertEquals(2, n) }
test("every limiter counts alone") { val g = limited(1) {}; val h = limited(1) {}; g(); assertTrue(h()) }`
    }
  ],
  quiz: [
    { q: 'What is a closure?', options: ['A lambda without parameters', 'A lambda that uses variables from around it', 'A private function', 'The end of a block'], answer: 1, explain: 'It keeps those variables alive as long as it exists.' },
    { q: 'A lambda captured <code>var x</code>, and x is changed later. What does the lambda see?', options: ['The old value', 'The new value', 'null', 'An error'], answer: 1, explain: 'It holds the variable, not a copy of its value.' },
    { q: 'What does <code>fun f(): (Int) -> Int</code> return?', options: ['An Int', 'A function', 'A pair', 'Unit'], answer: 1, explain: 'You can call the result: f()(3).' },
    { q: 'What is <code>{}</code> as a default for <code>onDone: () -> Unit</code>?', options: ['null', 'A function that does nothing', 'An empty map', 'A syntax error'], answer: 1, explain: 'Then the function can call onDone() without checking anything.' }
  ]
});
