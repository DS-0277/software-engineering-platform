window.LESSONS.push({
  id: 'motion-hurts',
  title: 'When motion hurts',
  summary: 'Dizziness, delay, and reduced motion.',
  sections: [
    {
      heading: 'Ten minutes of nausea',
      html: `
<p>Grace opens the new page of a competitor. Clouds glide past, the ferry comes closer while you scroll, the letters fly. After half a minute, Grace closes the laptop: dizzy, for the rest of the hour.</p>
<p>Grace has a disorder of the <b>balance organ</b>. The eyes report "we're moving", the ear says "we aren't". It's like being seasick. Many people know this, often after an illness or a concussion, with migraine, or simply with increasing age.</p>
`
    },
    {
      heading: 'What\'s especially bad',
      html: `
<ul><li><b>Large areas</b> that move, zoom or turn.</li><li><b>Parallax:</b> foreground and background scroll at different speeds.</li><li><b>Scrolling that isn't in your hands:</b> the page decides how fast.</li><li><b>Endless motion</b> beside text. It also makes reading nearly impossible for people with ADHD.</li><li><b>Flashing:</b> more than <b>three times a second</b> can trigger an epileptic seizure. That's forbidden without exception.</li></ul>
<p>WCAG says: whatever moves by itself for longer than 5 seconds must have a way to <b>pause, stop or hide</b> it.</p>
`
    },
    {
      heading: 'The switch exists already',
      html: `
<p>Every system has a setting "Reduce motion". Your page can read it:</p>
<p><b>Reduced doesn't mean "none at all".</b> Sliding becomes fading. A tick that draws itself is simply there. What's <b>informative</b> stays, only without travelling.</p>
`,
      examples: [
        { caption: 'Motion only for those who haven\'t switched it off', noRun: true, lang: 'css', code: `.toast { opacity: 1; }

@media (prefers-reduced-motion: no-preference) {
  .toast { animation: come .25s ease-out both; }
}` }
      ]
    },
    {
      heading: 'Motion that costs time',
      html: `
<p>The other kind of pain is quieter: <b>waiting</b>. If Leila can't tap until the card has finished flying in, your animation costs half a second. Times 1,100 passengers, times 14 screens. So motion must never block: a tap during the animation counts at once.</p>
`,
      tip: 'Switch on "Reduce motion" on your own phone for a week. You\'ll notice which apps have thought of it, and that you hardly miss a thing.'
    }
  ],
  exercises: [
    {
      id: 'motion-hurts-1',
      title: 'Respect the wish',
      instructions: `<p>The card slides in from far away, for everybody. Build it so that people with reduced motion don't see any sliding.</p>`,
      kind: 'live',
      files: {
      'index.html': `<section class="card"><h2>A day on Tern</h2><p>Ferry at 10:15, back at 17:20</p></section>`,
      'style.css': `body { background: #f6ecd8; color: #2e241b; font-family: system-ui, sans-serif; padding: 16px; overflow: hidden; }
.card { background: #e8d9ba; border-radius: 12px; padding: 16px; animation: slide .35s ease-out both; }
@keyframes slide {
  from { transform: translateX(-300px); }
  to   { transform: none; }
}`
    },
      lock: ['index.html'], show: ['style.css'], w: 340, h: 170,
      goals: [
      { t: 'With reduced motion, nothing slides', js: `return calm(function () { var n = css('.card', 'animation-name'), d = parseFloat(css('.card', 'animation-duration')); return n !== 'slide' || d < .02; });` },
      { t: 'Everybody else still gets the motion', js: `return css('.card', 'animation-name') === 'slide' && parseFloat(css('.card', 'animation-duration')) > .1;`, keep: true },
      { t: 'The card is visible in both cases', js: `return calm(function () { return box('.card').w > 100 && num('.card', 'opacity') === 1; }) && box('.card').w > 100;`, keep: true }
    ],
      hint: 'Either put the <code>animation</code> into <code>@media (prefers-reduced-motion: no-preference) { … }</code>, or switch it off in <code>@media (prefers-reduced-motion: reduce) { … }</code>.',
      solution: `=== style.css
body { background: #f6ecd8; color: #2e241b; font-family: system-ui, sans-serif; padding: 16px; overflow: hidden; }
.card { background: #e8d9ba; border-radius: 12px; padding: 16px; }
@media (prefers-reduced-motion: no-preference) {
  .card { animation: slide .35s ease-out both; }
}
@keyframes slide {
  from { transform: translateX(-300px); }
  to   { transform: none; }
}`
    },
    {
      id: 'motion-hurts-2',
      title: 'What happens with "Reduce motion"?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Leave out', 'Stays', 'Replace'],
      items: [
      { text: 'The background scrolls more slowly than the text', bucket: 'Leave out', why: 'Parallax makes people dizzy.' },
      { text: 'The circle that shows "loading"', bucket: 'Stays', why: 'Information. Small, and in one place.' },
      { text: 'The page slides in from the right', bucket: 'Replace', why: 'A quick fade.' },
      { text: 'Confetti', bucket: 'Leave out', why: 'Pure decoration.' },
      { text: 'The card flies from place 1 to 4', bucket: 'Replace', why: 'Fade out here, fade in there.' }
    ]
    },
    {
      id: 'motion-hurts-3',
      title: 'Priya would like a video of the harbour as a background',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, in an endless loop with sound', why: 'Everything at once that WCAG forbids or advises against.' },
      { text: 'No motion on a website ever', why: 'Too strict.' },
      { text: 'Only with a pause button, without sound, and as a still picture for reduced motion', why: 'That respects everybody.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why does motion make some people ill?', options: ['They\'re watching too closely', 'Eyes and balance organ report different things', 'Their devices are too slow to show the movement smoothly'], answer: 1, explain: 'Like being seasick.' },
    { q: 'What does "prefers-reduced-motion" tell you?', options: ['That this person has asked their device for less motion', 'That the battery is almost empty', 'That the person has turned off all the notifications in the browser'], answer: 0, explain: 'Then sliding turns into fading.' },
    { q: 'What\'s forbidden without exception?', options: ['Motion on start pages', 'Every video that begins to play by itself, even without any sound', 'Flashing more than three times a second'], answer: 2, explain: 'It can trigger seizures.' }
  ],
  project:
  {
    id: 'motion-hurts-p',
    title: 'A week without motion',
    instructions: `<p>Switch on "Reduce motion" and use your phone normally for at least a day.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Where\'s the setting on your device?', placeholder: '...', rows: 4 }, { label: 'What did you miss?', placeholder: '...', rows: 4 }, { label: 'Which app ignored it?', placeholder: '...', rows: 4 }, { label: 'Your project: which motions stay, which are replaced, which are left out?', placeholder: '...', rows: 4 }],
    checklist: ['I also looked at a website', 'Nothing in my project flashes more than three times a second'],
    model: `<p><b>Setting:</b> Accessibility, Motion.</p>
<p><b>Missed:</b> when switching between apps, I briefly didn't know where I was. Otherwise nothing.</p>
<p><b>Ignored it:</b> a shoe shop with a shoe that turns while you scroll.</p>
<p><b>My project:</b> tick is simply there. Row "done" fades out above and in below. The bowing broom stands still, with its hat off.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
