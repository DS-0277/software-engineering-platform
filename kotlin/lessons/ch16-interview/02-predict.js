window.LESSONS.push({
  id: 'kt-predict',
  title: 'What Does This Print?',
  summary: 'Small programs with a surprise inside. If you can explain them, you have understood the language.',
  sections: [
    {
      heading: 'How to read a program',
      html: `
        <p>Such questions are popular in interviews because they are short. They are also a good way to learn. Go slowly:</p>
        <ol>
          <li>What <b>type</b> does each expression have? Many surprises are hidden there.</li>
          <li><b>When</b> does something run: now, later, or never?</li>
          <li><b>Which</b> function is called: member or extension, the one of the type or the one of the object?</li>
          <li>Are two things the <b>same object</b>, or do they only look alike?</li>
        </ol>`
    },
    {
      heading: 'Types and objects',
      html: `
        <p>In the first round, everything is about values: whole numbers, copies, equality and initialisation.</p>`
    },
    {
      heading: 'When does it run?',
      html: `
        <p>The second round is about time: sequences, lambdas, default values, coroutines and flows. The key question: who starts it?</p>`,
      examples: [
        { caption: 'An example to warm up. Two lines are printed before "ready"? None?', code: kt`
fun main() {
    val s = sequenceOf(1, 2, 3).map { println("map $it"); it * 2 }
    println("ready")
    println(s.first { it > 2 })
}` }
      ]
    },
    {
      heading: 'Then change it',
      html: `
        <p>You learn most when you change such a program and predict again. Every program in the two labs above also runs in the <a href="#/playground">playground</a>. Take one that surprised you.</p>`,
      tip: 'A surprise in your own code is a bug in waiting. When you find one, rewrite the line so that the next reader does not stumble. Clever code is only good in puzzles.'
    }
  ],
  exercises: [
    {
      id: 'pr-review',
      title: 'Code review: four mistakes',
      instructions: `<p>A colleague asks for a review. The class works in their example, but it has four mistakes. Find and repair them, without changing the names or types of the public functions:</p>
        <ol>
          <li>From outside, one can change the list of a playlist.</li>
          <li>Two songs with the same title and tags are not equal.</li>
          <li><code>longest()</code> crashes for an empty playlist instead of returning <code>null</code>.</li>
          <li><code>copyWith</code> also changes the old playlist.</li>
        </ol>
        <p>The type of <code>tags</code> may change to <code>List&lt;String&gt;</code>.</p>`,
      starter: kt`
data class Song(val title: String, val seconds: Int, val tags: Array<String> = arrayOf())

class Playlist(private val list: MutableList<Song> = mutableListOf()) {
    val songs: List<Song> get() = list
    fun add(song: Song) { list.add(song) }
    fun longest(): Song? = list.sortedByDescending { it.seconds }[0]
    fun copyWith(song: Song): Playlist {
        list.add(song)
        return Playlist(list)
    }
}

fun main() {
    val p = Playlist()
    p.add(Song("Rain", 200))
    println(p.copyWith(Song("Sun", 100)).songs.size)
}`,
      hint: 'songs: a copy with toList(). A list passed to the constructor is also still in the hands of the caller, so copy that as well. longest: maxByOrNull.',
      solution: kt`
data class Song(val title: String, val seconds: Int, val tags: List<String> = emptyList())

class Playlist(songs: List<Song> = emptyList()) {
    private val list = songs.toMutableList()         // our own copy
    val songs: List<Song> get() = list.toList()      // and only copies leave
    fun add(song: Song) { list.add(song) }
    fun longest(): Song? = list.maxByOrNull { it.seconds }
    fun copyWith(song: Song): Playlist = Playlist(list + song)
}

fun main() {
    val p = Playlist()
    p.add(Song("Rain", 200))
    println(p.copyWith(Song("Sun", 100)).songs.size)
}`,
      tests: kt`
test("equal songs") { assertTrue(Song("a", 1, listOf("x")) == Song("a", 1, listOf("x"))) }
test("nobody changes the list from outside") { val p = Playlist(); p.add(Song("a", 1)); val got = p.songs; (got as? MutableList<Song>)?.let { try { it.clear() } catch (e: Exception) { } }; assertEquals(1, p.songs.size) }
test("the list of the caller stays theirs") { val mine = mutableListOf(Song("a", 1)); val p = Playlist(mine); mine.clear(); assertEquals(1, p.songs.size) }
test("longest") { assertEquals(null, Playlist().longest()); val p = Playlist(); p.add(Song("a", 1)); p.add(Song("b", 5)); assertEquals("b", p.longest()?.title) }
test("copyWith leaves the old one alone") { val p = Playlist(); p.add(Song("a", 1)); val q = p.copyWith(Song("b", 2)); assertEquals(listOf(1, 2), listOf(p.songs.size, q.songs.size)); q.add(Song("c", 3)); assertEquals(1, p.songs.size) }`
    },
    {
      id: 'pr-order',
      title: 'Bring it into order',
      instructions: `<p>Change <code>report</code> so that it returns exactly the lines <code>start, a, b, end</code>, and takes only <b>200 ms</b> on the virtual clock. Two mistakes are in it: something starts too late, and nobody waits.</p>`,
      starter: kt`
import kotlinx.coroutines.*

suspend fun report(log: MutableList<String>) {
    log += "start"
    val scope = CoroutineScope(currentCoroutineContext() + Job())
    val a = scope.async(start = CoroutineStart.LAZY) { delay(200); "a" }
    val b = scope.async(start = CoroutineStart.LAZY) { delay(200); "b" }
    scope.launch { log += a.await(); log += b.await() }
    log += "end"
}

fun main(): Unit = runBlocking {
    val log = mutableListOf<String>()
    report(log)
    println(log)
}`,
      hint: 'coroutineScope { } waits for everything inside it. Without LAZY both start at once.',
      solution: kt`
import kotlinx.coroutines.*

suspend fun report(log: MutableList<String>) {
    log += "start"
    coroutineScope {
        val a = async { delay(200); "a" }
        val b = async { delay(200); "b" }
        log += a.await()
        log += b.await()
    }
    log += "end"
}

fun main(): Unit = runBlocking {
    val log = mutableListOf<String>()
    report(log)
    println(log)
}`,
      tests: kt`
test("the order") { runTest { val log = mutableListOf<String>(); report(log); assertEquals(listOf("start", "a", "b", "end"), log.toList()) } }
test("at the same time") { runTest { report(mutableListOf()); assertEquals(200, currentTime) } }`
    }
  ],
  quiz: [
    { q: 'What does <code>listOf(1, 2, 3).map { println(it) }.size</code> print, compared with the same on a <code>sequence</code> and <code>count()</code>?', options: ['Nothing in both cases', 'Both print 1, 2, 3, since count needs all elements', 'Only the list prints', 'Only the sequence prints'], answer: 1, explain: 'A terminal operation such as count runs the sequence. Without one, nothing would happen.' },
    { q: 'Which question helps most with a surprising result?', options: ['How long is it?', 'What type has this expression, and which function is called?', 'Who wrote it?', 'Which version is it?'], answer: 1, explain: 'Extensions, overloads and whole-number division are all decided by the type.' },
    { q: 'An open class calls an overridden function in its <code>init</code>. What is dangerous about this?', options: ['Nothing', 'The property of the subclass is not initialised yet', 'It is slow', 'It does not compile'], answer: 1, explain: 'The function of the subclass runs before its constructor has. You then see null or 0.' },
    { q: 'You find a surprising line in your project, but it works. What do you do?', options: ['Leave it', 'Write it so that nobody can misread it, with a test', 'Add an emoji', 'Delete it'], answer: 1, explain: 'The next change to it will otherwise be made by somebody who misread it.' }
  ]
});
