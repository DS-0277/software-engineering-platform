window.LESSONS.push({
  id: 'cap-library',
  title: 'Library Manager',
  summary: 'Books, members and loans: a generic store, delegation for a log, and saving everything as text.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>The core of a small library: add books, lend them, take them back, find what is overdue, save everything and load it again. No screen, no database, but in clean layers, so that both could be added later.</p>
        <table class="tbl">
          <tr><th>Layer</th><th>Knows</th></tr>
          <tr><td><code>Book</code>, <code>Loan</code></td><td>only data</td></tr>
          <tr><td><code>Store&lt;T&gt;</code></td><td>how to keep things, but not what they are</td></tr>
          <tr><td><code>Library</code></td><td>the rules: who may borrow how much for how long</td></tr>
          <tr><td>The format</td><td>how objects become text</td></tr>
        </table>`
    },
    {
      heading: 'One store for all types',
      html: `
        <p>Books and loans are both kept by their id. Instead of two classes, one <b>generic</b> interface: <code>Store&lt;T : HasId&gt;</code>. The bound says: I accept everything that has an id. An exact error type, such as a sealed result, comes one layer above.</p>`,
      examples: [
        { code: kt`
interface HasId { val id: Int }

interface Store<T : HasId> {
    fun put(item: T)
    operator fun get(id: Int): T?
    fun all(): List<T>
}

class MemoryStore<T : HasId> : Store<T> {
    private val items = mutableMapOf<Int, T>()
    override fun put(item: T) { items[item.id] = item }
    override fun get(id: Int) = items[id]
    override fun all() = items.values.sortedBy { it.id }
}

data class Book(override val id: Int, val title: String) : HasId

fun main() {
    val books: Store<Book> = MemoryStore()
    books.put(Book(2, "Dune"))
    books.put(Book(1, "Emma"))
    println(books[2])
    println(books.all().map { it.title })
}` }
      ]
    },
    {
      heading: 'More abilities by delegation',
      html: `
        <p>We want to know when something was stored. <code>class LoggingStore&lt;T&gt;(private val inner: Store&lt;T&gt;) : Store&lt;T&gt; by inner</code> takes over all functions of <code>inner</code>, and we write only the one that behaves differently. This way you can stack abilities: a store that counts, around a store that writes to a file.</p>`,
      examples: [
        { code: kt`
interface Store<T> { fun put(item: T); fun all(): List<T> }

class MemoryStore<T> : Store<T> {
    private val items = mutableListOf<T>()
    override fun put(item: T) { items += item }
    override fun all() = items.toList()
}

class LoggingStore<T>(private val inner: Store<T>, private val log: (String) -> Unit) : Store<T> by inner {
    override fun put(item: T) {
        log("put $item")
        inner.put(item)
    }
}

fun main() {
    val store = LoggingStore(MemoryStore<String>(), ::println)
    store.put("Dune")
    println(store.all())           // comes from MemoryStore, unchanged
}` }
      ]
    },
    {
      heading: 'Saying no politely',
      html: `
        <p>That a book is already lent is no accident but an ordinary answer. So no exception: <code>lend</code> returns a <b>sealed</b> result. Whoever calls it sees all possible outcomes in the type and has to deal with them.</p>`,
      examples: [
        { code: kt`
sealed interface LendResult {
    data class Ok(val due: Int) : LendResult
    data class AlreadyLent(val to: String) : LendResult
    data object NoSuchBook : LendResult
}

fun message(result: LendResult) = when (result) {
    is LendResult.Ok -> "Please bring it back by day \${result.due}."
    is LendResult.AlreadyLent -> "\${result.to} has it at the moment."
    LendResult.NoSuchBook -> "We do not have this book."
}

fun main() {
    println(message(LendResult.Ok(21)))
    println(message(LendResult.AlreadyLent("Ada")))
}` }
      ],
      tip: 'Exceptions are for what must not happen. For what happens every day, use a return type.'
    }
  ],
  exercises: [
    {
      id: 'lm-store',
      title: 'Milestone 1: the store',
      instructions: `<p>Write the generic <code>MemoryStore</code> and, by delegation, <code>CountingStore</code>.</p>
        <ul>
          <li><code>put</code> stores or replaces, <code>store[id]</code> gives the item or <code>null</code>, <code>remove(id)</code> says whether there was something to remove, <code>all()</code> is sorted by id.</li>
          <li>The extension <code>nextId()</code> works for every store: the largest id plus 1, or 1.</li>
          <li><code>CountingStore(inner)</code> has a <code>writes</code> property. It counts each <code>put</code>, and each <code>remove</code> that has removed something. Write only what differs.</li>
        </ul>`,
      starter: kt`
interface HasId { val id: Int }

interface Store<T : HasId> {
    fun put(item: T)
    operator fun get(id: Int): T?
    fun remove(id: Int): Boolean
    fun all(): List<T>
}

class MemoryStore<T : HasId> : Store<T> {
    override fun put(item: T) {}
    override fun get(id: Int): T? = null
    override fun remove(id: Int) = false
    override fun all(): List<T> = emptyList()
}

data class Book(override val id: Int, val title: String) : HasId

fun main() {
    val store = MemoryStore<Book>()
    store.put(Book(1, "Emma"))
    println(store[1])
}`,
      hint: 'class CountingStore<T : HasId>(private val inner: Store<T>) : Store<T> by inner { var writes = 0; private set; override fun put(item: T) { inner.put(item); writes++ } ... }',
      solution: kt`
interface HasId { val id: Int }

interface Store<T : HasId> {
    fun put(item: T)
    operator fun get(id: Int): T?
    fun remove(id: Int): Boolean
    fun all(): List<T>
}

class MemoryStore<T : HasId> : Store<T> {
    private val items = mutableMapOf<Int, T>()
    override fun put(item: T) { items[item.id] = item }
    override fun get(id: Int): T? = items[id]
    override fun remove(id: Int) = items.remove(id) != null
    override fun all(): List<T> = items.values.sortedBy { it.id }
}

fun <T : HasId> Store<T>.nextId(): Int = (all().lastOrNull()?.id ?: 0) + 1

class CountingStore<T : HasId>(private val inner: Store<T>) : Store<T> by inner {
    var writes = 0
        private set

    override fun put(item: T) { inner.put(item); writes++ }
    override fun remove(id: Int): Boolean = inner.remove(id).also { if (it) writes++ }
}

data class Book(override val id: Int, val title: String) : HasId

fun main() {
    val store = MemoryStore<Book>()
    store.put(Book(1, "Emma"))
    println(store[1])
}`,
      tests: kt`
data class Cup(override val id: Int, val size: Int) : HasId
test("put, get, all") { val s = MemoryStore<Cup>(); s.put(Cup(5, 1)); s.put(Cup(2, 1)); s.put(Cup(5, 9)); assertEquals(Cup(5, 9), s[5]); assertEquals(null, s[1]); assertEquals(listOf(2, 5), s.all().map { it.id }) }
test("remove") { val s = MemoryStore<Cup>(); s.put(Cup(1, 1)); assertTrue(s.remove(1)); assertFalse(s.remove(1)); assertTrue(s.all().isEmpty()) }
test("nextId") { val s = MemoryStore<Cup>(); assertEquals(1, s.nextId()); s.put(Cup(7, 1)); assertEquals(8, s.nextId()) }
test("CountingStore") { val m = MemoryStore<Cup>(); val s = CountingStore(m); s.put(Cup(1, 1)); s.put(Cup(2, 1)); s.remove(1); s.remove(1); assertEquals(3, s.writes); assertEquals(listOf(Cup(2, 1)), s.all()); assertEquals(Cup(2, 1), m[2]); assertEquals(3, s.nextId()) }
test("by delegation") { assertTrue(" by " in source.substringAfter("class CountingStore"), "Let inner do the work with by.") }`
    },
    {
      id: 'lm-format',
      title: 'Milestone 2: save as text',
      instructions: `<p>On the disk each object is a line of fields separated by <code>|</code>. A title may contain a <code>|</code> itself. So <code>|</code> is written as <code>\\p</code>, a new line as <code>\\n</code>, and the backslash as <code>\\\\</code>.</p>
        <ul>
          <li><code>encode(fields)</code>: a <code>List&lt;String&gt;</code> becomes a line.</li>
          <li><code>decode(line)</code>: and back again.</li>
          <li>For every list with at least one field, <code>decode(encode(x)) == x</code> must hold.</li>
        </ul>`,
      starter: kt`
fun encode(fields: List<String>): String = fields.joinToString("|")
fun decode(line: String): List<String> = line.split("|")

fun main() {
    val fields = listOf("1", "This | that", "a\\b")
    println(encode(fields))
    println(decode(encode(fields)) == fields)
}`,
      hint: 'When encoding, replace the backslash first. When decoding, do not use replace (why not?): go through the characters with an index, and when you see a backslash, look at the next one.',
      solution: kt`
fun encode(fields: List<String>): String = fields.joinToString("|") {
    it.replace("\\", "\\\\").replace("|", "\\p").replace("\n", "\\n")
}

fun decode(line: String): List<String> = line.split("|").map { field ->
    buildString {
        var i = 0
        while (i < field.length) {
            val c = field[i++]
            if (c != '\\') { append(c); continue }
            append(when (field.getOrNull(i++)) { 'p' -> '|'; 'n' -> '\n'; else -> '\\' })
        }
    }
}

fun main() {
    val fields = listOf("1", "This | that", "a\\b")
    println(encode(fields))
    println(decode(encode(fields)) == fields)
}`,
      tests: kt`
test("encode") { assertEquals("1|This \\p that|a\\\\b", encode(listOf("1", "This | that", "a\\b"))); assertEquals("a\\nb", encode(listOf("a\nb"))) }
test("there and back") { listOf(listOf(""), listOf("", ""), listOf("a|b", "\\"), listOf("\\p", "\\n", "\n"), listOf("|", "\\|", "\\\\p")).forEach { assertEquals(it, decode(encode(it))) } }
test("500 random lists") { val r = kotlin.random.Random(3); repeat(500) { val x = List(1 + r.nextInt(4)) { List(r.nextInt(6)) { "|\\pn\na"[r.nextInt(6)] }.joinToString("") }; assertEquals(x, decode(encode(x))) } }`
    }
  ],
  quiz: [
    { q: 'What does the bound in <code>Store&lt;T : HasId&gt;</code> make possible?', options: ['Faster access', 'Inside the store you may use <code>item.id</code>', 'Several types at once', 'Null values'], answer: 1, explain: 'Without the bound the store would know nothing about T.' },
    { q: 'What does <code>: Store&lt;T&gt; by inner</code> save you?', options: ['The constructor', 'Writing functions that only pass the call on', 'The interface', 'The tests'], answer: 1, explain: 'You override only what is different.' },
    { q: 'Why does <code>lend</code> return a sealed result instead of throwing?', options: ['Exceptions are slow', 'A lent book is an ordinary case that the caller must handle', 'Sealed types are shorter', 'So that nothing fails'], answer: 1, explain: 'The type shows all outcomes, and when checks them.' },
    { q: 'Why does the date come in as a parameter and not from the clock?', options: ['It is shorter', 'So that a test can choose the day', 'The clock is not exact', 'Dates are immutable'], answer: 1, explain: 'A function that asks for the time itself gives another result tomorrow.' }
  ],
  project: {
    id: 'lm-project',
    title: 'Capstone: The library manager',
    instructions: `<p>Write the class <code>Library</code>. Days are plain numbers here: day 0, day 1 and so on.</p>
      <ol>
        <li><code>addBook(title, author)</code> returns the <code>Book</code> with a new id, from 1 on.</li>
        <li><code>lend(bookId, member, today)</code> returns a <code>LendResult</code>, checked in this order: <code>NoSuchBook</code>, <code>AlreadyLent(member)</code> with the one who has it, <code>TooMany(3)</code> if the member has 3 books already, otherwise <code>Ok(due)</code> with <code>today + 21</code>.</li>
        <li><code>giveBack(bookId, today)</code> returns the fee in cents: 10 for each day after the due date, at most 500. If the book is not lent: <code>null</code>.</li>
        <li><code>overdue(today)</code>: the loans whose due date is over, the oldest first, and equal ones by the id of the book.</li>
        <li><code>search(text)</code>: books with the text in title or author. Upper and lower case do not matter. Sorted by title.</li>
        <li><code>save()</code> gives a <code>String</code>, and <code>Library.load(text)</code> a library that behaves exactly the same. Its format is up to you, but titles may contain any character, including <code>|</code> and new lines.</li>
      </ol>`,
    starter: kt`
data class Book(val id: Int, val title: String, val author: String)
data class Loan(val bookId: Int, val member: String, val due: Int)

sealed interface LendResult {
    data class Ok(val due: Int) : LendResult
    data class AlreadyLent(val member: String) : LendResult
    data class TooMany(val limit: Int) : LendResult
    data object NoSuchBook : LendResult
}

class Library {
    fun addBook(title: String, author: String): Book = Book(0, title, author)
    fun lend(bookId: Int, member: String, today: Int): LendResult = LendResult.NoSuchBook
    fun giveBack(bookId: Int, today: Int): Int? = null
    fun overdue(today: Int): List<Loan> = emptyList()
    fun search(text: String): List<Book> = emptyList()
    fun save(): String = ""

    companion object {
        fun load(text: String): Library = Library()
    }
}

fun main() {
    val library = Library()
    val dune = library.addBook("Dune", "Frank Herbert")
    println(library.lend(dune.id, "Ada", today = 0))
    println(library.lend(dune.id, "Ben", today = 1))
    println(library.overdue(today = 30))
    println(library.giveBack(dune.id, today = 30))
}`,
    hint: 'Two maps: books by id and loans by the id of the book. For save, one line per object with a letter in front: B|1|Dune|Frank Herbert and L|1|Ada|21, using encode and decode from milestone 2.',
    solution: kt`
data class Book(val id: Int, val title: String, val author: String)
data class Loan(val bookId: Int, val member: String, val due: Int)

sealed interface LendResult {
    data class Ok(val due: Int) : LendResult
    data class AlreadyLent(val member: String) : LendResult
    data class TooMany(val limit: Int) : LendResult
    data object NoSuchBook : LendResult
}

fun encode(fields: List<String>): String = fields.joinToString("|") {
    it.replace("\\", "\\\\").replace("|", "\\p").replace("\n", "\\n")
}

fun decode(line: String): List<String> = line.split("|").map { field ->
    buildString {
        var i = 0
        while (i < field.length) {
            val c = field[i++]
            if (c != '\\') { append(c); continue }
            append(when (field.getOrNull(i++)) { 'p' -> '|'; 'n' -> '\n'; else -> '\\' })
        }
    }
}

class Library {
    private val books = mutableMapOf<Int, Book>()
    private val loans = mutableMapOf<Int, Loan>()        // by the id of the book

    fun addBook(title: String, author: String): Book {
        val book = Book((books.keys.maxOrNull() ?: 0) + 1, title, author)
        books[book.id] = book
        return book
    }

    fun lend(bookId: Int, member: String, today: Int): LendResult {
        if (bookId !in books) return LendResult.NoSuchBook
        loans[bookId]?.let { return LendResult.AlreadyLent(it.member) }
        if (loans.values.count { it.member == member } >= LIMIT) return LendResult.TooMany(LIMIT)
        val loan = Loan(bookId, member, today + DAYS)
        loans[bookId] = loan
        return LendResult.Ok(loan.due)
    }

    fun giveBack(bookId: Int, today: Int): Int? {
        val loan = loans.remove(bookId) ?: return null
        return ((today - loan.due) * FEE).coerceIn(0, MAX_FEE)
    }

    fun overdue(today: Int): List<Loan> =
        loans.values.filter { it.due < today }.sortedWith(compareBy({ it.due }, { it.bookId }))

    fun search(text: String): List<Book> = books.values
        .filter { it.title.contains(text, ignoreCase = true) || it.author.contains(text, ignoreCase = true) }
        .sortedBy { it.title }

    fun save(): String {
        val b = books.values.map { listOf("B", it.id.toString(), it.title, it.author) }
        val l = loans.values.map { listOf("L", it.bookId.toString(), it.member, it.due.toString()) }
        return (b + l).joinToString("\n") { encode(it) }
    }

    companion object {
        private const val LIMIT = 3
        private const val DAYS = 21
        private const val FEE = 10
        private const val MAX_FEE = 500

        fun load(text: String): Library = Library().apply {
            for (line in text.lines().filter { it.isNotEmpty() }) {
                val (kind, id, a, b) = decode(line)
                if (kind == "B") books[id.toInt()] = Book(id.toInt(), a, b)
                else loans[id.toInt()] = Loan(id.toInt(), a, b.toInt())
            }
        }
    }
}

fun main() {
    val library = Library()
    val dune = library.addBook("Dune", "Frank Herbert")
    println(library.lend(dune.id, "Ada", today = 0))
    println(library.lend(dune.id, "Ben", today = 1))
    println(library.overdue(today = 30))
    println(library.giveBack(dune.id, today = 30))
}`,
    tests: kt`
fun lib(n: Int = 5) = Library().apply { repeat(n) { addBook("Book " + (it + 1), "Author") } }
test("ids") { assertEquals(listOf(1, 2), Library().let { listOf(it.addBook("a", "b").id, it.addBook("a", "b").id) }) }
test("lend") { val l = lib(); assertEquals(LendResult.Ok(21), l.lend(1, "Ada", 0)); assertEquals(LendResult.AlreadyLent("Ada"), l.lend(1, "Ben", 1)); assertEquals(LendResult.NoSuchBook, l.lend(99, "Ben", 1)) }
test("three at most") { val l = lib(); for (i in 1..3) l.lend(i, "Ada", 0); assertEquals(LendResult.TooMany(3), l.lend(4, "Ada", 0)); assertEquals(LendResult.Ok(21), l.lend(4, "Ben", 0)); l.giveBack(1, 5); assertEquals(LendResult.Ok(26), l.lend(5, "Ada", 5)) }
test("fees") { val l = lib(); for (i in 1..3) l.lend(i, "Ada", 0); assertEquals(0, l.giveBack(1, 21)); assertEquals(20, l.giveBack(2, 23)); assertEquals(500, l.giveBack(3, 500)); assertEquals(null, l.giveBack(3, 500)) }
test("overdue") { val l = lib(); l.lend(3, "Ada", 5); l.lend(2, "Ben", 0); l.lend(1, "Ada", 5); assertEquals(listOf(2, 1, 3), l.overdue(27).map { it.bookId }); assertEquals(listOf(2), l.overdue(22).map { it.bookId }); assertTrue(l.overdue(21).isEmpty()) }
test("search") { val l = Library(); l.addBook("Emma", "Jane Austen"); l.addBook("Dune", "Frank Herbert"); l.addBook("Persuasion", "Jane Austen"); assertEquals(listOf("Emma", "Persuasion"), l.search("aUST").map { it.title }); assertEquals(listOf("Dune"), l.search("dun").map { it.title }) }
test("save and load") { val l = Library(); l.addBook("This | that\nand \\p", "B|"); l.addBook("Dune", ""); l.lend(2, "A|da", 0); val n = Library.load(l.save()); assertEquals("This | that\nand \\p", n.search("this").single().title); assertEquals(LendResult.AlreadyLent("A|da"), n.lend(2, "Ben", 1)); assertEquals(3, n.addBook("x", "y").id); assertTrue(Library.load(Library().save()).search("").isEmpty()) }`
  }
});
