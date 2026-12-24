window.LESSONS.push({
  id: 'an-gradle',
  title: 'Gradle: how your app gets built',
  summary: 'The build system of every Android app without the fear: which Gradle file does what, the version catalog, adding a library step by step, debug and release builds, and what to do when Android Studio says "Sync failed".',
  sections: [
    { heading: 'The problem', html: fm`
You copy one line from a website to add a library. Android Studio shows a yellow bar, then a red one: "Sync failed: Could not resolve…". Nothing builds any more, not even the parts that worked a minute ago.

Between your code and an app on a phone there are about thirty steps: compile, collect pictures, add libraries, pack, sign. **Gradle** does them. You do not have to love it. You have to know its four files and read its messages.` },
    { heading: 'How it works', html: fm`
**Four files.** Android Studio shows them together under "Gradle Scripts":

<table><tr><th>File</th><th>Answers</th><th>You change it</th></tr><tr><td>‹settings.gradle.kts›</td><td>Which modules are there? From where may libraries come?</td><td>Rarely</td></tr><tr><td>‹build.gradle.kts› (project)</td><td>Which plugins does the project know?</td><td>Rarely</td></tr><tr><td>‹build.gradle.kts› (module ‹app›)</td><td>How is this module built, and which libraries does it use?</td><td>Often</td></tr><tr><td>‹libs.versions.toml›</td><td>Which version of each library?</td><td>Often</td></tr></table>

The last one is the **version catalog**. It gives every library a short name and one place for its version.

**Adding a library takes three steps.** Take Coil, which loads pictures:

1. Name it in ‹libs.versions.toml›, with its version.
2. Use it in the module: ‹implementation(libs.coil.compose)›.
3. Press **Sync Now** in the yellow bar. Gradle downloads the library, and the editor knows its functions.

**Sync or build?** **Sync** reads the Gradle files, so that the editor knows your libraries. **Build** makes the app. After a change to a Gradle file you need a sync. After a change to Kotlin code you do not.

**Two kinds of build.** **debug** is for you: built fast, with everything a debugger needs. **release** is for customers: smaller, faster, and signed with your own key. Follow the way from code to phone in the workflow.` },
    { heading: 'Under the hood', html: fm`
**Gradle is a to-do list with memory.** Each step is a **task**, such as ‹:app:compileDebugKotlin›, and knows its inputs and outputs. If the inputs have not changed, Gradle writes ‹UP-TO-DATE› and skips it. So the first build takes minutes and the tenth takes seconds.

**The way of your code:** the Kotlin compiler turns ‹.kt› files into class files. **D8** turns those and all libraries into **DEX** files, the format that Android phones run. A packer puts DEX files, pictures and the manifest into one file. For a release, **R8** takes the place of D8 and also removes and shortens code.

**Libraries bring libraries.** Coil needs OkHttp, and OkHttp needs Okio. Gradle collects them all. If two of them want different versions of a third, the **newest** wins. That is usually fine, and sometimes the cause of a strange crash.

**Where does the Compose compiler come from?** From a Kotlin plugin, ‹org.jetbrains.kotlin.plugin.compose›. It always has the same version as Kotlin. Since version 9 of the Android plugin, Kotlin itself is built in, and the plugin ‹kotlin-android› from older guides is no longer needed.` },
    { heading: 'Worked example', html: fm`
The version catalog and the module file of the bakery:

~~~
# gradle/libs.versions.toml
[versions]
agp = "9.5.3"
kotlin = "2.5.0"
composeBom = "2026.12.00"
coil = "3.7.0"

[libraries]
compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
compose-material3 = { group = "androidx.compose.material3", name = "material3" }
coil-compose = { group = "io.coil-kt.coil3", name = "coil-compose", version.ref = "coil" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
~~~

~~~
// app/build.gradle.kts
plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.example.bakery"
    compileSdk { version = release(37) { minorApiLevel = 1 } }   // Android 17, first small update

    defaultConfig {
        applicationId = "com.example.bakery"   // the name in the store, for ever
        minSdk = 26
        targetSdk = 37
        versionCode = 12                       // goes up with every upload
        versionName = "1.4"                    // what people see
    }
    buildFeatures { compose = true }
}

dependencies {
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.material3)
    implementation(libs.coil.compose)
}
~~~

- A dash in the catalog becomes a dot in Kotlin: ‹coil-compose› is ‹libs.coil.compose›.
- ‹compose-material3› has no version, because the BOM knows it.
- ‹applicationId› can never change once the app is in the store. ‹namespace› is only the package of your code.` },
    { heading: 'In real tools', html: fm`
**"Sync failed" or "Build failed": read it in this order.**

1. Open the **Build** window. Click the first red line, not the last.
2. "Unresolved reference" in a Gradle file: a name is misspelled, or missing in the catalog.
3. "Could not resolve group:name:version": this version does not exist, or you are offline. Compare with the library's own page.
4. "requires … to compile against version 37.1 or later": raise ‹compileSdk›. Compose 1.13 needs this one, plain 37 is too old for it.
5. "Unsupported class file major version" or a word about the JDK: Settings, Build Tools, Gradle, and choose the JDK that comes with Android Studio.

**In the terminal** the same build is ‹./gradlew assembleDebug›. ‹./gradlew :app:dependencies› prints which library brought which. ‹gradlew› is the **wrapper**: it downloads the right Gradle version, so that every colleague builds with the same one.

**Upgrade Assistant** (Tools, AGP Upgrade Assistant) updates the Android plugin in small, explained steps.` },
    { heading: 'Common mistakes', html: fm`
- **Deleting folders and clicking "Invalidate Caches"** before reading the message. It takes ten minutes and repairs almost nothing.
- **Changing three things at once.** Add one library, sync, build, then the next.
- **Copying ‹implementation "x:y:1.0"›** with quotes and spaces from an old page. That is the older Groovy form.
- **Using ‹kapt›** to generate code. Its successor is ‹ksp›, and it is much faster.
- **‹versionCode›** forgotten before an upload. The store refuses the file.
- **A password in ‹build.gradle.kts›.** The file is in Git, and so is the password.` },
    { heading: 'Best practices', html: fm`
- Keep every version in the catalog, none in the modules.
- Commit the wrapper and the catalog to Git.
- Update libraries once a month, in a change of their own.
- Build the release version from time to time, not only on the day before the launch.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: in the project from the last lesson, add Coil in three steps as described. Then change its version to ‹99.0.0›, sync, and read the message. Change it back.` }
  ],
  recap: [
    'Two Gradle files change often: the one of the module and libs.versions.toml.',
    'Add a library: name it in the catalog, use it in the module, sync.',
    'Sync teaches the editor; build makes the app.',
    'debug is for you, release is small, fast and signed for customers.',
    'Read the first red line in the Build window.'
  ],
  exercises: [
    { id: 'cj-newest', title: 'Which versions end up in the app?',
      instructions: '<p>Libraries bring libraries, and the newest version wins. Write <code>collect(wanted, catalog)</code>.</p><ul><li><code>wanted</code> is a list like <code>[\'coil@3.7.0\']</code>.</li><li><code>catalog</code> maps such a name to the list of what it needs: <code>{ \'coil@3.7.0\': [\'okhttp@5.1.0\'] }</code>.</li></ul><p>Return an object of name to version with everything that is needed, also by the needed ones. If a name appears twice, keep the higher version. Compare numbers, not letters: <code>4.10.0</code> is higher than <code>4.9.0</code>. If something is not in the catalog, throw <code>Error(\'Could not resolve okio@9.9.9\')</code>.</p>',
      starter: `function collect(wanted, catalog) {
  const out = {};
  for (const w of wanted) {
    const [name, version] = w.split('@');
    out[name] = version;
  }
  return out;
}`,
      solution: `function collect(wanted, catalog) {
  const higher = (a, b) => {
    const x = a.split('.').map(Number), y = b.split('.').map(Number);
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
    return false;
  };
  const out = {};
  const visit = item => {
    if (!catalog[item]) throw new Error('Could not resolve ' + item);
    const [name, version] = item.split('@');
    if (!out[name] || higher(version, out[name])) out[name] = version;
    catalog[item].forEach(visit);
  };
  wanted.forEach(visit);
  return out;
}`,
      tests: `
        const C = { 'coil@3.7.0': ['okhttp@4.10.0'], 'retrofit@3.0.0': ['okhttp@4.9.0'], 'okhttp@4.10.0': ['okio@3.9.0'], 'okhttp@4.9.0': ['okio@3.0.0'], 'okio@3.9.0': [], 'okio@3.0.0': [], 'broken@1.0.0': ['okio@9.9.9'] };
        test('one library brings others', () => assertEqual(collect(['coil@3.7.0'], C), { coil: '3.7.0', okhttp: '4.10.0', okio: '3.9.0' }));
        test('the newest wins', () => assertEqual(collect(['coil@3.7.0', 'retrofit@3.0.0'], C).okhttp, '4.10.0'));
        test('the order does not matter', () => assertEqual(collect(['retrofit@3.0.0', 'coil@3.7.0'], C).okhttp, '4.10.0'));
        test('unknown version', () => assertThrows(() => collect(['coil@99.0.0'], C), 'Could not resolve coil@99.0.0'));
        test('unknown further down', () => assertThrows(() => collect(['broken@1.0.0'], C), 'Could not resolve okio@9.9.9'));
      `,
      hint: 'Write an inner function visit(item) that calls itself for everything the item needs.' },
    { kind: 'scenario', type: 'sort', id: 'cj-gradle-file', title: 'Which file?',
      instructions: '<p>Where do you make each change?</p>',
      buckets: ['libs.versions.toml', 'app/build.gradle.kts', 'settings.gradle.kts', 'No Gradle file'],
      items: [
        { text: 'Use a newer version of Coil', bucket: 'libs.versions.toml', why: 'All versions live in the catalog.' },
        { text: 'Raise the versionCode for an upload', bucket: 'app/build.gradle.kts', why: 'It is in defaultConfig.' },
        { text: 'Add a second module called :menu', bucket: 'settings.gradle.kts', why: 'It lists the modules: include(":menu").' },
        { text: 'Change the name under the app icon', bucket: 'No Gradle file', why: 'It is a text in strings.xml, used in the manifest.' },
        { text: 'Use Coil in this module', bucket: 'app/build.gradle.kts', why: 'implementation(libs.coil.compose).' },
        { text: 'Ask for the camera', bucket: 'No Gradle file', why: 'Permissions are in the manifest.' }
      ],
      hint: 'Versions: catalog. How this module is built: module file. Which modules exist: settings.' },
    { kind: 'scenario', type: 'choice', id: 'cj-sync-failed', title: 'Sync failed',
      instructions: '<p>After you add a line, the Build window says: <code>Could not find io.coil-kt.coil3:coil-compose:4.4.0. Searched in the following locations: https://repo.maven.apache.org/maven2/…</code>. What do you do first?</p>',
      options: [
        { text: 'Look at Coil\'s page for a version that exists, and correct it in libs.versions.toml', why: 'Gradle found the shop, but not this version on its shelf.' },
        { text: 'File, Invalidate Caches and restart', why: 'The cache is not the problem. The version does not exist.' },
        { text: 'Raise minSdk', why: 'It has nothing to do with downloading.' },
        { text: 'Create a new project and copy the code', why: 'The same line will fail there too.' }
      ],
      answer: 0,
      hint: 'Read the message as a sentence. What exactly was not found?' }
  ],
  quiz: [
    { q: 'What does the version catalog do?', options: ['Keeps all versions in one place', 'Downloads apps', 'Lists the screens'], answer: 0, explain: 'libs.versions.toml.' },
    { q: 'When do you need a sync?', options: ['After changing a Gradle file', 'After every change to Kotlin code', 'Before every commit'], answer: 0, explain: 'The yellow bar reminds you.' },
    { q: 'Two libraries want OkHttp 4.9 and 4.10. What happens?', options: ['Gradle takes 4.10', 'Both are in the app', 'The build always fails'], answer: 0, explain: 'The newest wins.' },
    { q: 'What does UP-TO-DATE after a task mean?', options: ['Nothing changed, so Gradle skipped it', 'The newest library was downloaded', 'The app is in the store'], answer: 0, explain: 'That is why later builds are fast.' },
    { q: 'Which number must rise with every upload to Google Play?', options: ['versionCode', 'versionName', 'minSdk'], answer: 0, explain: 'versionName is only for people.' }
  ],
  project: { id: 'cj-gradle-project', title: 'Write the update rules', kind: 'decision',
    instructions: '<p>Four people work on the bakery app. Last month somebody updated six libraries on a Friday, and the app crashed at the start. Write short rules: where versions live, how and when you update, what is checked before, and what to do when a sync fails.</p>',
    prompts: [{ label: 'Versions and updates', rows: 4 }, { label: 'Checks', rows: 3 }, { label: 'When a sync fails', rows: 3 }],
    checklist: ['All versions in the catalog.', 'Updates in a separate change, one group at a time.', 'Release notes are read.', 'Tests and a release build run before merging.', 'First red line first; no blind deleting of caches.'],
    model: '<p>Versions live only in libs.versions.toml. On the first Tuesday of the month one person updates, with one pull request per group: Compose BOM, then Kotlin, then the rest. They read the release notes. Before merging, CI runs the tests and builds the release version, and somebody opens the app on a phone. If a sync fails: read the first red line, compare the version with the library\'s page, undo the last change if ten minutes do not help. No updates on Fridays.</p>',
    hint: 'What would have made it easy to find the guilty one of six libraries?' }
});
