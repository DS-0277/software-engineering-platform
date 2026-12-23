window.LESSONS.push({
  id: 'sealed',
  title: 'Sealed Classes and Interfaces',
  summary: 'Families of types that are complete: each case with its own data, and the compiler knows them all.',
  sections: [
    {
      heading: 'One of these, and nothing else',
      html: `
        <p>A payment is made in cash, by card or with a voucher. Each kind needs different data. An enum cannot carry it, and an open class could get new kinds from anywhere.</p>
        <p>A <code>sealed interface</code> (or <code>sealed class</code>) is a family with a closed door: all direct members are declared in the same module and package, usually in the same file. So the compiler knows the full list.</p>`,
      examples: [
        { code: kt`
sealed interface Payment
data class Cash(val given: Int) : Payment
data class Card(val lastDigits: String) : Payment
data object Voucher : Payment

fun receipt(payment: Payment): String = when (payment) {
    is Cash -> "cash, given \${payment.given}"
    is Card -> "card ending in \${payment.lastDigits}"
    Voucher -> "voucher"
}

fun main() {
    listOf(Cash(20), Card("4242"), Voucher).forEach { println(receipt(it)) }
}` }
      ],
      tip: 'Notice that there is no <code>else</code>. Add a fourth kind of payment, and every such <code>when</code> becomes a compile error until it is handled.'
    },
    {
      heading: 'Success or failure as a type',
      html: `
        <p>A sealed family is the best way to say "this can go wrong, and here is how". Unlike an exception it is visible in the return type. Unlike null it can explain itself.</p>`,
      examples: [
        { code: kt`
sealed interface LoginResult {
    data class Success(val user: String) : LoginResult
    data class WrongPassword(val triesLeft: Int) : LoginResult
    data object Locked : LoginResult
}

fun login(user: String, password: String, tries: Int): LoginResult = when {
    tries >= 3 -> LoginResult.Locked
    password == "secret" -> LoginResult.Success(user)
    else -> LoginResult.WrongPassword(2 - tries)
}

fun main() {
    for (result in listOf(login("ada", "secret", 0), login("ada", "guess", 1), login("ada", "secret", 3))) {
        println(result)
    }
}` }
      ]
    },
    {
      heading: 'States of a screen',
      html: `
        <p>The other classic is state. A screen with three variables, <code>isLoading</code>, <code>error</code> and <code>items</code>, has combinations that make no sense: loading <b>and</b> an error? A sealed state allows only the ones that exist. People call this <b>making illegal states impossible</b>.</p>`,
      examples: [
        { code: kt`
sealed interface Screen {
    data object Loading : Screen
    data class Failed(val reason: String, val canRetry: Boolean) : Screen
    data class Ready(val items: List<String>) : Screen
}

fun render(screen: Screen): String = when (screen) {
    Screen.Loading -> "..."
    is Screen.Failed -> "Sorry: \${screen.reason}" + if (screen.canRetry) " [Try again]" else ""
    is Screen.Ready -> screen.items.joinToString()
}

fun main() {
    println(render(Screen.Loading))
    println(render(Screen.Failed("no network", canRetry = true)))
    println(render(Screen.Ready(listOf("tea", "cake"))))
}` }
      ]
    },
    {
      heading: 'Class or interface, enum or sealed?',
      html: `
        <table class="tbl">
          <tr><th>You need</th><th>Use</th></tr>
          <tr><td>A fixed list of values, the same data for each</td><td><code>enum class</code></td></tr>
          <tr><td>A fixed list of <b>kinds</b>, each with its own data</td><td><code>sealed interface</code></td></tr>
          <tr><td>The same, plus stored data all kinds share</td><td><code>sealed class</code></td></tr>
          <tr><td>Kinds that other people may add</td><td>an ordinary interface</td></tr>
        </table>`,
      examples: [
        { code: kt`
sealed class Task(val title: String) {          // every task stores a title
    class Todo(title: String, val due: Int) : Task(title)
    class Done(title: String) : Task(title)
}

fun main() {
    val tasks: List<Task> = listOf(Task.Todo("water plants", 3), Task.Done("buy tea"))
    for (t in tasks) println(t.title + if (t is Task.Todo) ", due in \${t.due} days" else "")
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'se-shape',
      title: 'Areas of shapes',
      instructions: '<p>Complete the family: <code>Square(side)</code>, <code>Rectangle(width, height)</code> and a data object <code>Dot</code>. Then write <code>area</code> with a <code>when</code> and no <code>else</code>. A dot has the area 0. Use <code>Int</code> everywhere.</p>',
      starter: kt`
sealed interface Shape
data class Square(val side: Int) : Shape

fun area(shape: Shape): Int = when (shape) {
    is Square -> shape.side * shape.side
}

fun main() {
    println(area(Square(3)))
}`,
      hint: 'data class Rectangle(val width: Int, val height: Int) : Shape and data object Dot : Shape',
      solution: kt`
sealed interface Shape
data class Square(val side: Int) : Shape
data class Rectangle(val width: Int, val height: Int) : Shape
data object Dot : Shape

fun area(shape: Shape): Int = when (shape) {
    is Square -> shape.side * shape.side
    is Rectangle -> shape.width * shape.height
    Dot -> 0
}

fun main() {
    println(area(Square(3)))
}`,
      tests: kt`
test("square") { assertEquals(9, area(Square(3))) }
test("rectangle") { assertEquals(10, area(Rectangle(2, 5))) }
test("dot") { assertEquals(0, area(Dot)) }
test("no else") { assertFalse(Regex("\\belse\\b").containsMatchIn(source), "The compiler knows all shapes. Leave else out.") }`
    },
    {
      id: 'se-parse',
      title: 'A result that explains itself',
      instructions: `<p>Write <code>parseAge(text: String): AgeResult</code>:</p>
        <ul><li>not a number gives <code>AgeResult.NotANumber</code></li><li>less than 0 or more than 150 gives <code>AgeResult.OutOfRange(age)</code></li><li>otherwise <code>AgeResult.Ok(age)</code></li></ul>`,
      starter: kt`
sealed interface AgeResult {
    data class Ok(val age: Int) : AgeResult
    data class OutOfRange(val age: Int) : AgeResult
    data object NotANumber : AgeResult
}

fun parseAge(text: String): AgeResult {
    return AgeResult.NotANumber
}

fun main() {
    println(parseAge("36"))
}`,
      hint: 'val age = text.toIntOrNull() ?: return AgeResult.NotANumber',
      solution: kt`
sealed interface AgeResult {
    data class Ok(val age: Int) : AgeResult
    data class OutOfRange(val age: Int) : AgeResult
    data object NotANumber : AgeResult
}

fun parseAge(text: String): AgeResult {
    val age = text.toIntOrNull() ?: return AgeResult.NotANumber
    return if (age in 0..150) AgeResult.Ok(age) else AgeResult.OutOfRange(age)
}

fun main() {
    println(parseAge("36"))
}`,
      tests: kt`
test("a good age") { assertEquals(AgeResult.Ok(36), parseAge("36")) }
test("too old, too young") { assertEquals(AgeResult.OutOfRange(200), parseAge("200")); assertEquals(AgeResult.OutOfRange(-1), parseAge("-1")) }
test("not a number") { assertEquals(AgeResult.NotANumber, parseAge("old")) }`
    }
  ],
  quiz: [
    { q: 'Where may the direct members of a sealed interface be declared?', options: ['Anywhere', 'In the same package and module', 'Only inside its braces', 'In another module'], answer: 1, explain: 'That is what lets the compiler know them all.' },
    { q: 'What is the advantage over an enum?', options: ['It is faster', 'Each kind can carry its own data', 'It has more values', 'It can be null'], answer: 1, explain: 'And there can be many objects of each kind.' },
    { q: 'Why is a sealed state better than several Booleans?', options: ['It needs less memory', 'Combinations that make no sense cannot be built', 'It can be printed', 'Booleans are slow'], answer: 1, explain: 'Loading and failed at the same time simply does not exist any more.' },
    { q: 'You add a new kind to a sealed family. What happens to a <code>when</code> without else that gives a value?', options: ['Nothing', 'It throws when it runs', 'It no longer compiles until you handle the new kind', 'It uses the first branch'], answer: 2, explain: 'The compiler shows you every place that needs a decision.' }
  ]
});
