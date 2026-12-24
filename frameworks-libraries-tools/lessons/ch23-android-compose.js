// Frameworks, Libraries & Tools · Chapter 23 · Jetpack Compose and Android Studio: the questions for the final exam. The lessons are in ch23-compose/

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'In Kotlin, nickname ?: "Guest" returns:', options: ['nickname if not null, otherwise "Guest"', 'Always "Guest"', 'A crash on null'], answer: 0, explain: 'The Elvis operator.' },
  { q: 'Which Compose state survives a screen rotation?', options: ['rememberSaveable (and ViewModel state)', 'Plain remember', 'A local var'], answer: 0, explain: 'Activity recreation clears remember.' },
  { q: 'Hoisting state in Compose means:', options: ['Passing a value down and an onChange lambda up', 'Moving state to a database', 'Using global variables'], answer: 0, explain: 'Stateless components.' },
  { q: 'Where should Android network calls run?', options: ['In a coroutine off the main thread (Retrofit suspend functions are main-safe)', 'On the main thread', 'In onDraw'], answer: 0, explain: 'NetworkOnMainThreadException.' },
  { q: 'Which Android release build step can break reflection-based code?', options: ['R8 shrinking and obfuscation', 'Logcat', 'The Emulator'], answer: 0, explain: 'Add keep rules.' },
  { q: 'In Android Studio, what do you do after changing a build file?', options: ['Sync the project with Gradle', 'Restart the phone', 'Delete the build folder'], answer: 0, explain: 'Until then the editor does not know the new libraries.' },
  { q: 'An app crashes. Where do you find the cause?', options: ['In Logcat, at Caused by and the first line of your own code', 'In the Layout Inspector', 'In strings.xml'], answer: 0, explain: 'Read the stack trace from there.' },
  { q: 'Modifier.background(red).padding(16.dp) puts the padding:', options: ['Inside the red area', 'Outside the red area', 'Nowhere'], answer: 0, explain: 'Modifiers work from left to right, from outside to inside.' },
  { q: 'Why does LazyColumn need key = { it.id }?', options: ['So that the state stays with its row', 'So that it scrolls faster', 'It is required by the compiler'], answer: 0, explain: 'Without a key, the position counts.' },
  { q: 'In Navigation 3, the back stack is:', options: ['An ordinary list of keys that you own', 'A hidden object of the system', 'A file in res/navigation'], answer: 0, explain: 'Add a key to open a screen, remove it to go back.' },
  { q: 'What must a ViewModel never hold?', options: ['An activity or a composable', 'A repository', 'A StateFlow'], answer: 0, explain: 'The old window could not be cleared away.' },
  { q: 'In an offline-first Android app, the screen reads from:', options: ['Room, and the network fills it', 'The network, with Room as a backup', 'SharedPreferences'], answer: 0, explain: 'One truth. Queries with Flow keep the screen up to date.' },
  { q: 'Which layout decision survives split screen and foldables?', options: ['Two panes when the window is at least 840 dp wide', 'Two panes when the device is a tablet', 'Two panes in landscape'], answer: 0, explain: 'The window counts, not the device.' },
  { q: 'How do you let a customer add one photo?', options: ['With the photo picker, without a permission', 'With permission for all photos', 'With WorkManager'], answer: 0, explain: 'The person chooses, and the app gets only that photo.' },
  { q: 'Why is a release rolled out in steps?', options: ['A published version cannot be called back', 'Google Play is slow', 'The bundle is too large'], answer: 0, explain: 'At 5%, a mistake hits only a few people.' }
);
