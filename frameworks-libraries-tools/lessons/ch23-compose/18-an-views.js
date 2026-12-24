window.LESSONS.push({
  id: 'an-views',
  title: 'Views, XML and mixing old with new',
  summary: 'Most Android code in the world is older than Compose. Read XML layouts, activities, Fragments, RecyclerView and a page of Java without fear. Put a View into Compose and Compose into a View, and move an old app across the bridge, screen by screen.',
  sections: [
    { heading: 'The problem', html: fm`
Your first job is an app from 2016. It has 140 layouts in XML, 60 Fragments, a third of the code is Java, and it earns money every day. Nobody will let you write it anew.

Google calls Android "Compose first" since May 2026: new things come only for Compose, and Views are in maintenance mode. But they are still there, they still work, and you will meet them. This lesson teaches you to **read** them, and to build the bridge.` },
    { heading: 'How it works', html: fm`
**The old world in five words:**

- **View:** an object on the screen, such as ‹TextView› or ‹Button›. It has a state, and you change it by hand.
- **XML layout:** a file in ‹res/layout› that says which Views there are and how they stand.
- **Fragment:** a part of a screen with a lifecycle of its own. Before Compose, most screens were Fragments.
- **RecyclerView with an Adapter:** the older ‹LazyColumn›. About 60 lines of code for a list.
- **View Binding:** a class made from the XML, so that you reach the Views by name without ‹findViewById›.

**The great difference** is not XML or Kotlin. It is **who changes the screen**. With Views you say: "Text, become this. Button, disappear." In Compose you describe how the screen looks for a state. The old way has many places that change something, and one is always forgotten.

**The bridge has two lanes:**

- **Compose inside Views:** put a ‹ComposeView› into the XML, or return one from a Fragment, and call ‹setContent { … }›. This is the lane for moving an old app.
- **Views inside Compose:** ‹AndroidView(factory = { … }, update = { … })›. This is the lane for something that has no composable yet: a map or a chart from an older library, a ‹WebView›.

In the 3D lab you send screens and data across the bridge, in both directions.` },
    { heading: 'Under the hood', html: fm`
**AndroidView has two functions, and the difference matters.** ‹factory› runs **once** and builds the View. ‹update› runs at the start and **again** whenever a state that it reads has changed. If you set the address of a page in ‹factory›, a new address never arrives.

**A ComposeView has to know when it dies.** In a Fragment, set ‹ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed›. Otherwise the composition ends too early or lives too long. In a RecyclerView, the default is right.

**Theme:** ‹MaterialTheme› does not read the colours of your XML theme. During the move, both must say the same. Best put the colours in one place and feed both from it.

**State is shared through the ViewModel.** An old Fragment and a new composable can use the same one. That is why the ViewModel comes before the screens when you move an app.

**Reading Java.** You do not have to write it. Four hints are enough for most files:

~~~
private TextView title;                      // type first, then the name
title = findViewById(R.id.title);            // semicolons
if (product != null) { title.setText(product.getName()); }   // null checks by hand, get and set
button.setOnClickListener(v -> addToBasket());               // -> is a lambda
~~~

Kotlin and Java can live side by side in one project and call each other. ([[kt:calling-java|Calling Java from Kotlin]].) Android Studio turns a Java file into Kotlin with one command.` },
    { heading: 'Worked example', html: fm`
**The old screen,** shortened:

~~~
<LinearLayout android:orientation="vertical" …>
    <TextView android:id="@+id/title" android:textAppearance="?attr/textAppearanceHeadlineMedium" … />
    <androidx.recyclerview.widget.RecyclerView android:id="@+id/list" … />
</LinearLayout>
~~~

~~~
class MenuFragment : Fragment(R.layout.fragment_menu) {
    private val viewModel: MenuViewModel by viewModels()

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        val binding = FragmentMenuBinding.bind(view)
        val adapter = MenuAdapter(onClick = ::open)
        binding.list.adapter = adapter
        viewLifecycleOwner.lifecycleScope.launch {
            viewModel.products.collect { products ->
                binding.title.text = getString(R.string.menu)
                adapter.submitList(products)
            }
        }
    }
}
~~~

**The same Fragment after the move.** XML, binding and adapter are gone, the ViewModel has not changed:

~~~
class MenuFragment : Fragment() {
    private val viewModel: MenuViewModel by viewModels()

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, state: Bundle?) =
        ComposeView(requireContext()).apply {
            setViewCompositionStrategy(ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed)
            setContent {
                BakeryTheme {
                    val products by viewModel.products.collectAsStateWithLifecycle()
                    MenuScreen(products, onOpen = ::open)
                }
            }
        }
}
~~~

**And the other lane,** a web page inside Compose:

~~~
@Composable
fun RecipePage(url: String, modifier: Modifier = Modifier) {
    AndroidView(
        factory = { context -> WebView(context) },
        update = { web -> if (web.url != url) web.loadUrl(url) },
        modifier = modifier
    )
}
~~~` },
    { heading: 'In real tools', html: fm`
- **Layout Editor:** open an XML file, and Android Studio shows Design, Code or both. The attributes are on the right.
- **Layout Inspector** shows Views and composables in one tree.
- **Code → Convert Java File to Kotlin File** does most of the work. Read the result: it likes to write ‹!!›.
- **The agent in Android Studio** can move an XML layout to Compose. It is good at the boxes and weak at the behaviour. Compare both screens in light, dark and with large text.
- **"Recycler", "ViewHolder", "notifyDataSetChanged"** in a search result mean: this is an answer from the View world.` },
    { heading: 'Common mistakes', html: fm`
- **Moving everything at once.** After three months nothing is finished, and the old app has not been repaired.
- **Changing the look during the move.** Then nobody can say whether a difference is a mistake.
- **A new address or a new value in ‹factory›.** It arrives only once.
- **Learning Views first, "because it is the base".** You do not need them for new apps. Learn to read them.
- **A ‹ComposeView› in every small button** of an old screen. Move whole screens, or at least whole areas.` },
    { heading: 'Best practices', html: fm`
- First the ViewModel with a state, then the screen, then the navigation.
- New screens only in Compose. Old ones when you have to touch them anyway.
- Start with a small, unimportant screen, such as "About us", and learn from it.
- Write a test for the behaviour before you move a screen. It must be green before and after.` }
  ],
  recap: [
    'Views are changed by hand; composables describe a state.',
    'Fragments, XML and RecyclerView: read them, but do not start with them.',
    'ComposeView brings Compose into old screens, AndroidView brings a View into Compose.',
    'factory runs once, update runs again.',
    'Move an app screen by screen, ViewModel first.'
  ],
  exercises: [
    { kind: 'scenario', type: 'sort', id: 'cj-old-new', title: 'What is it called today?',
      instructions: '<p>You read old code. Sort each word to its counterpart in Compose.</p>',
      buckets: ['LazyColumn', 'Modifier or parameters', 'A state in the ViewModel', 'A composable screen'],
      items: [
        { text: 'RecyclerView with an Adapter', bucket: 'LazyColumn', why: 'A list that builds only visible rows.' },
        { text: 'android:layout_width="match_parent"', bucket: 'Modifier or parameters', why: 'Modifier.fillMaxWidth().' },
        { text: 'progressBar.visibility = View.GONE', bucket: 'A state in the ViewModel', why: 'if (state.loading) decides what is there.' },
        { text: 'class MenuFragment : Fragment()', bucket: 'A composable screen', why: 'One entry in the navigation.' },
        { text: 'DiffUtil.ItemCallback', bucket: 'LazyColumn', why: 'It compares rows. In Compose the key does this.' },
        { text: 'android:padding="16dp"', bucket: 'Modifier or parameters', why: 'Modifier.padding(16.dp).' }
      ], hint: 'What job does it do?' },
    { id: 'cj-android-view', title: 'factory and update',
      instructions: '<p>Write <code>androidView(factory, update)</code>, a model of <code>AndroidView</code>. It returns a function <code>render(state)</code>.</p><ul><li>The first call of <code>render</code> builds the view with <code>factory()</code> and then calls <code>update(view, state)</code>.</li><li>Later calls use the <b>same</b> view. They call <code>update</code> only if <code>state</code> is different from the last one (<code>!==</code>).</li><li><code>render</code> returns the view.</li></ul>',
      starter: `function androidView(factory, update) {
  return function render(state) {
    const view = factory();
    update(view, state);
    return view;
  };
}`,
      solution: `function androidView(factory, update) {
  let view, last, first = true;
  return function render(state) {
    if (first) view = factory();
    if (first || state !== last) update(view, state);
    first = false;
    last = state;
    return view;
  };
}`,
      tests: `
        const web = () => ({ loads: [] }), load = (v, url) => v.loads.push(url);
        test('builds and updates', () => assertEqual(androidView(web, load)('/a').loads, ['/a']));
        test('one view for ever', () => { let n = 0; const r = androidView(() => { n++; return { loads: [] }; }, load); assert(r('/a') === r('/b')); assertEqual(n, 1); });
        test('a new state arrives', () => { const r = androidView(web, load); r('/a'); assertEqual(r('/b').loads, ['/a', '/b']); });
        test('the same state: nothing to do', () => { const r = androidView(web, load); r('/a'); r('/a'); assertEqual(r('/a').loads, ['/a']); });
        test('undefined is also a state', () => assertEqual(androidView(web, load)(undefined).loads.length, 1));
      `,
      hint: 'Keep the view and the last state outside of render.' },
    { kind: 'scenario', type: 'choice', id: 'cj-stuck-web', title: 'The page does not change',
      instructions: '<p>In a recipe app, <code>AndroidView(factory = { WebView(it).apply { loadUrl(url) } })</code> shows the first recipe. When you choose another one, the old page stays. Why?</p>',
      options: [
        { text: 'loadUrl stands in factory, which runs only once. It belongs in update', why: 'update runs again when url has changed.' },
        { text: 'A WebView cannot load two pages', why: 'It can load as many as you like.' },
        { text: 'The INTERNET permission is missing', why: 'Then the first page would not load either.' },
        { text: 'url must be in rememberSaveable', why: 'That concerns rotation. The new address is there, but nobody passes it on.' }
      ], answer: 0, hint: 'Which of the two functions runs again?' }
  ],
  quiz: [
    { q: 'What does "maintenance mode" mean for Views?', options: ['They keep working, but new things come for Compose', 'They are removed from Android', 'They get faster'], answer: 0, explain: 'Compose first since May 2026.' },
    { q: 'How do you put Compose into an old Fragment?', options: ['With a ComposeView and setContent', 'With AndroidView', 'Not at all'], answer: 0, explain: 'The Fragment stays, its content is new.' },
    { q: 'What is RecyclerView?', options: ['The older way to show long lists', 'A garbage collector', 'A cache for pictures'], answer: 0, explain: 'LazyColumn does its job today.' },
    { q: 'What do you move first in an old app?', options: ['The state into ViewModels', 'The colours', 'The start screen'], answer: 0, explain: 'Old and new screens can share a ViewModel.' },
    { q: 'findViewById(R.id.title) …', options: ['looks for a View from the XML by its id', 'creates a new View', 'finds a composable'], answer: 0, explain: 'View Binding replaced it.' }
  ],
  project: { id: 'an-views-project', title: 'The removal plan', kind: 'decision',
    instructions: '<p>A delivery app has 42 XML screens, 12 of them in Java. Two developers have to repair bugs as well. The screen "Order" changes every month, "Imprint" has not changed for four years, and "Map" uses an old map View. Plan the move to Compose for the next six months.</p>',
    prompts: [{ label: 'What first, and why?', rows: 3 }, { label: 'What later, or never?', rows: 3 }, { label: 'How do you treat the map and the Java files?', rows: 3 }, { label: 'How do you notice mistakes?', rows: 3 }],
    checklist: ['It starts with something small.', 'What changes often is moved early.', 'Something may stay as it is.', 'The map is wrapped or replaced, with a reason.', 'Tests or screenshots compare old and new.'],
    model: '<p>Month 1: the theme for both worlds from one file, and one small screen as a trial (Settings). From then on, every new screen is Compose. Months 2 and 3: Order. It changes monthly, so each month with it pays. First its state goes into a ViewModel with tests, then the screen. Months 4 to 6: the screens with the most changes in the Git history, one per week. Imprint stays: it costs nothing. The map becomes the Maps Compose library, and until then AndroidView wraps the old one. Java files are turned into Kotlin when someone has to change them. For each screen we take pictures of old and new in light, dark, large text and in German, and the behaviour tests must be green before and after.</p>',
    hint: 'Which screen costs you the most time each month?' }
});
