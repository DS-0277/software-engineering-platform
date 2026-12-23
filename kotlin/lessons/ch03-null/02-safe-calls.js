window.LESSONS.push({
  id: 'safe-calls',
  title: 'Safe Calls and Elvis',
  summary: 'The two operators you will use for almost every nullable value: ?. and ?:',
  sections: [
    {
      heading: 'The safe call ?.',
      html: `
        <p><code>text?.length</code> means: if <code>text</code> is there, give me its length, otherwise give me null. Nothing crashes. The result may be null, so its type is <code>Int?</code>.</p>`,
      examples: [
        { code: kt`
fun main() {
    val present: String? = "latte"
    val missing: String? = null
    println(present?.length)
    println(missing?.length)
    println(missing?.uppercase()?.reversed())
}` }
      ]
    },
    {
      heading: 'Elvis ?: gives a replacement',
      html: `
        <p>The operator <code>?:</code> says what to use instead of null. Turn your head to the left and you see why it is called Elvis. The right side only runs when it is needed.</p>
        <p>Together they cover most cases: walk as far as you can with <code>?.</code>, then settle it with <code>?:</code>.</p>`,
      examples: [
        { code: kt`
class Address(val city: String?)
class Customer(val name: String, val address: Address?)

fun cityOf(customer: Customer?): String =
    customer?.address?.city ?: "unknown"

fun main() {
    println(cityOf(Customer("Ada", Address("London"))))
    println(cityOf(Customer("Ben", Address(null))))
    println(cityOf(Customer("Cleo", null)))
    println(cityOf(null))
}` }
      ]
    },
    {
      heading: 'Leave early with ?: return',
      html: `
        <p>The right side of <code>?:</code> can also be <code>return</code>, <code>throw</code>, <code>continue</code> or <code>break</code>. They have the type <code>Nothing</code> and fit anywhere. This handles the missing case in one line, and below it the value is no longer nullable.</p>`,
      examples: [
        { code: kt`
val stock = mapOf("tea" to "12", "latte" to "many")

fun take(item: String, amount: Int): String {
    val text = stock[item] ?: return "we do not sell $item"
    val count = text.toIntOrNull() ?: return "the stock of $item is unclear"
    return "\${count - amount} $item left"
}

fun main() {
    println(take("tea", 2))
    println(take("juice", 1))
    println(take("latte", 1))
}` }
      ],
      tip: 'This style keeps the normal path at the left edge of your code, without a staircase of nested <code>if</code>s.'
    },
    {
      heading: 'Small print',
      html: `
        <ul>
          <li>A chain stops at the first null. Nothing to the right of it runs, not even the arguments of later calls.</li>
          <li>You can assign through a safe call: <code>order?.table = 4</code> does nothing when <code>order</code> is null.</li>
          <li><code>?:</code> has low priority: <code>a ?: 0 + 1</code> means <code>a ?: (0 + 1)</code>. Use brackets when you mix it with other operators.</li>
          <li>For text there is <code>ifBlank { }</code> and for collections <code>.orEmpty()</code>, which turns null into an empty one.</li>
        </ul>`,
      examples: [
        { code: kt`
class Order { var table: Int = 0 }

fun main() {
    val tip: Int? = 5
    println(tip ?: 0 + 1)
    println((tip ?: 0) + 1)

    val order: Order? = null
    order?.table = 4

    val extras: List<String>? = null
    println(extras.orEmpty().size)
    println("  ".ifBlank { "nothing" })
}` }
      ]
    }
  ],
  exercises: [
    {
      id: 'sc-initial',
      title: 'First letter or question mark',
      instructions: '<p>Complete <code>badge</code> in one line. It returns the first letter as a capital, or <code>"?"</code> if the name is null or empty.</p>',
      starter: kt`
fun badge(name: String?): String {
    return "?"
}

fun main() {
    println(badge("ada"))
}`,
      hint: 'firstOrNull() gives null for an empty string: name?.firstOrNull()?.uppercase() ?: "?"',
      solution: kt`
fun badge(name: String?): String = name?.firstOrNull()?.uppercase() ?: "?"

fun main() {
    println(badge("ada"))
}`,
      tests: kt`
test("a name") { assertEquals("A", badge("ada")) }
test("null") { assertEquals("?", badge(null)) }
test("empty text") { assertEquals("?", badge("")) }`
    },
    {
      id: 'sc-chain',
      title: 'Down the chain',
      instructions: '<p>Complete <code>phoneOf</code>. A shop may have no manager, and a manager may have no phone. Return the phone, or <code>"no phone"</code>.</p>',
      starter: kt`
class Manager(val phone: String?)
class Shop(val manager: Manager?)

fun phoneOf(shop: Shop?): String {
    return "no phone"
}

fun main() {
    println(phoneOf(Shop(Manager("555-0100"))))
}`,
      hint: 'shop?.manager?.phone ?: "no phone"',
      solution: kt`
class Manager(val phone: String?)
class Shop(val manager: Manager?)

fun phoneOf(shop: Shop?): String = shop?.manager?.phone ?: "no phone"

fun main() {
    println(phoneOf(Shop(Manager("555-0100"))))
}`,
      tests: kt`
test("everything there") { assertEquals("555-0100", phoneOf(Shop(Manager("555-0100")))) }
test("no phone") { assertEquals("no phone", phoneOf(Shop(Manager(null)))) }
test("no manager") { assertEquals("no phone", phoneOf(Shop(null))) }
test("no shop") { assertEquals("no phone", phoneOf(null)) }`
    },
    {
      id: 'sc-early',
      title: 'Leave early',
      instructions: '<p>Rewrite <code>total</code> without nested ifs. For <code>"2 x 4"</code>, given as two texts, it returns <code>"total 8"</code>. If a text is null or not a number, return <code>"bad amount"</code> or <code>"bad price"</code>.</p>',
      starter: kt`
fun total(amount: String?, price: String?): String {
    if (amount != null) {
        if (price != null) {
            return "total \${amount.toInt() * price.toInt()}"
        }
    }
    return "bad"
}

fun main() {
    println(total("2", "4"))
}`,
      hint: 'val a = amount?.toIntOrNull() ?: return "bad amount"',
      solution: kt`
fun total(amount: String?, price: String?): String {
    val a = amount?.toIntOrNull() ?: return "bad amount"
    val p = price?.toIntOrNull() ?: return "bad price"
    return "total \${a * p}"
}

fun main() {
    println(total("2", "4"))
}`,
      tests: kt`
test("two numbers") { assertEquals("total 8", total("2", "4")) }
test("null amount") { assertEquals("bad amount", total(null, "4")) }
test("a price that is no number") { assertEquals("bad price", total("2", "four")) }
test("amount is checked first") { assertEquals("bad amount", total("x", "y")) }`
    }
  ],
  quiz: [
    { q: 'What is the type of <code>name?.length</code> when <code>name</code> is a <code>String?</code>?', options: ['Int', 'Int?', 'String?', 'Any'], answer: 1, explain: 'If name is null, the whole expression is null.' },
    { q: 'What is <code>null ?: "tea"</code>?', options: ['null', '"tea"', 'An error', '"null"'], answer: 1, explain: 'Elvis gives the right side when the left is null.' },
    { q: 'In <code>a?.b(c())</code>, a is null. Is <code>c()</code> called?', options: ['Yes', 'No', 'Only if b exists', 'It depends on c'], answer: 1, explain: 'The chain stops at the first null, arguments included.' },
    { q: 'After <code>val x = find() ?: return</code>, what is the type of x if find() returns <code>Int?</code>?', options: ['Int?', 'Int', 'Nothing', 'Unit'], answer: 1, explain: 'For null the function has already ended, so below this line x is always there.' }
  ]
});
