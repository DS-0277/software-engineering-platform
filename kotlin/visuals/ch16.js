/* Chapter 16: Interview prep and final exam */
(function () {
  'use strict';

  KTINFO.sheet('question-map', { title: 'The map of questions', sub: 'What is usually asked at which level, and in which chapter you find it.', c: 'plum', blocks: [
    { title: 'Three levels, three kinds of questions', cards: [
      { title: 'Junior: "What is it?"', text: '`val` and `var`, null safety, data classes, `when`, collections. They check whether you write Kotlin and not translated Java.', res: 'Chapters 1 to 4 and 7', c: 'moss' },
      { title: 'Mid-level: "When do you use it?"', text: 'Sealed types, scope functions, extensions, inline, structured concurrency, Flow. They check whether you choose on purpose.', res: 'Chapters 5, 6, 10 and 11', c: 'lake' },
      { title: 'Senior: "What does it cost?"', text: 'Variance, cancellation, testing time, Java interop, performance, module borders. They check whether you see the consequences.', res: 'Chapters 8, 9 and 12 to 14', c: 'persimmon' }
    ] },
    { title: 'One topic, three depths', head: ['Topic', 'Junior', 'Mid-level', 'Senior'], table: [
      ['Null safety', '`?.` and `?:`', 'Platform types from Java', 'Borders: where null is allowed to come in'],
      ['Data classes', 'What is generated?', '`copy` is shallow', 'Changing them in a published library'],
      ['Collections', '`map`, `filter`', 'List or sequence?', 'Allocations, and who may change the list'],
      ['Coroutines', '`launch`, `async`', 'Scope and cancellation', 'Swallowed cancellations, tests, back pressure'],
      ['Generics', '`List<T>`', '`out` and `in`', '`reified`, erasure, star projections']
    ] },
    { title: 'On the day', strip: [['Repeat the question', 'In your own words'], ['Ask about the borders', 'Empty, null, many at once'], ['Say the point first', 'Then the example'], ['Name the limit', 'Where it does not fit'], ['Think aloud', 'They can only judge what they hear']] },
    { note: 'A learned answer says what something is. An experienced one says when it is a bad idea.' }
  ] });

  var CARDS = [
    ['Junior', 'What is the difference between <code>val</code> and <code>var</code>?', '<code>val</code> can be assigned once, <code>var</code> again and again. <code>val</code> does not make the object immutable: a <code>val</code> list can be a MutableList.', 'val-var'],
    ['Junior', 'How does Kotlin protect against null?', '<code>String</code> and <code>String?</code> are different types. Before using the second one, you have to check. The gaps: <code>!!</code>, <code>lateinit</code>, platform types from Java.', 'nullable-types'],
    ['Junior', '<code>==</code> or <code>===</code>?', '<code>==</code> calls <code>equals</code> and is safe with null. <code>===</code> compares the references. For your own classes, <code>==</code> only compares content if equals is overridden, for example in a data class.', 'equality'],
    ['Junior', 'What does a data class generate?', '<code>equals</code>, <code>hashCode</code>, <code>toString</code>, <code>copy</code>, <code>componentN</code>. Only from the properties in the constructor. copy is shallow.', 'data-classes'],
    ['Junior', 'What does the Elvis operator do?', 'It gives the right side if the left one is null. The right side may be <code>return</code> or <code>throw</code>, since their type is Nothing.', 'safe-calls'],
    ['Junior', '<code>when</code> or <code>switch</code>?', '<code>when</code> is an expression, needs no break, checks ranges, types and conditions, and is checked for completeness with sealed types and enums.', 'if-when'],
    ['Junior', '<code>List</code> or <code>Array</code>?', 'List is the normal choice: it grows as a MutableList, compares by content and is covariant. Arrays have a fixed size and are useful for numbers without boxing (IntArray) and for Java.', 'arrays'],
    ['Junior', 'What is a companion object?', 'One object that belongs to the class, for factories and constants. It is a real object: it may implement interfaces. Java sees it as Name.Companion, or static with @JvmStatic.', 'objects'],
    ['Mid', '<code>let</code>, <code>run</code>, <code>with</code>, <code>apply</code>, <code>also</code>?', 'Two questions: is the object <code>this</code> or <code>it</code>? Do I get the object back or the result? apply configures, also does something on the side, let transforms or checks for null. More than two nested ones are hard to read.', 'scope-functions'],
    ['Mid', 'Sealed class or enum?', 'Enum: a fixed number of single values. Sealed: a fixed number of types, each with its own data and any number of objects.', 'sealed'],
    ['Mid', 'How are extension functions resolved?', 'At compile time, by the declared type. In bytecode they are static functions with the receiver as first parameter. They cannot override, cannot see private members, and a member always wins.', 'extension-rules'],
    ['Mid', 'What does <code>inline</code> bring?', 'No object for the lambda, <code>return</code> out of it, and <code>reified</code>. The cost: more bytecode. For large functions without lambda parameters it brings nothing.', 'inline-functions'],
    ['Mid', 'List or Sequence?', 'A list does each step for all elements and builds a list each time. A sequence takes each element through all steps, on demand. Good for many elements with an early end. For small lists the ordinary way is usually faster.', 'sequences'],
    ['Mid', '<code>lateinit</code> or <code>lazy</code>?', 'lateinit var: somebody else sets it later, no primitives, crashes if too early. by lazy: a val that calculates itself at first use, thread-safe by default.', 'null-tools'],
    ['Mid', 'What is structured concurrency?', 'Every coroutine has a scope. The scope waits for its children, cancels them, and passes their failures on. So nothing keeps running without an owner.', 'structured-concurrency'],
    ['Mid', '<code>launch</code> or <code>async</code>, and exceptions?', 'launch gives a Job and reports a failure to the parent. async gives a Deferred, and await throws. But a failed async also cancels its parent, even if nobody calls await, unless there is a supervisor.', 'supervision'],
    ['Mid', 'StateFlow or SharedFlow?', 'StateFlow: has a current value, new collectors get it at once, equal values are skipped. SharedFlow: events for all, without a current value. A Channel, if exactly one should get each event.', 'hot-flows'],
    ['Mid', 'What does <code>withContext</code> do?', 'It runs the block in another context, usually another dispatcher, waits for it and returns the result. It is no launch. A function should be safe to call from anywhere, so the switch belongs inside it.', 'dispatchers'],
    ['Senior', 'Explain <code>out</code> and <code>in</code>.', 'out: T only comes out, so Producer&lt;Cat&gt; is a Producer&lt;Animal&gt;. in: T only goes in, so Consumer&lt;Animal&gt; is a Consumer&lt;Cat&gt;. At the declaration once, instead of wildcards at each use as in Java.', 'variance'],
    ['Senior', 'What does the compiler make of <code>suspend</code>?', 'An additional parameter, the Continuation, and a state machine with one state for each suspension point. If a call pauses, the function returns COROUTINE_SUSPENDED and is called again later.', 'coroutines-inside'],
    ['Senior', 'A coroutine ignores its cancellation. What do you look for?', 'A long calculation without a suspension point (ensureActive, yield), a blocking call (runInterruptible), a catch of Exception or a runCatching that swallows the CancellationException, or a NonCancellable.', 'cancellation'],
    ['Senior', 'How do you test time?', 'Dispatchers and clocks are passed in. runTest with a virtual clock, advanceTimeBy, and for flows Turbine or a collecting list in backgroundScope. No Thread.sleep.', 'coroutine-tests'],
    ['Senior', 'Your Kotlin library is used from Java. What do you think of?', '@JvmOverloads for default values, @JvmStatic, @JvmName, @Throws, SAM interfaces instead of Kotlin function types, no value classes in public functions, suspend functions with a wrapper.', 'called-from-java'],
    ['Senior', 'Which risk do data classes have in a public API?', 'A new property changes the constructor, copy and componentN, so already compiled callers break. For published libraries, better an ordinary class or a builder.', 'data-classes'],
    ['Senior', 'What does a value class cost, and what does it save?', 'It gives type safety without an object. But it is boxed as a nullable, as a generic type and as an interface. Functions get mangled names, which matters for Java.', 'value-classes'],
    ['Senior', 'How do you protect shared state?', 'Best: do not share it. Otherwise confine it to one coroutine or limitedParallelism(1), use a Mutex (suspends, not reentrant), an atomic value, or MutableStateFlow.update.', 'shared-state'],
    ['Senior', 'When do you write no Kotlin Multiplatform?', 'If there is little shared logic, or if the team for one platform cannot carry it. A good start is one small module such as validation or networking, not the whole app.', 'multiplatform'],
    ['Senior', 'KSP, compiler plugin or reflection?', 'Reflection is flexible, but slow at start and finds mistakes late. KSP reads code and creates new files at build time. A compiler plugin can change existing code, but it depends on the compiler version.', 'code-generation']
  ];
  KTLAB.custom('card-box', function (box) {
    var level, deck, n, known, again;
    var goals = KTLAB.goals(['Answer five cards aloud before turning them', 'Get through one whole level', 'Repeat until no card is left in "again"']), turned = 0;
    var card = el('div', { class: 'kl-card', style: 'min-height:15em;align-content:start', 'aria-live': 'polite' }), row = el('div', { class: 'kl-row' }), stat = el('div', { class: 'kl-vars' });
    var seg = KTLAB.seg(['All levels', 'Junior', 'Mid', 'Senior'], function (i) { start(i); });
    function lesson(id) { var l = (window.LESSONS || []).filter(function (x) { return x.id === id; })[0]; return l ? '<a href="#/lesson/' + id + '/learn">' + esc(l.title) + '</a>' : ''; }
    function start(i) { level = i; seg.set(i); deck = CARDS.filter(function (c) { return !i || c[0] === ['', 'Junior', 'Mid', 'Senior'][i]; }); n = 0; known = []; again = []; show(false); }
    function show(open) {
      stat.innerHTML = '';
      [['left', deck.length - n, '#2f6791'], ['known', known.length, '#4d6b2b'], ['again', again.length, '#b04a1c']].forEach(function (x) { stat.appendChild(el('div', { class: 'kl-var', style: '--c:' + x[2] }, [el('small', { text: x[0] }), el('b', { text: String(x[1]) })])); });
      row.innerHTML = '';
      if (n >= deck.length) {
        goals.done(1); if (!again.length) goals.done(2);
        card.innerHTML = '<h4>' + (again.length ? again.length + ' to look at again' : 'All known') + '</h4>' + (again.length ? '<ul>' + again.map(function (c) { return '<li>' + c[1] + ' ' + lesson(c[3]) + '</li>'; }).join('') + '</ul>' : '<p>Come back in a week. What you still know then, you know.</p>');
        if (again.length) row.appendChild(KTLAB.btn('Only these again', function () { deck = again; again = []; n = 0; show(false); }, 'run'));
        row.appendChild(resetBtn(function () { start(level); })); return;
      }
      var c = deck[n];
      card.innerHTML = '<small>' + c[0] + ', card ' + (n + 1) + ' of ' + deck.length + '</small><h4>' + c[1] + '</h4>' + (open ? '<p>' + c[2] + '</p><p>More in: ' + lesson(c[3]) + '</p>' : '<p>Say your answer aloud first.</p>');
      if (!open) row.appendChild(KTLAB.btn('Turn the card', function () { if (++turned === 5) goals.done(0); show(true); }, 'run'));
      else { row.appendChild(KTLAB.btn('I knew it', function () { known.push(c); n++; show(false); }, 'run')); row.appendChild(KTLAB.btn('Again later', function () { again.push(c); n++; show(false); })); }
    }
    box.appendChild(el('div', { class: 'kl-row' }, [seg]));
    box.appendChild(el('div', { class: 'kl-two' }, [el('div', { style: 'display:grid;gap:12px;align-content:start' }, [card, row]), el('div', { style: 'display:grid;gap:12px;align-content:start' }, [stat, goals])]));
    start(0);
  });

  KT3D.lab('interview-3d', {
    set: 'study', view: { dist: 12, y: 1.4, z: 0.4, pitch: 0.24 },
    actors: {
      table: ['table', { x: 0, z: 1.6, s: 0.8, sx: 1.7 }],
      her: ['cleo', { x: 3.2, z: 1.2, s: 1.05, ry: -0.8, tag: 'Interviewer', tone: 'lake', info: ['The interviewer', 'Wants to know how you think. They are not your enemy.'] }],
      you: ['ann', { x: -3.2, z: 1.2, s: 1.05, ry: 0.8, tag: 'You', tone: 'persimmon', info: ['You', 'May ask questions, too.'] }],
      board: ['board', { x: 0, z: -0.6, s: 1.1, tag: 'chunkWhile', tone: 'dark', info: ['The whiteboard', 'Here the solution grows, step by step.'] }],
      c1: ['t_card', { x: -1.3, y: 1.0, z: 1.8, s: 0.85, tint: 'mustard', vis: 0, tone: 'mustard' }],
      c2: ['t_card', { x: 0.1, y: 1.0, z: 2.1, s: 0.85, tint: 'moss', vis: 0, tone: 'moss' }],
      c3: ['t_card', { x: 1.5, y: 1.0, z: 1.8, s: 0.85, tint: 'lake', vis: 0, tone: 'lake' }],
      clock: ['clock', { x: 5.0, y: 2.1, z: -0.4, s: 0.9, tag: '0 min', tone: 'grey' }],
      bell: ['bell', { x: 0, y: 0.95, z: 1.6, s: 0.7, vis: 0, tag: 'works', tone: 'moss' }]
    },
    scenes: [
      { tab: 'A good start', code: kt`
fun <T> Iterable<T>.chunkWhile(same: (T, T) -> Boolean): List<List<T>> {
    val groups = mutableListOf<MutableList<T>>()
    for (item in this) {
        val group = groups.lastOrNull()
        if (group != null && same(group.last(), item)) group += item
        else groups += mutableListOf(item)
    }
    return groups
}`, start: ['"Group equal neighbours, please"', 'You have half an hour. What do you do in the first two minutes?'], steps: [
        { t: 'Ask', p: 'What about an empty list? Can there be nulls? May I read it only once?', line: [1], do: { c1: { vis: 1, tag: 'empty?' }, c2: { vis: 1, tag: 'null?' }, her: { idle: 'nod' }, clock: { tag: '2 min' } } },
        { t: 'Write down an example', p: 'The signature and one example with its result. Now both of you mean the same task.', line: [1], do: { c3: { vis: 1, tag: '[1,2,3,7]' }, board: { idle: 'glow' }, clock: { tag: '4 min' } } },
        { t: 'The simplest thing that works', p: 'A loop is fine. Say aloud what you do: "I look at the last group".', line: [2, 3, 4, 5, 6], do: { you: { arm: [1.6, 0.2] }, board: { idle: '' }, clock: { tag: '14 min' } } },
        { t: 'Go through it by hand', p: 'First with the empty list, then with the example. You find your mistakes before the others do.', line: [4, 5], do: { c1: { idle: 'bob' }, c2: { idle: 'bob' }, clock: { tag: '18 min' } } },
        { t: 'What would you improve?', p: '"I would make it <code>inline</code>, and for very long input also offer a Sequence." There is still time for a good conversation.', line: [1], do: { bell: { vis: 1, idle: 'shake' }, her: { arm: [1.4, 1.4] }, clock: { tag: '20 min' } } }
      ] },
      { tab: 'A bad start', code: kt`
fun chunk(list: List<Any?>?): Any? {
    for (i in 0..list!!.size) {
        // ...
    }
}`, start: ['The same task', 'This time you begin to write at once.'], steps: [
        { t: 'Silence', p: 'Nobody knows what you are thinking, and nobody can help you.', line: [1], do: { you: { idle: 'shake' }, her: { idle: '', arm: [0, 0] }, clock: { tag: '10 min' } } },
        { t: 'It fits nothing', p: '<code>Any?</code>, <code>!!</code> and one step too far at the end of the range. All of it could have been avoided with one question.', line: [1, 2], do: { board: { tone: 'red', tag: 'IndexOutOfBounds', idle: 'shake' }, clock: { tag: '25 min', tone: 'red' } }, pop: ['red', 'Out of time', 'The solution may even be close. But nobody has seen how you think.', 0, 'Once more, with questions'] }
      ] }
    ]
  });

  /* every marked answer below is checked by running the program (tests/verify-kotlin.js) */
  KTLAB.predict('predict-values', [
    { code: kt`
fun main() {
    val list = mutableListOf(1, 2, 3)
    list.remove(1)
    list.removeAt(1)
    println(list)
}`, options: ['[2]', '[1]', '[3]', '[1, 3]'], answer: 0, why: '`remove(1)` removes the <b>element</b> 1, so [2, 3] is left. `removeAt(1)` removes what stands at <b>position</b> 1.' },
    { code: kt`
fun main() {
    val a = arrayOf(1, 2)
    val b = arrayOf(1, 2)
    println("\${a == b} \${a contentEquals b}")
}`, options: ['true true', 'false true', 'false false', 'true false'], answer: 1, why: 'Arrays have no equals of their own. <code>==</code> asks whether it is the same array.' },
    { code: kt`
data class Cart(val items: MutableList<String>)
fun main() {
    val a = Cart(mutableListOf("tea"))
    val b = a.copy()
    b.items += "cake"
    println(a.items.size)
}`, options: ['1', '2', '0', 'It does not compile'], answer: 1, why: '<code>copy</code> is shallow: both carts hold the same list.' },
    { code: kt`
class Point(val x: Int)
fun main() {
    val set = setOf(Point(1), Point(1))
    println(set.size)
}`, options: ['1', '2', '0', 'It does not compile'], answer: 1, why: 'Without <code>data</code>, two objects are equal only if they are the same object.' },
    { code: kt`
class Box {
    val first = second + 1
    val second = 10
}
fun main() = println(Box().first)`, fails: 'Variable \'second\' must be initialized', options: ['11', '1', '10', 'It does not compile'], answer: 3, why: 'Properties are set from top to bottom. The compiler sees that <code>second</code> has no value yet.' },
    { code: kt`
class Box {
    val first = read()
    val second = 10
    fun read() = second + 1
}
fun main() = println(Box().first)`, options: ['11', '1', '10', 'It does not compile'], answer: 1, why: 'The same mistake, but hidden behind a function. At that moment <code>second</code> is still 0.' },
    { code: kt`
fun main() {
    val x: Any = 5
    println(when (x) {
        is Number -> "number"
        is Int -> "int"
        else -> "other"
    })
}`, options: ['int', 'number', 'other', 'number int'], answer: 1, why: 'The first branch that fits wins. The more special one belongs at the top. The compiler may warn you, but do not rely on it.' },
    { code: kt`
fun show(x: Any) = "any"
fun show(x: String) = "string"
fun main() {
    val a: Any = "tea"
    println(show(a) + " " + show("tea"))
}`, options: ['string string', 'any string', 'any any', 'string any'], answer: 1, why: 'Which overload is called is decided by the declared type, at compile time.' }
  ]);
  KTLAB.predict('predict-time', [
    { code: kt`
fun main() {
    val s = listOf(1, 2, 3).asSequence().map { print("m$it "); it }
    print("ready ")
    println(s.sum())
}`, options: ['m1 m2 m3 ready 6', 'ready m1 m2 m3 6', 'ready 6', 'm1 ready m2 m3 6'], answer: 1, why: 'A sequence does nothing until somebody wants the result.' },
    { code: kt`
fun main() {
    val actions = mutableListOf<() -> Unit>()
    for (i in 1..3) actions += { print("$i ") }
    actions.forEach { it() }
}`, options: ['1 2 3', '3 3 3', '4 4 4', '0 1 2'], answer: 0, why: 'Each round has its own <code>i</code>. In old JavaScript with <code>var</code> it would have been 4 4 4.' },
    { code: kt`
fun main() {
    var n = 1
    val f = { n * 10 }
    n = 5
    println(f())
}`, options: ['10', '50', '5', 'It does not compile'], answer: 1, why: 'The lambda remembers the variable, not its value.' },
    { code: kt`
var calls = 0
fun next() = ++calls
fun f(x: Int = next()) = x
fun main() {
    f(); f(9); f()
    println(calls)
}`, options: ['1', '2', '3', '0'], answer: 1, why: 'A default value is calculated at every call that needs it, and only then.' },
    { code: kt`
import kotlinx.coroutines.*
fun main(): Unit = runBlocking {
    val d = async { print("a "); 1 }
    print("b ")
    print("\${d.await()} ")
    print("c")
}`, options: ['a b 1 c', 'b a 1 c', 'b 1 a c', 'a 1 b c'], answer: 1, why: '<code>async</code> only queues. Its body begins when the current coroutine pauses, here at <code>await</code>.' },
    { code: kt`
import kotlinx.coroutines.*
fun main(): Unit = runBlocking {
    val job = launch {
        try { delay(1000); print("done ") }
        finally { print("bye ") }
    }
    delay(100)
    job.cancelAndJoin()
    print("end")
}`, options: ['done bye end', 'bye end', 'end', 'end bye'], answer: 1, why: 'A cancellation is an exception at the suspension point. <code>finally</code> runs, and join waits for it.' },
    { code: kt`
import kotlinx.coroutines.*
fun main(): Unit = runBlocking {
    val r = withTimeoutOrNull(100) {
        delay(50)
        print("half ")
        delay(100)
        "all"
    }
    print(r)
}`, options: ['half all', 'half null', 'null', 'all'], answer: 1, why: 'The first pause fits into the time, the second one does not.' },
    { code: kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
fun main(): Unit = runBlocking {
    val f = flow { print("start "); emit(1); emit(2) }
    f.first()
    print("\${f.toList()}")
}`, options: ['start [1, 2]', 'start start [1, 2]', 'start [2]', '[1, 2]'], answer: 1, why: 'A cold flow begins anew for each collector, and <code>first</code> is a collector as well.' }
  ]);

  KTINFO.sheet('course-on-a-page', { title: 'Kotlin on one page', sub: 'Eight ideas. Everything else follows from them.', c: 'teal', blocks: [
    { cards: [
      { title: 'Types tell the truth', text: 'If something can be missing, it is in the type.', code: 'val name: String?', res: 'Chapters 3 and 8' },
      { title: 'Everything gives a value', text: '`if`, `when`, `try` and blocks are expressions.', code: 'val t = if (x > 0) "+" else "-"', res: 'Chapter 2' },
      { title: 'Data is data', text: 'Compared by content, changed by copying.', code: 'user.copy(name = "Ada")', res: 'Chapter 4' },
      { title: 'Closed families', text: 'The compiler knows all cases and reminds you.', code: 'sealed interface Result', res: 'Chapter 5' },
      { title: 'Functions are values', text: 'Hand them over, give them a receiver, build languages.', code: 'html { body { +"hi" } }', res: 'Chapters 6 and 9' },
      { title: 'Say what, not how', text: 'Transform collections instead of counting indices.', code: 'orders.groupBy { it.day }', res: 'Chapter 7' },
      { title: 'Pause, do not block', text: 'Coroutines wait without a thread, and always have an owner.', code: 'coroutineScope { launch { } }', res: 'Chapter 10' },
      { title: 'Values over time', text: 'A flow is a collection that is not finished yet.', code: 'prices.map { }.collect { }', res: 'Chapter 11' }
    ], cols: 2 },
    { title: 'If you hesitate between two', table: [
      ['`val` / `var`', '`val`, until you really have to change it'], ['`!!` / `?:`', '`?:`, with a value, `return` or `throw`'], ['enum / sealed', 'sealed, as soon as the cases carry data'], ['list / sequence', 'list, unless it is long and ends early'],
      ['`launch` / `async`', '`launch`, unless you need the result'], ['StateFlow / SharedFlow', 'StateFlow for what is, SharedFlow for what happens'], ['exception / sealed result', 'result for what is to be expected'], ['member / extension', 'member if it needs private things, otherwise extension']
    ], head: ['The choice', 'The usual answer'] },
    { note: 'Good Kotlin is not the shortest. It is the one in which the wrong thing does not compile and the right thing is easy to read.' }
  ] });

  KTLAB.custom('weak-spots', function (box) {
    var per = 1, list, n, miss, body = el('div', { style: 'display:grid;gap:12px' });
    var seg = KTLAB.seg(['16 questions', '32 questions'], function (i) { per = i + 1; start(); });
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function start() {
      list = []; n = 0; miss = [];
      (window.CHAPTERS || []).forEach(function (c, i) {
        var all = [];
        c.lessons.forEach(function (id) { var l = window.LESSONS.filter(function (x) { return x.id === id; })[0]; ((l && l.quiz) || []).forEach(function (q) { all.push({ q: q, l: l, c: i }); }); });
        list = list.concat(shuffle(all).slice(0, per));
      });
      show();
    }
    function show() {
      body.innerHTML = '';
      if (n >= list.length) return report();
      var x = list[n], q = x.q, picked = false, why = el('div', { class: 'kl-card' }), next = KTLAB.btn(n + 1 < list.length ? 'Next question →' : 'Show the report', function () { n++; show(); }, 'run');
      why.hidden = next.hidden = true;
      var opts = el('div', { style: 'display:grid;gap:8px' });
      q.options.forEach(function (o, i) { opts.appendChild(el('button', { type: 'button', class: 'kl-pick', html: o, onclick: function () {
        if (picked) return; picked = true; var ok = i === q.answer; if (!ok) miss.push(x);
        [].forEach.call(opts.children, function (b, j) { b.classList.toggle('good', j === q.answer); b.classList.toggle('wrong', j === i && !ok); });
        why.innerHTML = '<p>' + q.explain + '</p>'; why.hidden = next.hidden = false;
      } })); });
      body.appendChild(el('div', { class: 'kl-card' }, [el('small', { text: 'Question ' + (n + 1) + ' of ' + list.length + ', Chapter ' + (x.c + 1) + ': ' + window.CHAPTERS[x.c].title }), el('div', { html: '<b>' + q.q + '</b>' })]));
      body.appendChild(opts); body.appendChild(why); body.appendChild(el('div', { class: 'kl-row' }, [next]));
    }
    function report() {
      var right = list.length - miss.length, pct = Math.round(right / list.length * 100), grid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px' });
      window.CHAPTERS.forEach(function (c, i) {
        var m = miss.filter(function (x) { return x.c === i; }).length, col = !m ? '#4d6b2b' : m < per ? '#8f6207' : '#a83422';
        grid.appendChild(el('div', { class: 'kl-var', style: '--c:' + col }, [el('small', { text: (i + 1) + '. ' + c.title }), el('b', { text: per - m + ' of ' + per })]));
      });
      body.appendChild(el('div', { class: 'kl-card' }, [el('h4', { text: right + ' of ' + list.length + ' right (' + pct + '%)' }), el('p', { text: pct >= 85 ? 'You are ready for the exam.' : pct >= 60 ? 'Good. Look at the lessons below, then take the exam.' : 'Take your time. Begin with the lessons below.' })]));
      body.appendChild(grid);
      if (miss.length) body.appendChild(el('div', { class: 'kl-card', html: '<h4>Worth another look</h4><ul>' + miss.map(function (x) { return '<li><a href="#/lesson/' + x.l.id + '/learn">' + esc(x.l.title) + '</a> (Chapter ' + (x.c + 1) + ')</li>'; }).filter(function (t, i, a) { return a.indexOf(t) === i; }).join('') + '</ul>' }));
      body.appendChild(el('div', { class: 'kl-row' }, [KTLAB.btn('New questions', start, 'run'), el('a', { class: 'btn small', href: '#/final', text: 'To the final exam' })]));
    }
    box.appendChild(el('div', { class: 'kl-row' }, [seg])); box.appendChild(body); seg.set(0); start();
  });
})();
