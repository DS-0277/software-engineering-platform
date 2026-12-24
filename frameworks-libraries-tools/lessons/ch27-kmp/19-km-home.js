window.LESSONS.push({
  id: 'km-home',
  title: 'At home on each phone',
  summary: 'What makes an app feel foreign on an iPhone or on Android, which differences matter and which do not, how one screen can use different parts for each phone, and what the store and your customers expect.',
  sections: [
    { heading: 'The problem', html: fm`
A first review in the App Store: "Nice bread. But this is an **Android app**." One star.

What did this person see? Perhaps they could not even say it. The title was on the left. The switch had a strange form. A question appeared with two words in the bottom right corner. The back arrow had a tail. Each thing is tiny, and all together they whisper: "not from here".

On Android it happens too, when an app comes from the iPhone.` },
    { heading: 'How it works', html: fm`
Not every difference has the same weight. Sort them into three groups:

<table><tr><th>Group</th><th>Examples</th><th>What to do</th></tr><tr><td>**Habits of the hand**</td><td>Back gesture, scrolling, selecting text, the keyboard, sharing</td><td>Must be right. Compose does most of it for you.</td></tr><tr><td>**Parts of the system**</td><td>Switches, questions, date choice, bars, menus</td><td>Choose those that people see often, and make them fit.</td></tr><tr><td>**Your brand**</td><td>Colours, cards, pictures, the big order button</td><td>The same everywhere. Nobody expects a grey bakery.</td></tr></table>

So the goal is not "looks exactly like Apple's apps". Spotify and Duolingo do not look like that either. The goal is that **nothing surprises the hand**.

For the second group, give your screen neutral names. The screen says ‹HomeSwitch›, and each phone brings its own:

~~~
// commonMain
@Composable expect fun HomeSwitch(on: Boolean, onChange: (Boolean) -> Unit)

// androidMain
@Composable
actual fun HomeSwitch(on: Boolean, onChange: (Boolean) -> Unit) = Switch(on, onChange)

// iosMain: drawn by hand, or a real UISwitch in a UIKitView
~~~` },
    { heading: 'Under the hood', html: fm`
**What does Compose adapt by itself?** On the iPhone, since version 1.8 and later: lists bounce at the end, the back swipe works in navigation, text has Apple's magnifying glass, handles and menu, the keyboard pushes the screen up, taps at the top scroll the list to the start, and VoiceOver, larger text and "Reduce Motion" are respected.

**What stays Material?** All the parts from ‹material3›: buttons, switches, dialogs, text fields, date pickers. They are drawn, so they look the same on every phone.

You have three ways to change this, from cheap to expensive:

1. **Form and colour.** Rounder corners, a centred title, no shadow. Often this is enough.
2. **Draw your own part** in ‹iosMain›, such as the switch on this page. 20 lines, and it follows your theme.
3. **The real part from Apple** in a ‹UIKitView›. Always up to date, also when Apple changes its look. But a window costs a little memory, and it can flicker in fast lists.

**What about the glass?** Real "Liquid Glass" bends what lies behind it. Compose can't do that. This is why the last lesson gave the bars to SwiftUI. An imitation that is almost right looks worse than an honest flat bar.` },
    { heading: 'Worked example', html: fm`
Find the differences. Below is one screen that uses Material on both phones, as most apps start.

1. Look at it as an **iPhone** user. Title, switch, and the question after "Cancel the order".
2. Use the chips to choose ‹HomeBar›, ‹HomeSwitch› and ‹HomeDialog›.
3. Now change the phone to **Android**. The code of the screen is the same, and it looks at home there too.

On Android, ‹HomeSwitch› is just ‹Switch›. This is the whole trick: the screen does not ask "which phone am I?". It only uses a name.` },
    { heading: 'In real tools', html: fm`
- **Look at both at the same time.** Put a simulator and an emulator next to each other, and do the same things on both.
- **Libraries with parts in Apple's style** exist, such as Cupertino and Calf. Check when they were last changed. A library that draws iOS 17 looks old on iOS 27.
- **Ask an iPhone user** to order a bread while you say nothing. Watch the thumb: where does it search, and where does it wait?
- **For your own small differences,** a single value is enough, and no ‹expect› for a whole screen:

~~~
// commonMain
expect val titleInTheMiddle: Boolean

// iosMain                              // androidMain
actual val titleInTheMiddle = true      actual val titleInTheMiddle = false
~~~

**What do the stores want?** Apple rejects apps that feel like a web page or that are broken. A Compose app that works well gets in. Many are in the store, and nobody has to say with which tool an app was made.` },
    { heading: 'Common mistakes', html: fm`
- **‹if (isIos)› in thirty places.** Put the difference behind one name.
- **Copying everything.** Then you write two apps again, only in one language.
- **Android's "back" arrow on the iPhone,** in the wrong form. Use a simple angle ‹‹› there.
- **Questions with the wrong words.** On both phones, buttons say what they do: "Cancel it" and "Keep it", and never "OK" and "Cancel" for cancelling an order.
- **Ripples on the iPhone.** The circle that spreads under a finger belongs to Android. On the iPhone, things get lighter or darker instead.` },
    { heading: 'Best practices', html: fm`
- First the hand, then the eye: gestures and scrolling before colours.
- Make a list of at most ten parts with two versions. The rest is your brand.
- Give these parts one folder and neutral names.
- Decide about bars and tabs early, since they are the hardest to change later.
- Look at the list again each autumn, when new versions of iOS and Android arrive.` }
  ],
  screens: [
    { id: 'home-app', app: 'home', after: 'Worked example', title: 'Live: find the three differences',
      brief: 'One screen, two phones. Tap "Cancel the order" to see the question.',
      knobs: ['os', 'text'],
      tryit: ['Choose all three Home parts, and switch between iPhone and Android.', 'Look into <code>Home.ios.kt</code>. How many lines does Apple\'s switch need?', 'Set the largest text. Does the question on the iPhone still fit?'] }
  ],
  recap: [
    'First the habits of the hand, then the parts of the system. The brand stays the same.',
    'Compose brings the scrolling, the text tools and the gestures of the iPhone.',
    'Material parts look like Material on every phone.',
    'Neutral names such as HomeSwitch keep the screen free of questions about the phone.',
    'A short list of parts with two versions is enough.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'kx-same-or-not', title: 'The same, or different?',
      instructions: '<p>Your team has time for only a few differences. Sort what you see in the bakery app.</p>',
      buckets: ['Fit each phone', 'Keep the same'],
      items: [
        { text: 'The back gesture', bucket: 'Fit each phone', why: 'The hand does it without thinking.' },
        { text: 'The orange order button', bucket: 'Keep the same', why: 'This is your brand. People look for it.' },
        { text: 'The question before something is deleted', bucket: 'Fit each phone', why: 'People see this window in every app of their phone.' },
        { text: 'The cards with the bread pictures', bucket: 'Keep the same', why: 'No system has a rule for bread.' },
        { text: 'Choosing a date for the pick-up', bucket: 'Fit each phone', why: 'Everybody knows the picker of their phone.' },
        { text: 'The little animation when a bun falls into the bag', bucket: 'Keep the same', why: 'A nice idea of your own works everywhere.' }
      ],
      hint: 'Does the hand know this from other apps, or only from yours?' },
    { kind: 'kmp', id: 'kx-home-words', title: 'Small differences behind one name',
      instructions: '<p>The bakery needs two small things that differ between the phones. Put them behind <b>one</b> name, <code>phoneStyle</code>, so that no screen has to ask which phone it is.</p><ul><li>In <code>commonMain</code>: <code>expect val phoneStyle: PhoneStyle</code></li><li>Android: title on the left, back sign <code>←</code>.</li><li>iPhone: title in the middle, back sign <code>‹</code>.</li><li><code>header(title, width)</code> writes the back sign at the start. The title follows after one space, or stands in the middle of the whole line. Use only what <code>phoneStyle</code> says.</li></ul><p>Middle means: <code>(width - title.length) / 2</code> characters stand before the title.</p>',
      starter: fl`
// === commonMain/PhoneStyle.kt ===
data class PhoneStyle(val titleInTheMiddle: Boolean, val back: String)

fun header(title: String, width: Int): String {
    return "← $title"
}
// === androidMain/Android.kt ===

// === iosMain/Ios.kt ===

// === commonMain/Main.kt ===
fun main() {
    println("0123456789012345678901234567")
    println(header("Your bag", 28))
}
`,
      solution: fl`
// === commonMain/PhoneStyle.kt ===
data class PhoneStyle(val titleInTheMiddle: Boolean, val back: String)

expect val phoneStyle: PhoneStyle

fun header(title: String, width: Int): String =
    if (phoneStyle.titleInTheMiddle) phoneStyle.back.padEnd((width - title.length) / 2) + title
    else "\${phoneStyle.back} $title"
// === androidMain/Android.kt ===
actual val phoneStyle = PhoneStyle(titleInTheMiddle = false, back = "←")
// === iosMain/Ios.kt ===
actual val phoneStyle = PhoneStyle(titleInTheMiddle = true, back = "‹")
// === commonMain/Main.kt ===
fun main() {
    println("0123456789012345678901234567")
    println(header("Your bag", 28))
}
`,
      tests: fl`
test("each phone has its own style") { assertEquals(if (thisPhone == "ios") PhoneStyle(true, "‹") else PhoneStyle(false, "←"), phoneStyle) }
test("the header fits the phone") { assertEquals(if (thisPhone == "ios") "‹         Your bag" else "← Your bag", header("Your bag", 28)) }
test("another title") { assertEquals(if (thisPhone == "ios") "‹       Menu" else "← Menu", header("Menu", 20)) }
test("header uses phoneStyle") { assertTrue(Regex("phoneStyle\\s*\\.|with\\(phoneStyle\\)").containsMatchIn(source), "Read the back sign and the place of the title from phoneStyle.") }
`,
      hint: 'padEnd(n) fills a text with spaces until it is n characters long. So phoneStyle.back.padEnd(…) + title puts the title at the right place.' }
  ],
  quiz: [
    { q: 'What matters most for feeling at home?', options: ['Gestures, scrolling and text work as the hand expects', 'All colours are those of Apple', 'The app icon is blue', 'The app is written in Swift'], answer: 0, explain: 'The hand is surprised before the eye.' },
    { q: 'Which of these does Compose NOT adapt on the iPhone by itself?', options: ['The form of a Material switch', 'The bounce at the end of a list', 'The magnifying glass in text', 'The larger text from the settings'], answer: 0, explain: 'Material 3 draws the same switch on each phone.' },
    { q: 'Why HomeSwitch and not if (isIos) in the screen?', options: ['The difference is in one place, and the screen stays simple', 'if is forbidden in Compose', 'It is faster', 'Apple demands it'], answer: 0, explain: 'If something changes, you change one file.' },
    { q: 'What should you do about Liquid Glass bars?', options: ['Leave the bars to SwiftUI, or use an honest flat bar', 'Imitate the glass as well as you can', 'Forbid iOS 26', 'Take a photo of glass'], answer: 0, explain: 'An imitation that is nearly right looks worse than none.' },
    { q: 'Does Apple reject apps because they use Compose?', options: ['No, it looks at how the app works', 'Yes, always', 'Only on Mondays', 'Only if they are free'], answer: 0, explain: 'Many Compose apps are in the App Store.' }
  ],
  project: { id: 'km-home-project', title: 'The list of ten', kind: 'decision',
    instructions: '<p>Take a screen of an Android app, imagine it on an iPhone (or the other way round), and write the list of differences for your team.</p>',
    prompts: [{ label: 'Up to ten parts that should differ, with the way for each (form, drawn, real part)', rows: 7 }, { label: 'What stays the same on purpose?', rows: 3 }, { label: 'How do you test it with a real person?', rows: 3 }],
    checklist: ['No more than ten parts.', 'Each part has a neutral name.', 'The brand is on the second list.', 'A person who uses the other phone every day is part of the test.'],
    model: '<p><b>Different:</b> 1. HomeBar (form: title in the middle). 2. HomeSwitch (drawn). 3. HomeQuestion (drawn). 4. HomeDatePicker (the real UIDatePicker). 5. HomeBackSign (form). 6. No ripple on the iPhone (form). 7. HomeShare (the real share sheet).</p><p><b>Same:</b> cards, order button, colours, pictures, the font of the shop.</p><p><b>Test:</b> my sister has an iPhone. She orders two breads for Saturday, cancels, and sends the link to a friend. I write down each moment in which her thumb waits.</p>',
    hint: 'Think of what appears in every app of that phone.' }
});
