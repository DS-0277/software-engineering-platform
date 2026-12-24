window.LESSONS.push({
  id: 'androiddata',
  title: 'Data from the internet: Retrofit and Ktor',
  summary: 'From a web address to rows on the screen: suspend functions, Retrofit or Ktor, JSON with kotlinx.serialization, the four states of a screen that loads, trying again, and why no secret is safe inside an app.',
  sections: [
    { heading: 'The problem', html: fm`
The menu of the bakery lives on a server. The app has to fetch it. That sounds like one line, but a lot can happen in between: no network, a slow network, a server that is down, an answer that looks different from what you expected, a customer who leaves the page before the answer arrives.

And one rule stands above all: **the main thread draws the screen.** It has about 16 milliseconds per frame. If it waits for a server, the app freezes. Android does not even allow it: a network call on the main thread ends with ‹NetworkOnMainThreadException›.` },
    { heading: 'How it works', html: fm`
**Waiting without blocking.** A ‹suspend› function can pause and let the thread go. When the answer is there, it goes on after the same line. You start it in a scope: in a ViewModel that is ‹viewModelScope.launch { … }›. ([[kt:why-coroutines|Why coroutines]], [[kt:dispatchers|dispatchers]] and [[kt:cold-flows|flows]] have their own lessons in the Kotlin course. Here you use them.)

**Two libraries for requests:**

- **Retrofit** turns an interface with annotations into a client. Under it works OkHttp. It is the one you find in most Android apps.
- **Ktor client** is written by JetBrains and also runs on iOS and on the desktop. It is the choice when you share code with [[#kmpshared|Kotlin Multiplatform]].

~~~
// Retrofit
interface BakeryApi {
    @GET("menu") suspend fun menu(): List<ProductDto>
    @GET("orders/{id}") suspend fun order(@Path("id") id: Int): OrderDto
    @POST("orders") suspend fun send(@Body order: NewOrderDto): OrderDto
}

// Ktor
val menu: List<ProductDto> = client.get("https://api.example.com/menu").body()
~~~

**JSON to objects:** ‹kotlinx.serialization› reads the text into a data class. ([[kt:serialization|Lesson in the Kotlin course]].)

~~~
@Serializable
data class ProductDto(
    val id: Int,
    val name: String,
    @SerialName("price_pence") val pricePence: Int,
    val allergens: List<String> = emptyList()       // may be missing
)
~~~

**A screen that loads has four states,** and you design all four: loading, content, empty, error. A sealed interface makes sure that nobody forgets one:

~~~
sealed interface MenuUiState {
    data object Loading : MenuUiState
    data class Content(val products: List<Product>) : MenuUiState
    data class Error(val message: String) : MenuUiState
}
~~~

In the simulated Android Studio you find out what freezes the app. The workflow follows one request from the tap to the rows.` },
    { heading: 'Under the hood', html: fm`
**"dto" and "product" are two classes.** The first one looks like the server wants it: pence, ‹price_pence›, dates as text. The second one looks like your app wants it. One small function translates. If the server changes, you repair one place and not twelve screens.

**What can go wrong, and how you notice:**

- ‹IOException›: no connection, or it broke off. Trying again makes sense.
- ‹HttpException› with code 500 to 599: the server has a problem. Try again later.
- Code 400 to 499: your request is wrong. The same request will fail again.
- Code 401: the login has expired. Get a new token, or ask to sign in again.
- ‹SerializationException›: the answer looks different from your class. Usually a field is missing. That is a bug, so report it.

**Trying again, politely.** Wait 1 second, then 2, then 4, with a little chance in it, and give up after three times. If a thousand phones try again in the same second, they knock the server over again. And only repeat requests that are harmless when done twice: reading always, ordering only with an order id that you made on the phone.

**No secret is safe in an app.** Anyone can download your app and unpack it. An API key in ‹strings.xml›, in the code or in ‹BuildConfig› is as good as published. Keys that cost money belong on your own server. The app talks to your server, and the server talks to the paid service.` },
    { heading: 'Worked example', html: fm`
~~~
class MenuRepository(private val api: BakeryApi) {
    suspend fun menu(): List<Product> = api.menu().map { it.toProduct() }
}

fun ProductDto.toProduct() = Product(id, name, price = pricePence / 100.0, allergens.toSet())

class MenuViewModel(private val repository: MenuRepository) : ViewModel() {
    private val _state = MutableStateFlow<MenuUiState>(MenuUiState.Loading)
    val state = _state.asStateFlow()

    init { load() }

    fun load() {
        viewModelScope.launch {
            _state.value = MenuUiState.Loading
            _state.value = try {
                MenuUiState.Content(repository.menu())
            } catch (e: IOException) {
                MenuUiState.Error("No connection. Check your network.")
            } catch (e: HttpException) {
                MenuUiState.Error("The bakery cannot be reached. Try again later.")
            }
        }
    }
}

@Composable
fun MenuScreen(state: MenuUiState, onRetry: () -> Unit) = when (state) {
    MenuUiState.Loading -> LoadingRows()
    is MenuUiState.Error -> Message(state.message, button = "Try again", onClick = onRetry)
    is MenuUiState.Content ->
        if (state.products.isEmpty()) Message("The bakery is closed today.")
        else ProductList(state.products)
}
~~~

And the client is made once, for the whole app:

~~~
val retrofit = Retrofit.Builder()
    .baseUrl("https://api.example.com/")
    .addConverterFactory(Json { ignoreUnknownKeys = true }.asConverterFactory("application/json".toMediaType()))
    .build()
val api = retrofit.create<BakeryApi>()
~~~

- ‹ignoreUnknownKeys› means: a new field on the server does not break old apps.
- The ‹catch› names the exceptions. A plain ‹catch (e: Exception)› would also swallow the ‹CancellationException› that coroutines need to stop.
- The manifest needs one line: ‹<uses-permission android:name="android.permission.INTERNET"/>›. The user is not asked.` },
    { heading: 'In real tools', html: fm`
- **App Inspection → Network Inspector** in Android Studio lists each request with its headers, its answer and its duration. You can even change an answer, to try out an error.
- **The emulator reaches your computer** at ‹10.0.2.2›, not at ‹localhost›. That one means the phone itself.
- **Plain http:// is forbidden** by default. For a test server you allow it in a network security file, only in the debug version.
- **OkHttp interceptors** see each request. That is the place for the token and for logs, without the token in them.
- **Coil** loads the pictures. It keeps them in memory and on the disk, so do not write that yourself. ([[#an-lists|Lesson 23.9]])` },
    { heading: 'Common mistakes', html: fm`
- **Only the happy path.** With flight mode on, the page stays empty, without a word.
- **‹runBlocking› on the main thread.** It waits, and the app freezes. After five seconds Android offers to close it.
- **An error deletes the old content.** If you already have a menu, keep it and show a small message.
- **Loading in the composable.** Then each rotation loads again.
- **An API key in the app.** Somebody finds it, and you get the bill.
- **All products in one answer.** For long lists, load page by page with the Paging library.` },
    { heading: 'Best practices', html: fm`
- Screen → ViewModel → repository → API. The screen never sees a Dto.
- Write the four states first, then the request.
- Set time limits: 10 seconds are plenty for a menu.
- Try each page in flight mode and with the slow network of the emulator.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: load a list from a free test service, such as [JSONPlaceholder](https://jsonplaceholder.typicode.com/), with Retrofit. Build all four states. Then switch on flight mode and press "Try again".` }
  ],
  recap: [
    'The main thread draws. Waiting is done by suspend functions.',
    'Retrofit makes a client from an interface; Ktor also runs outside of Android.',
    'One class for the JSON, another one for the app.',
    'Loading, content, empty, error: design all four.',
    'A secret inside an app is not a secret.'
  ],
  exercises: [
    { id: 'cj-retry', title: 'Try again, politely',
      instructions: '<p>Write <code>retryPlan(answers, maxTries)</code>. <code>answers</code> lists what the server would say at each try: a number (an HTTP code) or <code>\'offline\'</code>. Return <code>{ result, waits }</code>.</p><ul><li>200 to 299: result <code>\'ok\'</code>, stop.</li><li>400 to 499: result <code>\'your mistake\'</code>, stop at once.</li><li>500 and more, or <code>\'offline\'</code>: try again after 1, 2, 4, 8 … seconds. Collect these numbers in <code>waits</code>.</li><li>After <code>maxTries</code> tries: result <code>\'gave up\'</code>. There is no waiting after the last try.</li></ul>',
      starter: `function retryPlan(answers, maxTries) {
  return { result: 'ok', waits: [] };
}`,
      solution: `function retryPlan(answers, maxTries) {
  const waits = [];
  for (let i = 0; i < maxTries; i++) {
    const a = answers[i];
    if (a >= 200 && a < 300) return { result: 'ok', waits };
    if (a >= 400 && a < 500) return { result: 'your mistake', waits };
    if (i < maxTries - 1) waits.push(2 ** i);
  }
  return { result: 'gave up', waits };
}`,
      tests: `
        test('works at once', () => assertEqual(retryPlan([200], 3), { result: 'ok', waits: [] }));
        test('offline, then fine', () => assertEqual(retryPlan(['offline', 200], 3), { result: 'ok', waits: [1] }));
        test('waits longer each time', () => assertEqual(retryPlan([503, 'offline', 500, 201], 5), { result: 'ok', waits: [1, 2, 4] }));
        test('404 is not repeated', () => assertEqual(retryPlan([404, 200], 3), { result: 'your mistake', waits: [] }));
        test('gives up', () => assertEqual(retryPlan([500, 500, 500, 200], 3), { result: 'gave up', waits: [1, 2] }));
      `,
      hint: 'One loop over the tries. The wait before try i + 1 is 2 to the power of i.' },
    {
      kind: 'scenario', type: 'sort', id: 'kco-dispatch', title: 'Which dispatcher or tool?',
      instructions: '<p>Sort each job into where it should run.</p>',
      buckets: ['Dispatchers.Main', 'Dispatchers.IO', 'Dispatchers.Default', 'WorkManager'],
      items: [
        { text: 'Update the UI state after a result arrives', bucket: 'Dispatchers.Main', why: 'UI work.' },
        { text: 'Read a large JSON file from disk', bucket: 'Dispatchers.IO', why: 'Blocking I/O.' },
        { text: 'Resize 40 photos before upload', bucket: 'Dispatchers.Default', why: 'CPU-heavy.' },
        { text: 'Upload queued orders even if the user closes the app', bucket: 'WorkManager', why: 'Guaranteed background work.' },
        { text: 'Call a blocking legacy HTTP library', bucket: 'Dispatchers.IO', why: 'Blocking network call.' },
        { text: 'Sort and group 20,000 orders for a report', bucket: 'Dispatchers.Default', why: 'CPU work.' }
      ],
      hint: 'UI, waiting, computing, or must-finish-later.'
    },
    {
      id: 'kco-flow', title: 'Flow operators in miniature',
      instructions: '<p>Model a cold <code>Flow</code>. <code>flowOf(...values)</code> returns a flow; every flow has:</p><ul><li><code>map(fn)</code>, <code>filter(fn)</code> and <code>take(n)</code> returning new flows (nothing runs until collected),</li><li><code>distinctUntilChanged()</code> dropping a value equal (<code>===</code>) to the previous emitted one,</li><li><code>collect(fn)</code> that runs the pipeline and calls <code>fn</code> for each value, returning the number of values collected,</li><li><code>toList()</code> returning the values as an array.</li></ul><p>Flows are cold: collecting twice runs the pipeline twice. Count runs by passing values through a function: <code>flowOf(1,2).map(x =&gt; { calls++; return x; })</code> collected twice makes <code>calls === 4</code>. <code>take(n)</code> must stop pulling from upstream after <code>n</code> values (upstream functions are not called for later values).</p>',
      starter: `function flowOf(...values) {
  return { toList() { return values; } };
}`,
      solution: `function makeFlow(source) {
  // source(emit) calls emit(v) for each value; emit returns false to stop
  const flow = {
    map: fn => makeFlow(emit => source(v => emit(fn(v)))),
    filter: fn => makeFlow(emit => source(v => (fn(v) ? emit(v) : true))),
    take: n => makeFlow(emit => { let left = n; if (left <= 0) return; source(v => { left--; const go = emit(v); return go !== false && left > 0; }); }),
    distinctUntilChanged: () => makeFlow(emit => { let first = true, last; source(v => { if (!first && v === last) return true; first = false; last = v; return emit(v); }); }),
    collect(fn) { let n = 0; source(v => { n++; fn(v); return true; }); return n; },
    toList() { const out = []; flow.collect(v => out.push(v)); return out; }
  };
  return flow;
}
function flowOf(...values) {
  return makeFlow(emit => { for (const v of values) { if (emit(v) === false) return; } });
}`,
      tests: `
        test('map and filter', () => assertEqual(flowOf(1, 2, 3, 4).map(x => x * 10).filter(x => x > 15).toList(), [20, 30, 40]));
        test('take', () => assertEqual(flowOf(5, 6, 7).take(2).toList(), [5, 6]));
        test('take stops upstream', () => { let calls = 0; flowOf(1, 2, 3, 4).map(x => { calls++; return x; }).take(2).toList(); assertEqual(calls, 2); });
        test('cold: runs per collection', () => { let calls = 0; const f = flowOf(1, 2).map(x => { calls++; return x; }); f.toList(); f.toList(); assertEqual(calls, 4); });
        test('lazy until collected', () => { let calls = 0; flowOf(1, 2).map(x => { calls++; return x; }); assertEqual(calls, 0); });
        test('distinctUntilChanged', () => assertEqual(flowOf('a', 'a', 'b', 'a', 'a').distinctUntilChanged().toList(), ['a', 'b', 'a']));
        test('collect returns the count', () => { const seen = []; assertEqual(flowOf(1, 2, 3).filter(x => x !== 2).collect(v => seen.push(v)), 2); assertEqual(seen, [1, 3]); });
      `,
      hint: 'Represent a flow as a function that pushes values into an emit callback; operators wrap that function.'
    }
  ],
  quiz: [
    { q: 'What happens if you call the network on the main thread?', options: ['Android stops it with an exception', 'It is only a little slower', 'Compose moves it to another thread'], answer: 0, explain: 'NetworkOnMainThreadException.' },
    { q: 'What does Retrofit need from you?', options: ['An interface with annotations', 'A subclass of OkHttp', 'A thread per request'], answer: 0, explain: 'It writes the rest.' },
    { q: 'The server answers 404. What do you do?', options: ['Not repeat the same request', 'Try again five times', 'Restart the app'], answer: 0, explain: 'The request is wrong, not the moment.' },
    { q: 'Where does a paid API key belong?', options: ['On your own server', 'In BuildConfig', 'In strings.xml'], answer: 0, explain: 'Every app can be unpacked.' },
    { q: 'Which address reaches a server on your computer from the emulator?', options: ['10.0.2.2', 'localhost', '127.0.0.1'], answer: 0, explain: 'localhost is the phone itself.' }
  ],
  project: { id: 'an-data-project', title: 'The four faces of the order page', kind: 'decision',
    instructions: '<p>The page "My orders" loads the last orders from the server. Design it: the class for the JSON, the class for the app, the states of the page with the words the customer reads, and what happens if the network is lost while the page is already showing orders.</p>',
    prompts: [{ label: 'JSON class and app class', rows: 5 }, { label: 'States and their words', rows: 5 }, { label: 'Lost while showing', rows: 2 }, { label: 'When and how do you try again?', rows: 3 }],
    checklist: ['Two classes and a function between them.', 'Loading, content, empty and error each have a face.', 'The words say what the customer can do.', 'Old orders stay visible when a refresh fails.', 'No endless retry, and no retry for 4xx.'],
    model: '<p>OrderDto(id, status: String, total_pence, created_at) becomes Order(id, status: OrderStatus, total, date). Loading: three grey rows. Content: the list, newest first. Empty: "You have not ordered yet. Have a look at the menu", with a button. Error: "No connection. Check your network", with "Try again". If a refresh fails while orders are on the screen, they stay, and a snackbar says "Could not refresh. Last updated at 9:12". IOException and 5xx are repeated twice, after 1 and 2 seconds, then only when the customer asks. 401 leads to signing in. An unknown status becomes OrderStatus.UNKNOWN and is shown as "In progress", so that an old app does not break.</p>',
    hint: 'What should the customer read in each of the four cases? Start with the sentences.' }
});
