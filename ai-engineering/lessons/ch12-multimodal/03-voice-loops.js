(function () {
  window.LESSONS.push({
    id: 'voice-loops',
    title: 'Voice Loops and Turn-Taking',
    summary: 'Building assistants people talk to: the speech-to-text, model and text-to-speech pipeline versus speech-to-speech models, the latency budget of a spoken turn, detecting when someone has finished speaking, handling interruptions, writing for the ear, and confirming what was heard.',
    sections: [
      {
        heading: 'Two ways to build a voice assistant',
        html: `
          <p>A voice assistant runs a loop: listen, understand, decide, speak, listen again. There are two main architectures:</p>
          <table class="tbl">
            <tr><th></th><th>Cascade (pipeline)</th><th>Speech-to-speech</th></tr>
            <tr><td><b>How</b></td><td>Speech-to-text (STT) → text model → text-to-speech (TTS)</td><td>One model takes audio in and produces audio out</td></tr>
            <tr><td><b>Strengths</b></td><td>Swap each part; text in the middle is easy to log, guard, evaluate and give tools; choose any text model</td><td>Lowest latency; hears tone and hesitation; natural interruptions</td></tr>
            <tr><td><b>Weaknesses</b></td><td>More hops add latency; tone of voice is lost in the transcript</td><td>Fewer model choices; harder to inspect and guard; cost per minute can be higher</td></tr>
          </table>
          <p>Both are used in production. Cascades with streaming at every stage and good turn detection can feel close to speech-to-speech; speech-to-speech is the simplest route to very fast replies. Whichever you choose, keep a <b>text transcript</b> of both sides for logging, guards and evals.</p>`
      },
      {
        heading: 'The latency budget',
        html: `
          <p>In conversation, people expect a reply within about half a second to a second after they stop. Longer gaps feel broken; people repeat themselves or talk over the assistant. The time that matters is the <b>silence after the user stops speaking</b> until the first audio plays:</p>
          <ol>
            <li><b>End-of-turn detection</b>: deciding the user has finished (often the largest, and a setting you choose);</li>
            <li><b>Final transcript</b> from streaming STT;</li>
            <li><b>Model time to first token</b>, plus any tool calls;</li>
            <li><b>TTS time to first audio</b>, then streaming the rest.</li>
          </ol>
          <p>Stream everything: STT produces partial transcripts while the user speaks; the model streams tokens; TTS starts speaking the first sentence while the model writes the second. Tool calls are the usual budget breaker, so fill the wait with a short spoken bridge ("Let me check that order…") and keep tools fast. The widget below compares turn timelines.</p>`
      },
      {
        heading: 'Turn-taking: when has the user finished?',
        html: `
          <p><b>Voice activity detection (VAD)</b> finds where speech is. The simplest end-of-turn rule waits for a fixed amount of silence, say 700 ms. That trades two failures:</p>
          <ul>
            <li>too short, and the assistant <b>interrupts</b> people who pause mid-sentence ("My order number is… OL… 1043");</li>
            <li>too long, and every reply starts with an awkward wait.</li>
          </ul>
          <p>Better systems use <b>semantic turn detection</b>: they also look at the words ("is that a complete thought?") and adjust, waiting longer after "my order number is" than after "thanks, bye".</p>
          <p><b>Barge-in</b>: people interrupt. When the user starts speaking while the assistant talks, stop the audio quickly, keep track of what was actually played (the model must not assume the user heard the rest), and listen.</p>`,
        examples: [
          {
            code: `// Fixed-silence end of turn on 20 ms frames of speech energy.
function turnEnd(frames, { threshold = 0.3, silenceMs = 600, frameMs = 20 } = {}) {
  let spoke = false, quiet = 0;
  for (let i = 0; i < frames.length; i++) {
    if (frames[i] >= threshold) { spoke = true; quiet = 0; }
    else if (spoke && (quiet += frameMs) >= silenceMs) return (i + 1) * frameMs;
  }
  return null;
}
const pause = (ms) => Array(ms / 20).fill(0.05), talk = (ms) => Array(ms / 20).fill(0.8);
const speech = [...talk(1200), ...pause(400), ...talk(800), ...pause(1000)];
console.log('600 ms rule ends at', turnEnd(speech), 'ms');
console.log('300 ms rule ends at', turnEnd(speech, { silenceMs: 300 }), 'ms (cuts the speaker off)');`
          }
        ]
      },
      {
        heading: 'Writing for the ear',
        html: `
          <p>Text written for a screen sounds wrong when read aloud. Prompt the model (and post-process) for speech:</p>
          <ul>
            <li><b>Short sentences</b>, the answer first, one idea at a time; offer more rather than reading a list of eight.</li>
            <li><b>No Markdown</b>: bullets, asterisks, tables and links are read out or garbled.</li>
            <li><b>Say numbers the way people do</b>: "four hundred and twenty pounds", "the sixteenth of December", order ids letter by letter or in small groups.</li>
            <li><b>Confirm what matters</b>: speech recognition mishears names, numbers and ids. Read back critical values ("That's order O-L, one-oh-four-three, is that right?") before acting, and confirm before any irreversible step (Lesson 7.4).</li>
            <li><b>Offer a way out</b>: "say 'agent' at any time to talk to a person".</li>
          </ul>`
      },
      {
        heading: 'Voice in production',
        html: `
          <ul>
            <li><b>Telephony</b>: phone audio is narrow-band and noisy; test with real phone calls, not studio microphones.</li>
            <li><b>Accents and languages</b>: STT accuracy varies by accent, dialect and language. Measure per group (Lesson 12.4, Lesson 10.5).</li>
            <li><b>Guards still apply</b>: check transcripts on the way in and replies before speaking; audio can carry injection too.</li>
            <li><b>Consent and privacy</b>: tell callers they are speaking to an AI and if calls are recorded; voice recordings are personal data with retention rules.</li>
            <li><b>Cost</b> is usually per audio minute; long hold silences and chatty replies add up.</li>
          </ul>`,
        tip: 'Measure the silence after the user stops speaking at p50 and p95 on real calls. It is the single number that best predicts whether people find the assistant natural.'
      }
    ],
    mistakes: [
      'Not streaming between stages, so every hop waits for the previous one to finish.',
      'A fixed silence timeout that interrupts people mid-sentence.',
      'Ignoring barge-in, or assuming the user heard the whole reply.',
      'Reading Markdown, long lists or raw numbers aloud.',
      'Acting on a misheard order id or amount without reading it back.',
      'Testing only with clear studio audio and one accent.'
    ],
    recap: [
      'Cascades (STT → model → TTS) are flexible and inspectable; speech-to-speech is fastest and hears tone.',
      'The budget is the silence after the user stops: end-of-turn detection, final transcript, model first token, TTS first audio.',
      'Stream every stage and bridge tool waits with short spoken phrases.',
      'Tune end-of-turn detection, prefer semantic turn detection, and handle barge-in by tracking what was played.',
      'Write for the ear, confirm critical values, offer a person, and test with real phone audio and accents.'
    ],
    exercises: [
      {
        id: 'vce-order',
        kind: 'scenario',
        type: 'order',
        title: 'One spoken turn',
        instructions: '<p>Put the steps of a cascade voice turn in order, from the user speaking to hearing the reply.</p>',
        items: ['Streaming STT produces partial transcripts while the user speaks', 'End-of-turn detection decides the user has finished', 'The final transcript is sent to the model', 'The model streams the first sentence of its reply', 'TTS starts speaking the first sentence', 'The model streams the rest while audio plays'],
        hint: 'Listen, decide the turn ended, think, speak while thinking.'
      },
      {
        id: 'vce-budget',
        kind: 'estimate',
        title: 'Silence after the user stops',
        instructions: '<p>End-of-turn detection waits 500 ms of silence. The final transcript arrives 150 ms later. The model\'s first token takes 350 ms, and TTS needs 200 ms to produce first audio. How many milliseconds of silence does the user hear?</p>',
        answer: 1200,
        range: [1190, 1210],
        unit: 'ms',
        steps: ['500 + 150 + 350 + 200 = 1,200 ms', 'End-of-turn detection is the largest part, and it is a setting'],
        hint: 'Add the stages; nothing overlaps here.'
      },
      {
        id: 'vce-speak',
        title: 'Make a reply speakable',
        instructions: `<p>Write <code>speakable(text)</code> that prepares a model reply for TTS:</p>
          <ol>
            <li>remove Markdown: <code>**bold**</code> and <code>*italic*</code> markers, leading <code>- </code> or <code>* </code> bullets and <code># </code> headings at the start of lines, and links <code>[label](url)</code> → <code>label</code>;</li>
            <li>replace order ids like <code>OL-1043</code> (two capital letters, hyphen, digits) with the letters and digits separated by spaces: <code>O L 1 0 4 3</code>;</li>
            <li>replace amounts like <code>£420</code> or <code>£19.99</code> with <code>420 pounds</code> or <code>19 pounds 99</code>;</li>
            <li>turn line breaks into <code>. </code> where the line does not already end with <code>.</code>, <code>!</code> or <code>?</code> (otherwise a space), and collapse repeated spaces. Trim the result.</li>
          </ol>`,
        starter: `function speakable(text) {
}

console.log(speakable('**Good news!**\\n- Order OL-1043 ships today\\n- Refund of £19.99 is [approved](https://x.example)'));`,
        solution: `function speakable(text) {
  let t = text
    .replace(/\\[([^\\]]*)\\]\\([^)]*\\)/g, '$1')
    .replace(/\\*\\*([^*]+)\\*\\*/g, '$1')
    .replace(/\\*([^*]+)\\*/g, '$1')
    .replace(/^\\s*(?:[-*]|#+)\\s+/gm, '')
    .replace(/\\b([A-Z]{2})-(\\d+)\\b/g, (m, a, d) => (a + d).split('').join(' '))
    .replace(/£(\\d+)(?:\\.(\\d{2}))?/g, (m, p, c) => p + ' pounds' + (c ? ' ' + c : ''));
  t = t.split('\\n').map((l) => l.trim()).filter(Boolean).map((l, i, a) => (i < a.length - 1 && !/[.!?]$/.test(l) ? l + '.' : l)).join(' ');
  return t.replace(/\\s+/g, ' ').trim();
}

console.log(speakable('**Good news!**\\n- Order OL-1043 ships today\\n- Refund of £19.99 is [approved](https://x.example)'));`,
        tests: `
          test('full example', () => assertEqual(speakable('**Good news!**\\n- Order OL-1043 ships today\\n- Refund of £19.99 is [approved](https://x.example)'), 'Good news! Order O L 1 0 4 3 ships today. Refund of 19 pounds 99 is approved'));
          test('whole pounds', () => assertEqual(speakable('That is £420.'), 'That is 420 pounds.'));
          test('headings and italics', () => assertEqual(speakable('# Delivery\\nIt arrives *Tuesday*'), 'Delivery. It arrives Tuesday'));
          test('plain text untouched', () => assertEqual(speakable('Thanks for calling.'), 'Thanks for calling.'));
        `,
        hint: 'Do the replacements in order, then join lines.'
      }
    ],
    quiz: [
      { q: 'What is a strength of the cascade architecture?', options: ['Lowest possible latency', 'Text in the middle is easy to log, guard, evaluate and give tools', 'It hears tone of voice', 'It needs no STT'], answer: 1, explain: 'Inspectable and swappable parts.' },
      { q: 'Which latency matters most in a voice turn?', options: ['Total call length', 'The silence after the user stops speaking until audio starts', 'Model load time', 'DNS time'], answer: 1, explain: 'That is what feels broken.' },
      { q: 'A 300 ms silence rule keeps cutting people off mid-sentence. What helps?', options: ['A shorter rule', 'Semantic turn detection that waits longer after incomplete phrases', 'Louder TTS', 'A bigger model'], answer: 1, explain: 'Use the words, not just the silence.' },
      { q: 'The user interrupts the assistant. What must the system remember?', options: ['Nothing', 'How much of the reply was actually played', 'The full reply as if heard', 'The user\'s IP address'], answer: 1, explain: 'The user did not hear the rest.' },
      { q: 'Why read back an order id before acting?', options: ['Politeness', 'Speech recognition often mishears ids and numbers', 'It fills time', 'It is required by TTS'], answer: 1, explain: 'Confirm critical values.' },
      { q: 'What should be stripped before text is spoken?', options: ['Punctuation', 'Markdown such as bullets, asterisks and links', 'Numbers', 'Names'], answer: 1, explain: 'It is read out or garbled.' }
    ],
    project: {
      id: 'vce-project',
      title: 'End of turn with barge-in',
      instructions: `<p>Simulate turn-taking over 20 ms audio frames. Write <code>turnTaking(frames, { threshold = 0.3, silenceMs = 600, minSpeechMs = 200, frameMs = 20, waitWords = [], transcriptAt = () =&gt; '' })</code>.</p>
        <ul>
          <li>A frame is speech if its value ≥ <code>threshold</code>. A turn starts after at least <code>minSpeechMs</code> of speech in a row (shorter bursts, like a cough, are ignored).</li>
          <li>Once a turn has started, count silence. The turn ends when silence reaches <code>silenceMs</code>, <b>or double</b> that if the transcript so far (<code>transcriptAt(timeMs)</code>, where timeMs is the end of the current frame) ends with one of <code>waitWords</code> (case-insensitive, ignoring trailing punctuation). Speech resets the silence count.</li>
          <li>After a turn ends, the assistant speaks; any later run of at least <code>minSpeechMs</code> of speech is a <b>barge-in</b>, and starts a new turn.</li>
        </ul>
        <p>Return <code>{ turns: [{ start, end }], bargeIns }</code>, in ms, where <code>start</code> is the time the first frame of the run began and <code>end</code> is the end of the frame where the turn ended. A turn still open at the end of the frames is not included.</p>`,
      starter: `function turnTaking(frames, { threshold = 0.3, silenceMs = 600, minSpeechMs = 200, frameMs = 20, waitWords = [], transcriptAt = () => '' } = {}) {
}
`,
      solution: `function turnTaking(frames, { threshold = 0.3, silenceMs = 600, minSpeechMs = 200, frameMs = 20, waitWords = [], transcriptAt = () => '' } = {}) {
  const turns = [];
  let bargeIns = 0, run = 0, runStart = 0, inTurn = false, start = 0, quiet = 0;
  for (let i = 0; i < frames.length; i++) {
    const t = (i + 1) * frameMs, speech = frames[i] >= threshold;
    if (speech) {
      if (run === 0) runStart = i * frameMs;
      run += frameMs;
      if (!inTurn && run >= minSpeechMs) {
        inTurn = true; start = runStart; quiet = 0;
        if (turns.length) bargeIns++;
      }
      if (inTurn) quiet = 0;
      continue;
    }
    run = 0;
    if (!inTurn) continue;
    quiet += frameMs;
    const words = String(transcriptAt(t)).toLowerCase().replace(/[^a-z0-9 ]+$/, '').trim();
    const last = words.split(/\\s+/).pop();
    const need = waitWords.map((w) => w.toLowerCase()).includes(last) ? silenceMs * 2 : silenceMs;
    if (quiet >= need) { turns.push({ start, end: t }); inTurn = false; quiet = 0; }
  }
  return { turns, bargeIns };
}
`,
      tests: `
        const pause = (ms) => Array(ms / 20).fill(0), talk = (ms) => Array(ms / 20).fill(1);
        test('one turn', () => assertEqual(turnTaking([...talk(1000), ...pause(800)]), { turns: [{ start: 0, end: 1600 }], bargeIns: 0 }));
        test('a cough is ignored', () => assertEqual(turnTaking([...talk(100), ...pause(1000)]).turns, []));
        test('pause shorter than the rule continues the turn', () => assertEqual(turnTaking([...talk(400), ...pause(400), ...talk(400), ...pause(700)]).turns, [{ start: 0, end: 1800 }]));
        test('barge-in counted', () => assertEqual(turnTaking([...talk(400), ...pause(700), ...talk(300), ...pause(700)]), { turns: [{ start: 0, end: 1000 }, { start: 1100, end: 2000 }], bargeIns: 1 }));
        test('wait words double the silence', () => {
          const frames = [...talk(600), ...pause(800), ...talk(400), ...pause(700)];
          const tr = (t) => (t <= 1400 ? 'my order number is' : 'my order number is OL 1043.');
          assertEqual(turnTaking(frames, { waitWords: ['is'], transcriptAt: tr }).turns, [{ start: 0, end: 2400 }]);
        });
      `,
      hint: 'Track the current speech run, whether a turn is open, and the silence so far.'
    }
  });
})();
