{
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, gap: 12, padding: 20, paddingTop: 70, backgroundColor: '#efe4d2' },
  title: { fontSize: 28, fontWeight: '700', color: '#3a2a1c' },
  text: { fontSize: 16, lineHeight: 23, color: '#5c4a38' },
  plan: { gap: 2, padding: 16, borderRadius: 14, backgroundColor: '#fbf4e8' },
  name: { fontSize: 17, fontWeight: '600', color: '#3a2a1c' },
  button: { minHeight: 48, padding: 14, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  label: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
  quiet: { minHeight: 48, padding: 14, alignItems: 'center' },
  link: { fontSize: 16, color: '#8a3a15' },
  member: { fontSize: 18, fontWeight: '600', color: '#3f5b4b' },
});
`;
window.LESSONS.push({
  id: 'rn-ship',
  title: 'Sell, build, ship',
  summary: 'Sign-in and purchases by the rules of the stores, keys and signing without fear, builds with EAS or on your own computer, and the way through the review.',
  sections: [
    { heading: 'The problem', html: fm`
The app is finished. Between it and the first download, there are still questions that have nothing to do with React: Who is allowed to take money for what? What is a "provisioning profile"? Which file does the store want? Why was the app rejected?

Most rejections are not about bad code. They are about a test account that is missing, or a photo permission without a good reason. You can prevent nearly all of them with a list.` },
    { heading: 'How it works', html: fm`
**Money.** The question is only: where is it used?

<table><tr><th>What you sell</th><th>How it is paid</th><th>In our bakery</th></tr><tr><td>Things and services in the real world</td><td>Card, Apple Pay, Google Pay (for example with Stripe)</td><td>Croissants, a baking course on Saturday</td></tr><tr><td>Something digital, used in the app</td><td>The purchase system of the store</td><td>The "Bread Club" with recipes, a dark theme</td></tr></table>

Apple does not allow its purchase system for croissants, and does not allow Stripe for the dark theme. For links to a payment on your website, the rules differ from country to country and change often. Read them again before each start.

**Sign-in.** Offer Google or another social service, and Apple asks for a second way that hides the mail address if people want that. "Sign in with Apple" fulfils this. And if an account can be made in the app, it must also be possible to **delete** it in the app.

**From project to phone:**

1. **Build:** the project becomes an ‹.ipa› (iOS) or an ‹.aab› (Google Play).
2. **Sign:** a key proves that the app is from you.
3. **Upload** to App Store Connect and Play Console.
4. **Test** with real people: TestFlight, closed test.
5. **Review** by the store, then release.` },
    { heading: 'Under the hood', html: fm`
**Purchases with RevenueCat.** The stores have two different systems. ‹react-native-purchases› puts one in front of both, and checks each purchase on its server. Four words:

- **Product:** what you create in the store ("club_month", £3.99).
- **Offering:** what you show today. You can change it without a new version.
- **Package:** one choice in it: monthly, yearly.
- **Entitlement:** what somebody may do ("club"). Your app asks only for this, never for a product.

**Signing on iOS** needs a *certificate* (who are you?), an *App ID* (which app?), and a *provisioning profile* that ties them together. **On Android** there are two keys: with the **upload key** you sign what you send, and Google signs the final app with its own key. If you lose the upload key, Google can reset it. EAS makes and keeps all of these for you: ‹eas credentials›.

**EAS** builds on computers of Expo. You do not need a Mac for that. ‹eas.json› says which kinds there are:

~~~
{
  "cli": { "appVersionSource": "remote" },
  "build": {
    "development": { "developmentClient": true, "distribution": "internal" },
    "preview": { "distribution": "internal", "channel": "preview" },
    "production": { "autoIncrement": true, "channel": "production" }
  },
  "submit": { "production": {} }
}
~~~

~~~
eas build --platform all --profile production
eas submit --platform all --latest
~~~

**Without the paid service.** EAS has a free amount of builds. You can also build everything yourself: your project is a normal Xcode and Gradle project after ‹prebuild›.

~~~
eas build --platform android --local   # the same steps, on your computer

npx expo prebuild                      # or completely without EAS:
xed ios                                # Xcode: Product, Archive, Distribute App
cd android && ./gradlew bundleRelease  # makes app-release.aab, signed with your key
~~~

