window.LESSONS.push({
  id: 'iosship',
  title: 'Sell and ship: from your Mac to the App Store',
  summary: 'The last mile: identities and signing in plain words, version and build numbers, archive, TestFlight, what App Review looks at, the privacy label, selling with in-app purchases and Apple Pay, a careful release, and letting a build server do the work.',
  sections: [
    { heading: 'The problem', html: fm`
The app is finished. You press a button, and it is in the App Store? Not quite. First you meet "No profiles for com.example.bakery were found". Then "build 7 has already been used". Then an email: "Guideline 2.1, we could not log in".

None of these is hard. They are just unknown. This lesson walks the whole way once, so that you recognise each door.` },
    { heading: 'How it works', html: fm`
**What do you need?** With a free Apple Account, you can run apps on your own phone. For TestFlight and the App Store, you need the **Apple Developer Program**, a paid yearly membership.

**The way in seven steps:**

1. **Register the app** in App Store Connect: name, bundle id (‹com.example.bakery›), language.
2. **Set the numbers.** The *version* (1.4.0) is for people. The *build number* (28) is for Apple, and must be new for each upload.
3. **Archive**: Product › Archive builds the release version for real devices.
4. **Upload** from the Organizer. Apple checks the package automatically.
5. **TestFlight**: up to 100 people of your team get it at once. Up to 10,000 others can test after a short check by Apple.
6. **Submit for review** with pictures, a description, the privacy label and a login for the testers.
7. **Release**: at once, on a date, or in steps over seven days.

**Signing in plain words.** Three things have to match:

<table><tr><th>Thing</th><th>Question</th></tr><tr><td>**Certificate**</td><td>Who built this? The private key is in your Keychain</td></tr><tr><td>**App ID with capabilities**</td><td>Which app is it, and may it use push, iCloud, Apple Pay?</td></tr><tr><td>**Provisioning profile**</td><td>May this person ship this app for this purpose?</td></tr></table>

With "Automatically manage signing", Xcode takes care of all three. Leave it on until you have a reason not to.` },
    { heading: 'Under the hood', html: fm`
**What is in an archive?** Your app, built with all optimisations, plus the **dSYM** files. They translate the addresses in a crash report into file names and lines. Without them, a crash from a customer is only a list of numbers.

**What does App Review look at?** Mostly simple things. Does it start? Does each button do something? Can the tester log in? Are the pictures true? Can an account made in the app also be **deleted** in the app? Many answers come within a day. If it is refused, you get the number of the guideline and can reply or upload a new build.

**Privacy, in two places.** The **label** on the App Store page: you declare what you collect, and what the packages in your app collect. And the **privacy manifest** (‹PrivacyInfo.xcprivacy›) in the app itself, which also gives the reasons for certain system calls.

**Which tools does Apple accept?** Once a year the minimum rises. In December 2026, uploads must be built with Xcode 26 or newer. Look at Apple's page "Upcoming Requirements" each spring.

**Selling.** There are two worlds:

- **Digital things** used in the app (premium recipes, a subscription): **in-app purchase** with StoreKit. Apple keeps a commission. The normal rate is 30%, and small developers can apply for 15%. Other rules hold in some countries, so look them up before you calculate.
- **Real things** (bread!): **not** in-app purchase. Take Apple Pay or a payment company. Apple keeps no commission.

StoreKit has finished views for the first case:

~~~
import StoreKit

ProductView(id: "com.example.bakery.recipes")
    .onInAppPurchaseCompletion { _, result in
        if case .success(.success(let verification)) = result,
           case .verified(let transaction) = verification {
            unlock(transaction.productID)
            await transaction.finish()                 // otherwise it comes again
        }
    }
~~~

Also listen to ‹Transaction.updates› from the start of the app. Purchases can arrive later, for example after a parent has agreed. And offer "Restore Purchases".` },
    { heading: 'Worked example', html: fm`
What you do by hand twice, a build server should do from then on. With **fastlane**, the whole way is one file:

~~~
# fastlane/Fastfile
lane :beta do
  run_tests(scheme: "Bakery")
  increment_build_number(build_number: ENV["CI_BUILD_NUMBER"])
  build_app(scheme: "Bakery")
  upload_to_testflight
end

lane :release do
  upload_to_app_store(
    phased_release: true,            # 1%, 2%, 5%, 10%, 20%, 50%, 100% over seven days
    submit_for_review: true
  )
end
~~~

**Xcode Cloud** is Apple's own build server. You set it up in Xcode: "for each pull request, run the tests" and "for each tag, send a build to TestFlight". Signing works by itself there.

**A calm release week:**

- **Monday**: build to the team. **Tuesday**: to 200 testers.
- **Thursday**: submit. **Next Monday**: release in steps.
- **Each morning**: look at crashes and reviews. Something is wrong? **Pause** the steps, repair it, new build.

There is no way back. A version that is on a phone stays there until the next one comes. That is why the steps are so valuable.` },
    { heading: 'In real tools', html: fm`
- **App Store Connect** is the website for everything: builds, testers, prices, reviews, sales. There is an app for the phone too.
- **A StoreKit configuration file** in Xcode lets you try purchases without real money, including refunds and failures.
- **‹xcodebuild archive›** and ‹-exportArchive› are the commands behind the menu.
- **The Organizer** collects crash reports with your real line numbers.
- **Expedited review**: for an urgent repair, you can ask Apple to look sooner. Do not use it often.

Try the way with commands in the terminal lab.` },
    { heading: 'Common mistakes', html: fm`
- **The same build number twice.** The upload is refused.
- **No login for the testers.** The most common refusal of all.
- **The certificate only on one laptop.** When it is gone, the team stands still.
- **In-app purchase for bread**, or a web payment for digital goods without knowing the rules.
- **Forgetting ‹transaction.finish()›.**
- **The first upload on the day of the opening party.** Plan two weeks for the first time.
- **Releasing on Friday evening.**` },
    { heading: 'Best practices', html: fm`
- Upload a build to TestFlight in the very first week, even if it shows only "Hello". Then you know the way.
- Let the build server count the build numbers and keep the keys.
- Write a note for App Review: login, how to reach the new page, and why you need the camera.
- Release in steps, and watch the crashes before you do anything else.
- Keep a short checklist, and improve it after each release.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: connect your phone, choose it as the destination, and run your app with a free account. Then choose Product › Archive and look around in the Organizer. For the next step you need the paid membership. Decide in peace if you want it.` }
  ],
  recap: [
    'Archive, upload, TestFlight, review, release in steps.',
    'Signing answers three questions: who, which app, for what purpose.',
    'Each upload needs a new build number.',
    'In-app purchase for digital things, Apple Pay for bread.',
    'There is no way back, so release in steps and watch the crashes.'
  ],
  exercises: [
    { id: 'swe-gate', title: 'The gate before the App Store',
      instructions: '<p>Write <code>check(build, store)</code>, as a build server would run it before the upload.</p><p><code>build</code>: <code>{ version, number, xcode, usageTexts, uses, demoLogin }</code>. <code>store</code>: <code>{ lastVersion, lastNumber, minXcode }</code>. Return the list of problems, in this order:</p><ul><li><code>\'Build number must be higher than 27\'</code> (the last one)</li><li><code>\'Version 1.4.0 is not newer than 1.4.0\'</code>. Compare the parts as numbers: 1.10.0 is newer than 1.9.0.</li><li><code>\'Xcode 25 is too old, 26 is needed\'</code></li><li>for each name in <code>uses</code> without a non-empty text in <code>usageTexts</code>: <code>\'No reason given for camera\'</code></li><li><code>\'App Review needs a login\'</code> if <code>demoLogin</code> is missing</li></ul>',
      starter: `function check(build, store) {
  const problems = [];
  if (build.version <= store.lastVersion) problems.push('Version ' + build.version + ' is not newer than ' + store.lastVersion);
  return problems;
}`,
      solution: `function isNewer(a, b) {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}
function check(build, store) {
  const problems = [];
  if (build.number <= store.lastNumber) problems.push('Build number must be higher than ' + store.lastNumber);
  if (!isNewer(build.version, store.lastVersion)) problems.push('Version ' + build.version + ' is not newer than ' + store.lastVersion);
  if (build.xcode < store.minXcode) problems.push('Xcode ' + build.xcode + ' is too old, ' + store.minXcode + ' is needed');
  build.uses.forEach(u => { if (!build.usageTexts[u]) problems.push('No reason given for ' + u); });
  if (!build.demoLogin) problems.push('App Review needs a login');
  return problems;
}`,
      tests: `
        const store = { lastVersion: '1.9.0', lastNumber: 27, minXcode: 26 };
        const good = { version: '1.10.0', number: 28, xcode: 27, uses: ['camera'], usageTexts: { camera: 'Take a picture of your cake idea' }, demoLogin: 'review' };
        test('ready to go', () => assertEqual(check(good, store), []));
        test('the same build number', () => assertEqual(check({ ...good, number: 27 }, store), ['Build number must be higher than 27']));
        test('the same version', () => assertEqual(check({ ...good, version: '1.9.0' }, store), ['Version 1.9.0 is not newer than 1.9.0']));
        test('old tools', () => assertEqual(check({ ...good, xcode: 25 }, store), ['Xcode 25 is too old, 26 is needed']));
        test('several problems in order', () => assertEqual(check({ ...good, number: 3, uses: ['camera', 'location'], demoLogin: '' }, store), ['Build number must be higher than 27', 'No reason given for location', 'App Review needs a login']));
      `,
      hint: 'Write a helper that compares two versions part by part.' },
    { kind: 'scenario', type: 'sort', id: 'swe-pay', title: 'How may it be sold?',
      instructions: '<p>Which way of payment belongs to each thing?</p>',
      buckets: ['In-app purchase', 'Apple Pay or a payment company'],
      items: [
        { text: 'A rye loaf to collect', bucket: 'Apple Pay or a payment company', why: 'A real thing.' },
        { text: 'Premium recipes in the app', bucket: 'In-app purchase', why: 'Digital, and used in the app.' },
        { text: 'A baking course in the shop on Saturday', bucket: 'Apple Pay or a payment company', why: 'A real event with real flour.' },
        { text: 'A monthly subscription for video lessons', bucket: 'In-app purchase', why: 'Digital content.' },
        { text: 'A voucher printed on paper', bucket: 'Apple Pay or a payment company', why: 'It can be touched and is used in the shop.' }
      ],
      hint: 'Can you hold it in your hand, or does it exist only in the app?' },
    { kind: 'scenario', type: 'choice', id: 'swe-crash', title: 'Crashes on day two',
      instructions: '<p>Version 1.4 is on 2% of all phones. The crash rate has jumped from 0.1% to 3%. What do you do first?</p>',
      options: [
        { text: 'Pause the phased release, then repair it and upload a new build', why: '98% of the customers never see the problem.' },
        { text: 'Delete the app from the store', why: 'New customers find nothing, and those with 1.4 keep the crash.' },
        { text: 'Wait until day seven, for better numbers', why: 'By then everyone has it.' },
        { text: 'Go back to version 1.3', why: 'The App Store has no way back. You need a new, higher version.' }
      ],
      answer: 0,
      hint: 'What stops the damage right now?' }
  ],
  quiz: [
    { q: 'What must be new for each upload?', options: ['The build number', 'The name of the app', 'The certificate'], answer: 0, explain: 'The version may stay the same during testing.' },
    { q: 'What is TestFlight for?', options: ['Giving builds to testers before the release', 'Testing in an aeroplane', 'Unit tests'], answer: 0, explain: 'Up to 10,000 people outside your team can take part.' },
    { q: 'Why do you keep the dSYM files?', options: ['They turn crash reports into file names and lines', 'They make the app smaller', 'Apple asks for them by post'], answer: 0, explain: 'Without them, you see only addresses.' },
    { q: 'A customer buys a loaf of bread in the app. Which payment?', options: ['Apple Pay or a payment company', 'In-app purchase', 'Neither is allowed'], answer: 0, explain: 'In-app purchase is only for digital things.' },
    { q: 'What helps if a release has a serious bug?', options: ['It was released in steps and can be paused', 'A button to go back', 'Turning off the server'], answer: 0, explain: 'There is no way back on phones.' }
  ],
  project: { id: 'swe-project', title: 'Chapter project: the complete bakery app', kind: 'decision',
    instructions: '<p>Now everything comes together. Plan the bakery app from the first screen to the App Store, with what you have learned in this chapter. If you have a Mac, build it after your plan, one step at a time.</p><p>The app shows today\'s breads, lets people order and collect, remembers their favourites, and tells them when an order is ready.</p>',
    prompts: [
      { label: 'Screens and navigation: tabs, stacks, sheets, one deep link', rows: 4 },
      { label: 'State and layers: who owns what? Models, services', rows: 5 },
      { label: 'Data: from the server, saved on the phone, the four states', rows: 4 },
      { label: 'Outside of the app: notification, widget or Live Activity', rows: 3 },
      { label: 'Quality: accessibility, tests, what you measure', rows: 4 },
      { label: 'Release: TestFlight, review, steps', rows: 3 }
    ],
    checklist: ['Three to five tabs, each with its own path.', 'One owner for the basket, services are handed in.', 'Loading, loaded, empty and failed are designed.', 'The basket survives a restart, the token is in the Keychain.', 'Permissions are asked at the moment of use.', 'Rules for money have tests, there is one UI test for an order.', 'Dark mode, large text and VoiceOver are checked.', 'Bread is paid with Apple Pay, not as an in-app purchase.', 'The release goes in steps, with a plan for a bug.'],
    model: '<p><b>Screens:</b> tabs Menu, Orders, Profile. Menu: list, bread, reviews as a stack; the basket is a sheet. https://example.com/order/12 opens the tab Orders with path [.order(12)].</p><p><b>Layers:</b> Basket, Session and Router as @Observable in the environment. MenuModel and Checkout get their services in init. Discount is a plain type.</p><p><b>Data:</b> MenuService with async and Codable; four states as an enum. SwiftData for basket, favourites and past orders; the token in the Keychain. Orders carry a UUID, so a repeat does no harm.</p><p><b>Outside:</b> after the order, "Tell me when it is ready"; a Live Activity with a timer; a widget "Fresh now" with three pictures per day.</p><p><b>Quality:</b> each row has a clear VoiceOver sentence; tests for discount, checkout and router; one UI test for a whole order; Instruments on an old phone while scrolling the menu.</p><p><b>Release:</b> Xcode Cloud runs the tests for each pull request. TestFlight from the first week. A login for App Review. Apple Pay for the bread. Seven days in steps, crashes each morning, pause if something is wrong.</p>',
    hint: 'Go through the lessons 22.5 to 22.24 once more, and write one sentence for each.' }
});
