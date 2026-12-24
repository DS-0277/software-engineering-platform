{
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 20, backgroundColor: '#efe4d2' },
  title: { fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 16, lineHeight: 23, color: '#5c4a38' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
  quiet: { padding: 13, borderRadius: 14, alignItems: 'center', backgroundColor: '#e2c79c' },
  quietText: { fontSize: 16, color: '#3a2a1c' },
});
`;
window.LESSONS.push({
  id: 'rn-device',
  title: 'Camera, maps and notifications',
  summary: 'What a website can hardly do: scan a code, show the way to the bakery, and speak up when the bread is ready. With the most important rule for all of them: ask at the right moment, and live with a "no".',
  sections: [
    { heading: 'The problem', html: fm`
A customer opens your app for the first time. Three windows appear: "Allow camera?", "Allow location?", "Allow notifications?". They know nothing about the app yet, so they tap "Don't allow" three times. On an iPhone, **each question may be asked only once**. Your scanner is now a black screen, forever.

The camera itself is five lines. The real work is the question before it, and what happens after a "no".` },
    { heading: 'How it works', html: fm`
All three follow the same four steps:

1. **Say in the app config why you need it.** Without this sentence, the iPhone ends your app the moment it asks.
2. **Look at the state**, without a question: allowed, denied, or not asked yet.
3. **Ask when the person wants something.** After a tap on "Scan the bread tag", the question makes sense.
4. **Have an answer for "no":** another way (type the number), and a button to the settings.

~~~
const [permission, ask] = useCameraPermissions();

if (!permission) return null;                    // still looking
if (!permission.granted) return <WhyCamera onPress={ask} />;
return <CameraView style={{ flex: 1 }} />;
~~~

‹permission.canAskAgain› tells you if the question can still appear. If not, only ‹Linking.openSettings()› helps.

<table><tr><th>You want</th><th>Package</th><th>Permission</th></tr><tr><td>Take photos, scan codes</td><td>‹expo-camera›</td><td>Camera</td></tr><tr><td>Choose an existing photo</td><td>‹expo-image-picker›</td><td>**None.** The system shows its own window, and you only get what was chosen.</td></tr><tr><td>Where is the phone?</td><td>‹expo-location›</td><td>Location while using the app</td></tr><tr><td>Show a map</td><td>‹react-native-maps›</td><td>None, unless the map shows the person</td></tr><tr><td>Messages</td><td>‹expo-notifications›</td><td>Notifications</td></tr></table>` },
    { heading: 'Under the hood', html: fm`
**Notifications: two kinds.**

- **Local**: the app itself orders the message from the phone: "in 12 minutes, say that the timer is done". No server and no internet are needed, and it works when the app is closed.
- **Push**: your server sends it. The way is longer:

1. The app asks for permission, and gets an address of this phone, the **push token**.
2. It sends the token to **your** server, which keeps it with the customer.
3. When the bread is ready, your server sends title, text and data to the service of Expo.
4. Expo hands it to Apple (APNs) or Google (FCM). Only they may wake a phone.
5. The phone shows the message, even if your app is closed.
6. A tap opens the app. You read ‹data.url› and go to the order.

The drawing below shows each step.

**What the person sees depends on the app.** If it is closed or in the background, the phone shows the message. If it is **open**, nothing appears, unless your handler says so:

~~~
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true,
    shouldPlaySound: false, shouldSetBadge: false,
  }),
});
~~~

**Android** sorts messages into **channels**, such as "Orders" and "Offers". People can switch off each one. Create a channel before the first message.

**Maps.** On the iPhone, ‹react-native-maps› shows Apple's map, on Android Google's, for which you need a key of Google. ‹latitudeDelta› is how many degrees of the earth fit into the view: 0.01 is a part of a town, 5 a country. ‹expo-maps› is a newer package with the newest look of both, but two separate components and still in alpha.` },
    { heading: 'Worked example', html: fm`
**The scanner** reads the tag of a bread. This phone has a drawn camera: with the small pictures you choose what it looks at.

Pay attention to one line: ‹if (scanned) return›. A camera reports a code **ten times in a second**, as long as it sees it. Without this line, the bread would be in the basket twelve times.

**The way to the shop** shows a map with your place. Press "Walk on" next to the phone.

