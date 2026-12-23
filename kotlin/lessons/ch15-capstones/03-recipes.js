window.LESSONS.push({
  id: 'cap-recipes',
  title: 'A Recipe Language',
  summary: 'Invent a small language of your own: recipes that read like recipes and are checked by the compiler.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>Our cookbook should be readable for cooks and exact for the computer. No new parser is needed. Kotlin itself is the language, with a type-safe builder, extension properties and infix functions.</p>`,
      examples: [
        { noRun: true, caption: 'The goal', code: kt`
val tea = recipe("Masala chai") {
    serves(2)
    ingredients {
        400.ml of "water"
        2.tsp of "black tea"
        +"a little sugar"
    }
    steps {
        step("Boil the water")
        step("Let the tea draw", 4.minutes)
    }
}` }
      ]
    },
    {
      heading: 'Units: 400.ml of "water"',
      html: `
        <p>Two small pieces. <code>400.ml</code> is an <b>extension property</b> of <code>Int</code> that gives an <code>Amount</code>. <code>of</code> is an <b>infix function</b>. Because it is declared inside the builder, it can add the finished ingredient to the list, and it exists only there.</p>`,
      examples: [
        { code: kt`
data class Amount(val value: Double, val unit: String)
val Int.ml get() = Amount(toDouble(), "ml")
val Int.tsp get() = Amount(toDouble(), "tsp")

class Ingredients {
    val list = mutableListOf<String>()
    infix fun Amount.of(name: String) { list += "$value $unit $name" }
    operator fun String.unaryPlus() { list += this }
}

fun main() {
    val i = Ingredients().apply {
        400.ml of "water"
        2.tsp of "black tea"
        +"a little sugar"
    }
    println(i.list)
}` }
      ]
    },
    {
      heading: 'Fences: @DslMarker',
      html: `
        <p>Without a fence you could write <code>ingredients { }</code> inside <code>steps { }</code>: the outer receiver is still visible. With an annotation that carries <code>@DslMarker</code> (Chapter 9), the compiler forbids it.</p>`,
      examples: [
        { expectError: true, code: kt`
@DslMarker annotation class Kitchen

@Kitchen class Steps { fun step(text: String) = println(text) }
@Kitchen class Recipe {
    fun serves(n: Int) = println("for $n")
    fun steps(build: Steps.() -> Unit) = Steps().build()
}

fun main() {
    Recipe().apply {
        steps {
            step("boil")
            serves(2)          // does not belong here
        }
    }
}` }
      ]
    },
    {
      heading: 'Build, then freeze',
      html: `
        <p>While building, everything is changeable. What comes out should not be. So there are two kinds of classes: <b>builders</b> with <code>MutableList</code>, and the result, a <b>data class</b> with <code>List</code>. The function <code>recipe</code> connects them, and it checks what the types cannot: a recipe without steps is no recipe.</p>`,
      tip: 'Write the example first, as you would like to read it. Then build the classes that make it compile. This order leads to nicer languages.'
    }
  ],
  exercises: [
    {
      id: 'rx-units',
      title: 'Milestone 1: amounts that calculate',
      instructions: `<p>Write <code>Amount</code> as a data class with <code>value: Double</code> and <code>unit: Measure</code>. The units are <code>G</code>, <code>ML</code>, <code>TSP</code> and <code>PIECES</code>.</p>
        <ul>
          <li>Extension properties on <code>Int</code> <b>and</b> <code>Double</code>: <code>g</code>, <code>kg</code>, <code>ml</code>, <code>l</code>, <code>tsp</code>, <code>pieces</code>. A <code>kg</code> is 1000 g, an <code>l</code> is 1000 ml.</li>
          <li><code>amount * 2.0</code>, and <code>+</code> for equal units. For different ones: <code>IllegalArgumentException</code>.</li>
          <li><code>toString()</code>: <code>400 ml</code>, <code>1.5 kg</code> (from 1000 on in kg or l), <code>2 tsp</code>, and for pieces only the number: <code>3</code>. Whole numbers without <code>.0</code>.</li>
        </ul>`,
      starter: kt`
enum class Measure { G, ML, TSP, PIECES }

data class Amount(val value: Double, val unit: Measure)

fun main() {
    println(Amount(400.0, Measure.ML))
}`,
      hint: 'Write the properties for Double and let those for Int call them: val Int.g get() = toDouble().g. Short numbers: if (x % 1.0 == 0.0) x.toInt().toString() else x.toString().',
      solution: kt`
enum class Measure { G, ML, TSP, PIECES }

data class Amount(val value: Double, val unit: Measure) {
    operator fun times(factor: Double) = copy(value = value * factor)

    operator fun plus(other: Amount): Amount {
        require(unit == other.unit) { "cannot add $unit and \${other.unit}" }
        return copy(value = value + other.value)
    }

    override fun toString() = when (unit) {
        Measure.G -> if (value >= 1000) "\${short(value / 1000)} kg" else "\${short(value)} g"
        Measure.ML -> if (value >= 1000) "\${short(value / 1000)} l" else "\${short(value)} ml"
        Measure.TSP -> "\${short(value)} tsp"
        Measure.PIECES -> short(value)
    }
}

private fun short(x: Double) = if (x % 1.0 == 0.0) x.toInt().toString() else x.toString()

val Double.g get() = Amount(this, Measure.G)
val Double.kg get() = Amount(this * 1000, Measure.G)
val Double.ml get() = Amount(this, Measure.ML)
val Double.l get() = Amount(this * 1000, Measure.ML)
val Double.tsp get() = Amount(this, Measure.TSP)
val Double.pieces get() = Amount(this, Measure.PIECES)

val Int.g get() = toDouble().g
val Int.kg get() = toDouble().kg
val Int.ml get() = toDouble().ml
val Int.l get() = toDouble().l
val Int.tsp get() = toDouble().tsp
val Int.pieces get() = toDouble().pieces

fun main() {
    println(400.ml + 1.2.l)
    println(250.g * 2.0)
}`,
      tests: kt`
test("create") { assertEquals(Amount(400.0, Measure.ML), 400.ml); assertEquals(Amount(1500.0, Measure.G), 1.5.kg); assertEquals(2000.ml, 2.l); assertEquals(Amount(0.5, Measure.TSP), 0.5.tsp) }
test("calculate") { assertEquals(500.g, 250.g * 2.0); assertEquals(1.2.l, 1.l + 200.ml); assertThrows<IllegalArgumentException> { 1.g + 1.ml } }
test("text") { assertEquals(listOf("400 ml", "1.5 kg", "1 l", "2 tsp", "0.5 tsp", "3"), listOf(400.ml, 1500.g, 1000.ml, 2.tsp, 0.5.tsp, 3.pieces).map { it.toString() }) }`
    },
    {
      id: 'rx-steps',
      title: 'Milestone 2: steps with time',
      instructions: `<p>Write the builder for the steps. <code>steps { }</code> returns a <code>List&lt;Step&gt;</code>.</p>
        <ul>
          <li><code>step("Boil")</code> and <code>step("Let it draw", 4.minutes)</code>. Without a time it is <code>Duration.ZERO</code>.</li>
          <li><code>meanwhile { }</code> holds steps that run at the same time as the step before it. They get <code>parallel = true</code>.</li>
        </ul>
        <p><code>totalTime(steps)</code>: add up the times of the normal steps. If the parallel steps after a step take longer together than the step itself, their sum counts instead.</p>`,
      starter: kt`
import kotlin.time.Duration
import kotlin.time.Duration.Companion.minutes

data class Step(val text: String, val time: Duration = Duration.ZERO, val parallel: Boolean = false)

class Steps {
}

fun steps(build: Steps.() -> Unit): List<Step> = emptyList()
fun totalTime(steps: List<Step>): Duration = Duration.ZERO

fun main() {
    println(totalTime(listOf(Step("Boil", 5.minutes))))
}`,
      hint: 'Steps(private val parallel: Boolean = false) with a mutable list. meanwhile creates Steps(parallel = true), runs the lambda on it and adds its list. For the time: go through the list and keep two numbers, main and side; at each normal step add maxOf(main, side) to the sum.',
      solution: kt`
import kotlin.time.Duration
import kotlin.time.Duration.Companion.minutes

data class Step(val text: String, val time: Duration = Duration.ZERO, val parallel: Boolean = false)

class Steps(private val parallel: Boolean = false) {
    val list = mutableListOf<Step>()

    fun step(text: String, time: Duration = Duration.ZERO) { list += Step(text, time, parallel) }
    fun meanwhile(build: Steps.() -> Unit) { list += Steps(parallel = true).apply(build).list }
}

fun steps(build: Steps.() -> Unit): List<Step> = Steps().apply(build).list.toList()

fun totalTime(steps: List<Step>): Duration {
    var sum = Duration.ZERO
    var main = Duration.ZERO
    var side = Duration.ZERO
    for (step in steps) {
        if (step.parallel) side += step.time
        else {
            sum += maxOf(main, side)
            main = step.time
            side = Duration.ZERO
        }
    }
    return sum + maxOf(main, side)
}

fun main() {
    val list = steps {
        step("Boil the water", 5.minutes)
        meanwhile {
            step("Cut the ginger", 2.minutes)
        }
        step("Let the tea draw", 4.minutes)
    }
    list.forEach { println(it) }
    println(totalTime(list))
}`,
      tests: kt`
test("the list") { assertEquals(listOf(Step("a"), Step("b", 4.minutes), Step("c", 1.minutes, true), Step("d")), steps { step("a"); step("b", 4.minutes); meanwhile { step("c", 1.minutes) }; step("d") }) }
test("time") { assertEquals(9.minutes, totalTime(steps { step("a", 5.minutes); meanwhile { step("b", 2.minutes) }; step("c", 4.minutes) })) }
test("the parallel part takes longer") { assertEquals(7.minutes, totalTime(steps { step("a", 5.minutes); meanwhile { step("b", 3.minutes); step("c", 4.minutes) } })) }
test("empty") { assertEquals(Duration.ZERO, totalTime(steps { })) }`
    }
  ],
  quiz: [
    { q: 'Why is <code>of</code> declared inside the class <code>Ingredients</code>?', options: ['Infix functions must be members', 'It can add to the list, and it exists only in this block', 'It is faster', 'To hide the unit'], answer: 1, explain: 'A member that is an extension at the same time: two receivers.' },
    { q: 'What does <code>@DslMarker</code> prevent?', options: ['Typing errors in text', 'Calling functions of an outer block by accident', 'Empty blocks', 'Slow builders'], answer: 1, explain: 'Inside steps, serves is not available without a label.' },
    { q: 'Why do builder and result have different classes?', options: ['The compiler wants it', 'The result should no longer change', 'To save memory', 'For the names'], answer: 1, explain: 'And the check happens exactly once, in between.' },
    { q: 'What is the big advantage of such a language over a text file?', options: ['It is shorter', 'Completion and checks by the compiler', 'It needs no Kotlin', 'It can be changed by anyone'], answer: 1, explain: 'A misspelled unit does not compile.' }
  ],
  project: {
    id: 'rx-project',
    title: 'Capstone: The recipe language',
    instructions: `<p>Build <code>recipe("name") { }</code> with everything around it.</p>
      <ol>
        <li>Inside: <code>serves(2)</code>, <code>ingredients { }</code> and <code>steps { }</code>, as in the example in <code>main</code>. The data classes <code>Recipe</code>, <code>Ingredient</code> and <code>Step</code> are given.</li>
        <li>In <code>ingredients</code>: <code>400.ml of "water"</code>, <code>3.pieces of "cardamom"</code> and <code>+"a little sugar"</code> (an amount of <code>null</code>).</li>
        <li><code>recipe</code> checks and throws an <code>IllegalArgumentException</code>: <code>chai: no steps</code>, <code>chai: no ingredients</code> (this one first), <code>chai: serves 0</code>.</li>
        <li>All builder classes carry the same <code>@DslMarker</code> annotation.</li>
        <li><code>recipe.scaledTo(4)</code>: a copy for 4 people with other amounts. Ingredients without an amount stay the same.</li>
        <li><code>recipe.render()</code> gives the text that you see in the checks: a title line, the ingredients with <code>- </code>, an empty line, and the numbered steps, with the time in brackets if there is one.</li>
      </ol>`,
    starter: kt`
import kotlin.time.Duration
import kotlin.time.Duration.Companion.minutes

data class Amount(val value: Double, val unit: String) {
    override fun toString(): String {
        val number = if (value % 1.0 == 0.0) value.toInt().toString() else value.toString()
        return if (unit.isEmpty()) number else "$number $unit"
    }
}
val Int.ml get() = Amount(toDouble(), "ml")
val Int.g get() = Amount(toDouble(), "g")
val Int.tsp get() = Amount(toDouble(), "tsp")
val Int.pieces get() = Amount(toDouble(), "")

data class Ingredient(val name: String, val amount: Amount?)
data class Step(val text: String, val time: Duration = Duration.ZERO)
data class Recipe(val name: String, val serves: Int, val ingredients: List<Ingredient>, val steps: List<Step>)

class RecipeBuilder {
}

fun recipe(name: String, build: RecipeBuilder.() -> Unit): Recipe =
    Recipe(name, 1, emptyList(), emptyList())

fun Recipe.scaledTo(people: Int): Recipe = this
fun Recipe.render(): String = name

fun main() {
    val chai = recipe("chai") {
        // serves(2)
        // ingredients {
        //     400.ml of "water"
        //     +"a little sugar"
        // }
        // steps {
        //     step("Boil the water")
        //     step("Let it draw", 4.minutes)
        // }
    }
    println(chai.render())
}`,
    hint: 'Three builder classes: RecipeBuilder, Ingredients and Steps, each with its list. In recipe: val b = RecipeBuilder().apply(build), then three require calls, then Recipe(name, b.people, ...). Scale: value * people / serves.',
    solution: kt`
import kotlin.time.Duration
import kotlin.time.Duration.Companion.minutes

data class Amount(val value: Double, val unit: String) {
    override fun toString(): String {
        val number = if (value % 1.0 == 0.0) value.toInt().toString() else value.toString()
        return if (unit.isEmpty()) number else "$number $unit"
    }
}
val Int.ml get() = Amount(toDouble(), "ml")
val Int.g get() = Amount(toDouble(), "g")
val Int.tsp get() = Amount(toDouble(), "tsp")
val Int.pieces get() = Amount(toDouble(), "")

data class Ingredient(val name: String, val amount: Amount?)
data class Step(val text: String, val time: Duration = Duration.ZERO)
data class Recipe(val name: String, val serves: Int, val ingredients: List<Ingredient>, val steps: List<Step>)

@DslMarker
annotation class CookbookDsl

@CookbookDsl
class IngredientsBuilder {
    val list = mutableListOf<Ingredient>()
    infix fun Amount.of(name: String) { list += Ingredient(name, this) }
    operator fun String.unaryPlus() { list += Ingredient(this, null) }
}

@CookbookDsl
class StepsBuilder {
    val list = mutableListOf<Step>()
    fun step(text: String, time: Duration = Duration.ZERO) { list += Step(text, time) }
}

@CookbookDsl
class RecipeBuilder {
    var people = 1
        private set
    private val ingredients = IngredientsBuilder()
    private val steps = StepsBuilder()

    fun serves(people: Int) { this.people = people }
    fun ingredients(build: IngredientsBuilder.() -> Unit) { ingredients.build() }
    fun steps(build: StepsBuilder.() -> Unit) { steps.build() }

    fun finish(name: String): Recipe {
        require(ingredients.list.isNotEmpty()) { "$name: no ingredients" }
        require(steps.list.isNotEmpty()) { "$name: no steps" }
        require(people > 0) { "$name: serves $people" }
        return Recipe(name, people, ingredients.list.toList(), steps.list.toList())
    }
}

fun recipe(name: String, build: RecipeBuilder.() -> Unit): Recipe =
    RecipeBuilder().apply(build).finish(name)

fun Recipe.scaledTo(people: Int): Recipe = copy(
    serves = people,
    ingredients = ingredients.map { item ->
        item.copy(amount = item.amount?.let { it.copy(value = it.value * people / serves) })
    }
)

fun Recipe.render(): String = buildString {
    appendLine("$name (for $serves)")
    for ((name, amount) in ingredients) appendLine("- " + listOfNotNull(amount, name).joinToString(" "))
    appendLine()
    for ((i, step) in steps.withIndex()) {
        append("\${i + 1}. \${step.text}")
        if (step.time > Duration.ZERO) append(" (\${step.time})")
        appendLine()
    }
}.trimEnd()

fun main() {
    val chai = recipe("chai") {
        serves(2)
        ingredients {
            400.ml of "water"
            +"a little sugar"
        }
        steps {
            step("Boil the water")
            step("Let it draw", 4.minutes)
        }
    }
    println(chai.render())
}`,
    tests: kt`
val chai = recipe("chai") { serves(2); ingredients { 400.ml of "water"; 3.pieces of "cardamom"; +"a little sugar" }; steps { step("Boil the water"); step("Let it draw", 4.minutes) } }
test("the result") { assertEquals(Recipe("chai", 2, listOf(Ingredient("water", 400.ml), Ingredient("cardamom", 3.pieces), Ingredient("a little sugar", null)), listOf(Step("Boil the water"), Step("Let it draw", 4.minutes))), chai) }
test("render") { assertEquals("chai (for 2)\n- 400 ml water\n- 3 cardamom\n- a little sugar\n\n1. Boil the water\n2. Let it draw (4m)", chai.render()) }
test("scale") { val four = chai.scaledTo(4); assertEquals(4, four.serves); assertEquals("800 ml", four.ingredients[0].amount.toString()); assertEquals(null, four.ingredients[2].amount); assertEquals("1.5", chai.scaledTo(1).ingredients[1].amount.toString()); assertEquals(chai, four.scaledTo(2)) }
test("checks") { assertEquals("x: no ingredients", assertThrows<IllegalArgumentException> { recipe("x") { } }.message); assertEquals("x: no steps", assertThrows<IllegalArgumentException> { recipe("x") { ingredients { +"a" } } }.message); assertEquals("x: serves 0", assertThrows<IllegalArgumentException> { recipe("x") { serves(0); ingredients { +"a" }; steps { step("b") } } }.message) }
test("a fence between the blocks") { assertTrue("@DslMarker" in source, "Use @DslMarker.") }`
  }
});
