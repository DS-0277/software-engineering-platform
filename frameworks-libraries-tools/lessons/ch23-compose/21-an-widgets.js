window.LESSONS.push({
  id: 'an-widgets',
  title: 'Widgets, Live Updates and work in the background',
  summary: 'Your app outside of your app: a widget with Glance, the progress of an order on the lock screen, work that is finished even when the app is closed, and functions that an assistant such as Gemini can call.',
  sections: [
    { heading: 'The problem', html: fm`
The customer has ordered a cake. In the next hour, the phone is taken out eight times, always for the same question: how long will it take? Eight times: unlock, look for the app, wait, look.

Android has places where the answer could simply **stand**: the home screen, the lock screen, the assistant. But there your app is not running. That changes the rules.` },
    { heading: 'How it works', html: fm`
**Which place for what?**

- **Widget** on the home screen: something people like to see each day. "Today: walnut bread."
- **Live Update** on the lock screen: something that is happening **now** and has an end. "Your cake is in the oven, 14 minutes left." (Android 16 and later.)
- **Notification:** something that has happened. "Your cake is ready."

**A widget is written with Glance.** It looks like Compose, but it is not the same: other imports (‹androidx.glance›), ‹GlanceModifier› instead of ‹Modifier›, and only simple parts: text, picture, button, list.

~~~
class TodayWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val bread = BreadOfTheDay.load(context)          // from Room, not from the network
        provideContent { TodayContent(bread) }
    }
}
class TodayWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget = TodayWidget()
}
~~~

**Work in the background belongs to WorkManager.** It writes down the job, and does it when the conditions are right: with a network, while charging, even after a restart of the phone. It is for "surely, but not at once": upload an order, refresh the menu at night.

~~~
class RefreshMenu(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result =
        if (repository.refresh()) { TodayWidget().updateAll(applicationContext); Result.success() }
        else Result.retry()
}
~~~

**AppFunctions** are functions with a description that an assistant can call: "Order two rye loaves from my bakery for tomorrow." In the lab you follow an order on the lock screen, and make the display honest.` },
    { heading: 'Under the hood', html: fm`
**A widget lives in another app.** The home screen draws it, not you. Glance turns your composables into a small description, called ‹RemoteViews›, and sends it over. So there is no animation of your own, no ‹remember› over days, and nothing moves until you send a new description. ‹update› or ‹updateAll› does that.

**What makes a notification a Live Update?** It asks to be promoted, and Android checks some rules:

- It is running (‹setOngoing(true)›) and has a title.
- It uses an ordinary style, best ‹ProgressStyle›, and no layout of your own.
- The manifest contains ‹POST_PROMOTED_NOTIFICATIONS›.
- The person has not switched it off for your app.

It is **not** meant for offers, chats, or things that begin next week. If somebody swipes it away, do not send it again.

**The battery sets the limits.** Android bundles the work of all apps and lets the phone sleep in between. Repeated work runs at most every 15 minutes, and rather later than sooner. For the last kilometre of a delivery you need another way: your **server** sends a push message at each step, and the app updates the display.

**AppFunctions are young.** The library is stable since 2026 and works from Android 16 on. But only assistants with a special permission may call them, and for Gemini you have to join a preview programme. So build them on top of functions that your app has anyway.` },
    { heading: 'Worked example', html: fm`
**The order on the lock screen:**

~~~
fun showProgress(context: Context, order: Order) {
    val steps = NotificationCompat.ProgressStyle()
        .setProgressSegments(List(3) { NotificationCompat.ProgressStyle.Segment(100) })
        .setProgress(order.step.ordinal * 100 + 50)

    val live = NotificationCompat.Builder(context, ORDERS)
        .setSmallIcon(R.drawable.ic_cake)
        .setContentTitle("\${order.step.label}, ready at \${order.readyAt.asTime()}")
        .setContentText("Order \${order.id}")
        .setStyle(steps)
        .setOngoing(true)
        .setRequestPromotedOngoing(true)
        .setContentIntent(openOrder(context, order.id))
        .build()

    NotificationManagerCompat.from(context).notify(order.id, live)
}

fun finish(context: Context, order: Order) {
    NotificationManagerCompat.from(context).cancel(order.id)
    showReady(context, order.id)                      // an ordinary message: it is ready
}
~~~

**The menu, once a night,** only with a network that costs nothing:

~~~
val nightly = PeriodicWorkRequestBuilder<RefreshMenu>(1, TimeUnit.DAYS)
    .setConstraints(Constraints(requiredNetworkType = NetworkType.UNMETERED, requiresCharging = true))
    .build()
WorkManager.getInstance(context).enqueueUniquePeriodicWork("menu", ExistingPeriodicWorkPolicy.KEEP, nightly)
~~~

- "Ready at 10:00" stays true, even if no update comes for a while. "14 minutes left" would be wrong after one minute.
- When the cake is ready, the Live Update leaves. Otherwise it still says "in the oven" in the evening.
- The unique name ‹"menu"› makes sure that there is one job, and not one more after each start.` },
    { heading: 'In real tools', html: fm`
- **App Inspection → Background Task Inspector** shows all jobs of WorkManager, their conditions and their results.
- **Preview for Glance:** ‹@Preview› works with an own annotation from ‹androidx.glance.preview›.
- **The widget in the picker** should show real content. Since Android 15, ‹providePreview› draws it.
- **Test the night:** ‹adb shell dumpsys deviceidle force-idle› sends the phone to sleep. ‹unforce› wakes it up.
- **Foreground service:** for work that people notice while it is running, such as music or navigation. It always shows a notification, and Google Play asks for the reason.` },
    { heading: 'Common mistakes', html: fm`
- **Importing ‹Text› from Compose into a widget.** It builds, and then the widget shows an error. All imports must come from ‹androidx.glance›.
- **Loading from the network in ‹provideGlance›.** It takes too long, and the widget stays empty. Read from the database.
- **A Live Update for advertising.** People switch it off, and your orders too.
- **‹while (true) { delay(60_000) }› for something regular.** It ends together with the app.
- **WorkManager for "in exactly five minutes".** It is not an alarm clock. For that there is ‹AlarmManager›.` },
    { heading: 'Best practices', html: fm`
- One question, one answer. A widget is not a small app.
- Write points in time instead of durations, and say how old something is.
- Let the server report news, instead of asking for it every few minutes.
- A job must be harmless when it runs twice.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: write ‹TodayWidget› and put it on the home screen of the emulator. Then add a "Refresh" job, and start it from the Background Task Inspector.` }
  ],
  recap: [
    'Widget for each day, Live Update for now, notification for what has happened.',
    'Glance looks like Compose, but the home screen draws it.',
    'A widget changes only when you send an update.',
    'WorkManager does it surely, but not at once.',
    'A Live Update has an end. Remove it.'
  ],
  exercises: [
    { id: 'cj-work-queue', title: 'When may the job run?',
      instructions: '<p>Write <code>runnable(jobs, phone)</code>, a small model of WorkManager. Each job is <code>{ name, needs, tries }</code>; <code>needs</code> is a list of <code>\'network\'</code>, <code>\'wifi\'</code>, <code>\'charging\'</code>. <code>phone</code> is <code>{ network: \'none\' | \'mobile\' | \'wifi\', charging, minute }</code>.</p><ul><li><code>\'network\'</code> accepts mobile and wifi, <code>\'wifi\'</code> only wifi.</li><li>A job that has failed <code>tries</code> times has to wait 10, 20, 40 … minutes (doubled each time), counted from its <code>failedAt</code>. <code>tries</code> 0 means no wait.</li><li>Return the names of all jobs that may run now, in their order.</li></ul>',
      starter: `function runnable(jobs, phone) {
  return jobs.map(j => j.name);
}`,
      solution: `function runnable(jobs, phone) {
  const has = {
    network: phone.network !== 'none',
    wifi: phone.network === 'wifi',
    charging: phone.charging
  };
  return jobs.filter(j => {
    if (!j.needs.every(n => has[n])) return false;
    if (!j.tries) return true;
    return phone.minute >= j.failedAt + 10 * 2 ** (j.tries - 1);
  }).map(j => j.name);
}`,
      tests: `
        const order = { name: 'order', needs: ['network'], tries: 0 }, menu = { name: 'menu', needs: ['wifi', 'charging'], tries: 0 };
        test('on the train', () => assertEqual(runnable([order, menu], { network: 'mobile', charging: false, minute: 0 }), ['order']));
        test('at night', () => assertEqual(runnable([order, menu], { network: 'wifi', charging: true, minute: 0 }), ['order', 'menu']));
        test('underground', () => assertEqual(runnable([order, menu], { network: 'none', charging: true, minute: 0 }), []));
        test('no conditions', () => assertEqual(runnable([{ name: 'tidy', needs: [], tries: 0 }], { network: 'none', charging: false, minute: 0 }), ['tidy']));
        test('waits after a failure', () => { const j = [{ name: 'order', needs: ['network'], tries: 1, failedAt: 5 }]; assertEqual(runnable(j, { network: 'wifi', charging: false, minute: 14 }), []); assertEqual(runnable(j, { network: 'wifi', charging: false, minute: 15 }), ['order']); });
        test('waits longer after three', () => assertEqual(runnable([{ name: 'order', needs: [], tries: 3, failedAt: 0 }], { network: 'wifi', charging: false, minute: 39 }), []));
      `,
      hint: 'First the conditions, then the waiting time: 10 times 2 to the power of (tries minus 1).' },
    { kind: 'scenario', type: 'sort', id: 'cj-which-place', title: 'Where should it stand?',
      instructions: '<p>Choose the right place.</p>',
      buckets: ['Widget', 'Live Update', 'Notification', 'Only in the app'],
      items: [
        { text: 'The bread of the day', bucket: 'Widget', why: 'Nice to see each morning.' },
        { text: 'The courier is three stops away', bucket: 'Live Update', why: 'It is happening now and will end soon.' },
        { text: 'Your order cannot be baked, the oven is broken', bucket: 'Notification', why: 'It has happened, and you should know.' },
        { text: '20% off everything', bucket: 'Only in the app', why: 'Or in a channel of its own, for those who want it. Never as a Live Update.' },
        { text: 'All orders of last year', bucket: 'Only in the app', why: 'Nobody needs that at a glance.' },
        { text: 'The cake is in the oven until 10:00', bucket: 'Live Update', why: 'A running process with steps.' }
      ], hint: 'Each day, right now, or just happened?' },
    { kind: 'scenario', type: 'choice', id: 'cj-old-widget', title: 'Yesterday\'s bread',
      instructions: '<p>The app shows "Walnut bread", the widget still says "Rye loaf". Both read from the same table. What is missing?</p>',
      options: [
        { text: 'A call of TodayWidget().updateAll(context) after the menu has been refreshed', why: 'The home screen keeps showing the last description until it gets a new one.' },
        { text: 'collectAsState in the widget', why: 'Between two updates the widget is not running, so it cannot collect anything.' },
        { text: 'A faster phone', why: 'It would show the old bread faster.' },
        { text: 'The INTERNET permission for the widget', why: 'The app has it already, and the data is there.' }
      ], answer: 0, hint: 'Who draws the widget, and how does it hear about news?' }
  ],
  quiz: [
    { q: 'Who draws your widget?', options: ['The home screen', 'Your activity', 'WorkManager'], answer: 0, explain: 'It gets a description from you.' },
    { q: 'What is a Live Update for?', options: ['Something that is happening now and will end', 'Advertising', 'Chats'], answer: 0, explain: 'It then stands on the lock screen.' },
    { q: 'How often can repeated work run at most?', options: ['Every 15 minutes', 'Every second', 'Once a day'], answer: 0, explain: 'And Android may delay it.' },
    { q: 'Where does a widget get its data from?', options: ['From the database', 'From the network, while it draws', 'From the ViewModel'], answer: 0, explain: 'A network call would take too long.' },
    { q: 'What are AppFunctions?', options: ['Described functions that an assistant can call', 'Buttons in a widget', 'A new name for composables'], answer: 0, explain: 'From Android 16 on.' }
  ],
  project: { id: 'an-widgets-project', title: 'The hour before the cake', kind: 'decision',
    instructions: '<p>Between "Ordered" and "Picked up", nobody should have to open the app. Describe what the customer sees and where, for each step: ordered, in the oven, delayed by 20 minutes, ready, picked up. Say who reports the news to the phone, and what is shown if the phone has no network.</p>',
    prompts: [{ label: 'Step by step: place and words', rows: 6 }, { label: 'Who reports?', rows: 2 }, { label: 'Without a network', rows: 2 }, { label: 'What disappears, and when?', rows: 2 }],
    checklist: ['The running order is a Live Update with a point in time.', '"Ready" is an ordinary message.', 'The delay is said openly.', 'The server sends the steps, the app does not ask every minute.', 'At the end, everything disappears.'],
    model: '<p>Ordered: Live Update "Being prepared, ready at 10:00". In the oven: the bar moves on, the same time. Delay: "Ready at 10:20. The oven is very full today", once with a sound. Ready: the Live Update leaves, and a message comes, "Your cake is ready, until 18:00". Picked up: the message disappears, and the app asks for nothing. The server sends a push message at each step, and the app draws it. Without a network, "Ready at 10:00" stays, which is a point in time, and below it "Last updated 9:40". After three hours without news, the app removes the display by itself.</p>',
    hint: 'Write the words first. Then decide where they stand.' }
});
