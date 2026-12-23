window.LESSONS.push({
  id: 'packages',
  title: 'Packages, Imports and Visibility',
  summary: 'How code is organised into files, packages and modules, and who is allowed to see what.',
  sections: [
    {
      heading: 'Packages give names an address',
      html: `
        <p>A <b>package</b> is an address for code. The first line of a file, <code>package com.example.shop</code>, says where everything in it lives. Two classes can both be called <code>Order</code> if their packages differ.</p>
        <p>Unlike Java, a file may hold several classes and functions, and the folder does not have to match the package. Most teams match them anyway, so that people find things.</p>`,
      examples: [
        { noRun: true, caption: 'Two files of one project:', code: kt`
// src/main/kotlin/com/example/shop/Order.kt
package com.example.shop

class Order(val item: String)

fun priceOf(order: Order) = order.item.length

// src/main/kotlin/com/example/Main.kt
package com.example

import com.example.shop.Order
import com.example.shop.priceOf      // functions can be imported too

fun main() = println(priceOf(Order("tea")))` }
      ]
    },
    {
      heading: 'Imports',
      html: `
        <p>Import one name, or everything in a package with a star. If two names clash, rename one with <code>as</code>. A handful of packages are always there without an import, among them <code>kotlin</code>, <code>kotlin.collections</code> and <code>kotlin.text</code>.</p>`,
      examples: [
        { code: kt`
import kotlin.math.PI
import kotlin.math.sqrt
import kotlin.random.Random as Dice

fun main() {
    println(sqrt(2.0) < PI)
    val dice = Dice(seed = 7)
    println(dice.nextInt(1, 7) in 1..6)
}` }
      ]
    },
    {
      heading: 'Four levels of visibility',
      html: `
        <table class="tbl">
          <tr><th>Word</th><th>Inside a class</th><th>At the top of a file</th></tr>
          <tr><td><code>public</code></td><td>everywhere (the default)</td><td>everywhere (the default)</td></tr>
          <tr><td><code>internal</code></td><td>in the same module</td><td>in the same module</td></tr>
          <tr><td><code>protected</code></td><td>in the class and its subclasses</td><td>not allowed</td></tr>
          <tr><td><code>private</code></td><td>in this class</td><td>in this file</td></tr>
        </table>
        <p>A <b>module</b> is a set of files compiled together, such as one Gradle project. There is no "package private" as in Java.</p>`,
      examples: [
        { code: kt`
class Till {
    private var cents = 0
    val total get() = cents / 100.0

    fun pay(amount: Int) {
        require(amount > 0) { "nothing to pay" }
        cents += amount
    }
}

fun main() {
    val till = Till()
    till.pay(350)
    println(till.total)
}` },
        { expectError: true, caption: 'Reaching for the private part from outside.', code: kt`
class Till {
    private var cents = 0
}

fun main() {
    Till().cents = 1_000_000
}` }
      ],
      tip: 'Start with <code>private</code> and open up when someone needs it. Making something private later can break other people\'s code. Making it public later cannot.'
    },
    {
      heading: 'Reading is public, writing is private',
      html: `
        <p>A very common wish: everyone may read a property, only the class may change it. Put <code>private set</code> below it.</p>`,
      examples: [
        { code: kt`
class Counter {
    var count = 0
        private set

    fun click() { count++ }
}

fun main() {
    val counter = Counter()
    repeat(3) { counter.click() }
    println(counter.count)
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'pk-private',
      title: 'Protect the balance',
      instructions: '<p>Anyone can set <code>balance</code> to anything. Make it readable everywhere but changeable only inside the class. <code>withdraw</code> should return <code>false</code> and change nothing when there is not enough money.</p>',
      starter: kt`
class Account {
    var balance = 0

    fun deposit(amount: Int) { balance += amount }

    fun withdraw(amount: Int): Boolean {
        balance -= amount
        return true
    }
}

fun main() {
    val a = Account()
    a.deposit(50)
    println(a.withdraw(80))
    println(a.balance)
}`,
      hint: 'private set goes on its own line under var balance = 0.',
      solution: kt`
class Account {
    var balance = 0
        private set

    fun deposit(amount: Int) { balance += amount }

    fun withdraw(amount: Int): Boolean {
        if (amount > balance) return false
        balance -= amount
        return true
    }
}

fun main() {
    val a = Account()
    a.deposit(50)
    println(a.withdraw(80))
    println(a.balance)
}`,
      tests: kt`
val a = Account()
a.deposit(50)
test("not enough money") { assertFalse(a.withdraw(80)); assertEquals(50, a.balance) }
test("enough money") { assertTrue(a.withdraw(20)); assertEquals(30, a.balance) }
test("only the class can set it") { assertTrue(Regex("private\\s+set").containsMatchIn(source), "Use private set.") }`
    },
    {
      id: 'pk-import',
      title: 'Import and rename',
      instructions: '<p>Use <code>hypot</code> from <code>kotlin.math</code>, but import it under the name <code>distance</code>. Complete <code>walk</code> so that it returns <code>distance(x, y)</code>.</p>',
      starter: kt`
fun walk(x: Double, y: Double): Double {
    return 0.0
}

fun main() {
    println(walk(3.0, 4.0))
}`,
      hint: 'import kotlin.math.hypot as distance, on the first line.',
      solution: kt`
import kotlin.math.hypot as distance

fun walk(x: Double, y: Double): Double {
    return distance(x, y)
}

fun main() {
    println(walk(3.0, 4.0))
}`,
      tests: kt`
test("3 and 4") { assertClose(5.0, walk(3.0, 4.0)) }
test("imported as distance") { assertTrue(Regex("import\\s+kotlin\\.math\\.hypot\\s+as\\s+distance").containsMatchIn(source), "Rename it in the import.") }`
    }
  ],
  quiz: [
    { q: 'What is the default visibility in Kotlin?', options: ['private', 'internal', 'public', 'protected'], answer: 2, explain: 'Without a word in front, everyone can see it.' },
    { q: 'A top-level function is <code>private</code>. Who can call it?', options: ['Nobody', 'Code in the same file', 'Code in the same package', 'Code in the same module'], answer: 1, explain: 'At the top level, private means private to the file.' },
    { q: 'What does <code>internal</code> mean?', options: ['Visible in the same package', 'Visible in the same module', 'Visible in subclasses', 'Visible in the same file'], answer: 1, explain: 'A module is what is compiled together, such as one Gradle project.' },
    { q: 'What does <code>import a.b.Order as OldOrder</code> do?', options: ['Copies the class', 'Creates a subclass', 'Gives it another name in this file', 'Renames the class everywhere'], answer: 2, explain: 'Only this file uses the new name.' }
  ]
});
