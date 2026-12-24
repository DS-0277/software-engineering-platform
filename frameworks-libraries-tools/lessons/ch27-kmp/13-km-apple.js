window.LESSONS.push({
  id: 'km-apple',
  title: 'Apple and Swift libraries, and a package for the iPhone team',
  summary: 'Three bridges: Apple\'s frameworks used from Kotlin, Swift packages brought into Kotlin, and your Kotlin handed to an iPhone team as a Swift package. And what has to stay in Swift.',
  sections: [
    { heading: 'The problem', html: fm`
Real apps need things that no shared library has:

- The phone should **buzz** when an order is accepted.
- The company uses **Firebase** or another service that only offers a Swift package.
- The iPhone team has its own repository, does not want to install Gradle, and asks: "Can't you just give us a **package**, like everybody else?"

Each of these is a bridge between Kotlin and Apple's world, and each goes in a different direction.` },
    { heading: 'How it works', html: fm`
**Bridge one: Apple's frameworks, from Kotlin.** In ‹iosMain› they are simply there. Nothing to install:

~~~
import platform.UIKit.UINotificationFeedbackGenerator
import platform.UIKit.UINotificationFeedbackType

fun buzz() {
    UINotificationFeedbackGenerator().notificationOccurred(
        UINotificationFeedbackType.UINotificationFeedbackTypeSuccess
    )
}
~~~

The names are those of Objective-C, so some are long. The completion list helps.

**Bridge two: a Swift package, from Kotlin** (Beta). You write it into ‹build.gradle.kts›:

~~~
kotlin {
    swiftPMDependencies {
        iosMinimumDeploymentTarget.set("16.0")
        swiftPackage(
            url = url("https://github.com/firebase/firebase-ios-sdk.git"),
            version = from("12.5.0"),
            products = listOf(product("FirebaseAnalytics")),
        )
    }
}
~~~

After that, ‹iosMain› can import its classes from ‹swiftPMImport…›.

**Bridge three: your Kotlin, as a Swift package.** Gradle makes a folder or a file that Xcode can add like any other package. The iPhone team never sees Gradle.` },
    { heading: 'Under the hood', html: fm`
**Why is SwiftUI missing in ‹platform.*›?** Kotlin reads Apple's frameworks through Objective-C, as you saw in the [[#km-swift|last lessons]]. What Apple writes in Swift only is invisible there. This is the border:

<table><tr><th>Kotlin can use it</th><th>Only from Swift</th></tr><tr><td>UIKit, Foundation, AVFoundation, CoreLocation, CoreBluetooth, MapKit, UserNotifications, Security (Keychain)</td><td>SwiftUI, WidgetKit, App Intents, StoreKit 2, Swift Charts, Foundation Models</td></tr></table>

The same is true for Swift packages: Kotlin sees only what is marked with ‹@objc› or written in Objective-C.

**What to do with the right column?** You know it from [[#km-expect|lesson 27.5]]: an interface in ‹commonMain›, a small Swift class that fulfils it, and passing it in at the start:

~~~
// commonMain
interface TextHelper { suspend fun shorten(text: String): String }

// Swift
final class AppleTextHelper: TextHelper { … }
startApp(textHelper: AppleTextHelper())
~~~

**Two special rules in ‹iosMain›:**

- Some functions of Apple want a place in memory, and not a value. Kotlin asks you for ‹@OptIn(ExperimentalForeignApi::class)› there. Keep such code in one file.
- Apple's "delegates" are held only weakly. If you make one in Kotlin, keep it in a property. If not, it is thrown away before the first answer arrives.

~~~
class Places {
    private val manager = CLLocationManager()
    private val listener = object : NSObject(), CLLocationManagerDelegateProtocol {
        override fun locationManager(manager: CLLocationManager, didUpdateLocations: List<*>) { … }
    }
    init { manager.delegate = listener }   // the property keeps it alive
}
~~~` },
    { heading: 'Worked example', html: fm`
**The package for the iPhone team.** With the classic framework, three lines in Gradle and one command are enough:

~~~
kotlin {
    val shared = XCFramework("Shared")
    listOf(iosArm64(), iosSimulatorArm64()).forEach { target ->
        target.binaries.framework {
            baseName = "Shared"
            isStatic = true
            shared.add(this)
        }
    }
}
~~~

~~~
./gradlew :shared:assembleSharedReleaseXCFramework
swift package compute-checksum Shared.xcframework.zip
~~~

An **XCFramework** is a folder with one framework for the iPhone and one for the simulator. You zip it, put it on a server, and describe it in a tiny file with the name ‹Package.swift›:

~~~
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Shared",
    platforms: [.iOS(.v16)],
    products: [.library(name: "Shared", targets: ["Shared"])],
    targets: [
        .binaryTarget(
            name: "Shared",
            url: "https://example.com/shared/1.4.0/Shared.xcframework.zip",
            checksum: "9f2c…"
        )
    ]
)
~~~

Push this file into a repository and give it the tag ‹1.4.0›. The iPhone team adds the address in Xcode, chooses a version, and writes ‹import Shared›.

The **checksum** is a fingerprint of the zip file. If one byte is different, Xcode refuses the package.` },
    { heading: 'In real tools', html: fm`
- **With Swift export,** Gradle writes the package for you. You set ‹swiftPackageIntegration { outputDirectory.set(…) }› and start ‹./gradlew :shared:exportReleaseSwiftPackage›.
- **SwiftPM import has a small catch:** Xcode has to know the packages too, or it ends with "Undefined symbols". The Gradle task ‹integrateLinkagePackage› adds them to the Xcode project.
- **Making a Swift package and importing one** in the same module does not work together in Kotlin 2.5.0. It is announced for 2.5.20.
- **CocoaPods** is the older way for both directions. Old projects still use it. For new ones, take SwiftPM.
- **KMMBridge** by Touchlab puts all steps of the package into one GitHub Action: build, zip, checksum, tag.
- **One repository or two?** With one, everybody builds everything, and a change goes to both phones at once. With a package, the iPhone team is independent, but gets changes later.` },
    { heading: 'Common mistakes', html: fm`
- **Searching for ‹import platform.SwiftUI›.** It does not exist. Write this part in Swift.
- **A delegate without a home.** The code looks right, and no answer ever comes.
- **Building the package on a laptop by hand.** The next version is then made by somebody with another Kotlin. Let CI do it.
- **A debug framework in the package.** It is several times bigger and slower.
- **Bringing in a Swift package for ten lines.** Then a Swift class behind an interface is less work.` },
    { heading: 'Best practices', html: fm`
- First ask: can a small Swift class do it, passed in through an interface? This is the most stable way.
- Keep all code with ‹platform.*› behind a function or class with a simple name.
- Give the package version numbers with a meaning: 1.4.1 repairs, 1.5.0 adds, 2.0.0 breaks something.
- Write a short list of changes for each version, in the words of an iPhone developer.` }
  ],
  recap: [
    'Apple\'s Objective-C frameworks are ready to use in iosMain under platform.*.',
    'Swift-only frameworks such as SwiftUI or StoreKit 2 stay in Swift, behind an interface.',
    'SwiftPM import (Beta) brings Swift packages into Kotlin, if they offer @objc.',
    'An XCFramework in a Swift package lets the iPhone team work without Gradle.',
    'Keep delegates in a property, or they disappear.'
  ],
  exercises: [
    { kind: 'kmp', id: 'kx-buzz', title: 'A buzz for both phones',
      instructions: '<p>An accepted order should buzz. The two phones do it in different ways, so <code>OrderService</code> gets a helper.</p><ul><li><code>OrderService</code> takes a <code>Buzzer</code> in its constructor.</li><li><code>place(pieces)</code> gives <code>true</code> for 1 to 50 pieces, and buzzes <b>once</b> with <code>Buzz.SUCCESS</code>.</li><li>Everything else gives <code>false</code> and buzzes with <code>Buzz.ERROR</code>.</li><li>If the buzzer itself fails with an exception, the order must still count.</li></ul>',
      starter: fl`
// === commonMain/OrderService.kt ===
enum class Buzz { SUCCESS, ERROR }

fun interface Buzzer {
    fun buzz(kind: Buzz)
}

class OrderService {
    fun place(pieces: Int): Boolean {
        return pieces in 1..50
    }
}
// === androidMain/Android.kt ===
// The real one asks the VibratorManager of the phone
class AndroidBuzzer : Buzzer {
    override fun buzz(kind: Buzz) = println("Android vibrates: $kind")
}

fun phoneBuzzer(): Buzzer = AndroidBuzzer()
// === iosMain/Ios.kt ===
// The real one uses UINotificationFeedbackGenerator
class AppleBuzzer : Buzzer {
    override fun buzz(kind: Buzz) = println("The iPhone taps: $kind")
}

fun phoneBuzzer(): Buzzer = AppleBuzzer()
// === commonMain/Main.kt ===
fun main() {
    println(OrderService().place(3))
    println(OrderService().place(0))
}
`,
      solution: fl`
// === commonMain/OrderService.kt ===
enum class Buzz { SUCCESS, ERROR }

fun interface Buzzer {
    fun buzz(kind: Buzz)
}

expect fun phoneBuzzer(): Buzzer

class OrderService(private val buzzer: Buzzer) {
    fun place(pieces: Int): Boolean {
        val fine = pieces in 1..50
        try {
            buzzer.buzz(if (fine) Buzz.SUCCESS else Buzz.ERROR)
        } catch (e: Exception) {
            println("No buzz: \${e.message}")
        }
        return fine
    }
}
// === androidMain/Android.kt ===
// The real one asks the VibratorManager of the phone
class AndroidBuzzer : Buzzer {
    override fun buzz(kind: Buzz) = println("Android vibrates: $kind")
}

actual fun phoneBuzzer(): Buzzer = AndroidBuzzer()
// === iosMain/Ios.kt ===
// The real one uses UINotificationFeedbackGenerator
class AppleBuzzer : Buzzer {
    override fun buzz(kind: Buzz) = println("The iPhone taps: $kind")
}

actual fun phoneBuzzer(): Buzzer = AppleBuzzer()
// === commonMain/Main.kt ===
fun main() {
    val service = OrderService(phoneBuzzer())
    println(service.place(3))
    println(service.place(0))
}
`,
      tests: fl`
class FakeBuzzer : Buzzer { val all = mutableListOf<Buzz>(); override fun buzz(kind: Buzz) { all += kind } }
test("a good order buzzes once") { val b = FakeBuzzer(); assertTrue(OrderService(b).place(3)); assertEquals(listOf(Buzz.SUCCESS), b.all) }
test("an empty order buzzes differently") { val b = FakeBuzzer(); assertFalse(OrderService(b).place(0)); assertEquals(listOf(Buzz.ERROR), b.all) }
test("51 pieces are too many") { assertFalse(OrderService(FakeBuzzer()).place(51)) }
test("a broken buzzer does not stop the order") { assertTrue(OrderService(Buzzer { error("no motor") }).place(5)) }
test("each phone brings its own buzzer") { assertTrue(output.contains(if (thisPhone == "ios") "The iPhone taps: SUCCESS" else "Android vibrates: SUCCESS"), "Pass phoneBuzzer() to the service in main().") }
`,
      hint: 'Write expect fun phoneBuzzer(): Buzzer in commonMain, and put actual in front of the two others. Calculate the answer first, then buzz inside a try.' },
    { kind: 'scenario', type: 'sort', id: 'kx-which-bridge', title: 'Which bridge?',
      instructions: '<p>Five wishes for the iPhone. Choose the simplest way for each of them.</p>',
      buckets: ['platform.* in iosMain', 'A Swift class behind an interface', 'A Swift package that you make'],
      items: [
        { text: 'Read the battery level with UIDevice', bucket: 'platform.* in iosMain', why: 'UIKit is an Objective-C framework. It is one line of Kotlin.' },
        { text: 'Sell a subscription with StoreKit 2', bucket: 'A Swift class behind an interface', why: 'StoreKit 2 exists only for Swift.' },
        { text: 'Another team should use your price rules, without Gradle', bucket: 'A Swift package that you make', why: 'They add an address in Xcode and are done.' },
        { text: 'Save a token in the Keychain', bucket: 'platform.* in iosMain', why: 'The framework Security is written in C, and Kotlin can call it.' },
        { text: 'Shorten a text with Apple\'s Foundation Models', bucket: 'A Swift class behind an interface', why: 'This framework is Swift only.' },
        { text: 'Give version 2.1 of the shared module to three apps', bucket: 'A Swift package that you make', why: 'Each app can choose when to update.' }
      ],
      hint: 'Is the framework old enough for Objective-C? And who should use the result?' }
  ],
  quiz: [
    { q: 'Why can\'t Kotlin import SwiftUI?', options: ['It is Swift only, and Kotlin reads Apple\'s frameworks through Objective-C', 'Apple forbids it by law', 'SwiftUI is too big', 'It can, with a paid licence'], answer: 0, explain: 'What has no Objective-C side is not visible to Kotlin.' },
    { q: 'What is inside an XCFramework?', options: ['One framework for the iPhone and one for the simulator', 'The source code of the app', 'A list of Swift files', 'All versions since the first one'], answer: 0, explain: 'Xcode takes the part that fits.' },
    { q: 'What is the checksum in Package.swift for?', options: ['Xcode refuses the file if anything in it has changed', 'It makes the download faster', 'It counts the downloads', 'It is the version number'], answer: 0, explain: 'It is a fingerprint of the zip file.' },
    { q: 'You made a CLLocationManager delegate in Kotlin, and no answer comes. What is the likely reason?', options: ['Nothing holds the delegate, so it was thrown away', 'Kotlin has no location', 'The simulator is off', 'Delegates only work in Swift'], answer: 0, explain: 'Apple keeps delegates only weakly. Store it in a property.' },
    { q: 'Which Swift packages can SwiftPM import use?', options: ['Those that offer Objective-C or @objc declarations', 'All of them', 'Only those by Apple', 'Only those by Google'], answer: 0, explain: 'The rest needs a small wrapper in Swift with @objc.' }
  ],
  project: { id: 'km-apple-project', title: 'Give it to the other team', kind: 'decision',
    instructions: '<p>An iPhone team of three people should use your shared price rules, and they have their own repository. Plan how they get it.</p>',
    prompts: [{ label: 'One repository or a package? Your reasons', rows: 4 }, { label: 'The steps from a change in Kotlin to a new version in Xcode', rows: 5 }, { label: 'What do they do if a version is broken?', rows: 3 }],
    checklist: ['CI builds the package, and not a laptop.', 'The version number says how big the change is.', 'There is a way back to the older version.', 'The iPhone team hears about changes in time.'],
    model: '<p><b>A package.</b> The team releases on other days than we do and does not want Gradle. If we later share ViewModels too, we will talk about one repository again.</p><p><b>Steps:</b> 1. A pull request with tests on both platforms. 2. After merging, somebody sets the tag 1.5.0. 3. CI builds the release XCFramework, zips it, calculates the checksum, uploads the zip and changes <code>Package.swift</code>. 4. A message with the list of changes goes to the team. 5. They press "Update to Latest Package Versions".</p><p><b>Broken?</b> They set the version back to 1.4.2 in Xcode, which takes one minute. Old zip files are never deleted.</p>',
    hint: 'Think about the day when something goes wrong, and somebody is on holiday.' }
});
