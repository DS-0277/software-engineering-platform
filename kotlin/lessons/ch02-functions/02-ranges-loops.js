window.LESSONS.push({
  id: 'ranges-loops',
  title: 'Ranges and Loops',
  summary: 'Counting with ranges, looping over anything, and leaving loops early.',
  sections: [
    {
      heading: 'Ranges',
      html: `
        <p>A <b>range</b> is a start and an end. Two dots include the end, <code>..&lt;</code> leaves it out. The second form is made for positions, because they start at 0 and stop just before the size.</p>`,
      examples: [
        { code: kt`
fun main() {
    for (floor in 1..4) print("$floor ")
    println()
    for (index in 0..<4) print("$index ")
    println()
    for (n in 10 downTo 1 step 3) print("$n ")
    println()
    for (letter in 'a'..'e') print(letter)
    println()
    println(7 in 1..10)
    println(2.5 in 1.0..2.0)
}` }
      ],
      tip: '<code>5..1</code> is not an error. It is an empty range, so the loop simply never runs. Counting down needs <code>downTo</code>.'
    },
    {
      heading: 'for goes through things',
      html: `
        <p>There is one kind of <code>for</code>: it takes each element of something. That can be a range, a list, a map or the characters of a string. If you need the position too, ask for <code>withIndex()</code> or loop over <code>indices</code>.</p>`,
      examples: [
        { code: kt`
fun main() {
    val menu = listOf("tea", "latte", "mocha")
    for (drink in menu) println(drink)

    for ((i, drink) in menu.withIndex()) println("\${i + 1}. $drink")

    for (i in menu.indices) if (i % 2 == 0) println("even position: \${menu[i]}")

    val prices = mapOf("tea" to 2, "latte" to 4)
    for ((name, price) in prices) println("$name = $price")
}` }
      ]
    },
    {
      heading: 'while and do while',
      html: `
        <p><code>while</code> checks first and may never run. <code>do while</code> runs once and checks after. Unlike in most languages, the condition of a <code>do while</code> can use names declared inside the loop.</p>
        <p>For "do this three times", <code>repeat(3)</code> is the shortest.</p>`,
      examples: [
        { code: kt`
fun main() {
    var water = 5
    while (water > 0) {
        water -= 2
        println("left: $water")
    }

    var tries = 0
    do {
        val roll = 2 + tries * 2
        tries++
    } while (roll < 6)
    println("tries: $tries")

    repeat(3) { print("ding $it, ") }
}` }
      ]
    },
    {
      heading: 'break, continue and labels',
      html: `
        <p><code>break</code> ends the loop, <code>continue</code> skips to the next round. Both act on the <b>innermost</b> loop. To leave an outer loop, give it a <b>label</b>, a name followed by <code>@</code>, and write <code>break@name</code>.</p>`,
      examples: [
        { code: kt`
fun main() {
    val shelves = listOf(listOf(3, 8, 5), listOf(9, 7, 4), listOf(6, 7, 1))

    search@ for ((row, shelf) in shelves.withIndex()) {
        for ((place, number) in shelf.withIndex()) {
            if (number == 7) {
                println("found at row $row, place $place")
                break@search
            }
        }
        println("not in row $row")
    }
}` }
      ],
      tip: 'If you need many labels, move the inner loop into a function and use <code>return</code>. It is usually easier to read.'
    }
  ],
  exercises: [
    {
      id: 'rl-countdown',
      title: 'Countdown',
      instructions: '<p>Complete <code>countdown</code> so that <code>countdown(3)</code> returns <code>"3 2 1 go!"</code>. For 0 it returns <code>"go!"</code>.</p>',
      starter: kt`
fun countdown(from: Int): String {
    var text = ""
    return text
}

fun main() {
    println(countdown(3))
}`,
      hint: 'Loop with for (n in from downTo 1) and add "$n " each time. After the loop, add "go!".',
      solution: kt`
fun countdown(from: Int): String {
    var text = ""
    for (n in from downTo 1) text += "$n "
    return text + "go!"
}

fun main() {
    println(countdown(3))
}`,
      tests: kt`
test("from 3") { assertEquals("3 2 1 go!", countdown(3)) }
test("from 0") { assertEquals("go!", countdown(0)) }
test("from 5") { assertEquals("5 4 3 2 1 go!", countdown(5)) }`
    },
    {
      id: 'rl-numbered',
      title: 'A numbered menu',
      instructions: '<p>Print each drink with its number, starting at 1: <code>1. tea</code>, then <code>2. latte</code>, and so on. Skip drinks that are blank, and do not count them.</p>',
      starter: kt`
fun printMenu(drinks: List<String>) {
    for (drink in drinks) println(drink)
}

fun main() {
    printMenu(listOf("tea", "", "latte"))
}`,
      hint: 'Keep a var number = 1. For a blank drink use continue before printing.',
      solution: kt`
fun printMenu(drinks: List<String>) {
    var number = 1
    for (drink in drinks) {
        if (drink.isBlank()) continue
        println("$number. $drink")
        number++
    }
}

fun main() {
    printMenu(listOf("tea", "", "latte"))
}`,
      tests: kt`
test("skips blanks") { assertEquals("1. tea\n2. latte", printed { printMenu(listOf("tea", "", "latte")) }) }
test("spaces are blank too") { assertEquals("1. mocha", printed { printMenu(listOf("  ", "mocha")) }) }`
    },
    {
      id: 'rl-pair',
      title: 'Leave both loops',
      instructions: '<p>Complete <code>firstPair</code>. It looks for the first two <b>different positions</b> whose numbers add up to <code>target</code> and returns them as text, such as <code>"0+2"</code>. If there is none, return <code>"none"</code>.</p>',
      starter: kt`
fun firstPair(numbers: List<Int>, target: Int): String {
    return "none"
}

fun main() {
    println(firstPair(listOf(4, 9, 6), 10))
}`,
      hint: 'Two loops: i in numbers.indices, and j from i + 1 up to but not including numbers.size. A return inside leaves both.',
      solution: kt`
fun firstPair(numbers: List<Int>, target: Int): String {
    for (i in numbers.indices) {
        for (j in i + 1..<numbers.size) {
            if (numbers[i] + numbers[j] == target) return "$i+$j"
        }
    }
    return "none"
}

fun main() {
    println(firstPair(listOf(4, 9, 6), 10))
}`,
      tests: kt`
test("4 and 6") { assertEquals("0+2", firstPair(listOf(4, 9, 6), 10)) }
test("not the same position twice") { assertEquals("none", firstPair(listOf(5, 1), 10)) }
test("the first pair wins") { assertEquals("0+1", firstPair(listOf(1, 2, 2, 1), 3)) }
test("an empty list") { assertEquals("none", firstPair(emptyList(), 3)) }`
    }
  ],
  quiz: [
    { q: 'How many times does <code>for (i in 0..&lt;5)</code> run?', options: ['4', '5', '6', 'It does not compile'], answer: 1, explain: '0, 1, 2, 3 and 4. The end is left out.' },
    { q: 'What does <code>for (i in 5..1) println(i)</code> print?', options: ['5 4 3 2 1', '1 2 3 4 5', 'Nothing', 'An error'], answer: 2, explain: 'The range is empty. Use 5 downTo 1.' },
    { q: 'What does <code>break@outer</code> do?', options: ['Leaves the loop labelled outer@', 'Leaves the function', 'Jumps to the start of the program', 'Skips one round'], answer: 0, explain: 'A plain break would only leave the innermost loop.' },
    { q: 'How do you get both position and element in a loop?', options: ['<code>for (i, x in list)</code>', '<code>for ((i, x) in list.withIndex())</code>', '<code>for (x in list.i)</code>', 'It is not possible'], answer: 1, explain: 'withIndex() gives pairs of position and value, and the brackets unpack them.' }
  ]
});
