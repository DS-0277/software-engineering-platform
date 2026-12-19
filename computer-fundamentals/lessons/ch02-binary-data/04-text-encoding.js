(function () {
  var enc = `function encodeUtf8(text) {
  const bytes = [];
  for (const ch of text) {                    // for...of walks whole characters (code points)
    const c = ch.codePointAt(0);
    if (c < 0x80) bytes.push(c);              // 1 byte: 0xxxxxxx
    else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63));                    // 2 bytes
    else if (c < 0x10000) bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));   // 3 bytes
    else bytes.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); // 4 bytes
  }
  return bytes;
}`;

  window.LESSONS.push({
    id: 'text-encoding',
    title: 'Text: ASCII, Unicode and UTF-8',
    summary: 'How letters become numbers. The ASCII table and its clever layout, Unicode\'s one number for every character in every language (and emoji), UTF-8 and how it stores those numbers in 1 to 4 bytes, and the bugs you get when encodings go wrong.',
    sections: [
      {
        heading: 'Characters are numbers',
        html: `
          <p>A computer cannot store a letter, only bits. So text works by agreement: give every character a number, and store the numbers. The agreement is called a <b>character set</b> (which number means which character) plus an <b>encoding</b> (how those numbers are turned into bytes).</p>
          <p>Every program that reads the text must use the same agreement as the program that wrote it. When they disagree, you get garbage on screen, as you will see at the end of this lesson.</p>`
      },
      {
        heading: 'ASCII',
        html: `
          <p><b>ASCII</b> (1963) was the first widely shared agreement. It uses 7 bits, so it has 128 codes:</p>
          <ul>
            <li>0 to 31: invisible <b>control codes</b>, such as 10 (new line) and 9 (tab).</li>
            <li>32: space. 48 to 57: the digits <b>0 to 9</b>.</li>
            <li>65 to 90: <b>A to Z</b>. 97 to 122: <b>a to z</b>.</li>
          </ul>
          <p>The layout is clever. Lowercase letters are exactly <b>32</b> above uppercase (one bit different), so changing case is flipping one bit. The digit "7" is code 55, so its value is <code>55 − 48 = 7</code>. And because letters are in order, sorting by code sorts alphabetically (but all capitals come before all lowercase: "Zebra" sorts before "apple").</p>
          <p>The big problem: ASCII only covers English. No é, ñ, ü, no Greek, Arabic, Chinese, Khmer, or emoji. In the 1980s and 1990s every region invented its own 8-bit extension, and they all clashed.</p>`,
        examples: [
          {
            code: `console.log('A'.charCodeAt(0), 'a'.charCodeAt(0), '0'.charCodeAt(0));   // 65 97 48
console.log(String.fromCharCode(72, 105));                                // "Hi"
console.log('7'.charCodeAt(0) - 48);                                      // the digit's value
console.log(('A'.charCodeAt(0) | 32).toString(2), (65).toString(2));       // one bit apart`
          }
        ]
      },
      {
        heading: 'Unicode: one number for every character',
        html: `
          <p><b>Unicode</b> (from 1991) gives every character in every writing system its own number, called a <b>code point</b>, written like <code>U+0041</code> (in hex). It now covers over 150,000 characters in more than 160 scripts:</p>
          <table class="tbl">
            <tr><th>Character</th><th>Code point</th><th>Script</th></tr>
            <tr><td>A</td><td>U+0041</td><td>Latin (same numbers as ASCII)</td></tr>
            <tr><td>é</td><td>U+00E9</td><td>Latin with an accent</td></tr>
            <tr><td>Ω</td><td>U+03A9</td><td>Greek</td></tr>
            <tr><td>ក</td><td>U+1780</td><td>Khmer</td></tr>
            <tr><td>中</td><td>U+4E2D</td><td>Chinese</td></tr>
            <tr><td>€</td><td>U+20AC</td><td>currency symbol</td></tr>
            <tr><td>😀</td><td>U+1F600</td><td>emoji</td></tr>
          </table>
          <p>Unicode says <i>which number</i>. It does not say how to store it in bytes. That is the job of an encoding, and the one that won is UTF-8.</p>`
      },
      {
        heading: 'UTF-8',
        html: `
          <p><b>UTF-8</b> stores each code point in <b>1 to 4 bytes</b>. Small numbers take few bytes:</p>
          <pre class="code-block">code points          bytes   pattern
U+0000 to U+007F       1     0xxxxxxx
U+0080 to U+07FF       2     110xxxxx 10xxxxxx
U+0800 to U+FFFF       3     1110xxxx 10xxxxxx 10xxxxxx
U+10000 and above      4     11110xxx 10xxxxxx 10xxxxxx 10xxxxxx</pre>
          <p>The code point's bits are poured into the <code>x</code> slots. This design has three great properties:</p>
          <ul>
            <li><b>ASCII text is already valid UTF-8</b>, byte for byte, so old English files and programs keep working.</li>
            <li>The first bits of each byte say what it is (a single byte, the start of a 2-, 3- or 4-byte character, or a continuation), so a program can always find where characters begin.</li>
            <li>English stays compact (1 byte per letter), while every language is possible.</li>
          </ul>
          <p>Today about 98% of web pages use UTF-8. It is the right default for any file or program you write. Type into the inspector below to see the bytes, and notice how a Khmer letter takes 3 bytes and an emoji takes 4.</p>`,
        examples: [
          {
            code: `for (const ch of ['A', 'é', 'ក', '€', '😀']) {
  const bytes = CF.utf8(ch);
  console.log(ch, 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'),
    bytes.length + ' byte(s):', bytes.map((b) => b.toString(2).padStart(8, '0')).join(' '));
}`
          }
        ]
      },
      {
        heading: 'When encodings go wrong',
        html: `
          <p>Encoding bugs are among the most common in real software:</p>
          <ul>
            <li><b>Mojibake</b> ("character transformation" in Japanese): text written as UTF-8 but read with an older encoding. "café" becomes <code>cafÃ©</code>, because the two bytes of é (C3 A9) are read as two separate characters.</li>
            <li><b>Question marks or boxes:</b> characters the font has no picture for (often shown as □), or that were lost when saving in an encoding that cannot hold them.</li>
            <li><b>Wrong lengths:</b> in JavaScript, Java and C#, <code>"😀".length</code> is 2, because strings are counted in 16-bit units (UTF-16), and characters above U+FFFF need two. Cutting a string in the middle of such a pair breaks the emoji.</li>
            <li><b>"Same" text that is not equal:</b> é can be one code point (U+00E9) or e plus a combining accent (U+0065 U+0301). They look identical but compare as different unless you <i>normalise</i> them.</li>
          </ul>
          <p>Rule of thumb: use UTF-8 everywhere, and say so explicitly (in HTML, <code>&lt;meta charset="UTF-8"&gt;</code>).</p>`,
        examples: [
          {
            code: `const s = 'I ❤️ 😀';
console.log(s.length, [...s].length, CF.utf8(s).length);  // UTF-16 units, characters, UTF-8 bytes
const a = '\\u00e9', b = 'e\\u0301';
console.log(a, b, a === b, a.normalize() === b.normalize());`
          }
        ]
      }
    ],
    mistakes: [
      'Assuming one character is one byte: only for ASCII in UTF-8.',
      'Using string.length to count characters that users see: emoji and some scripts need more than one unit.',
      'Saving a file in one encoding and reading it in another, producing "Ã©" mojibake.',
      'Comparing user-typed text without normalising it first.'
    ],
    recap: [
      'Text is stored as numbers: a character set assigns the numbers, an encoding turns them into bytes.',
      'ASCII has 128 codes: digits 48 to 57, A to Z 65 to 90, a to z 97 to 122.',
      'Unicode gives every character a code point (U+…), for every script and emoji.',
      'UTF-8 stores code points in 1 to 4 bytes and is ASCII-compatible; use it everywhere.',
      'Wrong decoding causes mojibake; JavaScript\'s .length counts UTF-16 units, not characters.'
    ],
    exercises: [
      {
        id: 'te-bytes',
        kind: 'scenario',
        type: 'sort',
        title: 'How many bytes in UTF-8?',
        instructions: '<p>Sort each character by how many bytes it takes in UTF-8.</p>',
        buckets: ['1 byte', '2 bytes', '3 bytes', '4 bytes'],
        items: [
          { text: 'z (U+007A)', bucket: '1 byte', why: 'ASCII range.' },
          { text: '7 (U+0037)', bucket: '1 byte', why: 'ASCII range.' },
          { text: 'ñ (U+00F1)', bucket: '2 bytes', why: 'Between U+0080 and U+07FF.' },
          { text: 'Ω (U+03A9)', bucket: '2 bytes', why: 'Between U+0080 and U+07FF.' },
          { text: 'ក (U+1780)', bucket: '3 bytes', why: 'Between U+0800 and U+FFFF.' },
          { text: '€ (U+20AC)', bucket: '3 bytes', why: 'Between U+0800 and U+FFFF.' },
          { text: '😀 (U+1F600)', bucket: '4 bytes', why: 'Above U+FFFF.' },
          { text: '🚀 (U+1F680)', bucket: '4 bytes', why: 'Above U+FFFF.' }
        ],
        hint: 'Compare the code point with 0x80, 0x800 and 0x10000.'
      },
      {
        id: 'te-moji',
        kind: 'scenario',
        type: 'choice',
        title: 'Café or cafÃ©?',
        instructions: '<p>A shop\'s website shows product names like "CafÃ© au lait" and "CrÃ¨me brÃ»lÃ©e". The names look fine in the database tool. What is the most likely cause?</p>',
        options: [
          { text: 'The font is missing accents', why: 'Missing glyphs show as boxes, not as pairs of other letters.' },
          { text: 'The text is stored as UTF-8 but the page is being read with an older 8-bit encoding', why: 'Yes. Each 2-byte UTF-8 character is shown as two separate characters. Declare UTF-8 in the page.' },
          { text: 'The database is broken', why: 'The names are correct in the database.' },
          { text: 'The keyboard was set wrong', why: 'The data is right; the reading is wrong.' }
        ],
        answer: 1,
        hint: 'One accented letter turned into exactly two characters.'
      },
      {
        id: 'te-code',
        title: 'Shift a letter',
        instructions: `<p>Write <code>toUpper(text)</code> that turns every lowercase ASCII letter (a to z) into uppercase <b>by changing its code</b>, and leaves every other character alone. Do not use <code>toUpperCase</code>. Use <code>charCodeAt</code> and <code>String.fromCharCode</code>.</p>`,
        starter: `function toUpper(text) {
}

console.log(toUpper('Hello, world 42!'));`,
        solution: `function toUpper(text) {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    out += c >= 97 && c <= 122 ? String.fromCharCode(c - 32) : text[i];
  }
  return out;
}

console.log(toUpper('Hello, world 42!'));`,
        tests: `
          test('letters', () => assertEqual(toUpper('hello'), 'HELLO'));
          test('mixed text', () => assertEqual(toUpper('Hello, world 42!'), 'HELLO, WORLD 42!'));
          test('already upper', () => assertEqual(toUpper('ABC'), 'ABC'));
          test('non-ASCII left alone', () => assertEqual(toUpper('café ក'), 'CAFé ក'));
          test('by code, not toUpperCase', () => assert(!/toUpperCase/.test(source), 'change the codes yourself'));
        `,
        hint: 'Lowercase a to z are codes 97 to 122; uppercase is 32 less.'
      }
    ],
    quiz: [
      { q: 'What is the ASCII code of "A"?', options: ['1', '65', '97', '48'], answer: 1, explain: 'A to Z are 65 to 90.' },
      { q: 'What does Unicode define?', options: ['A font', 'A code point for every character in every script', 'A keyboard layout', 'A compression method'], answer: 1, explain: 'Encodings like UTF-8 then store those numbers.' },
      { q: 'How many bytes does "A" take in UTF-8?', options: ['1', '2', '3', '4'], answer: 0, explain: 'ASCII characters are one byte, unchanged.' },
      { q: '"café" shows as "cafÃ©". This is…', options: ['Mojibake: UTF-8 bytes read with the wrong encoding', 'A missing font', 'Compression', 'A virus'], answer: 0, explain: 'é is two bytes in UTF-8.' },
      { q: 'In JavaScript, "😀".length is 2 because…', options: ['Emoji are two characters', 'Strings count 16-bit units, and this emoji needs two', 'A bug in the browser', 'It has a hidden space'], answer: 1, explain: 'Code points above U+FFFF need a surrogate pair.' },
      { q: 'Why did UTF-8 win?', options: ['It is the smallest for Chinese', 'It is ASCII-compatible and can encode every character', 'It uses 4 bytes for everything', 'It was the first encoding'], answer: 1, explain: 'Old English text is already valid UTF-8.' }
    ],
    project: {
      id: 'te-project',
      title: 'Write your own UTF-8 encoder',
      instructions: `<p>Write <code>encodeUtf8(text)</code> that returns an array of byte values (numbers 0 to 255), following the table in the lesson. Walk the string with <code>for (const ch of text)</code> (which gives whole characters, even emoji) and get each code point with <code>ch.codePointAt(0)</code>.</p>
        <p>Bit operators help: <code>c &gt;&gt; 6</code> drops the lowest 6 bits, <code>c &amp; 63</code> keeps only the lowest 6, and <code>0x80 | x</code> sets the top bit (the <code>10xxxxxx</code> pattern). Your result must match the kit's <code>CF.utf8</code>, so you can compare.</p>`,
      starter: `function encodeUtf8(text) {
  const bytes = [];
  for (const ch of text) {
    const c = ch.codePointAt(0);
    // 1, 2, 3 or 4 bytes?
  }
  return bytes;
}

console.log(encodeUtf8('Hé€😀'), CF.utf8('Hé€😀'));`,
      solution: enc + `

console.log(encodeUtf8('Hé€😀'), CF.utf8('Hé€😀'));`,
      tests: `
        test('ASCII is unchanged', () => assertEqual(encodeUtf8('Hi!').join(','), '72,105,33'));
        test('é is C3 A9', () => assertEqual(encodeUtf8('é').join(','), '195,169'));
        test('€ is E2 82 AC', () => assertEqual(encodeUtf8('€').join(','), '226,130,172'));
        test('ក is 3 bytes', () => assertEqual(encodeUtf8('ក').join(','), '225,158,128'));
        test('😀 is F0 9F 98 80', () => assertEqual(encodeUtf8('😀').join(','), '240,159,152,128'));
        test('matches CF.utf8 on mixed text', () => { const t = 'Angkor អង្គរ ✓ 🛕 naïve'; assertEqual(encodeUtf8(t).join(','), CF.utf8(t).join(',')); });
        test('empty string', () => assertEqual(encodeUtf8('').length, 0));
      `,
      hint: 'For 2 bytes: 0xC0 | (c >> 6), then 0x80 | (c & 63). For 3 bytes start with 0xE0 | (c >> 12). For 4, 0xF0 | (c >> 18).'
    }
  });
})();
