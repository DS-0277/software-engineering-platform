window.LESSONS.push({
  id: 'sw-device',
  title: 'Camera, photos, maps, location and notifications',
  summary: 'The parts that make it a phone app: asking for permission at the right moment, picking a photo without any permission, the camera, showing a map, using the location sparingly, and notifications, both planned on the phone and sent by a server through Apple.',
  sections: [
    { heading: 'The problem', html: fm`
You open an app for the first time. "May I use your location?" "May I send notifications?" "May I use the camera?" You have not seen a single bread yet. You tap Don't Allow three times. The app may **not ask again**.

These features belong to other people's private lives. The code is short. Asking well is the real skill.` },
    { heading: 'How it works', html: fm`
**Permission in three rules.**

1. **Explain it in the Info settings.** Each kind needs a sentence, such as ‹NSCameraUsageDescription›: "Take a picture of your cake idea." If it is missing, the app is stopped at the first request.
2. **Ask at the moment of use**, when the reason is obvious.
3. **Have a plan for No.** The app must still work: type the address, choose the shop from a list.

**Often you need no permission at all:**

<table><tr><th>Wish</th><th>Way</th><th>Permission</th></tr><tr><td>Choose a photo</td><td>‹PhotosPicker› from PhotosUI</td><td>None. You see only what was picked</td></tr><tr><td>Take a photo</td><td>Camera (AVFoundation)</td><td>Camera</td></tr><tr><td>Show a map</td><td>‹Map› from MapKit</td><td>None</td></tr><tr><td>Find the nearest shop once</td><td>‹LocationButton›</td><td>The tap itself, once</td></tr><tr><td>Follow the position</td><td>Core Location</td><td>Location, While Using</td></tr><tr><td>Notify</td><td>UserNotifications</td><td>Notifications</td></tr></table>

**Picking a photo:**

~~~
import PhotosUI

@State private var item: PhotosPickerItem?
@State private var photo: Image?

PhotosPicker("Choose a picture", selection: $item, matching: .images)
    .onChange(of: item) {
        Task { photo = try? await item?.loadTransferable(type: Image.self) }
    }
~~~

**A map with shops:**

~~~
import MapKit

Map {
    ForEach(shops) { shop in
        Marker(shop.name, systemImage: "storefront", coordinate: shop.coordinate)
    }
    UserAnnotation()                       // the blue dot, if allowed
}
~~~` },
    { heading: 'Under the hood', html: fm`
**Two kinds of notifications.**

**Local**: the app plans it, the phone shows it. No server needed. "Your bread is ready at 5 pm" is known at noon:

~~~
let content = UNMutableNotificationContent()
content.title = "Your bread is ready"
content.sound = .default
let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 5 * 3600, repeats: false)
let request = UNNotificationRequest(identifier: "order-12", content: content, trigger: trigger)
try await UNUserNotificationCenter.current().add(request)
~~~

**Push**: your server knows something that the phone cannot know. The trip takes five stations:

1. The app asks the person, and then registers with Apple.
2. Apple gives a **device token**, an address for this app on this phone.
3. The app sends the token to your server.
4. Later, your server sends a small JSON (at most 4 KB) with the token to **APNs**, Apple's push service.
5. APNs brings it to the phone, even if the app is closed.

The token can change. So send it to your server at each start. When APNs answers "410", the app has been removed. Delete this token.

**A push is a postcard.** It may arrive late or not at all, and others may read it on the Lock Screen. Never put secrets in it. Let the app load the details itself.

**The location costs battery.** A position to 100 metres comes from Wi-Fi and phone masts almost for free. To 5 metres needs GPS. ‹CLLocationUpdate.liveUpdates()› delivers positions as an async sequence and pauses by itself when the phone lies still.` },
    { heading: 'Worked example', html: fm`
Asking at the right moment: after the order, not at the start.

~~~
struct OrderDone: View {
    let order: Order
    @State private var status: UNAuthorizationStatus = .notDetermined
    @Environment(\.openURL) private var openURL

    var body: some View {
        VStack(spacing: 16) {
            Text("Order \(order.number) is in the oven")
            switch status {
            case .notDetermined:
                Button("Tell me when it is ready") { Task { await ask() } }
            case .denied:
                Text("We will not disturb you. You can check the order here at any time.")
                Button("Change in Settings") {
                    openURL(URL(string: UIApplication.openNotificationSettingsURLString)!)
                }
            default:
                Label("We will tell you", systemImage: "bell.fill")
            }
        }
        .task { await refresh() }
    }

    private func ask() async {
        let center = UNUserNotificationCenter.current()
        let allowed = (try? await center.requestAuthorization(options: [.alert, .sound])) ?? false
        if allowed { UIApplication.shared.registerForRemoteNotifications() }
        await refresh()
    }
    private func refresh() async {
        status = await UNUserNotificationCenter.current().notificationSettings().authorizationStatus
    }
}
~~~

The button "Tell me when it is ready" is the explanation. The system's question comes after it, and people know why. The token arrives in an app delegate, which you connect with ‹@UIApplicationDelegateAdaptor›.` },
    { heading: 'In real tools', html: fm`
- **A push without a server**: ‹xcrun simctl push booted com.example.bakery push.apns›, or drag the file onto the simulated phone.
- **Invent a location**: the simulated phone can stand in any city or drive along a route.
- **Reset permissions**: ‹xcrun simctl privacy booted reset all com.example.bakery›. Then you see the questions again.
- **The Push Notifications Console** on Apple's developer site sends test pushes to real devices.
- **The camera** has to be tried on a real phone.` },
    { heading: 'Common mistakes', html: fm`
- **All questions at the first start.**
- **A page that is dead after No.** Offer another way, and a link to Settings.
- **Full access to all photos** for a single profile picture. Use ‹PhotosPicker›.
- **"Always" for the location** without a strong reason. App Review will ask.
- **Advertising by push** without a separate yes. It is against the App Store rules, and people turn off everything.
- **Relying on a push.** Load the state again whenever the app opens.` },
    { heading: 'Best practices', html: fm`
- First look for a way that needs no permission.
- Explain with a button in your own words, then let the system ask.
- Ask for as little as possible: once, roughly, while using.
- Try the app with every permission denied. It should still sell bread.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: let a customer choose a picture for the cake with ‹PhotosPicker›. Then plan a local notification for ten seconds later, close the app, and wait.` }
  ],
  recap: [
    'Ask at the moment of use, with a reason, and have a plan for No.',
    'PhotosPicker, Map and LocationButton need no standing permission.',
    'Local notifications are planned on the phone; pushes come from your server through APNs.',
    'Send the device token at each start, and delete it on a 410.',
    'A push is a postcard: small, public, and not certain to arrive.'
  ],
  exercises: [
    { id: 'swp-push', title: 'Send pushes to the right phones',
      instructions: '<p>Write <code>createPushService(apns)</code> for your server.</p><ul><li><code>register(customer, token)</code>: a customer may have several phones. The same token is stored once. If a token was registered for another customer, it now belongs to the new one.</li><li><code>notify(customer, text)</code>: calls <code>apns(token, text)</code> for each of the customer\'s tokens. It returns a status: 200 is delivered, 410 means the app is gone, so the token is removed. Return the number delivered.</li><li><code>tokens(customer)</code>: an array.</li></ul>',
      starter: `function createPushService(apns) {
  const tokens = {};
  return {
    register(customer, token) { tokens[customer] = [token]; },
    notify(customer, text) { tokens[customer].forEach(t => apns(t, text)); return 1; },
    tokens(customer) { return tokens[customer]; }
  };
}`,
      solution: `function createPushService(apns) {
  const owner = new Map();
  const tokens = customer => [...owner].filter(([, c]) => c === customer).map(([t]) => t);
  return {
    register(customer, token) { owner.set(token, customer); },
    notify(customer, text) {
      let ok = 0;
      tokens(customer).forEach(t => {
        const status = apns(t, text);
        if (status === 200) ok++;
        if (status === 410) owner.delete(t);
      });
      return ok;
    },
    tokens
  };
}`,
      tests: `
        test('two phones', () => { const sent = []; const s = createPushService((t, x) => { sent.push(t + ':' + x); return 200; }); s.register('ana', 'A1'); s.register('ana', 'A2'); s.register('ana', 'A1'); assertEqual([s.notify('ana', 'Ready'), sent], [2, ['A1:Ready', 'A2:Ready']]); });
        test('410 removes the token', () => { const s = createPushService(t => t === 'A1' ? 410 : 200); s.register('ana', 'A1'); s.register('ana', 'A2'); assertEqual([s.notify('ana', 'x'), s.tokens('ana')], [1, ['A2']]); });
        test('another error keeps it', () => { const s = createPushService(() => 503); s.register('ana', 'A1'); assertEqual([s.notify('ana', 'x'), s.tokens('ana')], [0, ['A1']]); });
        test('a phone changes hands', () => { const s = createPushService(() => 200); s.register('ana', 'A1'); s.register('ben', 'A1'); assertEqual([s.tokens('ana'), s.tokens('ben')], [[], ['A1']]); });
        test('unknown customer', () => assertEqual(createPushService(() => 200).notify('zoe', 'x'), 0));
      `,
      hint: 'Store it the other way round: a map from token to customer.' },
    { kind: 'scenario', type: 'sort', id: 'swp-when', title: 'When do you ask?',
      instructions: '<p>Choose the moment for each permission of the bakery app.</p>',
      buckets: ['At the moment of use', 'Not needed at all', 'Never ask for this'],
      items: [
        { text: 'Notifications: "Tell me when it is ready"', bucket: 'At the moment of use', why: 'Right after the order, with a reason.' },
        { text: 'Choose a picture for the cake', bucket: 'Not needed at all', why: 'PhotosPicker shows you only the chosen one.' },
        { text: 'Take a picture of a cake idea', bucket: 'At the moment of use', why: 'After the tap on the camera.' },
        { text: 'Show three shops on a map', bucket: 'Not needed at all', why: 'You know where your shops are.' },
        { text: 'The location "Always", to learn where customers live', bucket: 'Never ask for this', why: 'It is of no use to the customer.' }
      ],
      hint: 'What does the customer get out of it, and when?' },
    { kind: 'scenario', type: 'choice', id: 'swp-no', title: 'The customer said No',
      instructions: '<p>The customer refused the location. The page "Nearest shop" is now empty. What do you build?</p>',
      options: [
        { text: 'A field for the town or postcode, and a small link to Settings', why: 'The goal can still be reached, and the decision can be changed.' },
        { text: 'Ask again at each start', why: 'The system shows its question only once.' },
        { text: 'Block the app until it is allowed', why: 'App Review refuses that, and customers leave.' },
        { text: 'Guess the location from the language', why: 'English does not say in which street somebody stands.' }
      ],
      answer: 0,
      hint: 'What did the customer really want on this page?' }
  ],
  quiz: [
    { q: 'What happens if the sentence for the camera is missing in the Info settings?', options: ['The app is stopped when it asks', 'The system writes one', 'Nothing'], answer: 0, explain: 'Each kind needs its reason.' },
    { q: 'How often does the system show its question?', options: ['Usually once', 'At each start', 'Once a week'], answer: 0, explain: 'After that, only Settings can change it.' },
    { q: 'Who delivers a push to the iPhone?', options: ['APNs, Apple\'s service', 'Your server directly', 'Another phone'], answer: 0, explain: 'Your server hands it to APNs with the device token.' },
    { q: 'Which notification works without a server?', options: ['A local one', 'A push', 'Neither'], answer: 0, explain: 'The phone plans and shows it.' },
    { q: 'What does APNs mean with 410?', options: ['The app is no longer on this phone', 'Try again in ten seconds', 'The text is too long'], answer: 0, explain: 'Remove the token.' }
  ],
  project: { id: 'swp-project', title: 'Permissions with manners', kind: 'decision',
    instructions: '<p>The bakery app should use: a photo for the cake, the nearest shop, "your order is ready", and news about new breads. Plan each one from the first tap to the No.</p>',
    prompts: [{ label: 'For each wish: which way, and is a permission needed?', rows: 5 }, { label: 'Moment and wording', rows: 4 }, { label: 'What happens after No', rows: 3 }],
    checklist: ['The photo comes from PhotosPicker.', 'The location is asked once, or a town can be typed.', 'Notifications are offered after the first order.', 'News has its own switch, off at first.', 'Nothing is asked at the first start.', 'After No, everything can still be reached.'],
    model: '<p>Photo: PhotosPicker, no permission. A camera button besides, "Take a picture of your cake idea". Nearest shop: LocationButton, once; next to it a field for the postcode. Ready: after the order, a button "Tell me when it is ready", then the system question. The server sends a push with the order number, the app loads the rest. News: a switch in the profile, off. After No: the order page shows the state, the postcode finds the shop, and a line explains where to change it.</p>',
    hint: 'Write the sentence on the button first. Is it clear what the customer gets?' }
});
