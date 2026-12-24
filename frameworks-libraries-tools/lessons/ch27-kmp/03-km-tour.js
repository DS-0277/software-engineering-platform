window.LESSONS.push({
  id: 'km-tour',
  title: 'A tour of a multiplatform project',
  summary: 'What the wizard makes: the shared module and one small app for each platform, source sets such as commonMain, androidMain and iosMain, targets, the version catalog, and how to add a library in the right place.',
  sections: [
    { heading: 'The problem', html: fm`
You open your first multiplatform project and see five folders that all look like the project, and in one of them again five folders. Where does your code go? Why is there a file ‹Platform.ios.kt› next to ‹Platform.android.kt›? And which of the four Gradle files gets the new library?

The structure follows two simple ideas. Once you know them, you can read every multiplatform project.` },
    { heading: 'How it works', html: fm`
**Idea one: the shared code is a library, and the apps are thin.** A new project from the wizard has these parts:

<table><tr><th>Folder</th><th>What it is</th></tr><tr><td>‹shared›</td><td>Your code. All of the rules, and the shared screens if you want them.</td></tr><tr><td>‹androidApp›</td><td>A small Android app. It starts and calls ‹shared›.</td></tr><tr><td>‹iosApp›</td><td>A project for Xcode, with a few lines of Swift. It does the same.</td></tr><tr><td>‹desktopApp›, ‹webApp›, ‹server›</td><td>Only if you ticked them.</td></tr></table>

If you choose native iPhone screens, ‹shared› is split in two: ‹sharedLogic› for everybody, and ‹sharedUI› for the platforms that share Compose screens.

**Idea two: a folder says where its code may run.** Inside ‹shared/src› there are **source sets**:

- ‹commonMain›: runs everywhere. Most of your code goes here.
- ‹androidMain›: only for Android. It may use everything of Android.
- ‹iosMain›: only for the iPhone. It may use Apple's frameworks.
- ‹commonTest›: tests that run on every platform.

For each phone, the compiler takes ‹commonMain› **plus** the folder of that phone. It never sees the other one.` },
    { heading: 'Under the hood', html: fm`
A **target** is one kind of machine to compile for. ‹iosMain› stands above two of them: ‹iosArm64›, a real iPhone, and ‹iosSimulatorArm64›, the simulated one on your Mac. Both have the same Apple frameworks, so they share a folder. Such a folder between "all" and "one" is called an **intermediate source set**, and the Kotlin plugin makes the usual ones by itself:

~~~
commonMain
├── androidMain
├── jvmMain            desktop
├── webMain            browser
└── appleMain
    └── iosMain
        ├── iosArm64Main
        └── iosSimulatorArm64Main
~~~

Code may look **up** in this tree, never down or sideways. ‹iosMain› can call what is in ‹commonMain›. ‹commonMain› can't call what is in ‹iosMain›, because on Android it would not exist.

The build file says which targets there are, and which library belongs to which folder:

~~~
// shared/build.gradle.kts
kotlin {
    android {
        namespace = "com.example.bakery.shared"
        compileSdk { version = release(37) { minorApiLevel = 1 } }
        minSdk = 26
    }
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        commonMain.dependencies {
            implementation(libs.ktor.client.core)
            implementation(libs.kotlinx.datetime)
        }
        androidMain.dependencies {
            implementation(libs.ktor.client.okhttp)
        }
        iosMain.dependencies {
            implementation(libs.ktor.client.darwin)
        }
        commonTest.dependencies {
            implementation(kotlin("test"))
        }
    }
}
~~~

The names behind ‹libs› come from the version catalog, exactly as in an [[#an-gradle|Android project]].` },
    { heading: 'Worked example', html: fm`
**One greeting, from the shared folder to both screens.** In ‹commonMain›:

~~~
class Greeting {
    fun text(): String = "Fresh bread on \${platformName()}"
}

expect fun platformName(): String
~~~

‹expect› means: "each platform will bring this". And they do, each in its own folder:

~~~
// androidMain/Platform.android.kt
actual fun platformName(): String = "Android \${Build.VERSION.SDK_INT}"

// iosMain/Platform.ios.kt
actual fun platformName(): String = UIDevice.currentDevice.systemName()
~~~

[[#km-expect|Lesson 27.5]] is about this pair of words. The endings ‹.android› and ‹.ios› in the file names are a habit, not a rule. They help because two open files with the same name are confusing.

In the lab above you can walk through such a project and start it on both phones.` },
    { heading: 'In real tools', html: fm`
- **Make a project:** ‹File > New > New Project > Kotlin Multiplatform› in Android Studio or IntelliJ IDEA with the plugin, or on the website [kmp.jetbrains.com](https://kmp.jetbrains.com). Both use the same wizard.
- **Older projects** have one module called ‹composeApp› that is library and Android app at once. Since version 9, Android's build tools no longer allow this in one module, so new projects have a separate ‹androidApp›. You will meet both.
- **Swift files** are edited in Xcode. The Kotlin plugin removed its Swift editing in autumn 2026. Starting and debugging the iPhone app from the IDE still works.
- **The Android part of a library** uses the plugin ‹com.android.kotlin.multiplatform.library›. It knows no build types such as "debug" and "release", which makes it simpler and faster.` },
    { heading: 'Common mistakes', html: fm`
- **Adding a library to ‹androidMain› and using it in ‹commonMain›.** Common code can't see it. If it exists for all platforms, put it into ‹commonMain›.
- **Writing real code in ‹androidApp›.** It ends up on Android only. Leave there only what starts the app.
- **Making folders for each iPhone target.** ‹iosMain› is enough. You will hardly ever need ‹iosArm64Main›.
- **Opening ‹iosApp› in Xcode first.** Build once from Gradle or the IDE, so that the shared framework exists.` },
    { heading: 'Best practices', html: fm`
- Begin every new file in ‹commonMain›. Move it only if the compiler says that something is missing.
- Keep ‹androidMain› and ‹iosMain› small. If they grow, ask whether an interface or a library would help.
- Keep versions in ‹libs.versions.toml›, in one place.
- Choose the platforms that you need now. Adding another one later is a few lines.` }
  ],
  recap: [
    'The shared module holds your code. Each app is a thin start for one platform.',
    'commonMain runs everywhere, androidMain and iosMain on one system.',
    'For each target, the compiler takes commonMain plus that platform\'s folder.',
    'Code can use what is above it in the tree, never what is beside or below.',
    'A library is added to the source set that uses it, in shared/build.gradle.kts.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'kx-folders', title: 'Which folder?',
      instructions: '<p>Each line is about to be written. Where does it belong?</p>',
      buckets: ['commonMain', 'androidMain', 'iosMain', 'androidApp'],
      items: [
        { text: 'data class Order(val number: Int, val cents: Int)', bucket: 'commonMain', why: 'Pure Kotlin, needed everywhere.' },
        { text: 'actual fun platformName() = UIDevice.currentDevice.systemName()', bucket: 'iosMain', why: 'UIDevice belongs to Apple\'s UIKit.' },
        { text: 'actual fun platformName() = "Android ${Build.VERSION.SDK_INT}"', bucket: 'androidMain', why: 'Build belongs to Android.' },
        { text: 'class MainActivity : ComponentActivity()', bucket: 'androidApp', why: 'It starts the Android app and calls the shared code.' },
        { text: 'fun freeRolls(rolls: Int) = rolls / 10', bucket: 'commonMain', why: 'A rule. Nothing in it belongs to a phone.' },
        { text: 'expect fun platformName(): String', bucket: 'commonMain', why: 'The promise stands in common code, the answers in the platform folders.' }
      ],
      hint: 'Look for names that only one system knows.' },
    { kind: 'scenario', type: 'choice', id: 'kx-dependency', title: 'Unresolved reference',
      instructions: '<p>You added <code>kotlinx-datetime</code> to <code>androidMain.dependencies</code>. In <code>commonMain</code>, the line <code>import kotlinx.datetime.LocalDate</code> is red. What do you do?</p>',
      options: [
        { text: 'Move the line to commonMain.dependencies', why: 'The library exists for all platforms, and the folder that uses it needs it. The platform folders then get it too.' },
        { text: 'Add it to iosMain.dependencies as well', why: 'Common code still would not see it. It looks up, never down.' },
        { text: 'Move the file to androidMain', why: 'Then the iPhone does not have it.' },
        { text: 'Replace it with java.time', why: 'java.time does not exist on the iPhone.' }
      ],
      answer: 0, hint: 'Which source set has the import?' }
  ],
  quiz: [
    { q: 'What does the compiler take for the iPhone?', options: ['commonMain and iosMain', 'Only iosMain', 'commonMain and androidMain', 'All folders'], answer: 0, explain: 'It takes the common code plus the folder of that platform.' },
    { q: 'May code in commonMain call a function that exists only in iosMain?', options: ['No, common code can\'t look down', 'Yes, always', 'Yes, with an import', 'Only in tests'], answer: 0, explain: 'On Android, that function would not exist.' },
    { q: 'What is iosSimulatorArm64?', options: ['A target: the simulated iPhone on a Mac', 'A library for tests', 'An old iPhone', 'A folder for pictures'], answer: 0, explain: 'iosArm64 is the real phone. Both use the code in iosMain.' },
    { q: 'What belongs in the androidApp module?', options: ['Only what starts the Android app', 'The price rules', 'All screens', 'The network code'], answer: 0, explain: 'Everything else lives in the shared module, or it would be missing on the iPhone.' },
    { q: 'Where do you edit the Swift files of the project?', options: ['In Xcode', 'In build.gradle.kts', 'In commonMain', 'Swift files are not allowed'], answer: 0, explain: 'The Kotlin plugin removed Swift editing in 2026.' }
  ],
  project: { id: 'km-tour-project', title: 'Draw the map of a project', kind: 'decision',
    instructions: '<p>Make a project with the wizard, or open a sample from <a href="https://github.com/Kotlin/kmp-basic-sample" target="_blank" rel="noopener">GitHub</a>, or work from the lesson. Then describe it for somebody who starts tomorrow.</p>',
    prompts: [{ label: 'Which modules are there, and what does each one do?', rows: 5 }, { label: 'Which source sets does the shared module have? One example file for each.', rows: 4 }, { label: 'You want to add a library for pictures. Which file, which block?', rows: 3 }],
    checklist: ['Every module has one clear job.', 'I named commonMain, androidMain and iosMain with examples.', 'I know who can see whom in the tree.', 'The library goes into the catalog and into one source set.'],
    model: '<p><b>Modules:</b> <code>shared</code> has all rules and screens. <code>androidApp</code> has only the activity. <code>iosApp</code> is the Xcode project with the Swift start. <b>Source sets:</b> <code>commonMain</code>: MenuScreen.kt. <code>androidMain</code>: Platform.android.kt. <code>iosMain</code>: MainViewController.kt, which gives the screen to Swift. <code>commonTest</code>: PriceTest.kt. <b>Library:</b> name and version of Coil in <code>gradle/libs.versions.toml</code>, then <code>implementation(libs.coil.compose)</code> in <code>commonMain.dependencies</code> of <code>shared/build.gradle.kts</code>.</p>',
    hint: 'Start at settings.gradle.kts. It lists the modules.' }
});
