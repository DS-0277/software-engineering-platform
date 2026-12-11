window.LESSONS.push({
  id: 'binary-data',
  title: 'Binary Data, Bits & BigInt',
  summary: 'Work below the level of numbers and strings: bits and bitwise operators, ArrayBuffer and typed arrays, DataView, the limits of normal numbers, and BigInt for huge integers.',
  sections: [
    {
      heading: 'Bits and binary numbers',
      html: `
        <p>Computers store everything as <b>bits</b> (0 or 1). Eight bits make a <b>byte</b>, which can hold a number from 0 to 255. You can write numbers in other bases in JavaScript: <code>0b1010</code> (binary), <code>0o17</code> (octal), <code>0xff</code> (hex). <code>n.toString(2)</code> shows a number in binary, and <code>parseInt("1010", 2)</code> reads it back.</p>`,
      examples: [
        {
          code: `console.log(0b1010, 0xff, 0o17);         // 10 255 15
console.log((42).toString(2));            // "101010"
console.log((255).toString(16));          // "ff"
console.log(parseInt("101010", 2));       // 42
console.log((5).toString(2).padStart(8, "0"));   // "00000101": one byte`
        }
      ]
    },
    {
      heading: 'Bitwise operators',
      html: `
        <p>Bitwise operators work on the individual bits of 32-bit whole numbers:</p>
        <table class="tbl">
          <tr><th>Operator</th><th>Meaning</th><th>Example</th></tr>
          <tr><td><code>a &amp; b</code></td><td>AND: 1 where both are 1</td><td><code>0b1100 &amp; 0b1010</code> = <code>0b1000</code></td></tr>
          <tr><td><code>a | b</code></td><td>OR: 1 where either is 1</td><td><code>0b1100 | 0b1010</code> = <code>0b1110</code></td></tr>
          <tr><td><code>a ^ b</code></td><td>XOR: 1 where they differ</td><td><code>0b1100 ^ 0b1010</code> = <code>0b0110</code></td></tr>
          <tr><td><code>~a</code></td><td>NOT: flip every bit</td><td><code>~0</code> = <code>-1</code></td></tr>
          <tr><td><code>a &lt;&lt; n</code>, <code>a &gt;&gt; n</code></td><td>shift left / right</td><td><code>1 &lt;&lt; 3</code> = 8</td></tr>
        </table>
        <p>A classic use is <b>flags</b>: pack several yes/no settings into one number, one bit each.</p>`,
      examples: [
        {
          code: `const READ = 1, WRITE = 2, EXECUTE = 4;      // 001, 010, 100

let perms = READ | WRITE;                     // turn bits on: 011
console.log("can write?", (perms & WRITE) !== 0);
console.log("can execute?", (perms & EXECUTE) !== 0);

perms |= EXECUTE;                             // add a flag:    111
perms &= ~WRITE;                              // remove a flag: 101
console.log(perms.toString(2));

console.log(12 % 2 === 0, (12 & 1) === 0);   // two ways to test "even"`
        }
      ]
    },
    {
      heading: 'ArrayBuffer and typed arrays',
      html: `
        <p>An <code>ArrayBuffer</code> is a block of raw bytes. You do not read it directly; you look at it through a <b>typed array</b> view, which says how to interpret the bytes:</p>
        <ul>
          <li><code>Uint8Array</code>: each byte is 0 to 255 (images, files, network data).</li>
          <li><code>Int16Array</code>, <code>Int32Array</code>: signed whole numbers of 2 or 4 bytes.</li>
          <li><code>Float32Array</code>, <code>Float64Array</code>: decimal numbers (graphics, audio, science).</li>
          <li><code>Uint8ClampedArray</code>: like Uint8, but values are clamped to 0-255 instead of wrapping (canvas pixels).</li>
        </ul>
        <p>Typed arrays have a fixed length and one type, which makes them fast and compact. Two views on the same buffer see the same bytes.</p>`,
      examples: [
        {
          code: `const buffer = new ArrayBuffer(8);          // 8 bytes, all zero
const bytes = new Uint8Array(buffer);
const ints = new Uint32Array(buffer);          // the same bytes, read 4 at a time

ints[0] = 258;                                 // 258 = 256 + 2
console.log(bytes);                            // the bytes that make up 258

const wrap = new Uint8Array([250]);
wrap[0] += 10;                                 // wraps around past 255
console.log(wrap[0]);                          // 4
const clamp = new Uint8ClampedArray([250]);
clamp[0] += 10;
console.log(clamp[0]);                         // 255`
        }
      ]
    },
    {
      heading: 'DataView and byte order',
      html: `
        <p>Files and network protocols have exact layouts ("bytes 0-3 are a 32-bit length, then a 16-bit version..."). A <code>DataView</code> reads and writes any type at any byte offset, and lets you choose the <b>byte order</b>: <b>big-endian</b> (most significant byte first, common in network formats) or <b>little-endian</b> (least significant first, how most computers store numbers).</p>`,
      examples: [
        {
          code: `const view = new DataView(new ArrayBuffer(6));
view.setUint16(0, 2025);                 // big-endian by default
view.setUint32(2, 123456, true);         // true = little-endian
console.log(new Uint8Array(view.buffer));
console.log(view.getUint16(0), view.getUint32(2, true));

// Text to bytes and back
const encoded = new TextEncoder().encode("héllo");
console.log(encoded, encoded.length);    // é takes 2 bytes in UTF-8
console.log(new TextDecoder().decode(encoded));`
        }
      ]
    },
    {
      heading: 'Number limits and BigInt',
      html: `
        <p>Normal numbers are 64-bit floats, so whole numbers are exact only up to <code>Number.MAX_SAFE_INTEGER</code> (9,007,199,254,740,991, about 9 quadrillion). Past that, some integers can not be represented and math silently goes wrong.</p>
        <p><b>BigInt</b> stores whole numbers of any size exactly. Write it with an <code>n</code> on the end (<code>10n</code>) or <code>BigInt(value)</code>. Rules: BigInts do not mix with normal numbers in math (convert one side), division drops the remainder, and <code>Math</code> functions do not accept them.</p>`,
      examples: [
        {
          code: `console.log(Number.MAX_SAFE_INTEGER);
console.log(9007199254740992 === 9007199254740993);   // true! precision lost

const big = 9007199254740993n;
console.log(big + 1n);                    // exact
console.log(2n ** 100n);                  // a 31-digit number
console.log(7n / 2n);                     // 3n: no fractions
console.log(Number(10n) + 1, 10n + BigInt(1));
try { console.log(1n + 1); } catch (e) { console.log(e.name + ": " + e.message); }`
        }
      ],
      tip: 'IDs from databases and APIs (like tweet IDs) are often bigger than MAX_SAFE_INTEGER. Keep them as strings or BigInts, never as plain numbers.'
    }
  ],
  exercises: [
    {
      id: 'bin-flags',
      title: 'Permission flags',
      instructions: `<p>With <code>READ = 1</code>, <code>WRITE = 2</code>, <code>DELETE = 4</code>, write <code>has(perms, flag)</code> (true if the flag bit is on), <code>grant(perms, flag)</code> (returns perms with the bit turned on) and <code>revoke(perms, flag)</code> (returns perms with the bit turned off).</p>`,
      starter: `const READ = 1, WRITE = 2, DELETE = 4;

function has(perms, flag) {}
function grant(perms, flag) {}
function revoke(perms, flag) {}`,
      hint: 'has: (perms & flag) !== 0. grant: perms | flag. revoke: perms & ~flag.',
      solution: `const READ = 1, WRITE = 2, DELETE = 4;

function has(perms, flag) { return (perms & flag) !== 0; }
function grant(perms, flag) { return perms | flag; }
function revoke(perms, flag) { return perms & ~flag; }`,
      tests: `
        test('has', () => { assertEqual(has(READ | WRITE, WRITE), true); assertEqual(has(READ, DELETE), false); });
        test('grant', () => { assertEqual(grant(READ, DELETE), 5); assertEqual(grant(5, READ), 5); });
        test('revoke', () => { assertEqual(revoke(7, WRITE), 5); assertEqual(revoke(READ, WRITE), READ); });
      `
    },
    {
      id: 'bin-hex',
      title: 'Bytes to hex',
      instructions: `<p>Write <code>toHex(bytes)</code> that turns a <code>Uint8Array</code> into a lowercase hex string with two characters per byte: <code>toHex(new Uint8Array([0, 15, 255]))</code> → <code>"000fff"</code>.</p>`,
      starter: `function toHex(bytes) {

}`,
      hint: 'return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");',
      solution: `function toHex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}`,
      tests: `
        test('pads single digits', () => assertEqual(toHex(new Uint8Array([0, 15, 255])), '000fff'));
        test('text bytes', () => assertEqual(toHex(new TextEncoder().encode('Hi')), '4869'));
        test('empty', () => assertEqual(toHex(new Uint8Array([])), ''));
      `
    },
    {
      id: 'bin-factorial',
      title: 'Huge factorials',
      instructions: `<p>Write <code>bigFactorial(n)</code> that returns <code>n!</code> as a <b>BigInt</b>, exact for any n. <code>bigFactorial(25)</code> is <code>15511210043330985984000000n</code>.</p>`,
      starter: `function bigFactorial(n) {

}`,
      hint: 'let result = 1n; for (let i = 2n; i <= BigInt(n); i++) result *= i; return result;',
      solution: `function bigFactorial(n) {
  let result = 1n;
  for (let i = 2n; i <= BigInt(n); i++) result *= i;
  return result;
}`,
      tests: `
        test('small', () => assertEqual(bigFactorial(5), 120n));
        test('0! is 1', () => assertEqual(bigFactorial(0), 1n));
        test('25! is exact', () => assertEqual(bigFactorial(25), 15511210043330985984000000n));
      `
    }
  ],
  mistakes: [
    'Using bitwise operators on numbers above 2^31: they are converted to 32-bit integers first.',
    'Writing <code>perms & WRITE === WRITE</code>: <code>===</code> runs first. Add brackets: <code>(perms & WRITE) === WRITE</code>.',
    'Storing big IDs as normal numbers and silently losing digits.',
    'Mixing BigInt and Number in one calculation (a TypeError).'
  ],
  recap: [
    'Write numbers in binary (<code>0b</code>), hex (<code>0x</code>) or octal (<code>0o</code>); convert with <code>toString(base)</code> and <code>parseInt(text, base)</code>.',
    '<code>&amp; | ^ ~ &lt;&lt; &gt;&gt;</code> work on bits; flags pack many booleans in one number.',
    'ArrayBuffer is raw bytes; typed arrays and DataView interpret them.',
    'Numbers are exact up to <code>Number.MAX_SAFE_INTEGER</code>; BigInt is exact for any whole number.'
  ],
  project: {
    id: 'bin-project',
    title: 'Project: A tiny binary file format',
    instructions: `<p>Design a compact format for a game save: <code>{ level, score, lives }</code>. Write <code>encodeSave(save)</code> returning a <code>Uint8Array</code> of exactly 7 bytes:</p>
      <ul>
        <li>byte 0: the version number <code>1</code></li>
        <li>byte 1: <code>level</code> (0-255)</li>
        <li>bytes 2-5: <code>score</code> as an unsigned 32-bit big-endian integer</li>
        <li>byte 6: <code>lives</code> (0-255)</li>
      </ul>
      <p>And <code>decodeSave(bytes)</code> that reads it back into an object, and throws an Error <code>"Unknown version"</code> if byte 0 is not 1.</p>`,
    starter: `function encodeSave(save) {

}

function decodeSave(bytes) {

}`,
    hint: 'const view = new DataView(new ArrayBuffer(7)); view.setUint8(0, 1); view.setUint8(1, save.level); view.setUint32(2, save.score); view.setUint8(6, save.lives); return new Uint8Array(view.buffer);',
    solution: `function encodeSave(save) {
  const view = new DataView(new ArrayBuffer(7));
  view.setUint8(0, 1);
  view.setUint8(1, save.level);
  view.setUint32(2, save.score);
  view.setUint8(6, save.lives);
  return new Uint8Array(view.buffer);
}

function decodeSave(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint8(0) !== 1) throw new Error("Unknown version");
  return { level: view.getUint8(1), score: view.getUint32(2), lives: view.getUint8(6) };
}`,
    tests: `
      test('7 bytes', () => assertEqual(encodeSave({ level: 3, score: 1000, lives: 2 }).length, 7));
      test('exact bytes', () => assertEqual([...encodeSave({ level: 3, score: 258, lives: 2 })], [1, 3, 0, 0, 1, 2, 2]));
      test('round trip', () => assertEqual(decodeSave(encodeSave({ level: 12, score: 4000000000, lives: 9 })), { level: 12, score: 4000000000, lives: 9 }));
      test('rejects other versions', () => assertThrows(() => decodeSave(new Uint8Array([2, 0, 0, 0, 0, 0, 0])), 'Unknown version'));
    `,
    stretch: ['Add a checksum byte (the XOR of all other bytes) and reject corrupted saves.']
  },
  quiz: [
    { q: 'What is <code>0b101</code>?', options: ['101', '5', '3', '7'], answer: 1, explain: '4 + 0 + 1 = 5.' },
    { q: 'What does <code>flags &amp; ~WRITE</code> do?', options: ['Adds WRITE', 'Removes WRITE', 'Checks WRITE', 'Flips every flag'], answer: 1, explain: '~WRITE has every bit on except WRITE.' },
    { q: 'Which typed array clamps values to 0-255?', options: ['Uint8Array', 'Int8Array', 'Uint8ClampedArray', 'Float32Array'], answer: 2, explain: 'Used for canvas pixel data.' },
    { q: 'What is <code>5n / 2n</code>?', options: ['2.5', '2n', '3n', 'An error'], answer: 1, explain: 'BigInt division drops the fraction.' },
    { q: 'Why store database IDs as strings or BigInt?', options: ['They are faster', 'Large IDs can exceed the safe integer range of normal numbers', 'JSON requires it', 'BigInt is shorter'], answer: 1, explain: 'Above 2^53 - 1, numbers lose precision.' }
  ]
});
