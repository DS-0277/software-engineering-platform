window.LESSONS.push({
  id: 'type-safe-builders',
  title: 'Type-Safe Builders',
  summary: 'Combine receivers, extensions and infix functions into a small language of your own.',
  sections: [
    {
      heading: 'A small language',
      html: `
        <p>A <b>DSL</b> (domain-specific language) is a small language for one purpose. In Kotlin it is ordinary code: the compiler checks it and the editor completes it. You will meet such builders everywhere: Gradle build files, Ktor routes, Compose screens, HTML.</p>
        <p>The recipe: a class with functions for the parts, and a function that takes a lambda with this class as receiver.</p>`,
      examples: [
        { code: kt`
class Menu {
    val lines = mutableListOf<String>()
    fun drink(name: String, price: Int) { lines += "$name $price" }
}

fun menu(build: Menu.() -> Unit): Menu = Menu().apply(build)

fun main() {
    val vegan = true
    val m = menu {
        drink("Tea", 2)
        if (vegan) drink("Oat latte", 4)       // it is just Kotlin
        for (size in listOf("small", "large")) drink("Juice $size", 3)
    }
    println(m.lines.joinToString("\n"))
}` }
      ]
    },
    {
      heading: 'Nesting',
      html: `
        <p>For parts inside parts, each level gets a class. The function on the outer level creates the inner object, runs the lambda on it and keeps the result.</p>`,
      examples: [
        { code: kt`
class Menu {
    private val sections = mutableListOf<Section>()
    fun section(title: String, build: Section.() -> Unit) { sections += Section(title).apply(build) }
    override fun toString() = sections.joinToString("\n")
}

class Section(private val title: String) {
    private val items = mutableListOf<String>()
    fun item(name: String, price: Int) { items += "  $name ... $price" }
    override fun toString() = "== $title ==\n" + items.joinToString("\n")
}

fun menu(build: Menu.() -> Unit) = Menu().apply(build)

fun main() {
    println(menu {
        section("Drinks") {
            item("Tea", 2)
            item("Latte", 4)
        }
        section("Food") { item("Soup", 6) }
    })
}` }
      ]
    },
    {
      heading: 'DslMarker: close the door behind you',
      html: `
        <p>Inside <code>section { }</code> the outer <code>Menu</code> is still reachable, so somebody could write a section inside a section by accident. An annotation marked with <code>@DslMarker</code> forbids that: only the innermost receiver may be used without saying so.</p>`,
      examples: [
        { expectError: true, code: kt`
@DslMarker
annotation class MenuDsl

@MenuDsl
class Menu { fun section(build: Section.() -> Unit) = Section().build() }

@MenuDsl
class Section { fun item(name: String) = println(name) }

fun menu(build: Menu.() -> Unit) = Menu().build()

fun main() {
    menu {
        section {
            item("Tea")
            section { item("Cake") }     // the outer section: not allowed
        }
    }
}` }
      ]
    },
    {
      heading: 'Sugar, in small spoons',
      html: `
        <p>Infix functions, operators and extensions make a builder read more nicely. The plus sign in front of a text is a known example. Do not overdo it. The reader has to learn every trick you add.</p>`,
      examples: [
        { code: kt`
class Route {
    val stops = mutableListOf<String>()
    operator fun String.unaryPlus() { stops += this }
    infix fun String.via(other: String) { stops += "$this ($other)" }
}

fun route(build: Route.() -> Unit) = Route().apply(build).stops.joinToString(" > ")

fun main() {
    println(route {
        +"Lisbon"
        "Madrid" via "night train"
        +"Paris"
    })
}` }
      ],
      tip: 'Write down first how you would like the code to look when somebody uses it. Then build the classes that make it work.'
    }
  ],
  exercises: [
    {
      id: 'bd-html',
      title: 'A list in HTML',
      instructions: `<p>Build <code>ul { li("tea"); li("cake") }</code>. It returns <code>&lt;ul&gt;&lt;li&gt;tea&lt;/li&gt;&lt;li&gt;cake&lt;/li&gt;&lt;/ul&gt;</code>. In texts, replace every <code>&lt;</code> with <code>&amp;lt;</code>, so nobody can sneak in tags.</p>`,
      starter: kt`
class Ul {
    // your code here
}

fun ul(build: Ul.() -> Unit): String = ""

fun main() {
    // println(ul { li("tea"); li("cake") })
}`,
      hint: 'Collect items in a list, and build the text with joinToString("", "<ul>", "</ul>") { "<li>$it</li>" }.',
      solution: kt`
class Ul {
    private val items = mutableListOf<String>()
    fun li(text: String) { items += text.replace("<", "&lt;") }
    override fun toString() = items.joinToString("", "<ul>", "</ul>") { "<li>$it</li>" }
}

fun ul(build: Ul.() -> Unit): String = Ul().apply(build).toString()

fun main() {
    println(ul { li("tea"); li("cake") })
}`,
      tests: kt`
test("two items") { assertEquals("<ul><li>tea</li><li>cake</li></ul>", ul { li("tea"); li("cake") }) }
test("a loop inside") { assertEquals("<ul><li>1</li><li>2</li></ul>", ul { for (i in 1..2) li("$i") }) }
test("no tags from texts") { assertEquals("<ul><li>&lt;b></li></ul>", ul { li("<b>") }) }`
    },
    {
      id: 'bd-quiz',
      title: 'A builder for quizzes',
      instructions: `<p>Make this work. A question without a right answer must throw an <code>IllegalStateException</code> with the message <code>no answer for: ...</code> followed by the text of the question.</p>
        <pre class="code">val q = quiz {
    question("2 + 2?") {
        wrong("3")
        right("4")
    }
}</pre>
        <p><code>quiz</code> returns a <code>List&lt;Question&gt;</code>. <code>options</code> keeps the order, <code>answer</code> is the position of the right one.</p>`,
      starter: kt`
data class Question(val text: String, val options: List<String>, val answer: Int)

// your builders here

fun main() {
}`,
      hint: 'class QuestionBuilder(val text: String) with options and an answer = -1. right(x) sets answer = options.size before adding. build() checks and creates the Question.',
      solution: kt`
data class Question(val text: String, val options: List<String>, val answer: Int)

@DslMarker
annotation class QuizDsl

@QuizDsl
class QuestionBuilder(private val text: String) {
    private val options = mutableListOf<String>()
    private var answer = -1
    fun wrong(option: String) { options += option }
    fun right(option: String) { answer = options.size; options += option }
    fun build(): Question {
        check(answer >= 0) { "no answer for: $text" }
        return Question(text, options.toList(), answer)
    }
}

@QuizDsl
class QuizBuilder {
    val questions = mutableListOf<Question>()
    fun question(text: String, build: QuestionBuilder.() -> Unit) {
        questions += QuestionBuilder(text).apply(build).build()
    }
}

fun quiz(build: QuizBuilder.() -> Unit): List<Question> = QuizBuilder().apply(build).questions.toList()

fun main() {
    println(quiz { question("2 + 2?") { wrong("3"); right("4") } })
}`,
      tests: kt`
test("one question") { assertEquals(listOf(Question("2 + 2?", listOf("3", "4"), 1)), quiz { question("2 + 2?") { wrong("3"); right("4") } }) }
test("two questions") { assertEquals(2, quiz { question("a") { right("x") }; question("b") { right("y"); wrong("z") } }.size) }
test("no answer") { assertEquals("no answer for: a", assertThrows<IllegalStateException> { quiz { question("a") { wrong("x") } } }.message) }`
    }
  ],
  quiz: [
    { q: 'What makes a Kotlin builder "type-safe"?', options: ['It uses reflection', 'It is ordinary Kotlin, so the compiler checks it', 'It works only with strings', 'It runs in a sandbox'], answer: 1, explain: 'A typing mistake is an error in the editor, not in production.' },
    { q: 'What is <code>@DslMarker</code> for?', options: ['To make builders faster', 'To stop inner blocks from calling outer receivers by accident', 'To generate the classes', 'To mark tests'], answer: 1, explain: 'You can still do it on purpose with this@menu.' },
    { q: 'May you use <code>if</code> and <code>for</code> inside a builder block?', options: ['No', 'Yes, it is a normal lambda', 'Only if', 'Only with an annotation'], answer: 1, explain: 'That is a big advantage over templates in text files.' },
    { q: 'Where will you meet such builders?', options: ['Gradle, Ktor and Compose', 'Only in textbooks', 'Only on Android', 'In the compiler'], answer: 0, explain: 'Chapters 12 and 14 use them.' }
  ]
});
