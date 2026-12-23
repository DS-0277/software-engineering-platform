window.LESSONS.push({
  id: 'swiftuidata',
  title: 'Data from the internet',
  summary: 'Loading a menu from a server and showing it well: URLSession with async and await, turning JSON into Swift types with Codable, checking the answer, the four states of every loading screen, cancelling, retrying, sending data, and keeping secrets out of the app.',
  sections: [
    { heading: 'The problem', html: fm`
On your desk, the menu loads in a blink. Then a customer opens the app on a train. The signal is gone, and the app crashes. Another one sees a white page and waits, because nobody told them that there are no cakes today. A third one leaves the page, and the late answer overwrites the next one.

Loading is easy. The three other cases are the real work: **still loading, nothing there, and failed**.` + MOBILE_NOTE },
    { heading: 'How it works', html: fm`
**Step 1: ask.** ‹URLSession› sends the request. ‹await› means: other work may run until the answer is here. ‹try› means: this can fail.

~~~
let (data, response) = try await URLSession.shared.data(from: url)
~~~

**Step 2: check.** An answer with the code 404 or 500 is **not** an error for ‹URLSession›. The server did answer. You have to look yourself:

~~~
guard let http = response as? HTTPURLResponse, http.statusCode == 200 else {
    throw MenuError.badAnswer
}
~~~

**Step 3: decode.** ‹Codable› turns JSON into your struct. The names have to match, or you tell the decoder how to translate:

~~~
struct Bread: Codable, Identifiable {
    let id: Int
    let name: String
    let unitPrice: Double            // "unit_price" in the JSON
    let allergens: String?           // may be missing
}
let decoder = JSONDecoder()
decoder.keyDecodingStrategy = .convertFromSnakeCase
let breads = try decoder.decode([Bread].self, from: data)
~~~

**Step 4: show.** Write the four states as an enum. Then the compiler makes sure that you forget none:

~~~
enum Phase {
    case loading
    case loaded([Bread])
    case empty
    case failed(String)
}
~~~

**Where to start it?** In ‹.task { await load() }›. It starts when the view appears, and it is cancelled when the view goes away. ‹.refreshable { await load() }› adds the pull to refresh.` },
    { heading: 'Under the hood', html: fm`
**What happens during ‹await›?** Your function is put aside, and the main thread is free. It draws, scrolls and reacts to taps. When the answer arrives, the function goes on where it stopped. A new Xcode project runs your code on the main actor unless you say otherwise, so you may change ‹@State› right after the ‹await›.

**Cancelling is polite.** ‹.task› does not kill anything. It sets a flag. ‹URLSession› looks at it, stops the transfer and throws an error with the code ‹.cancelled›. Do not show this as a failure: nobody is waiting any more.

**Search while typing** is one line of the same idea. With ‹.task(id: query)›, each new letter cancels the old task and starts another one. A short sleep at the beginning saves most requests:

~~~
.task(id: query) {
    try? await Task.sleep(for: .milliseconds(300))
    guard !Task.isCancelled else { return }
    await search(query)
}
~~~

**The decoder's errors are precise.** ‹keyNotFound› (a name is missing), ‹typeMismatch› (text instead of a number), ‹valueNotFound› (null where you allow none), ‹dataCorrupted› (no JSON at all, often an HTML error page). Print the error while you develop, and show people a sentence they understand.

**App Transport Security** refuses plain ‹http://› addresses. Use https.` },
    { heading: 'Worked example', html: fm`
A small service that only loads, and a view that only shows.

~~~
struct MenuService {
    var baseURL = URL(string: "https://api.example.com")!

    func breads() async throws -> [Bread] {
        var request = URLRequest(url: baseURL.appending(path: "breads"))
        request.timeoutInterval = 10
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse, http.statusCode == 200 else {
            throw URLError(.badServerResponse)
        }
        let decoder = JSONDecoder()
        decoder.keyDecodingStrategy = .convertFromSnakeCase
        return try decoder.decode([Bread].self, from: data)
    }
}

struct MenuScreen: View {
    @State private var phase = Phase.loading
    let service = MenuService()

    var body: some View {
        Group {
            switch phase {
            case .loading:
                ProgressView("Loading the menu…")
            case .loaded(let breads):
                List(breads) { Text($0.name) }.refreshable { await load() }
            case .empty:
                ContentUnavailableView("Sold out", systemImage: "moon.zzz",
                                       description: Text("We bake again at 6 in the morning."))
            case .failed(let message):
                ContentUnavailableView {
                    Label("No connection", systemImage: "wifi.slash")
                } description: {
                    Text(message)
                } actions: {
                    Button("Try again") { Task { await load() } }
                }
            }
        }
        .task { await load() }
    }

    private func load() async {
        do {
            let breads = try await service.breads()
            phase = breads.isEmpty ? .empty : .loaded(breads)
        } catch let error as URLError where error.code == .cancelled {
            return                                             // the page was left
        } catch {
            if case .loaded = phase { return }                 // keep the old menu
            phase = .failed("Please check your connection.")
        }
    }
}
~~~

**Sending** works the same way. Set the method, the header and the body:

~~~
request.httpMethod = "POST"
request.setValue("application/json", forHTTPHeaderField: "Content-Type")
request.httpBody = try JSONEncoder().encode(order)
~~~` },
    { heading: 'In real tools', html: fm`
- **The Network Link Conditioner** makes your connection slow or lossy. On an iPhone it is in Settings under Developer.
- **Instruments** has a network template that shows each request with its headers and times.
- **A preview without a network**: pass a service that returns fixed breads. [[#sw-structure|Lesson 22.14]] shows how.
- **Alamofire** is a well-known package for networking. For most apps, ‹URLSession› is enough today.
- **Apple's OpenAPI generator** makes the types and calls from the server's description, so nobody has to type them.` },
    { heading: 'Common mistakes', html: fm`
- **‹try!›** on anything that comes from outside. The first tunnel ends your app.
- **Not looking at the status code.** The decoder then complains about an HTML page.
- **A white page** for "empty" and "failed".
- **Every field required.** One missing ‹allergens›, and the whole menu is gone. Make optional what may be missing.
- **A secret key in the app.** Anyone can unpack an app and read it. Such keys belong on your server.
- **Retrying at once and forever.** A thousand phones then knock on a server that is already in trouble.` },
    { heading: 'Best practices', html: fm`
- Design the empty and the failed state first. The loaded one gets enough attention anyway.
- Keep showing old data while new data loads, or when loading fails.
- Retry only what may be repeated safely, with growing pauses.
- Keep login tokens in the Keychain, not in ‹UserDefaults›.
- Try your app in flight mode once a week.` },
    { heading: 'Build it in Xcode', html: fm`
If you have a Mac: load a public list, for example ‹https://jsonplaceholder.typicode.com/posts›, and show the titles. Then switch off the Wi-Fi of your Mac and press Try again. All four states should look as if someone had thought about them.` }
  ],
  recap: [
    'Ask, check the status code, decode, show.',
    'Every loading screen has four states: loading, loaded, empty, failed.',
    '.task starts with the view and is cancelled with it.',
    'Codable needs matching names; make optional what may be missing.',
    'No try! on data from outside, and no secrets in the app.'
  ],
  exercises: [
    {
      id: 'cod-decode', title: 'Decode like Codable',
      instructions: '<p>Model <code>JSONDecoder</code> with <code>.convertFromSnakeCase</code>. <code>decode(json, schema)</code> takes a JSON object and a schema like <code>{ id: \'number\', unitPrice: \'number\', note: \'string?\' }</code>:</p><ul><li>Each schema key is camelCase; read it from the JSON key in snake_case (<code>unitPrice</code> ← <code>unit_price</code>).</li><li>A type ending in <code>?</code> is optional: missing or <code>null</code> gives <code>null</code>.</li><li>A missing (or null) required key throws <code>Error(\'keyNotFound: unit_price\')</code> (the JSON key).</li><li>A value of the wrong type (<code>typeof</code>) throws <code>Error(\'typeMismatch: unit_price expected number\')</code>.</li><li>Extra JSON keys are ignored. Return the decoded object with camelCase keys in schema order.</li></ul>',
      starter: `function decode(json, schema) {
  return { ...json };
}`,
      solution: `function decode(json, schema) {
  const out = {};
  for (const key of Object.keys(schema)) {
    const jsonKey = key.replace(/[A-Z]/g, c => '_' + c.toLowerCase());
    let type = schema[key];
    const optional = type.endsWith('?');
    if (optional) type = type.slice(0, -1);
    const v = json[jsonKey];
    if (v === undefined || v === null) {
      if (optional) { out[key] = null; continue; }
      throw new Error('keyNotFound: ' + jsonKey);
    }
    if (typeof v !== type) throw new Error('typeMismatch: ' + jsonKey + ' expected ' + type);
    out[key] = v;
  }
  return out;
}`,
      tests: `
        test('snake case and optional', () => assertEqual(decode({ id: 1, name: 'Croissant', unit_price: 2.4 }, { id: 'number', name: 'string', unitPrice: 'number', note: 'string?' }), { id: 1, name: 'Croissant', unitPrice: 2.4, note: null }));
        test('missing key', () => assertThrows(() => decode({ id: 1 }, { id: 'number', unitPrice: 'number' }), 'keyNotFound: unit_price'));
        test('null required', () => assertThrows(() => decode({ id: null }, { id: 'number' }), 'keyNotFound: id'));
        test('type mismatch', () => assertThrows(() => decode({ id: 1, unit_price: '2.40' }, { id: 'number', unitPrice: 'number' }), 'typeMismatch: unit_price expected number'));
        test('extra keys ignored, schema order', () => assertEqual(Object.keys(decode({ z: 1, is_vegan: true, id: 3 }, { id: 'number', isVegan: 'boolean' })), ['id', 'isVegan']));
        test('optional present', () => assertEqual(decode({ allergen_note: 'nuts' }, { allergenNote: 'string?' }), { allergenNote: 'nuts' }));
      `,
      hint: 'Turn each capital letter into "_" plus its lowercase.'
    },
    { kind: 'scenario', type: 'choice', id: 'nwk-old', title: 'The wrong search results',
      instructions: '<p>Someone types "ry" and then "rye". The answer for "ry" is slow and arrives last. The list shows the results for "ry". What is the best repair?</p>',
      options: [
        { text: '.task(id: query): a new letter cancels the old search', why: 'The late answer belongs to a cancelled task and is never shown.' },
        { text: 'Make the server faster', why: 'It gets rarer, but it still happens on a bad connection.' },
        { text: 'Search only after the Return key', why: 'It avoids the problem, but also the comfort.' },
        { text: 'Show both lists', why: 'Nobody asked for "ry" any more.' }
      ],
      answer: 0,
      hint: 'Which of the two searches is still of interest?' },
    { kind: 'scenario', type: 'sort', id: 'nwk-phase', title: 'Which state does the screen show?',
      instructions: '<p>Sort each situation.</p>',
      buckets: ['loading', 'loaded', 'empty', 'failed'],
      items: [
        { text: 'The first request is on its way', bucket: 'loading', why: 'Show that something is happening.' },
        { text: 'Code 200 with []', bucket: 'empty', why: 'It worked, there is just nothing. Say what happens next.' },
        { text: 'Code 500, first visit', bucket: 'failed', why: 'With a sentence and a button.' },
        { text: 'A refresh fails, but the menu of this morning is on the screen', bucket: 'loaded', why: 'Old data is better than none. A small line may say that it is old.' },
        { text: 'Code 200 with 12 breads', bucket: 'loaded', why: 'The happy case.' },
        { text: 'No signal in the tunnel, first visit', bucket: 'failed', why: 'With Try again.' }
      ],
      hint: 'What does the person need to see: patience, content, an explanation, or a way out?' }
  ],
  quiz: [
    { q: 'The server answers with 404. What does URLSession do?', options: ['It returns the answer normally; you check the code', 'It throws an error', 'It asks again'], answer: 0, explain: 'It throws only if there was no answer.' },
    { q: 'When does the work in .task stop?', options: ['It is cancelled when the view disappears', 'After 60 seconds', 'Never'], answer: 0, explain: 'That is the advantage over onAppear.' },
    { q: 'A field is sometimes missing in the JSON. What do you write?', options: ['let allergens: String?', 'let allergens: String!', 'try! decode'], answer: 0, explain: 'A missing optional becomes nil.' },
    { q: 'Where does a secret API key belong?', options: ['On your server', 'In the app\'s code', 'In Info.plist'], answer: 0, explain: 'Everything in an app can be read.' },
    { q: 'Why an enum for the states?', options: ['The compiler makes you handle each one', 'It uses less memory', 'JSON needs it'], answer: 0, explain: 'And impossible mixtures, such as loading and failed, cannot happen.' }
  ],
  project: { id: 'nwk-project', title: 'A menu that survives a train ride', kind: 'decision',
    instructions: '<p>Customers order on the train. The connection comes and goes. Plan how the menu is loaded and how an order is sent, so that nobody loses anything and nobody orders twice.</p>',
    prompts: [{ label: 'The states of the menu page', rows: 4 }, { label: 'Sending the order on a bad connection', rows: 4 }, { label: 'What you test, and how', rows: 3 }],
    checklist: ['All four states have a text and a next step.', 'Old data stays visible.', 'An order has a number made on the phone, so the server can recognise a repeat.', 'The basket is kept until the server confirms.', 'Pauses between retries grow, and there is an end.', 'Tested in flight mode and with a slow connection.'],
    model: '<p>Menu: loading with a ProgressView; loaded, with "from 9:40" if it is older; empty: "We bake again at 6"; failed: Try again. The last menu is saved on the phone. Order: the app makes a UUID and sends it along. If the answer does not come, it sends the same order with the same UUID after 1, 2 and 4 seconds. The server accepts a UUID once. The basket is emptied only after the confirmation. After three tries: "Not sent yet", with a button. Tests: flight mode in the middle of sending, the Link Conditioner with 3G, and a server that answers 500.</p>',
    hint: 'The dangerous moment: the server has the order, but its answer got lost.' }
});
