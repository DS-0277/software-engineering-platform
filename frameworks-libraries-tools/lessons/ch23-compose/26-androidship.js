window.LESSONS.push({
  id: 'androidship',
  title: 'Sell and ship: billing, sign-in, Google Play',
  summary: 'From your computer to the phones of your customers: taking money with Play Billing, signing in with a passkey, keys and signatures, R8, the forms of Google Play, testing tracks, a release in steps, and a build server that does the boring part.',
  sections: [
    { heading: 'The problem', html: fm`
The app is finished. On your phone. Between it and the first customer there are a surprising number of small doors: a signature, a bundle, a form about data, a rule for testers, a check by Google. And at each of them you can lose a week if you hear about it only on the last day.

Then a second question comes up: how does the bakery earn money with it, and who gets a part of it?` },
    { heading: 'How it works', html: fm`
**Seven doors, in this order:**

- **1. An account** at Google Play. It costs $25, once, and Google checks who you are.
- **2. A release build:** ‹./gradlew bundleRelease› makes an ‹.aab›, an app bundle. From it Google Play builds an APK for each phone, with only what this phone needs.
- **3. The signature.** Your **upload key** proves that the bundle comes from you. The key that phones check is kept by Google (Play App Signing). If you lose the upload key, you can get a new one.
- **4. The page in the shop:** name, pictures, description, age rating.
- **5. Data safety:** you state what you collect, why, and who gets it. Libraries count too.
- **6. Test tracks:** internal (up to 100 people, within minutes), closed, open. A new personal account first needs a closed test with at least 12 testers over 14 days.
- **7. Production, in steps:** 5%, 20%, 50%, 100%.

**Money:** things that people use **inside the app** (a premium recipe book, a subscription) are paid with **Google Play Billing**, and Google keeps a part. **Real things** such as bread are paid with an ordinary payment service or Google Pay, and there is no such fee. The rules for other ways of paying differ from country to country and change often. Look at the current policy before you decide.

**Signing in:** the **Credential Manager** shows one window for everything: passkeys, stored passwords, "Sign in with Google". A passkey is a key on the phone, unlocked with a finger. Nothing has to be typed, and nothing can be stolen from your server.` },
    { heading: 'Under the hood', html: fm`
**R8 packs the suitcase.** It removes code that nobody calls, renames ‹CheckoutViewModel› to ‹a.b›, and makes the rest faster. If something finds a class **by its name**, while the app is running, R8 does not see it, and the class is missing. The app then crashes only in the release build. So test exactly the build that you publish, and tell R8 with a **keep rule** what must stay.

A crash report then says ‹a.b.c›. The file ‹mapping.txt› translates it back. It is part of the bundle, so Google Play can do that for you.

**versionCode and versionName.** ‹versionCode› is a number that has to grow with every upload. Nobody sees it. ‹versionName› is "2.3", for people.

**You cannot call back a version.** If version 41 is broken, you stop the rollout, repair it, and publish 42. Nobody can go back to 40. That is why you release in steps: at 5%, a mistake hits 5 of 100 people.

**Two dates to know:** new apps and updates must target **API 36** (Android 16) or higher, since 31 August 2026. The number rises every year. And since autumn 2026, developers have to be verified in the first countries, also for apps outside of Google Play. In 2027 this is to apply worldwide.

**A build server** (continuous integration) does the same on each change: test, build, sign, upload to the internal track. The keys are in its secret storage, never in the repository.` },
    { heading: 'Worked example', html: fm`
**The release part of the build file:**

~~~
android {
    defaultConfig {
        applicationId = "com.example.bakery"
        minSdk = 26
        targetSdk = 37
        versionCode = providers.environmentVariable("BUILD_NUMBER").orNull?.toInt() ?: 1
        versionName = "2.3"
    }
    signingConfigs {
        create("upload") {
            storeFile = file(providers.environmentVariable("KEYSTORE").getOrElse("missing.jks"))
            storePassword = providers.environmentVariable("KEYSTORE_PASSWORD").orNull
            keyAlias = "upload"
            keyPassword = providers.environmentVariable("KEY_PASSWORD").orNull
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "keep-rules.pro")
            signingConfig = signingConfigs.getByName("upload")
        }
    }
}
~~~

**Buying the recipe book:** ask for the product, open the window of Google Play, confirm the purchase.

~~~
class RecipeShop(context: Context, private val server: BakeryServer, private val scope: CoroutineScope) {

    private val client = BillingClient.newBuilder(context)
        .setListener { result, purchases ->
            if (result.responseCode == BillingResponseCode.OK) purchases?.forEach { scope.launch { deliver(it) } }
        }
        .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
        .enableAutoServiceReconnection()
        .build()

    private suspend fun deliver(purchase: Purchase) {
        if (purchase.purchaseState != Purchase.PurchaseState.PURCHASED) return     // still waiting for the money
        if (!server.verify(purchase.purchaseToken)) return                         // the server asks Google
        unlockRecipes()
        if (!purchase.isAcknowledged) client.acknowledgePurchase(
            AcknowledgePurchaseParams.newBuilder().setPurchaseToken(purchase.purchaseToken).build()
        )
    }
}
~~~

- **Without ‹acknowledgePurchase› the customer gets the money back after three days,** automatically.
- The server checks the purchase. An app alone can be tricked.
- When the app starts, ask with ‹queryPurchasesAsync› what has already been bought: on a new phone, or if the app was closed in the middle of it.

**Signing in:**

~~~
val request = GetCredentialRequest(listOf(GetPublicKeyCredentialOption(server.passkeyChallenge()), GetPasswordOption()))
try {
    val answer = CredentialManager.create(activity).getCredential(activity, request)
    server.signIn(answer.credential)
} catch (e: GetCredentialCancellationException) { /* closed: stay on the page */ }
catch (e: NoCredentialException) { showSignUp() }
~~~` },
    { heading: 'In real tools', html: fm`
- **Build → Generate Signed App Bundle** leads you through key and bundle the first time.
- **Build → Analyze APK** shows what makes the app large. Most of the time it is pictures.
- **‹bundletool›** installs a bundle on your phone just as Google Play would.
- **The pre-launch report** of the Play Console lets robots tap through your app on several phones, and reports crashes.
- **License testers** can buy in your app without paying.
- **Gradle Play Publisher** or **fastlane** upload from the build server.
- **Firebase App Distribution** sends test versions to colleagues, without the shop.` },
    { heading: 'Common mistakes', html: fm`
- **Key and password in the repository.** Everyone who can read it can publish in your name.
- **Only ever testing debug builds.** The surprise by R8 then comes on the day of the release.
- **100% at once** on a Friday evening.
- **Forgotten in the data form:** the crash library also sends data.
- **A recipe book paid outside of Google Play** without reading the rules. The app is refused.
- **Asking for a rating at the first start.** Ask after the third good order, with the official window for it.` },
    { heading: 'Best practices', html: fm`
- Go through all doors with an almost empty app in week one. After that, each release is routine.
- Use the internal track every day.
- Watch crashes and ANRs for a day before you take the next step.
- Write for people what is new: "You can now cancel an order", not "bug fixes".
- Build in a switch on your server that turns off a new feature without a new version.` },
    { heading: 'Build it in Android Studio', html: fm`
**You have reached the end of the chapter.** In the project below you plan the whole bakery app, from the first screen to the first customer. If you like, really build it, one piece per evening: menu, product page, basket, saving, order, tests, release. Each lesson of this chapter is a tool for one of these evenings.` }
  ],
  recap: [
    'bundleRelease makes an .aab, and Google Play makes the APKs from it.',
    'You hold the upload key, Google holds the app signing key.',
    'R8 removes and renames: test exactly the build that you publish.',
    'Digital things go through Play Billing. Confirm each purchase.',
    'Release in steps, because no version can be called back.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'choice', id: 'play-r8', title: 'Works in debug, crashes in release',
      instructions: '<p>The release build from the internal testing track crashes on the menu with <code>JsonDataException: Unable to create converter for class a.b.c</code>. Debug builds work. What happened?</p>',
      options: [
        { text: 'R8 renamed or removed the JSON model classes used by reflection; add keep rules or use a codegen-based serializer', why: 'Obfuscated class names (a.b.c) are the clue.' },
        { text: 'The server is down only for release builds', why: 'Same server.' },
        { text: 'versionCode is too low', why: 'That blocks uploads, not runtime.' },
        { text: 'The emulator is broken', why: 'It also happens for testers on real phones.' }
      ],
      answer: 0,
      hint: 'What runs only in release builds?'
    },
    { id: 'cj-rollout', title: 'Further, or stop?',
      instructions: '<p>Write <code>nextRollout(step, now, before)</code>. The steps are 5, 20, 50, 100 (percent). <code>now</code> is <code>{ users, crashed, hours }</code> for the new version, <code>before</code> is the crash rate of the old version, for example <code>0.01</code>.</p><ul><li>If the crash rate (<code>crashed / users</code>) is <b>more than twice</b> the old one, and at least 100 people have the new version: <code>\'stop\'</code>. This is checked first.</li><li>With fewer than 100 people or fewer than 24 hours: <code>\'wait\'</code>.</li><li>Otherwise the next step as a number. After 100: <code>\'done\'</code>.</li></ul>',
      starter: `function nextRollout(step, now, before) {
  return 100;
}`,
      solution: `function nextRollout(step, now, before) {
  if (now.users >= 100 && now.crashed / now.users > before * 2) return 'stop';
  if (now.users < 100 || now.hours < 24) return 'wait';
  const steps = [5, 20, 50, 100], i = steps.indexOf(step);
  return i === steps.length - 1 ? 'done' : steps[i + 1];
}`,
      tests: `
        test('all well', () => assertEqual(nextRollout(5, { users: 1000, crashed: 8, hours: 30 }, 0.01), 20));
        test('too many crashes', () => assertEqual(nextRollout(20, { users: 1000, crashed: 30, hours: 30 }, 0.01), 'stop'));
        test('stops early too', () => assertEqual(nextRollout(5, { users: 500, crashed: 60, hours: 2 }, 0.01), 'stop'));
        test('too few people to judge', () => assertEqual(nextRollout(5, { users: 20, crashed: 2, hours: 30 }, 0.01), 'wait'));
        test('too early', () => assertEqual(nextRollout(50, { users: 9000, crashed: 50, hours: 5 }, 0.01), 'wait'));
        test('exactly twice is still allowed', () => assertEqual(nextRollout(50, { users: 1000, crashed: 20, hours: 24 }, 0.01), 100));
        test('done', () => assertEqual(nextRollout(100, { users: 9000, crashed: 50, hours: 48 }, 0.01), 'done'));
      `,
      hint: 'First stop, then wait, then the next step.' },
    { kind: 'scenario', type: 'sort', id: 'cj-who-pays', title: 'How is it paid?',
      instructions: '<p>Sort what the bakery sells in its app, by the usual rule of Google Play.</p>',
      buckets: ['Play Billing', 'Ordinary payment service', 'Free of charge'],
      items: [
        { text: 'A rye loaf that you pick up', bucket: 'Ordinary payment service', why: 'A real thing.' },
        { text: 'A recipe book to read in the app', bucket: 'Play Billing', why: 'Digital, used in the app.' },
        { text: 'A baking course in the shop on Saturday', bucket: 'Ordinary payment service', why: 'A service in the real world.' },
        { text: 'Monthly access to baking videos', bucket: 'Play Billing', why: 'A digital subscription.' },
        { text: 'The dark theme', bucket: 'Free of charge', why: 'It belongs to a good app. Do not ask money for being able to read.' },
        { text: 'The delivery of a cake', bucket: 'Ordinary payment service', why: 'Real again.' }
      ], hint: 'Can you eat it or go there? Or does it live in the app?' }
  ],
  quiz: [
    { q: 'What do you upload to Google Play?', options: ['An app bundle, .aab', 'The source code', 'One APK for each phone'], answer: 0, explain: 'Google Play makes the APKs.' },
    { q: 'You lose the upload key. And now?', options: ['You ask for a new one in the Play Console', 'The app is lost', 'All customers have to install it again'], answer: 0, explain: 'Google holds the app signing key.' },
    { q: 'What happens if you do not acknowledge a purchase?', options: ['The customer gets the money back after three days', 'Nothing', 'The app is blocked'], answer: 0, explain: 'That is automatic.' },
    { q: 'Version 41 crashes at 5% of the people. What do you do?', options: ['Stop the rollout and publish 42', 'Go back to 40', 'Raise it to 100%'], answer: 0, explain: 'versionCode can only grow.' },
    { q: 'What is a passkey?', options: ['A key on the phone, unlocked with a finger', 'A long password', 'The upload key'], answer: 0, explain: 'Nothing to type, nothing to steal from the server.' }
  ],
  project: { id: 'an-bakery-project', title: 'The whole bakery app', kind: 'decision',
    instructions: '<p>Everything together. Plan the bakery app for Android so that another person could build it from your plan. It must work in the underground, on a foldable phone and with TalkBack, and it has to be with the first customers in six weeks.</p>',
    prompts: [{ label: 'Screens and the way between them', rows: 5 }, { label: 'State: which values, who owns them, what survives what', rows: 5 }, { label: 'Data: API, tables, offline', rows: 5 }, { label: 'Device: two features outside of the app, with permissions', rows: 4 }, { label: 'Tests: the five most important ones', rows: 5 }, { label: 'Six weeks, week by week, up to the release', rows: 6 }],
    checklist: ['Four to six screens, keys for the navigation, one deep link.', 'Every value has an owner and survives what it must.', 'The screens read from Room, the network fills it.', 'No permission without a reason, and a way for every No.', 'Tests at borders and with fakes, one of them with large text.', 'The internal track is used from week one.', 'Release in steps, with a plan for a stop.'],
    model: '<p><b>Screens:</b> Menu, Product(id), Basket, Thanks, Orders, Order(id). Two tabs, each with a back stack. example.com/order/12 leads to [Orders, Order(12)]. From 840 dp on, menu and product stand side by side. <b>State:</b> one ViewModel and one UI state class per screen; search word and quantity in SavedStateHandle; the basket in Room. <b>Data:</b> Retrofit for menu and orders, tables bread, basket, orders, outbox. The screens read flows from Room. An order goes into the outbox with a random id, and WorkManager sends it, so there are never two. <b>Device:</b> a Live Update "Ready at 10:00" for the running order; the permission is asked at "Tell me when it is ready". The photo picker for cake wishes, without a permission. <b>Tests:</b> discount for 11 and 12 pieces; without a network the basket stays; a double tap sends once; the menu with 200% text as a screenshot; the way from the menu to Thanks on an emulator. <b>Weeks:</b> 1: empty app through all doors of Google Play, theme, menu with fixed data. 2: product, basket, Room. 3: server, offline, errors. 4: orders, outbox, message. 5: large screens, TalkBack, tests, performance on the old phone, closed test with 12 people begins. 6: repair what they found, then 5%, 20%, 50%, 100%. Stop if there are more than twice as many crashes.</p>',
    hint: 'Take one lesson after another as a checklist. If you cannot answer something, that is the lesson to read again.' }
});
