window.LESSONS.push({
  id: 'hot-flows',
  title: 'StateFlow and SharedFlow',
  summary: 'Flows that run on their own: one for the current state, one for events to everybody.',
  sections: [
    {
      heading: 'Cold and hot',
      html: `
        <p>A cold flow is a recording: everybody who presses play hears it from the start. A <b>hot</b> flow is a radio station: it sends whether anybody listens or not, and all listeners hear the same.</p>
        <p>There are two: <code>StateFlow</code> for a <b>state</b> (what is it now?) and <code>SharedFlow</code> for <b>events</b> (what has just happened?).</p>`
    },
    {
      heading: 'StateFlow: a value you can watch',
      html: `
        <p>A <code>StateFlow</code> always has exactly one current value, <code>value</code>. Whoever starts to collect gets it at once, and then every change. Setting an equal value again does nothing. If changes come very fast, slow collectors see only the newest.</p>
        <p>Keep the mutable one private and show only the read-only one. For changes that depend on the old value, use <code>update { }</code>: it is safe, even if several coroutines do it at once.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

class Counter {
    private val _count = MutableStateFlow(0)
    val count: StateFlow<Int> = _count.asStateFlow()
    fun click() = _count.update { it + 1 }
}

fun main() = runBlocking {
    val counter = Counter()
    counter.click()
    val job = launch { counter.count.collect { println("screen shows $it") } }
    delay(10); counter.click()
    delay(10); counter.click()
    delay(10)
    println("now: \${counter.count.value}")
    job.cancel()                   // a hot flow never ends by itself
}` }
      ]
    },
    {
      heading: 'SharedFlow: an announcement for all',
      html: `
        <p>A <code>SharedFlow</code> has no current value. Who is listening hears the event, and who comes later has missed it. With <code>replay = 1</code> newcomers get the last one. It suits things that happen once: "message sent", "play a sound".</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun main() = runBlocking {
    val news = MutableSharedFlow<String>()
    news.emit("nobody hears this")
    val ada = launch { news.collect { println("Ada: $it") } }
    delay(10)
    val ben = launch { news.collect { println("Ben: $it") } }
    delay(10)
    news.emit("cake is ready")
    delay(10)
    ada.cancel(); ben.cancel()
}` }
      ]
    },
    {
      heading: 'From cold to hot: stateIn and shareIn',
      html: `
        <p>Often you have a cold flow, for example from a database, and several parts of a screen want it. With <code>stateIn(scope, started, initialValue)</code> it is collected <b>once</b>, and all share the result.</p>
        <p><code>started</code> says when to run: <code>Eagerly</code> at once, <code>Lazily</code> from the first collector on, or <code>WhileSubscribed(5000)</code>: only while somebody watches, plus five seconds, in case the screen is just being rotated.</p>`,
      examples: [
        { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun main() = runBlocking {
    val stock = flow {
        println("(database opened)")
        for (n in listOf(5, 4, 3)) { emit(n); delay(100) }
    }
    val scope = CoroutineScope(Dispatchers.Default)
    val shared = stock.stateIn(scope, SharingStarted.Lazily, initialValue = 0)

    val a = launch { shared.collect { println("list: $it") } }
    val b = launch { delay(150); shared.collect { println("badge: $it") } }
    delay(500)
    a.cancel(); b.cancel(); scope.cancel()
}` }
      ]
    },
    {
      heading: 'Which one?',
      html: `
        <table class="tbl">
          <tr><th></th><th>Flow</th><th>StateFlow</th><th>SharedFlow</th><th>Channel</th></tr>
          <tr><td>Runs without listeners</td><td>no</td><td>yes</td><td>yes</td><td>yes, until full</td></tr>
          <tr><td>Who gets a value</td><td>each its own run</td><td>all</td><td>all</td><td>exactly one</td></tr>
          <tr><td>Newcomers get</td><td>everything</td><td>the current value</td><td>the last <code>replay</code> values</td><td>what is left</td></tr>
          <tr><td>Good for</td><td>loading data</td><td>the state of a screen</td><td>events</td><td>sharing out work</td></tr>
        </table>`,
      tip: 'If in doubt, use a <code>StateFlow</code> with a data class for the whole state of a screen, and change it with <code>update { it.copy(...) }</code>.'
    }
  ],
  exercises: [
    {
      id: 'hf-cart',
      title: 'A shopping cart',
      instructions: `<p>Complete <code>Cart</code>. <code>state</code> is a read-only <code>StateFlow</code> of <code>CartState</code>, empty at the start. <code>add(name, price)</code> and <code>remove(name)</code> (the first item with this name) change it. <code>total</code> in <code>CartState</code> is calculated.</p>`,
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

data class Item(val name: String, val price: Int)
data class CartState(val items: List<Item> = emptyList()) {
    val total: Int get() = 0
}

class Cart {
    val state: StateFlow<CartState> = MutableStateFlow(CartState())
    fun add(name: String, price: Int) {}
    fun remove(name: String) {}
}

fun main() = runBlocking {
    val cart = Cart()
    cart.add("tea", 2)
    println(cart.state.value)
}`,
      hint: '_state.update { it.copy(items = it.items + Item(name, price)) }. To remove: items - item for the first match.',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

data class Item(val name: String, val price: Int)
data class CartState(val items: List<Item> = emptyList()) {
    val total: Int get() = items.sumOf { it.price }
}

class Cart {
    private val _state = MutableStateFlow(CartState())
    val state: StateFlow<CartState> = _state.asStateFlow()

    fun add(name: String, price: Int) =
        _state.update { it.copy(items = it.items + Item(name, price)) }

    fun remove(name: String) = _state.update { old ->
        val item = old.items.firstOrNull { it.name == name } ?: return@update old
        old.copy(items = old.items - item)
    }
}

fun main() = runBlocking {
    val cart = Cart()
    cart.add("tea", 2)
    println(cart.state.value)
}`,
      tests: kt`
test("add and total") { val c = Cart(); c.add("tea", 2); c.add("cake", 5); assertEquals(7, c.state.value.total); assertEquals(2, c.state.value.items.size) }
test("remove the first match only") { val c = Cart(); c.add("tea", 2); c.add("tea", 3); c.remove("tea"); assertEquals(listOf(Item("tea", 3)), c.state.value.items); c.remove("soup"); assertEquals(1, c.state.value.items.size) }
test("watchers see the changes") { runBlocking { val c = Cart(); val seen = mutableListOf<Int>(); val j = launch { c.state.collect { seen += it.total } }; delay(1); c.add("tea", 2); delay(1); c.add("cake", 5); delay(1); j.cancel(); assertEquals(listOf(0, 2, 7), seen.toList()) } }
test("the outside cannot change it") { assertFalse(Cart().state is MutableStateFlow<*>, "Use asStateFlow().") }`
    },
    {
      id: 'hf-bell',
      title: 'State or event?',
      instructions: '<p>Complete <code>Kitchen</code>. <code>open</code> is a state: whoever comes later must know it. <code>bell</code> is an event: it rings with the name of the dish, and only for those who are there. <code>openUp</code>, <code>close</code> and <code>ring</code> change them.</p>',
      starter: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

class Kitchen {
    val open: Flow<Boolean> = flowOf(false)
    val bell: Flow<String> = emptyFlow()

    fun openUp() {}
    fun close() {}
    suspend fun ring(dish: String) {}
}

fun main() = runBlocking {
    val k = Kitchen()
    k.openUp()
    println(k.open.first())
}`,
      hint: 'private val _open = MutableStateFlow(false), private val _bell = MutableSharedFlow<String>()',
      solution: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

class Kitchen {
    private val _open = MutableStateFlow(false)
    private val _bell = MutableSharedFlow<String>()
    val open: Flow<Boolean> = _open.asStateFlow()
    val bell: Flow<String> = _bell.asSharedFlow()

    fun openUp() { _open.value = true }
    fun close() { _open.value = false }
    suspend fun ring(dish: String) { _bell.emit(dish) }
}

fun main() = runBlocking {
    val k = Kitchen()
    k.openUp()
    println(k.open.first())
}`,
      tests: kt`
test("latecomers know the state") { runBlocking { val k = Kitchen(); assertEquals(false, withTimeoutOrNull(10) { k.open.first() }); k.openUp(); assertEquals(true, withTimeoutOrNull(10) { k.open.first() }) } }
test("latecomers miss the bell") { runBlocking { val k = Kitchen(); k.ring("soup"); assertEquals(null, withTimeoutOrNull(100) { k.bell.first() }) } }
test("everybody present hears it") { runBlocking { val k = Kitchen(); val heard = mutableListOf<String>(); val js = List(2) { launch { k.bell.collect { heard += it } } }; delay(1); k.ring("pie"); delay(1); js.forEach { it.cancel() }; assertEquals(listOf("pie", "pie"), heard.toList()) } }`
    }
  ],
  quiz: [
    { q: 'What does a new collector of a <code>StateFlow</code> get first?', options: ['Nothing', 'The current value', 'All old values', 'null'], answer: 1, explain: 'A StateFlow always has a value.' },
    { q: 'You set <code>state.value = 5</code> although it is 5 already. What do the collectors see?', options: ['5 again', 'Nothing', 'An exception', '0, then 5'], answer: 1, explain: 'Equal values are not sent again.' },
    { q: '"File saved" should appear once as a message. Which type?', options: ['StateFlow', 'SharedFlow', 'List', 'Deferred'], answer: 1, explain: 'As a state it would appear again after each rotation of the screen.' },
    { q: 'What does <code>stateIn</code> do?', options: ['It copies a flow', 'It collects a cold flow once and shares the newest value', 'It stops a flow', 'It stores values on disk'], answer: 1, explain: 'So the database is asked only once.' },
    { q: 'When does collecting a <code>StateFlow</code> end by itself?', options: ['After the last value', 'Never. You have to cancel it', 'After 5 seconds', 'When value is null'], answer: 1, explain: 'A hot flow has no end.' }
  ]
});
