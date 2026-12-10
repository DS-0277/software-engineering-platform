window.LESSONS.push({
  id: 'arrays',
  title: 'Arrays',
  summary: 'Keep lists of things, and learn the power tools: push, map, filter, and reduce.',
  sections: [
    {
      heading: 'A list of things',
      html: `
        <p>An <b>array</b> is an ordered list. Each item has a position number called an <b>index</b>, and counting starts at <b>0</b>, not 1.</p>
        <div class="visual">
          <div class="abox"><span class="aindex">0</span><span class="avalue">"apple"</span></div>
          <div class="abox"><span class="aindex">1</span><span class="avalue">"banana"</span></div>
          <div class="abox"><span class="aindex">2</span><span class="avalue">"cherry"</span></div>
        </div>
        <p>Use <code>list[0]</code> to read the first item, and <code>list.length</code> to count items.</p>`,
      examples: [
        {
          code: `const fruits = ["apple", "banana", "cherry"];

console.log(fruits[0]);                    // first item
console.log(fruits.length);                // how many
console.log(fruits[fruits.length - 1]);    // last item

fruits[1] = "blueberry";                   // change an item
console.log(fruits);`
        }
      ]
    },
    {
      heading: 'Adding and removing items',
      html: `
        <ul>
          <li><code>push(x)</code> adds to the <b>end</b>, <code>pop()</code> removes from the end.</li>
          <li><code>unshift(x)</code> adds to the <b>start</b>, <code>shift()</code> removes from the start.</li>
          <li><code>includes(x)</code> asks "is it in the list?", <code>indexOf(x)</code> gives its position (or -1).</li>
        </ul>`,
      examples: [
        {
          code: `const todo = ["wash dishes"];

todo.push("study JavaScript");
todo.unshift("wake up");
console.log(todo);

const last = todo.pop();
console.log(last);

console.log(todo.includes("wake up"));
console.log(todo.indexOf("wash dishes"));`
        }
      ],
      tip: 'A const array can still change its contents (push, pop...). const only stops you from replacing the whole array with a new one.'
    },
    {
      heading: 'Doing something with every item',
      html: `
        <p>You already know <code>for...of</code>. Arrays also have <code>forEach</code>, which takes a function and calls it once for every item.</p>`,
      examples: [
        {
          code: `const pets = ["cat", "dog", "fish"];

pets.forEach((pet, index) => {
  console.log(index + ": " + pet);
});`
        }
      ]
    },
    {
      heading: 'map, filter, and reduce',
      html: `
        <p>These three tools do most of the work in real programs. None of them change the original array.</p>
        <ul>
          <li><b>map</b> makes a <b>new list</b> where every item is changed. Same length.</li>
          <li><b>filter</b> makes a <b>new list</b> with only the items that pass a test.</li>
          <li><b>reduce</b> boils the list down to <b>one value</b> (like a total).</li>
        </ul>`,
      examples: [
        {
          code: `const numbers = [1, 2, 3, 4, 5];

const doubled = numbers.map((n) => n * 2);
const evens = numbers.filter((n) => n % 2 === 0);
const total = numbers.reduce((sum, n) => sum + n, 0);

console.log(doubled);
console.log(evens);
console.log(total);`
        }
      ],
      tip: 'In reduce((sum, n) => sum + n, 0), the 0 at the end is where sum starts. Each round, the function returns the new sum.'
    },
    {
      heading: 'Sorting and finding',
      html: `
        <p><code>sort</code> changes the order. For numbers, always give it a compare function <code>(a, b) =&gt; a - b</code>, otherwise JavaScript sorts them like text. <code>find</code> gives you the <b>first</b> item that passes a test.</p>`,
      examples: [
        {
          code: `const nums = [10, 2, 33, 4];

nums.sort((a, b) => a - b);
console.log(nums);

const firstBig = nums.find((n) => n > 5);
console.log(firstBig);`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'arr-edit',
      title: 'Edit a list',
      instructions: `<p>You start with <code>["apple", "banana"]</code>. Change the array so it becomes <code>["mango", "banana", "cherry"]</code>:</p>
        <ol><li>Add <code>"cherry"</code> to the end.</li><li>Change the first item to <code>"mango"</code>.</li></ol>`,
      starter: `const fruits = ["apple", "banana"];

// your code here
`,
      hint: 'fruits.push("cherry");  and  fruits[0] = "mango";',
      solution: `const fruits = ["apple", "banana"];

fruits.push("cherry");
fruits[0] = "mango";`,
      tests: `
        test('fruits is ["mango", "banana", "cherry"]', () => assertEqual(fruits, ['mango', 'banana', 'cherry']));
      `
    },
    {
      id: 'arr-map',
      title: 'Double everything',
      instructions: `<p>Finish <code>doubleAll(numbers)</code>. It returns a <b>new array</b> where every number is doubled. Use <code>map</code>.</p>`,
      starter: `function doubleAll(numbers) {

}`,
      hint: 'return numbers.map((n) => n * 2);',
      solution: `function doubleAll(numbers) {
  return numbers.map((n) => n * 2);
}`,
      tests: `
        test('doubleAll([1, 2, 3]) is [2, 4, 6]', () => assertEqual(doubleAll([1, 2, 3]), [2, 4, 6]));
        test('doubleAll([]) is []', () => assertEqual(doubleAll([]), []));
        test('does not change the original array', () => {
          const original = [5, 6];
          doubleAll(original);
          assertEqual(original, [5, 6]);
        });
      `
    },
    {
      id: 'arr-filter',
      title: 'Keep the long words',
      instructions: `<p>Finish <code>onlyLong(words)</code>. It returns a new array with only the words that have <b>more than 4 letters</b>. Use <code>filter</code>.</p>`,
      starter: `function onlyLong(words) {

}`,
      hint: 'return words.filter((word) => word.length > 4);',
      solution: `function onlyLong(words) {
  return words.filter((word) => word.length > 4);
}`,
      tests: `
        test('onlyLong(["cat", "house", "tree", "banana"]) is ["house", "banana"]', () =>
          assertEqual(onlyLong(['cat', 'house', 'tree', 'banana']), ['house', 'banana']));
        test('onlyLong(["a", "bb"]) is []', () => assertEqual(onlyLong(['a', 'bb']), []));
        test('onlyLong(["hello"]) is ["hello"]', () => assertEqual(onlyLong(['hello']), ['hello']));
      `
    },
    {
      id: 'arr-reduce',
      title: 'Challenge: the total',
      instructions: `<p>Finish <code>total(numbers)</code>. It returns the sum of all numbers in the array. Try it with <code>reduce</code> (a loop works too!). An empty array should give <code>0</code>.</p>`,
      starter: `function total(numbers) {

}`,
      hint: 'return numbers.reduce((sum, n) => sum + n, 0);',
      solution: `function total(numbers) {
  return numbers.reduce((sum, n) => sum + n, 0);
}`,
      tests: `
        test('total([1, 2, 3, 4]) is 10', () => assertEqual(total([1, 2, 3, 4]), 10));
        test('total([5]) is 5', () => assertEqual(total([5]), 5));
        test('total([]) is 0', () => assertEqual(total([]), 0));
        test('total([-2, 2, 10]) is 10', () => assertEqual(total([-2, 2, 10]), 10));
      `
    }
  ],
  mistakes: [
    'Using <code>list[list.length]</code> for the last item. The last index is <code>list.length - 1</code>.',
    'Forgetting that <code>sort()</code> and <code>push()</code> change the original array. Copy first with <code>list.slice()</code> if you must keep it.',
    'Sorting numbers without a compare function: <code>[10, 2, 33].sort()</code> gives <code>[10, 2, 33]</code> because it sorts as text.'
  ],
  recap: [
    'An array is an ordered list. Indexes start at 0 and <code>length</code> tells you how many items it has.',
    '<code>push</code>/<code>pop</code> work at the end, <code>unshift</code>/<code>shift</code> at the start.',
    '<code>map</code> changes every item, <code>filter</code> keeps some, <code>reduce</code> boils the list down to one value.'
  ],
  project: {
    id: 'arrays-project',
    title: 'Project: Shopping list tool',
    instructions: `<p>Write four small functions to manage a shopping list. They must <b>not change the original array</b>: always return a <b>new</b> one. (<code>list.slice()</code> makes a copy.)</p>
      <ol>
        <li><code>addItem(list, item)</code>: returns a new list with the item added at the end. If the item is already in the list, return a copy of the list unchanged.</li>
        <li><code>removeItem(list, item)</code>: returns a new list without that item.</li>
        <li><code>sortedList(list)</code>: returns a new list in alphabetical order.</li>
        <li><code>summary(list)</code>: returns text like <code>"3 items: apples, bananas, cherries"</code>. For one item use <code>"1 item: milk"</code>. For an empty list return <code>"Your list is empty"</code>. <code>list.join(", ")</code> joins items into one text.</li>
      </ol>`,
    starter: `function addItem(list, item) {
  
}

function removeItem(list, item) {
  
}

function sortedList(list) {
  
}

function summary(list) {
  
}`,
    hint: 'addItem: make a copy with list.slice(), push onto the copy, and return the copy. removeItem: list.filter((x) => x !== item). sortedList: list.slice().sort().',
    solution: `function addItem(list, item) {
  const copy = list.slice();
  if (!copy.includes(item)) {
    copy.push(item);
  }
  return copy;
}

function removeItem(list, item) {
  return list.filter((x) => x !== item);
}

function sortedList(list) {
  return list.slice().sort();
}

function summary(list) {
  if (list.length === 0) return "Your list is empty";
  const word = list.length === 1 ? "item" : "items";
  return list.length + " " + word + ": " + list.join(", ");
}`,
    tests: `
      test('addItem adds to the end', () => assertEqual(addItem(['milk'], 'eggs'), ['milk', 'eggs']));
      test('addItem does not add duplicates', () => assertEqual(addItem(['milk'], 'milk'), ['milk']));
      test('addItem does not change the original', () => { const a = ['milk']; addItem(a, 'eggs'); assertEqual(a, ['milk']); });
      test('removeItem removes it', () => assertEqual(removeItem(['a', 'b', 'c'], 'b'), ['a', 'c']));
      test('removeItem does not change the original', () => { const a = ['a', 'b']; removeItem(a, 'a'); assertEqual(a, ['a', 'b']); });
      test('sortedList is alphabetical', () => assertEqual(sortedList(['pear', 'apple', 'fig']), ['apple', 'fig', 'pear']));
      test('sortedList does not change the original', () => { const a = ['b', 'a']; sortedList(a); assertEqual(a, ['b', 'a']); });
      test('summary of three items', () => assertEqual(summary(['apples', 'bananas', 'cherries']), '3 items: apples, bananas, cherries'));
      test('summary of one item', () => assertEqual(summary(['milk']), '1 item: milk'));
      test('summary of an empty list', () => assertEqual(summary([]), 'Your list is empty'));
    `,
    stretch: [
      'Add <code>moveToTop(list, item)</code> that returns a new list with that item first.',
      'Add <code>countItems(list)</code> that ignores upper/lower case when finding duplicates.'
    ]
  },
  quiz: [
    {
      q: 'What is the index of the <b>first</b> item in an array?',
      options: ['0', '1', '-1', '"first"'],
      answer: 0,
      explain: 'Arrays start counting at 0.'
    },
    {
      q: 'What is <code>a.length</code> after this? <code>const a = [1, 2, 3]; a.push(4);</code>',
      options: ['3', '4', 'An error, because a is const', 'undefined'],
      answer: 1,
      explain: 'push adds an item. const does not stop you from changing what is inside the array.'
    },
    {
      q: 'Which method makes a <b>new array</b> where every item is changed?',
      options: ['filter', 'map', 'reduce', 'push'],
      answer: 1,
      explain: 'map transforms every item. filter keeps some items. reduce makes one value.'
    },
    {
      q: 'What does <code>[1, 2, 3, 4].filter((n) =&gt; n &gt; 2)</code> return?',
      options: ['[1, 2]', '[3, 4]', '[false, false, true, true]', '7'],
      answer: 1,
      explain: 'filter keeps the items where the test is true: 3 and 4.'
    }
  ]
});
