window.LESSONS.push({
  id: 'annotations',
  title: 'Annotations, Opt-in and Contracts',
  summary: 'Labels on code for compilers and libraries, a safety catch for unfinished features, and hints for smart casts.',
  sections: [
    {
      heading: 'Labels for tools',
      html: `
        <p>An <b>annotation</b> is a label on a class, function, property or parameter. By itself it does nothing. Somebody has to read it: the compiler (<code>@Deprecated</code>, <code>@Suppress</code>), a compiler plugin (<code>@Serializable</code>, <code>@Composable</code>) or a framework (<code>@Test</code>).</p>`,
      examples: [
        { warns: true, caption: 'The program runs, and the compiler gives a warning with the way out.', code: kt`
@Deprecated("Use brew instead.", ReplaceWith("brew(cups)"))
fun make(cups: Int) = brew(cups)

fun brew(cups: Int) = "$cups cups"

fun main() {
    println(make(2))
}` }
      ]
    },
    {
      heading: 'Your own annotation',
      html: `
        <p>Declare it with <code>annotation class</code>. Its parameters can be numbers, texts, enums, classes, other annotations, and arrays of these. The annotation says on what it may stand (<code>@Target</code>) and how long it is kept (<code>@Retention</code>).</p>`,
      examples: [
        { code: kt`
@Target(AnnotationTarget.CLASS, AnnotationTarget.FUNCTION)
@Retention(AnnotationRetention.SOURCE)
annotation class Owner(val team: String, val tags: Array<String> = [])

@Owner("kitchen", tags = ["slow", "tasty"])
fun soup() = "soup"

fun main() {
    println(soup())
}` }
      ]
    },
    {
      heading: 'Which part do you mean?',
      html: `
        <p>One Kotlin property can become several Java things: a field, a getter, a setter and a constructor parameter. If a library needs the label on a certain one, write the target in front: <code>@field:</code>, <code>@get:</code>, <code>@param:</code>. The target <code>@all:</code> puts it on every part where it fits.</p>`,
      examples: [
        { noRun: true, caption: 'Typical for Java libraries:', code: kt`
class User(
    @field:NotBlank val name: String,
    @get:JsonProperty("mail_address") val email: String,
    @all:Sensitive val phone: String,
)` }
      ]
    },
    {
      heading: 'Opt-in: I know it may change',
      html: `
        <p>Libraries can mark unfinished functions with their own marker. Whoever uses them has to agree with <code>@OptIn</code>. That way nobody uses them by accident. You have seen such errors perhaps already, with <code>ExperimentalTime</code> or <code>ExperimentalCoroutinesApi</code>.</p>`,
      examples: [
        { expectError: true, caption: 'Without agreement:', code: kt`
@RequiresOptIn(message = "This recipe is still a draft.")
annotation class DraftRecipe

@DraftRecipe
fun pumpkinTea() = "pumpkin tea"

fun main() {
    println(pumpkinTea())
}` },
        { caption: 'With agreement:', code: kt`
@RequiresOptIn(message = "This recipe is still a draft.")
annotation class DraftRecipe

@DraftRecipe
fun pumpkinTea() = "pumpkin tea"

@OptIn(DraftRecipe::class)
fun main() {
    println(pumpkinTea())
}` }
      ],
      tip: 'Put <code>@OptIn</code> as close as possible to the use. If you put the marker itself on your function instead, your callers have to agree too.'
    },
    {
      heading: 'Contracts: help for smart casts',
      html: `
        <p>The compiler does not look inside functions it calls. If your own function checks for null, a smart cast does not follow. A <b>contract</b> passes on the knowledge: "if I return true, then x is a String". The library uses this for <code>isNullOrEmpty</code>, <code>require</code> and <code>checkNotNull</code>. Writing your own is still experimental, and the compiler believes you without checking.</p>`,
      examples: [
        { code: kt`
import kotlin.contracts.*

@OptIn(ExperimentalContracts::class)
fun isName(x: Any?): Boolean {
    contract { returns(true) implies (x is String) }
    return x is String && x.isNotBlank()
}

fun main() {
    val input: Any? = "Ada"
    if (isName(input)) println(input.uppercase())   // smart cast to String
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'at-optin',
      title: 'A marker of your own',
      instructions: '<p>Create the marker <code>Beta</code> with the message <code>"Beta: may change."</code>. Put it on <code>fastBrew</code>. Then let <code>order</code> use <code>fastBrew</code> by opting in, so that <b>callers of</b> <code>order</code> do not have to.</p>',
      starter: kt`
// your annotation here

fun fastBrew() = "espresso"

fun order(hurry: Boolean): String = if (hurry) fastBrew() else "filter coffee"

fun main() {
    println(order(true))
}`,
      hint: '@RequiresOptIn(message = "...") annotation class Beta, then @Beta on fastBrew and @OptIn(Beta::class) on order.',
      solution: kt`
@RequiresOptIn(message = "Beta: may change.")
annotation class Beta

@Beta
fun fastBrew() = "espresso"

@OptIn(Beta::class)
fun order(hurry: Boolean): String = if (hurry) fastBrew() else "filter coffee"

fun main() {
    println(order(true))
}`,
      tests: kt`
test("order works without agreeing") { assertEquals("espresso", order(true)); assertEquals("filter coffee", order(false)) }
test("the marker exists") { assertTrue("@RequiresOptIn" in source && "annotation class Beta" in source, "Declare annotation class Beta with @RequiresOptIn.") }
test("fastBrew is marked") { assertTrue(Regex("@Beta\\s+fun fastBrew").containsMatchIn(source), "Put @Beta on fastBrew.") }
test("order opts in") { assertTrue("@OptIn(Beta::class)" in source, "Use @OptIn(Beta::class) on order.") }`
    },
    {
      id: 'at-contract',
      title: 'Teach the compiler',
      instructions: '<p><code>describe</code> does not compile, because the compiler does not know what <code>isPresent</code> checks. Add a contract to <code>isPresent</code>. Do not change <code>describe</code>.</p>',
      starter: kt`
import kotlin.contracts.*

fun isPresent(text: String?): Boolean {
    return text != null && text.isNotEmpty()
}

fun describe(text: String?): String =
    if (isPresent(text)) "length \${text.length}" else "nothing"

fun main() {
    println(describe("tea"))
}`,
      hint: '@OptIn(ExperimentalContracts::class) and contract { returns(true) implies (text != null) } as the first line.',
      solution: kt`
import kotlin.contracts.*

@OptIn(ExperimentalContracts::class)
fun isPresent(text: String?): Boolean {
    contract { returns(true) implies (text != null) }
    return text != null && text.isNotEmpty()
}

fun describe(text: String?): String =
    if (isPresent(text)) "length \${text.length}" else "nothing"

fun main() {
    println(describe("tea"))
}`,
      tests: kt`
test("text") { assertEquals("length 3", describe("tea")) }
test("null and empty") { assertEquals("nothing", describe(null)); assertEquals("nothing", describe("")) }
test("describe is unchanged") { assertTrue("{text.length}" in source, "Leave describe as it was.") }`
    }
  ],
  quiz: [
    { q: 'What does an annotation do on its own?', options: ['It changes the function', 'Nothing, somebody has to read it', 'It runs before main', 'It makes code faster'], answer: 1, explain: 'The compiler, a plugin or a framework gives it a meaning.' },
    { q: 'What does <code>@OptIn(X::class)</code> say?', options: ['X is installed', 'I know that this may change, and I use it anyway', 'X is my own annotation', 'Ignore all errors'], answer: 1, explain: 'Your callers do not have to agree again.' },
    { q: 'Why write <code>@field:NotBlank</code> instead of <code>@NotBlank</code>?', options: ['It is shorter', 'To say which of the Java parts gets the label', 'For better speed', 'It is needed for every annotation'], answer: 1, explain: 'A property may become a field, a getter and a parameter.' },
    { q: 'Who checks that a contract is true?', options: ['The compiler', 'Nobody, you are responsible', 'The tests of the library', 'The JVM'], answer: 1, explain: 'A wrong contract leads to wrong smart casts.' }
  ]
});
