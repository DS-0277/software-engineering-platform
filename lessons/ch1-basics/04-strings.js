window.LESSONS.push({
  id: 'strings',
  title: 'Strings (Text)',
  summary: 'Work with text: join it, slice it, search it, and clean it up.',
  sections: [
    {
      heading: 'What is a string?',
      html: `
        <p>A <b>string</b> is a piece of text inside quotes. You can use single quotes, double quotes, or backticks. They all make the same kind of value.</p>
        <p>Every character has a position called an <b>index</b>, and counting starts at <b>0</b>. The property <code>length</code> tells you how many characters there are.</p>`,
      examples: [
        {
          code: `const word = "JavaScript";

console.log(word.length);    // 10
console.log(word[0]);        // "J" (first letter)
console.log(word[4]);        // "S"
console.log(word[word.length - 1]);  // "t" (last letter)`
        }
      ],
      tip: 'Strings cannot be changed in place. Every string method gives you a <b>new</b> string and leaves the old one alone.'
    },
    {
      heading: 'Joining and templates',
      html: `
        <p>Use <code>+</code> to join strings. A <b>template literal</b> (backticks) is usually nicer: you can put any value inside <code>\${ }</code>, and it can even span many lines.</p>`,
      examples: [
        {
          code: `const name = "Ada";
const age = 36;

console.log("Hi, " + name + "! You are " + age + ".");
console.log(\`Hi, \${name}! Next year you will be \${age + 1}.\`);`
        }
      ]
    },
    {
      heading: 'Changing case and cleaning up',
      html: `
        <p>These methods are used all the time:</p>
        <ul>
          <li><code>toUpperCase()</code> and <code>toLowerCase()</code></li>
          <li><code>trim()</code> removes spaces from both ends</li>
          <li><code>replace(a, b)</code> swaps the first match, <code>replaceAll(a, b)</code> swaps all of them</li>
          <li><code>repeat(n)</code> repeats the text n times, <code>padStart(len, ch)</code> pads the start</li>
        </ul>`,
      examples: [
        {
          code: `const messy = "   Hello World   ";

console.log(messy.trim());                 // "Hello World"
console.log(messy.trim().toUpperCase());   // "HELLO WORLD"
console.log("a-b-c".replaceAll("-", " ")); // "a b c"
console.log("ha".repeat(3));               // "hahaha"
console.log("7".padStart(3, "0"));         // "007"`
        }
      ]
    },
    {
      heading: 'Searching inside text',
      html: `
        <ul>
          <li><code>includes(text)</code>, <code>startsWith(text)</code>, <code>endsWith(text)</code> answer true or false.</li>
          <li><code>indexOf(text)</code> gives the position of the first match, or <code>-1</code> if there is none.</li>
        </ul>`,
      examples: [
        {
          code: `const sentence = "The quick brown fox";

console.log(sentence.includes("quick"));    // true
console.log(sentence.startsWith("The"));    // true
console.log(sentence.endsWith("dog"));      // false
console.log(sentence.indexOf("brown"));     // 10
console.log(sentence.indexOf("cat"));       // -1`
        }
      ]
    },
    {
      heading: 'Cutting, splitting and joining',
      html: `
        <ul>
          <li><code>slice(start, end)</code> copies a piece. The end is <b>not</b> included. Negative numbers count from the back.</li>
          <li><code>split(separator)</code> turns a string into an <b>array</b> of pieces. (An array is a list written in square brackets, like <code>["a", "b"]</code>. Lesson 2.2 teaches arrays.)</li>
          <li><code>array.join(separator)</code> turns an array back into a string.</li>
        </ul>`,
      examples: [
        {
          code: `const text = "JavaScript";

console.log(text.slice(0, 4));    // "Java"
console.log(text.slice(4));       // "Script"
console.log(text.slice(-3));      // "ipt"

const words = "one two three".split(" ");
console.log(words);               // ["one", "two", "three"]
console.log(words.join("-"));     // "one-two-three"`
        },
        {
          caption: 'A classic trick: reverse a string by splitting it into letters.',
          code: `const reversed = "hello".split("").reverse().join("");
console.log(reversed);   // "olleh"`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'str-initials',
      title: 'Initials',
      instructions: `<p>Finish <code>initials(first, last)</code>. It should return the first letter of each name in capitals, like <code>"A.L."</code> for <code>"ada"</code> and <code>"lovelace"</code>.</p>`,
      starter: `function initials(first, last) {

}`,
      hint: 'first[0] is the first letter. Make it big with .toUpperCase(), then join with dots: a + "." + b + ".".',
      solution: `function initials(first, last) {
  return first[0].toUpperCase() + "." + last[0].toUpperCase() + ".";
}`,
      tests: `
        test('initials("ada", "lovelace")', () => assertEqual(initials('ada', 'lovelace'), 'A.L.'));
        test('initials("Grace", "Hopper")', () => assertEqual(initials('Grace', 'Hopper'), 'G.H.'));
      `
    },
    {
      id: 'str-palindrome',
      title: 'Palindrome check',
      instructions: `<p>A <b>palindrome</b> reads the same forwards and backwards, like "level". Finish <code>isPalindrome(text)</code>. Ignore upper/lower case, so "Level" counts too. You can assume there are no spaces.</p>`,
      starter: `function isPalindrome(text) {

}`,
      hint: 'Make a lowercase copy, reverse it with split("").reverse().join(""), and compare the two.',
      solution: `function isPalindrome(text) {
  const lower = text.toLowerCase();
  const reversed = lower.split("").reverse().join("");
  return lower === reversed;
}`,
      tests: `
        test('level', () => assertEqual(isPalindrome('level'), true));
        test('Level (capital L)', () => assertEqual(isPalindrome('Level'), true));
        test('hello', () => assertEqual(isPalindrome('hello'), false));
        test('a', () => assertEqual(isPalindrome('a'), true));
        test('Racecar', () => assertEqual(isPalindrome('Racecar'), true));
      `
    },
    {
      id: 'str-vowels',
      title: 'Count the vowels',
      instructions: `<p>Finish <code>countVowels(text)</code>. Return how many of the letters a, e, i, o, u are in the text (upper or lower case).</p>
        <p class="note">Preview: this one uses <code>for...of</code> and <code>if</code>, which Lessons 1.6 and 1.7 teach properly. The hint shows the shape, so open it if you are stuck, or come back after those lessons.</p>`,
      starter: `function countVowels(text) {

}`,
      hint: 'Loop over text.toLowerCase() with for...of, and count the letters where "aeiou".includes(letter) is true.',
      solution: `function countVowels(text) {
  let count = 0;
  for (const letter of text.toLowerCase()) {
    if ("aeiou".includes(letter)) {
      count++;
    }
  }
  return count;
}`,
      tests: `
        test('hello has 2', () => assertEqual(countVowels('hello'), 2));
        test('JavaScript has 3', () => assertEqual(countVowels('JavaScript'), 3));
        test('AEIOU has 5', () => assertEqual(countVowels('AEIOU'), 5));
        test('rhythm has 0', () => assertEqual(countVowels('rhythm'), 0));
      `
    },
    {
      id: 'str-slug',
      title: 'Make a URL slug',
      instructions: `<p>A <b>slug</b> is the text-only part of a web address. Finish <code>slugify(title)</code>: trim the spaces, make it lowercase, and replace every run of spaces with a single dash. Example: <code>"  Hello Big World "</code> becomes <code>"hello-big-world"</code>.</p>
        <p class="note">Preview: <code>split(" ")</code> gives an array of words, but double spaces leave empty ones. <code>.filter((word) =&gt; word !== "")</code> throws the empty ones away: the little <code>(word) =&gt; ...</code> is a short function that is asked about every item. Lessons 2.1 and 2.2 explain this. The hint shows the full chain.</p>`,
      starter: `function slugify(title) {

}`,
      hint: 'title.trim().toLowerCase().split(" ") gives words (but double spaces make empty words). Use .filter((w) => w !== "") before .join("-").',
      solution: `function slugify(title) {
  return title
    .trim()
    .toLowerCase()
    .split(" ")
    .filter((word) => word !== "")
    .join("-");
}`,
      tests: `
        test('basic', () => assertEqual(slugify('Hello World'), 'hello-world'));
        test('extra spaces at the ends', () => assertEqual(slugify('  Hello Big World '), 'hello-big-world'));
        test('double spaces inside', () => assertEqual(slugify('a  b'), 'a-b'));
        test('one word', () => assertEqual(slugify('JavaScript'), 'javascript'));
      `
    }
  ],
  mistakes: [
    'Expecting a string method to change the original. <code>name.toUpperCase()</code> alone does nothing useful. Save the result: <code>name = name.toUpperCase()</code>.',
    'Forgetting that <code>slice(0, 4)</code> stops <b>before</b> index 4.',
    'Adding a number to a string: <code>"5" + 3</code> gives <code>"53"</code>, not 8.'
  ],
  recap: [
    'A string is text. Positions start at 0, <code>length</code> is the character count.',
    'Template literals use backticks and <code>\${ }</code>.',
    'Useful methods: <code>trim</code>, <code>toUpperCase</code>, <code>includes</code>, <code>indexOf</code>, <code>slice</code>, <code>split</code>, <code>replaceAll</code>, <code>padStart</code>.',
    'Strings never change in place. Methods return new strings.'
  ],
  quiz: [
    {
      q: 'What is <code>"hello".slice(1, 3)</code>?',
      options: ['"he"', '"el"', '"ell"', '"ello"'],
      answer: 1,
      explain: 'Index 1 is "e" and index 2 is "l". The end index 3 is not included, so you get "el".'
    },
    {
      q: 'What does <code>"a,b,c".split(",")</code> return?',
      options: ['"abc"', '["a", "b", "c"]', '["a,b,c"]', '3'],
      answer: 1,
      explain: 'split cuts the string at every comma and gives you an array of the pieces.'
    },
    {
      q: 'What does <code>"Hello".indexOf("z")</code> return?',
      options: ['0', 'undefined', '-1', 'false'],
      answer: 2,
      explain: 'indexOf gives -1 when the text is not found.'
    },
    {
      q: 'What is <code>"5" + 3</code>?',
      options: ['8', '"53"', 'NaN', 'An error'],
      answer: 1,
      explain: 'If one side of + is a string, JavaScript joins them as text instead of adding. The result is "53".'
    }
  ],
  project: {
    id: 'strings-project',
    title: 'Project: Text toolbox',
    instructions: `<p>Build three helpers that tidy up text, like the ones in a word processor.</p>
      <ol>
        <li><code>titleCase(text)</code>: capitalize the first letter of every word and make the rest lowercase. <code>"the qUICK fox"</code> becomes <code>"The Quick Fox"</code>.</li>
        <li><code>wordCount(text)</code>: how many words are in the text. Words are separated by spaces, and extra spaces do not count. An empty text has 0 words.</li>
        <li><code>truncate(text, max)</code>: if the text is longer than <code>max</code> characters, cut it to <code>max</code> characters and add <code>"..."</code> at the end (the dots are extra). Otherwise return it unchanged.</li>
      </ol>
      <p class="note">Preview: <code>titleCase</code> and <code>wordCount</code> work on the array of words you get from <code>split(" ")</code>. Lesson 2.2 teaches arrays, and the hint shows the <code>.map(...)</code> and <code>.filter(...)</code> shapes. <code>truncate</code> needs an <code>if</code> (Lesson 1.6).</p>`,
    starter: `function titleCase(text) {

}

function wordCount(text) {

}

function truncate(text, max) {

}`,
    hint: 'titleCase: split into words, map each word to word[0].toUpperCase() + word.slice(1).toLowerCase(), then join with a space. wordCount: split(" ") and filter out empty pieces.',
    solution: `function titleCase(text) {
  return text
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function wordCount(text) {
  return text.split(" ").filter((word) => word !== "").length;
}

function truncate(text, max) {
  if (text.length <= max) return text;
  return text.slice(0, max) + "...";
}`,
    tests: `
      test('titleCase basic', () => assertEqual(titleCase('hello world'), 'Hello World'));
      test('titleCase fixes mixed case', () => assertEqual(titleCase('the qUICK fox'), 'The Quick Fox'));
      test('titleCase one word', () => assertEqual(titleCase('javascript'), 'Javascript'));
      test('wordCount basic', () => assertEqual(wordCount('one two three'), 3));
      test('wordCount ignores extra spaces', () => assertEqual(wordCount('  one   two '), 2));
      test('wordCount of empty text', () => assertEqual(wordCount(''), 0));
      test('truncate long text', () => assertEqual(truncate('Hello wonderful world', 5), 'Hello...'));
      test('truncate short text is unchanged', () => assertEqual(truncate('Hi', 5), 'Hi'));
      test('truncate at exactly max is unchanged', () => assertEqual(truncate('Hello', 5), 'Hello'));
    `,
    stretch: [
      'Add <code>mostCommonLetter(text)</code> that ignores spaces and capitals.',
      'Make <code>truncate</code> avoid cutting a word in half by cutting at the last space.'
    ]
  }
});
