window.LESSONS.push({
  id: 'ios-android-shared',
  title: 'iOS, Android or shared code',
  summary: 'SwiftUI, Compose, Flutter, React Native and Kotlin Multiplatform.',
  sections: [
    {
      heading: 'Two phones, one budget',
      html: `
<p>About seven of ten phones in the world run Android. In the USA, Japan and the UK, it's the iPhone that has around half or more. So hardly anybody can leave one of them out. That leaves four ways:</p>
<ol><li><b>Two native apps:</b> Swift with SwiftUI for the iPhone, Kotlin with Jetpack Compose for Android. The best result, twice the work.</li><li><b>React Native</b> (mostly with <b>Expo</b>): written in TypeScript, and on the screen are the phone's <b>own</b> buttons and lists.</li><li><b>Flutter:</b> written in Dart, and it <b>draws everything itself</b>. So it looks exactly the same everywhere.</li><li><b>Kotlin Multiplatform:</b> the <b>rules</b> are shared, the screens are native or shared with Compose.</li></ol>
<p>And number five: no app at all, but a good web page.</p>
`
    },
    {
      heading: 'What decides',
      html: `
<ul><li><b>What can the team do already?</b> TypeScript speaks for React Native, Kotlin for Kotlin Multiplatform. For Flutter, everybody learns Dart (quickly).</li><li><b>How close to the device?</b> For a camera and notifications, each way is good enough. For games, films, watches or very new functions of the phone, go native.</li><li><b>How should it look?</b> Like the phone: native or React Native. Exactly the same brand everywhere: Flutter.</li><li><b>How fast do fixes have to go out?</b> React Native can update parts of an app without a new review, as long as you keep to the rules of the stores.</li></ul>
`
    },
    {
      heading: 'The store is part of the stack',
      html: `
<p>Before an app gets to people, Apple or Google looks at it. Plan for it:</p>
<ul><li>A developer account <b>in the client's name</b> (Lesson 7.6)</li><li>A few days for the first review, and time for a refusal</li><li>Texts, screenshots, details about data protection</li><li>New versions of iOS and Android <b>every year</b>. An app that nobody looks after disappears from the store at some point.</li></ul>
`,
      tip: 'Look for the most difficult thing your app has to do (here: a large photo with a weak signal), and build only that first, on a real cheap Android phone.'
    }
  ],
  exercises: [
    {
      id: 'ios-android-shared-1',
      title: 'Everything the same?',
      instructions: `<p>Rosa wants the app to look exactly the same on the iPhone and on Android. "Our brand!" What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, everything the same, down to the back button', why: 'Then it feels wrong on both.' },
      { text: 'Colours, words and pictures the same. "Back", lists and date fields as people know them from their phone', why: 'The brand is recognised, and nobody has to learn anything.' },
      { text: 'Two completely different apps', why: 'Then nobody recognises it.' },
      { text: 'Only build it for the iPhone', why: 'In many countries you\'d lose most of the people.' }
    ],
      answer: 1,
      explain: 'People spend more time in all other apps together than in yours. Behave like them.'
    },
    {
      id: 'ios-android-shared-2',
      title: 'Which way fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Two native apps', 'React Native', 'Kotlin Multiplatform', 'Flutter'],
      items: [
      { text: 'An app for a watch that measures heart rhythm', bucket: 'Two native apps', why: 'As close to the device as possible.' },
      { text: 'A team from the web needs an app for a shop in four months', bucket: 'React Native', why: 'Uses what they can do.' },
      { text: 'There\'s a good Android app in Kotlin, now the iPhone is to follow', bucket: 'Kotlin Multiplatform', why: 'Share the rules that exist already.' },
      { text: 'A brand wants its own look, exactly the same everywhere, with many animations', bucket: 'Flutter', why: 'It draws everything itself.' },
      { text: 'A photo app that wants to use the newest camera functions on the first day', bucket: 'Two native apps', why: 'The others come weeks later.' },
      { text: 'The product has a large web application in React', bucket: 'React Native', why: 'The same way of thinking and shared rules.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the difference between React Native and Flutter?', options: ['None', 'React Native shows the phone\'s own controls, Flutter draws everything itself', 'Flutter only works on Android'], answer: 1, explain: 'So one feels like the phone, the other looks the same everywhere.' },
    { q: 'When are two native apps worth it?', options: ['When the app has to be as close to the device as possible, or perfect in feel', 'When there\'s little time', 'Always'], answer: 0, explain: 'Twice the work has to be worth it.' },
    { q: 'What do you plan apart from the code for an app in the store?', options: ['Nothing', 'A larger logo', 'Accounts, review, texts, and care every year'], answer: 2, explain: 'Without care, an app disappears from the store at some point.' }
  ],
  project:
  {
    id: 'ios-android-shared-p',
    title: 'Your way to the phone',
    instructions: `<p>For an app of your choice: decide on the way.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s the most difficult thing it has to do?', placeholder: '...', rows: 4 }, { label: '2. What can the team do already?', placeholder: '...', rows: 4 }, { label: '3. Which ways fall out, and because of which need?', placeholder: '...', rows: 4 }, { label: '4. Your choice and its weak side', placeholder: '...', rows: 4 }, { label: '5. Who looks after it when the new iOS comes out in autumn?', placeholder: '...', rows: 4 }],
    checklist: ['I also thought of "no app"', 'The team is part of the reason', 'Somebody has time for it every year'],
    model: `<p><b>App:</b> mushroom diary. Record a place, photo, without a network in the forest.</p>
<p><b>Difficult:</b> the exact place without internet, with 4% battery left.</p>
<p><b>Team:</b> just me. Python and a bit of JavaScript.</p>
<p><b>Out:</b> two native apps (I'm one person). Web page (without a network in the forest, unreliable).</p>
<p><b>Choice:</b> Flutter, because I have to learn something anyway and I like the maps for it. <b>Weak side:</b> Dart helps me nowhere else.</p>
<p><b>In autumn:</b> me. Two weekends are in the calendar.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
