window.LESSONS.push({
  id: 'km-moving',
  title: 'Moving two real apps to shared code',
  summary: 'From two finished apps to one shared core, without a big bang: what to move first, how to find out which phone is right, how to replace Android-only libraries, how the two teams work together, and when to stop.',
  sections: [
    { heading: 'The problem', html: fm`
Most people who learn Kotlin Multiplatform do not start with an empty folder. They have **two apps**, five years old, with 300,000 customers and with rules that nobody has written down.

The dream: "We stop for six months and write it new, properly." This has gone wrong in many companies. Nothing new comes for half a year, the old mistakes are gone and new ones have come, and in the end one of the two teams leaves.

The other way is slower on paper and faster in life: **one small piece at a time**, and both apps are released every two weeks as always.` },
    { heading: 'How it works', html: fm`
Move from the inside to the outside. First what has no friends:

<table><tr><th>Step</th><th>What moves</th><th>Why now?</th></tr><tr><td>1</td><td>One rule with its tests</td><td>No library is needed. You learn the tools and nothing can break badly.</td></tr><tr><td>2</td><td>Models and JSON</td><td>Both apps should mean the same with "order".</td></tr><tr><td>3</td><td>The requests to the server</td><td>Ktor replaces Retrofit and URLSession, one address after the other.</td></tr><tr><td>4</td><td>Saved data</td><td>Harder, because customers already have data on their phones.</td></tr><tr><td>5</td><td>ViewModels</td><td>Only where both screens really do the same.</td></tr><tr><td>6</td><td>New screens in Compose</td><td>New ones, and not the old ones that work.</td></tr></table>

**After every step you may stop,** and you have won something. This is the difference to the big bang.

**Android usually gives, and the iPhone receives.** The Android code is already Kotlin, so it moves into the shared module. For Android nearly nothing changes. The iPhone app gets a new library, and replaces its own code with it.` },
    { heading: 'Under the hood', html: fm`
**Which phone is right?** This is the moment that surprises every team. You put the two versions of a rule next to each other, and they differ. Android rounds up, the iPhone rounds down. Nobody knew.

So do not translate. First write down what each app does **today**, as tests with real numbers. Such tests describe the present, right or wrong. Then somebody from the business decides which one is right. And only then do you write the shared rule.

**Is a file ready to move?** Look at its imports. They tell you nearly everything:

<table><tr><th>Import</th><th>What to do</th></tr><tr><td>‹kotlin.*›, ‹kotlinx.*›</td><td>Move it as it is</td></tr><tr><td>‹java.time›, ‹java.util.UUID›, ‹java.math.BigDecimal›</td><td>kotlinx-datetime, ‹kotlin.uuid.Uuid›, whole cents</td></tr><tr><td>‹retrofit2›, ‹com.google.gson›, ‹com.squareup.moshi›</td><td>Ktor and kotlinx.serialization</td></tr><tr><td>‹androidx.room›, ‹androidx.datastore›, ‹androidx.lifecycle›</td><td>Stay. For Room, use version 3 with its new package name.</td></tr><tr><td>‹dagger.hilt›, ‹javax.inject›</td><td>Koin or Metro, or a normal constructor</td></tr><tr><td>‹io.reactivex›, ‹LiveData›</td><td>Coroutines and Flow. Do this first, while the code is still in the Android app.</td></tr><tr><td>‹android.*›</td><td>Hide it behind an interface</td></tr></table>

**The trick with the old data.** The iPhone app has its orders in Core Data. The shared database starts empty. So Swift reads the old ones once, hands them to the shared code, and only when they have arrived is the old store deleted, some versions later.` },
    { heading: 'Worked example', html: fm`
**One rule in one week.** The delivery fee:

1. **Monday:** both teams write down what their app does, in ten examples. Three of them differ.
2. **Tuesday:** the owner of the bakery decides. "From exactly €30 on it is free."
3. **Wednesday:** ‹deliveryFee()› and its tests go into the shared module. The ten examples become tests.
4. **Thursday:** Android uses the function. The old one is deleted on the same day.
5. **Friday:** the iPhone app gets the framework and uses the function too, behind a switch that can be turned off from the server.
6. **The next release:** the shared rule runs with 5 % of the customers, then with all of them. Then the switch and the old Swift code are deleted.

It is only one function. But the framework, CI, the crash reports and the way of working together are there now. The second function takes a day.` },
    { heading: 'In real tools', html: fm`
- **An old Android project** gets a new module with ‹com.android.kotlin.multiplatform.library›. The rest of the project stays as it is.
- **Room** has an official guide for the way to version 3. The file with the data stays the same.
- **For the iPhone,** start with the [[#km-apple|finished package]] if the team does not want Gradle. Later you can bring the repositories together.
- **An AI assistant** is good at this work: "Turn this Retrofit interface into a Ktor class, and keep the names." Give it the tests first, and let it change until they are green. But let people decide about the rules.
- **Who has done it?** Forbes, McDonald's, Philips and Cash App started small and with logic, and they talk about it on the [Kotlin website](https://kotlinlang.org/case-studies/).` },
    { heading: 'Common mistakes', html: fm`
- **Starting with the biggest problem.** Start with the smallest, and learn there.
- **Keeping both versions for a year.** Then you repair everything three times. A piece has moved only when the old code is deleted.
- **The Android team decides everything.** If the iPhone people feel that something is done to them, the project is over, however good the code is.
- **Moving screens that work.** Nobody gets anything from it. Share new ones.
- **No way back.** Without a switch, a mistake in the shared rule means waiting for a review in the store.` },
    { heading: 'Best practices', html: fm`
- Every step is small enough for one release, and useful by itself.
- Both teams review shared code. Let an iPhone developer write Kotlin in the first month.
- Count something: rules that exist only once, mistakes that appear on only one phone, days for a new feature.
- Decide in the beginning what will **not** be shared, and write it down.
- It is fine to stop after step three. Many good apps do.` }
  ],
  recap: [
    'Move one piece at a time, from rules to screens, and release as always.',
    'First write down what both apps do today. Then somebody decides who is right.',
    'The imports of a file tell you how ready it is.',
    'A piece has moved only when the old code is deleted.',
    'The iPhone team must want it too.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-move-rule', title: 'Two old rules, one new one',
      instructions: '<p>Here are the two old rules, copied from the apps. The owner has decided:</p><ul><li>Free from exactly €30.00 on. (The iPhone was right.)</li><li>Below that, €2.50. For members €1.50. (Only Android knew members.)</li><li>An empty bag costs nothing. (Only the iPhone knew this.)</li><li>Nobody gets money back: negative amounts count as empty.</li></ul><p>Write <code>deliveryFee(cents, member)</code> in <code>commonMain</code>, let both phones use it in <code>oldFee</code>\'s place, and delete the old rules.</p>',
      starter: fl`
// === commonMain/Delivery.kt ===
fun deliveryFee(cents: Int, member: Boolean): Int {
    TODO("The one rule for both phones")
}

expect fun feeOnThisPhone(cents: Int, member: Boolean): Int
// === androidMain/Fee.kt ===
fun oldFee(total: Double, member: Boolean): Double =
    if (total > 30.00) 0.0 else if (member) 1.50 else 2.50

actual fun feeOnThisPhone(cents: Int, member: Boolean): Int =
    (oldFee(cents / 100.0, member) * 100).toInt()
// === iosMain/Fee.kt ===
// was Swift: guard total > 0 else { return 0 }; return total >= 30 ? 0 : 2.5
fun oldFee(total: Double): Double = if (total <= 0) 0.0 else if (total >= 30) 0.0 else 2.5

actual fun feeOnThisPhone(cents: Int, member: Boolean): Int =
    (oldFee(cents / 100.0) * 100).toInt()
// === commonMain/Main.kt ===
fun main() {
    for ((cents, member) in listOf(0 to false, 2000 to false, 2000 to true, 3000 to false))
        println("$cents, member $member: \${feeOnThisPhone(cents, member)}")
}
`,
      solution: fl`
// === commonMain/Delivery.kt ===
fun deliveryFee(cents: Int, member: Boolean): Int = when {
    cents <= 0 -> 0
    cents >= 3000 -> 0
    member -> 150
    else -> 250
}

expect fun feeOnThisPhone(cents: Int, member: Boolean): Int
// === androidMain/Fee.kt ===
actual fun feeOnThisPhone(cents: Int, member: Boolean): Int = deliveryFee(cents, member)
// === iosMain/Fee.kt ===
actual fun feeOnThisPhone(cents: Int, member: Boolean): Int = deliveryFee(cents, member)
// === commonMain/Main.kt ===
fun main() {
    for ((cents, member) in listOf(0 to false, 2000 to false, 2000 to true, 3000 to false))
        println("$cents, member $member: \${feeOnThisPhone(cents, member)}")
}
`,
      tests: fl`
test("free from exactly €30 on") { assertEquals(0, feeOnThisPhone(3000, false)); assertEquals(250, feeOnThisPhone(2999, false)) }
test("members pay less") { assertEquals(150, feeOnThisPhone(1000, true)); assertEquals(0, feeOnThisPhone(3000, true)) }
test("an empty bag") { assertEquals(0, feeOnThisPhone(0, false)); assertEquals(0, feeOnThisPhone(0, true)) }
test("less than nothing") { assertEquals(0, feeOnThisPhone(-500, false)) }
test("the shared rule says the same") { for (c in -100..3100 step 50) for (m in listOf(true, false)) assertEquals(deliveryFee(c, m), feeOnThisPhone(c, m)) }
test("the old rules are gone") { assertTrue(!source.contains("oldFee"), "Delete the old rules. Otherwise, somebody will use them again.") }
`,
      hint: 'Write the four sentences of the owner as four lines of a when. Then both actual functions are one line long.' },
    { kind: 'scenario', type: 'sort', id: 'kx-ready-to-move', title: 'What moves first?',
      instructions: '<p>You look at six files of the Android app. How ready are they for the shared module?</p>',
      buckets: ['Move it now', 'Change something first', 'Leave it where it is'],
      items: [
        { text: 'BagRules.kt, imports only kotlin.math', bucket: 'Move it now', why: 'It has no friends outside of Kotlin.' },
        { text: 'MenuApi.kt with Retrofit', bucket: 'Change something first', why: 'Write it with Ktor, one address after the other.' },
        { text: 'OrderWidget.kt with Glance', bucket: 'Leave it where it is', why: 'Widgets are native on each phone.' },
        { text: 'OpeningHours.kt with java.time.LocalTime', bucket: 'Change something first', why: 'kotlinx-datetime has a LocalTime too, so it is quickly done.' },
        { text: 'Order.kt, a data class with @Serializable', bucket: 'Move it now', why: 'kotlinx.serialization works in shared code.' },
        { text: 'The checkout screen, polished for four years', bucket: 'Leave it where it is', why: 'It works, and it earns the money. Share new screens.' }
      ],
      hint: 'Look at the imports, and ask who would profit.' }
  ],
  quiz: [
    { q: 'What is a good first piece to move?', options: ['A small rule with tests', 'The checkout screen', 'The database with all customers', 'Everything at once'], answer: 0, explain: 'You learn the way with little risk.' },
    { q: 'The two apps calculate the same thing differently. What do you do first?', options: ['Write down what both do, and let the business decide', 'Take Android, because it is Kotlin', 'Take the average', 'Say nothing'], answer: 0, explain: 'Which one is right is not a question for the compiler.' },
    { q: 'When has a piece really moved?', options: ['When the old code is deleted in both apps', 'When it builds', 'When the pull request is open', 'When Android uses it'], answer: 0, explain: 'Until then there are three versions, not one.' },
    { q: 'Which import can stay when a file moves to commonMain?', options: ['kotlinx.coroutines.flow.Flow', 'retrofit2.http.GET', 'java.time.LocalDate', 'dagger.hilt.android.AndroidEntryPoint'], answer: 0, explain: 'Coroutines and Flow work on all platforms.' },
    { q: 'What do you do with the old orders in Core Data?', options: ['Swift reads them once and hands them to the shared database', 'Delete them', 'Ask the customers to order again', 'Copy the file and rename it'], answer: 0, explain: 'Delete the old store only when everything has arrived.' }
  ],
  project: { id: 'km-moving-project', title: 'The first ninety days', kind: 'decision',
    instructions: '<p>Two apps, two teams of three people each, a release every two weeks. Plan the first ninety days, so that both teams would like to go on afterwards.</p>',
    prompts: [{ label: 'What moves in month one, two and three?', rows: 6 }, { label: 'What does the iPhone team get out of it, already in the first month?', rows: 3 }, { label: 'By which numbers do you decide on day 90 to go on or to stop?', rows: 3 }],
    checklist: ['Month one contains only something small.', 'The releases go on as always.', 'There is a switch to turn each new piece off.', 'Stopping is a possible result.'],
    model: '<p><b>Month 1:</b> the module, CI for both phones, crash reports with Kotlin names, and the delivery fee. <b>Month 2:</b> models, opening hours and the prices. <b>Month 3:</b> the requests of the menu with Ktor, and one new screen, "Recipes", in Compose.</p><p><b>For the iPhone team:</b> the opening hours have been wrong on holidays since spring. The shared version repairs this. Lena from the iPhone team writes it, together with Tom.</p><p><b>Numbers:</b> at least five rules exist only once. No more crashes than before. The iPhone app starts no slower than 0.1 seconds. All six people vote. If four say no, we stop, and keep the rules.</p>',
    hint: 'What would you like to be able to say on day 30, if somebody asks what has changed?' }
});
