window.LESSONS.push({
  id: 'matching',
  title: 'Matching without a shared key',
  summary: 'Combining keys, fuzzy matching, and checking the leftovers.',
  sections: [
    {
      heading: 'Two lists, no common number',
      html: `
<p>The newsletter knows e-mail addresses. The till knows loyalty cards. The market stand has a paper list with names. How many people are in all three? There is no number that they share.</p>
<p>You go down a ladder, from the most certain to the least certain match:</p>
<ol><li><b>An exact key</b>, if there is one: e-mail, phone number, after cleaning.</li><li><b>Several fields together</b>: last name + postcode + year of birth. Alone each is weak, together they are strong.</li><li><b>Similar text</b> (fuzzy matching): "Jon Smith" and "John Smith", with a number for how similar they are.</li><li><b>By hand</b>, for the rest that matters.</li></ol>
<p>After each step you take out what has been matched, and go on with the rest.</p>
`
    },
    {
      heading: 'A key made of several parts',
      html: `
<p>Join the clean fields with a sign between them:</p>
<p><code>=LOWER(TRIM(B2)) &amp; "|" &amp; C2 &amp; "|" &amp; YEAR(D2)</code></p>
<p>The sign matters. Without it, "ann" + "a12" and "anna" + "12" would be the same.</p>
<p>Two mistakes are possible, and they cost differently:</p>
<ul><li><b>False match:</b> two different people become one. Somebody gets somebody else's letter.</li><li><b>Missed match:</b> one person stays two. They get the letter twice.</li></ul>
<p>Which one is worse depends on what you do with the result. For letters, two are embarrassing. For medical data, a false match is dangerous.</p>
`
    },
    {
      heading: 'Always look at the leftovers',
      html: `
<p>After matching, count three groups: matched, only in list A, only in list B. The leftovers tell you whether your method is right. If 95% of the leftovers come from one town, it isn't chance: probably the postcode is written differently there.</p>
`,
      tip: 'Test your method on 50 pairs that you have checked by hand. Then you know how many of 100 matches are wrong, and can say so.'
    }
  ],
  exercises: [
    {
      id: 'matching-1',
      title: 'Build the key',
      instructions: `<p>The list of the market stand (left) and the customers of the online shop (right) have no common number.</p>
<ol><li><code>D</code>: a key from last name and postcode: small letters, without spaces at the ends, with <code>|</code> in between.</li><li><code>I</code>: the same for the list on the right.</li><li><code>E</code>: the customer number from the list on the right, looked up with the key, or <code>"new"</code>.</li><li><code>L2</code>: how many were found. <code>L3</code>: how many are new.</li></ol>`,
      kind: 'sheet',
      sheet: `First name | Last name | Postcode | Key | Customer | | Number | Last name | Key | Postcode | | Count
Ruth | Banks | 14702 | | | | 201 | banks | | 14702 | Found
Theo | MARSH | 20311 | | | | 202 | Marsh | | 20311 | New
Nora | Field  | 33120 | | | | 203 | Marsh | | 14715
Sam | Okoro | 20318 | | | | 204 | Field | | 33120
Lena | Holt | 14733 | | | | 205 | Okoro | | 20318
Max | Orley | 14715 | | | | 206 | Orly | | 14715
Ivy | Chen | 33120 | | | | 207 | chen | | 33120
!width D 130
!width E 90
!width I 130
!width F 30
!input D2:E8
!input I2:I8
!input L2:L3`,
      goals: [
      { t: 'The keys on both sides', f: function (s, h) { return (h.v('D3') === 'marsh|20311' && h.v('D4') === 'field|33120' && h.v('I2') === 'banks|14702' && h.v('I8') === 'chen|33120'); } },
      { t: 'The customer numbers, and "new" for the others', f: function (s, h) { return ([201, 202, 204, 205, 'new', 'new', 207].every((x, i) => h.v('E' + (i + 2)) === x && h.f('E' + (i + 2))[0] === '=')); } },
      { t: 'Found and new', f: function (s, h) { return (h.is('L2', 5) && h.is('L3', 2)); } }
    ],
      ask: [
      { q: 'Why does the key need the postcode?', options: [['Because there are two people called Marsh', 'Without it, Theo from 20311 could get the number of somebody else.'], ['Because it is a number', 'It is an identifier.'], ['Because names can be misspelled', 'The postcode doesn\'t help with that.']], answer: 0 },
      { q: 'Max Orley is "new", and in the shop there is an "Orly" with the same postcode. What now?', options: [['Leave it as new', 'Then he will get two letters.'], ['Take it as a match, since it is nearly the same', 'Probably right, but "probably" belongs on a list for checking.'], ['Put it on the list for checking by hand', 'Similar name, same postcode: a good candidate for step 3 of the ladder.']], answer: 2 }
    ],
      hint: '<code>=LOWER(TRIM(B2))&amp;"|"&amp;C2</code>, and <code>=XLOOKUP(D2, I$2:I$8, G$2:G$8, "new")</code>',
      solution: `D2: =LOWER(TRIM(B2))&"|"&C2
fill D2 to D3:D8
I2: =LOWER(TRIM(H2))&"|"&J2
fill I2 to I3:I8
E2: =XLOOKUP(D2,I$2:I$8,G$2:G$8,"new")
fill E2 to E3:E8
L2: =COUNT(E2:E8)
L3: =COUNTIF(E2:E8,"new")`
    },
    {
      id: 'matching-2',
      title: 'How strict?',
      instructions: `<p>Ida wants to send a voucher for $10 to customers who are on both lists. You can choose a strict limit (few false matches, many missed) or a loose one (the other way round). What do you ask Ida?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'What is worse: somebody gets the voucher by mistake, or somebody who should have it gets none?', why: 'The costs of the two mistakes decide about the limit.' },
      { text: 'Nothing, strict is always better', why: 'Then perhaps 300 loyal customers get nothing.' },
      { text: 'Whether the vouchers can be cheaper', why: 'A question for later.' },
      { text: 'Which one looks better in the report', why: 'That isn\'t what it is about.' }
    ],
      answer: 0,
      explain: 'A wrong voucher costs $10. A forgotten loyal customer may cost more. With personal data in the letter, it would be the other way round.'
    }
  ],
  quiz: [
    { q: 'Why do you put a sign like <code>|</code> between the parts of a key?', options: ['It looks tidier', 'So that "ann" + "a12" doesn\'t become the same as "anna" + "12"', 'Because functions need it', 'So that the key can be sorted'], answer: 1, explain: 'Without it, different pairs can give the same text.' },
    { q: 'In which order do you match?', options: ['First the similar ones, then the exact ones', 'First the exact key, then combined fields, then similar text, then by hand', 'Everything by hand', 'In the order of the alphabet'], answer: 1, explain: 'Every certain match makes the uncertain rest smaller.' },
    { q: 'After matching, nearly all leftovers come from one town. What does it mean?', options: ['Nobody there is a customer', 'Something in the data of this town is written differently', 'The town is too small', 'The match was perfect'], answer: 1, explain: 'Leftovers should look like the whole list. If they don\'t, the method has a hole.' }
  ],
  project:
  {
    id: 'matching-p',
    title: 'A plan for matching',
    instructions: `<p>The company has bought a small nursery in Northcote. It brings a list of 1,800 customers: name in one field, street and town in one field, sometimes a phone number, never an e-mail address. Our own list has 2,942 customers with name, e-mail address, town and phone number.</p>
<p>Plan how you find out who is on both lists.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you clean first in each list?', placeholder: '...', rows: 4 }, { label: '2. Which key do you try first, and which one after it?', placeholder: '...', rows: 4 }, { label: '3. What do you do with those that are only similar?', placeholder: '...', rows: 4 }, { label: '4. How do you measure how good the matching is?', placeholder: '...', rows: 4 }, { label: '5. Which three numbers do you report in the end?', placeholder: '...', rows: 4 }],
    checklist: ['The phone numbers are brought into one form before they are compared', 'The order goes from certain to uncertain', 'There is a list for checking by hand, and it is short enough', 'A sample checked by hand shows how many matches are wrong', 'The leftovers of both lists are counted and looked at'],
    model: `<p><b>1. Cleaning.</b> Split names into first and last name, the address into street and town. Phone numbers: only digits, without the country code. Then the towns with a mapping table.</p>
<p><b>2. Keys.</b> First the phone number, because hardly anybody shares it. For the rest: last name + street + town. Then last name + first letter of the first name + town.</p>
<p><b>3. Similar ones.</b> Last names that differ by one or two letters, with the same town. Perhaps 60 pairs, for which somebody needs an hour.</p>
<p><b>4. Quality.</b> I check 50 matches of each step by hand. If more than 2 of 50 are wrong in a step, it is too loose.</p>
<p><b>5. Report.</b> Matched: x (of them y by hand). Only in the nursery's list: z. Checked by hand: 50 per step, w of them wrong.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
