window.LESSONS.push({
  id: 'an-navigation',
  title: 'Navigation: from screen to screen',
  summary: 'Moving through an app with Navigation 3: the back stack is a list that belongs to you, keys describe screens, tabs and the back gesture, sheets and dialogs, list and details side by side on large windows, links from outside, and the older Navigation Compose in existing apps.',
  sections: [
    { heading: 'The problem', html: fm`
Menu, product, basket, payment. Each step forward must have a way back. The back gesture, the arrow at the top and the tab bar should all agree. After a rotation you want to be where you were. And a link in an email should open the right order, with a sensible way back.

Nearly all bugs in navigation come from one question: **who knows where we are?** The answer of Navigation 3 is simple: a list does.` },
    { heading: 'How it works', html: fm`
**1. A key for every screen.** A small class says which screen it is and what it needs to know:

~~~
@Serializable data object MenuKey : NavKey
@Serializable data class ProductKey(val id: Int) : NavKey
@Serializable data object BasketKey : NavKey
~~~

**2. The back stack is a list of keys.** The last one is visible. Forward means add, back means remove:

~~~
val backStack = rememberNavBackStack(MenuKey)
backStack.add(ProductKey(7))       // forward
backStack.removeLastOrNull()       // back
~~~

**3. ‹NavDisplay› shows the last key.** For each kind of key, an ‹entry› says which screen it is:

~~~
NavDisplay(
    backStack = backStack,
    onBack = { backStack.removeLastOrNull() },
    entryProvider = entryProvider {
        entry<MenuKey> { MenuScreen(onOpen = { id -> backStack.add(ProductKey(id)) }) }
        entry<ProductKey> { key -> ProductScreen(key.id) }
        entry<BasketKey> { BasketScreen() }
    }
)
~~~

That is all. The back gesture calls ‹onBack›, with the small preview of the previous screen that Android shows. Because the list is ordinary data, you can print it, test it and change it freely.

**Tabs.** ‹NavigationBar› at the bottom shows three to five main areas. Each tab has **its own list**, so that you find it as you left it. Back on the first screen of a tab goes to the start tab, and from there out of the app.

**Sheets and dialogs** are for a short question on top of the current screen. If a sheet only belongs to one screen, a ‹Boolean› state and ‹ModalBottomSheet› are enough.` },
    { heading: 'Under the hood', html: fm`
**Why ‹@Serializable›?** ‹rememberNavBackStack› saves the list like ‹rememberSaveable›. If Android ends your app in the background, the keys are written down and read again later. So a key contains an **id**, and not a whole product. The product may have changed in the meantime, and the saved list must stay small.

**What do decorators do?** A screen that is covered, but still in the list, is not drawn. Its ‹rememberSaveable› values and its ViewModel should be kept as long as its key is in the list. Two decorators do that:

~~~
entryDecorators = listOf(
    rememberSaveableStateHolderNavEntryDecorator(),   // keeps rememberSaveable (default)
    rememberViewModelStoreNavEntryDecorator()         // one ViewModel per entry
)
~~~

**Large windows.** ‹NavDisplay› can show more than the last entry. A **scene strategy** decides: on a wide window, the list and the details stand side by side. Your keys and screens do not change.

**Links from outside** (deep links). Android finds your app by an entry in the manifest and hands over an address. You translate it into a **list of keys**. Not only the order, but also the screen below it, so that "back" leads somewhere sensible. Follow it in the workflow.` },
    { heading: 'Worked example', html: fm`
A back stack made from a link, and list and details side by side:

~~~
fun keysFor(link: Uri?): List<NavKey> {
    val parts = link?.pathSegments.orEmpty()
    val id = parts.getOrNull(1)?.toIntOrNull()
    return when {
        parts.firstOrNull() == "order" && id != null -> listOf(OrdersKey, OrderKey(id))
        parts.firstOrNull() == "basket" -> listOf(MenuKey, BasketKey)
        else -> listOf(MenuKey)                          // unknown: a safe start
    }
}

@OptIn(ExperimentalMaterial3AdaptiveApi::class)      // still marked experimental: we accept that
@Composable
fun BakeryApp(startLink: Uri?) {
    val backStack = rememberNavBackStack(*keysFor(startLink).toTypedArray())
    val listDetail = rememberListDetailSceneStrategy<NavKey>()

    NavDisplay(
        backStack = backStack,
        onBack = { backStack.removeLastOrNull() },
        sceneStrategies = listOf(listDetail),
        entryDecorators = listOf(
            rememberSaveableStateHolderNavEntryDecorator(),
            rememberViewModelStoreNavEntryDecorator()
        ),
        entryProvider = entryProvider {
            entry<OrdersKey>(metadata = ListDetailSceneStrategy.listPane()) {
                OrdersScreen(onOpen = { id ->
                    backStack.removeAll { it is OrderKey }     // on a wide window: replace, do not pile up
                    backStack.add(OrderKey(id))
                })
            }
            entry<OrderKey>(metadata = ListDetailSceneStrategy.detailPane()) { key ->
                OrderScreen(key.id)
            }
            entry<MenuKey> { MenuScreen(onBasket = { backStack.add(BasketKey) }) }
            entry<BasketKey> { BasketScreen(onDone = { backStack.clear(); backStack.add(MenuKey) }) }
        }
    )
}
~~~

- Everything from outside is checked. An unknown link leads to the menu, not to a crash.
- After the payment, ‹clear()› empties the stack, so nobody gets back to the payment page.
- The screens know nothing about navigation. They report ‹onOpen› and ‹onBasket›.` },
    { heading: 'In real tools', html: fm`
- **Existing apps** often use **Navigation Compose** (Navigation 2): a ‹NavController› with ‹navController.navigate(ProductKey(7))› and a ‹NavHost› with ‹composable<ProductKey> { … }›. It is still maintained. The ideas are the same, but the list belongs to the library, not to you.
- **Try a link:** ‹adb shell am start -d "https://example.com/order/12"› opens it on the emulator. The App Links Assistant (Tools menu) writes the manifest entry.
- **App Links:** a file on your website proves that the address belongs to you. Then Android opens your app without asking.
- **‹NavigationSuiteScaffold›** shows a bar at the bottom on phones and a rail at the side on tablets.` },
    { heading: 'Common mistakes', html: fm`
- **Whole objects in keys.** The saved state gets too large, and the data gets old.
- **Adding twice.** A quick double tap opens two product pages. Use ‹dropUnlessResumed { … }› around the click.
- **One list for all tabs.** Every change of tab then destroys the way back.
- **A back button with its own logic**, while the gesture does something else. Both call the same ‹onBack›.
- **A link that opens a screen without anything below it.** Back closes the app.
- **Trusting a link.** ‹order/12› may be somebody else's order. The server has to check it.` },
    { heading: 'Best practices', html: fm`
- Keys hold ids, screens load the data.
- Screens get functions, not the back stack.
- Three to five tabs, each with its own list.
- Write a test for the function that turns links into keys.` },
    { heading: 'Build it in Android Studio', html: fm`
Optional: build three screens with keys and ‹NavDisplay›. Show ‹backStack.toString()› at the top and watch the list while you go forward and back. Then rotate.` }
  ],
  recap: [
    'The back stack is a list of keys; the last one is on the screen.',
    'Forward adds a key, back removes one.',
    'Keys are serializable and contain ids, not data.',
    'A link becomes a list of keys, so that back leads somewhere.',
    'On wide windows a scene strategy shows list and details together.'
  ],
  exercises: [
    { id: 'cj-link-stack', title: 'From a link to a back stack',
      instructions: '<p>Write <code>stackFor(link)</code> for addresses like <code>https://example.com/order/12</code>. Return a list of strings:</p><ul><li><code>/order/12</code>: <code>[\'orders\', \'order:12\']</code></li><li><code>/menu/7</code>: <code>[\'menu\', \'product:7\']</code></li><li><code>/basket</code>: <code>[\'menu\', \'basket\']</code></li><li>everything else, also other websites and ids that are not whole positive numbers: <code>[\'menu\']</code></li></ul>',
      starter: `function stackFor(link) {
  const parts = link.split('/').slice(3);
  return [parts.join(':')];
}`,
      solution: `function stackFor(link) {
  let url;
  try { url = new URL(link); } catch (e) { return ['menu']; }
  if (url.origin !== 'https://example.com') return ['menu'];
  const parts = url.pathname.split('/').filter(Boolean);
  const id = /^[1-9]\\d*$/.test(parts[1] || '') ? parts[1] : null;
  if (parts.length === 2 && id && parts[0] === 'order') return ['orders', 'order:' + id];
  if (parts.length === 2 && id && parts[0] === 'menu') return ['menu', 'product:' + id];
  if (parts.length === 1 && parts[0] === 'basket') return ['menu', 'basket'];
  return ['menu'];
}`,
      tests: `
        test('an order with the list below', () => assertEqual(stackFor('https://example.com/order/12'), ['orders', 'order:12']));
        test('a product', () => assertEqual(stackFor('https://example.com/menu/7'), ['menu', 'product:7']));
        test('the basket', () => assertEqual(stackFor('https://example.com/basket'), ['menu', 'basket']));
        test('unknown', () => assertEqual(stackFor('https://example.com/admin'), ['menu']));
        test('not a number', () => assertEqual(stackFor('https://example.com/order/12;delete'), ['menu']));
        test('another website', () => assertEqual(stackFor('https://evil.example/order/12'), ['menu']));
        test('no link at all', () => assertEqual(stackFor('hello'), ['menu']));
      `,
      hint: 'new URL(link) does the cutting. Decide first what is allowed; everything else is the menu.' },
    { kind: 'scenario', type: 'sort', id: 'cj-how-to-show', title: 'How do you show it?',
      instructions: '<p>Choose the way to present each thing.</p>',
      buckets: ['New entry on the stack', 'Tab', 'Bottom sheet', 'Dialog'],
      items: [
        { text: 'The details of a cake', bucket: 'New entry on the stack', why: 'One level deeper, with a way back.' },
        { text: 'The main area "Orders"', bucket: 'Tab', why: 'Always reachable, with its own list.' },
        { text: '"Delete this order?"', bucket: 'Dialog', why: 'A short question that needs an answer.' },
        { text: 'Sort and filter the menu', bucket: 'Bottom sheet', why: 'Short, and the menu stays visible.' },
        { text: 'The receipt of an old order', bucket: 'New entry on the stack', why: 'A page of its own, and it can be linked.' }
      ],
      hint: 'A main area, a step deeper, a quick setting, or a question?' },
    { kind: 'scenario', type: 'choice', id: 'cj-back-to-pay', title: 'Paid twice',
      instructions: '<p>After paying, customers see "Thank you". Some swipe back, land on the payment page and pay again. The list is <code>[Menu, Basket, Payment, Thanks]</code>. What do you change?</p>',
      options: [
        { text: 'After the payment, replace the list by [Menu, Thanks]', why: 'Back leads to the menu. The payment page does not exist any more.' },
        { text: 'Switch off the back gesture on the thanks page', why: 'People feel trapped, and accessibility suffers.' },
        { text: 'Show a warning on the payment page', why: 'Better than nothing, but why offer the page at all?' },
        { text: 'Close the app after the payment', why: 'That looks like a crash.' }
      ],
      answer: 0,
      hint: 'The list belongs to you. Which list do you want?' }
  ],
  quiz: [
    { q: 'What is the back stack in Navigation 3?', options: ['A list of keys that your code owns', 'A hidden part of Android', 'A file with screens'], answer: 0, explain: 'You add and remove.' },
    { q: 'What belongs in a key?', options: ['The id that the screen needs', 'The complete product with its photo', 'The composable'], answer: 0, explain: 'The key is saved, so it must be small.' },
    { q: 'Why does each tab have its own list?', options: ['So that you find it as you left it', 'Because Android demands it', 'To save memory'], answer: 0, explain: 'With one list, changing tabs destroys the way back.' },
    { q: 'A link opens an order. What is in the list?', options: ['The order list and the order', 'Only the order', 'All orders'], answer: 0, explain: 'So back leads to the list.' },
    { q: 'What shows list and details side by side on a tablet?', options: ['A scene strategy of NavDisplay', 'A second Activity', 'A larger font'], answer: 0, explain: 'Keys and screens stay the same.' }
  ],
  project: { id: 'cj-nav-project', title: 'The map of the bakery app', kind: 'decision',
    instructions: '<p>Plan the navigation of the bakery app: tabs, keys with their contents, what becomes a sheet or dialog, three links from outside with their lists, and what changes on a tablet.</p>',
    prompts: [{ label: 'Tabs and keys', rows: 4 }, { label: 'Sheets and dialogs', rows: 2 }, { label: 'Links and their lists', rows: 4 }, { label: 'On a tablet', rows: 2 }],
    checklist: ['Three to five tabs, each with its own list.', 'Keys with ids only.', 'Every link has a sensible way back.', 'Unknown links lead to a safe start.', 'After the payment there is no way back to it.', 'List and details side by side on wide windows.'],
    model: '<p>Tabs: Menu, Orders, Account. Keys: MenuKey, ProductKey(id), BasketKey, PaymentKey, OrdersKey, OrderKey(id), AccountKey. Filter is a sheet, "Delete account?" a dialog. Links: /menu/7 gives [Menu, Product 7]; /order/12 gives the tab Orders with [Orders, Order 12]; /basket gives [Menu, Basket]. Anything else: [Menu]. After paying the list is [Menu, Thanks]. On a tablet the bar becomes a rail, and Orders and Order stand side by side; a tap replaces the order instead of adding one.</p>',
    hint: 'Draw the lists, not the screens.' }
});
