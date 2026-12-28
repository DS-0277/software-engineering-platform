window.LESSONS.push({
  id: 'test-tools',
  title: 'Choosing test tools',
  summary: 'Unit, API, behaviour, browser, phone and desktop tools.',
  sections: [
    {
      heading: 'A tool for each layer',
      html: `
<div class="tbl"><table><tr><th>What for</th><th>Common choices</th></tr><tr><td><b>Units</b></td><td>The one for your language: Vitest or Jest (TypeScript), pytest (Python), JUnit (Java), xUnit (C#), XCTest and Swift Testing (Apple)</td></tr><tr><td><b>API</b></td><td>Bruno, Postman, Playwright, or simply the test runner</td></tr><tr><td><b>Behaviour</b></td><td>Cucumber, Reqnroll (.NET), Behave (Python)</td></tr><tr><td><b>Browser</b></td><td>Playwright, Cypress, Selenium</td></tr><tr><td><b>Phone</b></td><td>Maestro, Appium, Espresso (Android), XCUITest (iOS)</td></tr><tr><td><b>Desktop</b></td><td>WebdriverIO (Electron and Tauri), Appium or FlaUI (Windows), Playwright (Electron)</td></tr><tr><td><b>Load</b></td><td>k6, JMeter, Gatling, Locust</td></tr></table></div>
<p>Two simple rules: <b>take the language of the team</b> (then developers write tests too), and <b>as few tools as possible.</b> Each one wants updates and care.</p>
`,
      tip: 'Try each candidate for an hour with your <b>most difficult</b> way, not with the sign-in page. All of them can do that.'
    }
  ],
  exercises: [
    {
      id: 'test-tools-1',
      title: 'The phone app',
      instructions: `<p>The app (React Native) has to be tested on Android and iPhone: open the camera, choose a photo, send. Elif is going to write the tests, and she isn't a programmer.</p>`,
      kind: 'stack',
      from: 'e2e', only: ['playwright', 'maestro', 'appium', 'selenium'], can: ['out', 'weight', 'pick'],
needs: [
  { id: 'real', t: 'Controls a real app on Android and iPhone', no: { playwright: 'For web pages. A phone in the browser is only an imitation.', selenium: 'For web pages.' } },
  { id: 'elif', t: 'Elif can write the first test on the same day', no: { appium: 'Can do nearly everything, but needs programming and a lot of setup.' }, yes: { maestro: 'Short lines, almost like sentences.' } }
],
weights: { easy: 0, stable: 0, all: 0, phone: 0, fast: 0 },
      goals: [
      { t: 'Three fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: 'The right one is chosen', f: function (s, h) { return (h.pick === 'maestro'); } }
    ],
      ask: [
      { q: 'Is that enough for the camera?', options: [['Yes, it\'s automatic', 'The simulator has no real camera.'], ['Not quite. Somebody also has to try it with real phones, above all Mrs. Yilmaz\'s old one', 'The machine checks the way, a person checks the light, the thumb and the old camera.'], ['No, leave out the camera', 'That\'s the heart of the app.']], answer: 1 }
    ],
      solution: `out playwright real
out selenium real
out appium elif
weight phone 5
weight easy 5
pick maestro`
    },
    {
      id: 'test-tools-2',
      title: 'Which tool for which layer?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Vitest', 'Playwright', 'Maestro', 'k6'],
      items: [
      { text: 'The rule for refunds', bucket: 'Vitest', why: 'Units, in milliseconds.' },
      { text: 'Booking in three browsers', bucket: 'Playwright', why: 'The whole way.' },
      { text: 'Taking a photo in the phone app', bucket: 'Maestro', why: 'A real app.' },
      { text: 'The text for the label', bucket: 'Vitest', why: 'One function.' },
      { text: '500 visitors at the same time', bucket: 'k6', why: 'Load.' },
      { text: 'Is the page usable with the keyboard?', bucket: 'Playwright', why: 'Press Tab, look where you are.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which rule helps with choosing test tools?', options: ['As many as possible', 'The language of the team, and as few tools as possible', 'Always the newest'], answer: 1, explain: 'Then developers write tests too.' },
    { q: 'What do you try out a test tool with?', options: ['The most difficult way in your product', 'The sign-in page', 'The maker\'s example'], answer: 0, explain: 'They can all do the easy ones.' },
    { q: 'Tests fail by chance once in 30 runs. Which property was missing?', options: ['Many languages', 'A nice report', 'Waiting by itself until something is there'], answer: 2, explain: 'Red should always mean something.' }
  ],
  project:
  {
    id: 'test-tools-p',
    title: 'Your tools for testing',
    instructions: `<p>Choose tools for your product, as few as possible.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The language of the team', placeholder: '...', rows: 4 }, { label: '2. Units', placeholder: '...', rows: 4 }, { label: '3. The whole way: web, phone or desktop', placeholder: '...', rows: 4 }, { label: '4. What do you test by hand?', placeholder: '...', rows: 4 }, { label: '5. What did you try for an hour, and what happened?', placeholder: '...', rows: 4 }],
    checklist: ['At most three tools', 'The most difficult way was tried out', 'Developers can write tests with them too'],
    model: `<p><b>Language:</b> Python.</p>
<p><b>Units:</b> pytest.</p>
<p><b>The whole way:</b> Playwright, there's a version for Python.</p>
<p><b>By hand:</b> the emails, on Ana's phone.</p>
<p><b>An hour:</b> "borrow a tool and see it in the list" with Playwright. 25 minutes, then it ran. It found that the button had no name.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
