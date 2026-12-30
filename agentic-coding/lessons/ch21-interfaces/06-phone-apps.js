window.LESSONS.push({
  id: 'phone-apps',
  title: 'Phone apps',
  summary: 'Simulators, previews and builds in the loop.',
  sections: [
    {
      heading: 'The loop gets longer',
      html: `
<p>With a web page: save, reload, look. With an app for a phone, there's a build in between, a simulator, a signature. Each round takes longer, and the agent first has to be able to do all of that <b>by itself</b>.</p>
<div class="tbl"><table><tr><th>Needed</th><th>iOS</th><th>Android</th></tr><tr><td>build from the command line</td><td><code>xcodebuild</code></td><td><code>./gradlew assembleDebug</code></td></tr><tr><td>start a simulated phone</td><td><code>xcrun simctl</code></td><td><code>emulator</code>, <code>adb</code></td></tr><tr><td>install, tap, take a picture</td><td><code>simctl io ... screenshot</code>, UI tests</td><td><code>adb shell screencap</code>, UI tests</td></tr><tr><td>read the log</td><td><code>log stream</code></td><td><code>adb logcat</code></td></tr></table></div>
<p>Since version 26.3 (February 2026), Xcode has agents built in: they see the project, build, and look at the previews. Android Studio has its own agent as well. With the frameworks for both (React Native, Flutter), the loop is shorter again, because changes appear without a new build.</p>
`
    },
    {
      heading: 'What helps',
      html: `
<ul><li><b>Test the logic without a phone.</b> Prices, closing times, rules: ordinary tests, in seconds. Only the surface needs the simulator</li><li><b>Previews</b> instead of the whole app: one screen, in all the states (Lesson 21.4)</li><li><b>One command for the whole loop:</b> <code>npm run phone</code> builds, starts, takes a picture</li><li><b>Real devices at the end.</b> Camera, bad network, thumb, sun: no simulator can do that</li><li><b>Keys and signing</b> stay with you. An agent doesn't need your certificate for the shop</li></ul>
`,
      tip: 'More about building apps is in the <a href="../frameworks-libraries-tools/index.html">Frameworks course</a>: SwiftUI, Jetpack Compose, Flutter, React Native and Kotlin Multiplatform, each with a simulated phone in the page.'
    }
  ],
  exercises: [
    {
      id: 'phone-apps-1',
      title: 'Seven minutes per round',
      instructions: `<p>The agent builds the entire app for every change to a price rule: seven minutes each time.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Let it guess what it looks like', why: 'It\'ll say "looks good".' },
      { text: 'A faster computer', why: 'Then it\'s five.' },
      { text: 'Fewer rounds, just hope', why: 'Hope isn\'t a proof.' },
      { text: 'Move the rule into a file of its own and test it without a phone', why: 'Half a second. The simulator only for what you can see.' }
    ],
      answer: 3
    },
    {
      id: 'phone-apps-2',
      title: 'Who can check that?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Ordinary test', 'Preview or simulator', 'Real phone'],
      items: [
      { text: 'The price for 350 g of cheese', bucket: 'Ordinary test', why: 'No phone needed' },
      { text: 'The name is too long for the card', bucket: 'Preview or simulator', why: 'Something to see' },
      { text: 'Can you read it in the midday sun?', bucket: 'Real phone', why: 'No simulator has sun' },
      { text: 'The page with nothing in it yet', bucket: 'Preview or simulator', why: 'A state' },
      { text: 'Taking a photo of the stall with the camera', bucket: 'Real phone', why: 'Hardware' },
      { text: 'Closed on Fridays from 18:01', bucket: 'Ordinary test', why: 'A rule' }
    ]
    }
  ],
  quiz: [
    { q: 'Why is the loop longer with apps?', options: ['Because phones are small', 'Because there\'s a build and a simulator in between', 'Because agents don\'t like phones'], answer: 1, explain: 'So as much as possible without a phone.' },
    { q: 'What do you test best without a simulator?', options: ['Rules and calculations', 'The layout on a small screen', 'The camera'], answer: 0, explain: 'Half a second instead of minutes.' },
    { q: 'What stays with you in any case?', options: ['The colours', 'The tests for the pages that change most often', 'The keys and certificates for publishing'], answer: 2, explain: 'An agent doesn\'t need them for building and testing.' }
  ],
  project:
  {
    id: 'phone-apps-p',
    title: 'Your app loop',
    instructions: `<p>Plan the loop for an app (your own or an imagined one).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The commands: build, start, take a picture', placeholder: '...', rows: 4 }, { label: '2. How long does a round take?', placeholder: '...', rows: 4 }, { label: '3. What can be tested without a phone?', placeholder: '...', rows: 4 }, { label: '4. Which states go into a preview?', placeholder: '...', rows: 4 }, { label: '5. What do you test on a real device?', placeholder: '...', rows: 4 }],
    checklist: ['The agent can go through the whole loop without me', 'The keys for the shop stay with me'],
    model: `<p><b>Commands:</b> <code>npx expo start</code>, picture via simctl.</p>
<p><b>Round:</b> 4 seconds after a change, 3 minutes for a new build.</p>
<p><b>Without a phone:</b> sorting the concerts, "is over".</p>
<p><b>Preview:</b> no concert, cancelled, a very long title.</p>
<p><b>Real:</b> the reminder. In the simulator, it never came at the right time.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
