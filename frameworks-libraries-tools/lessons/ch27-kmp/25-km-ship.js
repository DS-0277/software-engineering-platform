window.LESSONS.push({
  id: 'km-ship',
  title: 'Two stores, one project: the bakery app',
  summary: 'The last step and the chapter project: versions, signing and secrets, one pipeline for two stores, releasing in steps, crash reports from shared code, keeping up with new versions, and a complete bakery app that runs on this page.',
  sections: [
    { heading: 'The problem', html: fm`
The app is finished on two computers. But customers do not have your computer. Two stores with two sets of rules stand between you and them, with certificates, reviews, pictures and forms.

You know the details of each store from [[#iosship|lesson 22.24]] and [[#androidship|lesson 23.26]]. Here is the question that only a shared project has: **how do both apps leave the house together**, with the same rules inside, and what do you do if only one of them has a problem?` },
    { heading: 'How it works', html: fm`
For the stores, Kotlin Multiplatform does not exist. They get two quite normal files:

<table><tr><th></th><th>Google Play</th><th>App Store</th></tr><tr><td>The file</td><td>An Android App Bundle, ‹.aab›</td><td>An archive, ‹.ipa›</td></tr><tr><td>Made by</td><td>‹./gradlew :androidApp:bundleRelease›</td><td>Xcode or ‹xcodebuild archive›, which starts Gradle by itself</td></tr><tr><td>Signed with</td><td>Your upload key</td><td>A certificate and a profile by Apple</td></tr><tr><td>Try it first with</td><td>Internal testing</td><td>TestFlight</td></tr><tr><td>Release in steps</td><td>5 %, 20 %, 100 %, as you like</td><td>Phased release, over seven days</td></tr></table>

**One version for both.** Write it in one place, for example in ‹gradle.properties›, and let CI pass it on to Xcode:

~~~
# gradle.properties
bakery.version=2.4.0
~~~

A customer writes "I have 2.4.0", and you know exactly which shared rules are inside, on both phones.` },
    { heading: 'Under the hood', html: fm`
**What happens when Xcode makes the archive?** The build phase "Run Script" calls Gradle. Gradle builds the shared module as a **release** framework for real iPhones. Then Xcode puts it into the app, signs everything and packs it. If the script is missing or the "User Script Sandboxing" is on, it ends here.

**A crash in shared code** should have readable names in both reports:

- **Android:** R8 makes names short. Upload its ‹mapping.txt›. With an app bundle this happens by itself.
- **iPhone:** upload the "dSYM" files of the app **and** of the shared framework. If the framework is static (‹isStatic = true›), its part is already inside of the app's file.

**An emergency on one phone.** The shared rule is wrong. On Android you stop the release and have a repaired version out in some hours. On the iPhone, a review comes first. So shared rules that can cost money should have a **switch on the server**. Then you can turn off the new rule on both phones in one minute.

**Private things.** Keys for signing do not belong into Git, and secrets do not belong into the app at all. Everybody can open an app and read them. A key for a service that costs money stays on your server.` },
    { heading: 'Worked example', html: fm`
Here is the whole bakery, as a small but real app: rules, a repository, a ViewModel, typed routes, texts in three languages, a theme for day and night. It is built from the pieces of this chapter, and the same code was compiled for Android, for the iPhone and for this page.

Go through the files from top to bottom:

1. ‹domain/Bag.kt› knows nobody. You could test it on a train.
2. ‹data/MenuRepository.kt› plays the server.
3. ‹ui/BakeryViewModel.kt› describes the screens without drawing.
4. ‹ui/App.kt› connects everything.

Then take the connection away and tap "Try again". Order something. Turn the phone to German and to dark. And change the rule for the discount: one line, and both phones obey.` },
    { heading: 'In real tools', html: fm`
**A pipeline for both,** with GitHub Actions:

~~~
jobs:
  check:
    runs-on: ubuntu-latest        # quick and cheap
    steps:
      - run: ./gradlew :shared:testAndroidHostTest lint
  iphone:
    runs-on: macos-latest         # only a Mac can do this
    steps:
      - run: ./gradlew :shared:iosSimulatorArm64Test
      - run: xcodebuild archive -scheme iosApp …
  android:
    runs-on: ubuntu-latest
    steps:
      - run: ./gradlew :androidApp:bundleRelease
~~~

**fastlane** uploads to both stores, with pictures and texts.

**Can you change the app without the stores?** Not the code. For Kotlin Multiplatform there is nothing like the updates over the air that you know from [[#rn-libraries|React Native]]. Contents, texts and switches may come from your server.

**Keeping up.** Kotlin has a big version about every half a year, and Compose Multiplatform every few months. Update both together, in an own pull request, and look first if your libraries and plugins are ready. JetBrains has a list of which versions fit together.` },
    { heading: 'Common mistakes', html: fm`
- **Releasing both on Friday afternoon.**
- **A debug framework in the store,** because the script always builds "Debug". Look at the size.
- **Different versions of the shared code** in the two apps, and nobody knows which one is where.
- **Only the Android crash report is readable.** Try it once: make the app crash on purpose in TestFlight, and look at the report.
- **Promising the same day.** Apple's review can take longer. Announce news when both are out.` },
    { heading: 'Best practices', html: fm`
- One version number, one list of changes, one tag in Git for both apps.
- Release Android to a small part first. If the shared rules have a mistake, you see it there, before the iPhone gets it.
- New rules get a switch. After a month, delete the switch.
- Go through the way of a customer on two real phones before each release, by hand.
- Celebrate. Two apps left the house with one core, and that was the goal of this chapter.` }
  ],
  screens: [
    { id: 'bakery-app', app: 'bakery', after: 'Worked example', title: 'Live: the whole bakery',
      brief: 'The chapter project. One app, six files, three languages.',
      knobs: ['dark', 'text', 'lang', 'offline', 'back'],
      tryit: ['Put six buns into the bag, with each of the rules for the discount.', 'Choose "Out of reach", then "Works", and tap on Try again. Which file is responsible for each picture that you see?', 'Order something, and press Back. Why do you not get into the empty bag?', 'Build it for yourself: make a project at kmp.jetbrains.com and copy the files into it.'] }
  ],
  recap: [
    'The stores get two normal files. Kotlin Multiplatform is invisible to them.',
    'One version number tells you which shared rules are inside.',
    'Crash reports need the files with the names, for both phones.',
    'A switch on the server is quicker than any review.',
    'Release in steps, Android first, and update your tools regularly.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-switch', title: 'A switch for the new rule',
      instructions: '<p>The new discount goes to customers in steps. Write <code>Rollout</code>, which both apps use.</p><ul><li><code>isOn(feature, customer)</code> is true if the customer belongs to the part of all customers that the server allows, in percent.</li><li>The same customer always gets the same answer, on both phones. Use <code>bucket(feature, customer)</code>, which gives a number from 0 to 99.</li><li>If the part grows from 5 to 20 percent, everybody who had it keeps it.</li><li>A feature that the server does not know is off. 0 means nobody, and 100 means everybody.</li><li><code>minVersion</code>: a customer with an older app does not get the feature. Compare versions as numbers, so <code>2.10.0</code> is newer than <code>2.9.1</code>.</li></ul>',
      starter: fl`
// === commonMain/Rollout.kt ===
data class Switch(val percent: Int, val minVersion: String = "0.0.0")

// The same number on every phone, because we calculate it ourselves
fun bucket(feature: String, customer: String): Int =
    "$feature:$customer".fold(7) { sum, c -> (sum * 31 + c.code) % 9973 } % 100

fun isOlder(version: String, than: String): Boolean {
    return version < than
}

class Rollout(private val appVersion: String, private val switches: Map<String, Switch>) {
    fun isOn(feature: String, customer: String): Boolean {
        return true
    }
}
// === commonMain/Main.kt ===
fun main() {
    val rollout = Rollout("2.10.0", mapOf("discount" to Switch(20, minVersion = "2.9.0")))
    val lucky = (1..1000).count { rollout.isOn("discount", "customer-$it") }
    println("$lucky of 1000 customers get the discount")
}
`,
      solution: fl`
// === commonMain/Rollout.kt ===
data class Switch(val percent: Int, val minVersion: String = "0.0.0")

// The same number on every phone, because we calculate it ourselves
fun bucket(feature: String, customer: String): Int =
    "$feature:$customer".fold(7) { sum, c -> (sum * 31 + c.code) % 9973 } % 100

fun isOlder(version: String, than: String): Boolean {
    val a = version.split('.').map { it.toInt() }
    val b = than.split('.').map { it.toInt() }
    for (i in 0 until maxOf(a.size, b.size)) {
        val left = a.getOrElse(i) { 0 }
        val right = b.getOrElse(i) { 0 }
        if (left != right) return left < right
    }
    return false
}

class Rollout(private val appVersion: String, private val switches: Map<String, Switch>) {
    fun isOn(feature: String, customer: String): Boolean {
        val switch = switches[feature] ?: return false
        if (isOlder(appVersion, switch.minVersion)) return false
        return bucket(feature, customer) < switch.percent
    }
}
// === commonMain/Main.kt ===
fun main() {
    val rollout = Rollout("2.10.0", mapOf("discount" to Switch(20, minVersion = "2.9.0")))
    val lucky = (1..1000).count { rollout.isOn("discount", "customer-$it") }
    println("$lucky of 1000 customers get the discount")
}
`,
      tests: fl`
val people = (1..1000).map { "customer-$it" }
fun part(p: Int) = Rollout("2.0.0", mapOf("x" to Switch(p))).let { r -> people.filter { r.isOn("x", it) } }
test("nobody and everybody") { assertEquals(0, part(0).size); assertEquals(1000, part(100).size) }
test("about a fifth") { assertTrue(part(20).size in 140..260, "\${part(20).size} of 1000 with 20 percent") }
test("who has it keeps it") { assertTrue(part(20).containsAll(part(5))) }
test("an unknown feature is off") { assertFalse(Rollout("2.0.0", emptyMap()).isOn("x", "a")) }
test("2.10 is newer than 2.9") { assertFalse(isOlder("2.10.0", "2.9.1")); assertTrue(isOlder("2.9.1", "2.10.0")); assertFalse(isOlder("2.4.0", "2.4.0")); assertTrue(isOlder("2.4", "2.4.1")) }
test("old apps do not get it") { assertFalse(Rollout("2.3.9", mapOf("x" to Switch(100, "2.4.0"))).isOn("x", "a")); assertTrue(Rollout("2.4.0", mapOf("x" to Switch(100, "2.4.0"))).isOn("x", "a")) }
`,
      hint: 'bucket(…) < percent gives exactly the right part. For versions: split(\'.\'), turn the parts into numbers, and compare from left to right.' },
    { kind: 'scenario', type: 'order', id: 'kx-release-day', title: 'Release day',
      instructions: '<p>Version 2.4.0 has a new shared rule for the discount. Put the steps into a good order.</p>',
      items: ['Run all tests, also in the iPhone simulator', 'Set the version and the tag 2.4.0', 'Give both apps to testers, with TestFlight and internal testing', 'Send the iPhone app to the review, and release Android to 5 %', 'Look at crashes and orders for a day', 'Release both to all customers', 'Turn on the new rule on the server, step by step', 'After a month, delete the switch and the old rule'],
      hint: 'First prove it, then let a few people try it, then all. The rule itself comes after the apps.' }
  ],
  quiz: [
    { q: 'What do the stores get from a Kotlin Multiplatform project?', options: ['Two normal files, one .aab and one archive from Xcode', 'One file for both', 'The Kotlin source code', 'A link to GitHub'], answer: 0, explain: 'Nobody there sees with which tool it was made.' },
    { q: 'A shared rule is wrong in both released apps. What is the quickest help?', options: ['A switch on the server that turns the rule off', 'A new review by Apple', 'Asking customers to uninstall', 'Waiting for the next version'], answer: 0, explain: 'It works on both phones at once.' },
    { q: 'Why does it help to release Android first to a few customers?', options: ['The shared rules are tried there before the iPhone gets them', 'Android customers are less important', 'Google demands it', 'It is cheaper'], answer: 0, explain: 'And on Google Play you can stop at any moment.' },
    { q: 'What do you need for readable crash reports from the iPhone?', options: ['The dSYM files of the app and of the shared framework', 'The source code in the app', 'A debug build in the store', 'mapping.txt'], answer: 0, explain: 'mapping.txt is for Android.' },
    { q: 'Can you change Kotlin code in a released app without the store?', options: ['No, but contents and switches can come from the server', 'Yes, over the air', 'Yes, with TestFlight', 'Only on Sundays'], answer: 0, explain: 'Kotlin becomes machine code, and that has to go through the store.' }
  ],
  project: { id: 'km-ship-project', title: 'Chapter project: your own two-phone app', kind: 'decision',
    instructions: '<p>The bakery is yours now. Extend it, or plan an app of your own with the same skeleton. If you have a Mac, build it at the same time. If not, the plan alone is worth a lot.</p>',
    prompts: [{ label: 'What does the app do, and for whom? Three sentences', rows: 3 }, { label: 'Which parts are shared, which are native? For each native part one reason', rows: 6 }, { label: 'The first three screens with their states', rows: 6 }, { label: 'The way to both stores, from the last commit to all customers', rows: 5 }],
    checklist: ['Domain knows nobody.', 'Every screen has loading, empty, full and failed.', 'There are tests for the rules, and they run for both phones.', 'Widgets, camera and bars have been thought of.', 'There is a switch for the riskiest rule.'],
    model: '<p><b>The app:</b> "Second Loaf" sells the bread of yesterday for half the price. Customers see after 5 pm what is left, and reserve it. It helps people with little money, and nothing is thrown away.</p><p><b>Shared:</b> prices, reservations, server, database, ViewModels, and all screens except two. <b>Native:</b> the map (Apple\'s and Google\'s are better), the widget "What is left today?" (only native is possible), and on the iPhone the tab bar (glass).</p><p><b>Screens:</b> Leftovers (loading, nothing left today, list, no connection). Reservation (choosing, sending, reserved until 7 pm, too late). My loaves (empty, list, saved copy from yesterday).</p><p><b>Way:</b> tests on both, tag 1.0.0, TestFlight and internal testing with the ten people of the bakery for a week, Android to 10 %, review by Apple, both to 100 % on a Tuesday. The rule "half price" has a switch.</p>',
    hint: 'Choose something so small that it could be finished in a month.' }
});
(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'Kotlin Multiplatform: which line may stand in commonMain?', options: ['import kotlinx.datetime.LocalDate', 'import java.time.LocalDate', 'import platform.UIKit.UIDevice'], answer: 0, explain: 'Shared code may only use what exists on every target.' },
  { q: 'Kotlin Multiplatform: the build says that an expect declaration has no actual. What is missing?', options: ['The second half in the folder of one platform', 'A test', 'The internet permission'], answer: 0, explain: 'Every platform has to bring its own version of the function.' },
  { q: 'Kotlin Multiplatform: a shared Kotlin function throws, without @Throws, and Swift calls it. What happens?', options: ['The iPhone app ends', 'Swift catches it with do and catch', 'It returns nil'], answer: 0, explain: 'Announce errors with @Throws, or return a state.' },
  { q: 'Kotlin Multiplatform: a SwiftUI screen uses a shared ViewModel. Who ends its work when the screen is gone?', options: ['An owner that you write and that clears it', 'SwiftUI by itself', 'The garbage collector'], answer: 0, explain: 'SwiftUI does not know the ViewModel class. Without an owner, its coroutines go on.' },
  { q: 'Kotlin Multiplatform: why does a ring between a Swift and a Kotlin object stay in memory?', options: ['Swift counts, Kotlin collects, and each sees only its half', 'Kotlin never frees memory', 'The iPhone has no garbage'], answer: 0, explain: 'Open the ring with weak, or let go in close().' },
  { q: 'Compose Multiplatform: how does a shared button get onto the iPhone?', options: ['Compose draws it itself with Skia', 'It becomes a UIButton', 'It becomes a SwiftUI Button'], answer: 0, explain: 'So it looks the same on each phone, until you give it another form.' },
  { q: 'Compose Multiplatform: a shared page needs Apple\'s map. The best way:', options: ['UIKitView with the native map', 'Drawing a map in Compose', 'A screenshot of a map'], answer: 0, explain: 'Values go in, and events come out.' },
  { q: 'Compose Multiplatform: a link opens a bread deep in the app. Which back stack is right?', options: ['Menu, Detail', 'Detail', 'Detail, Menu'], answer: 0, explain: 'So that back leads to the menu.' },
  { q: 'Kotlin Multiplatform: a shared test compares the text of an exception. Android is green, the iPhone is red. Why?', options: ['The texts come from different standard libraries', 'The iPhone is slower', 'Tests do not work on the iPhone'], answer: 0, explain: 'Check the kind of the exception, and not its text.' },
  { q: 'Kotlin Multiplatform: two finished apps should share code. What moves first?', options: ['A small rule with tests', 'The checkout screen', 'Everything in one release'], answer: 0, explain: 'You learn the way with little risk, and both apps are released as always.' }
);
