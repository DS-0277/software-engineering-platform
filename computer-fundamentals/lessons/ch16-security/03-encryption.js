(function () {
  window.LESSONS.push({
    id: 'encryption',
    title: 'Encryption and Hashing',
    summary: 'Keeping data secret and proving it unchanged: what encryption is, symmetric keys versus public and private key pairs, how HTTPS combines them, digital signatures, hashing versus encryption, full-disk encryption, and end-to-end encrypted messaging.',
    sections: [
      {
        heading: 'Scrambling with a key',
        html: `
          <p><b>Encryption</b> turns readable data (<b>plaintext</b>) into scrambled data (<b>ciphertext</b>) using a <b>key</b>; <b>decryption</b> turns it back with the right key. Without the key, the ciphertext looks like random noise.</p>
          <p>The oldest example is the <b>Caesar cipher</b>: shift every letter three places (A→D, B→E). It is useless today, since there are only 25 shifts to try. Modern ciphers such as <b>AES</b> use keys of 128 or 256 bits; trying all 2<sup>128</sup> keys would take every computer on Earth far longer than the age of the universe.</p>
          <p>A key rule of cryptography: the method is public, only the key is secret. Security that depends on keeping the method hidden ("security through obscurity") eventually fails.</p>`
      },
      {
        heading: 'Symmetric and public-key encryption',
        html: `
          <table class="tbl">
            <tr><th></th><th>Symmetric</th><th>Public-key (asymmetric)</th></tr>
            <tr><td>Keys</td><td>One shared secret key locks and unlocks</td><td>A <b>key pair</b>: a <b>public key</b> anyone may have, and a <b>private key</b> only the owner keeps</td></tr>
            <tr><td>Analogy</td><td>A house key copied for each person</td><td>A padlock anyone can snap shut (public), only you hold its key (private)</td></tr>
            <tr><td>Speed</td><td>Very fast (AES is built into CPUs, Chapter 4)</td><td>Much slower</td></tr>
            <tr><td>Problem</td><td>How do two strangers agree on the key safely?</td><td>Solves that problem</td></tr>
            <tr><td>Examples</td><td>AES, ChaCha20</td><td>RSA, elliptic-curve (ECDH, ECDSA)</td></tr>
          </table>
          <p>Real systems use both. HTTPS (Chapter 15) uses public-key maths at the start to agree on a fresh symmetric key with a server you have never met, then switches to fast symmetric encryption for the actual data.</p>`
      },
      {
        heading: 'Signatures: proving who and unchanged',
        html: `
          <p>Key pairs also work the other way round. Signing something with your <b>private</b> key produces a <b>digital signature</b> that anyone can check with your <b>public</b> key. A valid signature proves:</p>
          <ul>
            <li>it came from the holder of that private key (<b>authenticity</b>), and</li>
            <li>it has not been changed by a single bit since (<b>integrity</b>).</li>
          </ul>
          <p>Signatures are everywhere: HTTPS certificates are signed by certificate authorities, OS updates and app-store apps are signed by their makers so your computer can refuse tampered ones (Lesson 4), and passkeys (Lesson 2) sign login challenges.</p>`
      },
      {
        heading: 'Hashing is not encryption',
        html: `
          <p>A <b>cryptographic hash</b> (SHA-256, for example) turns any input into a fixed-size fingerprint. It is <b>one-way</b>: there is no key and no way back.</p>
          <ul>
            <li>The same input always gives the same hash.</li>
            <li>Change one letter and the hash changes completely.</li>
            <li>It is practically impossible to find two inputs with the same hash.</li>
          </ul>
          <table class="tbl">
            <tr><th>Use</th><th>Tool</th></tr>
            <tr><td>Keep a message secret, read it later</td><td>Encryption (reversible with the key)</td></tr>
            <tr><td>Check a password without storing it</td><td>Slow salted hash (Lesson 2)</td></tr>
            <tr><td>Check a download is not corrupted or tampered with</td><td>Compare its SHA-256 with the published one</td></tr>
          </table>`
      },
      {
        heading: 'Encryption you already use',
        html: `
          <ul>
            <li><b>Full-disk encryption</b> (FileVault on Mac, BitLocker or Device Encryption on Windows, on by default on modern phones) protects data <b>at rest</b>: a stolen laptop\'s drive is just noise without your login. Keep the recovery key somewhere safe.</li>
            <li><b>HTTPS</b> and Wi-Fi WPA2/WPA3 protect data <b>in transit</b>.</li>
            <li><b>End-to-end encryption</b> (Signal, WhatsApp, iMessage, FaceTime) means only the people in the conversation hold the keys; even the company running the service cannot read messages. Ordinary email and many chat apps are encrypted only on the way to and from the server, which can read them.</li>
          </ul>
          <p>Encryption protects data from people without the key. It does not help if malware runs on your unlocked computer, or if you are tricked into giving the key away.</p>`
      }
    ],
    mistakes: [
      'Calling hashing "encryption": a hash cannot be decrypted.',
      'Inventing your own cipher instead of using well-tested ones.',
      'Losing the disk-encryption recovery key, and with it all the data.',
      'Assuming "encrypted" email or chat means the provider cannot read it; check for end-to-end.',
      'Sharing a private key, which lets others sign and decrypt as you.'
    ],
    recap: [
      'Encryption scrambles data with a key; the method is public, the key secret.',
      'Symmetric: one shared key, fast. Public-key: key pairs, solves key exchange.',
      'HTTPS uses public-key maths to agree a symmetric key, then encrypts with it.',
      'Signatures (private key signs, public key checks) prove origin and integrity.',
      'Hashes are one-way fingerprints; full-disk and end-to-end encryption protect data at rest and in conversation.'
    ],
    exercises: [
      {
        id: 'crypt-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Encrypt, hash or sign?',
        instructions: '<p>Pick the right tool for each job.</p>',
        buckets: ['Encrypt', 'Hash', 'Sign'],
        items: [
          { text: 'Keep a stolen laptop\'s files unreadable', bucket: 'Encrypt', why: 'Full-disk encryption.' },
          { text: 'Store passwords so even the site cannot read them', bucket: 'Hash', why: 'Slow salted hashes.' },
          { text: 'Prove an OS update really came from Apple', bucket: 'Sign', why: 'Checked with Apple\'s public key.' },
          { text: 'Check a 4 GB download was not corrupted', bucket: 'Hash', why: 'Compare SHA-256 values.' },
          { text: 'Send a private message only the recipient can read', bucket: 'Encrypt', why: 'End-to-end encryption.' },
          { text: 'Prove a contract PDF was not changed after you approved it', bucket: 'Sign', why: 'A digital signature.' }
        ],
        hint: 'Secret, fingerprint, or proof of origin?'
      },
      {
        id: 'crypt-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Sending a secret',
        instructions: '<p>Ben wants Ada to send him a secret file that only he can open. They have never met and only talk by email. Which key should Ada use to encrypt it?</p>',
        options: [
          { text: 'Ben\'s public key', why: 'Correct. Anyone can lock with it; only Ben\'s private key unlocks.' },
          { text: 'Ben\'s private key', why: 'Ben must never share that.' },
          { text: 'Ada\'s private key', why: 'That would be signing: anyone with Ada\'s public key could read it.' },
          { text: 'A password sent in the same email', why: 'Whoever reads the email gets both.' }
        ],
        answer: 0,
        hint: 'The padlock anyone can close.'
      },
      {
        id: 'crypt-code',
        title: 'Caesar cipher (and breaking it)',
        instructions: `<p>Write <code>caesar(text, shift)</code> that shifts each letter A–Z and a–z by <code>shift</code> places, wrapping round (keep case; leave other characters alone; negative shifts decrypt). Then write <code>crack(cipher, word)</code> that tries all 26 shifts and returns the shift that decrypts <code>cipher</code> to text containing <code>word</code>, or -1. That brute force is why Caesar is useless.</p>`,
        starter: `function caesar(text, shift) {
}

function crack(cipher, word) {
}

const secret = caesar('Meet at the tea shop', 3);
console.log(secret, crack(secret, 'tea'));`,
        solution: `function caesar(text, shift) {
  const s = ((shift % 26) + 26) % 26;
  return text.replace(/[a-z]/gi, (c) => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode((c.charCodeAt(0) - base + s) % 26 + base);
  });
}

function crack(cipher, word) {
  for (let k = 0; k < 26; k++) {
    if (caesar(cipher, -k).includes(word)) return k;
  }
  return -1;
}

const secret = caesar('Meet at the tea shop', 3);
console.log(secret, crack(secret, 'tea'));`,
        tests: `
          test('encrypt', () => assertEqual(caesar('Meet at the tea shop', 3), 'Phhw dw wkh whd vkrs'));
          test('wrap', () => assertEqual(caesar('xyz XYZ', 3), 'abc ABC'));
          test('decrypt', () => assertEqual(caesar('Phhw', -3), 'Meet'));
          test('others kept', () => assertEqual(caesar('a1, b!', 1), 'b1, c!'));
          test('crack', () => assertEqual(crack(caesar('hello world', 11), 'world'), 11));
          test('no match', () => assertEqual(crack('abc', 'zzzz'), -1));
        `,
        hint: 'Convert each letter to 0 to 25, add the shift, wrap with % 26, convert back.'
      }
    ],
    quiz: [
      { q: 'In public-key encryption, which key do you share?', options: ['The private key', 'The public key', 'Both', 'Neither'], answer: 1, explain: 'The private key never leaves its owner.' },
      { q: 'Why does HTTPS use both kinds of encryption?', options: ['For fun', 'Public-key to agree a key safely, then fast symmetric encryption for the data', 'Browsers require two', 'To use more bandwidth'], answer: 1, explain: 'Best of both.' },
      { q: 'A hash differs from encryption because…', options: ['It is reversible', 'It is one-way: there is no key to get the input back', 'It is slower', 'It needs a public key'], answer: 1, explain: 'A fingerprint, not a lock.' },
      { q: 'A digital signature proves…', options: ['The file is small', 'Who signed it and that it has not changed', 'The file is encrypted', 'The file is free of viruses'], answer: 1, explain: 'Signed with the private key, checked with the public key.' },
      { q: 'End-to-end encryption means…', options: ['Encrypted only to the server', 'Only the people in the conversation can read it, not the provider', 'No encryption', 'Encrypted backups only'], answer: 1, explain: 'Signal, WhatsApp, iMessage.' },
      { q: 'Full-disk encryption mainly protects against…', options: ['Phishing', 'Someone reading your data from a lost or stolen device', 'Slow Wi-Fi', 'Spam'], answer: 1, explain: 'Data at rest.' }
    ],
    project: {
      id: 'crypt-project',
      title: 'Detect tampering with a hash',
      instructions: `<p>A file list maps names to contents. The publisher also posts a manifest mapping each name to its hash. Using the toy <code>toyHash</code> in the starter, write <code>verify(files, manifest)</code> returning <code>{ ok, tampered, missing, extra }</code>: names whose hash matches, names whose hash differs, names in the manifest but not in <code>files</code>, and names in <code>files</code> but not in the manifest. Each list sorted A to Z.</p>`,
      starter: `function toyHash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16);
}

function verify(files, manifest) {
}

const files = { 'app.js': 'console.log(1)', 'readme.txt': 'hi' };
const manifest = { 'app.js': toyHash('console.log(1)'), 'readme.txt': toyHash('hello'), 'logo.png': 'abc' };
console.log(verify(files, manifest));`,
      solution: `function toyHash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16);
}

function verify(files, manifest) {
  const ok = [], tampered = [], missing = [], extra = [];
  for (const name of Object.keys(manifest)) {
    if (!(name in files)) missing.push(name);
    else if (toyHash(files[name]) === manifest[name]) ok.push(name);
    else tampered.push(name);
  }
  for (const name of Object.keys(files)) if (!(name in manifest)) extra.push(name);
  return { ok: ok.sort(), tampered: tampered.sort(), missing: missing.sort(), extra: extra.sort() };
}

const files = { 'app.js': 'console.log(1)', 'readme.txt': 'hi' };
const manifest = { 'app.js': toyHash('console.log(1)'), 'readme.txt': toyHash('hello'), 'logo.png': 'abc' };
console.log(verify(files, manifest));`,
      tests: `
        const files = { 'app.js': 'console.log(1)', 'readme.txt': 'hi', 'evil.js': 'x' };
        const manifest = { 'app.js': toyHash('console.log(1)'), 'readme.txt': toyHash('hello'), 'logo.png': 'abc' };
        const r = verify(files, manifest);
        test('ok', () => assertEqual(r.ok.join(','), 'app.js'));
        test('tampered', () => assertEqual(r.tampered.join(','), 'readme.txt'));
        test('missing', () => assertEqual(r.missing.join(','), 'logo.png'));
        test('extra', () => assertEqual(r.extra.join(','), 'evil.js'));
      `,
      hint: 'Walk the manifest to sort names into ok, tampered or missing; then walk the files for extras.'
    }
  });
})();
