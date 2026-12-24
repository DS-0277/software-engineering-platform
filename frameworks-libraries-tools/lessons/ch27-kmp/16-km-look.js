window.LESSONS.push({
  id: 'km-look',
  title: 'Pictures, texts and themes for everyone',
  summary: 'Resources in shared code: pictures, translated texts, fonts and files with Res. A theme with light and dark colours, pictures from the internet with Coil, large text, and an app that VoiceOver and TalkBack can read.',
  sections: [
    { heading: 'The problem', html: fm`
A bakery without pictures is a price list. So you need pictures, and texts in English, German and French, and the font of the shop, and colours that work at night too.

On Android these things lie in ‹res›, on the iPhone in an asset catalogue and a string catalogue. If you had to keep both, you would add every new text twice and forget one of them.` },
    { heading: 'How it works', html: fm`
In a shared module there is **one** folder, next to ‹kotlin›:

~~~
shared/src/commonMain/composeResources/
    drawable/          plum_tart.xml, oven.webp
    drawable-dark/     oven.webp
    values/            strings.xml
    values-de/         strings.xml
    font/              Lora.ttf
    files/             menu.json
~~~

Gradle reads this folder and writes a Kotlin object with the name ‹Res›. If you misspell a name, the build stops, and not the app:

~~~
Image(painterResource(Res.drawable.plum_tart), contentDescription = null)
Text(stringResource(Res.string.menu_title))
Text(stringResource(Res.string.hello, name))               // "Hello, %1$s!"
Text(pluralStringResource(Res.plurals.pieces, n, n))       // 1 piece, 2 pieces
val menu = Res.readBytes("files/menu.json")                // in a coroutine
~~~

The endings of the folders choose for you: ‹-de› for the language, ‹-dark› for dark mode, ‹-xxhdpi› for sharp screens.

**The theme** is the ‹MaterialTheme› that you know from [[#an-look|lesson 23.12]]. ‹isSystemInDarkTheme()› works on every platform.` },
    { heading: 'Under the hood', html: fm`
**Which picture formats?** PNG, JPEG and WebP work everywhere. For drawings, take Android's **vector XML**. It works on all platforms too, stays sharp and is tiny. SVG files work everywhere except on Android, so convert them.

**Where do the files end up?** In the Android package, inside the iPhone app, inside the desktop program. On the web they are loaded one by one, so a picture may appear a moment later there.

**The iPhone has to know your languages.** Compose finds the German text by itself. But the App Store and the settings of the iPhone look into ‹Info.plist›. Write the languages there, under ‹CFBundleLocalizations›. If you forget it, the iPhone may think that your app speaks English only, and then it does.

**What about colours from the wallpaper?** ‹dynamicLightColorScheme› exists only on Android. If you want it, hide it behind an ‹expect› function that gives your normal colours on all others.

**Reading aloud.** Compose keeps a second picture of the screen, only with meanings: "button, Add, Rye bread". TalkBack on Android and VoiceOver on the iPhone both read this one. If you write a good ‹contentDescription›, it counts twice. And ‹null› is right for a picture whose name stands next to it, because hearing "Rye bread, Rye bread" is annoying.` },
    { heading: 'Worked example', html: fm`
The menu with a theme and with pictures. Try all the buttons under the phone, one after another: dark mode, large text, German, right to left.

Two of the switches in the code contain mistakes that happen in real apps. Find them: which one breaks the night, and which one stays English in every language?` },
    { heading: 'In real tools', html: fm`
**Pictures from the internet** come with **Coil**, the same library as on Android:

~~~
commonMain.dependencies {
    implementation("io.coil-kt.coil3:coil-compose:3.7.0")
    implementation("io.coil-kt.coil3:coil-network-ktor3:3.7.0")
}

AsyncImage(
    model = "https://example.com/buns/\${bun.id}.webp",
    contentDescription = bun.name,
    placeholder = painterResource(Res.drawable.bun_grey),
    error = painterResource(Res.drawable.bun_grey),
)
~~~

It loads with the [[#km-ktor|Ktor]] engine that you already have, and remembers pictures in memory and on the disk.

- **Resources in a library module** are ‹internal› at first. ‹compose.resources { publicResClass = true }› makes them visible for others.
- **SwiftUI screens and the same texts:** ‹getString(Res.string.menu_title)› is a ‹suspend› function that you can call in shared code, and pass the finished text to Swift.
- **Translators** can work with ‹strings.xml›. All the usual services understand this format.` },
    { heading: 'Common mistakes', html: fm`
- **Text in the code:** ‹Text("Today's menu")›. It works, until somebody has a German phone.
- **Putting sentences together:** ‹stringResource(…) + " " + n›. In other languages the order is different. Use ‹%1$d› in the text.
- **Colours without a theme.** ‹Color.White› as a background is a lamp in the face at night.
- **‹contentDescription = "Image"›.** Nobody is helped by this. Say what it shows, or say ‹null›.
- **Forgetting ‹Info.plist›** and wondering why only the iPhone does not speak German.` },
    { heading: 'Best practices', html: fm`
- Name texts after their place and job: ‹bag_order_button›, not ‹text7›.
- Try each screen with the largest text, in dark mode and in German. German words are long, and find weak layouts.
- Keep all colours in one file, and use the names of the theme everywhere else.
- Convert drawings to vector XML, and photos to WebP.
- Turn on VoiceOver once a month, close your eyes, and order a bread.` }
  ],
  screens: [
    { id: 'look-app', app: 'look', after: 'Worked example', title: 'Live: one theme, three languages',
      brief: 'The buttons under the phone change the phone. The chips in the code change the app.',
      knobs: ['dark', 'text', 'lang', 'rtl'], picks: { title: 1 },
      tryit: ['Choose Deutsch. One text stays English. Repair it with a chip.', 'Set <code>colorScheme</code> to only <code>Day</code> and switch the phone to dark.', 'Choose "Right to left". Which things change sides, although nobody wrote code for it?', 'Set the largest text. The app can scroll, so nothing is lost. What would happen without <code>verticalScroll</code>?'] }
  ],
  recap: [
    'composeResources holds pictures, texts, fonts and files for all platforms.',
    'Res is written by Gradle, so a wrong name is found while building.',
    'The folder endings -de and -dark choose the right version.',
    'Coil loads pictures from the internet in shared code.',
    'Good descriptions help TalkBack and VoiceOver at the same time.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-texts', title: 'Texts in small',
      instructions: '<p>Build a small version of what <code>stringResource</code> does, to understand it. Complete the class <code>Texts</code>.</p><ul><li><code>get(key)</code> looks into the language of the phone first (<code>"de-AT"</code> uses <code>"de"</code>), then into <code>"en"</code>.</li><li>If the key is nowhere, it gives the key itself in brackets: <code>"[bag_title]"</code>. Then everybody sees that something is missing.</li><li><code>pieces(n)</code> uses the key <code>pieces_one</code> for 1 and <code>pieces_other</code> for the rest, and puts the number in place of <code>%d</code>.</li></ul>',
      starter: fl`
// === commonMain/Texts.kt ===
val allTexts: Map<String, Map<String, String>> = mapOf(
    "en" to mapOf("order" to "Order", "thanks" to "Thank you!", "pieces_one" to "%d piece", "pieces_other" to "%d pieces"),
    "de" to mapOf("order" to "Bestellen", "pieces_one" to "%d Stück", "pieces_other" to "%d Stück"),
    "fr" to mapOf("order" to "Commander", "pieces_one" to "%d pièce", "pieces_other" to "%d pièces"),
)

class Texts(private val phoneLanguage: String) {
    operator fun get(key: String): String {
        return allTexts[phoneLanguage]!![key]!!
    }

    fun pieces(n: Int): String {
        return "$n pieces"
    }
}
// === commonMain/Main.kt ===
fun main() {
    val texts = Texts("de")
    println(texts["order"])
    println(texts.pieces(1))
}
`,
      solution: fl`
// === commonMain/Texts.kt ===
val allTexts: Map<String, Map<String, String>> = mapOf(
    "en" to mapOf("order" to "Order", "thanks" to "Thank you!", "pieces_one" to "%d piece", "pieces_other" to "%d pieces"),
    "de" to mapOf("order" to "Bestellen", "pieces_one" to "%d Stück", "pieces_other" to "%d Stück"),
    "fr" to mapOf("order" to "Commander", "pieces_one" to "%d pièce", "pieces_other" to "%d pièces"),
)

class Texts(private val phoneLanguage: String) {
    private val language = phoneLanguage.substringBefore('-')

    operator fun get(key: String): String =
        allTexts[language]?.get(key) ?: allTexts["en"]?.get(key) ?: "[$key]"

    fun pieces(n: Int): String =
        this[if (n == 1) "pieces_one" else "pieces_other"].replace("%d", n.toString())
}
// === commonMain/Main.kt ===
fun main() {
    val texts = Texts("de")
    println(texts["order"])
    println(texts.pieces(1))
}
`,
      tests: fl`
test("the language of the phone") { assertEquals("Bestellen", Texts("de")["order"]) }
test("Austria speaks German too") { assertEquals("Bestellen", Texts("de-AT")["order"]) }
test("a text that nobody has translated") { assertEquals("Thank you!", Texts("de")["thanks"]) }
test("a language that the app does not know") { assertEquals("Order", Texts("km-KH")["order"]) }
test("a key that does not exist") { assertEquals("[bag_title]", Texts("fr")["bag_title"]) }
test("one piece, three pieces") { assertEquals("1 pièce", Texts("fr").pieces(1)); assertEquals("3 pièces", Texts("fr").pieces(3)); assertEquals("0 pieces", Texts("en").pieces(0)) }
`,
      hint: 'substringBefore(\'-\') cuts the country off. With ?. and ?: you can write the whole search in one line.' },
    { kind: 'scenario', type: 'choice', id: 'kx-only-english', title: 'Only the iPhone speaks English',
      instructions: '<p>The app has a folder <code>values-de</code>. On a German Android phone, all is German. On a German iPhone, all is English. What is missing?</p>',
      options: [
        { text: 'The languages in Info.plist of the iPhone app', why: 'The iPhone asks there which languages the app has. If German is not in the list, it tells the app "English".' },
        { text: 'A second strings.xml in iosMain', why: 'One folder is enough for all platforms.' },
        { text: 'A translation by Apple', why: 'Nobody has to translate again.' },
        { text: 'The picture folder drawable-de', why: 'That is only for pictures that contain text.' }
      ],
      answer: 0, hint: 'Who decides on the iPhone in which language an app starts?' }
  ],
  quiz: [
    { q: 'What is Res?', options: ['A Kotlin object that Gradle writes from your resource folder', 'Android\'s R under another name, only for Android', 'A server for pictures', 'A folder on the iPhone'], answer: 0, explain: 'A wrong name is found while building.' },
    { q: 'Which format is best for a drawing on all platforms?', options: ['Android vector XML', 'SVG', 'GIF', 'PSD'], answer: 0, explain: 'SVG does not work on Android. Vector XML works everywhere.' },
    { q: 'The name of a bread stands next to its picture. What is the right contentDescription?', options: ['null', '"Image"', 'The name once more', '"Picture of a bread on a wooden table"'], answer: 0, explain: 'Otherwise people hear the name twice.' },
    { q: 'Why not stringResource(Res.string.pieces) + n?', options: ['In other languages the number may stand elsewhere, so it belongs into the text', 'It is slow', 'Plus is forbidden in Compose', 'Numbers can\'t be shown'], answer: 0, explain: 'Use placeholders and plurals.' },
    { q: 'Which library loads pictures from the internet in commonMain?', options: ['Coil', 'Glide', 'Kingfisher', 'Picasso'], answer: 0, explain: 'Since version 3, Coil works on all platforms of Compose.' }
  ],
  project: { id: 'km-look-project', title: 'A look for the bakery', kind: 'decision',
    instructions: '<p>Plan the look of a shared app for a shop that you know. It should work by day, at night, in two languages and with large text.</p>',
    prompts: [{ label: 'Colours for light and dark (four names each, with a reason)', rows: 5 }, { label: 'The first ten texts with their keys, in two languages', rows: 7 }, { label: 'How do you check the result on both phones?', rows: 3 }],
    checklist: ['Text and background can be told apart in both modes.', 'The keys say where the text is used.', 'At least one text has a placeholder or a plural.', 'Large text and VoiceOver or TalkBack are part of the check.'],
    model: '<p><b>Light:</b> primary B5481B (crust), background F6EDDF (flour), surface FBF4E8, onSurface 2B2219. <b>Dark:</b> primary F2B58A, background 231B15, surface 33281F, onSurface F3E6D2. At night the main colour gets lighter, so that it can be read on brown.</p><pre><code>menu_title       Today\'s menu / Heute im Ofen\nmenu_add         Add / Dazu\nbag_title        Your bag / Deine Tasche\nbag_order        Order for %1$s / Für %1$s bestellen\npieces (plural)  %1$d piece, %1$d pieces / %1$d Stück</code></pre><p><b>Check:</b> each screen four times (light, dark, German, largest text) as a preview, and once with VoiceOver on a real iPhone.</p>',
    hint: 'Look at a photo of the shop, and take the colours from there.' }
});
