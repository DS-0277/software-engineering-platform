window.LESSONS.push({
  id: 'an-debugging',
  title: 'Finding and fixing problems',
  summary: 'A calm way to repair an Android app: read build errors, find a crash in Logcat, stop the app with a breakpoint and look at the values, inspect the screen with the Layout Inspector, and let the Gemini agent help without believing everything it says.',
  sections: [
    { heading: 'The problem', html: fm`
You tap a button, and the app is gone. "Bakery keeps stopping", says the phone. In Android Studio, five hundred lines of text rush past.

Beginners now change something and try again, and again. The answer is already there: in one line, in one window. This lesson is about finding that line.` },
    { heading: 'How it works', html: fm`
Ask first: **when** does it go wrong? Each moment has its tool.

<table><tr><th>What you see</th><th>Tool</th><th>What to look for</th></tr><tr><td>It does not build</td><td>**Build** window</td><td>The first error, with file and line</td></tr><tr><td>The app closes</td><td>**Logcat**</td><td>‹FATAL EXCEPTION›, then the first line with your package</td></tr><tr><td>It runs, but the result is wrong</td><td>**Debugger**</td><td>The values at a breakpoint</td></tr><tr><td>It looks wrong</td><td>**Layout Inspector**</td><td>The composable that takes too much or too little space</td></tr></table>

**Reading a crash.** A crash report has three parts:

~~~
FATAL EXCEPTION: main
Process: com.example.bakery, PID: 9214
java.util.NoSuchElementException: List is empty.                 <- what happened
    at kotlin.collections.CollectionsKt.last(_Collections.kt:418)    <- not yours
    at com.example.bakery.BasketScreenKt.BasketScreen(BasketScreen.kt:12)   <- yours!
    at com.example.bakery.MainActivityKt…
~~~

Read the message. Then go down until you meet **your own package**. Click the blue file name, and you are at the line. If there is a line ‹Caused by:›, start there: the real reason is the last "Caused by".

**Filter Logcat.** The whole phone writes into it. ‹package:mine› shows your app, ‹level:error› only errors, ‹tag:Basket› only your own messages from ‹Log.d("Basket", "3 items")›.

**The debugger.** Click next to a line number: a red dot, a **breakpoint**. Start with the bug button, not with ▶. The app stops at the line, before it runs. You see all values, step on line by line, and can ask for any expression.

In the lab, the bakery's basket crashes. Find out why.` },
    { heading: 'Under the hood', html: fm`
**What is a stack trace?** While a program runs, functions call functions. The list of all calls that are open at the moment is the stack. The top line is the newest. The mistake was noticed at the top, but it is often made a few lines further down, where your code passed something impossible.

**Why does a whole app close?** Kotlin throws an **exception**. If nobody catches it on the main thread, Android ends the app, because it cannot know which data is still correct. A quiet wrong answer would be worse.

**"App isn't responding" is something else.** Your code is still running, but it blocks the main thread for about five seconds, and the screen is frozen. Android calls this an **ANR**. The cure is to move the work to a coroutine ([[#androiddata|lesson 23.15]]).

**How can the Layout Inspector know the composables?** In a debug build Compose keeps notes about which function made which part of the screen. The inspector reads them from the running app. It also counts how often each one ran again.` },
    { heading: 'Worked example', html: fm`
A bug without a crash: the basket shows the wrong total. The customer has 3 rye loaves for £3.20 and sees £3.20.

~~~
fun total(items: List<Item>): Double {
    var sum = 0.0
    for (item in items) {
        sum += item.price                 // breakpoint here
    }
    return sum
}
~~~

1. **Say what you expect.** 3 × 3.20 = 9.60.
2. **Set a breakpoint** at the line with ‹sum›, and start with the bug button.
3. The app stops. The Debug window shows ‹item = Item(name=Rye loaf, price=3.2, amount=3)› and ‹sum = 0.0›.
4. **Evaluate** ‹item.price * item.amount›: the answer is 9.6. The line forgets the amount.
5. **Repair it**, and write a test, so that it cannot come back:

~~~
fun total(items: List<Item>): Double = items.sumOf { it.price * it.amount }

class TotalTest {
    @Test fun totalCountsTheAmount() {
        assertEquals(9.60, total(listOf(Item("Rye loaf", 3.20, amount = 3))), 0.001)
    }
}
~~~

You looked, instead of guessing. The whole thing took one run.` },
    { heading: 'In real tools', html: fm`
- **Conditional breakpoint:** right-click the red dot and write ‹item.price < 0›. It stops only then.
- **Logpoint:** switch off "Suspend" and the breakpoint writes a message instead of stopping.
- **App Inspection** shows the database and the network traffic of the running app.
- **Gemini in Android Studio** has an agent mode. It can read a crash, look at your files, propose a change and run the tests. You see the difference and accept or reject it.

**How to work with an agent.** Give it the crash and say what should happen. Then check, in this order: Does the change repair the **cause**, or does it only hide the message? Does it touch files that have nothing to do with it? Do the tests pass, and do they test this case? An agent likes to put ‹try› and ‹catch› around a problem. The crash is gone, and so is your only hint.` },
    { heading: 'Common mistakes', html: fm`
- **Reading the last line of the stack trace.** It is always the start of the app.
- **Pressing ▶ and wondering why the breakpoint does nothing.** Use the bug button, or "Attach Debugger to Android Process".
- **‹catch (e: Exception) { }›** with nothing inside. The error still happens, but nobody will ever know.
- **Changing two things at once.** You will not know which one helped.
- **Accepting a suggestion that you do not understand.** Ask the agent to explain it, or leave it.` },
    { heading: 'Best practices', html: fm`
- Make the bug happen again on purpose, before you repair anything.
- Say aloud what you expect, then look at what is.
- Repair the cause. Write a test for it.
- Remove your ‹Log.d› lines and breakpoints afterwards, and never log passwords or addresses.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: write ‹val last = emptyList<String>().last()› into a button's ‹onClick›. Run, tap, and find the line in Logcat. Then set a breakpoint on it, start with the bug button, and look at the list before the crash.` }
  ],
  recap: [
    'Does not build: Build window. Closes: Logcat. Wrong result: debugger. Looks wrong: Layout Inspector.',
    'In a stack trace, look for the first line with your own package, or the last "Caused by".',
    'A breakpoint works only when you start with the bug button.',
    'An empty catch hides the problem.',
    'Check an AI repair: cause, files, tests.'
  ],
  exercises: [
    { id: 'cj-own-line', title: 'Find your own line',
      instructions: '<p>Write <code>culprit(trace, pkg)</code>. <code>trace</code> is the text of a crash, <code>pkg</code> your package. Return <code>{ error, file, line }</code>:</p><ul><li><code>error</code>: the text after the last <code>Caused by: </code>, or, if there is none, the first line of the trace.</li><li><code>file</code> and <code>line</code> (a number): from the first <code>at</code> line of your package <b>below that error</b>. If there is none, both are <code>null</code>.</li></ul><p>An <code>at</code> line looks like <code>    at com.example.bakery.BasketKt.Basket(Basket.kt:12)</code>.</p>',
      starter: `function culprit(trace, pkg) {
  const lines = trace.split('\\n');
  return { error: lines[0], file: null, line: null };
}`,
      solution: `function culprit(trace, pkg) {
  const lines = trace.split('\\n');
  let start = 0;
  lines.forEach((l, i) => { if (l.startsWith('Caused by: ')) start = i; });
  const error = lines[start].replace('Caused by: ', '');
  const mine = lines.slice(start).find(l => l.trim().startsWith('at ' + pkg + '.'));
  const m = mine && mine.match(/\\((.+):(\\d+)\\)/);
  return { error, file: m ? m[1] : null, line: m ? Number(m[2]) : null };
}`,
      tests: `
        const A = 'java.util.NoSuchElementException: List is empty.\\n    at kotlin.collections.CollectionsKt.last(_Collections.kt:418)\\n    at com.example.bakery.BasketKt.Basket(Basket.kt:12)\\n    at com.example.bakery.MainKt.Main(Main.kt:8)';
        const B = 'java.lang.RuntimeException: Unable to start activity\\n    at android.app.ActivityThread.performLaunch(ActivityThread.java:4048)\\n    at com.example.bakery.MainActivity.onCreate(MainActivity.kt:20)\\nCaused by: java.lang.IllegalStateException: No shop chosen\\n    at com.example.bakery.ShopStore.current(ShopStore.kt:31)';
        const C = 'java.lang.OutOfMemoryError\\n    at android.graphics.BitmapFactory.decode(BitmapFactory.java:77)';
        test('first own line', () => assertEqual(culprit(A, 'com.example.bakery'), { error: 'java.util.NoSuchElementException: List is empty.', file: 'Basket.kt', line: 12 }));
        test('Caused by wins', () => assertEqual(culprit(B, 'com.example.bakery'), { error: 'java.lang.IllegalStateException: No shop chosen', file: 'ShopStore.kt', line: 31 }));
        test('none of yours', () => assertEqual(culprit(C, 'com.example.bakery'), { error: 'java.lang.OutOfMemoryError', file: null, line: null }));
      `,
      hint: 'Find the index of the last "Caused by", and search only from there.' },
    { kind: 'scenario', type: 'sort', id: 'cj-which-tool', title: 'Which tool first?',
      instructions: '<p>Choose the first tool for each problem.</p>',
      buckets: ['Build window', 'Logcat', 'Debugger', 'Layout Inspector'],
      items: [
        { text: '"Unresolved reference: BreadCard"', bucket: 'Build window', why: 'A compiler error: a missing import or a wrong name.' },
        { text: 'The app closes when the basket is empty', bucket: 'Logcat', why: 'The crash is written there.' },
        { text: 'The discount is 1% instead of 10%', bucket: 'Debugger', why: 'No crash. Look at the values.' },
        { text: 'An invisible box covers the button', bucket: 'Layout Inspector', why: 'It shows every composable with its size.' },
        { text: 'It works for all customers but one', bucket: 'Debugger', why: 'A conditional breakpoint for this customer.' }
      ],
      hint: 'Not built, crashed, wrong value, or wrong look?' },
    { kind: 'scenario', type: 'choice', id: 'cj-agent-fix', title: 'Do you accept this change?',
      instructions: '<p>The app crashes with "List is empty" in <code>items.last()</code>. You ask the agent. It proposes four different changes in four attempts. Which one do you accept?</p>',
      options: [
        { text: 'val last = items.lastOrNull(); if (last != null) Text("Last: ${last.name}") else Text("Your basket is empty")', why: 'An empty basket is normal, and the customer gets a useful sentence.' },
        { text: 'try { Text("Last: ${items.last().name}") } catch (e: Exception) { }', why: 'It hides the reason. And try around a composable is not even allowed.' },
        { text: 'Text("Last: ${items[0].name}")', why: 'An empty list has no first item either, and for a full one it shows the wrong bread.' },
        { text: 'if (items.size > 1) Text("Last: ${items.last().name}")', why: 'No crash, but a basket with one bread shows nothing.' }
      ],
      answer: 0,
      hint: 'Think of baskets with 0, 1 and 3 items.' }
  ],
  quiz: [
    { q: 'Which line of a stack trace do you open first?', options: ['The first one with your own package', 'The very first', 'The very last'], answer: 0, explain: 'That is where your code did something impossible.' },
    { q: 'Your breakpoint is ignored. Most likely reason?', options: ['You started with ▶ instead of the bug button', 'The app is too fast', 'Logcat is closed'], answer: 0, explain: 'Without a debugger nobody stops the app.' },
    { q: 'What does package:mine do in Logcat?', options: ['Shows only messages of your app', 'Deletes other messages', 'Stops the app'], answer: 0, explain: 'The phone writes much more.' },
    { q: 'What is an ANR?', options: ['The app blocked the main thread for too long', 'A crash with a missing value', 'A failed build'], answer: 0, explain: '"App isn\'t responding".' },
    { q: 'What do you check first in an AI repair?', options: ['Whether it repairs the cause or hides the message', 'Whether it is short', 'Whether it has comments'], answer: 0, explain: 'An empty catch makes any crash "disappear".' }
  ],
  project: { id: 'cj-debug-project', title: 'The report from a customer', kind: 'decision',
    instructions: '<p>A customer writes: "When I open an old order, the app closes. With new orders it works." You have the app on your computer and access to the crash report. Write down your plan, step by step, from the message to the finished repair.</p>',
    prompts: [{ label: 'Make it happen again', rows: 3 }, { label: 'Find the cause', rows: 4 }, { label: 'Repair and protect', rows: 3 }],
    checklist: ['Get or make an old order with the same data.', 'Read the crash: message, own line, Caused by.', 'A guess about the difference between old and new data, checked with the debugger.', 'The repair treats the old data as a normal case.', 'A test with an old order.'],
    model: '<p>I read the crash report first: which exception, which line of ours. Then I put an order from last year into the test database, and open it: it crashes here too. The line reads order.shelf!!. A breakpoint shows that shelf is null, because shelves were added in March. Old orders are real, so shelf becomes nullable all the way, and the screen shows "Collected" instead of a shelf. I add a test with an order without a shelf, and search the project for other uses of !!.</p>',
    hint: 'What could old orders lack that new ones have?' }
});
