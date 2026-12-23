window.LESSONS.push({
  id: 'sw-debugging',
  title: 'Finding and fixing problems in Xcode',
  summary: 'A calm method for the four kinds of trouble: the app does not build, it crashes, it shows the wrong thing, or it does nothing. Reading compiler errors, stopping at breakpoints, asking questions in the console, taking a screen apart with the view debugger, and working with the coding assistant without believing everything it says.',
  sections: [
    { heading: 'The problem', html: fm`
The app worked before lunch. Now a red line appears, or the app closes by itself, or a price is simply missing. Beginners start changing things until it works again. That is slow, and often leaves a second fault behind.

Xcode has a tool for each kind of trouble. The skill is to know **which question to ask first**.` },
    { heading: 'How it works', html: fm`
Name the kind of trouble, then use the tool for it:

<table><tr><th>What you see</th><th>Kind</th><th>Start here</th></tr><tr><td>A red error, the app does not start</td><td>Build error</td><td>Issue navigator, the **first** error</td></tr><tr><td>The app closes, Xcode shows a red line</td><td>Crash</td><td>The message in the console, then the call stack</td></tr><tr><td>The app runs, but a value is wrong</td><td>Logic error</td><td>A breakpoint before the value is used</td></tr><tr><td>The value is right, but the screen is wrong</td><td>Layout or state</td><td>The view debugger, or a coloured ‹.border›</td></tr></table>

**A breakpoint** stops the app at a line. Click on the line number to set one, and click it again to switch it off. While the app stands still, you can look at every value. Then you go on:

- **Continue**: run until the next breakpoint.
- **Step over**: do this line and stop at the next one.
- **Step into**: go inside the function that is called here.
- **Step out**: finish this function and go back to its caller.

**The console** takes commands while the app is stopped:

- ‹p basket.total› shows a value.
- ‹po order› shows an object as its author described it.
- ‹expr basket.count = 5› changes a value, to try something without building again.
- ‹bt› prints the call stack: which function called which.

**The call stack** is the answer to "how did we get here?". The top line is where it stopped. Go down until you find the first line in your own code.` },
    { heading: 'Under the hood', html: fm`
**Why does Swift crash on purpose?** When you read item 5 of a list with 3 items, or use ‹!› on a missing value, Swift stops the app at once. It could go on with nonsense, but then the fault would show up somewhere else, much later. A crash at the right line is the better deal.

**The debugger is called LLDB.** Xcode starts your app and connects LLDB to it. The debugger can stop the app, read its memory and translate it back into your names. For this it needs the debug information that a Debug build contains. A Release build is optimised: some lines and values no longer exist, so a breakpoint may jump around. Look for faults in Debug, and measure speed in Release.

**A breakpoint can do more than stop.** Right-click it and choose Edit. It can wait for a condition, such as ‹order.total < 0›. It can write a line to the console and go on without stopping. That is a ‹print› you never have to delete.` },
    { heading: 'Worked example', html: fm`
Customers report: "If I remove the last item, the app closes."

**1. Make it happen.** Add one bun, remove it. The app closes, every time. A fault you can repeat is half solved.

**2. Read the message.**

~~~
Thread 1: Fatal error: Index out of range
~~~

**3. Look at the stack.** The top lines belong to Swift. The first line in your own code is ‹BasketView.swift:31›:

~~~
Text("Last added: \(basket.items[basket.items.count - 1].name)")
~~~

**4. Ask.**

~~~
(lldb) p basket.items.count
(Int) 0
~~~

The list is empty, so the code asks for item −1.

**5. Repair the cause, not the line.** The screen assumes that there is always an item. ‹last› is honest about it, because it may be missing:

~~~
if let last = basket.items.last {
    Text("Last added: \(last.name)")
}
~~~

**6. Keep it fixed.** Add a preview with an empty basket, and a test. Lesson 22.22 shows how.` },
    { heading: 'In real tools', html: fm`
- **View debugger**: the button with the stacked rectangles, while the app runs. It pulls the screen apart in 3D and shows the size of every piece. Good for "why can I not tap this?": often something invisible lies on top.
- **‹.border(.red)›** on a view shows its real size in a second.
- **‹let _ = Self._printChanges()›** as the first line of a ‹body› writes to the console why SwiftUI asked for it again. Remove it before you publish.
- **‹Logger›** from the ‹os› framework writes messages with a level and a category. They can be read in the Console app, also from a real phone.
- **Device Hub** can simulate trouble in a simulated device: little memory, a shake, slow animations.
- **Crashes of real users** arrive in the Organizer window of Xcode, with the stack.

**The coding assistant.** Xcode can hand an error or a whole task to an AI model of your choice, which can change files and build the app. It is good at explaining a message, and at finding the place that belongs to a crash. Treat its answer like a suggestion from a colleague who is new to the project:

1. Commit your work first, so you can go back.
2. Tell it what you see, what you expect and how to repeat it.
3. Read every changed line. Ask "why" when you do not understand one.
4. Repeat the steps from the report yourself. "It builds" is not the same as "it is fixed".` },
    { heading: 'Common mistakes', html: fm`
- **Starting with the last error.** One missing bracket can cause twenty errors. Repair the first one and build again.
- **Accepting every "Fix".** Adding ‹!› makes the message go away and moves the problem to your users.
- **Wrapping a crash in ‹if›** without asking why the value was missing.
- **Changing three things at once.** If it works then, you do not know why.
- **Forgetting a breakpoint.** The app "hangs", but it is only waiting for you. Look for the blue marks.
- **Letting an assistant delete the test that fails.**` },
    { heading: 'Best practices', html: fm`
- Write down in one sentence what you expect and what you get.
- Find steps that repeat the fault every time, then make them as short as possible.
- Guess one cause, and look for a value that would prove you wrong.
- Repair the cause, then check the neighbours: is the same mistake made elsewhere?
- Leave something behind that would catch it next time: a preview, a test or a message in the log.` }
  ],
  recap: [
    'First name the trouble: build error, crash, wrong value or wrong screen.',
    'Repair the first build error, then build again.',
    'In a crash, read the message, then the first stack line in your own code.',
    'Breakpoints stop the app; p, po and bt answer questions.',
    'Check an assistant\'s repair by repeating the steps from the report.'
  ],
  exercises: [
    { kind: 'scenario', type: 'order', id: 'swd-steps', title: 'From report to repair',
      instructions: '<p>A customer writes: "The total is wrong when I use a voucher." Put the steps in a sensible order.</p>',
      items: ['Repeat it: one bun, voucher BREAD10, look at the total', 'Set a breakpoint in the function that applies the voucher', 'Compare the values in the console with the ones you expect', 'Change the one line that calculates the discount', 'Repeat the steps from the report and see the right total', 'Add a test for a basket with a voucher'],
      hint: 'You cannot know that it is repaired if you never saw it broken.' },
    { kind: 'scenario', type: 'sort', id: 'swd-tool', title: 'Which tool first?',
      instructions: '<p>Choose the best first step for each problem.</p>',
      buckets: ['Issue navigator', 'Console message and call stack', 'Breakpoint', 'View debugger'],
      items: [
        { text: '"Cannot find \'Baskett\' in scope"', bucket: 'Issue navigator', why: 'The app did not build. The error names the place.' },
        { text: 'The app closes when you open the profile', bucket: 'Console message and call stack', why: 'A crash leaves a message and the way that led to it.' },
        { text: 'The total is 3 pence too high', bucket: 'Breakpoint', why: 'Stop where it is calculated and look at each value.' },
        { text: 'The Buy button is visible, but taps do nothing', bucket: 'View debugger', why: 'See whether something invisible lies on top of it.' },
        { text: '14 red errors after you moved a bracket', bucket: 'Issue navigator', why: 'Repair the first one, build, and most of the others are gone.' },
        { text: 'The discount is applied twice, but only for some orders', bucket: 'Breakpoint', why: 'A breakpoint with a condition stops only for those orders.' }
      ],
      hint: 'Did it build? Did it crash? Is the value wrong, or only the picture?' },
    { kind: 'scenario', type: 'choice', id: 'swd-assistant', title: 'The assistant says it is fixed',
      instructions: '<p>The app crashes with "Index out of range" when the basket is empty. The coding assistant suggests this change and reports that the app builds. What do you do?</p><pre><code>- Text(basket.items[basket.items.count - 1].name)\n+ Text(basket.items.isEmpty ? "Croissant" : basket.items.last!.name)</code></pre>',
      options: [
        { text: 'Reject it: an empty basket would now claim to hold a croissant. Show nothing when there is no last item', why: 'The crash is gone, but the screen lies. if let last = basket.items.last says what is meant.' },
        { text: 'Accept it, because it builds and no longer crashes', why: 'Try it with an empty basket and read what is on the screen.' },
        { text: 'Accept it and delete the preview with the empty basket', why: 'That preview is what shows the problem.' },
        { text: 'Put the line in a do and catch', why: 'An index out of range cannot be caught in Swift. It always stops the app.' }
      ],
      answer: 0,
      hint: 'What does the customer read when the basket is empty?' }
  ],
  quiz: [
    { q: 'Xcode shows 20 errors. Which one do you repair first?', options: ['The first one', 'The last one', 'The shortest one'], answer: 0, explain: 'Later errors are often only consequences.' },
    { q: 'What does "step over" do?', options: ['Runs the current line and stops at the next', 'Skips the line without running it', 'Goes into the called function'], answer: 0, explain: 'Step into would go inside.' },
    { q: 'In a call stack, which line do you look for first?', options: ['The first line from the top that is in your own code', 'The last line', 'The longest line'], answer: 0, explain: 'The lines above it usually belong to Swift or to a framework.' },
    { q: 'How do you stop only when the total is below zero?', options: ['Edit the breakpoint and give it a condition', 'Press Continue until it happens', 'Use a Release build'], answer: 0, explain: 'Right-click the breakpoint and choose Edit.' },
    { q: 'Why look for faults in a Debug build?', options: ['It keeps the lines and values you wrote', 'It is faster', 'It hides crashes'], answer: 0, explain: 'A Release build is optimised, so some of them no longer exist.' }
  ],
  project: { id: 'swd-project', title: 'A fault report that helps', kind: 'decision',
    instructions: '<p>In the bakery app, the badge on the basket still shows 2 after the order was sent. The basket itself is empty. Write a report for a colleague, or for the coding assistant, and a plan for the search.</p>',
    prompts: [{ label: 'The report: steps, expected, actual', rows: 5 }, { label: 'Your first guess, and what would prove it wrong', rows: 3 }, { label: 'Which tools, in which order', rows: 3 }],
    checklist: ['The steps can be followed by someone who does not know the app.', 'Expected and actual result are both there.', 'The guess can be checked with one value.', 'The plan starts with repeating the fault.', 'It says how the repair will be checked.'],
    model: '<p>Steps: 1. Add two buns. 2. Open the basket and tap Order. 3. Go back to the menu. Expected: no badge. Actual: the badge shows 2, while the basket is empty. It happens every time.</p><p>Guess: the badge keeps its own copy of the number instead of reading the shared basket. It is wrong if the number in the badge view and basket.items.count are the same after the order. Plan: repeat it, set a breakpoint after the basket is emptied, compare both values with p, then look at how the badge gets its number. After the repair, I repeat the three steps and add a preview of the badge with an empty basket.</p>',
    hint: 'Two places show the same fact. Do they read it from the same source?' }
});
