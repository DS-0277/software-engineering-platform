window.LESSONS.push({
  id: 'first-program',
  title: 'Your First Program',
  summary: 'The main function, printing, reading input, comments, and what the pieces are called.',
  sections: [
    {
      heading: 'main is where everything starts',
      html: `
        <p>A Kotlin program begins in a function called <code>main</code>. The word <code>fun</code> declares a function, the round brackets hold its inputs (none here), and the curly braces hold the <b>statements</b> it runs, from top to bottom.</p>`,
      examples: [
        { code: kt`
fun main() {
    println("first")
    println("second")
    println("third")
}` }
      ],
      tip: 'You do not need a class around <code>main</code>, and no semicolon at the end of a line. A new line is enough.'
    },
    {
      heading: 'println and print',
      html: `
        <p><code>println</code> prints a value and then starts a new line. <code>print</code> stays on the same line. Both accept anything: text, numbers, lists. Calling <code>println()</code> with nothing prints an empty line.</p>`,
      examples: [
        { code: kt`
fun main() {
    print("3 + 4 = ")
    println(3 + 4)
    println()
    println(listOf("espresso", "tea"))
}` }
      ]
    },
    {
      heading: 'Reading input with readln',
      html: `
        <p><code>readln()</code> waits for one line of typed text and hands it to your program. It always gives you <b>text</b>, even when someone types digits. To calculate with it, convert it: <code>readln().toInt()</code>.</p>
        <p>In this course, code that calls <code>readln()</code> gets an <b>Input</b> box. Put one answer on each line of the box, in the order the program asks.</p>`,
      examples: [
        {
          caption: 'Change the lines in the Input box, then run it again.',
          inputs: ['Maya', '3'],
          code: kt`
fun main() {
    print("Your name? ")
    val name = readln()
    println(name)

    print("How many cups? ")
    val cups = readln().toInt()
    println(cups)

    println("$name ordered $cups, that is \${cups * 250} ml")
}`
        },
        {
          caption: 'Text that is not a number cannot be converted. The program stops with an exception.',
          inputs: ['three'],
          expectError: true,
          code: kt`
fun main() {
    val cups = readln().toInt()
    println(cups)
}`
        }
      ],
      tip: '<code>readln()</code> fails if there is no line left to read. <code>readlnOrNull()</code> gives <code>null</code> instead. Chapter 3 shows how to handle that.'
    },
    {
      heading: 'Comments',
      html: `
        <p>Everything after <code>//</code> on a line is a <b>comment</b>: notes for people, ignored by the compiler. Longer comments go between <code>/*</code> and <code>*/</code>, and unlike in many languages these can be nested, so you can comment out code that already contains a comment.</p>
        <p>A comment that starts with <code>/**</code> is <b>KDoc</b>. Editors show it when you hover over the function's name.</p>`,
      examples: [
        { code: kt`
/** Prints the sign above the café door. */
fun printSign() {
    println("Café Kotlin")   // the accent is fine: Kotlin text is Unicode
}

fun main() {
    /* println("not printed")
       /* a comment inside a comment */
    */
    printSign()
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'fp-receipt',
      title: 'Print a receipt',
      instructions: '<p>Print this receipt, with the empty line in the middle. Let Kotlin work out the total: use <code>println(4 + 3)</code> for the last line, not the text "7".</p><pre>Latte 4\nBagel 3\n\n7</pre>',
      starter: kt`
fun main() {
    // your code here
}`,
      hint: 'Four calls: two with text, one println() with nothing in the brackets, and one with a calculation.',
      solution: kt`
fun main() {
    println("Latte 4")
    println("Bagel 3")
    println()
    println(4 + 3)
}`,
      tests: kt`
test("prints the receipt") { assertEquals("Latte 4\nBagel 3\n\n7", output) }
test("the total is calculated") { assertTrue(Regex("println\\(\\s*(4\\s*\\+\\s*3|3\\s*\\+\\s*4)").containsMatchIn(source), "Let Kotlin add the numbers: println(4 + 3).") }`
    },
    {
      id: 'fp-double',
      title: 'Read a number and double it',
      instructions: '<p>Read one line, turn it into a whole number, and print the number doubled. For the input <code>21</code> the program prints <code>42</code>.</p>',
      inputs: ['21'],
      starter: kt`
fun main() {
    val text = readln()
    println(text)
}`,
      hint: 'Text has a toInt() function: readln().toInt() gives a number you can multiply.',
      solution: kt`
fun main() {
    val number = readln().toInt()
    println(number * 2)
}`,
      tests: kt`
test("21 becomes 42") { assertEquals("42", printed("21") { main() }) }
test("works for other numbers") { assertEquals("-10", printed("-5") { main() }) }`
    }
  ],
  quiz: [
    { q: 'What does <code>print("a"); print("b")</code> show?', options: ['<code>a</code> and <code>b</code> on two lines', '<code>ab</code>', '<code>a b</code>', 'An error'], answer: 1, explain: 'print does not start a new line and adds no space.' },
    { q: 'Someone types 5. What does <code>readln()</code> give you?', options: ['The number 5', 'The text "5"', 'null', 'The key that was pressed'], answer: 1, explain: 'It is always text. Use toInt() to get a number.' },
    { q: 'What is KDoc?', options: ['A file format', 'A comment starting with /** that editors can show', 'The name of the compiler', 'A way to print'], answer: 1, explain: 'It documents a function or class, and tools can read it.' },
    { q: 'Where does a Kotlin program start?', options: ['At the first line of the file', 'In the function main', 'In a class called Main', 'Wherever println is'], answer: 1, explain: 'main can be a plain function in a file. No class is needed.' }
  ],
  project: {
    id: 'fp-order',
    title: 'Project: Order screen',
    instructions: `<p>Write a small order screen for a café. The program reads three lines: a name, a drink, and a number of cups. One cup costs 3. For the input <code>Noor</code>, <code>mocha</code>, <code>2</code> it prints:</p>
      <pre>Order for Noor
2 x mocha
Total: 6</pre>
      <ol><li>Read the three lines in that order.</li><li>Turn the last one into a number.</li><li>Print the three lines. Do not print questions, so the output matches exactly.</li></ol>`,
    inputs: ['Noor', 'mocha', '2'],
    starter: kt`
fun main() {
    val name = readln()
    // read the drink and the number of cups, then print the order
}`,
    hint: 'Put values into text with a dollar sign: "Order for $name". A calculation needs braces: "Total: \${cups * 3}".',
    solution: kt`
fun main() {
    val name = readln()
    val drink = readln()
    val cups = readln().toInt()
    println("Order for $name")
    println("$cups x $drink")
    println("Total: \${cups * 3}")
}`,
    tests: kt`
test("Noor's order") { assertEquals("Order for Noor\n2 x mocha\nTotal: 6", printed("Noor", "mocha", "2") { main() }) }
test("another order") { assertEquals("Order for Ben\n5 x tea\nTotal: 15", printed("Ben", "tea", "5") { main() }) }`
  }
});
