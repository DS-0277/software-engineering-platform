window.LESSONS.push({
  id: 'maps-sets-json',
  title: 'Map, Set & JSON',
  summary: 'Two special collections, plus how to turn data into text and back.',
  sections: [
    {
      heading: 'Set: a list with no duplicates',
      html: `
        <p>A <b>Set</b> stores values and automatically ignores duplicates. It is perfect for "have I seen this before?" questions.</p>
        <ul>
          <li><code>add(v)</code>, <code>has(v)</code>, <code>delete(v)</code>, and the <code>size</code> property</li>
          <li>You can loop over it with <code>for...of</code>, and turn it into an array with <code>[...set]</code></li>
        </ul>`,
      examples: [
        {
          code: `const seen = new Set();
seen.add("apple");
seen.add("pear");
seen.add("apple");        // ignored, already there

console.log(seen.size);        // 2
console.log(seen.has("pear")); // true
console.log([...seen]);        // ["apple", "pear"]

// a quick way to remove duplicates from an array
console.log([...new Set([1, 2, 2, 3, 1])]);   // [1, 2, 3]`
        }
      ]
    },
    {
      heading: 'Map: key and value pairs',
      html: `
        <p>A <b>Map</b> is like an object, but better when you add and remove keys a lot. Keys can be <b>any</b> type (not just text), it remembers insertion order, and it has a built-in <code>size</code>.</p>
        <ul>
          <li><code>set(key, value)</code>, <code>get(key)</code>, <code>has(key)</code>, <code>delete(key)</code></li>
          <li>Loop with <code>for (const [key, value] of map)</code></li>
        </ul>`,
      examples: [
        {
          code: `const stock = new Map();
stock.set("apples", 5);
stock.set("pears", 2);
stock.set("apples", 7);       // replaces the old value

console.log(stock.get("apples"));  // 7
console.log(stock.size);           // 2

for (const [item, count] of stock) {
  console.log(item + ": " + count);
}`
        },
        {
          caption: 'A classic job for a Map: counting how often things appear.',
          code: `const counts = new Map();
for (const letter of "banana") {
  counts.set(letter, (counts.get(letter) ?? 0) + 1);
}
console.log([...counts]);   // [["b",1], ["a",3], ["n",2]]`
        }
      ],
      tip: 'Rule of thumb: use a plain object for fixed "records" (a user with name and age), and a Map for a changing dictionary of lookups.'
    },
    {
      heading: 'JSON: data as text',
      html: `
        <p><b>JSON</b> is a text format for data. It is how programs send data to each other, and how data is stored in files and in the browser. It looks like a JavaScript object, but all keys and text use <b>double quotes</b>.</p>
        <ul>
          <li><code>JSON.stringify(value)</code> turns data into a JSON string.</li>
          <li><code>JSON.parse(text)</code> turns a JSON string back into data (and throws an error if the text is invalid).</li>
        </ul>`,
      examples: [
        {
          code: `const user = { name: "Ada", age: 36, skills: ["math", "code"] };

const text = JSON.stringify(user);
console.log(text);          // {"name":"Ada","age":36,"skills":["math","code"]}
console.log(typeof text);   // "string"

const back = JSON.parse(text);
console.log(back.skills[1]);  // "code"

// third argument adds nice indentation
console.log(JSON.stringify({ a: 1, b: [2, 3] }, null, 2));`
        }
      ]
    },
    {
      heading: 'What JSON cannot hold',
      html: `
        <p>JSON only knows objects, arrays, text, numbers, booleans, and <code>null</code>. Everything else is dropped or changed:</p>
        <ul>
          <li>functions and <code>undefined</code> properties disappear</li>
          <li>a <code>Date</code> becomes a text, and a <code>Map</code> or <code>Set</code> becomes <code>{}</code></li>
        </ul>
        <p>And a quick (but limited) way to deep-copy plain data is <code>JSON.parse(JSON.stringify(x))</code>. Newer JavaScript has <code>structuredClone(x)</code> that does it better.</p>`,
      examples: [
        {
          code: `const data = { id: 1, run() {}, nothing: undefined, when: new Date(0) };
console.log(JSON.stringify(data));   // {"id":1,"when":"1970-01-01T00:00:00.000Z"}

console.log(JSON.stringify(new Map([["a", 1]])));  // {}

try {
  JSON.parse("{ bad json }");
} catch (error) {
  console.log("Invalid JSON!");
}`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'msj-dupes',
      title: 'Any duplicates?',
      instructions: `<p>Finish <code>hasDuplicates(list)</code>. It returns <code>true</code> if any value appears more than once. Use a <code>Set</code>: if the set is smaller than the list, something repeated.</p>`,
      starter: `function hasDuplicates(list) {

}`,
      hint: 'return new Set(list).size !== list.length;',
      solution: `function hasDuplicates(list) {
  return new Set(list).size !== list.length;
}`,
      tests: `
        test('finds a duplicate', () => assertEqual(hasDuplicates([1, 2, 3, 2]), true));
        test('no duplicates', () => assertEqual(hasDuplicates([1, 2, 3]), false));
        test('empty list', () => assertEqual(hasDuplicates([]), false));
        test('works with text', () => assertEqual(hasDuplicates(['a', 'b', 'a']), true));
      `
    },
    {
      id: 'msj-count',
      title: 'Count the words',
      instructions: `<p>Finish <code>wordCounts(words)</code>. Given an array of words, return a <code>Map</code> from each word to how many times it appears.</p>`,
      starter: `function wordCounts(words) {

}`,
      hint: 'Make const counts = new Map(); loop over words; counts.set(word, (counts.get(word) ?? 0) + 1). Return counts.',
      solution: `function wordCounts(words) {
  const counts = new Map();
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}`,
      tests: `
        test('returns a Map', () => assert(wordCounts([]) instanceof Map, 'Return a Map.'));
        test('counts words', () => {
          const m = wordCounts(['a', 'b', 'a', 'c', 'a']);
          assertEqual([m.get('a'), m.get('b'), m.get('c')], [3, 1, 1]);
        });
        test('missing words are not in the Map', () => assertEqual(wordCounts(['x']).has('y'), false));
        test('size is the number of different words', () => assertEqual(wordCounts(['a', 'a', 'b']).size, 2));
      `
    },
    {
      id: 'msj-common',
      title: 'Shared items',
      instructions: `<p>Finish <code>inBoth(a, b)</code>. Return a new array with the values that appear in <b>both</b> arrays, with no duplicates, in the order they appear in <code>a</code>. Hint: turn <code>b</code> into a Set so lookups are quick.</p>`,
      starter: `function inBoth(a, b) {

}`,
      hint: 'const setB = new Set(b); return [...new Set(a)].filter((x) => setB.has(x));',
      solution: `function inBoth(a, b) {
  const setB = new Set(b);
  return [...new Set(a)].filter((x) => setB.has(x));
}`,
      tests: `
        test('finds shared values', () => assertEqual(inBoth([1, 2, 3, 4], [3, 4, 5]), [3, 4]));
        test('no shared values', () => assertEqual(inBoth([1], [2]), []));
        test('no duplicates in the answer', () => assertEqual(inBoth([1, 1, 2], [1, 2, 2]), [1, 2]));
        test('keeps the order of a', () => assertEqual(inBoth(['z', 'a'], ['a', 'z']), ['z', 'a']));
      `
    },
    {
      id: 'msj-roundtrip',
      title: 'Safe JSON reader',
      instructions: `<p>Finish <code>safeParse(text, fallback)</code>. It should return <code>JSON.parse(text)</code>, but if the text is not valid JSON, return <code>fallback</code> instead of crashing. Use <code>try...catch</code>.</p>
        <p class="note">Preview: <code>try { ... } catch (error) { ... }</code> runs the code in <code>try</code>, and if it crashes, jumps to <code>catch</code> instead of stopping your program. Lesson 3.4 teaches errors fully, and the hint shows the shape.</p>`,
      starter: `function safeParse(text, fallback) {

}`,
      hint: 'try { return JSON.parse(text); } catch (error) { return fallback; }',
      solution: `function safeParse(text, fallback) {
  try {
    return JSON.parse(text);
  } catch (error) {
    return fallback;
  }
}`,
      tests: `
        test('parses an object', () => assertEqual(safeParse('{"a":1}', null), { a: 1 }));
        test('parses an array', () => assertEqual(safeParse('[1,2]', null), [1, 2]));
        test('uses the fallback for bad JSON', () => assertEqual(safeParse('{ nope', 'oops'), 'oops'));
        test('uses the fallback for an empty text', () => assertEqual(safeParse('', []), []));
        test('valid null is returned as null', () => assertEqual(safeParse('null', 5), null));
      `
    }
  ],
  mistakes: [
    'Using single quotes in JSON text: <code>{\'a\': 1}</code> is invalid. JSON needs double quotes.',
    'Writing <code>map["key"] = 1</code> on a Map. That sets a normal property. Use <code>map.set("key", 1)</code>.',
    'Calling <code>JSON.parse</code> on user input without <code>try...catch</code>. Bad text throws an error.'
  ],
  recap: [
    '<b>Set</b>: unique values. <code>add</code>, <code>has</code>, <code>delete</code>, <code>size</code>. <code>[...new Set(list)]</code> removes duplicates.',
    '<b>Map</b>: key/value pairs with any type of key. <code>set</code>, <code>get</code>, <code>has</code>, <code>delete</code>, <code>size</code>.',
    '<b>JSON</b>: <code>JSON.stringify</code> makes text, <code>JSON.parse</code> reads it back. Functions, undefined, Maps and Sets do not survive.'
  ],
  quiz: [
    {
      q: 'What is <code>new Set([1, 1, 2]).size</code>?',
      options: ['1', '2', '3', '0'],
      answer: 1,
      explain: 'A Set keeps each value once, so it holds 1 and 2: size 2.'
    },
    {
      q: 'How do you read a value from a Map called <code>m</code> with key <code>"a"</code>?',
      options: ['m.a', 'm["a"]', 'm.get("a")', 'm.read("a")'],
      answer: 2,
      explain: 'Maps use methods: m.get("a"). Brackets and dots would read normal object properties instead.'
    },
    {
      q: 'What does <code>JSON.stringify({ a: undefined, b: 2 })</code> give?',
      options: ['{"a":null,"b":2}', '{"b":2}', '{"a":undefined,"b":2}', 'An error'],
      answer: 1,
      explain: 'Properties whose value is undefined are left out of the JSON text.'
    },
    {
      q: 'Which is valid JSON?',
      options: ["{ name: 'Ada' }", '{ "name": "Ada" }', "{ 'name': 'Ada' }", '{ name = "Ada" }'],
      answer: 1,
      explain: 'JSON needs double quotes around both keys and text.'
    }
  ],
  project: {
    id: 'maps-sets-json-project',
    title: 'Project: Tiny database',
    instructions: `<p>Build a mini save/load system, like the one games use to remember your progress.</p>
      <ol>
        <li><code>save(state)</code>: returns the JSON text for a state object.</li>
        <li><code>load(text)</code>: returns the state from JSON text. If the text is invalid or empty, return a fresh state <code>{ visited: [], notes: {} }</code>.</li>
        <li><code>visit(state, place)</code>: returns a <b>new state</b> where <code>visited</code> has the place added (no duplicates, keep order). Do not change the old state.</li>
        <li><code>topWords(text, n)</code>: use a Map to count words in the text (lowercase, split on spaces) and return an array of the <code>n</code> most common words, most common first. Ties keep the order the words first appeared.</li>
      </ol>`,
    starter: `function save(state) {

}

function load(text) {

}

function visit(state, place) {

}

function topWords(text, n) {

}`,
    hint: 'visit: use new Set([...state.visited, place]) and spread it back to an array. topWords: count with a Map, then [...counts].sort((a, b) => b[1] - a[1]) (sort is stable, so ties keep their order), then map to the word.',
    solution: `function save(state) {
  return JSON.stringify(state);
}

function load(text) {
  try {
    const state = JSON.parse(text);
    if (state && typeof state === "object") return state;
  } catch (error) {
    // fall through to the fresh state
  }
  return { visited: [], notes: {} };
}

function visit(state, place) {
  return { ...state, visited: [...new Set([...state.visited, place])] };
}

function topWords(text, n) {
  const counts = new Map();
  for (const word of text.toLowerCase().split(" ")) {
    if (word === "") continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([word]) => word);
}`,
    tests: `
      test('save makes JSON text', () => assertEqual(save({ a: 1 }), '{"a":1}'));
      test('load reads it back', () => assertEqual(load('{"visited":["x"],"notes":{}}'), { visited: ['x'], notes: {} }));
      test('load gives a fresh state for bad text', () => assertEqual(load('{ broken'), { visited: [], notes: {} }));
      test('load gives a fresh state for empty text', () => assertEqual(load(''), { visited: [], notes: {} }));
      test('save and load round trip', () => { const s = { visited: ['a', 'b'], notes: { a: 'hi' } }; assertEqual(load(save(s)), s); });
      test('visit adds a place', () => assertEqual(visit({ visited: ['a'], notes: {} }, 'b').visited, ['a', 'b']));
      test('visit ignores a place already visited', () => assertEqual(visit({ visited: ['a'], notes: {} }, 'a').visited, ['a']));
      test('visit does not change the old state', () => { const s = { visited: ['a'], notes: {} }; visit(s, 'b'); assertEqual(s.visited, ['a']); });
      test('topWords', () => assertEqual(topWords('the cat and the dog and the bird', 2), ['the', 'and']));
      test('topWords ignores capitals and ties keep first-seen order', () => assertEqual(topWords('B a A b c', 2), ['b', 'a']));
    `,
    stretch: [
      'Make <code>load</code> check that <code>visited</code> is really an array, and fix it if not.',
      'Add <code>forget(state, place)</code> that removes a place.'
    ]
  }
});
