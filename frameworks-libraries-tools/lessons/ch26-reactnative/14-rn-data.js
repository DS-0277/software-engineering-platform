{
const API = fl`
const API = 'https://api.littleoven.example';
type Bread = { id: number; name: string; price: number; left: number };

async function getMenu({ signal }: { signal: AbortSignal }): Promise<Bread[]> {
  const answer = await fetch(API + '/menu', { signal });
  if (!answer.ok) throw new Error('The bakery does not answer (' + answer.status + ')');
  return answer.json();
}
`;
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 12, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, marginBottom: 8, borderRadius: 14, backgroundColor: '#fbf4e8' },
  text: { fontSize: 16, color: '#3a2a1c' },
  soft: { fontSize: 15, color: '#5c4a38' },
  bone: { height: 48, marginBottom: 8, borderRadius: 14, backgroundColor: '#e0d0b6' },
  bad: { padding: 14, borderRadius: 14, backgroundColor: '#efc9ba' },
  button: { padding: 15, borderRadius: 14, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`;
window.LESSONS.push({
  id: 'rn-data',
  title: 'Data from the internet',
  summary: 'fetch and TanStack Query on a phone: loading, empty and error, a weak signal in the tunnel, fresh data when people come back, an order that is never sent twice, live updates, and why no secret belongs into an app.',
  sections: [
    { heading: 'The problem', html: fm`
At your desk, the menu loads in 80 milliseconds. Your customers are in the underground. The first request takes nine seconds. The second one breaks off. The order was sent, but the answer got lost in the tunnel, so the app says "Error", they press again, and pay for two cakes.

A phone has a connection that comes and goes. So you do not write "get the menu". You write "get the menu, **and what is on the screen until then, and if it does not work, and if it works half**".` },
    { heading: 'How it works', html: fm`
‹fetch› works as in the browser. All that comes after it, **TanStack Query** does for you. You know it from [[#serverstate|the lesson about data on the web]]; it is the same library.

~~~
const { data, isPending, error, refetch } = useQuery({
  queryKey: ['menu'],
  queryFn: getMenu,
  staleTime: 60_000,          // for a minute, do not ask again
});
~~~

**A screen with data has five faces.** Draw each of them:

<table><tr><th>Face</th><th>What people see</th></tr><tr><td>Loading for the first time</td><td>Grey bars in the shape of what will come</td></tr><tr><td>Here it is</td><td>The menu</td></tr><tr><td>Nothing there</td><td>"Sold out for today. We bake again at 6."</td></tr><tr><td>Did not work, nothing to show</td><td>What happened, and a button "Try again"</td></tr><tr><td>Did not work, but there is older data</td><td>The older menu, with a small line "No connection. As of 8:15"</td></tr></table>

**Sending** is done with ‹useMutation›. It knows ‹isPending› (switch off the button), ‹onSuccess› (load the orders again) and ‹onError›.

**On a phone, tell it two things** that a browser knows by itself: is there a connection, and is the app in front?

~~~
onlineManager.setEventListener(setOnline => {
  const sub = addNetworkStateListener(state => setOnline(!!state.isConnected));   // expo-network
  return () => sub.remove();
});

AppState.addEventListener('change', state => focusManager.setFocused(state === 'active'));
~~~

Now it waits while there is no signal, goes on by itself, and freshens the menu when somebody comes back.` },
    { heading: 'Under the hood', html: fm`
**An order must not be sent twice.** Look at what can happen: the order arrives, the baker sees it, and then the answer gets lost. For your app, this looks exactly like "never arrived". So trying again is dangerous, and not trying again too.

The solution: the **app** gives the order an id **before** the first attempt, and sends the same id each time:

~~~
const key = randomUUID();                    // expo-crypto, once for each order
fetch(url, { method: 'POST', headers: { 'Idempotency-Key': key }, body })
~~~

If the server already knows this id, it does not bake again. It sends the old answer. The word for it is **idempotent**: doing it twice has the same effect as once. The server has to support it, as Stripe and all good payment services do.

**No secrets in an app.** Everybody can download your app and unpack it: the bytecode, ‹app.json›, all texts. What begins with ‹EXPO_PUBLIC_› is built in as plain text. So a map key that is locked to your app is fine there. The password of the database or the key for an AI service is not. Those belong on **your server**, and the app talks to that.

**Only https.** Both systems refuse ‹http://› addresses in finished apps.

**Your own small server.** An Expo Router project can also contain server functions, the **API Routes**: ‹src/app/orders+api.ts› with ‹export async function POST(request)›. They do not run on the phone but on a server, for example with EAS Hosting. A good place for the secrets.

**Live updates.** ‹WebSocket› is built in, and ‹fetch› from ‹expo/fetch› can stream. But a connection dies when the app is frozen. So: live while the app is open, and a [[#rn-device|push message]] when it is not.` },
    { heading: 'Worked example', html: fm`
The menu with all five faces, and an order that cannot be doubled. Try the switch "Network" below the phone:

1. **Slow:** grey bars.
2. **None**, then "Order": it says that it waits. Switch to **Good**: the order goes out by itself.
3. **None**, then pull or press "Load again": the old menu stays, with a note.

Look for ‹key› in ‹order›: it is made when the button is pressed, and the same in every attempt.` },
    { heading: 'In real tools', html: fm`
- **Network page** in React Native DevTools: every request with its answer.
- **A bad connection for testing:** the iPhone has it under *Developer → Network Link Conditioner*, the Android emulator under *Extended controls → Cellular*.
- **Offline first:** with ‹persistQueryClient›, the loaded data survives a restart. For full offline work, see [[#rn-saving|lesson 26.16]].
- **GraphQL:** Apollo and urql work as on the web ([[#realtime|live data]] too).
- **tRPC** or **OpenAPI** types keep app and server in step. But remember: old versions of your app are in use for months. A server must understand them all.` },
    { heading: 'Common mistakes', html: fm`
- **‹fetch› does not throw at 404 or 500.** Check ‹answer.ok›.
- **A spinner over data that is already there.** Show the old data, and freshen it quietly.
- **Trying again a hundred times at once** when the server is down. TanStack Query waits 1, 2, 4 seconds in between. Leave it like that.
- **A new key at each attempt.** Then the protection does nothing.
- **‹localhost› as the address.** On a real phone, that is the phone itself. Use the address of your computer, or a tunnel.` },
    { heading: 'Best practices', html: fm`
- Test each screen with "None" and with "Slow", before you call it finished.
- Say what happened, in the words of the bakery, and what people can do now.
- Check what the server sends, for example with Zod. A wrong price is better noticed there than in a crash.
- Load little: small pictures, pages of 20 rows.` }
  ],
  apps: [
    { id: 'menudata', title: 'The menu, whatever the signal', after: 'Worked example', knobs: ['net'],
      brief: 'Use the switch "Network". Order something with "None", then switch to "Good".',
      code: fl`
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider, useMutation, useQuery } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import { useNetworkState } from 'expo-network';

${API}
async function order({ bread, key }: { bread: string; key: string }): Promise<{ number: number }> {
  const answer = await fetch(API + '/orders', { method: 'POST', headers: { 'Idempotency-Key': key }, body: JSON.stringify({ bread }) });
  if (!answer.ok) throw new Error('The order did not work');
  return answer.json();
}

const client = new QueryClient();

export default function App() {
  return <QueryClientProvider client={client}><Menu /></QueryClientProvider>;
}

function Menu() {
  const { isConnected } = useNetworkState();
  const menu = useQuery({ queryKey: ['menu'], queryFn: getMenu, staleTime: 60_000 });
  const send = useMutation({ mutationFn: order, retry: 3, onSuccess: () => menu.refetch() });

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>Menu</Text>
      {isConnected === false && <Text style={s.bad}>No connection.{menu.data ? ' This is the last menu we know.' : ''}</Text>}
      {send.isPaused && <Text style={s.soft}>Your order waits for a connection.</Text>}
      {send.isSuccess && <Text style={s.soft}>Order {send.data.number} is in the oven.</Text>}

      {menu.data ? (
        <FlatList
          data={menu.data}
          keyExtractor={b => String(b.id)}
          ListEmptyComponent={<Text style={s.soft}>Sold out for today. We bake again at 6.</Text>}
          renderItem={({ item }) => (
            <Pressable accessibilityRole="button" disabled={item.left === 0 || send.isPending} style={s.row}
              onPress={() => send.mutate({ bread: item.name, key: randomUUID() })}>
              <Text style={s.text}>{item.name}</Text>
              <Text style={s.soft}>{item.left === 0 ? 'Sold out' : 'Order £' + item.price.toFixed(2)}</Text>
            </Pressable>
          )}
        />
      ) : menu.isError ? (
        <Text style={s.bad}>{menu.error.message}</Text>
      ) : (
        [1, 2, 3, 4].map(n => <View key={n} style={s.bone} accessibilityLabel="Loading" />)
      )}
      <Pressable accessibilityRole="button" style={s.button} onPress={() => menu.refetch()}><Text style={s.buttonText}>Load again</Text></Pressable>
    </SafeAreaView>
  );
}

${S}`,
      tests: "test('loads and orders', async () => { await screen.findByText('Rye loaf'); fireEvent.press(screen.getByRole('button', { name: /Rye loaf/ })); await screen.findByText(/Order \\d+ is in the oven/); expect(phone.server.orders).toHaveLength(1); }); test('waits for a connection', async () => { await screen.findByText('Rye loaf'); await phone.set('net', 'off'); fireEvent.press(screen.getByRole('button', { name: /Rye loaf/ })); await screen.findByText(/waits for a connection/); expect(phone.server.orders).toHaveLength(0); await phone.set('net', 'good'); await waitFor(() => expect(phone.server.orders).toHaveLength(1), { timeout: 4000 }); });",
      tryit: ['Change <code>/menu</code> to <code>/menü</code>. How long does it take until the error comes, and why?', 'Move <code>randomUUID()</code> into the function <code>order</code>. What is wrong with that?'] }
  ],
  recap: [
    'Five faces: loading, data, empty, error, older data with a note.',
    'TanStack Query keeps, repeats and freshens. Tell it about network and app state.',
    'Give each order its own id before the first attempt. Then trying again is safe.',
    'Everything in an app can be read by everybody. Secrets belong on your server.',
    'fetch does not throw at 404. Check answer.ok.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-onceonly', title: 'One cake, not two', knobs: ['net'],
      instructions: fm`
The answer of the server gets lost sometimes. Then ‹Order› shows "Please try again", and a second press makes a second order. Repair it:

- The first press makes an id with ‹randomUUID()› and sends it in the header ‹Idempotency-Key›.
- ‹Try again› sends the **same** id.
- After success, ‹Order number …› is shown. The next order (‹Order another›) gets a **new** id.`,
      starter: fl`
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { randomUUID } from 'expo-crypto';

export default function App() {
  const [text, setText] = useState('One birthday cake');
  const [label, setLabel] = useState('Order');

  async function order() {
    try {
      const answer = await fetch('https://api.littleoven.example/orders', { method: 'POST', body: JSON.stringify({ bread: 'Cake' }) });
      if (!answer.ok) throw new Error();
      const { number } = await answer.json();
      setText('Order number ' + number);
      setLabel('Order another');
    } catch {
      setText('Please try again');
      setLabel('Try again');
    }
  }

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>{text}</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={order}><Text style={s.buttonText}>{label}</Text></Pressable>
    </SafeAreaView>
  );
}

${S}`,
      solution: fl`
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { randomUUID } from 'expo-crypto';

export default function App() {
  const [text, setText] = useState('One birthday cake');
  const [label, setLabel] = useState('Order');
  const key = useRef<string | null>(null);

  async function order() {
    key.current ??= randomUUID(); // only if there is none yet
    try {
      const answer = await fetch('https://api.littleoven.example/orders', {
        method: 'POST',
        headers: { 'Idempotency-Key': key.current },
        body: JSON.stringify({ bread: 'Cake' }),
      });
      if (!answer.ok) throw new Error();
      const { number } = await answer.json();
      key.current = null; // the next cake is a new order
      setText('Order number ' + number);
      setLabel('Order another');
    } catch {
      setText('Please try again');
      setLabel('Try again');
    }
  }

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>{text}</Text>
      <Pressable accessibilityRole="button" style={s.button} onPress={order}><Text style={s.buttonText}>{label}</Text></Pressable>
    </SafeAreaView>
  );
}

${S}`,
      tests: `
const press = async n => { fireEvent.press(await screen.findByRole('button', { name: n })); await wait(80); };
const id = i => { const h = phone.server.calls[i].headers; return h['Idempotency-Key'] || h['idempotency-key']; };
test('a normal order has an id', async () => { await press('Order'); expect(await screen.findByText('Order number 1042')).toBeOnTheScreen(); expect(String(id(0)).length).toBeGreaterThan(20); });
test('the answer gets lost: still one cake', async () => { phone.server.lose = 1; await press('Order'); await press('Try again'); expect(await screen.findByText('Order number 1042')).toBeOnTheScreen(); expect(phone.server.orders).toHaveLength(1); expect(id(0)).toBe(id(1)); });
test('a second cake is a new order', async () => { await press('Order'); await press('Order another'); await screen.findByText('Order number 1043'); expect(phone.server.orders).toHaveLength(2); });
`,
      hint: 'A useRef keeps the id between two presses. key.current ??= randomUUID() makes one only if there is none.' },
    { kind: 'scenario', type: 'sort', id: 'rx-secrets', title: 'May it be in the app?', instructions: '<p>Everybody can unpack your app. What may be in it?</p>',
      buckets: ['Fine in the app', 'Only on your server'],
      items: [
        { text: 'The address of your server', bucket: 'Fine in the app', why: 'Anyone can see it in the network traffic anyway.' },
        { text: 'The key of an AI service that costs money', bucket: 'Only on your server', why: 'Someone would use it on your bill.' },
        { text: 'The public key of the payment service (pk_…)', bucket: 'Fine in the app', why: 'It is made for apps, and can only begin a payment.' },
        { text: 'The secret key of the payment service (sk_…)', bucket: 'Only on your server', why: 'With it, one can pay out money.' },
        { text: 'A map key that works only for your app id', bucket: 'Fine in the app', why: 'It is locked to your app, so it is of no use to others.' },
        { text: 'The password of the database', bucket: 'Only on your server', why: 'An app never talks to the database directly.' }
      ], hint: 'What could a stranger do with it?' },
    { id: 'rx-backoff', title: 'Wait before trying again',
      instructions: '<p>If a server is down, 10,000 phones should not knock every second. Write <code>waitTime(attempt, random)</code> in milliseconds:</p><ul><li>Attempt 0 waits 1000, attempt 1 waits 2000, attempt 2 waits 4000, and so on.</li><li>Never more than 30000.</li><li>Then spread it: multiply by <code>0.5 + random / 2</code>, where <code>random</code> is between 0 and 1, and round. So the phones do not all come at the same moment.</li></ul>',
      starter: `function waitTime(attempt, random) {
  return 1000;
}`,
      solution: `function waitTime(attempt, random) {
  const full = Math.min(1000 * 2 ** attempt, 30000);
  return Math.round(full * (0.5 + random / 2));
}`,
      tests: `
        test('first attempt', () => assertEqual(waitTime(0, 1), 1000));
        test('it doubles', () => assertEqual([1, 2, 3].map(n => waitTime(n, 1)), [2000, 4000, 8000]));
        test('30 seconds at most', () => assertEqual(waitTime(12, 1), 30000));
        test('spread', () => assertEqual([waitTime(2, 0), waitTime(2, 0.5)], [2000, 3000]));
      `,
      hint: '2 ** attempt doubles with each attempt. Math.min sets the limit.' }
  ],
  quiz: [
    { q: 'The menu is on the screen, and freshening it fails. What do you show?', options: ['The old menu with a small note', 'Only an error', 'A spinner until it works'], answer: 0, explain: 'Old data is better than none, if you say how old it is.' },
    { q: 'What does an Idempotency-Key do?', options: ['The server recognises an order that arrives twice', 'It makes the order secret', 'It makes it faster'], answer: 0, explain: 'The app makes it before the first attempt and never changes it.' },
    { q: 'What does EXPO_PUBLIC_ in front of a name mean?', options: ['The value is built into the app and can be read by all', 'It is encrypted', 'It exists only on the server'], answer: 0, explain: 'So no secrets there.' },
    { q: 'fetch gets a 500 from the server. What happens?', options: ['It returns an answer with ok: false', 'It throws an error', 'It tries again'], answer: 0, explain: 'It only throws if there was no answer at all.' },
    { q: 'Why does TanStack Query want to know about AppState?', options: ['To freshen data when somebody comes back', 'To close the app', 'To save battery while typing'], answer: 0, explain: 'In a browser, it uses the focus of the window for that.' }
  ],
  project: { kind: 'native', id: 'rx-ordersscreen', title: 'My orders, with all faces', knobs: ['net'],
    instructions: fm`
Build the page "My orders" with TanStack Query.

- It loads ‹/orders›. Until then, there are three grey bars with the label ‹Loading›.
- No orders: ‹No orders yet›. Otherwise one row for each: ‹No. 1042: Rye loaf›.
- ‹Order a rye loaf› sends ‹{ bread: 'Rye loaf' }› to ‹/orders›. Meanwhile, the button is disabled. Then the list is loaded again by itself.
- If loading fails (after no more than one repetition), there is ‹We cannot reach the bakery› and a button ‹Try again› that works.`,
    starter: fl`
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const API = 'https://api.littleoven.example';
type Order = { number: number; bread: string };

const client = new QueryClient({ defaultOptions: { queries: { retry: 1, retryDelay: 50 } } });

export default function App() {
  return <QueryClientProvider client={client}><Orders /></QueryClientProvider>;
}

function Orders() {
  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>My orders</Text>
    </SafeAreaView>
  );
}

${S}`,
    solution: fl`
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const API = 'https://api.littleoven.example';
type Order = { number: number; bread: string };

const client = new QueryClient({ defaultOptions: { queries: { retry: 1, retryDelay: 50 } } });

export default function App() {
  return <QueryClientProvider client={client}><Orders /></QueryClientProvider>;
}

async function ask<T>(path: string, options?: RequestInit): Promise<T> {
  const answer = await fetch(API + path, options);
  if (!answer.ok) throw new Error('Status ' + answer.status);
  return answer.json();
}

function Orders() {
  const queries = useQueryClient();
  const orders = useQuery({ queryKey: ['orders'], queryFn: () => ask<Order[]>('/orders') });
  const add = useMutation({
    mutationFn: (bread: string) => ask<Order>('/orders', { method: 'POST', body: JSON.stringify({ bread }) }),
    onSuccess: () => queries.invalidateQueries({ queryKey: ['orders'] }),
  });

  return (
    <SafeAreaView style={s.screen}>
      <Text style={s.title}>My orders</Text>
      {orders.data ? (
        <FlatList
          data={orders.data}
          keyExtractor={o => String(o.number)}
          ListEmptyComponent={<Text style={s.soft}>No orders yet</Text>}
          renderItem={({ item }) => <View style={s.row}><Text style={s.text}>No. {item.number}: {item.bread}</Text></View>}
        />
      ) : orders.isError ? (
        <View style={s.bad}>
          <Text style={s.text}>We cannot reach the bakery</Text>
          <Pressable accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }} onPress={() => orders.refetch()}><Text style={s.text}>Try again</Text></Pressable>
        </View>
      ) : (
        [1, 2, 3].map(n => <View key={n} accessibilityLabel="Loading" style={s.bone} />)
      )}
      <Pressable accessibilityRole="button" disabled={add.isPending} style={[s.button, add.isPending && { opacity: 0.6 }]} onPress={() => add.mutate('Rye loaf')}>
        <Text style={s.buttonText}>Order a rye loaf</Text>
      </Pressable>
    </SafeAreaView>
  );
}

${S}`,
    tests: `
const add = () => screen.getByRole('button', { name: 'Order a rye loaf' });
test('grey bars, then "No orders yet"', async () => { phone.server.delay = 250; await phone.restart(); try { await waitFor(() => expect(screen.getAllByLabelText('Loading')).toHaveLength(3)); } finally { phone.server.delay = 15; } expect(await screen.findByText('No orders yet')).toBeOnTheScreen(); expect(screen.queryByLabelText('Loading')).toBeNull(); });
test('an order appears by itself', async () => { await screen.findByText('No orders yet'); fireEvent.press(add()); expect(await screen.findByText('No. 1042: Rye loaf')).toBeOnTheScreen(); expect(phone.server.orders[0].bread).toBe('Rye loaf'); });
test('the button is off while sending', async () => { await screen.findByText('No orders yet'); phone.server.delay = 250; try { fireEvent.press(add()); await wait(80); expect(add()).toBeDisabled(); await screen.findByText('No. 1042: Rye loaf'); expect(add()).toBeEnabled(); } finally { phone.server.delay = 15; } });
test('error, then "Try again"', async () => { phone.server.fail = 2; await phone.restart(); expect(await screen.findByText('We cannot reach the bakery')).toBeOnTheScreen(); fireEvent.press(screen.getByRole('button', { name: 'Try again' })); expect(await screen.findByText('No orders yet')).toBeOnTheScreen(); });
`,
    hint: 'Ask for data first, then for isError, and else draw the bars. After sending: queries.invalidateQueries({ queryKey: [\'orders\'] }).' }
});
}