For iOS this needs a Mac. Both stores need an account: Apple costs $99 a year, Google $25 once.` },
    { heading: 'Worked example', html: fm`
**The Bread Club.** The prices come from the store, never from your code: other countries have other prices and currencies. Try all three ways: cancel, subscribe, and then "Delete app data" next to the phone (a new phone!) and **Restore purchases**.

Cancelling is not an error. Somebody changed their mind, and does not want to read a red message about it.` },
    { heading: 'In real tools', html: fm`
**Sign in with Apple** needs ‹expo-apple-authentication› and one line in ‹app.json› (‹"usesAppleSignIn": true›):

~~~
import * as AppleAuthentication from 'expo-apple-authentication';

export async function signInWithApple() {
  const result = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
  });
  // Name and mail come only the FIRST time. Send them to your server now.
  return { token: result.identityToken, name: result.fullName?.givenName };
}
~~~

The server checks the token and gives you a session, which you put in ‹expo-secure-store› ([[#rn-saving|lesson 26.16]]). For complete solutions with Google, Apple and mail, look at Clerk, Better Auth, Supabase or Firebase. For "Google" alone: ‹@react-native-google-signin/google-signin›.

**Before the review.** What the stores want besides the file:

- Name, description, pictures of real screens, icon, address of your privacy page.
- **The privacy form:** which data you collect, and also what your libraries collect (Sentry, analytics).
- **A test account** for the reviewers, and your server must be running.
- iOS: a build with the current Xcode. Play: target API 36 or higher (since August 2026).
- A new **personal** account at Google Play first needs a closed test with **12 people for 14 days**. Plan this time.
- Since September 2026, Google also asks developers to prove who they are.

**Release slowly.** Play can start with 5 percent of the people. The App Store has a "phased release" over 7 days. Both can be stopped if the crashes go up.` },
    { heading: 'Common mistakes', html: fm`
- **The key is in the project.** ‹EXPO_PUBLIC_…› is readable in each app. Secret keys belong on the server or in ‹eas env:set› for the build.
- **"£3.99" in the code.** The store shows something else, and the app is rejected.
- **No "Restore purchases".** Required by Apple.
- **Asking for permissions "just in case".** Each one needs a reason that a person understands.
- **Checking the club only in the app.** What costs you money (for example AI answers) must be checked on the server.
- **The same build number twice.** The store refuses it. ‹autoIncrement› counts for you.` },
    { heading: 'Best practices', html: fm`
- Send the first version to TestFlight in week one, not in the last week. The accounts and papers take longer than the build.
- The same commit goes through all stages: test, then release. Do not build "quickly" from your laptop.
- Before the button: airplane mode, large text, dark mode, a small phone, an old Android, deleted app data.
- When you are rejected: read the text calmly, answer in the same window, and ask if it is unclear. There are people on the other side.` }
  ],
  apps: [
    { id: 'club', title: 'The Bread Club', after: 'Worked example', knobs: ['os', 'wipe'],
      brief: 'Cancel, subscribe, delete the app data and restore. No real money is used on this page.',
      code: fl`
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

Purchases.configure({ apiKey: 'appl_public_key' }); // this key may be public

export default function App() {
  const [plans, setPlans] = useState<PurchasesPackage[]>([]);
  const [info, setInfo] = useState<CustomerInfo | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    Purchases.getOfferings().then(o => setPlans(o.current?.availablePackages ?? []));
    Purchases.getCustomerInfo().then(setInfo);
    Purchases.addCustomerInfoUpdateListener(setInfo); // also when it ends or is paid back
    return () => { Purchases.removeCustomerInfoUpdateListener(setInfo); };
  }, []);

  async function buy(plan: PurchasesPackage) {
    setMessage('');
    try {
      await Purchases.purchasePackage(plan);
    } catch (e) {
      const cancelled = (e as { userCancelled?: boolean }).userCancelled;
      if (!cancelled) setMessage('The store did not answer. Nothing was paid.');
    }
  }

  async function restore() {
    const found = await Purchases.restorePurchases();
    if (!found.entitlements.active.club) setMessage('No earlier purchase found.');
  }

  if (info?.entitlements.active.club) {
    return <View style={s.screen}><Text style={s.title}>Bread Club</Text><Text style={s.member}>Welcome! You save 10% on everything.</Text></View>;
  }

  return (
    <View style={s.screen}>
      <Text style={s.title}>Bread Club</Text>
      <Text style={s.text}>10% off, and the first pick of the cakes. It renews by itself. Stop at any time in the settings of your phone.</Text>
      {plans.map(plan => (
        <Pressable key={plan.identifier} accessibilityRole="button" style={s.plan} onPress={() => buy(plan)}>
          <Text style={s.name}>{plan.product.title}</Text>
          <Text style={s.text}>{plan.product.priceString}</Text>
        </Pressable>
      ))}
      <Pressable accessibilityRole="button" style={s.quiet} onPress={restore}><Text style={s.link}>Restore purchases</Text></Pressable>
      <Text accessibilityLiveRegion="polite" style={s.text}>{message}</Text>
    </View>
  );
}
${S}`,
      tests: "test('club', async () => { fireEvent.press(await screen.findByRole('button', { name: /yearly/ })); await wait(40); fireEvent.press(screen.getByRole('button', { name: 'Cancel' })); await wait(40); expect(screen.queryByText(/did not answer/)).toBeNull(); fireEvent.press(screen.getByRole('button', { name: /monthly/ })); await wait(40); fireEvent.press(screen.getByRole('button', { name: 'Subscribe' })); await waitFor(() => expect(screen.getByText(/save 10%/)).toBeOnTheScreen()); await phone.wipe(); await wait(200); expect(screen.queryByText(/save 10%/)).toBeNull(); fireEvent.press(await screen.findByRole('button', { name: 'Restore purchases' })); await waitFor(() => expect(screen.getByText(/save 10%/)).toBeOnTheScreen()); });",
      tryit: ['Show how much the yearly plan saves: <code>plan.product.price</code> is a number.', 'Mark the yearly plan with a small "Best price".'] }
  ],
  recap: [
    'Real things: card or Apple Pay. Digital things: the store.',
    'Ask for the entitlement, take prices from the store, offer "Restore".',
    'An account that can be made in the app can also be deleted in the app.',
    'EAS builds and signs for you. Xcode and Gradle can do it too.',
    'Test account, privacy form, reasons for permissions: this decides the review.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-paybutton', title: 'A button for money', knobs: [],
      instructions: fm`
This button has three faults that cost money or trust. Repair them:

- While the store is working, the button says ‹One moment…› and cannot be pressed again.
- **Cancelling** shows no message at all. Any other error says ‹Nothing was paid. Please try again.›
- After buying, ‹Welcome to the club!› appears only if ‹entitlements.active.club› is really there.`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Purchases from 'react-native-purchases';

export default function App() {
  const [member, setMember] = useState(false);
  const [message, setMessage] = useState('');

  async function join() {
    const offerings = await Purchases.getOfferings();
    const plan = offerings.current!.availablePackages[0];
    try {
      await Purchases.purchasePackage(plan);
      setMember(true);
    } catch {
      setMessage('ERROR 1: purchase failed!!');
    }
  }

  if (member) return <View style={s.screen}><Text style={s.member}>Welcome to the club!</Text></View>;
  return (
    <View style={s.screen}>
      <Text style={s.title}>Bread Club</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={join}><Text style={s.label}>Join the club</Text></Pressable>
      <Text accessibilityRole="alert" style={s.text}>{message}</Text>
    </View>
  );
}
${S}`,
      solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Purchases from 'react-native-purchases';

export default function App() {
  const [member, setMember] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function join() {
    setBusy(true);
    setMessage('');
    try {
      const offerings = await Purchases.getOfferings();
      const plan = offerings.current!.availablePackages[0];
      const { customerInfo } = await Purchases.purchasePackage(plan);
      setMember(!!customerInfo.entitlements.active.club);
    } catch (e) {
      const cancelled = (e as { userCancelled?: boolean }).userCancelled;
      if (!cancelled) setMessage('Nothing was paid. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (member) return <View style={s.screen}><Text style={s.member}>Welcome to the club!</Text></View>;
  return (
    <View style={s.screen}>
      <Text style={s.title}>Bread Club</Text>
      <Pressable accessibilityRole="button" disabled={busy} accessibilityState={{ disabled: busy, busy }} style={s.button} onPress={join}>
        <Text style={s.label}>{busy ? 'One moment…' : 'Join the club'}</Text>
      </Pressable>
      <Text accessibilityRole="alert" style={s.text}>{message}</Text>
    </View>
  );
}
${S}`,
      tests: `
const P = () => phone.module('react-native-purchases').default;
const join = async () => { fireEvent.press(screen.getByRole('button', { name: 'Join the club' })); await wait(80); };
test('the button waits', async () => { await join(); const b = screen.getByRole('button', { name: 'One moment…' }); expect(b).toBeDisabled(); fireEvent.press(screen.getByRole('button', { name: 'Cancel' })); await waitFor(() => expect(screen.getByRole('button', { name: 'Join the club' })).toBeEnabled()); });
test('cancelling is not an error', async () => { await join(); fireEvent.press(screen.getByRole('button', { name: 'Cancel' })); await wait(60); expect(screen.getByRole('alert').textContent).toBe(''); });
test('a real error is explained', async () => { const p = P(), old = p.purchasePackage; p.purchasePackage = () => Promise.reject(new Error('network')); try { await join(); await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Nothing was paid. Please try again.')); expect(screen.getByRole('button', { name: 'Join the club' })).toBeEnabled(); } finally { p.purchasePackage = old; } });
test('only the entitlement counts', async () => { const p = P(), old = p.purchasePackage; p.purchasePackage = () => Promise.resolve({ customerInfo: { entitlements: { active: {} } } }); try { await join(); await wait(60); expect(screen.queryByText('Welcome to the club!')).toBeNull(); } finally { p.purchasePackage = old; } });
test('buying works', async () => { await join(); fireEvent.press(screen.getByRole('button', { name: 'Subscribe' })); await waitFor(() => expect(screen.getByText('Welcome to the club!')).toBeOnTheScreen()); });
`,
      hint: 'setBusy(true) at the very start, setBusy(false) in finally. The error object has userCancelled. purchasePackage gives you { customerInfo }.' },
    { kind: 'scenario', type: 'sort', id: 'rx-whopays', title: 'Store or card?', instructions: '<p>Which way of paying is right on the iPhone?</p>',
      buckets: ['The purchase system of the store', 'Card or Apple Pay'],
      items: [
        { text: 'Six croissants for tomorrow', bucket: 'Card or Apple Pay', why: 'A thing in the real world.' },
        { text: 'Access to 200 recipes in the app', bucket: 'The purchase system of the store', why: 'Digital, used in the app.' },
        { text: 'A baking course in the bakery', bucket: 'Card or Apple Pay', why: 'A service that happens outside of the app.' },
        { text: 'A dark theme for the app', bucket: 'The purchase system of the store', why: 'It unlocks a function of the app.' },
        { text: 'Bread delivered each week', bucket: 'Card or Apple Pay', why: 'A subscription, but for real bread.' },
        { text: 'More answers from the AI helper', bucket: 'The purchase system of the store', why: 'Digital, used in the app.' }
      ], hint: 'Can you eat it or go there?' },
    { kind: 'scenario', type: 'order', id: 'rx-tostore', title: 'The way to the store', instructions: '<p>Put the way of the first version into the right order.</p>',
      items: ['Create the accounts and the app entry in both stores', 'eas build --platform all --profile production', 'eas submit: the files go to App Store Connect and Play Console', 'TestFlight and closed test with real people', 'Fill in privacy, pictures and the test account, then send it to the review', 'Release to a small part first, and watch the crashes'],
      why: 'Accounts first: they can take days, and nothing works without them.', hint: 'What must exist before you can upload?' },
    { kind: 'decision', id: 'rx-reviewnote', title: 'Your letter to the reviewer', instructions: '<p>The reviewer sits in another country, has two minutes, and cannot walk into your bakery. What do they need to know to test Little Oven?</p>',
      prompts: [{ label: 'How can they sign in and test an order?', rows: 3 }, { label: 'Why does the app ask for camera and location?', rows: 3 }, { label: 'What do they need to know about payment and the club?', rows: 3 }],
      hint: 'Think of a person who has never heard of your bakery and has two minutes.',
      checklist: ['A test account with password is named', 'The test order does not reach the real bakery', 'Each permission has a reason and a place in the app', 'It is said which purchases are digital and which are real bread', 'There is a person to ask'],
      model: '<p>"Sign in with review@example.com and the password in the form below. Orders of this account go to a test bakery and cost nothing. The camera scans loyalty cards (Profile, Scan card) and works also with the picture attached. The location is asked only in Find a shop, and the app works without it. Bread is paid with Apple Pay, since it is a real product. The Bread Club gives digital recipes and uses in-app purchase; Restore is in Profile. Questions: phone number and mail of our developer."</p>' }
  ],
  quiz: [
    { q: 'How do people pay for real bread in the app?', options: ['With a card or Apple Pay', 'With the purchase system of the store', 'Both are allowed for everything'], answer: 0, explain: 'The purchase system of Apple is only for digital goods.' },
    { q: 'Where does the text "£3.99" come from?', options: ['From the store, as priceString', 'From your styles file', 'From your server only'], answer: 0, explain: 'The price differs between countries, and you can change it without a new version.' },
    { q: 'What does the app ask to know if somebody is in the club?', options: ['Is the entitlement "club" active?', 'Was "club_month" bought once?', 'Is there a note in the storage?'], answer: 0, explain: 'Products change, and subscriptions end. The entitlement always knows.' },
    { q: 'You lose the Android upload key. What now?', options: ['Google can reset it; the final key is with Google', 'The app must be published under a new name', 'Nothing can be done'], answer: 0, explain: 'That is the reason for two keys.' },
    { q: 'Can you build an iPhone app without a Mac?', options: ['Yes, with EAS Build', 'No, never', 'Only for the simulator'], answer: 0, explain: 'The Mac stands at Expo. For a build on your own computer, you need one.' }
  ],
  project: { kind: 'native', id: 'rx-clubpage', title: 'The club in the app', knobs: ['os', 'wipe'],
    instructions: fm`
Finish the club. The hook ‹useClub› is used by the whole app, so it is worth building it well.

- ‹useClub.ts›: return ‹{ member, plans, join, restore }›. ‹member› is ‹undefined› while loading, then ‹true› or ‹false›. It must also change if the information arrives **later** through the listener.
- The page shows ‹Loading…› while ‹member› is ‹undefined›.
- The basket: a member pays 10% less, so ‹£20.00› becomes ‹£18.00›.
- For guests: one button for each plan (‹title› and ‹priceString› from the store), and ‹Restore purchases›.
- Members see no plans any more.`,
    starter: fl`
// === App.tsx ===
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useClub } from './useClub';

export default function App() {
  const club = useClub();
  const total = 20;
  return (
    <View style={s.screen}>
      <Text style={s.title}>Your basket</Text>
      <Text style={s.name}>Total £{total.toFixed(2)}</Text>
      {/* loading, member or guest */}
    </View>
  );
}
${S}
// === useClub.ts ===
import { useEffect, useState } from 'react';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

Purchases.configure({ apiKey: 'appl_public_key' });

export function useClub() {
  const [info, setInfo] = useState<CustomerInfo>();
  const [plans, setPlans] = useState<PurchasesPackage[]>([]);

  // load the plans and the information, and listen for changes

  const member: boolean | undefined = undefined;

  async function join(plan: PurchasesPackage) {}
  async function restore() {}

  return { member, plans, join, restore };
}
`,
    solution: fl`
// === App.tsx ===
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useClub } from './useClub';

export default function App() {
  const club = useClub();
  const total = 20 * (club.member ? 0.9 : 1);

  if (club.member === undefined) return <View style={s.screen}><Text style={s.text}>Loading…</Text></View>;

  return (
    <View style={s.screen}>
      <Text style={s.title}>Your basket</Text>
      <Text style={s.name}>Total £{total.toFixed(2)}</Text>
      {club.member ? (
        <Text style={s.member}>10% off, because you are in the club</Text>
      ) : (
        <>
          <Text style={s.text}>Join the Bread Club and save 10%:</Text>
          {club.plans.map(plan => (
            <Pressable key={plan.identifier} accessibilityRole="button" style={s.plan} onPress={() => club.join(plan)}>
              <Text style={s.name}>{plan.product.title}</Text>
              <Text style={s.text}>{plan.product.priceString}</Text>
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" style={s.quiet} onPress={club.restore}><Text style={s.link}>Restore purchases</Text></Pressable>
        </>
      )}
    </View>
  );
}
${S}
// === useClub.ts ===
import { useEffect, useState } from 'react';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

Purchases.configure({ apiKey: 'appl_public_key' });

export function useClub() {
  const [info, setInfo] = useState<CustomerInfo>();
  const [plans, setPlans] = useState<PurchasesPackage[]>([]);

  useEffect(() => {
    Purchases.getOfferings().then(o => setPlans(o.current?.availablePackages ?? []));
    Purchases.getCustomerInfo().then(setInfo);
    Purchases.addCustomerInfoUpdateListener(setInfo);
    return () => { Purchases.removeCustomerInfoUpdateListener(setInfo); };
  }, []);

  const member = info && !!info.entitlements.active.club;

  async function join(plan: PurchasesPackage) {
    try {
      const result = await Purchases.purchasePackage(plan);
      setInfo(result.customerInfo);
    } catch (e) {
      if (!(e as { userCancelled?: boolean }).userCancelled) console.warn('Purchase failed', e);
    }
  }

  async function restore() {
    setInfo(await Purchases.restorePurchases());
  }

  return { member, plans, join, restore };
}
`,
    tests: `
const yes = { entitlements: { active: { club: {} } } };
test('loading, then the guest page', async () => { const p = phone.module('react-native-purchases').default, old = p.getCustomerInfo; let open; p.getCustomerInfo = () => new Promise(r => { open = r; }); try { await phone.restart(); await wait(80); expect(screen.getByText('Loading…')).toBeOnTheScreen(); open({ entitlements: { active: {} } }); await waitFor(() => expect(screen.getByText(/£20\\.00/)).toBeOnTheScreen()); } finally { p.getCustomerInfo = old; } });
test('both plans with their prices', async () => { expect(await screen.findByRole('button', { name: /monthly.*£3\\.99/ })).toBeOnTheScreen(); expect(screen.getByRole('button', { name: /yearly.*£35\\.99/ })).toBeOnTheScreen(); });
test('join, and pay less', async () => { fireEvent.press(await screen.findByRole('button', { name: /yearly/ })); await wait(40); fireEvent.press(screen.getByRole('button', { name: 'Subscribe' })); await waitFor(() => expect(screen.getByText(/£18\\.00/)).toBeOnTheScreen()); expect(screen.queryByRole('button', { name: /yearly/ })).toBeNull(); });
test('cancel changes nothing', async () => { fireEvent.press(await screen.findByRole('button', { name: /yearly/ })); await wait(40); fireEvent.press(screen.getByRole('button', { name: 'Cancel' })); await wait(60); expect(screen.getByText(/£20\\.00/)).toBeOnTheScreen(); });
test('a new phone, and restore', async () => { fireEvent.press(await screen.findByRole('button', { name: /monthly/ })); await wait(40); fireEvent.press(screen.getByRole('button', { name: 'Subscribe' })); await wait(60); await phone.wipe(); fireEvent.press(await screen.findByRole('button', { name: 'Restore purchases' })); await waitFor(() => expect(screen.getByText(/£18\\.00/)).toBeOnTheScreen()); });
test('news from the store arrive later', async () => { const p = phone.module('react-native-purchases').default, old = p.addCustomerInfoUpdateListener; let tell; p.addCustomerInfoUpdateListener = f => { tell = f; return old(f); }; try { await phone.restart(); await screen.findByText(/£20\\.00/); expect(typeof tell).toBe('function'); tell(yes); await waitFor(() => expect(screen.getByText(/£18\\.00/)).toBeOnTheScreen()); } finally { p.addCustomerInfoUpdateListener = old; } });
`,
    hint: 'member is info && !!info.entitlements.active.club: without info it is undefined. In the effect: getOfferings, getCustomerInfo, addCustomerInfoUpdateListener(setInfo), and remove it at the end.' }
});
}
