window.LESSONS.push({
  id: 'text-unicode',
  title: 'Text in Depth: Unicode & Templates',
  summary: 'Why an emoji can have a length of 2, how to count and reverse text safely, compare words from other languages, and build text with tagged templates.',
  sections: [
    {
      heading: 'Characters, code points and code units',
      html: `
        <p>Every character has a number in the <b>Unicode</b> standard, called its <b>code point</b> (written like <code>U+0041</code> for "A"). JavaScript stores strings in <b>UTF-16</b>: most characters fit in one 16-bit <b>code unit</b>, but characters beyond the first 65,536 code points (most emoji, many rare scripts) need <b>two</b> code units, called a surrogate pair.</p>
        <p><code>.length</code>, indexing (<code>str[0]</code>) and <code>slice</code> all count <b>code units</b>, not characters. That is why <code>"😀".length</code> is 2.</p>`,
      examples: [
        {
          code: `console.log("A".length, "é".length, "😀".length);   // 1 1 2
console.log("😀"[0]);                  // half an emoji: a lone surrogate
console.log("A".codePointAt(0));       // 65
console.log("😀".codePointAt(0).toString(16));   // "1f600"
console.log(String.fromCodePoint(0x1f600));       // 😀`
        }
      ]
    },
    {
      heading: 'Iterating by code point',
      html: `
        <p>The <b>iterator</b> of a string walks by code point, so <code>for...of</code>, spread <code>[...str]</code> and <code>Array.from(str)</code> keep emoji whole. Use them whenever you count, reverse or cut text that people type.</p>`,
      examples: [
        {
          code: `const text = "hi😀!";
console.log(text.length);            // 5 code units
console.log([...text].length);       // 4 code points
console.log(text.split("").reverse().join(""));   // broken emoji
console.log([...text].reverse().join(""));        // correct

for (const ch of text) console.log(ch);`
        }
      ]
    },
    {
      heading: 'Grapheme clusters: what people see as one character',
      html: `
        <p>Sometimes several code points combine into one visible character, called a <b>grapheme</b>: flags (two regional letters), skin-tone emoji, family emoji joined with zero-width joiners, or a letter plus an accent mark. Even <code>[...str]</code> splits those. <code>Intl.Segmenter</code> splits text the way a human would.</p>`,
      examples: [
        {
          code: `const family = "👨‍👩‍👧";
const flag = "🇯🇵";
console.log(family.length, [...family].length);   // 8 5
console.log(flag.length, [...flag].length);       // 4 2

const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
console.log([...seg.segment(family)].length);     // 1
console.log([...seg.segment("café🇯🇵")].map((s) => s.segment));`
        }
      ]
    },
    {
      heading: 'Normalizing and comparing text',
      html: `
        <p>The same visible text can be stored in different ways: "é" can be one code point (<code>U+00E9</code>) or "e" plus a combining accent (<code>U+0065 U+0301</code>). They look the same but are not <code>===</code>. Call <code>.normalize()</code> on both before comparing.</p>
        <p>For sorting words, <code>a &lt; b</code> compares code unit numbers, so "Z" comes before "a" and accented letters end up last. Use <code>a.localeCompare(b)</code> or an <code>Intl.Collator</code> for human order.</p>`,
      examples: [
        {
          code: `const one = "caf\\u00e9";
const two = "cafe\\u0301";
console.log(one, two, one === two);                         // café café false
console.log(one.normalize() === two.normalize());           // true

const words = ["zebra", "Apple", "été", "eagle"];
console.log([...words].sort());                             // code order
console.log([...words].sort((a, b) => a.localeCompare(b)));  // human order`
        }
      ]
    },
    {
      heading: 'Tagged templates',
      html: `
        <p>A <b>tag</b> is a function placed right before a template literal: <code>tag\`Hello \${name}\`</code>. It receives the fixed text pieces as an array, and the <code>\${...}</code> values as the other arguments, and can return anything. Tags are used for safe HTML escaping, SQL query builders, translations and styling libraries.</p>
        <p><code>String.raw</code> is a built-in tag that keeps backslashes as they are.</p>`,
      examples: [
        {
          code: `function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}
function html(strings, ...values) {
  return strings.reduce((out, str, i) => out + str + (i < values.length ? escapeHtml(values[i]) : ""), "");
}
const name = "<script>alert(1)</script>";
console.log(html\`<p>Hello, \${name}!</p>\`);
console.log(String.raw\`C:\\new\\folder\`);`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'uni-count',
      title: 'Count characters, not code units',
      instructions: `<p>Write <code>charCount(text)</code> that returns the number of <b>code points</b> in the text, so <code>charCount("hi😀")</code> is 3.</p>`,
      starter: `function charCount(text) {

}`,
      hint: 'return [...text].length;',
      solution: `function charCount(text) {
  return [...text].length;
}`,
      tests: `
        test('plain text', () => assertEqual(charCount('hello'), 5));
        test('with an emoji', () => assertEqual(charCount('hi😀'), 3));
        test('empty', () => assertEqual(charCount(''), 0));
      `
    },
    {
      id: 'uni-truncate',
      title: 'Truncate without breaking emoji',
      instructions: `<p>Write <code>truncate(text, max)</code>: if the text has more than <code>max</code> code points, keep the first <code>max - 1</code> and add <code>"…"</code>. Otherwise return it unchanged. Never cut an emoji in half.</p>`,
      starter: `function truncate(text, max) {

}`,
      hint: 'const chars = [...text]; if (chars.length <= max) return text; return chars.slice(0, max - 1).join("") + "…";',
      solution: `function truncate(text, max) {
  const chars = [...text];
  if (chars.length <= max) return text;
  return chars.slice(0, max - 1).join("") + "…";
}`,
      tests: `
        test('short text is unchanged', () => assertEqual(truncate('hi', 5), 'hi'));
        test('long text is cut', () => assertEqual(truncate('Hello world', 6), 'Hello…'));
        test('emoji are kept whole', () => assertEqual(truncate('😀😀😀😀', 3), '😀😀…'));
      `
    },
    {
      id: 'uni-sort',
      title: 'Sort names like a human',
      instructions: `<p>Write <code>sortNames(names)</code> that returns a <b>new</b> array sorted alphabetically, ignoring upper/lower case and treating accented letters like their plain letter (so "Émile" sorts near "Emma").</p>`,
      starter: `function sortNames(names) {

}`,
      hint: 'return [...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));',
      solution: `function sortNames(names) {
  return [...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
}`,
      tests: `
        test('mixed case and accents', () => assertEqual(sortNames(['zoe', 'Émile', 'adam', 'Emma', 'Bob']), ['adam', 'Bob', 'Émile', 'Emma', 'zoe']));
        test('does not change the input', () => { const n = ['b', 'a']; sortNames(n); assertEqual(n, ['b', 'a']); });
      `
    }
  ],
  mistakes: [
    'Using <code>.length</code> to count what a person typed. Emoji and some scripts count as 2 or more.',
    'Reversing with <code>split("")</code>, which tears emoji apart. Use <code>[...text]</code>.',
    'Comparing user text without <code>.normalize()</code>.',
    'Sorting words with the default <code>sort()</code>, which puts "Zebra" before "apple".'
  ],
  recap: [
    'Strings are UTF-16: <code>.length</code> and indexes count code units.',
    '<code>for...of</code> and <code>[...str]</code> go by code point; <code>Intl.Segmenter</code> goes by visible character.',
    'Normalize before comparing; use <code>localeCompare</code> or <code>Intl.Collator</code> for human sorting.',
    'Tagged templates let a function process the pieces of a template literal (for example, to escape HTML).'
  ],
  project: {
    id: 'uni-project',
    title: 'Project: A username checker',
    instructions: `<p>Write <code>checkUsername(raw)</code> for a sign-up form. It returns <code>{ ok, name, problems }</code>:</p>
      <ul>
        <li><code>name</code>: the input trimmed and normalized with <code>.normalize("NFC")</code>.</li>
        <li><code>problems</code>: an array of messages: <code>"too short"</code> when it has fewer than 3 visible characters (graphemes, use <code>Intl.Segmenter</code>), <code>"too long"</code> when it has more than 12, and <code>"no spaces"</code> when it contains a space.</li>
        <li><code>ok</code>: true when there are no problems.</li>
      </ul>`,
    starter: `function checkUsername(raw) {

}`,
    hint: 'const name = raw.trim().normalize("NFC"); const count = [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(name)].length;',
    solution: `function checkUsername(raw) {
  const name = raw.trim().normalize("NFC");
  const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
  const count = [...seg.segment(name)].length;
  const problems = [];
  if (count < 3) problems.push("too short");
  if (count > 12) problems.push("too long");
  if (name.includes(" ")) problems.push("no spaces");
  return { ok: problems.length === 0, name, problems };
}`,
    tests: `
      test('a good name', () => assertEqual(checkUsername('  ada_99 '), { ok: true, name: 'ada_99', problems: [] }));
      test('too short counts graphemes', () => assertEqual(checkUsername('👨‍👩‍👧x').problems, ['too short']));
      test('emoji names of 3 graphemes are fine', () => assertEqual(checkUsername('🇯🇵🇯🇵🇯🇵').ok, true));
      test('too long and spaces', () => assertEqual(checkUsername('a very long username').problems, ['too long', 'no spaces']));
      test('normalizes accents', () => assertEqual(checkUsername('cafe\\u0301').name, 'caf\\u00e9'));
    `,
    stretch: ['Also reject names that differ from an existing name only by upper/lower case.']
  },
  quiz: [
    { q: 'What is <code>"😀".length</code>?', options: ['1', '2', '4', 'undefined'], answer: 1, explain: 'The emoji takes two UTF-16 code units.' },
    { q: 'Which counts code points?', options: ['str.length', '[...str].length', 'str.split("").length', 'str.size'], answer: 1, explain: 'Spreading uses the string iterator, which goes by code point.' },
    { q: 'Two strings look identical but are not ===. What should you try?', options: ['toUpperCase()', 'normalize()', 'trim()', 'JSON.stringify'], answer: 1, explain: 'They may use different Unicode forms.' },
    { q: 'What does a tag function receive first?', options: ['The finished string', 'An array of the fixed text pieces', 'Only the values', 'The template\'s length'], answer: 1, explain: 'Then the interpolated values as further arguments.' }
  ]
});
