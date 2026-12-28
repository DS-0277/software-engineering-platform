window.LESSONS.push({
  id: 'versions-release-notes',
  title: 'Versions and release notes',
  summary: 'Telling people what\'s new, in words that help them.',
  sections: [
    {
      heading: 'What does 2.4.1 mean?',
      html: `
<p>Many products use <b>semantic versioning</b>: <i>major.minor.patch</i>.</p>
<ul><li><b>Patch</b>, 2.4.0 to 2.4.<b>1</b>: something was repaired, nothing else changes</li><li><b>Minor</b>, 2.4 to 2.<b>5</b>: something new was added, the old carries on</li><li><b>Major</b>, 2 to <b>3</b>: careful, something that worked before works differently now</li></ul>
<p>That's important for libraries and APIs, because others build on them. For Mrs. Yilmaz, it's all the same. She wants to know: "What can I do now that I couldn't do yesterday?"</p>
<p>Some use the date instead: 2027.5 is from May 2027. That's honest too, and nobody argues about what counts as "major".</p>
`
    },
    {
      heading: 'Two texts for two readers',
      html: `
<p>The <b>changelog</b> is for developers: everything, exactly, with ticket numbers. The <b>release notes</b> are for people who use it.</p>
<p>Changelog | Release notes fix(booking): handle DST offset in slot query (#412) | Visits on the last Sunday in March were shown an hour too late. That's been put right. feat(auth): add passkeys (#398) | You can now sign in with your fingerprint. Your link by email still works. refactor(api): split visit service | (Nothing. Nobody notices it.)</p>
`,
      tip: '"Bug fixes and performance improvements" is what you write when you\'ve got nothing to say to people. Then better say one sentence that\'s true: "The page with your plants opens twice as fast."'
    }
  ],
  exercises: [
    {
      id: 'versions-release-notes-1',
      title: 'Which part of the number goes up?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Patch', 'Minor', 'Major'],
      items: [
      { text: 'The time was shown wrongly for visits on Sundays', bucket: 'Patch', why: 'Repaired, nothing else' },
      { text: 'The API can now also give the list of plants', bucket: 'Minor', why: 'New, whoever doesn\'t need it notices nothing' },
      { text: 'The field "price" was removed', bucket: 'Major', why: 'Whoever used it has to change something' },
      { text: 'A page opens faster', bucket: 'Patch', why: 'Same behaviour, just better' },
      { text: 'Sign-in without a second factor no longer works for staff programs', bucket: 'Major', why: 'Something that worked no longer works' },
      { text: 'Users can sign in with a passkey as well', bucket: 'Minor', why: 'Added, the old way stays' }
    ]
    }
  ],
  quiz: [
    { q: 'A field that others use is removed from the API. Which number goes up?', options: ['Patch', 'Minor', 'Major'], answer: 2, explain: 'Something that worked no longer works.' },
    { q: 'Who are release notes for?', options: ['The people who use the product', 'The developers', 'The tax office'], answer: 0, explain: 'Developers have the changelog.' },
    { q: 'What belongs in there without fail?', options: ['All ticket numbers', 'What people have to do, and by when', 'Who made the mistakes'], answer: 1, explain: 'Everything else is nice to know.' }
  ],
  project:
  {
    id: 'versions-release-notes-p',
    title: 'Your next release notes',
    instructions: `<p>Write them before you've finished building. If you can't think of anything, that tells you something.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The version number, and why this one', placeholder: '...', rows: 4 }, { label: '2. What\'s new, in one sentence for a user', placeholder: '...', rows: 4 }, { label: '3. What\'s better?', placeholder: '...', rows: 4 }, { label: '4. What do people have to do, by when?', placeholder: '...', rows: 4 }, { label: '5. Who gets this, by which way?', placeholder: '...', rows: 4 }],
    checklist: ['No ticket numbers and no words from the workshop', 'Whatever stops working is announced early', 'At most ten lines'],
    model: `<p><b>Version:</b> 1.3.0, there's something new.</p>
<p><b>New:</b> when borrowing, you can now see when a tool is expected back.</p>
<p><b>Better:</b> the list fits on one page again when printed.</p>
<p><b>To do:</b> nothing.</p>
<p><b>Who:</b> a sheet of paper at the counter. Ana reads it aloud to Tom.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
