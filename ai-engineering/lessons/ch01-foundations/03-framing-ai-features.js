(function () {
  window.LESSONS.push({
    id: 'framing-ai-features',
    title: 'Framing an AI Feature',
    summary: 'Turn a vague idea ("add AI") into a task you can build and test: the user, the input, the output, the next action and what happens when the model is unsure. The kinds of tasks models are good at, when plain code is better, the cost of mistakes, and writing acceptance criteria.',
    sections: [
      {
        heading: '"Add AI" is not a task',
        html: `
          <figure class="ai-cover"><img src="images/oak-routing.jpg" alt="A clay ticket tile on an oak track that branches into three coloured sorting trays."><figcaption>Framing turns a fuzzy idea into a clear mapping: this input, this output, this next step.</figcaption></figure>
          <p>Most failed AI features fail before a line of code is written. Someone says "let's add AI to support" and a team builds a chatbot nobody asked for, with no idea what "working" means. <b>Framing</b> is the habit of turning an idea into a precise task. A well-framed task answers five questions:</p>
          <ol>
            <li><b>Who is the user</b> and what are they trying to get done?</li>
            <li><b>What is the input?</b> A support email, a photo of a receipt, a spoken question.</li>
            <li><b>What is the output?</b> A category, a short answer with a source, a filled form, a draft reply.</li>
            <li><b>What happens next?</b> Who or what uses the output, and how much damage can a wrong one do?</li>
            <li><b>What happens when the model is unsure or wrong?</b> A fallback, a human, an undo button.</li>
          </ol>
          <p>"Add AI to support" becomes: <i>"When a support email arrives, assign it to one of Billing, Shipping, Technical or Other, so it reaches the right team within a minute. If the model is not confident, send it to the general queue. A misrouted email costs about 10 minutes of a person's time."</i> That you can build, test and improve.</p>`
      },
      {
        heading: 'Kinds of tasks',
        html: `
          <p>Most AI features are one of a handful of task shapes. Knowing the shape tells you how to build and how to check it.</p>
          <table class="tbl">
            <tr><th>Shape</th><th>Example</th><th>How you check it</th></tr>
            <tr><td><b>Classify</b></td><td>Route an email, flag spam, detect the language</td><td>Exact match against a labelled answer; easy to measure</td></tr>
            <tr><td><b>Extract</b></td><td>Pull the total and date from a receipt; names from a contract</td><td>Field-by-field comparison; schema validation</td></tr>
            <tr><td><b>Transform</b></td><td>Translate, summarise, rewrite in plain language</td><td>Harder: compare with references, rubrics, judges</td></tr>
            <tr><td><b>Generate</b></td><td>Draft a reply, write product descriptions, write code</td><td>Rubrics, tests (for code), human review</td></tr>
            <tr><td><b>Answer</b></td><td>Answer questions from documents</td><td>Is it correct, grounded in the source, and cited?</td></tr>
            <tr><td><b>Act</b></td><td>Book a meeting, issue a refund, run a query (agents)</td><td>Did the right action happen, and nothing else?</td></tr>
          </table>
          <p>Closed tasks (classify, extract) are the easiest to build well, because "correct" is clear. Open tasks (generate, act) are where models shine and where evaluation is hardest. A good trick is to turn open tasks into closed ones where you can: instead of "write a reply", first "classify the request", then "fill this reply template".</p>`
      },
      {
        heading: 'When not to use AI',
        html: `
          <p>A language model is a slow, costly, probabilistic way to compute something. Sometimes that is exactly right; often plain code is better. Use the explorer to judge a few ideas, then keep these rules in mind:</p>
          <ul>
            <li><b>If a simple rule works, use the rule.</b> Checking whether an order number has 8 digits does not need a model. Neither does sorting by date.</li>
            <li><b>If the answer must be exact and complete,</b> such as tax calculations, account balances or legal deadlines, compute it with code and let the model at most explain it.</li>
            <li><b>If you cannot tolerate occasional mistakes and cannot check the output,</b> do not automate it with a model. Assist a human instead.</li>
            <li><b>If the input is messy human language, images or audio,</b> and the output can be checked or corrected, a model is often the best tool available.</li>
          </ul>
          <p>The question is never "can a model do this?" (it usually can, sometimes) but "is a model the best way to do this, given the cost of its mistakes?"</p>`
      },
      {
        heading: 'Automate, assist or augment',
        html: `
          <p>The <b>cost of a mistake</b> decides how much control you give the model:</p>
          <ul>
            <li><b>Automate:</b> the model acts alone. Fine when mistakes are cheap and reversible: tagging photos, routing emails to a queue where people will see them anyway.</li>
            <li><b>Assist:</b> the model drafts, a person approves. Right when mistakes are costly but checking is quick: draft replies to customers, suggested refunds, code review comments.</li>
            <li><b>Augment:</b> the model informs a person who decides. Right when mistakes are serious: medical notes, loan decisions, legal research. The model finds and summarises; the human judges.</li>
          </ul>
          <p>Many products start as "assist" and move to "automate" for the cases where the model has proven reliable, measured on real data. This is often called <b>human-in-the-loop</b>.</p>`
      },
      {
        heading: 'Acceptance criteria',
        html: `
          <p>Before building, write down what "good enough to ship" means, in numbers you can measure. Good acceptance criteria cover quality, the failure path, speed and cost:</p>
          <ul>
            <li>"Routes at least <b>90%</b> of emails in our 300-email test set to the right team."</li>
            <li>"When unsure, sends to the general queue; never sends a Billing email to Shipping with high confidence more than <b>1%</b> of the time."</li>
            <li>"95% of emails routed within <b>3 seconds</b>."</li>
            <li>"Costs under <b>$0.002</b> per email."</li>
          </ul>
          <p>Writing these down early forces the important conversations (what does a mistake cost? how fast is fast enough?) and gives you a target for every later change. You will build the test set itself in the Evaluation chapter.</p>`,
        tip: 'If nobody can say what a wrong answer costs, you are not ready to choose between automate, assist and augment.'
      },
      {
        heading: 'Confidence and handoff in code',
        html: `<p>A common pattern: the model (or a scoring step) returns a label and a confidence; code decides what to do with it. The threshold is a product decision, tuned on test data.</p>`,
        examples: [
          {
            code: `// what the model returned for four emails: a team and how sure it was (0 to 1)
const results = [
  { email: 'Charged twice for my order',     team: 'Billing',   confidence: 0.96 },
  { email: 'Parcel stuck in customs',         team: 'Shipping',  confidence: 0.88 },
  { email: 'App crashes and I was charged',   team: 'Technical', confidence: 0.51 },
  { email: 'Hello??',                         team: 'Other',     confidence: 0.40 }
];

const THRESHOLD = 0.8;   // below this, a person decides

for (const r of results) {
  const route = r.confidence >= THRESHOLD ? r.team : 'General queue (human)';
  console.log(r.email.padEnd(32), '→', route);
}`
          }
        ]
      }
    ],
    mistakes: [
      'Starting from a technology ("we need a chatbot") instead of a user problem.',
      'Using a model where a simple rule or a database query would be exact, fast and free.',
      'Letting a model act alone on costly, irreversible decisions.',
      'Shipping without acceptance criteria, so nobody can say whether a change made it better.',
      'Forgetting the "not sure" path: every feature needs a handoff.'
    ],
    recap: [
      'Frame a task by user, input, output, next action, and what happens when the model is unsure.',
      'Task shapes: classify, extract, transform, generate, answer, act. Closed shapes are easier to check.',
      'Use plain code when a rule works or when the answer must be exact.',
      'The cost of a mistake decides between automate, assist and augment.',
      'Write measurable acceptance criteria for quality, failure handling, speed and cost before building.'
    ],
    exercises: [
      {
        id: 'fr-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Model, rule, or human?',
        instructions: '<p>For each idea, decide the best approach.</p>',
        buckets: ['Use a model', 'Use plain code', 'Model assists a human'],
        items: [
          { text: 'Detect which language a customer review is written in', bucket: 'Use a model', why: 'Messy text, cheap mistakes, easy to check.' },
          { text: 'Check that a postcode has the right format', bucket: 'Use plain code', why: 'A regular expression is exact, fast and free.' },
          { text: 'Calculate VAT on an invoice', bucket: 'Use plain code', why: 'It must be exact. Arithmetic belongs in code.' },
          { text: 'Draft replies to angry customer emails', bucket: 'Model assists a human', why: 'Models write well, but a wrong tone or promise is costly, and checking a draft is quick.' },
          { text: 'Suggest which clauses in a contract look unusual for a lawyer to review', bucket: 'Model assists a human', why: 'High stakes: the model finds, the lawyer decides.' },
          { text: 'Tag holiday photos with what is in them', bucket: 'Use a model', why: 'Images need a model; a wrong tag is harmless and easy to fix.' },
          { text: 'Sort orders by delivery date', bucket: 'Use plain code', why: 'A one-line sort.' },
          { text: 'Summarise a long support thread for the next agent', bucket: 'Use a model', why: 'Messy text, and the agent reading it can still open the full thread.' }
        ],
        hint: 'Ask: is there an exact rule? And what does a mistake cost?'
      },
      {
        id: 'fr-shape',
        kind: 'scenario',
        type: 'choice',
        title: 'Make it checkable',
        instructions: '<p>A team wants the model to "write a reply to every refund request". Quality is hard to measure. Which reframing makes the feature easiest to build and check?</p>',
        options: [
          { text: 'Ask the model to write better replies', why: 'Still open-ended and unmeasurable.' },
          { text: 'First classify the request (eligible / not eligible / needs info) and extract the order number, then fill an approved reply template', why: 'Yes. Two closed tasks with clear right answers, and the wording is approved in advance.' },
          { text: 'Use a bigger model', why: 'Might help a little; does not make quality measurable.' },
          { text: 'Let customers rate replies and hope', why: 'Feedback helps later, but you need a way to check before shipping.' }
        ],
        answer: 1,
        hint: 'Turn an open task into closed ones.'
      },
      {
        id: 'fr-route',
        title: 'Route with a threshold',
        instructions: `<p>Write <code>route(results, threshold)</code>. Each result is <code>{ id, team, confidence }</code>. Return an object with two arrays of ids:</p>
          <ul>
            <li><code>auto</code>: results with confidence <b>at or above</b> the threshold, whose team is not <code>'Other'</code>,</li>
            <li><code>human</code>: everything else, in the original order.</li>
          </ul>`,
        starter: `function route(results, threshold) {
  // return { auto: [...ids], human: [...ids] }
}

console.log(route([
  { id: 1, team: 'Billing', confidence: 0.95 },
  { id: 2, team: 'Shipping', confidence: 0.6 },
  { id: 3, team: 'Other', confidence: 0.99 }
], 0.8));`,
        solution: `function route(results, threshold) {
  const auto = [], human = [];
  for (const r of results) {
    if (r.confidence >= threshold && r.team !== 'Other') auto.push(r.id);
    else human.push(r.id);
  }
  return { auto, human };
}

console.log(route([
  { id: 1, team: 'Billing', confidence: 0.95 },
  { id: 2, team: 'Shipping', confidence: 0.6 },
  { id: 3, team: 'Other', confidence: 0.99 }
], 0.8));`,
        tests: `
          const R = [{ id: 1, team: 'Billing', confidence: 0.95 }, { id: 2, team: 'Shipping', confidence: 0.6 }, { id: 3, team: 'Other', confidence: 0.99 }, { id: 4, team: 'Technical', confidence: 0.8 }];
          test('splits by threshold', () => assertEqual(route(R, 0.8), { auto: [1, 4], human: [2, 3] }));
          test('Other always goes to a human', () => assert(route(R, 0).human.includes(3), 'Other should go to a human'));
          test('a stricter threshold sends more to humans', () => assertEqual(route(R, 0.9), { auto: [1], human: [2, 3, 4] }));
          test('empty input', () => assertEqual(route([], 0.5), { auto: [], human: [] }));
        `,
        hint: 'One loop, two arrays. "At or above" means >=.'
      }
    ],
    quiz: [
      { q: 'Which is a well-framed AI task?', options: ['"Use AI in support"', '"Route each support email to one of four teams within a minute; unsure ones go to a general queue"', '"Build a chatbot"', '"Make support smarter"'], answer: 1, explain: 'It names the input, output, next step and the unsure path.' },
      { q: 'Checking whether an email address contains an @ sign should be done with…', options: ['A frontier model', 'Plain code', 'A human', 'Fine-tuning'], answer: 1, explain: 'An exact rule exists.' },
      { q: 'A model suggests loan decisions. Mistakes are serious. Which mode fits?', options: ['Automate', 'Augment: the model informs, a person decides', 'Ignore the model', 'Let customers decide'], answer: 1, explain: 'High stakes keep a human as the decision-maker.' },
      { q: 'Why are classification tasks easier to evaluate than generation tasks?', options: ['There is a clear right answer to compare with', 'They use fewer tokens', 'Models are better at them', 'They do not need data'], answer: 0, explain: 'Exact match against labels.' },
      { q: 'Good acceptance criteria are…', options: ['"It should feel smart"', 'Measurable targets for quality, failure handling, speed and cost', 'Written after launch', 'The model\'s benchmark score'], answer: 1, explain: 'Numbers you can test before shipping.' },
      { q: 'Raising the confidence threshold for automatic routing will usually…', options: ['Send more items to humans and make automatic routes more accurate', 'Send fewer items to humans', 'Change nothing', 'Make the model faster'], answer: 0, explain: 'Fewer, surer automatic decisions.' }
    ],
    project: {
      id: 'fr-project',
      kind: 'steps',
      title: 'Frame a receipt scanner',
      instructions: '<p>A finance team wants "AI for expenses". Employees photograph receipts; today a person types each one in. Frame the feature.</p>',
      steps: [
        {
          id: 'fr-proj-shape',
          kind: 'scenario',
          type: 'choice',
          title: 'Pick the task shape',
          instructions: '<p>What is the core task?</p>',
          options: [
            { text: 'Generate: write a description of each receipt', why: 'Nobody needs prose; they need fields.' },
            { text: 'Extract: read merchant, date, total and currency into fields, then classify the expense category', why: 'Yes. Closed tasks with checkable answers.' },
            { text: 'Act: pay the expense automatically', why: 'Paying is a costly action; extraction comes first, approval stays human.' },
            { text: 'Answer: let employees chat about their receipts', why: 'Not the problem the team has.' }
          ],
          answer: 1,
          hint: 'What does the person typing receipts actually produce?'
        },
        {
          id: 'fr-proj-mode',
          kind: 'scenario',
          type: 'choice',
          title: 'How much control?',
          instructions: '<p>Totals over $500 need a manager\'s approval anyway. A wrong total paid out is costly. Which design fits best?</p>',
          options: [
            { text: 'Automate everything, including payment', why: 'Wrong totals would be paid without anyone noticing.' },
            { text: 'The model pre-fills the form; the employee confirms it; low-confidence fields are highlighted', why: 'Yes. Assist: checking a pre-filled form is fast, and the person catches the mistakes.' },
            { text: 'Do not use a model', why: 'Reading photos of receipts is exactly where models help.' },
            { text: 'Let the model decide which receipts need approval', why: 'The $500 rule is exact: keep it in code.' }
          ],
          answer: 1,
          hint: 'Mistakes are costly but quick to check.'
        },
        {
          id: 'fr-proj-criteria',
          kind: 'decision',
          title: 'Write the acceptance criteria',
          instructions: '<p>Write 3 to 5 measurable acceptance criteria for the receipt feature.</p>',
          prompts: [{ label: 'Acceptance criteria', rows: 6 }],
          checklist: [
            'A field-level accuracy target on a named test set (e.g. totals correct on 98% of 200 receipts).',
            'A rule for low confidence or unreadable photos (highlight, ask, or manual entry).',
            'A speed target (e.g. fields filled within 5 seconds).',
            'A cost target per receipt.',
            'Exact rules (like the $500 approval) stay in code.'
          ],
          model: `<ul>
            <li>On our test set of 200 real (anonymised) receipts: total and currency correct on at least <b>98%</b>, date on 97%, merchant on 95%.</li>
            <li>Any field with confidence below 0.8 is highlighted for the employee; unreadable photos ask for a retake.</li>
            <li>Fields appear within <b>5 seconds</b> of upload for 95% of receipts.</li>
            <li>Under <b>$0.01</b> per receipt in model costs.</li>
            <li>Approval for totals over $500 is enforced by code, not by the model.</li>
          </ul>`,
          hint: 'Quality, failure path, speed, cost.'
        }
      ]
    }
  });
})();
