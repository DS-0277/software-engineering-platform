window.LESSONS.push({
  id: 'km-share',
  title: 'How much should you share?',
  summary: 'An app in layers, from rules to screens: what is easy to share and what is not, what it saves and what it costs, how teams decide, and when Kotlin Multiplatform is the wrong choice.',
  sections: [
    { heading: 'The problem', html: fm`
Two teams start with Kotlin Multiplatform. The first shares everything in one go. After four months, the iPhone people have no say in anything, the camera screen feels foreign, and nobody dares to change it. The second shares one tiny date function, and says: "It is not worth the trouble."

Both drew the line in the wrong place. **Where to draw it is the most important decision in this chapter**, and it can be made calmly, layer by layer.` },
    { heading: 'How it works', html: fm`
Picture an app as a house with six floors. The further down, the easier it is to share, because the lower floors know nothing about phones.

1. **Rules:** prices, checks, opening hours. Pure Kotlin. Share them first.
2. **Models:** what a bun, an order or a customer is.
3. **Network:** asking the server and reading the answer.
4. **Saved data:** what the app keeps on the phone.
5. **State of a screen:** what is loaded, what is chosen, what went wrong. This is the job of a [[#an-lifecycle|ViewModel]].
6. **Screens:** what people see and touch.

Beside the house stand the things that only one phone has: widgets, Apple Pay, the notification center, Android's quick settings. They stay native in every version.

Move the line in the lab below. Look at both columns: how much is written twice, and what the iPhone people have to give up.` },
    { heading: 'Under the hood', html: fm`
**Why is a lower floor easier?** Because of what it needs. A price rule needs numbers. A network request needs a connection, and Ktor hides the difference. A screen needs text fields, gestures, a keyboard, dark mode, a screen reader and the habits of the people who use this phone. Each floor adds things that differ.

**What does sharing cost?** Not much when the app runs, but there are costs in the work:

- **The build** gets a new part. Compiling for the iPhone takes clearly longer than compiling for Android.
- **The app for the iPhone grows.** A shared logic adds a few megabytes. Shared screens add more, because Compose brings its own drawing engine there. [[#km-speed|Lesson 27.23]] measures it.
- **Two teams share one piece of code.** That is a question of people: who may change it, who reviews it, and what happens when an iPhone release has to wait for an Android change?

**What does it save?** Count the work of a normal feature. If a feature takes 2 days of rules and data and 3 days of screens per phone, two native apps need 10 days. Sharing the logic brings it to 8, sharing the screens too to about 5 or 6, because some fine work for each phone always remains.` },
    { heading: 'Worked example', html: fm`
**The bakery decides.** It has two apps, two Android people and one iPhone developer.

<table><tr><th>Part</th><th>Decision</th><th>Reason</th></tr><tr><td>Prices, opening hours, order checks</td><td>Shared</td><td>Exists twice, and was wrong twice this year</td></tr><tr><td>Menu from the server, saved orders</td><td>Shared</td><td>The same requests and the same tables</td></tr><tr><td>State of the menu and the bag</td><td>Shared, in the second step</td><td>Only after the first step has gone well</td></tr><tr><td>Menu, bag, order history</td><td>Shared screens on trial with one new screen</td><td>One person can't build every screen twice</td></tr><tr><td>Map of the shops, payment, widget</td><td>Native</td><td>The system does it better, and it looks right</td></tr></table>

Notice the order. Nothing is shared "because we can". Each line has a reason, and the risky line is a trial.` },
    { heading: 'In real tools', html: fm`
When you make a new project, the wizard asks exactly this question for the iPhone:

- **"Share the interface"** gives you a module ‹shared› with the logic and Compose screens.
- **"Do not share the interface"** gives you ‹sharedLogic› for all, ‹sharedUI› for the platforms that do share, and an iPhone app with SwiftUI.

Known teams have drawn the line in different places. Google Docs shares its logic and keeps the native screens. Cash App started with small rules and lets each team decide how much more it takes. Smaller companies, such as the makers of Feres and Wrike's calendar tool, share nearly all screens.

**When is KMP the wrong choice?** When nobody in the team knows Kotlin and nobody wants to learn it. When there is only one phone to support. When the app is a game or lives almost entirely from the camera. And when all people involved know React very well: then [[#rn-libraries|React Native]] is the shorter way.` },
    { heading: 'Common mistakes', html: fm`
- **Deciding by percent.** "We share 90 %" says nothing. A shared rule of ten lines can be worth more than a shared screen of a thousand.
- **Leaving out the iPhone people.** If the shared code is "the Android team's thing", it will be avoided. Decide together, and review together.
- **Sharing the hard part first.** The camera and the map are the worst places for a start.
- **Never moving the line again.** After a year you know more. Move it.` },
    { heading: 'Best practices', html: fm`
- Go up floor by floor: rules, models, network, saved data, state, screens.
- Stop where the gain ends. "Logic only" is a finished plan, not half of one.
- Try a shared screen first with something new and small, such as a list of old orders.
- Write down who owns the shared code, and let somebody from each phone review every change.` }
  ],
  recap: [
    'An app has floors. The lower ones know nothing about phones and are easy to share.',
    'Good order: rules, models, network, saved data, screen state, screens.',
    'Widgets, payment sheets and other things of the system stay native.',
    'Costs: longer builds, a larger iPhone app, and shared responsibility.',
    'Sharing only the logic is a complete and common solution.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'kx-share-line', title: 'Draw the line',
      instructions: '<p>A delivery service has two native apps, one team for each phone, and good native screens. It wants to share the logic only. Where does each part go?</p>',
      buckets: ['Shared Kotlin', 'Stays in each app'],
      items: [
        { text: 'Calculating the delivery fee', bucket: 'Shared Kotlin', why: 'A rule, and rules must not differ.' },
        { text: 'The screen with the list of restaurants', bucket: 'Stays in each app', why: 'Screens stay native in this plan.' },
        { text: 'Reading the answer of the server', bucket: 'Shared Kotlin', why: 'Both phones get the same JSON.' },
        { text: 'A Live Activity on the lock screen', bucket: 'Stays in each app', why: 'Only the iPhone has it, and it is made with SwiftUI.' },
        { text: 'Deciding if an order can still be cancelled', bucket: 'Shared Kotlin', why: 'Another rule. Different answers would make people angry.' },
        { text: 'The gesture for deleting a row', bucket: 'Stays in each app', why: 'It belongs to the screen, and the habits differ.' }
      ],
      hint: 'Would the answer be different on the other phone?' },
    { kind: 'scenario', type: 'choice', id: 'kx-wrong-choice', title: 'Where does it not fit?',
      instructions: '<p>Which team should probably <b>not</b> take Kotlin Multiplatform?</p>',
      options: [
        { text: 'Five web developers with React who need their first small app', why: 'They would learn Kotlin and a new way of building. React Native uses what they know.' },
        { text: 'An Android team that has to build an iPhone version', why: 'They know Kotlin and Compose already. This is a very good case.' },
        { text: 'A bank with two native apps and rules that must be identical', why: 'Shared rules are exactly the point.' },
        { text: 'A company with a Kotlin server and an Android app', why: 'They can even share models with the server.' }
      ],
      answer: 0, hint: 'Look at what the people already know.' }
  ],
  quiz: [
    { q: 'Which part is the easiest to share?', options: ['Price rules', 'The camera screen', 'A widget', 'Gestures'], answer: 0, explain: 'Rules need only numbers and texts, and those are the same everywhere.' },
    { q: 'Why are screens harder to share than rules?', options: ['They touch habits, keyboards, gestures and screen readers, which differ', 'Kotlin can\'t draw', 'The stores forbid it', 'They are always larger files'], answer: 0, explain: 'Each floor of the house adds more things that differ between phones.' },
    { q: 'What stays native in every plan?', options: ['Things only one system has, such as widgets', 'The network requests', 'The models', 'The tests'], answer: 0, explain: 'They stand beside the house. Shared code can still feed them with data.' },
    { q: 'What is a real cost of sharing?', options: ['Two teams must look after one piece of code', 'The app needs the internet', 'Swift no longer works', 'Users need to install Java'], answer: 0, explain: 'Agree early who owns it and who reviews changes.' },
    { q: 'A team shares only its logic. Is that enough?', options: ['Yes, it is a complete and common plan', 'No, screens must follow within a year', 'No, it does not work without Compose', 'Only for games'], answer: 0, explain: 'Google Docs and many others do it like that.' }
  ],
  project: { id: 'km-share-project', title: 'The plan on one page', kind: 'decision',
    instructions: '<p>Write the decision for an app of your choice as a table with reasons, as the bakery did.</p>',
    prompts: [{ label: 'Go through the six floors. Shared, native, or later? One reason each.', rows: 7 }, { label: 'Who owns the shared code, and who reviews it?', rows: 3 }, { label: 'What would make you move the line?', rows: 3 }],
    checklist: ['Each floor has a decision and a reason.', 'Things that only one system has stay native.', 'Both phones have a voice in the shared code.', 'There is a sign that tells me if it works.'],
    model: '<p><b>Floors:</b> rules, models and network: shared, because they exist twice. Saved data: shared, the tables are the same. State: later, after two releases. Screens: native, both teams are quick and the designs differ. <b>Owner:</b> the shared folder belongs to both teams. Each change needs one review from each side. <b>Moving the line:</b> if we build the same ViewModel twice for the third time, we share it. If the iPhone release waits for shared code twice in a row, we stop and look at how we work.</p>',
    hint: 'Start at the ground floor and stop where the reasons end.' }
});
