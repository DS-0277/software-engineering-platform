// Kotlin final exam: 60 questions, four from each of the Chapters 1 to 15.
// prints(...) questions carry their program in `run`; tests/verify-kotlin.js runs it and compares the output.
(function () {
  var all = [], ch = 0;
  function chapter(n) { ch = n; }
  function ask(q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: ch }); }
  function prints(code, options, answer, explain) {
    code = code.replace(/^\n/, '');
    var html = window.highlightCode ? window.highlightCode(code, 'kotlin') : code.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    all.push({ q: 'What does this print?<pre class="kl-code">' + html + '</pre>', options: options, answer: answer, explain: explain, chapter: ch, run: code });
  }

  chapter(1);
  prints(kt`
fun main() {
    println(7 / 2 * 2.0)
}`, ['7.0', '6.0', '6', '7'], 1, '<code>7 / 2</code> is calculated first, with whole numbers, and gives 3.');
  ask('What is the difference between <code>val</code> and <code>const val</code>?', ['None', '<code>const</code> is fixed when compiling and allows only basic types and strings', '<code>const</code> can be changed', '<code>val</code> is slower'], 1, 'A val may be calculated at runtime. A const val is written into the code directly.');
  prints(kt`
fun main() {
    val price = 5
    println("$price.dec() \${price.dec()}")
}`, ['5.dec() 4', '4 4', '5.dec() 5.dec()', '4 5.dec()'], 0, 'Without braces, only the name belongs to the template.');
  ask('Which compiler targets does Kotlin have?', ['Only the JVM', 'JVM bytecode, native machine code, JavaScript and WebAssembly', 'Only Android', 'JVM and .NET'], 1, 'The same front end checks the code, then different back ends write the result.');

  chapter(2);
  prints(kt`
fun main() {
    for (i in 6 downTo 1 step 2) print("$i ")
}`, ['6 4 2', '6 5 4 3 2 1', '6 4 2 0', '5 3 1'], 0, 'The next value would be 0, which is outside of the range.');
  ask('When must a <code>when</code> have an <code>else</code>?', ['Always', 'When it is used as an expression and the compiler cannot see that all cases are covered', 'Never', 'Only with strings'], 1, 'Enums, sealed types and Boolean can be complete without it.');
  prints(kt`
fun main() {
    val a = listOf(1, 2)
    val b = listOf(1, 2)
    println("\${a == b} \${a === b}")
}`, ['true true', 'true false', 'false false', 'false true'], 1, '<code>==</code> compares the content, <code>===</code> asks whether it is the same object.');
  prints(kt`
fun f(): Int {
    try { return 1 } finally { println("bye") }
}
fun main() = println(f())`, ['1 bye', 'bye 1', '1', 'bye'], 1, '<code>finally</code> runs before the function really returns.');

  chapter(3);
  prints(kt`
fun main() {
    val s: String? = null
    println(s?.length ?: -1)
    println("$s")
}`, ['-1 null', 'null null', '-1', '0 null'], 0, 'The Elvis operator replaces null. In a template, null becomes the text "null".');
  ask('Why is there sometimes no smart cast for a <code>var</code> property?', ['It is a bug', 'Another thread or a getter could change the value between the check and the use', 'Properties have no type', 'Only <code>is</code> allows smart casts'], 1, 'Copy the value into a local val first.');
  ask('What is a platform type such as <code>String!</code>?', ['A type that is never null', 'A type from Java for which Kotlin does not know whether it may be null', 'A String for Android', 'An error'], 1, 'You decide. Best write the type yourself at the border.');
  ask('When is <code>!!</code> justified?', ['Whenever the compiler complains', 'Rarely: when null would be a mistake in the program. Often requireNotNull with a message is better', 'In every test', 'Never, it is forbidden'], 1, 'A message helps whoever has to find the mistake.');

  chapter(4);
  prints(kt`
data class P(val x: Int) { var y = 0 }
fun main() {
    val a = P(1); a.y = 5
    println(a == P(1))
    println(a.copy().y)
}`, ['true 0', 'false 5', 'true 5', 'false 0'], 0, 'Only what is in the constructor counts for equals and copy.');
  ask('What is a backing field?', ['A private function', 'The storage behind a property, reachable as <code>field</code> in its accessors', 'A Java field with <code>@JvmField</code>', 'A second property'], 1, 'If neither accessor uses it and there is no initial value, no storage is created.');
  ask('Why are classes in Kotlin <code>final</code> unless you write <code>open</code>?', ['For speed', 'Being inherited from has to be planned, otherwise subclasses break when the base changes', 'Because of Java', 'To save memory'], 1, 'Design for inheritance, or forbid it.');
  prints(kt`
open class A {
    init { show() }
    open fun show() = println("A")
}
class B : A() {
    private val n: Int = 7
    override fun show() = println("B $n")
}
fun main() { B() }`, ['A', 'B 0', 'B 7', 'A B 7'], 1, 'The init block of A runs before the properties of B are set. That is why you should not call open functions there.');

  chapter(5);
  ask('What is the main advantage of a sealed interface over an ordinary one?', ['It is faster', 'The compiler knows all direct subtypes, so <code>when</code> can be checked for completeness', 'It cannot have functions', 'It needs no implementations'], 1, 'A new subtype then shows up as a compile error everywhere it is missing.');
  ask('A value class such as <code>@JvmInline value class Meters(val v: Double)</code> is...', ['a data class', 'a type of its own that is usually stored as the plain value', 'always an object', 'a typealias'], 1, 'As a nullable or generic type it is put into an object after all.');
  ask('What does <code>class A(b: B) : B by b</code> do?', ['It inherits from the class of b', 'It passes all functions of the interface B on to b', 'It copies b', 'It creates b lazily'], 1, 'You override only what should be different.');
  prints(kt`
val x by lazy { print("load "); 42 }
fun main() {
    print("start ")
    print("$x ")
    print("$x")
}`, ['load start 42 42', 'start load 42 42', 'start load 42 load 42', 'start 42 42'], 1, 'The block runs at the first access, and only once.');

  chapter(6);
  prints(kt`
fun find(list: List<Int>): String {
    list.forEach { if (it > 1) return "found $it" }
    return "nothing"
}
fun main() = println(find(listOf(1, 2, 3)))`, ['nothing', 'found 2', 'found 3', 'found 2 found 3'], 1, 'forEach is inline, so return leaves the function find.');
  prints(kt`
open class Animal
class Cat : Animal()
fun Animal.name() = "animal"
fun Cat.name() = "cat"
fun main() {
    val a: Animal = Cat()
    println(a.name())
}`, ['cat', 'animal', 'It does not compile', 'cat animal'], 1, 'Extensions are chosen by the declared type, at compile time.');
  ask('Which scope function returns the object itself and offers it as <code>it</code>?', ['<code>let</code>', '<code>also</code>', '<code>apply</code>', '<code>run</code>'], 1, 'apply also returns the object, but offers it as this.');
  ask('What does <code>crossinline</code> do?', ['It makes the lambda faster', 'It forbids <code>return</code> out of the surrounding function in this lambda', 'It prevents inlining', 'It allows suspend'], 1, 'Needed when the inline function calls the lambda from another context.');

  chapter(7);
  ask('Is a <code>List</code> in Kotlin immutable?', ['Yes, always', 'No, it only has no functions for changing. Somebody else may hold the same object as a MutableList', 'Yes, but only on the JVM', 'Only with <code>val</code>'], 1, 'Read-only view and immutable object are two things.');
  prints(kt`
fun main() {
    val r = sequenceOf(1, 2, 3, 4)
        .map { print("m$it "); it * it }
        .first { it > 3 }
    println(r)
}`, ['m1 m2 m3 m4 4', 'm1 m2 4', '4', 'm2 4'], 1, 'A sequence takes one element through all steps, and stops as soon as the answer is clear.');
  prints(kt`
fun main() {
    val words = listOf("tea", "milk", "oat")
    println(words.groupBy { it.length }.mapValues { it.value.size })
}`, ['{3=2, 4=1}', '{tea=3, milk=4, oat=3}', '{4=1, 3=2}', '{3=[tea, oat], 4=[milk]}'], 0, 'The keys come in the order in which they first appeared.');
  ask('<code>associateBy</code> finds two elements with the same key. What happens?', ['An exception', 'The later one replaces the earlier one', 'Both are kept', 'The first one stays'], 1, 'If you want to keep all, use groupBy.');

  chapter(8);
  ask('A <code>List&lt;Cat&gt;</code> can be used as a <code>List&lt;Animal&gt;</code>, a <code>MutableList&lt;Cat&gt;</code> not as a <code>MutableList&lt;Animal&gt;</code>. Why?', ['For speed', 'Into a MutableList&lt;Animal&gt; one could put a dog', 'It is a gap in the compiler', 'MutableList is a class'], 1, 'List only gives out its T, so it is declared with out.');
  ask('Why does <code>inline fun &lt;reified T&gt;</code> know its type at runtime?', ['It is stored in the object', 'The code is copied to the place of the call, where the type is known', 'By reflection', 'The JVM keeps all types'], 1, 'Without inline the type is erased.');
  ask('What does <code>Nothing</code> as a return type mean?', ['The function returns null', 'The function never returns normally', 'The function returns Unit', 'The type is unknown'], 1, 'Nothing is a subtype of every type, so error() fits anywhere.');
  ask('What can you do with a value of type <code>MutableList&lt;*&gt;</code>?', ['Everything', 'Read elements as <code>Any?</code>, but not add any', 'Add, but not read', 'Nothing'], 1, 'The compiler does not know which type would be right.');

  chapter(9);
  ask('In <code>fun page(build: Page.() -&gt; Unit)</code>, what is <code>this</code> inside the lambda?', ['The caller', 'The <code>Page</code> on which the lambda is called', 'The lambda', 'null'], 1, 'A lambda with receiver: the basis of all builders.');
  prints(kt`
data class V(val x: Int) {
    operator fun plus(o: V) = V(x + o.x)
}
fun main() {
    var a = V(1)
    val b = a
    a += V(2)
    println("$a $b")
}`, ['V(x=3) V(x=3)', 'V(x=3) V(x=1)', 'V(x=1) V(x=1)', 'It does not compile'], 1, 'Without plusAssign, a += b means a = a + b: a new object. b still holds the old one.');
  ask('What is <code>@DslMarker</code> for?', ['Documentation', 'In a nested block, the receiver of the outer block is no longer available without a label', 'Faster builders', 'Marking tests'], 1, 'So nobody writes a head inside of a body by mistake.');
  ask('What is the main reason to prefer KSP over reflection?', ['It is older', 'The work is done when compiling: mistakes show earlier and the start is faster', 'It needs no build', 'It works only on Android'], 1, 'Reflection looks for everything at runtime, KSP writes the code before.');

  chapter(10);
  ask('What does <code>suspend</code> mean?', ['The function runs in a new thread', 'The function may pause without blocking its thread', 'The function is slow', 'The function runs later'], 1, 'Whether it changes the thread is decided by the dispatcher.');
  prints(kt`
import kotlinx.coroutines.*
fun main(): Unit = runBlocking {
    launch { print("A ") }
    print("B ")
    coroutineScope { launch { print("C ") } }
    print("D")
}`, ['A B C D', 'B A C D', 'B C D A', 'B D A C'], 1, 'launch only queues the coroutine. The scope waits for C, and A was in the queue before it.');
  ask('One child in a <code>coroutineScope</code> fails. What happens?', ['Nothing', 'The other children are cancelled, and the exception reaches the caller', 'Only this child ends', 'The program stops at once'], 1, 'In a supervisorScope the others would go on.');
  ask('What is wrong with <code>catch (e: Exception)</code> around a suspending call?', ['Nothing', 'It also swallows the <code>CancellationException</code>, so the coroutine cannot be cancelled properly', 'It does not compile', 'It is slow'], 1, 'Pass a CancellationException on.');

  chapter(11);
  ask('When does the code in <code>flow { }</code> run?', ['When it is created', 'At each <code>collect</code>, from the beginning every time', 'Once for all collectors', 'In the background, always'], 1, 'Cold: no collector, no work.');
  prints(kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
fun main(): Unit = runBlocking {
    val s = MutableStateFlow(1)
    s.value = 2
    s.value = 3
    println(s.take(1).toList())
}`, ['[1]', '[3]', '[1, 2, 3]', '[]'], 1, 'A StateFlow remembers only the newest value and gives it to new collectors at once.');
  ask('For a search field, which operator drops the old search when a new text arrives?', ['<code>map</code>', '<code>flatMapLatest</code>', '<code>flatMapMerge</code>', '<code>flatMapConcat</code>'], 1, 'Usually after a debounce, so that not every letter searches.');
  ask('What does <code>flowOn(Dispatchers.IO)</code> change?', ['Everything after it', 'Only what stands before it in the chain', 'The whole flow', 'The collector'], 1, 'The collector keeps its own context.');

  chapter(12);
  ask('What does <code>@JvmStatic</code> do in a companion object?', ['It makes the function faster', 'Java can call it as <code>Name.f()</code> instead of <code>Name.Companion.f()</code>', 'It makes it constant', 'It hides it'], 1, 'For Kotlin nothing changes.');
  ask('In Gradle, what is the difference between <code>api</code> and <code>implementation</code>?', ['None', '<code>api</code> also shows the dependency to those who use your module', '<code>implementation</code> is for tests', '<code>api</code> is faster'], 1, 'Use implementation unless types of the library appear in your public functions.');
  ask('kotlinx.serialization meets a key in the JSON that your class does not have. What happens by default?', ['It is ignored', 'An exception, unless <code>ignoreUnknownKeys = true</code>', 'It is stored in a map', 'The class gets a new property'], 1, 'For data from others you usually want to be tolerant.');
  ask('Which is right for measuring how long something takes?', ['<code>Clock.System.now()</code>, twice', '<code>TimeSource.Monotonic</code> or <code>measureTime</code>', 'Dates as text', 'A counter'], 1, 'The wall clock can be corrected in between. The monotonic one only goes forward.');

  chapter(13);
  ask('What is the point of <code>runTest</code>?', ['It runs tests in parallel', 'Delays cost no time, because the clock is virtual', 'It hides exceptions', 'It needs no assertions'], 1, 'And the order is always the same.');
  ask('What is the difference between a fake and a mock?', ['None', 'A fake is a small working implementation, a mock records and answers as it was told', 'A fake is slower', 'Mocks work only in Java'], 1, 'Fakes survive changes inside of the code more often.');
  ask('Your code uses <code>Dispatchers.IO</code> directly. How do you make it testable?', ['Not at all', 'Pass the dispatcher in as a parameter with a default value', 'With Thread.sleep in the test', 'With !!'], 1, 'The test then passes its own with the virtual clock.');
  ask('What comes first when a program is too slow?', ['Replace all lists by arrays', 'Measure where the time goes', 'Use sequences everywhere', 'Make everything inline'], 1, 'Feelings about performance are usually wrong.');

  chapter(14);
  ask('What makes Compose draw a composable again?', ['A timer', 'A change of a state that it has read', 'A call of <code>refresh()</code>', 'Every click'], 1, 'State goes down, events go up.');
  ask('In Ktor, what does <code>call.receive&lt;Order&gt;()</code> need to read JSON?', ['Nothing', 'The ContentNegotiation plugin with a JSON converter', 'A Java class', 'A database'], 1, 'Ktor starts empty, and you install what you need.');
  ask('What is <code>expect</code> / <code>actual</code> for?', ['For tests', 'Common code declares something that each platform implements', 'For null safety', 'For exceptions'], 1, 'If only a behaviour differs, an ordinary interface is often enough.');
  ask('Where does a good command-line tool write error messages?', ['Into a file', 'To <code>System.err</code>, with an exit code other than 0', 'With <code>println</code>', 'Nowhere'], 1, 'Then the normal output can go on into a file or another program.');

  chapter(15);
  ask('How should a program store amounts of money?', ['<code>Double</code>', 'As whole cents, or with a decimal type', '<code>String</code>', '<code>Float</code>'], 1, '0.1 cannot be written exactly in binary.');
  ask('A lent book is an ordinary answer, not an accident. What does the function return?', ['It throws', 'A sealed result with all possible outcomes', 'null', '-1'], 1, 'Then the caller sees in the type what can happen.');
  ask('Several baristas read from the same <code>Channel</code>. Who gets an order?', ['All of them', 'Exactly one', 'The first one always', 'Nobody, until it is closed'], 1, 'If everyone should get it, use a SharedFlow.');
  ask('Many sensors should become one state for the screen. Which operators, in which order?', ['<code>scan</code>, then <code>zip</code>', '<code>merge</code>, then <code>scan</code>, then <code>stateIn</code>', '<code>collect</code>, then <code>launch</code>', '<code>filter</code>, then <code>first</code>'], 1, 'One stream of events, folded into a state, shared by all who look.');

  // The right answer was often written second. Before the app starts, the options of every question
  // are rotated, always in the same way, so that the right one lands in a spread-out position.
  function place(q) {
    if (q.placed) return;
    var n = q.options.length, h = 7, out = new Array(n);
    for (var i = 0; i < q.q.length; i++) h = (h * 31 + q.q.charCodeAt(i)) >>> 0;
    var want = (h >>> 5) % n;
    q.options.forEach(function (o, k) { out[(k + want - q.answer + n) % n] = o; });
    q.options = out; q.answer = want; q.placed = true;
  }
  all.forEach(place);
  (window.LESSONS || []).forEach(function (l) { (l.quiz || []).forEach(place); });

  window.FINAL_QUIZ = { title: 'Kotlin Final Exam', summary: all.length + ' questions about the whole course, four from each chapter. Pass with 70% or more.', questions: all };
})();
