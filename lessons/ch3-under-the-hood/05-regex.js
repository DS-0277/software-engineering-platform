window.LESSONS.push({
  id: 'regex',
  title: 'Regular Expressions',
  summary: 'Describe text patterns to search, check, and replace text.',
  sections: [
    {
      heading: 'What is a regular expression?',
      html: `
        <p>A <b>regular expression</b> (regex) is a short pattern that describes text. You write it between slashes: <code>/cat/</code>. You can then ask "does this text match the pattern?" or "swap every match for something else".</p>
        <ul>
          <li><code>pattern.test(text)</code> answers true or false</li>
          <li><code>text.match(pattern)</code> finds matches</li>
          <li><code>text.replace(pattern, new)</code> swaps matches</li>
        </ul>
        <p><b>Flags</b> go after the closing slash: <code>i</code> ignores capital letters, and <code>g</code> means "all matches", not only the first.</p>`,
      examples: [
        {
          code: `console.log(/cat/.test("I love my cat"));      // true
console.log(/cat/.test("I love my CAT"));      // false
console.log(/cat/i.test("I love my CAT"));     // true (i = ignore case)

console.log("a cat, a cat".replace(/cat/, "dog"));    // only the first
console.log("a cat, a cat".replace(/cat/g, "dog"));   // all of them`
        }
      ]
    },
    {
      heading: 'Building blocks',
      html: `
        <p>Special symbols let one pattern match many texts:</p>
        <ul>
          <li><code>\\d</code> a digit, <code>\\w</code> a letter/digit/underscore, <code>\\s</code> a space-like character, <code>.</code> any character</li>
          <li><code>[abc]</code> one of a, b, or c. <code>[a-z]</code> any lowercase letter. <code>[^0-9]</code> anything but a digit.</li>
          <li><code>^</code> start of text, <code>$</code> end of text. Together they mean "the <b>whole</b> text must match".</li>
        </ul>`,
      examples: [
        {
          code: `console.log(/\\d/.test("room 5"));          // true
console.log(/^\\d+$/.test("12345"));        // true  (only digits)
console.log(/^\\d+$/.test("123a"));         // false
console.log(/^[A-Z]/.test("Hello"));       // true  (starts with a capital)
console.log(/colou?r/.test("color"));      // true  (u is optional)`
        }
      ]
    },
    {
      heading: 'How many times? Quantifiers',
      html: `
        <ul>
          <li><code>?</code> zero or one time</li>
          <li><code>*</code> zero or more, <code>+</code> one or more</li>
          <li><code>{3}</code> exactly 3, <code>{2,4}</code> between 2 and 4, <code>{2,}</code> 2 or more</li>
        </ul>`,
      examples: [
        {
          code: `const phone = /^\\d{3}-\\d{4}$/;
console.log(phone.test("555-1234"));   // true
console.log(phone.test("5551234"));    // false

console.log("a1b22c333".match(/\\d+/g));   // ["1", "22", "333"]
console.log("no digits".match(/\\d+/g));   // null (no matches)`
        }
      ]
    },
    {
      heading: 'Groups: pulling out pieces',
      html: `
        <p>Round brackets <code>( )</code> make a <b>capture group</b>. They let you pull out parts of the match. You can also name them with <code>(?&lt;name&gt;...)</code>. In <code>replace</code>, <code>$1</code>, <code>$2</code> refer to the groups.</p>`,
      examples: [
        {
          code: `const date = /(\\d{4})-(\\d{2})-(\\d{2})/;
const match = "Born on 1815-12-10.".match(date);
console.log(match[0]);   // "1815-12-10" (whole match)
console.log(match[1]);   // "1815"

const named = /(?<year>\\d{4})-(?<month>\\d{2})/;
console.log("2026-11".match(named).groups.month);   // "11"

console.log("2026-11-13".replace(date, "$3/$2/$1"));  // 13/11/2026`
        }
      ]
    },
    {
      heading: 'Useful recipes and a warning',
      html: `
        <p><code>matchAll</code> gives every match with its groups. <code>split</code> also accepts a pattern. Regexes are powerful, but they get hard to read fast. Keep them short, test them, and do not try to fully validate things like email addresses with them: use a simple check and verify by sending a real email.</p>`,
      examples: [
        {
          code: `const text = "Call 555-1234 or 555-9876 today";
for (const m of text.matchAll(/(\\d{3})-(\\d{4})/g)) {
  console.log("found", m[0], "at", m.index);
}

console.log("one, two;three  four".split(/[,; ]+/));
// ["one", "two", "three", "four"]

console.log("camelCaseText".replace(/([A-Z])/g, " $1").toLowerCase());
// "camel case text"`
        }
      ],
      tip: 'To use a special symbol like <code>.</code> or <code>?</code> as a normal character, put a backslash in front: <code>/\\./</code> matches a real dot.'
    }
  ],
  exercises: [
    {
      id: 're-zip',
      title: 'Is it a ZIP code?',
      instructions: `<p>Finish <code>isZip(text)</code>. A ZIP code is <b>exactly 5 digits</b>. Return <code>true</code> or <code>false</code>. Use a regex with <code>^</code> and <code>$</code>.</p>`,
      starter: `function isZip(text) {

}`,
      hint: 'return /^\\d{5}$/.test(text);',
      solution: `function isZip(text) {
  return /^\\d{5}$/.test(text);
}`,
      tests: `
        test('12345 is a ZIP', () => assertEqual(isZip('12345'), true));
        test('too short', () => assertEqual(isZip('1234'), false));
        test('too long', () => assertEqual(isZip('123456'), false));
        test('letters are not allowed', () => assertEqual(isZip('12a45'), false));
        test('extra text around it is not allowed', () => assertEqual(isZip('zip 12345'), false));
      `
    },
    {
      id: 're-numbers',
      title: 'Find all numbers',
      instructions: `<p>Finish <code>findNumbers(text)</code>. Return an <b>array of numbers</b> found in the text (whole numbers only). If there are none, return an empty array. Careful: <code>match</code> gives <code>null</code> when nothing is found.</p>`,
      starter: `function findNumbers(text) {

}`,
      hint: 'const found = text.match(/\\d+/g) ?? []; return found.map(Number);',
      solution: `function findNumbers(text) {
  const found = text.match(/\\d+/g) ?? [];
  return found.map(Number);
}`,
      tests: `
        test('finds numbers', () => assertEqual(findNumbers('a1b22c333'), [1, 22, 333]));
        test('no numbers', () => assertEqual(findNumbers('none here'), []));
        test('result items are numbers', () => assertEqual(typeof findNumbers('7')[0], 'number'));
      `
    },
    {
      id: 're-date',
      title: 'Flip the date',
      instructions: `<p>Finish <code>usDate(text)</code>. The text is a date like <code>"2026-11-13"</code> (year-month-day). Return it as <code>"11/13/2026"</code> (month/day/year) using <code>replace</code> with groups.</p>`,
      starter: `function usDate(text) {

}`,
      hint: 'text.replace(/(\\d{4})-(\\d{2})-(\\d{2})/, "$2/$3/$1")',
      solution: `function usDate(text) {
  return text.replace(/(\\d{4})-(\\d{2})-(\\d{2})/, "$2/$3/$1");
}`,
      tests: `
        test('2026-11-13', () => assertEqual(usDate('2026-11-13'), '11/13/2026'));
        test('1999-01-02', () => assertEqual(usDate('1999-01-02'), '01/02/1999'));
        test('works inside a sentence', () => assertEqual(usDate('Due 2027-03-04!'), 'Due 03/04/2027!'));
      `
    },
    {
      id: 're-hashtags',
      title: 'Collect the hashtags',
      instructions: `<p>Finish <code>hashtags(text)</code>. Return an array of all hashtags in the text, without the <code>#</code> sign and in lowercase. A hashtag is <code>#</code> followed by letters, digits, or underscores. Example: <code>"Love #JavaScript and #Coding_101"</code> gives <code>["javascript", "coding_101"]</code>.</p>`,
      starter: `function hashtags(text) {

}`,
      hint: 'Use matchAll with /#(\\w+)/g, then map each match to m[1].toLowerCase(). Spread the result into an array first: [...text.matchAll(...)]',
      solution: `function hashtags(text) {
  return [...text.matchAll(/#(\\w+)/g)].map((m) => m[1].toLowerCase());
}`,
      tests: `
        test('finds hashtags', () => assertEqual(hashtags('Love #JavaScript and #Coding_101'), ['javascript', 'coding_101']));
        test('none', () => assertEqual(hashtags('no tags here'), []));
        test('a lone # is ignored', () => assertEqual(hashtags('# nothing #ok'), ['ok']));
      `
    }
  ],
  mistakes: [
    'Forgetting <code>^</code> and <code>$</code> when you need the <b>whole</b> text to match. <code>/\\d{5}/</code> also matches "abc12345xyz".',
    'Forgetting the <code>g</code> flag, so only the first match is found or replaced.',
    'Forgetting that <code>match</code> returns <code>null</code> (not an empty array) when nothing is found.',
    'Forgetting to escape special characters: use <code>\\.</code> for a real dot.'
  ],
  recap: [
    'Write patterns between slashes. <code>test</code> checks, <code>match</code>/<code>matchAll</code> find, <code>replace</code> swaps, <code>split</code> cuts.',
    'Building blocks: <code>\\d \\w \\s . [abc] ^ $</code>. Quantifiers: <code>? * + {n,m}</code>.',
    'Groups <code>( )</code> pull out parts. Flags: <code>g</code> (all) and <code>i</code> (ignore case).'
  ],
  quiz: [
    {
      q: 'Which pattern matches a text made of <b>only digits</b>?',
      options: ['/\\d/', '/^\\d+$/', '/\\d+/g', '/[a-z]+/'],
      answer: 1,
      explain: '^ and $ force the match to cover the whole text, and \\d+ means one or more digits.'
    },
    {
      q: 'What does the <code>g</code> flag do?',
      options: ['Ignores capital letters', 'Finds all matches, not just the first', 'Makes the pattern greedy', 'Groups the results'],
      answer: 1,
      explain: 'g means "global": every match is used instead of stopping at the first one.'
    },
    {
      q: 'What does <code>"abc".match(/\\d+/)</code> return?',
      options: ['[]', '""', 'null', 'false'],
      answer: 2,
      explain: 'When there is no match, match returns null, so check for that before using the result.'
    },
    {
      q: 'In a replacement text, what does <code>$1</code> mean?',
      options: ['The first character', 'The text matched by the first group', 'The number 1', 'The first match'],
      answer: 1,
      explain: '$1 is replaced with whatever the first set of round brackets captured.'
    }
  ],
  project: {
    id: 'regex-project',
    title: 'Project: Text cleaner and validator',
    instructions: `<p>Build four tools that real apps use all the time.</p>
      <ol>
        <li><code>isStrongPassword(pw)</code>: true only if it has at least 8 characters, at least one lowercase letter, one capital letter, and one digit.</li>
        <li><code>normalizePhone(text)</code>: strip everything that is not a digit; if exactly 10 digits remain return them formatted as <code>"(555) 123-4567"</code>, otherwise return <code>null</code>.</li>
        <li><code>extractEmails(text)</code>: return all simple emails found (letters, digits, dots, underscores or dashes, then <code>@</code>, then a domain with a dot, like <code>ada@math.org</code>), lowercased.</li>
        <li><code>toKebabCase(text)</code>: turn <code>"helloWorldFooBar"</code> or <code>"Hello World foo"</code> into <code>"hello-world-foo-bar"</code> / <code>"hello-world-foo"</code>. Capitals mark new words, and spaces or underscores become single dashes.</li>
      </ol>`,
    starter: `function isStrongPassword(pw) {

}

function normalizePhone(text) {

}

function extractEmails(text) {

}

function toKebabCase(text) {

}`,
    hint: 'isStrongPassword: test /[a-z]/, /[A-Z]/, /\\d/ and the length separately. normalizePhone: text.replace(/\\D/g, "") (\\D means "not a digit"). toKebabCase: put a space before each capital with replace(/([a-z])([A-Z])/g, "$1 $2"), lowercase, then replace(/[\\s_]+/g, "-").',
    solution: `function isStrongPassword(pw) {
  return pw.length >= 8 && /[a-z]/.test(pw) && /[A-Z]/.test(pw) && /\\d/.test(pw);
}

function normalizePhone(text) {
  const digits = text.replace(/\\D/g, "");
  if (digits.length !== 10) return null;
  return "(" + digits.slice(0, 3) + ") " + digits.slice(3, 6) + "-" + digits.slice(6);
}

function extractEmails(text) {
  const found = text.match(/[\\w.-]+@[\\w-]+(\\.[\\w-]+)+/g) ?? [];
  return found.map((e) => e.toLowerCase());
}

function toKebabCase(text) {
  return text
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim()
    .toLowerCase()
    .replace(/[\\s_]+/g, "-");
}`,
    tests: `
      test('strong password', () => assertEqual(isStrongPassword('Abcdef12'), true));
      test('too short', () => assertEqual(isStrongPassword('Abc12'), false));
      test('no capital', () => assertEqual(isStrongPassword('abcdefg1'), false));
      test('no lowercase', () => assertEqual(isStrongPassword('ABCDEFG1'), false));
      test('no digit', () => assertEqual(isStrongPassword('Abcdefgh'), false));
      test('phone with symbols', () => assertEqual(normalizePhone('555.123.4567'), '(555) 123-4567'));
      test('phone with spaces and brackets', () => assertEqual(normalizePhone('(555) 123 4567'), '(555) 123-4567'));
      test('phone with too few digits', () => assertEqual(normalizePhone('123-45'), null));
      test('extracts emails', () => assertEqual(extractEmails('Mail Ada@Math.org or bob.smith@site.co.uk now'), ['ada@math.org', 'bob.smith@site.co.uk']));
      test('no emails', () => assertEqual(extractEmails('nothing here'), []));
      test('kebab from camelCase', () => assertEqual(toKebabCase('helloWorldFooBar'), 'hello-world-foo-bar'));
      test('kebab from words', () => assertEqual(toKebabCase('Hello World foo'), 'hello-world-foo'));
      test('kebab from snake_case', () => assertEqual(toKebabCase('my_var_name'), 'my-var-name'));
    `,
    stretch: [
      'Write <code>toCamelCase(text)</code> that does the reverse.',
      'Make <code>isStrongPassword</code> also require one symbol such as <code>!</code> or <code>@</code>.'
    ]
  }
});
