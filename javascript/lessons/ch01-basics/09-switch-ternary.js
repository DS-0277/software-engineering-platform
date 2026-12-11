window.LESSONS.push({
  id: 'switch-ternary',
  title: 'switch, the Ternary and Logical Assignment',
  summary: 'More ways to make decisions: switch for many choices, the ternary for quick either/or values, and the short ||=, &&= and ??= operators.',
  sections: [
    {
      heading: 'switch: one value, many choices',
      html: `
        <p>When you compare <b>one value</b> against many possible values, a <code>switch</code> can be easier to read than a long <code>if ... else if</code> chain.</p>
        <ul>
          <li>The value in <code>switch (...)</code> is compared to each <code>case</code> with <code>===</code>.</li>
          <li>When a case matches, the code runs from there <b>until it hits <code>break</code></b>.</li>
          <li><code>default</code> runs when no case matches (like a final <code>else</code>).</li>
        </ul>`,
      examples: [
        {
          code: `const day = "Sat";

switch (day) {
  case "Sat":
  case "Sun":
    console.log("Weekend!");
    break;
  case "Fri":
    console.log("Almost there");
    break;
  default:
    console.log("A work day");
}`
        }
      ],
      tip: 'Stacking cases with no code between them (like "Sat" and "Sun" above) is a neat way to say "either of these".'
    },
    {
      heading: 'The fall-through trap',
      html: `
        <p>Forget a <code>break</code> and JavaScript keeps going into the <b>next case's code</b>, without checking it. This is called <b>fall-through</b>. It is occasionally useful but usually a bug.</p>
        <p>Inside a function you can use <code>return</code> instead of <code>break</code>: it leaves the whole function, so there is nothing to fall into.</p>`,
      examples: [
        {
          caption: 'The missing break makes "small" fall into "medium":',
          code: `const size = "small";

switch (size) {
  case "small":
    console.log("Small cup");
    // oops, no break!
  case "medium":
    console.log("Medium cup");
    break;
  case "large":
    console.log("Large cup");
}`
        },
        {
          caption: 'Using return in a function avoids the problem:',
          code: `function price(size) {
  switch (size) {
    case "small": return 2;
    case "medium": return 3;
    case "large": return 4;
    default: return null;
  }
}
console.log(price("medium"), price("huge"));`
        }
      ]
    },
    {
      heading: 'The ternary operator: an if that gives a value',
      html: `
        <p><code>condition ? valueIfTrue : valueIfFalse</code> is an <b>expression</b>: it produces a value you can store, return or print. Use it for short either/or choices.</p>
        <p>Keep ternaries simple. If you nest them or put long code inside, switch back to a normal <code>if</code>.</p>`,
      examples: [
        {
          code: `const age = 20;
const label = age >= 18 ? "adult" : "child";
console.log(label);

const items = 1;
console.log("You have " + items + " " + (items === 1 ? "item" : "items"));`
        }
      ]
    },
    {
      heading: 'A lookup object instead of a switch',
      html: `
        <p>When every case just picks a value, an <b>object used as a lookup table</b> is often shorter than a switch, and you can add choices without touching the logic.</p>`,
      examples: [
        {
          code: `const PRICES = { small: 2, medium: 3, large: 4 };

function price(size) {
  return PRICES[size] ?? null;   // ?? gives null when the size is unknown
}
console.log(price("large"), price("tiny"));`
        }
      ]
    },
    {
      heading: 'Logical assignment: ||=, &&= and ??=',
      html: `
        <p>These three shortcuts assign only in certain situations:</p>
        <ul>
          <li><code>a ||= b</code> means <code>a = a || b</code>: set it if a is <b>falsy</b>.</li>
          <li><code>a &amp;&amp;= b</code> means <code>a = a &amp;&amp; b</code>: set it only if a is <b>truthy</b>.</li>
          <li><code>a ??= b</code> means set it only if a is <b>null or undefined</b>. This is the safest way to fill in a default, because it keeps <code>0</code> and <code>""</code>.</li>
        </ul>`,
      examples: [
        {
          code: `const settings = { volume: 0, theme: null };

settings.volume ||= 50;   // 0 is falsy, so it is replaced (maybe a bug!)
settings.theme ??= "light";
settings.lang ??= "en";
console.log(settings);

const quiet = { volume: 0 };
quiet.volume ??= 50;       // 0 is kept: ?? only cares about null and undefined
console.log(quiet.volume);`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'sw-grade',
      title: 'Letter to message',
      instructions: `<p>Write <code>gradeMessage(letter)</code> using a <code>switch</code>. Return <code>"Excellent"</code> for "A", <code>"Good"</code> for "B" or "C", <code>"Pass"</code> for "D", and <code>"Unknown grade"</code> for anything else.</p>`,
      starter: `function gradeMessage(letter) {
  switch (letter) {
    // your cases here
  }
}`,
      hint: 'Stack case "B": and case "C": together. Use return in each case, and return "Unknown grade" in default.',
      solution: `function gradeMessage(letter) {
  switch (letter) {
    case "A": return "Excellent";
    case "B":
    case "C": return "Good";
    case "D": return "Pass";
    default: return "Unknown grade";
  }
}`,
      tests: `
        test('A', () => assertEqual(gradeMessage('A'), 'Excellent'));
        test('B and C', () => { assertEqual(gradeMessage('B'), 'Good'); assertEqual(gradeMessage('C'), 'Good'); });
        test('D', () => assertEqual(gradeMessage('D'), 'Pass'));
        test('anything else', () => { assertEqual(gradeMessage('F'), 'Unknown grade'); assertEqual(gradeMessage('a'), 'Unknown grade'); });
        test('uses switch', () => assert(source.includes('switch'), 'Use a switch statement.'));
      `
    },
    {
      id: 'sw-ternary',
      title: 'Plural with a ternary',
      instructions: `<p>Write <code>plural(count, word)</code> that returns e.g. <code>"1 cat"</code> or <code>"3 cats"</code> (and <code>"0 cats"</code>). Use a ternary.</p>`,
      starter: `function plural(count, word) {

}`,
      hint: 'return count + " " + (count === 1 ? word : word + "s");',
      solution: `function plural(count, word) {
  return count + " " + (count === 1 ? word : word + "s");
}`,
      tests: `
        test('1 cat', () => assertEqual(plural(1, 'cat'), '1 cat'));
        test('3 cats', () => assertEqual(plural(3, 'cat'), '3 cats'));
        test('0 dogs', () => assertEqual(plural(0, 'dog'), '0 dogs'));
        test('uses a ternary', () => assert(source.includes('?') && source.includes(':'), 'Use condition ? a : b.'));
      `
    },
    {
      id: 'sw-defaults',
      title: 'Fill in the defaults',
      instructions: `<p>Write <code>withDefaults(options)</code>. It changes the object it is given and returns it: set <code>size</code> to <code>10</code> and <code>color</code> to <code>"black"</code>, but <b>only</b> when they are missing (null or undefined). A size of <code>0</code> or a color of <code>""</code> must be kept.</p>`,
      starter: `function withDefaults(options) {

  return options;
}`,
      hint: 'options.size ??= 10; options.color ??= "black";',
      solution: `function withDefaults(options) {
  options.size ??= 10;
  options.color ??= "black";
  return options;
}`,
      tests: `
        test('fills both when missing', () => assertEqual(withDefaults({}), { size: 10, color: 'black' }));
        test('keeps size 0', () => assertEqual(withDefaults({ size: 0 }).size, 0));
        test('keeps an empty color', () => assertEqual(withDefaults({ color: '' }).color, ''));
        test('replaces null', () => assertEqual(withDefaults({ size: null }).size, 10));
      `
    }
  ],
  mistakes: [
    'Forgetting <code>break</code> in a switch, so the next case runs too.',
    'Expecting <code>switch</code> to use <code>==</code>. It uses <code>===</code>, so <code>case 1</code> does not match <code>"1"</code>.',
    'Nesting ternaries three levels deep. It works, but nobody can read it.',
    'Using <code>||=</code> for defaults when <code>0</code>, <code>false</code> or <code>""</code> are valid values. Use <code>??=</code>.'
  ],
  recap: [
    '<code>switch</code> compares one value with <code>===</code> against many cases. Remember <code>break</code> (or use <code>return</code>).',
    '<code>cond ? a : b</code> is an if/else that gives back a value.',
    'A lookup object can replace a switch that only maps keys to values.',
    '<code>??=</code> sets a default only for null or undefined; <code>||=</code> replaces any falsy value.'
  ],
  project: {
    id: 'sw-project',
    title: 'Project: A tiny command interpreter',
    instructions: `<p>Write <code>runCommands(list)</code>. It starts a counter at 0, runs each command string in the array and returns the final counter. Use a <code>switch</code>.</p>
      <ul>
        <li><code>"inc"</code> adds 1, <code>"dec"</code> subtracts 1, <code>"double"</code> multiplies by 2, <code>"reset"</code> sets it to 0.</li>
        <li><code>"stop"</code> stops processing: ignore every command after it.</li>
        <li>Any other command is ignored (use <code>default</code> for it).</li>
      </ul>`,
    starter: `function runCommands(list) {
  let counter = 0;

  return counter;
}`,
    hint: 'Loop with for...of. Inside, switch (cmd). For "stop", use return counter to leave the function right away.',
    solution: `function runCommands(list) {
  let counter = 0;
  for (const cmd of list) {
    switch (cmd) {
      case "inc": counter++; break;
      case "dec": counter--; break;
      case "double": counter *= 2; break;
      case "reset": counter = 0; break;
      case "stop": return counter;
      default: break;   // unknown: ignore it
    }
  }
  return counter;
}`,
    tests: `
      test('inc, inc, double', () => assertEqual(runCommands(['inc', 'inc', 'double']), 4));
      test('dec below zero', () => assertEqual(runCommands(['dec', 'dec']), -2));
      test('reset', () => assertEqual(runCommands(['inc', 'reset', 'inc']), 1));
      test('stop ignores the rest', () => assertEqual(runCommands(['inc', 'stop', 'inc', 'inc']), 1));
      test('unknown commands are skipped', () => assertEqual(runCommands(['inc', 'jump', 'inc']), 2));
      test('uses switch', () => assert(source.includes('switch'), 'Use a switch.'));
    `,
    stretch: ['Support <code>"add 5"</code> style commands by splitting each string on a space.']
  },
  quiz: [
    { q: 'What happens when a <code>case</code> has no <code>break</code>?', options: ['A syntax error', 'The switch stops', 'The next case\'s code runs too', 'default runs'], answer: 2, explain: 'This is called fall-through.' },
    { q: 'Which comparison does switch use?', options: ['==', '===', '>=', 'It depends'], answer: 1, explain: 'switch uses strict equality, ===.' },
    { q: 'What is <code>5 > 3 ? "yes" : "no"</code>?', options: ['true', '"yes"', '"no"', '5'], answer: 1, explain: 'The condition is true, so the first value is chosen.' },
    { q: 'After <code>let n = 0; n ??= 7;</code>, what is n?', options: ['0', '7', 'null', 'undefined'], answer: 0, explain: '??= only assigns when the value is null or undefined. 0 is kept.' },
    { q: 'After <code>let n = 0; n ||= 7;</code>, what is n?', options: ['0', '7', 'false', 'NaN'], answer: 1, explain: '||= assigns when the value is falsy, and 0 is falsy.' }
  ]
});
