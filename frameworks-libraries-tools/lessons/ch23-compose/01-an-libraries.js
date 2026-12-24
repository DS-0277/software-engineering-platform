window.LESSONS.push({
  id: 'an-libraries',
  title: 'The libraries behind an Android app',
  summary: 'Jetpack Compose is one of two ways to build Android screens, and one of dozens of Jetpack libraries. This lesson maps the libraries a real Android app uses: for screens, data, the device, background work, AI and quality, which older names you will still meet, and how to choose.',
  sections: [
    { heading: 'The problem', html: fm`
You decide to build an Android app in Kotlin and start reading. Within an hour you have met Compose, Views, Fragments, Jetpack, Hilt, Room, Retrofit, LiveData, RxJava and Play services. Which of them do you need? Which replace each other? And is Compose not "the" framework?

Kotlin is the **language**. A **library** or **framework** is ready-made code you call from it. This lesson gives you the map, so that every name in the rest of the chapter has a place.` },
    { heading: 'How it works', html: fm`
The code in an Android app comes from four places:

<table><tr><th>Where from</th><th>What it is</th><th>Examples</th></tr><tr><td>**The Android system**</td><td>Built into every phone. New functions arrive with a new Android version, and older phones do not have them.</td><td>‹Activity›, notifications, sensors</td></tr><tr><td>**Jetpack**</td><td>Google's libraries, packed into your app. They work the same on old and new phones. Their names start with ‹androidx›.</td><td>Compose, ViewModel, Navigation, Room, CameraX</td></tr><tr><td>**Google Play services**</td><td>Google's services on phones with the Play Store. Phones without it, for example many sold in China, cannot use them.</td><td>Maps, location, push messages, ML Kit</td></tr><tr><td>**The community**</td><td>Open-source libraries from other companies and people.</td><td>Retrofit, OkHttp, Ktor, Coil, Koin</td></tr></table>

**Two ways to build screens.** **Jetpack Compose** describes a screen in Kotlin functions, and the screen follows your data. The older **Views** system describes a screen in XML files, and your code changes the objects on it by hand. Google calls its direction **Compose First**: since May 2026 new features come to Compose, and Views, Fragments and ‹RecyclerView› get only important repairs. They are not switched off. Millions of screens still use them, so [[#an-views|lesson 23.18]] teaches you to read them.

Pick a job in the infographic to see which library does it.` },
    { heading: 'Under the hood', html: fm`
**Why is Jetpack not part of Android itself?** Phones get new Android versions late, or never. If Compose were part of the system, you would have to wait years until enough people have it. So Jetpack libraries travel **inside your app**. You decide when to update them, and an app with ‹minSdk = 26› can use this month's Compose on a phone from 2017.

The price is size: every library makes the app larger. A tool called R8 removes the parts you never call when you build the version for the store. You meet it in [[#androidship|lesson 23.26]].

**What Compose stands on.** Compose does not use the old ‹Button› or ‹TextView›. It draws text, shapes and pictures itself on one empty View. That is why it looks the same on all versions, and why the two systems can live on one screen.

**The Compose BOM.** Compose consists of many libraries, each with its own version number. A **BOM** (bill of materials) is a list of versions that were tested together. You choose one version for the BOM and leave out all the others.` },
    { heading: 'Worked example', html: fm`
The dependencies of a small but real app: the bakery with a menu from the internet, saved on the phone.

~~~
dependencies {
    // Screens
    implementation(platform(libs.compose.bom))      // the tested set of versions
    implementation(libs.compose.material3)          // buttons, bars, themes
    implementation(libs.compose.ui.tooling.preview) // @Preview
    implementation(libs.androidx.activity.compose)  // connects a screen to the app
    implementation(libs.androidx.navigation3.ui)    // from screen to screen
    implementation(libs.androidx.lifecycle.viewmodel.compose)

    // Data
    implementation(libs.retrofit)                   // asks the server
    implementation(libs.androidx.room3.runtime)     // saves on the phone
    ksp(libs.androidx.room3.compiler)               // writes code while building
    implementation(libs.coil.compose)               // pictures from the internet

    // Quality
    testImplementation(libs.junit)
    androidTestImplementation(libs.compose.ui.test.junit4)
}
~~~

- ‹libs.…› are names from a list of versions that you keep in one file. [[#an-gradle|Lesson 23.4]] shows it.
- ‹platform(…)› is the BOM. Because of it, the lines below need no version.
- ‹ksp(…)› is not in the app. It is a helper that writes code during the build.
- ‹testImplementation› is only for tests, so your users never download it.` },
    { heading: 'In real tools', html: fm`
- **[developer.android.com/jetpack](https://developer.android.com/jetpack/androidx/versions)** lists every Jetpack library with its newest stable version. Look for the word "stable". Alpha versions may change next week.
- **[Google's sample "Now in Android"](https://github.com/android/nowinandroid)** is a complete app that uses most libraries of this chapter.
- **New project** in Android Studio starts you with Compose, Material 3 and a version list.
- **The Kotlin side** of coroutines and Flow is in the [[kt:why-coroutines|Kotlin course]]. This chapter uses them and does not explain them again.` },
    { heading: 'Common mistakes', html: fm`
- **Following an old tutorial.** ‹AsyncTask›, ‹LiveData› in new code, ‹kapt› and Material 2 tell you that a page is old. Check the date.
- **Mixing up Material 2 and Material 3.** Both have a ‹Button›. The import ‹androidx.compose.material3› is the one you want.
- **Setting the version of every Compose library by hand.** Sooner or later two of them do not fit together.
- **Adding a library for three lines of code.** You will have to update it for years.
- **Relying on Play services without a plan B**, if you also want to sell in shops other than Google Play.` },
    { heading: 'Best practices', html: fm`
- Start with Jetpack. Add a community library when it does something Jetpack does not.
- Before you add one, look at three things: the last release, the open problems, and who maintains it.
- Use stable versions in an app that people pay for.
- Update little and often. Ten small updates are easier than one large one.` }
  ],
  recap: [
    'Kotlin is the language; Compose, Room and Retrofit are libraries you call from it.',
    'Jetpack libraries travel inside your app and work on old phones.',
    'New screens: Compose. Views still exist and get only important repairs.',
    'The Compose BOM picks versions that fit together.',
    'LiveData, RxJava, kapt and Material 2 are signs of older code.'
  ],
  exercises: [
    { id: 'cj-bom', title: 'Resolve the versions',
      instructions: '<p>Write <code>resolve(bom, deps)</code>. <code>bom</code> maps library names to versions. <code>deps</code> is a list of strings: <code>\'material3\'</code> takes its version from the BOM, and <code>\'retrofit:3.0.0\'</code> brings its own. If a library is in the BOM and also has its own version, its own version wins.</p><p>Return an object of name to version. Without any version, throw <code>Error(\'No version for coil\')</code>.</p>',
      starter: `function resolve(bom, deps) {
  return { ...bom };
}`,
      solution: `function resolve(bom, deps) {
  const out = {};
  for (const dep of deps) {
    const [name, own] = dep.split(':');
    const version = own || bom[name];
    if (!version) throw new Error('No version for ' + name);
    out[name] = version;
  }
  return out;
}`,
      tests: `
        const bom = { ui: '1.13.1', material3: '1.5.0', foundation: '1.13.1' };
        test('from the BOM', () => assertEqual(resolve(bom, ['material3']), { material3: '1.5.0' }));
        test('only what you ask for', () => assertEqual(Object.keys(resolve(bom, ['ui', 'material3'])), ['ui', 'material3']));
        test('own version', () => assertEqual(resolve(bom, ['retrofit:3.0.0']), { retrofit: '3.0.0' }));
        test('own version wins', () => assertEqual(resolve(bom, ['ui:1.14.0-alpha02']), { ui: '1.14.0-alpha02' }));
        test('no version', () => assertThrows(() => resolve(bom, ['coil']), 'No version for coil'));
      `,
      hint: 'The BOM does not add libraries. It only answers "which version?" for those you ask for.' },
    { kind: 'scenario', type: 'sort', id: 'cj-where-from', title: 'Where does it come from?',
      instructions: '<p>Sort each part of an app by the place it comes from.</p>',
      buckets: ['Android system', 'Jetpack', 'Play services', 'Community'],
      items: [
        { text: 'androidx.compose.material3', bucket: 'Jetpack', why: 'androidx is the family name of Jetpack.' },
        { text: 'Retrofit, which asks a server for data', bucket: 'Community', why: 'Made by the company Block, open source.' },
        { text: 'The dialog that asks for the camera permission', bucket: 'Android system', why: 'The system draws it, so that an app cannot fake it.' },
        { text: 'Push messages through Firebase', bucket: 'Play services', why: 'They arrive through Google\'s part of the phone.' },
        { text: 'Room, the database', bucket: 'Jetpack', why: 'androidx.room3. It travels inside the app.' },
        { text: 'Coil, which loads pictures', bucket: 'Community', why: 'Small, written for Kotlin and Compose.' }
      ],
      hint: 'androidx means Jetpack. Google services that need the Play Store are Play services.' },
    { kind: 'scenario', type: 'choice', id: 'cj-old-guide', title: 'Which guide do you follow?',
      instructions: '<p>You search for "Android list with images" and find four guides. Which one do you follow for a new app?</p>',
      options: [
        { text: 'LazyColumn with items(), Coil\'s AsyncImage, imports from material3', why: 'Compose, a current image library and Material 3.' },
        { text: 'RecyclerView with an Adapter and a ViewHolder', why: 'Good code for the Views system. Useful in an older app, not for a new one.' },
        { text: 'LazyColumn, imports from androidx.compose.material', why: 'Without the 3 it is Material 2, which gets no new features.' },
        { text: 'A ListView filled by an AsyncTask', why: 'AsyncTask has been deprecated since 2019.' }
      ],
      answer: 0,
      hint: 'Look at the names: which belong to Compose, and which Material is it?' }
  ],
  quiz: [
    { q: 'What is Jetpack?', options: ['A collection of Google libraries that travel inside your app', 'A part of the Android system', 'A programming language'], answer: 0, explain: 'That is why they also work on older phones.' },
    { q: 'What does "Compose First" mean for Views?', options: ['They keep working but get only important repairs', 'They stop working in 2027', 'They are now written in Compose'], answer: 0, explain: 'New features come to Compose.' },
    { q: 'What does the Compose BOM do?', options: ['Chooses versions that fit together', 'Adds all Compose libraries to the app', 'Makes the build faster'], answer: 0, explain: 'You still list the libraries you want.' },
    { q: 'Which import shows Material 3?', options: ['androidx.compose.material3.Button', 'androidx.compose.material.Button', 'android.widget.Button'], answer: 0, explain: 'The last one belongs to Views.' },
    { q: 'Why might a phone have no push messages through Firebase?', options: ['It has no Google Play services', 'It uses Compose', 'Its screen is too small'], answer: 0, explain: 'Firebase messages need them.' }
  ],
  project: { id: 'cj-map-project', title: 'Choose the libraries for the bakery app', kind: 'decision',
    instructions: '<p>The bakery wants an app: menu with pictures, basket, order history without internet, a map of the shops, and a message when an order is ready. Choose the libraries and say why. Name one that you leave out on purpose.</p>',
    prompts: [{ label: 'Screens and navigation', rows: 3 }, { label: 'Data and pictures', rows: 3 }, { label: 'Map and messages', rows: 2 }, { label: 'Left out, and why', rows: 2 }],
    checklist: ['Compose with Material 3 and the BOM.', 'One networking library, not two.', 'Room for the order history.', 'Play services named for map and messages, with a thought about phones without them.', 'Something is left out with a reason.'],
    model: '<p>Screens: Compose with Material 3, versions from the BOM; Navigation 3 between screens. Data: Retrofit for the server, Room for the history, Coil for pictures. Map: Google Maps for Compose; messages: Firebase Cloud Messaging. Both need Play services, so phones without them get a list of addresses and an SMS. Left out: Hilt, because three screens can be connected by hand. We look at it again when the app grows.</p>',
    hint: 'Go through the wishes one by one, and open the infographic for each.' }
});
