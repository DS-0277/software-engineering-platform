window.LESSONS.push({
  id: 'androidstudio',
  title: 'A tour of Android Studio',
  summary: 'Finding your way in Android Studio: the project and its files, modules and the manifest, writing and previewing a screen, running it on the emulator or on your own phone, what the SDK levels mean, and the tool windows that answer your questions.',
  sections: [
    { heading: 'The problem', html: fm`
Android Studio is the program in which Android apps are made. It is free, and it runs on Mac, Windows and Linux. The first time it opens, you see a hundred buttons, a folder tree with strange names, and a progress bar at the bottom that will not go away.

You need about ten of those buttons. This lesson shows them, in a simulated window that behaves like the real one.` },
    { heading: 'How it works', html: fm`
**A project** is a folder with everything for one app. It consists of **modules**. A new project has one, called ‹app›. In it are four kinds of things:

- **Kotlin code**, in ‹com.example.bakery› and similar **packages**. (The folder on the disk is called ‹java›, even if there is only Kotlin in it.)
- **Resources** in ‹res›: texts in ‹values/strings.xml›, pictures, the app icon.
- **The manifest**, ‹AndroidManifest.xml›. It tells the phone about your app: its name and icon, which screens it can open, and which permissions it needs.
- **Gradle scripts**, which say how the app is built. They are the topic of the next lesson.

**The window** has the editor in the middle and **tool windows** around it:

<table><tr><th>You want to</th><th>Open</th><th>Where</th></tr><tr><td>Find a file</td><td>**Project**</td><td>Left, folder icon</td></tr><tr><td>See your screen without running the app</td><td>**Preview**, with "Split" at the top right of the editor</td><td>Right</td></tr><tr><td>Use the running app</td><td>**Running Devices**</td><td>Right</td></tr><tr><td>Know why it does not build</td><td>**Build**</td><td>Bottom, hammer</td></tr><tr><td>Read the app's messages and crashes</td><td>**Logcat**</td><td>Bottom, cat</td></tr><tr><td>Find anything at all</td><td>Press **Shift twice**</td><td>Everywhere</td></tr></table>

**Previews.** A function with ‹@Preview› above it is drawn next to the code. You see changes at once, without a phone.

**The emulator** is a phone inside your computer. **Device Manager** creates one: choose a model and an Android version. The green ▶ builds the app, installs it there and starts it.

Try it: the lab has a small bakery project with a forgotten text and a wrong name.` },
    { heading: 'Under the hood', html: fm`
**Three numbers decide where your app runs.** Every Android version has a number, its **API level**. Android 17 is API 37.

<table><tr><th>Setting</th><th>Question it answers</th><th>Typical value</th></tr><tr><td>‹minSdk›</td><td>What is the oldest Android that may install the app?</td><td>26 or a little higher</td></tr><tr><td>‹targetSdk›</td><td>For which Android did you test it? The phone then uses the rules of that version.</td><td>The newest. Google Play asks for at least 36.</td></tr><tr><td>‹compileSdk›</td><td>Which functions does the compiler know?</td><td>The newest</td></tr></table>

If you call a function that is newer than ‹minSdk›, Android Studio draws a red line. You then ask first: ‹if (Build.VERSION.SDK_INT >= 36) { … }›. Jetpack libraries do this for you in most cases.

**What does ▶ do?** Gradle builds an installable file (an **APK**), a small program called **adb** copies it to the phone and starts it. ‹adb› works over a USB cable or Wi-Fi, and with the emulator in the same way.

**Is the emulator a real phone?** It runs the real Android system, on your computer's processor. So your app behaves the same. Speed, camera, and the feeling of a finger on glass are different.` },
    { heading: 'Worked example', html: fm`
A complete small screen with a preview:

~~~
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            BakeryTheme { WelcomeScreen(shop = "Old Mill Bakery") }
        }
    }
}

@Composable
fun WelcomeScreen(shop: String, modifier: Modifier = Modifier) {
    Surface(modifier.fillMaxSize()) {
        Column(Modifier.safeDrawingPadding().padding(24.dp)) {
            Text(stringResource(R.string.welcome), style = MaterialTheme.typography.titleMedium)
            Text(shop, style = MaterialTheme.typography.headlineLarge)
        }
    }
}

@Preview(showBackground = true)
@PreviewLightDark
@Composable
private fun WelcomePreview() {
    BakeryTheme { WelcomeScreen(shop = "Old Mill Bakery") }
}
~~~

- An **Activity** is the entrance to the app. The phone starts it, and ‹setContent› hands over to Compose. Modern apps usually have one Activity and many screens inside it.
- ‹R.string.welcome› is the text named ‹welcome› in ‹strings.xml›. ‹R› is a list of all resources that the build writes for you.
- The preview calls the screen with sample data. ‹@PreviewLightDark› draws it twice.` },
    { heading: 'In real tools', html: fm`
- **Your own phone:** open Settings, About phone, and tap "Build number" seven times. Developer options appear. Switch on USB debugging or Wireless debugging, connect, and choose the phone in the device list.
- **Live Edit** changes the running app while you type, for most changes inside composables.
- **Gemini in Android Studio** has an agent that can read your project, make changes and show you the difference before you accept. [[#an-debugging|Lesson 23.5]] uses it, and checks its work.
- **The current version** (December 2026) is Android Studio Rabbit. The versions have animal names in alphabetical order.
- **A slow computer?** Use a real phone. The emulator needs a lot of memory.` },
    { heading: 'Common mistakes', html: fm`
- **Editing files in the ‹build› folder.** Gradle writes them again at each build.
- **Text written directly into the code.** It cannot be translated. Put it into ‹strings.xml›; Alt Enter does it for you.
- **A preview that needs a server.** Previews cannot load from the internet. Give the screen its data as a parameter.
- **A new screen for each Activity**, as in old tutorials. Use one Activity and navigation.
- **Testing on one device only.** Try a small one, and a large one with big text.` },
    { heading: 'Best practices', html: fm`
- Write a preview for every screen and for every state it can have: full, empty, error.
- Learn four shortcuts: Shift twice (find), Alt Enter (repair), Shift F10 (run; on a Mac Control R), Cmd or Ctrl click (go to definition).
- Keep ‹targetSdk› up to date. Read the page "Behavior changes" of each new Android version.
- Try the app on a real phone before you show it to anyone.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional, about 30 minutes plus the download: install Android Studio from [developer.android.com/studio](https://developer.android.com/studio), choose New Project, then Empty Activity. Replace the greeting by ‹WelcomeScreen› and add the text ‹welcome› to ‹strings.xml›. Look at the preview, then run it.` }
  ],
  recap: [
    'A project has modules; a module has code, resources, a manifest and a Gradle script.',
    'Preview shows a screen without running; Running Devices shows the real app.',
    'Build explains why it does not build, Logcat explains what the running app does.',
    'minSdk: oldest phone. targetSdk: tested for. compileSdk: known to the compiler.',
    'Shift twice finds anything.'
  ],
  exercises: [
    {
      id: 'asd-sdk', title: 'compileSdk, minSdk and targetSdk',
      instructions: '<p>Write <code>checkSdk(config, phoneApi, apisUsed)</code> modelling what happens when an app built with <code>config = { compileSdk, minSdk, targetSdk }</code> runs on a phone with API level <code>phoneApi</code>. <code>apisUsed</code> is a list of <code>{ name, since, guarded }</code>: platform APIs the app calls, the API level they were added in, and whether the call is wrapped in <code>if (Build.VERSION.SDK_INT &gt;= since)</code>. Return a list of messages in this order:</p><ul><li>If <code>minSdk &gt; targetSdk</code> or <code>targetSdk &gt; compileSdk</code>: return only <code>[\'Build error: require minSdk &lt;= targetSdk &lt;= compileSdk\']</code>.</li><li>For each API with <code>since &gt; compileSdk</code>: <code>\'Build error: Unresolved reference: &lt;name&gt;\'</code> (and stop after listing these).</li><li>If <code>phoneApi &lt; minSdk</code>: only <code>[\'Install failed: requires API &lt;minSdk&gt;\']</code>.</li><li>For each unguarded API with <code>since &gt; minSdk</code>: lint warns <code>\'Lint: &lt;name&gt; requires API &lt;since&gt; (minSdk is &lt;minSdk&gt;)\'</code>; and if also <code>since &gt; phoneApi</code>, add <code>\'Crash: NoSuchMethodError &lt;name&gt;\'</code> right after it.</li><li>If nothing was added, return <code>[\'OK\']</code>.</li></ul>',
      starter: `function checkSdk(config, phoneApi, apisUsed) {
  return ['OK'];
}`,
      solution: `function checkSdk(config, phoneApi, apisUsed) {
  const { compileSdk, minSdk, targetSdk } = config;
  if (minSdk > targetSdk || targetSdk > compileSdk) return ['Build error: require minSdk <= targetSdk <= compileSdk'];
  const unresolved = apisUsed.filter(a => a.since > compileSdk).map(a => 'Build error: Unresolved reference: ' + a.name);
  if (unresolved.length) return unresolved;
  if (phoneApi < minSdk) return ['Install failed: requires API ' + minSdk];
  const out = [];
  for (const a of apisUsed) {
    if (!a.guarded && a.since > minSdk) {
      out.push('Lint: ' + a.name + ' requires API ' + a.since + ' (minSdk is ' + minSdk + ')');
      if (a.since > phoneApi) out.push('Crash: NoSuchMethodError ' + a.name);
    }
  }
  return out.length ? out : ['OK'];
}`,
      tests: `
        const cfg = { compileSdk: 35, minSdk: 26, targetSdk: 35 };
        test('all fine', () => assertEqual(checkSdk(cfg, 34, [{ name: 'Notification', since: 1, guarded: false }]), ['OK']));
        test('bad order', () => assertEqual(checkSdk({ compileSdk: 33, minSdk: 26, targetSdk: 34 }, 34, []), ['Build error: require minSdk <= targetSdk <= compileSdk']));
        test('API newer than compileSdk', () => assertEqual(checkSdk({ compileSdk: 33, minSdk: 26, targetSdk: 33 }, 34, [{ name: 'PhotoPicker', since: 33, guarded: true }, { name: 'Future', since: 36, guarded: true }]), ['Build error: Unresolved reference: Future']));
        test('old phone', () => assertEqual(checkSdk(cfg, 24, []), ['Install failed: requires API 26']));
        test('unguarded crash on old phone', () => assertEqual(checkSdk(cfg, 30, [{ name: 'POST_NOTIFICATIONS', since: 33, guarded: false }]), ['Lint: POST_NOTIFICATIONS requires API 33 (minSdk is 26)', 'Crash: NoSuchMethodError POST_NOTIFICATIONS']));
        test('unguarded but phone is new enough', () => assertEqual(checkSdk(cfg, 34, [{ name: 'POST_NOTIFICATIONS', since: 33, guarded: false }]), ['Lint: POST_NOTIFICATIONS requires API 33 (minSdk is 26)']));
        test('guarded is fine', () => assertEqual(checkSdk(cfg, 30, [{ name: 'POST_NOTIFICATIONS', since: 33, guarded: true }]), ['OK']));
      `,
      hint: 'Check in the order a real build goes: configure, compile, install, run.'
    },
    { kind: 'scenario', type: 'sort', id: 'asd-where', title: 'Where do you look?',
      instructions: '<p>Which part of Android Studio answers the question?</p>',
      buckets: ['Preview', 'Build window', 'Logcat', 'Manifest'],
      items: [
        { text: 'Does the title fit in dark mode with large text?', bucket: 'Preview', why: 'Several previews side by side show it without a phone.' },
        { text: 'Why does the red line in MenuScreen.kt stop me from running?', bucket: 'Build window', why: 'It lists every compiler error with file and line.' },
        { text: 'The app closed when I tapped Pay. Why?', bucket: 'Logcat', why: 'A crash leaves a FATAL EXCEPTION there.' },
        { text: 'Which screen opens when I tap the app icon?', bucket: 'Manifest', why: 'The activity with the LAUNCHER filter.' },
        { text: 'Does the app ask for the camera?', bucket: 'Manifest', why: 'Permissions are declared there.' },
        { text: 'Did my message "menu loaded" appear?', bucket: 'Logcat', why: 'Everything that you log arrives there.' }
      ],
      hint: 'Before running: Preview and Build. While running: Logcat. What the phone knows about the app: the manifest.' },
    { kind: 'scenario', type: 'choice', id: 'cj-preview-empty', title: 'The preview stays empty',
      instructions: '<p><code>MenuScreen()</code> loads the breads from the server itself. On the phone it works. The preview shows only a loading circle. What is the best repair?</p>',
      options: [
        { text: 'Split it: MenuScreen loads, and MenuContent(breads) draws. Preview MenuContent with sample breads', why: 'The drawing part becomes easy to preview and easy to test.' },
        { text: 'Run the app instead of using previews', why: 'It works, but every small change of colour costs you a build.' },
        { text: 'Start a server on your computer', why: 'The preview cannot reach the network at all.' },
        { text: 'Add @Preview to MainActivity', why: '@Preview belongs on a composable function.' }
      ],
      answer: 0,
      hint: 'What can a preview not do? Who should hand over the data?' }
  ],
  quiz: [
    { q: 'What is in AndroidManifest.xml?', options: ['What the phone must know about the app: entrances, permissions, icon', 'The versions of the libraries', 'The texts of the app'], answer: 0, explain: 'Versions are in Gradle files, texts in strings.xml.' },
    { q: 'minSdk = 26 means:', options: ['Phones older than Android 8 cannot install the app', 'The app needs 26 MB', 'The app is tested on Android 8 only'], answer: 0, explain: 'API 26 is Android 8.' },
    { q: 'What does @Preview do in the finished app?', options: ['Nothing. It is only for Android Studio', 'It shows the screen twice', 'It makes the first start faster'], answer: 0, explain: 'The preview function is never called on the phone.' },
    { q: 'Where do you read why an app crashed?', options: ['Logcat', 'Project', 'strings.xml'], answer: 0, explain: 'Look for FATAL EXCEPTION.' },
    { q: 'What is an emulator good for?', options: ['Trying devices and Android versions that you do not own', 'Measuring the battery', 'Publishing the app'], answer: 0, explain: 'Speed and battery need a real phone.' }
  ],
  project: { id: 'asd-project', title: 'Set up the bakery project', kind: 'decision',
    instructions: '<p>You create the project for the bakery app. Decide on: minSdk and targetSdk with a reason, which emulators and real phones you will use, which previews every screen gets, and where texts live. The bakery has customers in London and in Phnom Penh, many with older phones.</p>',
    prompts: [{ label: 'SDK levels and reason', rows: 3 }, { label: 'Devices', rows: 3 }, { label: 'Previews and texts', rows: 3 }],
    checklist: ['minSdk chosen with old phones in mind, not simply the newest.', 'targetSdk is the newest, at least what Google Play asks for.', 'A small and an old device, and one real phone.', 'Previews for dark, large text and the empty state.', 'All texts in strings.xml, because of English and Khmer.'],
    model: '<p>minSdk 26: it covers nearly all phones in use, and older ones cost much work. targetSdk and compileSdk 37. Emulators: a small phone with API 26 and a current Pixel with API 37; plus one real mid-range phone, because that is what customers in Phnom Penh use. Every screen gets a light, a dark and a 200% text preview, and one for "empty". All texts in strings.xml with a Khmer folder values-km from the first day.</p>',
    hint: 'Who are the customers, and which phones do they have?' }
});
