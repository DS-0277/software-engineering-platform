window.LESSONS.push({
  id: 'serialization',
  title: 'JSON with kotlinx.serialization',
  summary: 'From objects to text and back, with the compiler writing the boring part.',
  sections: [
    {
      heading: 'One annotation, two directions',
      html: `
        <p>Programs talk to each other in JSON. <code>kotlinx.serialization</code> is the official library for it. A compiler plugin writes the code for each class with <code>@Serializable</code>, when you build. So nothing has to be looked up by reflection at run time, and it works on every platform.</p>
        <p>You need the plugin <code>kotlin("plugin.serialization")</code> and the library <code>kotlinx-serialization-json</code>. The Run button of this course has no plugins, so these examples are shown with their output.</p>`,
      examples: [
        { noRun: true, code: kt`
@Serializable
data class Cup(val name: String, val price: Double, val hot: Boolean = true)

fun main() {
    val text = Json.encodeToString(Cup("tea", 2.5))
    println(text)                               // {"name":"tea","price":2.5}

    val cup = Json.decodeFromString<Cup>("""{"name":"cola","price":3.0,"hot":false}""")
    println(cup)                                // Cup(name=cola, price=3.0, hot=false)
}` }
      ]
    },
    {
      heading: 'Null safety holds here too',
      html: `
        <p>In Chapter 3 you saw how data from outside can break null safety. This library respects the constructor:</p>
        <table class="tbl">
          <tr><th>In the JSON</th><th>In the class</th><th>Result</th></tr>
          <tr><td>the field is missing</td><td><code>val hot: Boolean = true</code></td><td>the default value</td></tr>
          <tr><td>the field is missing</td><td><code>val name: String</code></td><td><code>MissingFieldException</code></td></tr>
          <tr><td>the field is missing</td><td><code>val note: String?</code></td><td>also an exception: nullable does not mean optional. Write <code>= null</code>.</td></tr>
          <tr><td><code>null</code></td><td><code>val name: String</code></td><td>an exception that names the field</td></tr>
          <tr><td>an unknown field</td><td></td><td>an exception, unless you allow it</td></tr>
        </table>`
    },
    {
      heading: 'Settings',
      html: `
        <p><code>Json { }</code> builds an instance with your settings. Build it <b>once</b> and reuse it, because it remembers what it has learned about your classes.</p>`,
      examples: [
        { noRun: true, code: kt`
val json = Json {
    ignoreUnknownKeys = true      // the server may add fields
    prettyPrint = true            // for people
    encodeDefaults = true         // also write fields that have their default value
}

@Serializable
data class User(
    @SerialName("user_name") val name: String,     // another name in the JSON
    @Transient val password: String = ""           // never written, never read
)` }
      ]
    },
    {
      heading: 'Sealed types',
      html: `
        <p>Sealed hierarchies work without further settings. A field called <code>type</code> says which subclass it is. With <code>@SerialName</code> you choose a short name for it, which also stays the same if you rename the class.</p>`,
      examples: [
        { noRun: true, code: kt`
@Serializable
sealed interface Message

@Serializable @SerialName("text")
data class TextMessage(val body: String) : Message

@Serializable @SerialName("photo")
data class Photo(val url: String, val width: Int) : Message

fun main() {
    val chat: List<Message> = listOf(TextMessage("hi"), Photo("cat.jpg", 800))
    println(Json.encodeToString(chat))
    // [{"type":"text","body":"hi"},{"type":"photo","url":"cat.jpg","width":800}]
}` }
      ]
    },
    {
      heading: 'JSON without classes',
      html: `
        <p>Sometimes you want only one value out of a large text. <code>Json.parseToJsonElement(text)</code> gives a tree of <code>JsonObject</code>, <code>JsonArray</code> and <code>JsonPrimitive</code>. The tree is a sealed hierarchy, and you can build a small one yourself:</p>`,
      examples: [
        { code: kt`
sealed interface JsonValue
data class Text(val value: String) : JsonValue
data class Num(val value: Double) : JsonValue
data class Obj(val fields: Map<String, JsonValue>) : JsonValue

fun JsonValue.write(): String = when (this) {
    is Text -> "\"$value\""
    is Num -> value.toString()
    is Obj -> fields.entries.joinToString(",", "{", "}") { (k, v) -> "\"$k\":" + v.write() }
}

fun main() {
    val cup = Obj(mapOf("name" to Text("tea"), "price" to Num(2.5)))
    println(cup.write())
}` }
      ],
      tip: 'Keep the classes for the JSON apart from those your program works with. If the server renames a field, only the first ones change. A function <code>fun CupDto.toCup()</code> connects the two.'
    }
  ],
  exercises: [
    {
      id: 'sj-write',
      title: 'Write JSON',
      instructions: `<p>Write <code>toJson(value: Any?)</code>:</p>
        <ul>
          <li><code>null</code>, numbers and Booleans as they are</li>
          <li>a <code>String</code> in quotes, with <code>"</code> as <code>\\"</code>, <code>\\</code> as <code>\\\\</code> and a new line as <code>\\n</code></li>
          <li>a <code>List&lt;*&gt;</code> as <code>[1,2]</code></li>
          <li>a <code>Map&lt;*, *&gt;</code> as <code>{"a":1}</code></li>
          <li>everything else: throw an <code>IllegalArgumentException</code></li>
        </ul>`,
      starter: kt`
fun toJson(value: Any?): String = "null"

fun main() {
    println(toJson(mapOf("name" to "tea", "sizes" to listOf(1, 2), "note" to null)))
}`,
      hint: 'when (value) { null, is Number, is Boolean -> value.toString(); is String -> ...; is List<*> -> value.joinToString(",", "[", "]") { toJson(it) } ... }. Replace the backslash first.',
      solution: kt`
fun quote(text: String) =
    "\"" + text.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\""

fun toJson(value: Any?): String = when (value) {
    null, is Number, is Boolean -> value.toString()
    is String -> quote(value)
    is List<*> -> value.joinToString(",", "[", "]") { toJson(it) }
    is Map<*, *> -> value.entries.joinToString(",", "{", "}") { (k, v) -> quote(k.toString()) + ":" + toJson(v) }
    else -> throw IllegalArgumentException("cannot write a \${value::class.simpleName}")
}

fun main() {
    println(toJson(mapOf("name" to "tea", "sizes" to listOf(1, 2), "note" to null)))
}`,
      tests: kt`
test("simple values") { assertEquals("null", toJson(null)); assertEquals("3", toJson(3)); assertEquals("2.5", toJson(2.5)); assertEquals("true", toJson(true)); assertEquals("\"tea\"", toJson("tea")) }
test("nested") { assertEquals("{\"name\":\"tea\",\"sizes\":[1,2],\"note\":null}", toJson(mapOf("name" to "tea", "sizes" to listOf(1, 2), "note" to null))) }
test("special characters") { assertEquals("\"a\\\"b\"", toJson("a\"b")); assertEquals("\"a\\\\b\"", toJson("a\\b")); assertEquals("\"a\\nb\"", toJson("a\nb")) }
test("unknown types") { assertThrows<IllegalArgumentException> { toJson('c'..'d') } }`
    },
    {
      id: 'sj-read',
      title: 'Strict or tolerant?',
      instructions: `<p>The JSON has already been taken apart into a <code>Map&lt;String, Any?&gt;</code>. Write <code>toCup(fields, tolerant)</code> with the rules of the library:</p>
        <ul>
          <li><code>name</code> (<code>String</code>) and <code>price</code> (<code>Double</code>) must be there: otherwise throw <code>MissingField(name)</code>.</li>
          <li><code>hot</code> is optional, with <code>true</code> as its default.</li>
          <li>For the wrong type (or <code>null</code>) throw <code>WrongType(name)</code>.</li>
          <li>Unknown fields: throw <code>UnknownField(name)</code>, unless <code>tolerant</code> is true.</li>
        </ul>`,
      starter: kt`
data class Cup(val name: String, val price: Double, val hot: Boolean = true)

class MissingField(name: String) : Exception("Field '$name' is required")
class WrongType(name: String) : Exception("Field '$name' has the wrong type")
class UnknownField(name: String) : Exception("Unknown field '$name'")

fun toCup(fields: Map<String, Any?>, tolerant: Boolean = false): Cup =
    Cup(fields["name"] as String, fields["price"] as Double)

fun main() {
    println(toCup(mapOf("name" to "tea", "price" to 2.5)))
}`,
      hint: 'A helper with a reified type: inline fun <reified T> Map<String, Any?>.need(key: String): T. First check key !in this, then this[key] as? T ?: throw WrongType(key).',
      solution: kt`
data class Cup(val name: String, val price: Double, val hot: Boolean = true)

class MissingField(name: String) : Exception("Field '$name' is required")
class WrongType(name: String) : Exception("Field '$name' has the wrong type")
class UnknownField(name: String) : Exception("Unknown field '$name'")

inline fun <reified T : Any> Map<String, Any?>.need(key: String): T {
    if (key !in this) throw MissingField(key)
    return this[key] as? T ?: throw WrongType(key)
}

fun toCup(fields: Map<String, Any?>, tolerant: Boolean = false): Cup {
    val unknown = fields.keys - setOf("name", "price", "hot")
    if (!tolerant && unknown.isNotEmpty()) throw UnknownField(unknown.first())
    return Cup(
        name = fields.need("name"),
        price = fields.need("price"),
        hot = if ("hot" in fields) fields.need("hot") else true
    )
}

fun main() {
    println(toCup(mapOf("name" to "tea", "price" to 2.5)))
}`,
      tests: kt`
test("defaults") { assertEquals(Cup("tea", 2.5, true), toCup(mapOf("name" to "tea", "price" to 2.5))); assertEquals(Cup("cola", 3.0, false), toCup(mapOf("name" to "cola", "price" to 3.0, "hot" to false))) }
test("missing") { assertEquals("Field 'price' is required", assertThrows<MissingField> { toCup(mapOf("name" to "tea")) }.message) }
test("null is not a String") { assertThrows<WrongType> { toCup(mapOf("name" to null, "price" to 1.0)) }; assertThrows<WrongType> { toCup(mapOf("name" to "a", "price" to 1.0, "hot" to "yes")) } }
test("unknown") { val f = mapOf("name" to "tea", "price" to 2.5, "size" to 3); assertThrows<UnknownField> { toCup(f) }; assertEquals(Cup("tea", 2.5), toCup(f, tolerant = true)) }`
    }
  ],
  quiz: [
    { q: 'Who writes the code that turns a <code>@Serializable</code> class into JSON?', options: ['You', 'A compiler plugin, during the build', 'Reflection, at run time', 'The server'], answer: 1, explain: 'So it is fast and works without reflection.' },
    { q: '<code>val note: String?</code> has no default, and the field is missing in the JSON. What happens?', options: ['note is null', 'An exception: the field is required', 'note is ""', 'The object is skipped'], answer: 1, explain: 'Write = null to make it optional.' },
    { q: 'The server adds new fields from time to time. Which setting do you need?', options: ['<code>prettyPrint</code>', '<code>ignoreUnknownKeys</code>', '<code>encodeDefaults</code>', '<code>isLenient</code>'], answer: 1, explain: 'By default, unknown fields are an error.' },
    { q: 'How does the library know the subclass of a sealed type?', options: ['It guesses from the fields', 'From a field called type', 'From the order', 'It cannot know'], answer: 1, explain: 'Its value comes from @SerialName, or else it is the full name of the class.' }
  ]
});
