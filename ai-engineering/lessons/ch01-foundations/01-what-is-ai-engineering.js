(function () {
  window.LESSONS.push({
    id: 'what-is-ai-engineering',
    title: 'What AI Engineering Is',
    summary: 'AI engineering is building useful, reliable products on top of models someone else trained. What changed when foundation models arrived, how the work differs from machine learning engineering, the layers of the AI stack, and what an AI engineer actually does all day.',
    sections: [
      {
        heading: 'A new kind of building block',
        html: `
          <figure class="ai-cover"><img src="images/oak-inference.jpg" alt="Three floating pale-oak slabs, like layers of a computer chip, above a ceramic base."><figcaption>An AI product is a stack of layers. The model is one of them.</figcaption></figure>
          <p>For most of computing history, if you wanted a program to read a support email and decide which team should handle it, you had two choices. You could write rules by hand (<i>if the email mentions "refund", send it to billing</i>), which broke the moment a customer wrote "I want my money back". Or you could hire a machine learning team to collect thousands of labelled emails and train a model, which took months.</p>
          <p>Since about 2020, a third option exists. A <b>foundation model</b> is a very large model trained once, by a lab, on a huge amount of text (and often images, audio and code). It is general: the same model can classify that email, summarise a contract, write SQL, translate a menu and chat with a customer. You do not train it. You <b>call it</b>, through an API, with instructions written in plain language.</p>
          <p><b>AI engineering</b> is the discipline of building products on top of these models. The model is a powerful but unreliable component: it is slow compared with normal code, it costs money per call, it can be wrong in confident-sounding ways, and the same input can give different outputs. The AI engineer's job is to turn that component into a product people can trust.</p>`
      },
      {
        heading: 'How it differs from machine learning engineering',
        html: `
          <p>AI engineering grew out of machine learning (ML) engineering and software engineering, and borrows from both. The biggest difference is <b>where the work starts</b>.</p>
          <table class="tbl">
            <tr><th></th><th>Classic ML engineering</th><th>AI engineering</th></tr>
            <tr><td><b>Starting point</b></td><td>Collect and label data, then train a model</td><td>Pick an existing model, then build the product around it</td></tr>
            <tr><td><b>First version</b></td><td>Weeks to months</td><td>Hours to days: a prompt and an API call</td></tr>
            <tr><td><b>Main skills</b></td><td>Statistics, feature engineering, training, model architecture</td><td>Prompt and context design, retrieval, tool use, evaluation, product and systems engineering</td></tr>
            <tr><td><b>Model size</b></td><td>Often small, built for one task</td><td>Huge, general-purpose, usually hosted by someone else</td></tr>
            <tr><td><b>Outputs</b></td><td>Usually a label or a number</td><td>Often open-ended text, code, images or actions</td></tr>
            <tr><td><b>Hardest problem</b></td><td>Getting a model accurate enough</td><td>Knowing whether open-ended output is good, and keeping it good</td></tr>
          </table>
          <p>The order of work flips. In classic ML you invest in data and a model <i>before</i> you can show anyone a product. In AI engineering you can show a working prototype on day one, and then invest in data, evaluation and (sometimes) model adaptation once you know the product is worth it. That makes AI engineering feel fast at the start and surprisingly hard at the end: the last 20% of quality takes most of the effort.</p>
          <p>This course is about building <b>products that use models</b>. Training models from scratch, feature pipelines and deep model optimisation live in the separate Machine Learning Engineering course on the next shelf.</p>`,
        tip: 'A useful slogan: in ML engineering the model is the product; in AI engineering the model is a dependency.'
      },
      {
        heading: 'The AI stack',
        html: `
          <p>It helps to picture an AI product as three layers. Step through the scene below to see who works where.</p>
          <ul>
            <li><b>Application layer.</b> Everything the user touches and everything around the model call: the interface, prompts, retrieval of documents, tools the model can use, guardrails, evaluation, and monitoring. <b>Most AI engineering happens here.</b></li>
            <li><b>Model layer.</b> Choosing, adapting and serving models: picking which model to call, fine-tuning one when prompting is not enough, distilling a big model into a smaller one, running open-weight models yourself.</li>
            <li><b>Infrastructure layer.</b> GPUs, model servers, data storage, networking. Mostly handled by model providers and cloud platforms, unless you host your own models.</li>
          </ul>
          <p>A typical first AI feature touches only the application layer. As the product matures, teams move down the stack when they must: they switch models to cut cost, fine-tune for a narrow task, or self-host for privacy.</p>`
      },
      {
        heading: 'What an AI engineer does all day',
        html: `
          <p>Job titles vary (AI engineer, applied AI engineer, LLM engineer, software engineer on an AI team), but the work clusters into a few activities:</p>
          <ol>
            <li><b>Framing:</b> deciding which problems AI should solve, what "good" means, and what happens when the model is wrong.</li>
            <li><b>Building the request:</b> writing prompts, choosing what context to include, retrieving the right documents, defining tools.</li>
            <li><b>Integrating:</b> calling model APIs reliably: streaming, retries, timeouts, cost limits, fallbacks.</li>
            <li><b>Evaluating:</b> building test sets and automated checks so you <i>know</i> whether a change made things better or worse.</li>
            <li><b>Making it safe:</b> handling prompt injection, private data, harmful requests and hallucinations.</li>
            <li><b>Operating:</b> watching quality, latency and cost in production, and rolling changes out carefully.</li>
          </ol>
          <p>Notice how much of this is ordinary software engineering. Good AI engineers are good engineers first: they write tests, measure things, handle failures and think about users. The new part is working with a component whose behaviour is <b>probabilistic</b> instead of exact.</p>`
      },
      {
        heading: 'Probabilistic components',
        html: `
          <p>A normal function is <b>deterministic</b>: <code>add(2, 3)</code> returns 5 every time, and if it ever returned 6 you would have found a bug. A language model is different. Ask it the same question twice and you may get two differently worded answers, and occasionally a wrong one. This changes how you engineer:</p>
          <ul>
            <li><b>You test with many examples, not one.</b> "It worked when I tried it" means little. You need a set of cases and a pass rate.</li>
            <li><b>You validate outputs.</b> If you ask for JSON, check it is valid JSON. If the answer cites a document, check that document exists.</li>
            <li><b>You design for failure.</b> Every model call needs a plan for a wrong, empty, slow or refused answer.</li>
            <li><b>You keep a human in the loop</b> where mistakes are expensive.</li>
          </ul>
          <p>Try it with the course's toy model. It answers from documents it is given. Without a document, it guesses, confidently:</p>`,
        examples: [
          {
            code: `// AI is the course's toy model kit. AI.chat works like a (tiny) real chat API.
const question = { role: 'user', content: 'Can I return my jacket?' };

// 1. No documents: the model guesses, and sounds sure of itself
const guess = await AI.chat({ messages: [question] });
console.log('Without documents:', guess.text);

// 2. With the real policy in the prompt, it answers from it and cites it
const grounded = await AI.chat({
  system: '[RET-01] Unworn items can be returned within 30 days of delivery with proof of purchase.',
  messages: [{ role: 'user', content: 'Can I return an unworn jacket after 20 days of delivery?' }]
});
console.log('With the policy:  ', grounded.text);
console.log('Tokens used:', grounded.usage);`
          }
        ]
      }
    ],
    mistakes: [
      'Thinking the model is the product. Users judge the whole experience: speed, correctness, what happens when it is wrong.',
      'Trusting a demo. One impressive answer says nothing about the other 99 users\' questions.',
      'Jumping to fine-tuning or training before trying good prompts and retrieval.',
      'Treating model output as trusted data. It is untrusted input to the rest of your system.',
      'Ignoring cost and latency until launch, when every call is suddenly multiplied by thousands of users.'
    ],
    recap: [
      'Foundation models are large, general models you call through an API rather than train.',
      'AI engineering builds products around them; the model is a dependency, not the product.',
      'The work starts with the product and moves to data and model adaptation only when needed.',
      'The stack has three layers: application (most of the work), model, and infrastructure.',
      'Models are probabilistic, so you test with many cases, validate outputs and design for failure.'
    ],
    exercises: [
      {
        id: 'wa-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which layer?',
        instructions: '<p>Sort each piece of work into the layer of the AI stack where it happens.</p>',
        buckets: ['Application', 'Model', 'Infrastructure'],
        items: [
          { text: 'Write the prompt that turns a support email into a category', bucket: 'Application', why: 'Prompts are part of how the application uses the model.' },
          { text: 'Fetch the three most relevant help articles before the model answers', bucket: 'Application', why: 'Retrieval assembles the context the application sends.' },
          { text: 'Fine-tune a small model on 5,000 labelled emails', bucket: 'Model', why: 'Adapting a model\'s weights is model-layer work.' },
          { text: 'Switch from a large model to a smaller, cheaper one', bucket: 'Model', why: 'Choosing which model serves the task is a model-layer decision.' },
          { text: 'Add GPU servers so a self-hosted model can handle peak traffic', bucket: 'Infrastructure', why: 'Hardware and serving capacity are infrastructure.' },
          { text: 'Block answers that contain a customer\'s card number', bucket: 'Application', why: 'Guardrails around the model are application logic.' },
          { text: 'Quantise an open-weight model so it fits in less memory', bucket: 'Model', why: 'Changing how the model itself is stored and run is model-layer work.' },
          { text: 'Store model weights and logs on fast disks in a data centre', bucket: 'Infrastructure', why: 'Storage and networking sit under everything else.' }
        ],
        hint: 'Is it about how you use the model, the model itself, or the machines under it?'
      },
      {
        id: 'wa-start',
        kind: 'scenario',
        type: 'choice',
        title: 'Where to start',
        instructions: '<p>A travel company wants an assistant that answers questions about its booking rules. The team has no labelled data and no ML experts. What is the best first step?</p>',
        options: [
          { text: 'Collect 50,000 labelled conversations and train a model', why: 'This is the classic ML order. It takes months before anyone sees whether the product is useful.' },
          { text: 'Build a prototype that calls a hosted model with the booking rules in the prompt, then test it on real questions', why: 'Yes. Start with an existing model and the product; invest in data and adaptation once you know it is worth it and where it fails.' },
          { text: 'Buy GPUs and host an open-weight model', why: 'Infrastructure before you know what you need. Hosting might come later, for cost or privacy reasons.' },
          { text: 'Fine-tune a model on the booking rules', why: 'Fine-tuning is a poor way to teach changing facts and is premature before trying prompts and retrieval.' }
        ],
        answer: 1,
        hint: 'In AI engineering the order of work flips.'
      },
      {
        id: 'wa-validate',
        title: 'Never trust the output blindly',
        instructions: `<p>A model was asked to answer and cite one of the supplied documents with an id in square brackets, like <code>[RET-01]</code>. Write <code>checkCitation(answer, allowedIds)</code> that returns:</p>
          <ul>
            <li><code>'ok'</code> if the answer contains exactly one citation and it is in <code>allowedIds</code>,</li>
            <li><code>'missing'</code> if there is no citation,</li>
            <li><code>'unknown'</code> if any cited id is not in <code>allowedIds</code> (a made-up source),</li>
            <li><code>'too many'</code> if it cites more than one (allowed) id.</li>
          </ul>
          <p>A citation looks like <code>[</code> + capital letters + <code>-</code> + digits + <code>]</code>.</p>`,
        starter: `function checkCitation(answer, allowedIds) {
  // find every [ABC-12] style citation, then decide
}

console.log(checkCitation('Yes, within 30 days. [RET-01]', ['RET-01', 'SHP-02']));  // ok
console.log(checkCitation('Yes, within 60 days.', ['RET-01']));                       // missing
console.log(checkCitation('Yes. [RET-09]', ['RET-01']));                              // unknown`,
        solution: `function checkCitation(answer, allowedIds) {
  const cited = answer.match(/\\[[A-Z]+-\\d+\\]/g) || [];
  const ids = cited.map((c) => c.slice(1, -1));
  if (ids.length === 0) return 'missing';
  if (ids.some((id) => !allowedIds.includes(id))) return 'unknown';
  if (ids.length > 1) return 'too many';
  return 'ok';
}

console.log(checkCitation('Yes, within 30 days. [RET-01]', ['RET-01', 'SHP-02']));
console.log(checkCitation('Yes, within 60 days.', ['RET-01']));
console.log(checkCitation('Yes. [RET-09]', ['RET-01']));`,
        tests: `
          test('a valid citation', () => assertEqual(checkCitation('Yes. [RET-01]', ['RET-01']), 'ok'));
          test('no citation', () => assertEqual(checkCitation('Yes, within 60 days.', ['RET-01']), 'missing'));
          test('a made-up source', () => assertEqual(checkCitation('Yes. [RET-09]', ['RET-01']), 'unknown'));
          test('two citations', () => assertEqual(checkCitation('[RET-01] and [SHP-02]', ['RET-01', 'SHP-02']), 'too many'));
          test('unknown wins over too many', () => assertEqual(checkCitation('[RET-01] [XYZ-1]', ['RET-01']), 'unknown'));
          test('works on a real toy model answer', async () => {
            const r = await AI.chat({ system: '[RET-01] Unworn items can be returned within 30 days of delivery.', messages: [{ role: 'user', content: 'Can unworn items be returned after delivery?' }] });
            assertEqual(checkCitation(r.text, ['RET-01']), 'ok');
          });
        `,
        hint: 'answer.match(/\\[[A-Z]+-\\d+\\]/g) returns every citation, or null if there is none.'
      }
    ],
    quiz: [
      { q: 'What is a foundation model?', options: ['A small model trained for one task', 'A large, general model trained once and used for many tasks', 'A database of answers', 'A rule engine'], answer: 1, explain: 'One model can classify, summarise, write code and chat.' },
      { q: 'In AI engineering, the work usually starts with…', options: ['Labelling data', 'Training a model', 'An existing model and a product prototype', 'Buying GPUs'], answer: 2, explain: 'The order flips compared with classic ML engineering.' },
      { q: 'Where does most AI engineering happen?', options: ['The infrastructure layer', 'The model layer', 'The application layer', 'The chip design layer'], answer: 2, explain: 'Prompts, context, retrieval, tools, evaluation and monitoring.' },
      { q: 'Why test an AI feature with many examples instead of one?', options: ['Models are probabilistic: one good answer says little about the rest', 'APIs require it', 'It is cheaper', 'One example always fails'], answer: 0, explain: 'You need a pass rate over realistic cases.' },
      { q: 'How should your system treat model output?', options: ['As trusted data', 'As untrusted input that must be validated', 'As always correct if it sounds confident', 'As a database record'], answer: 1, explain: 'Validate format, sources and safety before using it.' },
      { q: 'Which is the hardest problem in AI engineering, according to this lesson?', options: ['Making the first prototype', 'Knowing whether open-ended output is good, and keeping it good', 'Writing HTML', 'Choosing a font'], answer: 1, explain: 'Evaluation is where most of the effort goes.' }
    ],
    project: {
      id: 'wa-project',
      kind: 'decision',
      title: 'Pitch an AI feature',
      instructions: '<p>Pick a product you know (a library app, a food delivery app, a school timetable). Propose one AI feature for it and describe it the way an AI engineer would.</p>',
      prompts: [
        { label: 'The feature, the user and the problem it solves', rows: 3 },
        { label: 'Which layers of the stack it touches, and what you would build first', rows: 3 },
        { label: 'What happens when the model is wrong, slow or unavailable', rows: 3 }
      ],
      checklist: [
        'Names a specific user and a specific problem, not "add AI".',
        'Starts with an existing model in the application layer, not training.',
        'Says how a wrong answer is caught or limited (validation, human review, undo).',
        'Has a fallback when the model is slow or down.',
        'Mentions how you would know the feature is good (examples to test with).'
      ],
      model: `<ul>
        <li><b>Feature:</b> in a library app, "Find me a book like…": readers describe what they enjoyed, and the app suggests three books <i>from the library's own catalogue</i> with a one-line reason each.</li>
        <li><b>Layers and first build:</b> application layer only. Retrieve candidate books from the catalogue by description, then ask a hosted model to pick three and explain. First version: a prompt, a catalogue search and 30 test requests from real librarians.</li>
        <li><b>When it goes wrong:</b> every suggested title is checked against the catalogue, so the model cannot invent books. If the model is slow (over 5 s) or down, show the plain catalogue search results instead. Readers can mark a suggestion "not helpful", which we review weekly.</li>
      </ul>`,
      hint: 'Pretend you have to convince a sceptical engineering manager.'
    }
  });
})();
