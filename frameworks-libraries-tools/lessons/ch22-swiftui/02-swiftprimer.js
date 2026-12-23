window.LESSONS.push({
  id: 'swiftprimer',
  title: 'Reading Swift in SwiftUI code',
  summary: 'The few Swift features that make SwiftUI code look unusual: views as structs, some View, blocks of code after a call, words that start with @, names that start with a dot, and values that may be missing. Enough to read every example in this chapter; the full language has its own course.',
  sections: [
    { heading: 'The problem', html: fm`
Here is a complete SwiftUI view:

~~~
struct BunCounter: View {
    @State private var count = 1

    var body: some View {
        VStack(spacing: 8) {
            Text("Buns: \(count)")
                .font(.headline)
            Button("One more") { count += 1 }
        }
    }
}
~~~

If you know another language, you can guess what it does. But the details look odd. Why ‹some›? What is ‹@State›? There are two views inside ‹VStack›, with no comma between them. And ‹.headline› starts with a dot.

This lesson explains only those oddities. It does not teach Swift: this chapter is about frameworks, and the language gets a course of its own.` },
    { heading: 'How it works', html: fm`
**1. A view is a ‹struct›.** A struct is a small value. If you copy it, you get a second, separate one. SwiftUI makes and throws away these values all the time, because they cost almost nothing. ‹: View› is a promise: this type has a ‹body›.

**2. ‹some View›** means "one particular kind of view, and the compiler knows which". You do not have to write the real type, which would be very long.

**3. Blocks after a call.** If the last argument of a call is a block of code, it goes after the brackets:

~~~
Button("One more") { count += 1 }                      // the usual way
Button("One more", action: { count += 1 })             // the same thing, written out
~~~

**4. Views in a list without commas.** Inside ‹VStack { … }› and ‹body›, each line that makes a view is collected. This special block is called a **view builder**. You can use ‹if› and ‹switch› in it, and ‹ForEach› for repetition.

**5. Words that start with ‹@›** add behaviour to what follows. ‹@State› means "SwiftUI, keep this value for me and redraw when it changes". You will meet ‹@Binding›, ‹@Environment›, ‹@Observable› and ‹@Query›. Each gets its own explanation when it is needed.

**6. Names that start with a dot.** ‹.font(.headline)› is short for ‹.font(Font.headline)›. Swift knows that a font is expected, so you may leave the type out.

**7. Lines that start with a dot** are **modifiers**. Each takes the view before it and returns a new one.

**8. ‹\\( )› inside a text** puts a value into it.

**9. ‹?› and ‹??›.** ‹String?› is a text that may be missing. Missing is called ‹nil›. ‹name ?? "Guest"› means "name, or Guest if there is none". An exclamation mark, ‹name!›, means "I am sure" and stops the app if you are wrong. Try all five ways in the box below.` },
    { heading: 'Under the hood', html: fm`
**Why structs?** SwiftUI compares the new description of a screen with the last one. Small values without shared parts are quick to make and safe to compare. Things that must live longer, such as a basket used by three screens, go into a class marked ‹@Observable›. A class is shared: everyone who holds it sees the same one.

**What does ‹some View› hide?** For the counter above, something like ‹VStack<TupleView<(Text, Button<Text>)>>›. SwiftUI uses this exact type to know which parts of the screen can ever change. That is also why a view builder with too much in it can end in the message "The compiler is unable to type-check this expression in reasonable time". The cure is to split the view.

**How can a struct change ‹count›?** A struct's own values cannot be changed from inside ‹body›. ‹@State› moves the value out of the struct, to a place that SwiftUI owns. The struct only holds the way to it.` },
    { heading: 'Worked example', html: fm`
The same rules in a slightly bigger view. Read it line by line before you look at the notes.

~~~
struct OrderRow: View {
    let order: Order                                    // given by the parent, never changes here
    var onCancel: () -> Void                            // a block of code to call later

    var body: some View {
        HStack {
            VStack(alignment: .leading) {
                Text(order.customer ?? "Guest")         // may be missing
                if order.isReady {                      // an if inside a view builder
                    Text("Ready on shelf \(order.shelf)")
                        .foregroundStyle(.green)
                }
            }
            Spacer()
            Button("Cancel", role: .destructive) { onCancel() }
        }
    }
}
~~~

- ‹() -> Void› is the type of a block that takes nothing and returns nothing. This is how a child view tells its parent that something happened.
- When ‹order.isReady› is false, the second text is not hidden. It is not there at all.
- ‹.leading›, ‹.green› and ‹.destructive› belong to three different types. Swift finds each one from the place where it stands.

And the code that uses it:

~~~
OrderRow(order: order) { cancel(order) }
~~~` },
    { heading: 'In real tools', html: fm`
- **Option-click** any name in Xcode to see its type and documentation. For ‹let total = 2.4 * 3›, it tells you that ‹total› is a ‹Double›.
- **Command-click** a name and choose "Jump to Definition" to see where it comes from.
- **Swift Playground**, an app for Mac and iPad, runs small pieces of Swift and SwiftUI without a full project.
- If an error message seems to make no sense, comment out half of the ‹body›. The compiler often reports the wrong line in a long view builder.` },
    { heading: 'Common mistakes', html: fm`
- **Putting ‹!› wherever the compiler complains.** Each one is a place where the app can crash.
- **Writing normal steps in a view builder.** A loop with ‹for› does not work there. Use ‹ForEach›.
- **Changing a plain ‹var› of a view.** The compiler answers "Cannot assign to property: 'self' is immutable". The value needs ‹@State›.
- **Putting a comma between views.** Views in a builder are separated by a new line.
- **Expecting a struct to be shared.** If two views each get a copy, a change in one does not reach the other.` },
    { heading: 'Best practices', html: fm`
- Prefer ‹let›. Use ‹var› only for what changes.
- Give missing values an answer with ‹??› or ‹if let›, at the place where you show them.
- When a ‹body› no longer fits on your screen, move a part into its own small view.
- Read modifiers from top to bottom, as a list of steps.` }
  ],
  recap: [
    'Views are structs: small values that SwiftUI makes and compares all the time.',
    'some View means one fixed type that you do not have to write out.',
    'A block after a call is its last argument; in a view builder, each line adds a view.',
    'Words with @ add behaviour; a leading dot is a shortened name.',
    'A ? marks a value that may be missing; ?? gives it a fallback, and ! can crash.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'swf-read', title: 'What am I looking at?',
      instructions: '<p>Sort these pieces of SwiftUI code by the Swift feature they show.</p>',
      buckets: ['Adds behaviour (@)', 'Block after a call', 'Shortened name', 'Value that may be missing'],
      items: [
        { text: '@Environment(Basket.self) private var basket', bucket: 'Adds behaviour (@)', why: '@Environment asks SwiftUI to fetch the value from above.' },
        { text: 'Button("Buy") { buy() }', bucket: 'Block after a call', why: 'The block is the action, the last argument of Button.' },
        { text: 'alignment: .leading', bucket: 'Shortened name', why: 'Short for HorizontalAlignment.leading.' },
        { text: 'var note: String?', bucket: 'Value that may be missing', why: 'The question mark allows nil.' },
        { text: '.task { await loadMenu() }', bucket: 'Block after a call', why: '.task takes a block and runs it when the view appears.' },
        { text: 'order.customer ?? "Guest"', bucket: 'Value that may be missing', why: 'The part after ?? is used when there is no customer.' },
        { text: '.buttonStyle(.borderedProminent)', bucket: 'Shortened name', why: 'The type is known from buttonStyle.' }
      ],
      hint: 'Look at the sign that stands out first: @, { }, a dot or a question mark.' },
    { kind: 'scenario', type: 'choice', id: 'swf-copy', title: 'Struct or class?',
      instructions: '<p>What does this Swift code print?</p><pre><code>struct Basket { var items: [String] = [] }\nvar a = Basket()\nvar b = a\nb.items.append("Bun")\nprint(a.items.count, b.items.count)</code></pre>',
      options: [
        { text: '0 1', why: 'Structs are values: b is a copy, so a is unchanged.' },
        { text: '1 1', why: 'That would be true if Basket were a class.' },
        { text: '0 0', why: 'b did get the bun.' },
        { text: 'It does not compile', why: 'b is a var, so it can be changed.' }
      ],
      answer: 0,
      hint: 'Would it change if "struct" became "class"?' },
    { kind: 'scenario', type: 'choice', id: 'swf-immutable', title: 'Cannot assign to property',
      instructions: '<p>The compiler says <code>Cannot assign to property: \'self\' is immutable</code>. What is the repair?</p><pre><code>struct Stepper3: View {\n    var amount = 1\n\n    var body: some View {\n        Button("Amount: \\(amount)") { amount += 1 }\n    }\n}</code></pre>',
      options: [
        { text: 'Write @State private var amount = 1', why: 'Now SwiftUI keeps the value outside the struct, and redraws when it changes.' },
        { text: 'Change struct to class', why: 'A view has to be a struct in practice, and SwiftUI would still not know about the change.' },
        { text: 'Write let amount = 1', why: 'Then it can never change at all.' },
        { text: 'Remove some from some View', why: 'That has nothing to do with changing values.' }
      ],
      answer: 0,
      hint: 'Who should keep the value while the struct comes and goes?' }
  ],
  quiz: [
    { q: 'Why are SwiftUI views structs?', options: ['They are cheap values that can be made and compared all the time', 'Classes cannot have functions', 'Structs are shared between screens'], answer: 0, explain: 'SwiftUI creates new descriptions at every update.' },
    { q: 'What does some View in "var body: some View" mean?', options: ['One particular view type, known to the compiler', 'Any number of views', 'A view that may be missing'], answer: 0, explain: 'You are only spared from writing the long type.' },
    { q: 'What is the part in curly brackets in Button("Buy") { buy() }?', options: ['The last argument: the code to run on a tap', 'The body of the button\'s class', 'A comment'], answer: 0, explain: 'A block as the last argument may stand after the brackets.' },
    { q: 'What does name ?? "Guest" give when name is nil?', options: ['"Guest"', 'nil', 'A crash'], answer: 0, explain: 'The crash would come from name!.' },
    { q: 'How do you repeat a view for each item inside a VStack?', options: ['ForEach', 'for … in', 'while'], answer: 0, explain: 'A view builder collects views; ForEach is itself a view.' }
  ],
  project: { id: 'swf-project', title: 'Explain a screen of code to a friend', kind: 'decision',
    instructions: '<p>Your friend knows JavaScript, but no Swift. Explain this view to them in plain sentences, line by line.</p><pre><code>struct TipView: View {\n    let tip: String?\n    @State private var isOpen = false\n\n    var body: some View {\n        VStack(alignment: .leading) {\n            Button("Baker\'s tip") { isOpen.toggle() }\n            if isOpen {\n                Text(tip ?? "No tip today")\n                    .font(.callout)\n            }\n        }\n    }\n}</code></pre>',
    prompts: [{ label: 'The two values at the top', rows: 3 }, { label: 'The body, line by line', rows: 5 }, { label: 'What happens on a tap', rows: 3 }],
    checklist: ['tip comes from the parent and may be missing.', 'isOpen is kept by SwiftUI because of @State.', 'The block after Button is the action.', 'The text exists only while isOpen is true.', 'The fallback after ?? is explained.'],
    model: '<p>The parent gives this view a tip, which may be missing, and the view cannot change it. The view also remembers for itself whether it is open; SwiftUI keeps that value and starts it as false. The body is a column, aligned to the left. First comes a button with a title, and a block of code that flips isOpen. If isOpen is true, there is also a text. It shows the tip, or "No tip today" when there is none, in a slightly smaller font. On a tap, the value flips, SwiftUI notices, asks for the body again, and the text appears or disappears.</p>',
    hint: 'Start with who owns each value.' }
});
