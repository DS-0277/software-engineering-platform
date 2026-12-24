window.LESSONS.push({
  id: 'rn-tour',
  title: 'A tour of an Expo project',
  summary: 'Start a new project, find your way through its files, run it in a simulator or on your own phone, and understand the difference between Expo Go and a development build. With a simulated editor, terminal and phone.',
  sections: [
    { heading: 'The problem', html: fm`
You run one command, and twenty files appear. A black and white square is in the terminal. Your phone wants an app called Expo Go. A colleague says: "Forget Expo Go, make a development build." You change the name of the app, save, and nothing happens.

This lesson walks through a new project once: which files are yours, how your code gets to the phone, and which changes show at once, which need a restart, and which need a new build.` },
    { heading: 'How it works', html: fm`
**Three commands to the first screen:**

~~~
npx create-expo-app@latest little-oven
cd little-oven
npx expo start
~~~

You need Node.js 22.13 or newer, and an editor. The last command starts **Metro**, the bundler. It puts your files together and hands them to the phone. In its terminal window you press ‹i› for an iPhone simulator, ‹a› for an Android emulator, ‹w› for the browser, ‹r› to reload, and ‹j› for the debugger.

**The files that matter:**

<table><tr><th>File or folder</th><th>What it is</th></tr><tr><td>‹src/app/›</td><td>The screens. Each file is one screen, and ‹index.tsx› is the first</td></tr><tr><td>‹src/app/_layout.tsx›</td><td>The frame around the screens: tabs, headers, theme</td></tr><tr><td>‹src/components/›, ‹src/hooks/›</td><td>Your own parts</td></tr><tr><td>‹assets/›</td><td>The app icon, pictures, fonts</td></tr><tr><td>‹app.json›</td><td>Settings of the app: name, icon, link address, plugins</td></tr><tr><td>‹package.json›</td><td>Libraries and their versions</td></tr><tr><td>‹tsconfig.json›</td><td>TypeScript, and the short form ‹@/› for ‹src/›</td></tr></table>

There is **no** ‹ios› and no ‹android› folder. Expo writes them when it builds the app. More about that in a moment.

**Three places to run it:**

- **iPhone simulator**: only on a Mac with Xcode. Fast, but without a camera.
- **Android emulator**: comes with Android Studio, on every computer.
- **Your own phone**: the truth. Real speed, real thumbs, real camera.` },
    { heading: 'Under the hood', html: fm`
A React Native app has two halves:

- **The native half**: React Native itself, the Hermes engine, the camera, everything in Swift, Kotlin and C++. It is compiled into the app and then never changes, until you install the app again.
- **The JavaScript half**: your code. The app loads it when it starts, and during development it comes from Metro on your computer.

**Expo Go** is a finished native half from the App Store or Play Store, with most parts of the SDK inside. You scan the square, and it loads your JavaScript half. That is perfect for the first days. But you cannot put anything into it: not your icon, not your name, not a library with its own native code, and it always supports exactly one SDK.

A **development build** is your own Expo Go: your app, with your native libraries, your name and your icon, and with the developer menu inside. You make it once with ‹npx expo run:ios› or ‹npx expo run:android›, or on Expo's servers with ‹eas build --profile development›. After that you work as fast as before: only the JavaScript half changes.

**So there are three kinds of changes:**

- **Your code**: visible in under a second. This is **Fast Refresh**, and the state of the screen survives in most cases.
- **Settings like the name or a link address in ‹app.json›**: stop Metro, start it again, and for the name and the icon also build again.
- **A library with native code, or a plugin**: a new development build.

**Where are ‹ios› and ‹android›?** Expo creates them from ‹app.json› with a step called **prebuild**. They are a result, like a compiled file, so they are not in Git. This is called **Continuous Native Generation**. The gain: an update of React Native does not touch hundreds of lines in native projects, because nobody has edited them.` },
    { heading: 'Worked example', html: fm`
The settings file of our bakery app:

~~~
{
  "expo": {
    "name": "Little Oven",
    "slug": "little-oven",
    "scheme": "littleoven",
    "version": "1.0.0",
    "icon": "./assets/images/icon.png",
    "userInterfaceStyle": "automatic",
    "ios": { "bundleIdentifier": "com.littleoven.app" },
    "android": { "package": "com.littleoven.app" },
    "plugins": [
      "expo-router",
      ["expo-camera", { "cameraPermission": "Scan the code on your loyalty card." }]
    ],
    "experiments": { "typedRoutes": true, "reactCompiler": true }
  }
}
~~~

- ‹name› stands under the icon on the phone.
- ‹scheme› makes links like ‹littleoven://bread/7› open the app.
- ‹bundleIdentifier› and ‹package› are the names for the stores. You can never change them after the first release.
- ‹userInterfaceStyle: "automatic"› allows dark mode.
- A **plugin** changes the native projects during prebuild. Here it writes the sentence that iOS shows when the app asks for the camera.
- If you need logic, name the file ‹app.config.ts› and export the same object from it.` },
    { heading: 'In real tools', html: fm`
- **VS Code** with the extension **Expo Tools** completes ‹app.json› and starts the debugger.
- **The developer menu** opens when you shake the phone, or with ‹m› in the terminal.
- **‹npx expo start --tunnel›** helps when phone and computer are not in the same network, for example with the guest Wi-Fi of a café.
- **Expo Orbit** is a small program for the menu bar that installs builds on simulators with one click.
- **‹npm run reset-project›** clears the example screens out of a new project.
- **[snack.expo.dev](https://snack.expo.dev)** runs React Native in the browser, like this course, and also on real phones.` },
    { heading: 'Common mistakes', html: fm`
- **Editing files in ‹ios› or ‹android›** and losing the change at the next prebuild. Write it into ‹app.json› or into a config plugin ([[#rn-native|lesson 26.17]]).
- **Staying with Expo Go too long.** Sign-in, notifications and purchases need your own app. Change to a development build in the first week.
- **"It does not connect."** Phone and computer have to be in the same network, and a firewall may block port 8081.
- **Searching for a mistake in your code when an old bundle is running.** ‹npx expo start --clear› empties Metro's cache.
- **Only looking at the simulator.** It has the speed of your computer and a mouse in place of a thumb.` },
    { heading: 'Best practices', html: fm`
- Have the app on a real, older Android phone from day one.
- Commit ‹package-lock.json›, but not ‹ios›, ‹android›, ‹node_modules› or ‹.expo›.
- Import with ‹@/components/bread-card› and not with ‹../../../›.
- Write down in the README which kind of build the project needs, and how a new colleague gets it.` },
    { heading: 'Build it with Expo', html: fm`
**On your own computer:** run the three commands at the top. Install Expo Go on your phone and scan the square with the camera. If the store version of Expo Go does not know your SDK yet, press ‹i›, ‹a› or ‹w› in the terminal instead. Then:

1. Open ‹src/app/index.tsx› and change a text. Watch how fast it arrives.
2. Run ‹npm run reset-project›, and paste the bakery card from [[#rn-from-web|lesson 26.2]] into ‹src/app/index.tsx›.
3. Shake the phone and look through the developer menu.` }
  ],
  recap: [
    'create-expo-app makes a project, expo start runs Metro, i, a and w open it.',
    'Files in src/app are screens, app.json holds the settings of the app.',
    'An app has a native half, which is built, and a JavaScript half, which is loaded.',
    'Expo Go is a ready-made native half for the start, a development build is your own.',
    'Code shows at once, native changes need a new build.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'rx-which-change', title: 'Save, restart or build?',
      instructions: '<p>You work with a development build. What does each change need before you can see it?</p>',
      buckets: ['Only save', 'Start Metro again', 'A new build'],
      items: [
        { text: 'A new colour for the button', bucket: 'Only save', why: 'Fast Refresh.' },
        { text: 'npx expo install expo-camera', bucket: 'A new build', why: 'The camera is native code. It has to be in the app.' },
        { text: 'A new icon for the home screen', bucket: 'A new build', why: 'The icon is packed into the app.' },
        { text: 'A new screen, src/app/about.tsx', bucket: 'Only save', why: 'Expo Router finds the file at once.' },
        { text: 'A new line in babel.config.js', bucket: 'Start Metro again', why: 'Metro reads its settings when it starts. Add --clear.' },
        { text: 'npm install zod', bucket: 'Only save', why: 'Only JavaScript. Metro finds it.' },
        { text: 'A new value in the file .env', bucket: 'Start Metro again', why: 'It is read at the start. (With --clear, to be sure.)' },
        { text: 'Another sentence for the camera permission', bucket: 'A new build', why: 'A plugin writes it into the native project.' }
      ],
      hint: 'Is it in the JavaScript half, in the settings of Metro, or in the native half?' },
    { id: 'rx-alias', title: 'Where does @/ lead?',
      instructions: '<p>Write <code>resolve(from, path)</code>. It finds out which file an import means.</p><ul><li><code>@/x</code> means <code>src/x</code>, wherever the importing file is.</li><li><code>./x</code> starts in the folder of the file <code>from</code>, and each <code>../</code> goes one folder up.</li><li>Everything else is a library. Return <code>\'node_modules/\' + path</code>.</li></ul><p>File endings do not matter here: <code>resolve(\'src/app/index.tsx\', \'./menu\')</code> gives <code>\'src/app/menu\'</code>.</p>',
      starter: `function resolve(from, path) {
  return path;
}`,
      solution: `function resolve(from, path) {
  if (path.startsWith('@/')) return 'src/' + path.slice(2);
  if (!path.startsWith('.')) return 'node_modules/' + path;
  const parts = from.split('/').slice(0, -1);
  for (const p of path.split('/')) {
    if (p === '..') parts.pop();
    else if (p !== '.') parts.push(p);
  }
  return parts.join('/');
}`,
      tests: `
        test('short form', () => assertEqual(resolve('src/app/shop/index.tsx', '@/components/bread-card'), 'src/components/bread-card'));
        test('same folder', () => assertEqual(resolve('src/app/index.tsx', './menu'), 'src/app/menu'));
        test('one up', () => assertEqual(resolve('src/app/index.tsx', '../hooks/use-basket'), 'src/hooks/use-basket'));
        test('two up', () => assertEqual(resolve('src/app/shop/[id].tsx', '../../hooks/use-basket'), 'src/hooks/use-basket'));
        test('a library', () => assertEqual(resolve('src/app/index.tsx', 'expo-router'), 'node_modules/expo-router'));
        test('a library with @', () => assertEqual(resolve('src/app/index.tsx', '@tanstack/react-query'), 'node_modules/@tanstack/react-query'));
      `,
      hint: '@/ and @tanstack/ are not the same: check for the @ together with the slash.' },
    { kind: 'scenario', type: 'choice', id: 'rx-go-or-dev', title: 'Expo Go says no',
      instructions: '<p>You add a payment library with <code>npx expo install</code>. In Expo Go, the app now shows: <code>Invariant Violation: Your JavaScript code tried to access a native module that doesn\'t exist.</code> What do you do?</p>',
      options: [
        { text: 'Make a development build with npx expo run:android, and work with that from now on', why: 'The native half of the library is then part of your own app.' },
        { text: 'Install the library again', why: 'It is installed. But its native code is not in Expo Go.' },
        { text: 'npx expo start --clear', why: 'That empties the cache for JavaScript. The native half does not change.' },
        { text: 'Update Expo Go', why: 'It contains only the parts of the SDK, never a library of your choice.' }
      ],
      answer: 0,
      hint: 'Which half is missing? And can you add anything to Expo Go?' }
  ],
  quiz: [
    { q: 'What does Metro do?', options: ['It puts your files together and hands them to the phone', 'It compiles Swift code', 'It draws the views'], answer: 0, explain: 'It is the bundler, like Vite on the web.' },
    { q: 'What is a development build?', options: ['Your own app with the developer menu inside', 'The version for the store', 'Another name for Expo Go'], answer: 0, explain: 'With your icon and your native libraries.' },
    { q: 'Which file is the first screen?', options: ['src/app/index.tsx', 'App.html', 'app.json'], answer: 0, explain: 'Expo Router shows index first.' },
    { q: 'Why are there no ios and android folders in Git?', options: ['Expo creates them from app.json when it builds', 'They are secret', 'React Native does not need them'], answer: 0, explain: 'That step is called prebuild.' },
    { q: 'You add a library with Kotlin code. What does the phone need?', options: ['A new build of the app', 'Fast Refresh', 'A restart of the phone'], answer: 0, explain: 'Native code cannot be loaded later.' }
  ],
  project: { id: 'rx-readme', title: 'Write the README for a new colleague', kind: 'decision',
    instructions: '<p>Tomorrow somebody joins your team. They have a Windows laptop and an Android phone, and they know React for the web. The app uses the camera and a payment library. Write the part "Getting started" of the README, so that they see the app on their phone before lunch.</p>',
    prompts: [{ label: 'What has to be installed', rows: 3 }, { label: 'The commands, in order, with one sentence each', rows: 5 }, { label: 'If it does not work: the three most likely reasons', rows: 4 }, { label: 'Which changes need a new build', rows: 2 }],
    checklist: ['Node.js with a version, and Android Studio or a finished build to download.', 'A development build, not Expo Go, with the reason.', 'No step that needs a Mac.', 'Same network, cache, wrong version are mentioned.', 'Three commands or fewer to the running app.'],
    model: '<p><b>Install:</b> Node.js 22.13 or newer, Git, VS Code with Expo Tools. You do not need Android Studio: download our development build with the link in the team channel and install it on your phone. (Expo Go does not work for us, because the payment library has native code.)</p><p><b>Start:</b> <code>npm ci</code> installs exactly the versions of the lock file. <code>npx expo start</code> starts Metro. Open "Little Oven (dev)" on the phone and choose your computer from the list.</p><p><b>If it does not work:</b> 1. Phone and laptop are in different networks: use <code>npx expo start --tunnel</code>. 2. Something old is running: <code>npx expo start --clear</code>. 3. "Native module doesn\'t exist": your build is older than the code. Download the newest one.</p><p><b>New build:</b> after a new library with native code, or after changes to plugins, icon or name in app.json. Say so in the pull request.</p>',
    hint: 'iPhone apps can only be built on a Mac or in the cloud. For Android on Windows, that is no problem.' }
});
