window.LESSONS.push({
  id: 'reflection',
  title: 'Reflection',
  summary: 'Programs that look at their own classes and functions, what is possible where, and what it costs.',
  sections: [
    {
      heading: 'A class as an object',
      html: `
        <p>With <code>::class</code> you get a <code>KClass</code>, an object that describes a class. On all platforms you can ask it for its name and whether something is an instance of it.</p>`,
      examples: [
        { code: kt`
sealed interface Shape
data class Circle(val r: Double) : Shape
data object Dot : Shape

fun main() {
    val shapes: List<Shape> = listOf(Circle(1.0), Dot)
    for (s in shapes) println(s::class.simpleName)

    println(Circle::class.isInstance(Dot))
    println(shapes[0]::class == Circle::class)
}` }
      ]
    },
    {
      heading: 'Functions and properties as objects',
      html: `
        <p>A reference such as <code>User::name</code> knows its own <code>name</code> and can read the property from any user. With a <code>var</code> it can write as well. This works everywhere, is checked by the compiler, and is often all you need.</p>`,
      examples: [
        { caption: 'A tiny table for any class:', code: kt`
import kotlin.reflect.KProperty1

data class User(val name: String, var age: Int)

fun <T> table(rows: List<T>, vararg columns: KProperty1<T, *>): String {
    val head = columns.joinToString(" | ") { it.name }
    val body = rows.map { row -> columns.joinToString(" | ") { "\${it.get(row)}" } }
    return (listOf(head) + body).joinToString("\n")
}

fun main() {
    val users = listOf(User("Ada", 36), User("Ben", 41))
    println(table(users, User::name, User::age))
    User::age.set(users[0], 37)
    println(users[0])
}` }
      ]
    },
    {
      heading: 'Full reflection on the JVM',
      html: `
        <p>On the JVM, with the additional library <code>kotlin-reflect</code>, you can do much more: list all members, read annotations, find private things and call a constructor by parameter names. Frameworks such as Spring use it to build objects that they do not know.</p>`,
      examples: [
        { noRun: true, caption: 'JVM only, with kotlin-reflect:', code: kt`
import kotlin.reflect.full.*

data class User(val name: String, val age: Int = 18)

fun main() {
    val k = User::class
    println(k.memberProperties.map { it.name })          // [age, name]
    println(k.primaryConstructor?.parameters?.map { it.name to it.isOptional })

    val make = k.primaryConstructor!!
    val user = make.callBy(mapOf(make.parameters[0] to "Ada"))
    println(user)                                        // User(name=Ada, age=18)
}` }
      ]
    },
    {
      heading: 'What it costs',
      html: `
        <ul>
          <li><b>Safety.</b> Names in texts are not checked. Rename a property, and the program fails only when it runs.</li>
          <li><b>Time.</b> Calls through reflection are slower, and the first one is much slower. For an app that should start at once, this matters.</li>
          <li><b>Size.</b> <code>kotlin-reflect</code> adds a few megabytes, and tools that shrink apps remove classes they believe to be unused.</li>
          <li><b>Platforms.</b> On JS, Native and Wasm there are only the simple parts.</li>
        </ul>
        <p>That is why newer Kotlin libraries let code be <b>generated</b> while compiling instead. This is the next lesson.</p>`,
      tip: 'Before you use reflection, look at sealed classes, property references, reified functions and delegates. They solve most of the cases, and the compiler checks them.'
    }
  ],
  exercises: [
    {
      id: 'rf-sort',
      title: 'Sort by any column',
      instructions: '<p>Complete <code>sortBy</code>. It sorts the rows by a property that is passed as a reference, and with <code>down = true</code> in descending order.</p>',
      starter: kt`
import kotlin.reflect.KProperty1

data class Item(val name: String, val price: Int)

fun <T, C : Comparable<C>> sortBy(rows: List<T>, column: KProperty1<T, C>, down: Boolean = false): List<T> {
    return rows
}

fun main() {
    val items = listOf(Item("tea", 2), Item("cake", 5))
    println(sortBy(items, Item::price, down = true))
}`,
      hint: 'A property reference is also a function: rows.sortedBy(column) and rows.sortedByDescending(column).',
      solution: kt`
import kotlin.reflect.KProperty1

data class Item(val name: String, val price: Int)

fun <T, C : Comparable<C>> sortBy(rows: List<T>, column: KProperty1<T, C>, down: Boolean = false): List<T> =
    if (down) rows.sortedByDescending(column) else rows.sortedBy(column)

fun main() {
    val items = listOf(Item("tea", 2), Item("cake", 5))
    println(sortBy(items, Item::price, down = true))
}`,
      tests: kt`
val items = listOf(Item("tea", 2), Item("cake", 5), Item("apple", 3))
test("by price, down") { assertEquals(listOf(5, 3, 2), sortBy(items, Item::price, true).map { it.price }) }
test("by name") { assertEquals(listOf("apple", "cake", "tea"), sortBy(items, Item::name).map { it.name }) }`
    },
    {
      id: 'rf-diff',
      title: 'What has changed?',
      instructions: '<p>Complete <code>changes</code>. For each property that differs between <code>old</code> and <code>new</code>, give a line such as <code>age: 36 -> 37</code>.</p>',
      starter: kt`
import kotlin.reflect.KProperty1

data class User(val name: String, val age: Int, val city: String)

fun <T> changes(old: T, new: T, vararg fields: KProperty1<T, *>): List<String> {
    return emptyList()
}

fun main() {
    val a = User("Ada", 36, "Rome")
    println(changes(a, a.copy(age = 37), User::name, User::age, User::city))
}`,
      hint: 'fields.filter { it.get(old) != it.get(new) }.map { "${it.name}: ..." }',
      solution: kt`
import kotlin.reflect.KProperty1

data class User(val name: String, val age: Int, val city: String)

fun <T> changes(old: T, new: T, vararg fields: KProperty1<T, *>): List<String> =
    fields.filter { it.get(old) != it.get(new) }
        .map { "\${it.name}: \${it.get(old)} -> \${it.get(new)}" }

fun main() {
    val a = User("Ada", 36, "Rome")
    println(changes(a, a.copy(age = 37), User::name, User::age, User::city))
}`,
      tests: kt`
val a = User("Ada", 36, "Rome")
test("one change") { assertEquals(listOf("age: 36 -> 37"), changes(a, a.copy(age = 37), User::name, User::age)) }
test("none") { assertEquals(emptyList<String>(), changes(a, a, User::name)) }
test("only the given fields") { assertEquals(emptyList<String>(), changes(a, a.copy(city = "Oslo"), User::name)) }`
    }
  ],
  quiz: [
    { q: 'What does <code>x::class.simpleName</code> give?', options: ['The name of the variable', 'The name of the class of the object', 'The file name', 'The text of the object'], answer: 1, explain: 'The class of the object itself, not the declared type.' },
    { q: 'What can <code>User::name</code> do?', options: ['Create a user', 'Read the property of any user, and tell its own name', 'Rename the property', 'Nothing at run time'], answer: 1, explain: 'And it is checked by the compiler.' },
    { q: 'Where is full reflection, with a list of all members, available?', options: ['Everywhere', 'On the JVM, with kotlin-reflect', 'In JavaScript', 'Nowhere'], answer: 1, explain: 'Android runs on something similar, but there the cost matters more.' },
    { q: 'What is a drawback of reflection?', options: ['It cannot read properties', 'Mistakes show only at run time, and it is slower', 'It needs annotations', 'It works only with data classes'], answer: 1, explain: 'Generated code avoids both.' }
  ]
});
