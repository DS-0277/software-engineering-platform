{
const S = fl`
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#efe4d2' },
  content: { padding: 16, gap: 14 },
  title: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, color: '#5c4a38' },
  input: { padding: 13, fontSize: 16, borderRadius: 12, borderWidth: 1.5, borderColor: '#d3bd9d', color: '#3a2a1c', backgroundColor: '#fbf4e8' },
  wrong: { borderColor: '#b3392a' },
  error: { marginTop: 5, fontSize: 14, color: '#9c2f20' },
  button: { padding: 15, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  busy: { opacity: 0.6 },
  buttonText: { fontSize: 16, fontWeight: '600', color: '#fff6e8' },
});
`;
window.LESSONS.push({
  id: 'rn-forms',
  title: 'Forms, keyboard and gestures',
  summary: 'Text fields with the right keyboard, fields that stay visible above it, checks at the right moment, React Hook Form for longer forms, sending only once, and gestures: swipe, long press and drag with Gesture Handler, always with a second way for everyone.',
  sections: [
    { heading: 'The problem', html: fm`
Nobody likes forms, least of all on a phone. The keyboard covers the field that you type in. The email starts with a capital letter. After the first letter, a red text shouts "Invalid email!". You press "Order", nothing seems to happen, you press again, and now you have two cakes.

Each of these has a small, known solution. You only have to know it.` },
    { heading: 'How it works', html: fm`
**A text field** is controlled by state, as in [[#react-state|React on the web]]:

~~~
<TextInput value={email} onChangeText={setEmail} />
~~~

**The right keyboard** costs one line and saves people a lot of time:

<table><tr><th>Prop</th><th>What it does</th></tr><tr><td>‹keyboardType="email-address"›</td><td>Shows @ and the dot. Also ‹"number-pad"›, ‹"phone-pad"›, ‹"decimal-pad"›</td></tr><tr><td>‹autoCapitalize="none"›, ‹autoCorrect={false}›</td><td>No capital at the start, no "corrections" of names</td></tr><tr><td>‹autoComplete="email"›</td><td>The phone offers what it knows: address, card, code from an SMS</td></tr><tr><td>‹returnKeyType="next"› with ‹onSubmitEditing›</td><td>The key at the bottom right goes to the next field</td></tr><tr><td>‹secureTextEntry›</td><td>Dots in place of letters</td></tr></table>

**The keyboard covers half of the screen.** Put the form into a ‹KeyboardAvoidingView› and a ‹ScrollView›. The first makes room, the second lets people reach every field. With ‹behavior="padding"› it works on both systems.

**When to complain?** Not while somebody is still typing. Check when they **leave** the field (‹onBlur›) or press the button. Once there is an error, remove it as soon as it is right. Say what to do: "Enter an email like ada@example.com", not "Invalid".

**Gestures.** ‹Pressable› covers tap and long press. For swipe, drag, pinch and rotate, there is **Gesture Handler**: a hook describes the gesture, a ‹GestureDetector› puts it on a view.

~~~
const pan = usePanGesture({
  activeOffsetX: [-15, 15],
  onUpdate: e => { x.value = e.translationX; },
  onDeactivate: () => { x.value = withSpring(0); },
});

<GestureDetector gesture={pan}><Animated.View style={style} /></GestureDetector>
~~~` },
    { heading: 'Under the hood', html: fm`
**Who owns the text?** In a phone, the text lives in the field of the system. The keyboard writes there, corrects words and moves the cursor. After each letter, your ‹onChangeText› is called, and React sends the ‹value› back. If your code is slow, letters seem to jump. So do little in ‹onChangeText›, and check the whole form later.

**React Hook Form** goes one step further. It keeps the values outside of React's state, and draws only the field that changes. You know it from [[#formsval|the lesson about forms on the web]]. On a phone you use its ‹Controller›, because there are no DOM elements that it could connect to.

**How does a gesture find its owner?** A finger goes down on a card in a list. Does the person want to tap the card, swipe it, or scroll the list? Nobody can know yet. The system waits a few points of movement. More up and down: the list wins. More to the side: the card. With ‹activeOffsetX: [-15, 15]› you say "only after 15 points to the side is it mine". Without that line, the list can no longer be scrolled where a card is.

**And where does the code run?** The functions of a gesture run on the **UI thread**, not in your normal JavaScript. That is why the card sticks to the finger even while your app calculates. The price: from there you cannot simply call ‹setState›. You pass the work back with ‹scheduleOnRN(remove, id)› from ‹react-native-worklets›. More about that in [[#rn-motion|lesson 26.18]].` },
    { heading: 'Worked example', html: fm`
The order form of the bakery with React Hook Form. Look for four things:

- ‹mode: 'onTouched'›: the first check happens when somebody leaves the field, then at each letter.
- The component ‹Field› contains label, field and error text. The form only says what is asked.
- ‹returnKeyType› and ‹setFocus›: after the name, "next" goes to the email.
- ‹isSubmitting› switches the button off while the order is on its way. No second cake.

Below it, a basket whose rows can be swiped away.` },
    { heading: 'In real tools', html: fm`
- **Zod with React Hook Form**: write the rules once as a schema, and share them with the server: ‹useForm({ resolver: zodResolver(orderSchema) })›.
- **‹react-native-keyboard-controller›** moves the form together with the keyboard, without a jump. Many apps use it in place of ‹KeyboardAvoidingView›.
- **‹ReanimatedSwipeable›** in Gesture Handler is a finished row with buttons behind it.
- **‹@expo/ui›** brings the date picker, the menu and the slider of the system.
- **In the simulator**, ⌘K shows and hides the keyboard. By default it is hidden, and you do not notice what it covers.` },
    { heading: 'Common mistakes', html: fm`
- **Testing without the keyboard.** The button at the bottom is only covered on a real phone.
- **The placeholder as the only label.** After the first letter, it is gone, and nobody knows what the field was for.
- **‹Number(text)› while typing.** From "3." you make 3, and the point disappears. Keep the text, and calculate when it is sent.
- **Swipe as the only way.** Many people cannot do it or do not find it. Offer a button too.
- **Everything asked at once.** For a bread, a name and an email are enough.` },
    { heading: 'Best practices', html: fm`
- Ask for less. The best field is the one you leave out.
- Each field has a visible label, the right keyboard and ‹autoComplete›.
- On error: go to the first wrong field, and keep everything that was typed.
- Disable the button while sending. Better still, give the order its own id, so that the server recognises the second one ([[#rn-data|lesson 26.14]]).` }
  ],
  apps: [
    { id: 'orderform', title: 'An order form that helps', after: 'Worked example', keyboard: true, knobs: ['os', 'net'],
      brief: 'Tap into a field: a keyboard comes up, and the form moves. Leave the email empty and go on. Then send an order.',
      code: fl`
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Controller, useForm, type Control, type RegisterOptions } from 'react-hook-form';

type Order = { name: string; email: string; wish: string };

type FieldProps = {
  control: Control<Order>;
  name: keyof Order;
  label: string;
  rules?: RegisterOptions<Order>;
  email?: boolean;
  next?: () => void;
};

function Field({ control, name, label, rules, email, next }: FieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      rules={rules as never}
      render={({ field, fieldState: { error } }) => (
        <View>
          <Text style={s.label}>{label}</Text>
          <TextInput
            ref={field.ref}
            accessibilityLabel={label}
            style={[s.input, error && s.wrong]}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            keyboardType={email ? 'email-address' : 'default'}
            autoCapitalize={email ? 'none' : 'sentences'}
            autoComplete={email ? 'email' : 'off'}
            returnKeyType={next ? 'next' : 'done'}
            onSubmitEditing={next}
          />
          {error && <Text accessibilityRole="alert" style={s.error}>{error.message}</Text>}
        </View>
      )}
    />
  );
}

export default function App() {
  const [done, setDone] = useState('');
  const { control, handleSubmit, setFocus, formState: { isSubmitting } } = useForm<Order>({
    mode: 'onTouched',
    defaultValues: { name: '', email: '', wish: '' },
  });

  async function send(order: Order) {
    try {
      const answer = await fetch('https://api.littleoven.example/orders', { method: 'POST', body: JSON.stringify(order) });
      const { number } = await answer.json();
      setDone('Thank you, ' + order.name + '! Your order is number ' + number + '.');
    } catch {
      setDone('No connection. Your order is still here, please try again.');
    }
  }

  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <Text style={s.title}>A cake for you</Text>
          <Field control={control} name="name" label="Name" rules={{ required: 'Who picks it up?' }} next={() => setFocus('email')} />
          <Field control={control} name="email" label="Email" email next={() => setFocus('wish')}
            rules={{ required: 'We send you a message when it is ready.', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter an email like ada@example.com.' } }} />
          <Field control={control} name="wish" label="Words on the cake (if you like)" />
          <Pressable accessibilityRole="button" disabled={isSubmitting} style={[s.button, isSubmitting && s.busy]} onPress={() => handleSubmit(send)()}>
            <Text style={s.buttonText}>{isSubmitting ? 'Sending…' : 'Order'}</Text>
          </Pressable>
          {done !== '' && <Text style={s.label}>{done}</Text>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

${S}`,
      tests: `
test('says what is missing', async () => { fireEvent.press(screen.getByRole('button')); await screen.findByText('Who picks it up?'); expect(phone.server.calls).toHaveLength(0); });
test('sends', async () => { fireEvent.changeText(screen.getByLabelText('Name'), 'Ada'); fireEvent.changeText(screen.getByLabelText('Email'), 'ada@example.com'); fireEvent.press(screen.getByRole('button')); await screen.findByText(/number 1042/); });
`,
      tryit: ['Set the network to <b>Slow</b> and press "Order" twice.', 'Set it to <b>None</b>. Is anything lost?', 'Take the <code>KeyboardAvoidingView</code> away (keep the <code>ScrollView</code>), and tap into the last field.', 'Change <code>onTouched</code> to <code>onChange</code>, and feel how impolite that is.'] },
    { id: 'swipeaway', title: 'Swipe away, or use the button', after: 'In real tools',
      brief: 'Drag a row to the left. After a third of the way, letting go removes it. The cross does the same.',
      code: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

function Row({ name, onRemove }: { name: string; onRemove: () => void }) {
  const x = useSharedValue(0);
  const pan = usePanGesture({
    activeOffsetX: [-15, 15],
    onUpdate: e => {
      x.value = Math.min(0, e.translationX);
    },
    onDeactivate: () => {
      if (x.value < -110) {
        x.value = withTiming(-400, { duration: 180 });
        scheduleOnRN(onRemove);
      } else {
        x.value = withSpring(0);
      }
    },
  });
  const moved = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={s.behind}>
      <Text style={s.bye}>Remove</Text>
      <GestureDetector gesture={pan}>
        <Animated.View style={[s.row, moved]}>
          <Text style={s.name}>{name}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={'Remove ' + name} hitSlop={12} onPress={onRemove}>
            <Text style={s.name}>✕</Text>
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

export default function App() {
  const [basket, setBasket] = useState(['Croissant', 'Rye loaf', 'Baguette', 'Pretzel']);
  return (
    <GestureHandlerRootView style={s.screen}>
      {basket.map(name => (
        <Row key={name} name={name} onRemove={() => setBasket(b => b.filter(x => x !== name))} />
      ))}
      <Text style={s.info}>{basket.length} in the basket</Text>
    </GestureHandlerRootView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 70, gap: 10, backgroundColor: '#efe4d2' },
  behind: { borderRadius: 14, overflow: 'hidden', justifyContent: 'center', backgroundColor: '#a03a26' },
  bye: { position: 'absolute', right: 18, color: '#fff0e6', fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 18, backgroundColor: '#fbf4e8' },
  name: { fontSize: 17, color: '#3a2a1c' },
  info: { textAlign: 'center', color: '#5c4a38' },
});
`,
      tests: "test('the button', async () => { fireEvent.press(screen.getByLabelText('Remove Pretzel')); expect(screen.getByText('3 in the basket')).toBeOnTheScreen(); }); test('the swipe', async () => { await user.drag(screen.getByText('Rye loaf'), -180, 0, 10); await waitFor(() => expect(screen.getByText('3 in the basket')).toBeOnTheScreen()); }); test('a small swipe does nothing', async () => { await user.drag(screen.getByText('Rye loaf'), -50, 0); await wait(300); expect(screen.getByText('4 in the basket')).toBeOnTheScreen(); });",
      tryit: ['Remove the line with <code>activeOffsetX</code>. In a scrolling list, this would now fight with the scrolling.', 'Let the row go to the right too, and add the bread to the favourites there.'] }
  ],
  recap: [
    'onChangeText gives the text; keyboardType, autoComplete and returnKeyType help people.',
    'KeyboardAvoidingView and a ScrollView keep every field reachable.',
    'Complain when somebody leaves a field, not while they type.',
    'Switch the button off while sending.',
    'Every gesture has a second way: a button.'
  ],
  exercises: [
    { kind: 'native', id: 'rx-pickup', title: 'A form that waits politely', keyboard: true,
      instructions: fm`
Complete the form for a pick-up, with plain ‹useState›:

- The field ‹Phone› gets the keyboard for phone numbers (‹phone-pad›).
- The error ‹Enter at least 8 digits.› appears only after leaving the field (‹onBlur›), or after pressing ‹Order›.
- Spaces do not count as digits. With 8 or more digits the error is gone, also while typing.
- With a right number, ‹Order› shows ‹We will call you.›`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function App() {
  const [phone, setPhone] = useState('');

  return (
    <View style={s.screen}>
      <Text style={s.label}>Phone</Text>
      <TextInput accessibilityLabel="Phone" style={s.input} value={phone} onChangeText={setPhone} />
      <Text style={s.error}>Enter at least 8 digits.</Text>
      <Pressable accessibilityRole="button" style={s.button}>
        <Text style={s.buttonText}>Order</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 80, gap: 10, backgroundColor: '#efe4d2' },
  label: { fontSize: 15, fontWeight: '600', color: '#5c4a38' },
  input: { padding: 13, fontSize: 16, borderRadius: 12, backgroundColor: '#fbf4e8', color: '#3a2a1c' },
  error: { color: '#9c2f20' },
  button: { padding: 15, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { color: '#fff6e8', fontSize: 16 },
});
`,
      solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function App() {
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [sent, setSent] = useState(false);
  const right = phone.replace(/\D/g, '').length >= 8;

  function order() {
    setTouched(true);
    if (right) setSent(true);
  }

  return (
    <View style={s.screen}>
      <Text style={s.label}>Phone</Text>
      <TextInput
        accessibilityLabel="Phone"
        style={s.input}
        value={phone}
        onChangeText={setPhone}
        onBlur={() => setTouched(true)}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      {touched && !right && <Text style={s.error}>Enter at least 8 digits.</Text>}
      <Pressable accessibilityRole="button" style={s.button} onPress={order}>
        <Text style={s.buttonText}>Order</Text>
      </Pressable>
      {sent && <Text>We will call you.</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 80, gap: 10, backgroundColor: '#efe4d2' },
  label: { fontSize: 15, fontWeight: '600', color: '#5c4a38' },
  input: { padding: 13, fontSize: 16, borderRadius: 12, backgroundColor: '#fbf4e8', color: '#3a2a1c' },
  error: { color: '#9c2f20' },
  button: { padding: 15, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { color: '#fff6e8', fontSize: 16 },
});
`,
      tests: `
const field = () => screen.getByLabelText('Phone'), error = () => screen.queryByText('Enter at least 8 digits.'), order = () => fireEvent.press(screen.getByRole('button'));
const leave = async () => { fireEvent(field(), 'blur'); await wait(60); };
test('no error at the start, and none while typing', async () => { expect(error()).toBeNull(); fireEvent.changeText(field(), '07'); expect(error()).toBeNull(); });
test('the keyboard for phone numbers', async () => { expect(field().type === 'tel' || field().inputMode === 'tel').toBe(true); });
test('after leaving the field', async () => { fireEvent.changeText(field(), '07 12'); await leave(); expect(error()).toBeOnTheScreen(); });
test('spaces do not count', async () => { fireEvent.changeText(field(), '07 12 34 5'); order(); expect(error()).toBeOnTheScreen(); expect(screen.queryByText('We will call you.')).toBeNull(); });
test('gone as soon as it is right', async () => { order(); expect(error()).toBeOnTheScreen(); fireEvent.changeText(field(), '07 12 34 56'); expect(error()).toBeNull(); });
test('sends the right number', async () => { fireEvent.changeText(field(), '07 12 34 56'); order(); expect(screen.getByText('We will call you.')).toBeOnTheScreen(); });
`,
      hint: 'Two things decide: has the person left the field (touched), and is the number right? The number of digits: phone.replace(/\\D/g, \'\').length.' },
    { kind: 'native', id: 'rx-twice', title: 'Two cakes by mistake',
      instructions: fm`
On a slow network, people tap ‹Order› twice, and get two cakes. Repair the button:

- While the order is on its way, the button is ‹disabled› and shows ‹Sending…›.
- Two quick taps send **one** order.
- If it fails, ‹Try again› is shown on the button, and it can be pressed again.
- After success, ‹Order 1042 is baking› is shown (with the number from the server).`,
      starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [message, setMessage] = useState('');

  async function order() {
    const answer = await fetch('https://api.littleoven.example/orders', { method: 'POST', body: JSON.stringify({ item: 'cake' }) });
    const { number } = await answer.json();
    setMessage('Order ' + number + ' is baking');
  }

  return (
    <View style={s.screen}>
      <Pressable accessibilityRole="button" style={s.button} onPress={order}>
        <Text style={s.buttonText}>Order</Text>
      </Pressable>
      <Text>{message}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: 16, gap: 14, backgroundColor: '#efe4d2' },
  button: { padding: 15, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { color: '#fff6e8', fontSize: 16 },
});
`,
      solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [state, setState] = useState<'ready' | 'sending' | 'failed'>('ready');
  const [message, setMessage] = useState('');

  async function order() {
    setState('sending');
    try {
      const answer = await fetch('https://api.littleoven.example/orders', { method: 'POST', body: JSON.stringify({ item: 'cake' }) });
      if (!answer.ok) throw new Error('HTTP ' + answer.status);
      const { number } = await answer.json();
      setMessage('Order ' + number + ' is baking');
      setState('ready');
    } catch {
      setState('failed');
    }
  }

  const label = { ready: 'Order', sending: 'Sending…', failed: 'Try again' }[state];
  return (
    <View style={s.screen}>
      <Pressable accessibilityRole="button" disabled={state === 'sending'} style={[s.button, state === 'sending' && { opacity: 0.6 }]} onPress={order}>
        <Text style={s.buttonText}>{label}</Text>
      </Pressable>
      <Text>{message}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: 16, gap: 14, backgroundColor: '#efe4d2' },
  button: { padding: 15, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { color: '#fff6e8', fontSize: 16 },
});
`,
      tests: `
const button = () => screen.getByRole('button');
test('two quick taps, one order', async () => { fireEvent.press(button()); expect(button()).toBeDisabled(); expect(button()).toHaveTextContent('Sending…'); fireEvent.press(button()); await screen.findByText('Order 1042 is baking'); await wait(60); expect(phone.server.orders).toHaveLength(1); expect(button()).toBeEnabled(); });
test('an error on the server', async () => { phone.server.fail = 1; fireEvent.press(button()); await screen.findByText('Try again'); expect(screen.queryByText(/baking/)).toBeNull(); fireEvent.press(button()); await screen.findByText('Order 1042 is baking'); });
test('no network', async () => { await phone.set('net', 'off'); fireEvent.press(button()); await screen.findByText('Try again'); expect(button()).toBeEnabled(); });
`,
      hint: 'One state with three values: ready, sending, failed. fetch does not throw at a status of 500. Check answer.ok yourself.' },
    { kind: 'scenario', type: 'sort', id: 'rx-keyboards', title: 'Which keyboard?',
      instructions: '<p>Sort each field by the settings that suit it.</p>',
      buckets: ['email-address', 'number-pad', 'decimal-pad', 'default'],
      items: [
        { text: 'The code from an SMS', bucket: 'number-pad', why: 'With autoComplete="sms-otp" the phone even offers it.' },
        { text: 'Email', bucket: 'email-address', why: 'And autoCapitalize="none".' },
        { text: 'The weight of a cake in kilos', bucket: 'decimal-pad', why: '1.5 needs a point.' },
        { text: 'Words on the cake', bucket: 'default', why: 'Letters, with a capital at the start.' },
        { text: 'The number of guests', bucket: 'number-pad', why: 'Whole numbers only.' },
        { text: 'The name of the street', bucket: 'default', why: 'With autoComplete="street-address".' }
      ], hint: 'Does it need letters, a point, or only digits?' }
  ],
  quiz: [
    { q: 'What keeps a field visible when the keyboard comes up?', options: ['KeyboardAvoidingView together with a ScrollView', 'position: \'absolute\'', 'A larger font'], answer: 0, explain: 'One makes room, the other lets people scroll there.' },
    { q: 'When is the best time for the first error?', options: ['When the person leaves the field', 'After the first letter', 'Never'], answer: 0, explain: 'Afterwards, check at each letter, so that the error disappears at once.' },
    { q: 'Why does a swipe use activeOffsetX: [-15, 15]?', options: ['So that the list can still be scrolled', 'So that it is faster', 'So that it works without a finger'], answer: 0, explain: 'Only a movement to the side starts it.' },
    { q: 'Where do the functions of a gesture run?', options: ['On the UI thread', 'On the server', 'In the browser'], answer: 0, explain: 'So the card follows the finger even if your JavaScript is busy.' },
    { q: 'A row can be swiped away. What else does it need?', options: ['A button that does the same', 'A sound', 'Nothing'], answer: 0, explain: 'Not everybody can swipe or finds it.' }
  ],
  project: { kind: 'native', id: 'rx-cakeform', title: 'The cake form', keyboard: true, knobs: ['os'],
    instructions: fm`
Build a form for a cake. You decide whether with ‹useState› or with React Hook Form.

- Fields with the labels ‹Name› and ‹Guests› (as ‹accessibilityLabel› too). ‹Guests› has the ‹number-pad›.
- A ‹Switch› with the label ‹Without nuts›.
- The button ‹Order cake› checks: a name is needed (‹Who is it for?›), and the guests are a whole number from 4 to 40 (‹Between 4 and 40 guests.›).
- If all is right, the form disappears and a summary comes: ‹Cake for Ada, 12 guests, without nuts›. With nuts, the last part is missing: ‹Cake for Ada, 12 guests›.
- ‹Change› goes back to the form, and everything typed is still there.`,
    starter: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

export default function App() {
  return (
    <View style={s.screen}>
      <Text style={s.title}>A cake</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 70, gap: 12, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  label: { fontSize: 15, fontWeight: '600', color: '#5c4a38' },
  input: { padding: 13, fontSize: 16, borderRadius: 12, backgroundColor: '#fbf4e8', color: '#3a2a1c' },
  error: { color: '#9c2f20' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  button: { padding: 15, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { color: '#fff6e8', fontSize: 16 },
});
`,
    solution: fl`
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

export default function App() {
  const [name, setName] = useState('');
  const [guests, setGuests] = useState('');
  const [noNuts, setNoNuts] = useState(false);
  const [checked, setChecked] = useState(false);
  const [ordered, setOrdered] = useState(false);

  const count = Number(guests);
  const nameError = name.trim() === '' ? 'Who is it for?' : '';
  const guestsError = Number.isInteger(count) && count >= 4 && count <= 40 ? '' : 'Between 4 and 40 guests.';

  function order() {
    setChecked(true);
    if (!nameError && !guestsError) setOrdered(true);
  }

  if (ordered) {
    return (
      <View style={s.screen}>
        <Text style={s.title}>Cake for {name.trim()}, {count} guests{noNuts ? ', without nuts' : ''}</Text>
        <Button label="Change" onPress={() => setOrdered(false)} />
      </View>
    );
  }
  return (
    <View style={s.screen}>
      <Text style={s.title}>A cake</Text>
      <Text style={s.label}>Name</Text>
      <TextInput accessibilityLabel="Name" style={s.input} value={name} onChangeText={setName} autoComplete="name" />
      {checked && nameError !== '' && <Text style={s.error}>{nameError}</Text>}
      <Text style={s.label}>Guests</Text>
      <TextInput accessibilityLabel="Guests" style={s.input} value={guests} onChangeText={setGuests} keyboardType="number-pad" />
      {checked && guestsError !== '' && <Text style={s.error}>{guestsError}</Text>}
      <View style={s.row}>
        <Text style={s.label}>Without nuts</Text>
        <Switch accessibilityLabel="Without nuts" value={noNuts} onValueChange={setNoNuts} />
      </View>
      <Button label="Order cake" onPress={order} />
    </View>
  );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" style={s.button} onPress={onPress}>
      <Text style={s.buttonText}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 70, gap: 12, backgroundColor: '#efe4d2' },
  title: { fontSize: 24, fontWeight: '700', color: '#3a2a1c' },
  label: { fontSize: 15, fontWeight: '600', color: '#5c4a38' },
  input: { padding: 13, fontSize: 16, borderRadius: 12, backgroundColor: '#fbf4e8', color: '#3a2a1c' },
  error: { color: '#9c2f20' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  button: { padding: 15, borderRadius: 12, alignItems: 'center', backgroundColor: '#a8481c' },
  buttonText: { color: '#fff6e8', fontSize: 16 },
});
`,
    tests: `
const type = (l, t) => fireEvent.changeText(screen.getByLabelText(l), t), order = async () => { fireEvent.press(screen.getByRole('button', { name: 'Order cake' })); await wait(60); };
test('no errors at the start', async () => { expect(screen.queryByText('Who is it for?')).toBeNull(); expect(screen.queryByText(/Between/)).toBeNull(); });
test('an empty form', async () => { await order(); expect(screen.getByText('Who is it for?')).toBeOnTheScreen(); expect(screen.getByText('Between 4 and 40 guests.')).toBeOnTheScreen(); });
test('3, 41 and 4.5 guests are wrong', async () => { type('Name', 'Ada'); for (const n of ['3', '41', '4.5']) { type('Guests', n); await order(); expect(screen.getByText('Between 4 and 40 guests.')).toBeOnTheScreen(); } });
test('the keyboard for numbers', async () => { expect(screen.getByLabelText('Guests').inputMode).toBe('numeric'); });
test('with nuts', async () => { type('Name', 'Ben'); type('Guests', '4'); await order(); expect(screen.getByText('Cake for Ben, 4 guests')).toBeOnTheScreen(); });
test('without nuts, and back again', async () => {
  type('Name', 'Ada'); type('Guests', '12'); fireEvent(screen.getByLabelText('Without nuts'), 'valueChange', true); await order();
  expect(screen.getByText('Cake for Ada, 12 guests, without nuts')).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('button', { name: 'Change' })); await wait(60);
  expect(screen.getByLabelText('Name')).toHaveDisplayValue('Ada'); expect(screen.getByLabelText('Guests')).toHaveDisplayValue('12');
});
`,
    hint: 'Calculate the errors from the values at each drawing, and show them only after the first press of the button. Number.isInteger(Number(\'4.5\')) is false, and Number(\'\') is 0.' }
});
}
