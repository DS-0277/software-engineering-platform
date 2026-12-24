window.LESSONS.push({
  id: 'an-lists',
  title: 'Lists, grids and images',
  summary: 'Showing many things: LazyColumn and why it only builds what is visible, keys that give every row an identity, grids, swipe to delete, search and pull to refresh, and pictures from the app and from the internet with Coil.',
  sections: [
    { heading: 'The problem', html: fm`
Most screens in most apps are lists. The first version is quickly made: a ‹Column›, a loop, a row for each product. With 20 products it is fine. With 2,000 the screen opens after three seconds, scrolling stutters, and after deleting a row, the wrong one is ticked.

Two ideas solve it: **build only what can be seen**, and **give every row a name that stays**.` },
    { heading: 'How it works', html: fm`
**‹LazyColumn›** builds the rows on the screen and a few more:

~~~
LazyColumn(
    contentPadding = PaddingValues(16.dp),
    verticalArrangement = Arrangement.spacedBy(8.dp)
) {
    stickyHeader { SectionTitle("Bread") }
    items(breads, key = { it.id }) { bread ->
        BreadRow(bread)
    }
    item { Text("Baked fresh every morning") }
}
~~~

Inside is not an ordinary block of composables. ‹item›, ‹items› and ‹stickyHeader› **describe** what could be shown. Compose fetches a row when it is needed.

**‹key›** gives each row an identity. Without it, a row is known by its **position**. Delete the first, and every row becomes "another one". With a key, Compose knows: this one is gone, the others only moved. State such as an open detail stays with the right bread, and ‹Modifier.animateItem()› can animate the move.

**Which container?**

<table><tr><th>Container</th><th>Good for</th></tr><tr><td>‹Column› with a loop</td><td>Up to a few dozen simple rows</td></tr><tr><td>‹LazyColumn›, ‹LazyRow›</td><td>Everything longer</td></tr><tr><td>‹LazyVerticalGrid(GridCells.Adaptive(160.dp))›</td><td>Tiles: as many columns as fit</td></tr><tr><td>‹HorizontalPager›</td><td>Page by page, for photos</td></tr></table>

**What people expect from a list:**

- Pull down for news: ‹PullToRefreshBox(isRefreshing, onRefresh)› around the list.
- Swipe a row: ‹SwipeToDismissBox› around the row.
- Search: a text field whose value filters the list.

**Images.** ‹painterResource(R.drawable.rye)› shows a picture from the app. For pictures from the internet take **Coil**: ‹AsyncImage(model = url, contentDescription = name)›. It loads, keeps them in memory and on disk, and stops when the row scrolls away.` },
    { heading: 'Under the hood', html: fm`
**Lazy also means: throw away.** A row that leaves the screen is taken apart, and its parts are reused for the next one. So ‹remember› inside a row is **lost** when you scroll away. ‹rememberSaveable› in a row is kept, as long as the key is the same. What matters, for example which rows are ticked, belongs in the data and not in the row.

**‹contentType›.** If a list mixes headers, rows and adverts, tell it: ‹items(…, contentType = { "row" })›. Compose then reuses a row for a row.

**A picture costs memory by its pixels.** A photo with 4,000 × 3,000 pixels needs 48 MB in memory, even as a thumbnail. Coil looks at the size on the screen and loads it no larger than necessary. ‹painterResource› does not, so put pictures in a sensible size into the app.

**Lists that never end.** The library **Paging** loads page after page from a server while the user scrolls. You need it for thousands of items, not for a menu with 60.` },
    { heading: 'Worked example', html: fm`
The menu with search, swipe to delete from the favourites, and an answer when nothing is found:

~~~
@Composable
fun FavouritesList(breads: List<Bread>, onRemove: (Int) -> Unit, modifier: Modifier = Modifier) {
    val query = rememberTextFieldState()
    val found = remember(breads, query.text) {
        breads.filter { it.name.contains(query.text, ignoreCase = true) }
    }

    LazyColumn(modifier, contentPadding = PaddingValues(16.dp)) {
        item(key = "search") {
            OutlinedTextField(
                state = query,
                label = { Text("Search") },
                lineLimits = TextFieldLineLimits.SingleLine,
                modifier = Modifier.fillMaxWidth()
            )
        }
        items(found, key = { it.id }) { bread ->
            SwipeToDismissBox(
                state = rememberSwipeToDismissBoxState(),
                onDismiss = { onRemove(bread.id) },
                backgroundContent = { DeleteBackground() },
                modifier = Modifier.animateItem()
            ) {
                ListItem(
                    headlineContent = { Text(bread.name) },
                    supportingContent = { Text(bread.price.asPounds()) },
                    leadingContent = {
                        AsyncImage(
                            model = bread.photoUrl,
                            contentDescription = null,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.size(56.dp).clip(RoundedCornerShape(8.dp))
                        )
                    }
                )
            }
        }
        if (found.isEmpty()) item(key = "empty") { Text("No bread called \\"\${query.text}\\"") }
    }
}
~~~

- ‹found› is calculated from the list and the query. There is no second list to keep up to date.
- ‹onRemove› gets the **id**. The position in the search result is not the position in the full list.
- ‹size(56.dp)› is set before the picture arrives, so nothing jumps.
- ‹contentDescription = null›: the name stands next to the picture, so nobody needs to hear it twice.` },
    { heading: 'In real tools', html: fm`
- **Layout Inspector** shows how many rows exist: about ten, even with 2,000 breads.
- **Judge scrolling in a release build.** Debug builds are several times slower. [[#an-performance|Lesson 23.25]] measures it.
- **‹rememberLazyListState()›** lets you scroll by code and know the first visible row.
- **In older apps** the same job is done by ‹RecyclerView› with an adapter, [[#an-views|lesson 23.18]].` },
    { heading: 'Common mistakes', html: fm`
- **A ‹LazyColumn› inside a scrolling ‹Column›.** "Vertically scrollable component was measured with an infinity maximum height constraints", and the app crashes. Put the other content into the list as ‹item { }›.
- **No key**, or the position as key.
- **Two rows with the same key.** The app crashes with "Key was already used". Good to know during development, not after.
- **Ticks in ‹remember› inside the row.** They vanish when you scroll.
- **Filtering inside every row.** Do it once, above the list.` },
    { heading: 'Best practices', html: fm`
- Key = the id from your data.
- Keep rows light. Prepare texts and prices before.
- Reserve the space for pictures, and ask the server for small ones.
- Design four versions: loading, full, empty, and nothing found.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: make 500 breads with ‹List(500) { Bread(it, "Bread $it") }›. Show them in a ‹Column› with ‹verticalScroll›, then in a ‹LazyColumn›. Compare how fast the screen opens.` }
  ],
  recap: [
    'LazyColumn builds only the rows near the screen and takes the others apart.',
    'A key from your data keeps state and animation with the right row.',
    'State inside a row is lost when it scrolls away.',
    'Remove items by id, never by the position in a filtered list.',
    'Coil loads pictures from the internet in the size you need.'
  ],
  exercises: [
    { id: 'cj-lazy-window', title: 'Which rows exist?',
      instructions: '<p>Write <code>visibleRows(count, rowHeight, screen, scroll, extra)</code>: the indexes <code>[first, last]</code> of the rows that a lazy list builds.</p><ul><li>All rows are <code>rowHeight</code> high. The screen is <code>screen</code> high and is scrolled down by <code>scroll</code>.</li><li>A row counts as visible if at least a part of it is on the screen. A row that only touches the edge does not.</li><li>In addition, <code>extra</code> rows are built before and after, but never below 0 or above <code>count - 1</code>.</li></ul><p>Without rows, return <code>null</code>.</p>',
      starter: `function visibleRows(count, rowHeight, screen, scroll, extra) {
  return [0, count - 1];
}`,
      solution: `function visibleRows(count, rowHeight, screen, scroll, extra) {
  if (count === 0) return null;
  const first = Math.floor(scroll / rowHeight);
  const last = Math.ceil((scroll + screen) / rowHeight) - 1;
  return [Math.max(0, first - extra), Math.min(count - 1, last + extra)];
}`,
      tests: `
        test('at the top', () => assertEqual(visibleRows(2000, 80, 640, 0, 0), [0, 7]));
        test('half a row scrolled', () => assertEqual(visibleRows(2000, 80, 640, 40, 0), [0, 8]));
        test('with two extra', () => assertEqual(visibleRows(2000, 80, 640, 800, 2), [8, 19]));
        test('nothing before the first', () => assertEqual(visibleRows(2000, 80, 640, 80, 3), [0, 11]));
        test('short list', () => assertEqual(visibleRows(5, 80, 640, 0, 2), [0, 4]));
        test('empty', () => assertEqual(visibleRows(0, 80, 640, 0, 2), null));
      `,
      hint: 'First row: scroll divided by the height, rounded down. Last row: the lower edge, rounded up, minus one.' },
    { kind: 'scenario', type: 'choice', id: 'cj-tick-gone', title: 'The ticks disappear',
      instructions: '<p>Each row of a shopping list has <code>var done by remember { mutableStateOf(false) }</code>. You tick the first three, scroll to the end and back, and the ticks are gone. What is the best repair?</p>',
      options: [
        { text: 'Keep the ids of the finished items above the list, and pass each row "done" and "onDone"', why: 'The data survives, the row only shows it. You can also count and save them.' },
        { text: 'Use a Column instead of LazyColumn', why: 'The ticks stay, but every row is built at once. And a rotation still deletes them.' },
        { text: 'Add key = { it.id }', why: 'A key is right anyway, but remember is still lost when a row is taken apart.' },
        { text: 'Switch off recycling', why: 'There is no such switch.' }
      ],
      answer: 0,
      hint: 'What happens to a row that leaves the screen?' },
    { kind: 'scenario', type: 'sort', id: 'cj-list-tool', title: 'Which one do you take?',
      instructions: '<p>Choose the best container or library.</p>',
      buckets: ['Column', 'LazyColumn', 'LazyVerticalGrid', 'HorizontalPager'],
      items: [
        { text: 'Five settings with switches', bucket: 'Column', why: 'Few and fixed.' },
        { text: '800 past orders by month', bucket: 'LazyColumn', why: 'With stickyHeader for the months.' },
        { text: '120 cakes with photos, side by side', bucket: 'LazyVerticalGrid', why: 'GridCells.Adaptive finds the number of columns.' },
        { text: 'Six full-screen photos of one cake', bucket: 'HorizontalPager', why: 'It stops at each page.' },
        { text: 'A chat with thousands of messages', bucket: 'LazyColumn', why: 'With reverseLayout = true it starts at the bottom.' }
      ],
      hint: 'How many are there, and in which direction do they go?' }
  ],
  quiz: [
    { q: 'Why does a LazyColumn with 10,000 rows open quickly?', options: ['It builds only the rows near the screen', 'It draws them in the background', 'It shows only 100'], answer: 0, explain: 'The rest is built while you scroll.' },
    { q: 'What is a good key?', options: ['The id from the database', 'The index', 'The name'], answer: 0, explain: 'Unique, and the same tomorrow.' },
    { q: 'What happens to remember in a row that scrolls away?', options: ['It is lost', 'It is kept for ever', 'It moves to the next row'], answer: 0, explain: 'Keep important values in the data.' },
    { q: 'What does GridCells.Adaptive(160.dp) mean?', options: ['As many columns as fit, each at least 160 dp', '160 columns', 'Tiles 160 dp high'], answer: 0, explain: 'A tablet gets more columns by itself.' },
    { q: 'A LazyColumn inside a Column with verticalScroll:', options: ['Crashes: its height would be infinite', 'Scrolls twice as fast', 'Is the usual way'], answer: 0, explain: 'Make the other content items of the list.' }
  ],
  project: { id: 'cj-lists-project', title: 'The order history', kind: 'decision',
    instructions: '<p>Plan the order history of the bakery app: up to several thousand orders, grouped by month, with search, a swipe to order again, pull to refresh and a small picture. Say which containers, which keys, and what people see in the special cases.</p>',
    prompts: [{ label: 'Containers and keys', rows: 3 }, { label: 'Where does which state live?', rows: 3 }, { label: 'Special cases', rows: 3 }],
    checklist: ['LazyColumn with a sticky header per month.', 'The order number as key, and headers with a key of their own.', 'Search calculates a result and changes nothing.', 'Pictures in thumbnail size with reserved space.', 'Empty, nothing found, no internet: three different texts.'],
    model: '<p>PullToRefreshBox around a LazyColumn. Months come as stickyHeader with the key "2026-12", orders with items and the order number as key. Orders are grouped once when they arrive. The query lives in the screen, the result is calculated from it. The swipe reports onOrderAgain(order.id). Pictures: Coil, 56 dp, a brown square until they arrive. Never ordered: "Your orders will appear here", with a button to the menu. Nothing found: the word that was searched. No internet: the saved orders with a small line "Last updated 9:41". From several thousand on, I would use Paging.</p>',
    hint: 'Headers are rows too. What identifies them?' }
});
