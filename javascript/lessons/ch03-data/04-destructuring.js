window.LESSONS.push({
  id: 'destructuring',
  title: 'Destructuring, Spread & Rest',
  summary: 'Unpack arrays and objects in one line, and copy or merge them with three dots.',
  sections: [
    {
      heading: 'Unpacking objects',
      html: `
        <p><b>Destructuring</b> means pulling values out of an object or array into variables, in one short line. Instead of this:</p>
        <pre class="inline-pre">const name = user.name;
const age = user.age;</pre>
        <p>you can write <code>const { name, age } = user;</code>. The names inside the curly brackets must match the property names.</p>`,
      examples: [
        {
          code: `const user = { name: "Ada", age: 36, city: "London" };

const { name, age } = user;
console.log(name, age);        // Ada 36

// rename while unpacking, and give a default
const { city: town, country = "UK" } = user;
console.log(town, country);    // London UK`
        }
      ]
    },
    {
      heading: 'Unpacking arrays',
      html: `
        <p>For arrays you use square brackets and the <b>position</b> matters instead of the name. You can skip items with an empty slot, and swap two variables without a helper.</p>`,
      examples: [
        {
          code: `const colors = ["red", "green", "blue"];

const [first, second] = colors;
console.log(first, second);    // red green

const [, , last] = colors;     // skip two
console.log(last);             // blue

let a = 1, b = 2;
[a, b] = [b, a];               // swap!
console.log(a, b);             // 2 1`
        }
      ]
    },
    {
      heading: 'Destructuring in function parameters',
      html: `
        <p>Very common in real code: unpack right in the parameter list. It makes the function say clearly which properties it needs, and lets you add defaults.</p>`,
      examples: [
        {
          code: `function greet({ name, greeting = "Hello" }) {
  return greeting + ", " + name + "!";
}

console.log(greet({ name: "Ada" }));                      // Hello, Ada!
console.log(greet({ name: "Ben", greeting: "Welcome" })); // Welcome, Ben!

for (const [key, value] of Object.entries({ x: 1, y: 2 })) {
  console.log(key, value);
}`
        }
      ]
    },
    {
      heading: 'Spread: three dots that copy and merge',
      html: `
        <p>Written as <code>...</code> <b>before</b> an array or object, <b>spread</b> expands its items into a new one. It makes shallow copies and merges. If two objects share a key, the <b>later one wins</b>.</p>`,
      examples: [
        {
          code: `const a = [1, 2];
const b = [3, 4];
console.log([...a, ...b, 5]);       // [1, 2, 3, 4, 5]

const defaults = { theme: "light", size: 12 };
const mine = { size: 16 };
console.log({ ...defaults, ...mine });  // { theme: "light", size: 16 }

console.log(Math.max(...[3, 9, 4]));    // 9`
        }
      ],
      tip: 'Spread makes a <b>shallow</b> copy: nested objects inside are still shared with the original.'
    },
    {
      heading: 'Rest: collecting the leftovers',
      html: `
        <p>The same three dots in a <b>parameter list</b> or on the left of <code>=</code> do the opposite: they <b>collect</b> the remaining items into an array (or object). It must be the last item.</p>`,
      examples: [
        {
          code: `function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}
console.log(sum(1, 2, 3, 4));   // 10

const [head, ...tail] = [10, 20, 30];
console.log(head, tail);        // 10 [20, 30]

const { id, ...others } = { id: 7, a: 1, b: 2 };
console.log(others);            // { a: 1, b: 2 }`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'ds-swap',
      title: 'Swap the pair',
      instructions: `<p>Finish <code>swap(pair)</code>. It receives an array with two items, like <code>[1, 2]</code>, and returns a <b>new array</b> with them swapped: <code>[2, 1]</code>. Use destructuring.</p>`,
      starter: `function swap(pair) {

}`,
      hint: 'const [a, b] = pair; return [b, a];',
      solution: `function swap(pair) {
  const [a, b] = pair;
  return [b, a];
}`,
      tests: `
        test('swaps numbers', () => assertEqual(swap([1, 2]), [2, 1]));
        test('swaps text', () => assertEqual(swap(['x', 'y']), ['y', 'x']));
        test('does not change the original', () => { const p = [1, 2]; swap(p); assertEqual(p, [1, 2]); });
      `
    },
    {
      id: 'ds-describe',
      title: 'Describe a person',
      instructions: `<p>Finish <code>describe({ name, age, job })</code>. The parameter list already unpacks the object. Return <code>"NAME is AGE and works as JOB"</code>. If <code>job</code> is missing, use <code>"nothing yet"</code> (give it a default value in the parameter list).</p>`,
      starter: `function describe({ name, age, job }) {

}`,
      hint: 'Change the parameter to { name, age, job = "nothing yet" }. Then return name + " is " + age + " and works as " + job.',
      solution: `function describe({ name, age, job = "nothing yet" }) {
  return name + " is " + age + " and works as " + job;
}`,
      tests: `
        test('with a job', () => assertEqual(describe({ name: 'Ada', age: 36, job: 'engineer' }), 'Ada is 36 and works as engineer'));
        test('without a job', () => assertEqual(describe({ name: 'Ben', age: 20 }), 'Ben is 20 and works as nothing yet'));
      `
    },
    {
      id: 'ds-merge',
      title: 'Merge settings',
      instructions: `<p>Finish <code>withDefaults(options)</code>. The defaults are <code>{ color: "blue", size: 10, visible: true }</code>. Return a <b>new object</b> with the defaults, replaced by anything the user passed in <code>options</code>. Use spread.</p>`,
      starter: `function withDefaults(options) {
  const defaults = { color: "blue", size: 10, visible: true };

}`,
      hint: 'return { ...defaults, ...options };',
      solution: `function withDefaults(options) {
  const defaults = { color: "blue", size: 10, visible: true };
  return { ...defaults, ...options };
}`,
      tests: `
        test('empty options give the defaults', () => assertEqual(withDefaults({}), { color: 'blue', size: 10, visible: true }));
        test('options override defaults', () => assertEqual(withDefaults({ size: 20 }), { color: 'blue', size: 20, visible: true }));
        test('extra options are kept', () => assertEqual(withDefaults({ id: 5 }).id, 5));
        test('does not change the options', () => { const o = { size: 1 }; withDefaults(o); assertEqual(o, { size: 1 }); });
      `
    },
    {
      id: 'ds-rest',
      title: 'First and the rest',
      instructions: `<p>Finish <code>splitFirst(list)</code>. Return an object <code>{ first, rest }</code> where <code>first</code> is the first item and <code>rest</code> is an array of all the others. Use rest syntax.</p>`,
      starter: `function splitFirst(list) {

}`,
      hint: 'const [first, ...rest] = list; return { first, rest };',
      solution: `function splitFirst(list) {
  const [first, ...rest] = list;
  return { first, rest };
}`,
      tests: `
        test('splits a list', () => assertEqual(splitFirst([1, 2, 3]), { first: 1, rest: [2, 3] }));
        test('one item', () => assertEqual(splitFirst(['a']), { first: 'a', rest: [] }));
        test('uses rest syntax', () => assert(source.includes('...'), 'Use ...rest in the destructuring.'));
      `
    }
  ],
  mistakes: [
    'Mixing up brackets: use <code>{ }</code> for objects (matching names) and <code>[ ]</code> for arrays (matching positions).',
    'Expecting spread to make a deep copy. Nested objects are still shared.',
    'Putting the rest element anywhere but last: <code>[...a, b]</code> is an error.'
  ],
  recap: [
    '<code>const { a, b } = obj</code> unpacks by name. <code>const [x, y] = arr</code> unpacks by position. Both support defaults.',
    'Spread <code>...x</code> expands items into a new array or object, handy for copies and merges (later values win).',
    'Rest <code>...rest</code> collects what is left, in parameters and in destructuring.'
  ],
  quiz: [
    {
      q: 'What is <code>b</code> after <code>const [a, b] = [10, 20, 30];</code>?',
      options: ['10', '20', '30', '[20, 30]'],
      answer: 1,
      explain: 'Array destructuring goes by position. The second item is 20.'
    },
    {
      q: 'What does <code>{ ...{ a: 1, b: 2 }, ...{ b: 3 } }</code> give?',
      options: ['{ a: 1, b: 2 }', '{ a: 1, b: 3 }', '{ b: 3 }', 'An error'],
      answer: 1,
      explain: 'Properties are copied in order, so the later b (3) replaces the earlier b (2).'
    },
    {
      q: 'In <code>function f(first, ...others)</code>, what is <code>others</code> when you call <code>f(1, 2, 3)</code>?',
      options: ['3', '[2, 3]', '[1, 2, 3]', 'undefined'],
      answer: 1,
      explain: 'The rest parameter collects every argument after the first into an array: [2, 3].'
    },
    {
      q: 'How do you rename a property while destructuring?',
      options: ['const { name as n } = obj', 'const { name: n } = obj', 'const { n = name } = obj', 'const [name: n] = obj'],
      answer: 1,
      explain: 'Use a colon: { name: n } reads the name property and stores it in a variable called n.'
    }
  ],
  project: {
    id: 'destructuring-project',
    title: 'Project: Profile updater',
    instructions: `<p>In real apps you should <b>never edit</b> the old data; you make a new copy with the changes. Write these helpers for profile objects like <code>{ name: "Ada", age: 36, address: { city: "London", zip: "N1" }, tags: ["js"] }</code>:</p>
      <ol>
        <li><code>updateProfile(profile, changes)</code>: new profile with the changes applied.</li>
        <li><code>moveCity(profile, city)</code>: new profile where <code>address.city</code> is changed, but the rest of the address stays. (Spread the address too!)</li>
        <li><code>addTag(profile, tag)</code>: new profile with the tag added to the end of <code>tags</code>.</li>
        <li><code>publicInfo({ name, age, ...rest })</code>: returns <code>{ name, age }</code> only, dropping everything else (do not use <code>delete</code>).</li>
      </ol>`,
    starter: `function updateProfile(profile, changes) {

}

function moveCity(profile, city) {

}

function addTag(profile, tag) {

}

function publicInfo(profile) {

}`,
    hint: 'moveCity: return { ...profile, address: { ...profile.address, city } }. addTag: return { ...profile, tags: [...profile.tags, tag] }.',
    solution: `function updateProfile(profile, changes) {
  return { ...profile, ...changes };
}

function moveCity(profile, city) {
  return { ...profile, address: { ...profile.address, city } };
}

function addTag(profile, tag) {
  return { ...profile, tags: [...profile.tags, tag] };
}

function publicInfo({ name, age }) {
  return { name, age };
}`,
    tests: `
      const make = () => ({ name: 'Ada', age: 36, address: { city: 'London', zip: 'N1' }, tags: ['js'] });
      test('updateProfile changes values', () => assertEqual(updateProfile(make(), { age: 37 }).age, 37));
      test('updateProfile keeps the rest', () => assertEqual(updateProfile(make(), { age: 37 }).name, 'Ada'));
      test('updateProfile does not change the original', () => { const p = make(); updateProfile(p, { age: 99 }); assertEqual(p.age, 36); });
      test('moveCity changes only the city', () => assertEqual(moveCity(make(), 'Paris').address, { city: 'Paris', zip: 'N1' }));
      test('moveCity does not change the original', () => { const p = make(); moveCity(p, 'Rome'); assertEqual(p.address.city, 'London'); });
      test('addTag adds to the end', () => assertEqual(addTag(make(), 'ts').tags, ['js', 'ts']));
      test('addTag does not change the original', () => { const p = make(); addTag(p, 'x'); assertEqual(p.tags, ['js']); });
      test('publicInfo keeps name and age only', () => assertEqual(publicInfo(make()), { name: 'Ada', age: 36 }));
    `,
    stretch: [
      'Add <code>removeTag(profile, tag)</code> that returns a new profile without that tag.',
      'Write <code>mergeProfiles(a, b)</code> that merges two profiles, including their addresses and tags.'
    ]
  }
});
