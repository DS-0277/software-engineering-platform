window.LESSONS.push({
  id: 'an-device',
  title: 'Camera, maps and notifications',
  summary: 'Use the phone, not only its screen: ask for permission at the right moment, or better not at all. Let people choose a photo, take a picture with CameraX, show the shop on a map, and send a message when the bread is ready.',
  sections: [
    { heading: 'The problem', html: fm`
A new app opens and asks: Notifications? Location? Camera? Contacts? You have not even seen the menu yet. You tap "Don't allow" four times, and after the second refusal Android does not ask again. Now the app cannot tell you that your cake is ready, and it is its own fault.

The camera, the location and the notifications are the best part of a phone. This lesson shows how to use them without losing the trust of the person who owns it.` },
    { heading: 'How it works', html: fm`
**First question: do you need a permission at all?** Often Android has a page of its own on which the person chooses, and your app gets only what was chosen:

- **A photo:** the photo picker, ‹PickVisualMedia›. No permission.
- **A contact:** the contact picker, new in Android 17. No permission for the whole address book.
- **The place, just once:** the location button, new with Android 17. One tap, precise location for this visit only.
- **A quick picture:** ‹TakePicture› opens the camera app.

**If you need one,** there are three steps: write it into the manifest, ask **when the person wants something that needs it**, and be ready for a No.

~~~
val askNotifications = rememberLauncherForActivityResult(RequestPermission()) { allowed ->
    if (allowed) follow(order) else showOrderPageHint()
}
Button(onClick = { askNotifications.launch(Manifest.permission.POST_NOTIFICATIONS) }) {
    Text("Tell me when it is ready")
}
~~~

**Notifications** live in **channels**: "Orders", "Offers". The person can switch off each channel by itself. If you put offers into the channel of the orders, both will be switched off.

**From your server to the phone** a message travels through **Firebase Cloud Messaging** (FCM). The app gets an address, the **token**, and gives it to your server. The workflow shows the trip.

**Maps:** the Maps Compose library has a ready composable, ‹GoogleMap { Marker(…) }›. If you only want to show the way, a link that opens the maps app is enough, and costs nothing.` },
    { heading: 'Under the hood', html: fm`
**After two refusals Android stops asking.** ‹launch› then answers "no" at once, without a window. So before asking again, explain in one sentence why. ‹shouldShowRequestPermissionRationale› tells you when that is a good idea. If it is refused for good, offer the way to the settings.

**A permission can disappear.** People can give it "only this time". And if an app has not been opened for months, Android takes the permissions back. So check it each time, not once.

**CameraX** hides the differences between thousands of cameras. You say what you want: a preview, a photo, a video, a look at each picture. In Compose the preview is a composable, ‹CameraXViewfinder›. CameraX starts and stops the camera with the lifecycle of the screen, so no other app finds it blocked.

**The rough place or the exact one?** There are two permissions. For "Which shop is near me?" the rough one is enough, and people say yes more often. If an app for Android 17 needs the exact place only for a moment, Google Play asks you to use the location button. The library for it is still marked as experimental.

**The place in the background,** when nobody is looking at the app, is a permission of its own. Google Play wants a reason for it, and a bakery does not have one.` },
    { heading: 'Worked example', html: fm`
**A photo of the cake you would like,** without any permission:

~~~
@Composable
fun CakePhoto(photo: Uri?, onPhoto: (Uri) -> Unit) {
    val pick = rememberLauncherForActivityResult(PickVisualMedia()) { uri -> uri?.let(onPhoto) }

    Column {
        photo?.let { AsyncImage(it, contentDescription = "Your example photo") }
        OutlinedButton(onClick = { pick.launch(PickVisualMediaRequest(PickVisualMedia.ImageOnly)) }) {
            Text(if (photo == null) "Add a photo" else "Choose another photo")
        }
    }
}
~~~

**A notification,** with a tap that leads to the order:

~~~
const val ORDERS = "orders"

fun createChannels(context: Context) {
    val channel = NotificationChannel(ORDERS, "Orders", NotificationManager.IMPORTANCE_HIGH)
    context.getSystemService<NotificationManager>()?.createNotificationChannel(channel)
}

fun showReady(context: Context, orderId: Int) {
    val open = Intent(Intent.ACTION_VIEW, "https://example.com/order/$orderId".toUri(), context, MainActivity::class.java)
    val tap = PendingIntent.getActivity(context, orderId, open, PendingIntent.FLAG_IMMUTABLE)

    val message = NotificationCompat.Builder(context, ORDERS)
        .setSmallIcon(R.drawable.ic_bread)
        .setContentTitle("Your bread is ready")
        .setContentText("Order $orderId waits at the counter until 18:00.")
        .setContentIntent(tap)
        .setAutoCancel(true)
        .build()

    if (ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) {
        NotificationManagerCompat.from(context).notify(orderId, message)
    }
}
~~~

- The tap is a deep link, so you need nothing new: [[#an-navigation|lesson 23.11]].
- ‹notify(orderId, …)›: the same number replaces the old message. There are never five for one order.
- On phones before Android 13, ‹POST_NOTIFICATIONS› does not exist. Take only this path on ‹Build.VERSION.SDK_INT >= 33›, and below that just send.` },
    { heading: 'In real tools', html: fm`
- **The emulator** has a camera with a small virtual room, and in "Extended controls" you can set the place, or play a whole route.
- **Take a permission back** for a test: ‹adb shell pm revoke com.example.bakery android.permission.CAMERA›.
- **Firebase console → Messaging** sends a test message to one token.
- **App info → Notifications** on the phone shows your channels, as people see them.
- **Data safety:** what you collect here must stand in the form of Google Play, [[#androidship|lesson 23.26]].` },
    { heading: 'Common mistakes', html: fm`
- **Asking at the first start,** for everything.
- **No channel.** Then the message does not appear, and there is only a line in Logcat.
- **The permission to read all photos,** for one photo. Google Play refuses this for most apps.
- **The token stored once and for ever.** It changes. ‹onNewToken› tells you, and your server must hear of it.
- **Important information only in the notification.** Many people have switched them off. It must also stand in the app.
- **Secrets in the message.** It is shown on the lock screen.` },
    { heading: 'Best practices', html: fm`
- A picker before a permission, the rough place before the exact one.
- Ask at the moment of the tap, and say why in the button.
- Every feature needs an answer for "No".
- One channel for each kind of message, with a name that people understand.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: build ‹CakePhoto›, and look into the manifest: there is no permission in it. Then send yourself a notification that opens a page, and say No once, to see what your app does.` }
  ],
  recap: [
    'With a picker you often need no permission.',
    'Ask when the person wants it, and plan for a No.',
    'After two refusals, Android does not ask again.',
    'Notifications belong in channels, and a tap leads to the right page.',
    'FCM needs a token, and the token changes.'
  ],
  exercises: [
    { id: 'cj-permission', title: 'What do you do now?',
      instructions: '<p>Write <code>nextStep(p)</code>. <code>p</code> is <code>{ granted, wantsIt, refusals }</code>. Return one of these texts:</p><ul><li><code>\'use it\'</code> if it is granted,</li><li><code>\'wait\'</code> if the person has not asked for the feature yet,</li><li><code>\'ask\'</code> if it was never refused,</li><li><code>\'explain, then ask\'</code> after one refusal,</li><li><code>\'show the way to the settings\'</code> after two or more.</li></ul>',
      starter: `function nextStep({ granted, wantsIt, refusals }) {
  return 'ask';
}`,
      solution: `function nextStep({ granted, wantsIt, refusals }) {
  if (granted) return 'use it';
  if (!wantsIt) return 'wait';
  if (refusals === 0) return 'ask';
  if (refusals === 1) return 'explain, then ask';
  return 'show the way to the settings';
}`,
      tests: `
        test('granted', () => assertEqual(nextStep({ granted: true, wantsIt: true, refusals: 1 }), 'use it'));
        test('at the first start', () => assertEqual(nextStep({ granted: false, wantsIt: false, refusals: 0 }), 'wait'));
        test('at the tap', () => assertEqual(nextStep({ granted: false, wantsIt: true, refusals: 0 }), 'ask'));
        test('after a No', () => assertEqual(nextStep({ granted: false, wantsIt: true, refusals: 1 }), 'explain, then ask'));
        test('after two', () => assertEqual(nextStep({ granted: false, wantsIt: true, refusals: 2 }), 'show the way to the settings'));
        test('refused and not wanted now', () => assertEqual(nextStep({ granted: false, wantsIt: false, refusals: 2 }), 'wait'));
      `,
      hint: 'Check in the order of the list.' },
    { kind: 'scenario', type: 'sort', id: 'cj-need-permission', title: 'With or without permission?',
      instructions: '<p>Sort what the bakery app would like to do.</p>',
      buckets: ['No permission needed', 'Ask at the tap', 'Do not do it'],
      items: [
        { text: 'Let the customer choose one photo', bucket: 'No permission needed', why: 'The photo picker gives you just this one.' },
        { text: '"Tell me when it is ready"', bucket: 'Ask at the tap', why: 'POST_NOTIFICATIONS, since Android 13.' },
        { text: 'Follow the customer in the background, to know when they pass by', bucket: 'Do not do it', why: 'Google Play wants a strong reason, and people do too.' },
        { text: 'Open the way to the shop in the maps app', bucket: 'No permission needed', why: 'It is a link.' },
        { text: 'Scan the code on a voucher inside your own page', bucket: 'Ask at the tap', why: 'Your own camera preview needs CAMERA.' },
        { text: 'Load the whole address book, to find friends', bucket: 'Do not do it', why: 'Use the contact picker for one contact.' }
      ], hint: 'Does the person choose something, or does the app take it?' },
    { kind: 'scenario', type: 'choice', id: 'cj-silent-push', title: 'The silent message',
      instructions: '<p>The permission is granted. <code>notify()</code> is called. Nothing appears. In Logcat: <code>No Channel found for pkg=com.example.bakery, channelId=order</code>. What is wrong?</p>',
      options: [
        { text: 'The channel was created as "orders", but the message uses "order"', why: 'The ids must be the same. One constant for both avoids it.' },
        { text: 'The phone is in flight mode', why: 'A message that the app shows itself needs no network.' },
        { text: 'The FCM token is old', why: 'Then notify() would not have been called at all.' },
        { text: 'The small icon is missing', why: 'That would crash with another message.' }
      ], answer: 0, hint: 'Read the line in Logcat word by word.' }
  ],
  quiz: [
    { q: 'How do you let someone choose one photo?', options: ['With the photo picker, without a permission', 'With READ_MEDIA_IMAGES', 'With CameraX'], answer: 0, explain: 'The person chooses, and you get one photo.' },
    { q: 'When do you ask for a permission?', options: ['When the person taps something that needs it', 'At the first start', 'At the installation'], answer: 0, explain: 'Then the reason is clear.' },
    { q: 'What is a notification channel?', options: ['A kind of message that people can switch off by itself', 'A connection to the server', 'A sound'], answer: 0, explain: 'Without a channel, nothing appears.' },
    { q: 'What is the FCM token?', options: ['The address of this app on this phone', 'A password of the user', 'The API key of Firebase'], answer: 0, explain: 'It can change.' },
    { q: 'After two refusals …', options: ['Android does not show the question any more', 'the app is removed', 'the permission is granted'], answer: 0, explain: 'Offer the way to the settings.' }
  ],
  project: { id: 'an-device-project', title: 'The polite cake order', kind: 'decision',
    instructions: '<p>For a birthday cake, customers can add an example photo, choose the nearest shop, and be told when the cake is ready. Plan all three so that as few permissions as possible are needed. For each: what is the way, when is something asked, with which words, and what happens after a No?</p>',
    prompts: [{ label: 'Photo', rows: 3 }, { label: 'Nearest shop', rows: 3 }, { label: '"Ready" message, with channel and tap', rows: 4 }, { label: 'After a No, for each of them', rows: 3 }],
    checklist: ['The photo uses the picker.', 'The place is the rough one or the location button, or the shops are simply in a list.', 'The question about messages comes at the tap on "Tell me".', 'Every No has a way that works.', 'The status is also visible in the app.'],
    model: '<p>Photo: the photo picker, no permission, and nothing to refuse. Shop: a list of all shops, sorted by name. On top is the button "Shops near me". Only a tap on it asks, and the rough place is enough. After a No the list stays, and you can type a postcode. Message: on the page "Thank you" there is the button "Tell me when it is ready". The tap opens the question of the system. Channel "Orders". The text is "Your cake is ready. Order 12, until 18:00", and the tap opens order 12. After a No: "All right. You can see the status here at any time", and the order page shows it.</p>',
    hint: 'Start with: could the person choose it themselves?' }
});
