window.LESSONS.push({
  id: 'rn-libraries',
  title: 'The libraries behind a React Native app',
  summary: 'React Native draws screens, Expo adds the tools and the phone features, and a handful of community libraries do the rest. This lesson maps them: for screens, data, the device, quality and shipping, which older names you will still meet, and how to choose.',
  sections: [
    { heading: 'The problem', html: fm`
You know React. You want to build a phone app with it, so you search for "React Native". Within an hour you have met Expo, Expo Go, EAS, Hermes, Metro, React Navigation, Expo Router, Reanimated, FlashList, NativeWind and AsyncStorage. Which of them do you need? Which replace each other? And is Expo something else than React Native, or the same?

This lesson gives you the map, so that every name in the rest of the chapter has a place.` },
    { heading: 'How it works', html: fm`
A React Native app stands on four layers. Each one uses the layer below it.

<table><tr><th>Layer</th><th>What it does</th><th>Who makes it</th></tr><tr><td>**Your app**</td><td>Components, rules and data of the bakery</td><td>You</td></tr><tr><td>**Community libraries**</td><td>One job each: lists, animation, server data, forms</td><td>Companies and volunteers</td></tr><tr><td>**Expo**</td><td>A framework around React Native: start a project, move between screens, use the camera, build and send to the stores</td><td>The company Expo, open source</td></tr><tr><td>**React Native**</td><td>Turns ‹<View>› and ‹<Text>› into real views of iOS and Android</td><td>Meta and many others, open source</td></tr></table>

**React** itself is a separate library. It knows components, props, state and hooks, but nothing about screens. On the web, ‹react-dom› draws for it. On a phone, ‹react-native› does.

**Is Expo a must?** No, but the React Native documentation itself recommends to start with a framework, and Expo is the one it names. You can still add any Swift or Kotlin code later ([[#rn-native|lesson 26.17]]). "Expo or React Native?" is therefore not a real question today. An Expo app **is** a React Native app.

Pick a job in the infographic to see which library does it.` },
    { heading: 'Under the hood', html: fm`
**Why are so many parts not included?** React Native once contained a camera roll, storage, a navigator and a web view. Every new version had to wait until all parts were ready. So the team moved them out: the core stayed small, and each part now has its own team and its own releases.

The price: these parts have to fit together. A library with Swift and Kotlin code inside is built for certain versions of React Native. That is the most common cause of a broken build.

**The Expo SDK solves this with one number.** SDK 58 means: React Native 0.88, React 19.3 and about a hundred libraries in versions that were tested together. If you install with ‹npx expo install› and not with ‹npm install›, you get the version that fits your SDK. A new SDK comes out about three times a year.

**Two kinds of libraries.** Some are only JavaScript, for example Zustand. They always fit. Others bring native code, for example Reanimated or the camera. For those, the app itself has to be built again. This difference comes up in the whole chapter: when you try the app, when you build it, and when you send a fix to people's phones.` },
    { heading: 'Worked example', html: fm`
The libraries of a small but real app: the bakery with a menu from the internet, a basket that is saved, and notifications. This is the important part of its ‹package.json›:

~~~
{
  "dependencies": {
    "expo": "~58.1.5",                              // the SDK: it sets the rhythm
    "react": "19.3.0",
    "react-native": "0.88.2",

    "expo-router": "~58.1.2",                       // from screen to screen
    "react-native-safe-area-context": "~5.11.1",    // keep clear of the camera and corners
    "react-native-reanimated": "4.7.1",             // movement
    "react-native-gesture-handler": "~3.3.0",       // swipe and drag

    "@tanstack/react-query": "^5.108.9",            // data from the server
    "zustand": "^5.1.1",                            // the basket, shared by all screens
    "expo-sqlite": "~58.0.20",                      // saved orders
    "expo-notifications": "~58.1.12"                // "Your bread is ready"
  },
  "devDependencies": {
    "typescript": "~6.0.3",
    "jest-expo": "~58.0.18",
    "@testing-library/react-native": "^14.1.1"
  }
}
~~~

- Names that start with ‹expo-› belong to the SDK. Their number starts with the SDK number.
- ‹~58.0.20› allows small repairs only. ‹^5.1.1› allows new functions too. You know this from [[#semver|the lesson about version numbers]].
- ‹devDependencies› do not end up in the app.
- Eleven libraries are enough for a real app. (A real ‹package.json› has no comments. They are only here for you.)` },
    { heading: 'In real tools', html: fm`
- **[reactnative.directory](https://reactnative.directory)** lists the community libraries. You can filter: works with the New Architecture, tested with Expo, last update.
- **[docs.expo.dev](https://docs.expo.dev/versions/latest/)** describes each part of the SDK, with the platforms it runs on.
- **‹npx expo install --check›** compares your versions with those of the SDK and offers to repair them.
- **‹npx expo-doctor›** also looks for old libraries, doubles and wrong settings.
- **Who uses it:** Discord, Shopify, Coinbase, Bluesky and parts of Microsoft Office and Facebook.` },
    { heading: 'Common mistakes', html: fm`
- **Following an old tutorial.** ‹expo eject›, ‹react-native link›, ‹expo-av›, "the bridge" and class components tell you that a page is old.
- **‹npm install› for a library with native code.** You get the newest version, not the one that fits. Use ‹npx expo install›.
- **Two libraries for one job**, such as FlatList here, FlashList there, and a third one in the settings.
- **A React library for the web.** Everything that draws ‹<div>› or needs the browser's document does not work on a phone. Libraries with only logic, such as Zod or date-fns, do.
- **Adding a library for three lines of code.** You will have to update it for years.` },
    { heading: 'Best practices', html: fm`
- Look in the Expo SDK first, then in the directory.
- Before you add one, check three things: the last release, the open problems, and "New Architecture: yes". Since React Native 0.82, there is no other architecture.
- Keep all versions as the SDK wants them.
- Go to each new SDK within a few months. Small steps are easy. Three at once are not.` }
  ],
  recap: [
    'React knows components and state, React Native draws them with views of the phone.',
    'Expo is a framework around React Native: tools, navigation, phone features, builds.',
    'An SDK number stands for a set of versions that were tested together.',
    'npx expo install picks the version that fits.',
    'Libraries with native code need a new build of the app, JavaScript libraries do not.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'rx-layers', title: 'Which layer is it?',
      instructions: '<p>Sort each part by the layer it belongs to.</p>',
      buckets: ['React', 'React Native', 'Expo', 'Community'],
      items: [
        { text: 'useState and useEffect', bucket: 'React', why: 'The same hooks as on the web.' },
        { text: '<View>, <Text> and StyleSheet', bucket: 'React Native', why: 'The core components.' },
        { text: 'Files in app/ become screens', bucket: 'Expo', why: 'Expo Router.' },
        { text: 'A cache for data from the server', bucket: 'Community', why: 'TanStack Query, the same library as on the web.' },
        { text: 'Take a photo', bucket: 'Expo', why: 'expo-camera and expo-image-picker are part of the SDK.' },
        { text: 'Turning <Text> into a real label of iOS', bucket: 'React Native', why: 'Its renderer does that.' },
        { text: 'A shared basket in a small store', bucket: 'Community', why: 'Zustand.' },
        { text: 'Building the app on a server and signing it', bucket: 'Expo', why: 'EAS Build, a service of Expo.' }
      ],
      hint: 'React has no idea of screens. Expo is about phone features and tools.' },
    { id: 'rx-doctor', title: 'Write a small expo-doctor',
      instructions: '<p>Write <code>check(sdk, installed)</code>. <code>sdk</code> maps names to the version range of the SDK, always in the form <code>\'~58.0.20\'</code>. <code>installed</code> maps names to exact versions.</p><p>Return a list of messages, in the order of <code>installed</code>: <code>\'expo-camera: 57.0.3, expected ~58.0.15\'</code> for each library that does not fit. <code>~58.0.15</code> fits when the first two numbers are the same and the third is <b>at least</b> as high. Ignore libraries that the SDK does not know.</p>',
      starter: `function check(sdk, installed) {
  return Object.keys(installed);
}`,
      solution: `function check(sdk, installed) {
  const out = [];
  for (const [name, version] of Object.entries(installed)) {
    const range = sdk[name];
    if (!range) continue;
    const [a, b, c] = range.slice(1).split('.').map(Number);
    const [x, y, z] = version.split('.').map(Number);
    if (x !== a || y !== b || z < c) out.push(name + ': ' + version + ', expected ' + range);
  }
  return out;
}`,
      tests: `
        const sdk = { 'expo-camera': '~58.0.15', 'expo-router': '~58.1.2', 'react-native-reanimated': '~4.7.1' };
        test('all well', () => assertEqual(check(sdk, { 'expo-camera': '58.0.15', 'expo-router': '58.1.9' }), []));
        test('an old one', () => assertEqual(check(sdk, { 'expo-camera': '57.0.3' }), ['expo-camera: 57.0.3, expected ~58.0.15']));
        test('a repair is missing', () => assertEqual(check(sdk, { 'expo-camera': '58.0.9' }), ['expo-camera: 58.0.9, expected ~58.0.15']));
        test('too new is wrong as well', () => assertEqual(check(sdk, { 'react-native-reanimated': '4.8.0' }), ['react-native-reanimated: 4.8.0, expected ~4.7.1']));
        test('10 is more than 2', () => assertEqual(check(sdk, { 'expo-router': '58.1.10' }), []));
        test('unknown libraries', () => assertEqual(check(sdk, { zustand: '5.1.1' }), []));
      `,
      hint: 'Compare numbers, not texts: as text, "10" comes before "2".' },
    { kind: 'scenario', type: 'choice', id: 'rx-old-guide', title: 'Which guide do you follow?',
      instructions: '<p>You search for "React Native tabs" and find four guides. Which one do you follow for a new app?</p>',
      options: [
        { text: 'Files in src/app and a _layout.tsx with tabs, SDK 58', why: 'Expo Router, in the current SDK.' },
        { text: 'Run expo eject, then react-native link react-native-tabs', why: 'Both commands are gone for years.' },
        { text: 'createBottomTabNavigator inside a NavigationContainer', why: 'React Navigation. Good code in an older app, and Expo Router grew out of it. For a new Expo app, take the files.' },
        { text: 'react-router-dom with links at the bottom', why: 'Made for browsers. It draws HTML links.' }
      ],
      answer: 0,
      hint: 'Look for the SDK number and for the names in the infographic.' }
  ],
  quiz: [
    { q: 'What does React Native do that React does not?', options: ['Turn components into views of iOS and Android', 'Provide useState', 'Compare the old and new tree'], answer: 0, explain: 'On the web, react-dom has this job.' },
    { q: 'What does "Expo SDK 58" stand for?', options: ['A set of library versions that were tested together', 'The 58th version of React', 'An app for your phone'], answer: 0, explain: 'React Native 0.88, React 19.3 and about a hundred libraries.' },
    { q: 'Why npx expo install and not npm install?', options: ['It picks the version that fits your SDK', 'It is faster', 'npm does not work with React Native'], answer: 0, explain: 'npm would take the newest one.' },
    { q: 'You add a library with Swift and Kotlin code. What follows?', options: ['The app has to be built again', 'Nothing, just save the file', 'It only runs in the browser'], answer: 0, explain: 'JavaScript can be reloaded. Native code is part of the app itself.' },
    { q: 'Which library from the web works in React Native without changes?', options: ['Zod, which checks data', 'A date picker made of <div>', 'A chart that draws into the document'], answer: 0, explain: 'Only logic, nothing drawn.' }
  ],
  project: { id: 'rx-map-project', title: 'Choose the libraries for the bakery app', kind: 'decision',
    instructions: '<p>The bakery wants an app for iPhone and Android: menu with pictures, basket, order history without internet, and a message when an order is ready. The web team knows React and uses TanStack Query. Choose the libraries and say why. Name one that you leave out on purpose.</p>',
    prompts: [{ label: 'Screens and navigation', rows: 3 }, { label: 'Data, basket and saving', rows: 3 }, { label: 'Phone features', rows: 2 }, { label: 'Left out, and why', rows: 2 }],
    checklist: ['Expo with one SDK version.', 'Expo Router for the screens.', 'TanStack Query, because the team knows it.', 'A database for the order history, not one large text.', 'Something is left out with a reason.'],
    model: '<p>Screens: Expo SDK 58 with Expo Router; Expo Image for the pictures. Data: TanStack Query for the server, because the web team knows it and can share code; Zustand for the basket; expo-sqlite for the order history, so that it can be searched without internet. Phone: expo-notifications. Left out: a large kit of ready-made components. Six screens can be built with the core components, and the bakery wants its own look.</p>',
    hint: 'Go through the wishes one by one, and open the infographic for each.' }
});
