(function () {
  window.LESSONS.push({
    id: 'passwords-and-mfa',
    title: 'Passwords, MFA and Passkeys',
    summary: 'Proving who you are: what makes a password strong (length and randomness), how attackers guess, why sites store salted hashes instead of passwords, password managers, multi-factor authentication, and passkeys that replace passwords altogether.',
    sections: [
      {
        heading: 'How attackers get passwords',
        html: `
          <ul>
            <li><b>Guessing</b>: trying common passwords (123456, password, qwerty) against many accounts.</li>
            <li><b>Credential stuffing</b>: taking email/password pairs leaked from one site and trying them on others. This is why <b>reusing passwords</b> is the biggest everyday risk.</li>
            <li><b>Phishing</b>: tricking you into typing it into a fake page (Lesson 5).</li>
            <li><b>Cracking</b>: after stealing a site\'s password database, trying billions of guesses per second offline against the stored hashes (next section).</li>
          </ul>
          <p>Billions of leaked passwords are traded online. Services like "Have I Been Pwned" let you check whether your email appears in known breaches.</p>`
      },
      {
        heading: 'What makes a password strong',
        html: `
          <p>Strength is about how many guesses an attacker would need. That depends on <b>length</b> and <b>randomness</b>, not on swapping letters for symbols (attackers\' tools try <code>P@ssw0rd</code> early).</p>
          <p>If each character is picked at random from a set of size <i>N</i>, a password of length <i>L</i> has <i>N<sup>L</sup></i> possibilities, or <i>L × log<sub>2</sub>N</i> <b>bits of entropy</b> (Chapter 2\'s bits again):</p>
          <table class="tbl">
            <tr><th>Password style</th><th>Roughly</th></tr>
            <tr><td>8 random lowercase letters</td><td>38 bits: cracked in minutes offline</td></tr>
            <tr><td>12 random letters, digits and symbols</td><td>79 bits: very strong</td></tr>
            <tr><td>4 random common words (<i>correct-horse-battery-staple</i> style)</td><td>~44 to 52 bits, easy to remember</td></tr>
            <tr><td>6 random common words</td><td>~66 to 78 bits</td></tr>
          </table>
          <p>The words must be picked at random, not a song lyric or a phrase about you. Each extra character or word multiplies the attacker\'s work.</p>`
      },
      {
        heading: 'How sites store passwords: salted hashes',
        html: `
          <p>A well-built site never stores your actual password. It stores a <b>hash</b>: the output of a one-way function that is easy to compute and practically impossible to reverse. At login it hashes what you typed and compares.</p>
          <ul>
            <li>A <b>salt</b>, a random value stored per user, is mixed in first, so two people with the same password get different hashes and attackers cannot use precomputed tables.</li>
            <li>Password hashes use deliberately <b>slow</b> functions (bcrypt, scrypt, Argon2) so each guess costs time: fine for one login, painful for a billion guesses.</li>
          </ul>
          <p>If a site can email you your old password, it is storing it wrongly. "Reset password" links are the correct design.</p>`
      },
      {
        heading: 'Password managers and MFA',
        html: `
          <p>Nobody can remember a hundred long random passwords. A <b>password manager</b> (built into Apple, Google and Microsoft accounts and browsers, or apps like Bitwarden and 1Password) generates and remembers a unique one for every site, behind one strong master password. It also refuses to fill in on a fake look-alike site, which quietly blocks many phishing attempts.</p>
          <p><b>Multi-factor authentication</b> (MFA, or 2FA) asks for proof from two different kinds of factor:</p>
          <ul>
            <li>Something you <b>know</b>: a password or PIN.</li>
            <li>Something you <b>have</b>: your phone (an app code or prompt), a security key.</li>
            <li>Something you <b>are</b>: a fingerprint or face.</li>
          </ul>
          <p>With MFA on, a stolen password alone is not enough. Authenticator apps and security keys are stronger than SMS codes, which can be stolen by SIM-swap fraud. Turn MFA on first for email: whoever controls your email can reset everything else.</p>`
      },
      {
        heading: 'Passkeys: no password at all',
        html: `
          <p>A <b>passkey</b> replaces the password with a pair of cryptographic keys (Lesson 3). Your device keeps the <b>private key</b> locked behind your fingerprint, face or PIN; the site only stores the <b>public key</b>.</p>
          <ul>
            <li>At login the site sends a challenge; your device signs it with the private key; the site checks the signature with the public key.</li>
            <li>Nothing secret is ever sent or stored on the server, so a database leak reveals nothing useful.</li>
            <li>The passkey is tied to the real site\'s name, so a phishing site cannot use it.</li>
          </ul>
          <p>Passkeys sync between your devices through your Apple, Google or Microsoft account or password manager. Where a site offers them, they are the most secure and easiest option.</p>`
      }
    ],
    mistakes: [
      'Reusing the same password on several sites.',
      'Thinking P@ssw0rd! is strong because it has symbols.',
      'Using personal facts (pet names, birthdays) that are easy to look up.',
      'Leaving MFA off on email, the key to every reset.',
      'Typing a password into a site reached from an email link.'
    ],
    recap: [
      'Attackers guess, stuff leaked credentials, phish and crack stolen hashes.',
      'Strength comes from length and randomness; measure it in bits of entropy.',
      'Sites should store slow, salted hashes, never passwords.',
      'Password managers give every site a unique password; MFA adds a second factor.',
      'Passkeys use key pairs: nothing secret on the server and phishing-resistant.'
    ],
    exercises: [
      {
        id: 'pass-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which factor?',
        instructions: '<p>Which kind of authentication factor is each?</p>',
        buckets: ['Something you know', 'Something you have', 'Something you are'],
        items: [
          { text: 'A PIN', bucket: 'Something you know', why: 'Memorised.' },
          { text: 'A code from an authenticator app on your phone', bucket: 'Something you have', why: 'Proves you hold the phone.' },
          { text: 'A fingerprint', bucket: 'Something you are', why: 'Biometric.' },
          { text: 'A USB security key', bucket: 'Something you have', why: 'A physical device.' },
          { text: 'The answer to a security question', bucket: 'Something you know', why: 'And often guessable.' },
          { text: 'Face recognition', bucket: 'Something you are', why: 'Biometric.' }
        ],
        hint: 'Memory, object or body?'
      },
      {
        id: 'pass-est',
        kind: 'estimate',
        title: 'Bits of entropy',
        instructions: '<p>A password is 10 characters, each chosen at random from 64 possible characters (64 = 2<sup>6</sup>). How many bits of entropy does it have?</p>',
        answer: 60,
        range: [60, 60],
        unit: 'bits',
        steps: ['Each character: log₂ 64 = 6 bits.', '10 characters × 6 bits = 60 bits.'],
        hint: 'Bits per character × number of characters.'
      },
      {
        id: 'pass-code',
        title: 'Estimate password strength',
        instructions: `<p>Write <code>entropyBits(pw)</code>. Work out the pool size from the kinds of characters used: lowercase letters add 26, uppercase 26, digits 10, anything else 33. Return <code>Math.round(pw.length × log2(pool))</code>, or 0 for an empty string. (Real checkers also look for common words and patterns; this is the best case.)</p>`,
        starter: `function entropyBits(pw) {
}

console.log(entropyBits('tea'), entropyBits('Tea4two!'), entropyBits('correcthorsebatterystaple'));`,
        solution: `function entropyBits(pw) {
  if (!pw) return 0;
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
  return Math.round(pw.length * Math.log2(pool));
}

console.log(entropyBits('tea'), entropyBits('Tea4two!'), entropyBits('correcthorsebatterystaple'));`,
        tests: `
          test('lowercase', () => assertEqual(entropyBits('tea'), 14));
          test('mixed', () => assertEqual(entropyBits('Tea4two!'), 53));
          test('long lowercase', () => assertEqual(entropyBits('correcthorsebatterystaple'), 118));
          test('digits', () => assertEqual(entropyBits('1234'), 13));
          test('empty', () => assertEqual(entropyBits(''), 0));
        `,
        hint: 'Test for each kind of character with a regular expression, add up the pool, then multiply.'
      }
    ],
    quiz: [
      { q: 'What makes a password strongest?', options: ['Swapping o for 0', 'Length and randomness', 'Using your pet\'s name', 'Changing it every week'], answer: 1, explain: 'Each extra random character multiplies the guesses needed.' },
      { q: 'Credential stuffing works because people…', options: ['Use long passwords', 'Reuse the same password on many sites', 'Use passkeys', 'Turn on MFA'], answer: 1, explain: 'A leak on one site unlocks others.' },
      { q: 'A well-built site stores your password as…', options: ['Plain text', 'A slow, salted hash', 'An encrypted email', 'A cookie'], answer: 1, explain: 'One-way, so a leak does not reveal it directly.' },
      { q: 'Which second factor is weakest?', options: ['A security key', 'An authenticator app', 'An SMS code', 'A passkey'], answer: 2, explain: 'SIM-swap fraud can steal texts.' },
      { q: 'Why are passkeys phishing-resistant?', options: ['They are long', 'They are tied to the real site and nothing secret is typed or sent', 'They use SMS', 'They change daily'], answer: 1, explain: 'A fake site cannot use them.' },
      { q: 'Which account should get MFA first?', options: ['A game forum', 'Your email', 'A newsletter', 'A weather app'], answer: 1, explain: 'Email can reset everything else.' }
    ],
    project: {
      id: 'pass-project',
      title: 'Salted hashes',
      instructions: `<p>Build a tiny login store. You are given a toy hash function <code>toyHash(text)</code> (in the starter; real systems use Argon2 or bcrypt). Write <code>makeStore()</code> returning <code>{ register(user, password, salt), login(user, password), dump() }</code>. <code>register</code> saves <code>{ salt, hash: toyHash(salt + password) }</code> for the user (never the password). <code>login</code> returns true only if the user exists and <code>toyHash(salt + password)</code> matches. <code>dump()</code> returns the stored records object, so you can check no password appears in it.</p>`,
      starter: `function toyHash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16);
}

function makeStore() {
}

const s = makeStore();
s.register('ana', 'tea4ever', 'x9');
console.log(s.login('ana', 'tea4ever'), s.login('ana', 'coffee'), s.dump());`,
      solution: `function toyHash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16);
}

function makeStore() {
  const users = {};
  return {
    register(user, password, salt) { users[user] = { salt, hash: toyHash(salt + password) }; },
    login(user, password) {
      const u = users[user];
      return !!u && toyHash(u.salt + password) === u.hash;
    },
    dump() { return users; }
  };
}

const s = makeStore();
s.register('ana', 'tea4ever', 'x9');
console.log(s.login('ana', 'tea4ever'), s.login('ana', 'coffee'), s.dump());`,
      tests: `
        test('right password', () => { const s = makeStore(); s.register('ana', 'tea4ever', 'x9'); assertEqual(s.login('ana', 'tea4ever'), true); });
        test('wrong password', () => { const s = makeStore(); s.register('ana', 'tea4ever', 'x9'); assertEqual(s.login('ana', 'coffee'), false); });
        test('unknown user', () => assertEqual(makeStore().login('bob', 'x'), false));
        test('no password stored', () => { const s = makeStore(); s.register('ana', 'tea4ever', 'x9'); assertEqual(JSON.stringify(s.dump()).includes('tea4ever'), false); });
        test('salt makes hashes differ', () => { const s = makeStore(); s.register('a', 'same', 's1'); s.register('b', 'same', 's2'); assertEqual(s.dump().a.hash === s.dump().b.hash, false); });
      `,
      hint: 'Store salt and hash per user; at login rebuild the hash from the stored salt and the typed password.'
    }
  });
})();