**A message when the bread is ready:** the third app is allowed to send messages, and gives its token to the server. Then press "Home" and "Push from the bakery".` },
    { heading: 'In real tools', html: fm`
- **The reason goes into ‹app.json›:** the plugin writes it into both projects.

~~~
{ "expo": { "plugins": [
  ["expo-camera", { "cameraPermission": "Scan the tag on a bread to see what is in it." }],
  ["expo-location", { "locationWhenInUsePermission": "Shows the way to the bakery." }],
  "expo-notifications"
] } }
~~~

- After a change here, you need a **new build**, because it is about the native part.
- **[expo.dev/notifications](https://expo.dev/notifications)** sends a push to a token, without a server.
- **Simulators** have no camera. The iPhone simulator can receive pushes on newer Macs, but a real phone is the honest test.
- Push does **not** work in Expo Go. Use a development build.` },
    { heading: 'Common mistakes', html: fm`
- **Asking at the start of the app.** Ask when the reason is in front of the person.
- **"We need the camera."** Say what they get: "Scan the tag to see what is in the bread."
- **Reading each report of the scanner.** Stop after the first.
- **Trusting the content of a code.** Anybody can print a QR code with any address. Check it before you open it.
- **Watching the place forever.** ‹watchPositionAsync› costs battery until you call ‹remove()›. Clean it up in the effect.
- **A token stored once.** It can change. Send it at each start, and delete it on your server when Expo reports "DeviceNotRegistered".` },
    { heading: 'Best practices', html: fm`
- One permission at a time, at the moment it is needed.
- Every feature has a way without the permission.
- Ask for the smallest thing: an approximate place is enough for "shops near you".
- Send few messages, and only useful ones. One advertisement too many, and all of them are switched off.` }
  ],
  apps: [
    { id: 'scan', title: 'Scan a bread', after: 'Worked example', knobs: ['os', 'wipe'],
      brief: 'Allow the camera, then point it at the bread tag 🍞. "Delete app data" lets you try "Don\'t allow".',
      code: fl`
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

const BREADS: Record<string, string> = { '5012345000022': 'Rye loaf · rye, water, salt · £4.80' };

export default function App() {
  const [permission, ask] = useCameraPermissions();
  const [code, setCode] = useState('');

  if (!permission) return <View style={s.screen} />;

  if (!permission.granted) {
    return (
      <View style={s.screen}>
        <Text style={s.title}>Scan the tag on a bread</Text>
        <Text style={s.text}>The camera reads the code and shows what is in the bread. No photo is saved.</Text>
        {permission.canAskAgain
          ? <Button label="Use the camera" onPress={ask} />
          : <Button label="Open the settings" onPress={() => Linking.openSettings()} />}
        <Text style={s.text}>Or type the number under the bars.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#efe4d2' }}>
      <CameraView
        style={{ flex: 1 }}
        barcodeScannerSettings={{ barcodeTypes: ['ean13'] }}
        onBarcodeScanned={({ data }) => {
          if (code) return; // the camera reports again and again
          setCode(data);
        }}
      />
      <View style={s.answer}>
        <Text style={s.title}>{code ? BREADS[code] ?? 'We do not know this bread' : 'Looking for a tag…'}</Text>
        {code !== '' && <Button label="Scan another one" onPress={() => setCode('')} />}
      </View>
    </View>
  );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" style={s.button} onPress={onPress}>
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 24, backgroundColor: '#efe4d2' },
  title: { fontSize: 20, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 16, lineHeight: 23, color: '#5c4a38' },
  answer: { gap: 12, padding: 20, paddingBottom: 40, minHeight: 170 },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
      tests: "test('no, and then settings', async () => { fireEvent.press(screen.getByRole('button', { name: 'Use the camera' })); phone.dialog().querySelector('button').click(); await wait(40); expect(screen.getByRole('button', { name: 'Open the settings' })).toBeOnTheScreen(); });\ntest('scan', async () => { await phone.allow('camera'); await phone.show('order'); expect(screen.getByText('Looking for a tag…')).toBeOnTheScreen(); await phone.show('rye'); await waitFor(() => expect(screen.getByText(/Rye loaf/)).toBeOnTheScreen()); });",
      tryit: ['Allow <code>\'qr\'</code> too, and point at the order 🧾. What does the app say?', 'Remove <code>if (code) return</code> and write <code>console.log(data)</code>. How often is it called?'] },
    { id: 'way', title: 'The way to the bakery', after: 'Worked example', knobs: ['walk', 'wipe'],
      brief: 'Tap "Show me the way", allow the location, then press "Walk on" next to the phone. You can move the map with a finger.',
      code: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import MapView, { Marker, Polyline } from 'react-native-maps';

const OVEN = { latitude: 51.3811, longitude: -2.359 };
type Place = { latitude: number; longitude: number };

// Good enough inside of a town
function metres(a: Place, b: Place) {
  const y = (a.latitude - b.latitude) * 111_320;
  const x = (a.longitude - b.longitude) * 111_320 * Math.cos((a.latitude * Math.PI) / 180);
  return Math.round(Math.hypot(x, y));
}

export default function App() {
  const [permission, ask] = Location.useForegroundPermissions();
  const [me, setMe] = useState<Place | null>(null);
  const allowed = permission?.granted;

  useEffect(() => {
    if (!allowed) return;
    let gone = false;
    let watch: Location.LocationSubscription | undefined;
    Location.watchPositionAsync({ accuracy: Location.Accuracy.Balanced, distanceInterval: 10 }, place => setMe(place.coords))
      .then(w => { if (gone) w.remove(); else watch = w; });
    return () => { gone = true; watch?.remove(); };
  }, [allowed]);

  const far = me ? metres(me, OVEN) : null;

  return (
    <View style={{ flex: 1, backgroundColor: '#efe4d2' }}>
      <MapView style={{ flex: 1 }} showsUserLocation initialRegion={{ latitude: 51.3795, longitude: -2.3588, latitudeDelta: 0.008, longitudeDelta: 0.0065 }}>
        {me && <Polyline coordinates={[me, OVEN]} strokeColor="#a8481c" strokeWidth={4} />}
        <Marker coordinate={OVEN} title="Little Oven" description="Open until 18:00" />
      </MapView>
      <View style={s.card}>
        <Text style={s.title}>{far === null ? 'Little Oven, 4 Mill Lane' : far < 20 ? 'You are here. It smells good!' : far + ' metres to go'}</Text>
        {!allowed && (
          <Pressable accessibilityRole="button" style={s.button} onPress={ask}>
            <Text style={s.label}>Show me the way</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { gap: 12, padding: 20, paddingBottom: 40 },
  title: { fontSize: 20, fontWeight: '700', color: '#3a2a1c' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`,
      tests: "test('walk', async () => { expect(screen.getByText('Little Oven, 4 Mill Lane')).toBeOnTheScreen(); await phone.allow('location'); await waitFor(() => expect(screen.getByText(/metres to go/)).toBeOnTheScreen()); for (let i = 0; i < 5; i++) await phone.walk(); expect(screen.getByText(/You are here/)).toBeOnTheScreen(); });",
      tryit: ['Add a second <code>&lt;Marker&gt;</code> for the station at 51.3777, -2.357.', 'Give the marker a child: <code>&lt;Text&gt;🥐&lt;/Text&gt;</code>. What does the map show now?'] },
    { id: 'push', title: 'A message from the bakery', after: 'Worked example', knobs: ['push', 'home', 'lock'], start: '/',
      brief: 'Tap "Tell me when it is ready". Then press Home, and "Push from the bakery". Tap on the message.',
      code: fl`
// === src/app/_layout.tsx ===
import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import * as Notifications from 'expo-notifications';

// What to do when the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export default function Layout() {
  const tap = Notifications.useLastNotificationResponse(); // also knows the tap that has started the app

  useEffect(() => {
    const url = tap?.notification.request.content.data?.url;
    if (typeof url === 'string' && url.startsWith('/orders/')) router.push(url as '/');
  }, [tap]);

  return <Stack screenOptions={{ headerStyle: { backgroundColor: '#efe4d2' }, headerTitleAlign: 'center' }} />;
}

// === src/app/index.tsx ===
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import * as Notifications from 'expo-notifications';

async function sendTokenToServer() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('orders', { name: 'Your orders', importance: Notifications.AndroidImportance.HIGH });
  }
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return false;
  const token = await Notifications.getExpoPushTokenAsync();
  console.log('to our server:', token.data);
  return true;
}

export default function Home() {
  const [state, setState] = useState<'ask' | 'on' | 'off'>('ask');
  return (
    <View style={s.screen}>
      <Stack.Screen options={{ title: 'Order 1042' }} />
      <Text style={s.title}>Your rye loaf is in the oven</Text>
      {state === 'ask' && (
        <Pressable accessibilityRole="button" style={s.button} onPress={async () => setState((await sendTokenToServer()) ? 'on' : 'off')}>
          <Text style={s.label}>Tell me when it is ready</Text>
        </Pressable>
      )}
      {state === 'on' && <Text style={s.text}>We will send you a message. You can put the phone away.</Text>}
      {state === 'off' && <Text style={s.text}>No problem. It will be ready at about 11:40.</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 14, padding: 20, backgroundColor: '#efe4d2' },
  title: { fontSize: 22, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 16, lineHeight: 23, color: '#5c4a38' },
  button: { padding: 16, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});

// === src/app/orders/[id].tsx ===
import { Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';

export default function Order() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: '#efe4d2' }}>
      <Stack.Screen options={{ title: 'Ready!' }} />
      <Text style={{ fontSize: 80 }}>🍞</Text>
      <Text style={{ fontSize: 22, color: '#3a2a1c' }}>Order {id} is waiting for you</Text>
    </View>
  );
}
`,
      tests: "test('push opens the order', async () => { fireEvent.press(screen.getByRole('button', { name: 'Tell me when it is ready' })); await wait(40); [...phone.dialog().querySelectorAll('button')].pop().click(); await waitFor(() => expect(screen.getByText(/We will send you/)).toBeOnTheScreen()); await phone.home(); await phone.push(); await phone.tapPush(); await waitFor(() => expect(screen.getByText('Order 1042 is waiting for you')).toBeOnTheScreen()); });",
      tryit: ['Send a push while the app is open. Then take the handler away and try again.', 'Lock the phone first. Where does the message appear?'] }
  ],
  recap: [
    'Four steps: the reason in the app config, look, ask at the right moment, live with a "no".',
    'On an iPhone the question appears only once. Afterwards only the settings help.',
    'A scanner reports the same code many times. Take the first.',
    'Local messages come from the phone itself. Push goes: your server, Expo, Apple or Google, phone.',
    'A tap on a message must lead to the right screen, not only into the app.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-timer', title: 'The bread timer',
      instructions: fm`
Somebody bakes at home, and wants to put the phone away. Use a **local** notification.

- ‹Remind me in 40 minutes› asks for the permission. If it is given, it plans a message with the title ‹Take the bread out!› after 40 minutes (‹type: SchedulableTriggerInputTypes.TIME_INTERVAL›, ‹seconds: 2400›). The text then says ‹Timer is running›, and the button is called ‹Stop the timer›.
- ‹Stop the timer› cancels exactly this message. The text is ‹No timer› again.
- If the permission is refused, the text says ‹Please set the timer of your oven›.`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function App() {
  const [text, setText] = useState('No timer');

  async function start() {}

  return (
    <View style={s.screen}>
      <Text style={s.title}>{text}</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={start}>
        <Text style={s.label}>Remind me in 40 minutes</Text>
      </Pressable>
    </View>
  );
}
${S}`,
      solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function App() {
  const [timer, setTimer] = useState<string | null>(null);
  const [refused, setRefused] = useState(false);

  async function start() {
    const { granted } = await Notifications.requestPermissionsAsync();
    setRefused(!granted);
    if (!granted) return;
    const id = await Notifications.scheduleNotificationAsync({
      content: { title: 'Take the bread out!' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 40 * 60 },
    });
    setTimer(id);
  }

  async function stop() {
    if (timer) await Notifications.cancelScheduledNotificationAsync(timer);
    setTimer(null);
  }

  return (
    <View style={s.screen}>
      <Text style={s.title}>{refused ? 'Please set the timer of your oven' : timer ? 'Timer is running' : 'No timer'}</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={timer ? stop : start}>
        <Text style={s.label}>{timer ? 'Stop the timer' : 'Remind me in 40 minutes'}</Text>
      </Pressable>
    </View>
  );
}
${S}`,
      tests: `
const plan = () => phone.module('expo-notifications').getAllScheduledNotificationsAsync();
const start = async yes => { fireEvent.press(screen.getByRole('button', { name: /Remind me/ })); await wait(30); [...phone.dialog().querySelectorAll('button')][yes ? 1 : 0].click(); await wait(60); };
test('nothing at the start', async () => { expect(screen.getByText('No timer')).toBeOnTheScreen(); expect(phone.dialog()).toBeNull(); });
test('it plans one message', async () => { await start(true); expect(screen.getByText('Timer is running')).toBeOnTheScreen(); const p = await plan(); expect(p).toHaveLength(1); expect(p[0].content.title).toBe('Take the bread out!'); expect(p[0].trigger.seconds).toBe(2400); });
test('stop', async () => { await start(true); fireEvent.press(screen.getByRole('button', { name: 'Stop the timer' })); await wait(60); expect(await plan()).toHaveLength(0); expect(screen.getByText('No timer')).toBeOnTheScreen(); });
test('refused', async () => { await start(false); expect(screen.getByText('Please set the timer of your oven')).toBeOnTheScreen(); expect(await plan()).toHaveLength(0); });
`,
      hint: 'scheduleNotificationAsync answers with an id. Keep it in the state: cancelScheduledNotificationAsync needs it.' },
    { kind: 'scenario', type: 'order', id: 'rx-pushtrip', title: 'The trip of a push', instructions: '<p>Put the steps into the right order.</p>',
      items: ['The person allows notifications', 'The app gets a push token and sends it to our server', 'The bread is ready, our server calls the service of Expo', 'Expo hands the message to Apple or Google', 'The phone shows the message', 'A tap opens the screen of the order'],
      why: 'Without permission there is no message, and without a token the server has no address.', hint: 'What does the server need before it can send anything?' },
    { kind: 'scenario', type: 'choice', id: 'rx-whenask', title: 'When do you ask?', instructions: '<p>Your app can show which of your five shops is the nearest. When should it ask for the location?</p>',
      options: [
        { text: 'After a tap on "Find the nearest shop"', why: 'The person wants something, and the reason is clear. If they refuse, the list of the shops is still there.' },
        { text: 'At the first start, so that it is done', why: 'They know nothing about the app yet. Most will refuse, and on an iPhone that is final.' },
        { text: 'After the third start', why: 'Better than the first, but still without a reason that they can see.' },
        { text: 'Never, but show an error', why: 'Then the feature can never work.' }
      ], answer: 0, hint: 'When does the question answer itself?' }
  ],
  quiz: [
    { q: 'A customer has refused the camera on an iPhone. What can your app do?', options: ['Offer a button to the settings', 'Ask again tomorrow', 'Restart and ask'], answer: 0, explain: 'The system shows the question only once.' },
    { q: 'You only want a profile photo that already exists. Which permission do you need?', options: ['None, with expo-image-picker', 'All photos', 'The camera'], answer: 0, explain: 'The system shows its own window and gives you just the chosen photo.' },
    { q: 'Why does onBarcodeScanned need "if (code) return"?', options: ['The camera reports the same code many times', 'The first code is often wrong', 'React needs it'], answer: 0, explain: 'As long as it sees the code, it reports it.' },
    { q: 'What is a push token?', options: ['The address of this app on this phone', 'The password of the customer', 'A coin for each message'], answer: 0, explain: 'Your server needs it to send something. It can change.' },
    { q: 'The app is open and a push arrives. What appears?', options: ['Whatever your notification handler decides', 'Always a banner', 'Always a sound'], answer: 0, explain: 'Without a handler, nothing is shown.' }
  ],
  project: { kind: 'native', id: 'rx-collect', title: 'Collect an order',
    instructions: fm`
The baker scans the QR code of a customer. The codes look like ‹littleoven://orders/1042›.

- Without permission: the button ‹Start scanning› and a text why. After a final "no": ‹Open the settings›.
- With permission: the camera reads only ‹qr› codes.
- ‹readOrder(text)› returns the number as text (‹'1042'›), or ‹null› for everything that is not exactly such an address with digits. Export it.
- After a good code: ‹Order 1042 handed over›, and it is counted: ‹Collected today: 1›. The same order counts **only once**, however often it is seen.
- A foreign code: ‹This is not one of our codes›.
- ‹Next customer› starts looking again.`,
    starter: fl`
import { useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

export function readOrder(text: string): string | null {
  return null;
}

export default function App() {
  const [permission, ask] = useCameraPermissions();
  return (
    <View style={s.screen}>
      <Text style={s.title}>Collected today: 0</Text>
    </View>
  );
}
${S}`,
    solution: fl`
import { useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';

export function readOrder(text: string): string | null {
  const m = /^littleoven:\/\/orders\/(\d+)$/.exec(text);
  return m ? m[1] : null;
}

export default function App() {
  const [permission, ask] = useCameraPermissions();
  const [message, setMessage] = useState('');
  const [done, setDone] = useState<string[]>([]);
  const busy = useRef(false); // changes at once, state only with the next picture

  if (!permission) return <View style={s.screen} />;

  if (!permission.granted) {
    return (
      <View style={s.screen}>
        <Text style={s.title}>Hand over an order</Text>
        <Text style={s.text}>The camera reads the code on the phone of the customer.</Text>
        <Pressable accessibilityRole="button" style={s.button} onPress={() => (permission.canAskAgain ? ask() : Linking.openSettings())}>
          <Text style={s.label}>{permission.canAskAgain ? 'Start scanning' : 'Open the settings'}</Text>
        </Pressable>
      </View>
    );
  }

  function scanned(text: string) {
    if (busy.current) return;
    busy.current = true;
    const order = readOrder(text);
    if (order) setDone(done => (done.includes(order) ? done : [...done, order]));
    setMessage(order ? 'Order ' + order + ' handed over' : 'This is not one of our codes');
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#efe4d2' }}>
      <CameraView style={{ flex: 1 }} barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={({ data }) => scanned(data)} />
      <View style={{ gap: 12, padding: 20, paddingBottom: 40, minHeight: 190 }}>
        <Text style={s.title}>{message || 'Show me the code'}</Text>
        <Text style={s.text}>Collected today: {done.length}</Text>
        {message !== '' && (
          <Pressable accessibilityRole="button" style={s.button} onPress={() => { busy.current = false; setMessage(''); }}>
            <Text style={s.label}>Next customer</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
${S}`,
    tests: `
test('readOrder', async () => { const { readOrder } = load('App'); expect(readOrder('littleoven://orders/1042')).toBe('1042'); expect(readOrder('https://example.com/orders/1042')).toBeNull(); expect(readOrder('littleoven://orders/1042?free=1')).toBeNull(); expect(readOrder('littleoven://orders/')).toBeNull(); });
test('permission', async () => { fireEvent.press(screen.getByRole('button', { name: 'Start scanning' })); await wait(20); phone.dialog().querySelector('button').click(); await wait(50); expect(screen.getByRole('button', { name: 'Open the settings' })).toBeOnTheScreen(); });
test('an order counts once', async () => { await phone.allow('camera'); await phone.show('order'); await waitFor(() => expect(screen.getByText('Order 1042 handed over')).toBeOnTheScreen()); await wait(400); expect(screen.getByText('Collected today: 1')).toBeOnTheScreen(); await phone.show('croissant'); fireEvent.press(screen.getByRole('button', { name: 'Next customer' })); await phone.show('order'); await waitFor(() => expect(screen.getByText('Order 1042 handed over')).toBeOnTheScreen()); expect(screen.getByText('Collected today: 1')).toBeOnTheScreen(); });
test('a foreign code', async () => { await phone.allow('camera'); await phone.show('poster'); await waitFor(() => expect(screen.getByText('This is not one of our codes')).toBeOnTheScreen()); expect(screen.getByText('Collected today: 0')).toBeOnTheScreen(); });
test('bread tags are ignored', async () => { await phone.allow('camera'); await phone.show('rye'); await wait(300); expect(screen.queryByText('This is not one of our codes')).toBeNull(); });
`,
    hint: 'A regular expression with ^ and $ and (\\d+) for readOrder. A useRef stops the second report, which can come before React has drawn again.' }
});
}
