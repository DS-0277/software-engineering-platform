(function () {
  window.LESSONS.push({
    id: 'structured-output',
    title: 'Structured Output and Validation',
    summary: 'Getting machine-readable answers: JSON mode, JSON Schema and strict structured outputs that constrain decoding, tool definitions as a schema, why a valid shape is not a correct value, validating in code, and repairing or retrying when output fails.',
    sections: [
      {
        heading: 'From text to data',
        html: `
          <p>Many AI features do not show the model\'s text to anyone. They <b>use</b> it: save extracted fields to a database, route a ticket, fill a form, call a function. For that you need output your code can parse, almost always <b>JSON</b> with a known shape.</p>
          <p>There are three levels of control, from weakest to strongest:</p>
          <table class="tbl">
            <tr><th>Approach</th><th>How</th><th>Guarantee</th></tr>
            <tr><td><b>Ask nicely</b></td><td>"Reply only with JSON like {"label": …}", plus an example</td><td>None. Usually works; sometimes adds prose, code fences or trailing commas</td></tr>
            <tr><td><b>JSON mode</b></td><td>An API flag that forces syntactically valid JSON</td><td>Valid JSON, but any shape</td></tr>
            <tr><td><b>Structured outputs</b> (strict schema)</td><td>You send a JSON Schema; the provider constrains decoding to it</td><td>Output matches the schema\'s shape</td></tr>
          </table>
          <p>Strict structured outputs are now offered by the major providers (names and options differ: a <code>response_format</code> with a <code>json_schema</code>, an output format option, or a tool\'s <code>input_schema</code>). Use them whenever code consumes the answer.</p>`
      },
      {
        heading: 'How constrained decoding works',
        html: `
          <p>Lesson 2.5 showed that the model produces a probability for every possible next token, and a sampler picks one. With a schema, the provider adds a step: before sampling, it <b>removes every token that would break the schema</b> at this point. If the JSON so far is <code>{"priority": "</code> and the schema says priority is one of <code>low</code>, <code>normal</code>, <code>high</code>, then only tokens that can start one of those words survive.</p>
          <p>The model literally cannot write invalid output. The widget below shows the allowed and blocked tokens at each step.</p>
          <p>Limits to know: providers support a <b>subset</b> of JSON Schema (often no complex conditionals or unusual formats), the first request with a new schema can be slower while it is compiled, and very large schemas may be rejected.</p>`
      },
      {
        heading: 'Designing the schema',
        html: `
          <pre class="w-code">{
  "type": "object",
  "properties": {
    "category": { "type": "string", "enum": ["billing", "delivery", "returns", "other"] },
    "order_id": { "type": ["string", "null"], "description": "Like A-1234, or null if not mentioned" },
    "urgent":   { "type": "boolean" },
    "summary":  { "type": "string", "description": "One sentence for the agent" }
  },
  "required": ["category", "order_id", "urgent", "summary"],
  "additionalProperties": false
}</pre>
          <ul>
            <li><b>Use enums</b> for fixed choices; they remove a whole class of errors.</li>
            <li><b>Allow null</b> for things that may be missing, so the model is not forced to invent a value.</li>
            <li><b>Describe fields.</b> Descriptions are read by the model and act as instructions.</li>
            <li><b>Put reasoning first</b> if you want it: a <code>"reasoning"</code> field before the <code>"answer"</code> field lets the model think before committing, because it writes fields in order.</li>
            <li><b>Keep it flat and small.</b> Deeply nested, huge schemas are harder for the model and for you.</li>
          </ul>`
      },
      {
        heading: 'Shape is not truth',
        html: `
          <p>A schema guarantees the <b>shape</b>, not the <b>content</b>. The model can still return <code>"order_id": "A-9999"</code> when the email said A-1234, or <code>"urgent": false</code> for a furious customer. So you still validate in code:</p>
          <ul>
            <li><b>Business rules</b>: the order id exists in your database; the refund amount is not above the order total; dates are in the future.</li>
            <li><b>Cross-checks</b>: the extracted order id actually appears in the source text.</li>
            <li><b>Refusals and edge cases</b>: some APIs return a separate refusal instead of schema output when the model declines; output can also be cut off by max_tokens, leaving invalid JSON. Check the stop reason.</li>
          </ul>
          <p>Without strict mode (older models, some open models), also parse defensively: strip code fences, find the first <code>{</code>, catch parse errors, and validate the shape yourself.</p>`,
        examples: [
          {
            code: `function parseModelJson(text) {
  const cleaned = text.replace(/^\`\`\`(json)?/m, '').replace(/\`\`\`\\s*$/m, '');
  const start = cleaned.indexOf('{'), end = cleaned.lastIndexOf('}');
  if (start === -1 || end < start) return { ok: false, error: 'no JSON object found' };
  try { return { ok: true, value: JSON.parse(cleaned.slice(start, end + 1)) }; }
  catch (e) { return { ok: false, error: e.message }; }
}
console.log(parseModelJson('Sure! Here it is:\\n\`\`\`json\\n{"category": "billing", "urgent": true}\\n\`\`\`'));
console.log(parseModelJson('{"category": "billing",}'));`
          }
        ]
      },
      {
        heading: 'Repair and retry',
        html: `
          <p>When validation fails, you have options, in order of preference:</p>
          <ol>
            <li><b>Retry with the error.</b> Send the model its output and the validation error ("order_id A-9999 is not in the email") and ask for a corrected version. One retry fixes most problems.</li>
            <li><b>Fall back</b> to a stronger model for this request.</li>
            <li><b>Send to a human</b> (a review queue) if the decision matters.</li>
            <li><b>Use a safe default</b> such as <code>category: "other"</code> when a wrong guess is cheap.</li>
          </ol>
          <p>Log every validation failure. A rising failure rate after a prompt or model change is an early warning.</p>`,
        tip: 'Cap repair attempts at one or two. If the model cannot fix it with the error in front of it, a fifth try rarely helps.'
      }
    ],
    mistakes: [
      'Parsing free text with regular expressions when structured outputs are available.',
      'Trusting values because the shape is valid.',
      'Forcing a value for a field that may legitimately be missing, so the model invents one.',
      'Ignoring max_tokens cut-offs, which leave half a JSON object.',
      'Retrying forever on validation failures.'
    ],
    recap: [
      'When code consumes the answer, use strict structured outputs (a JSON Schema), not just "reply in JSON".',
      'Constrained decoding removes tokens that would break the schema, so the shape is guaranteed.',
      'Design small, flat schemas with enums, nullable fields, descriptions, and reasoning before the answer if needed.',
      'A valid shape is not a correct value: validate business rules and cross-check against the source.',
      'On failure, retry once with the error, then fall back, escalate to a human, or use a safe default.'
    ],
    exercises: [
      {
        id: 'so-which',
        kind: 'scenario',
        type: 'sort',
        title: 'What catches it?',
        instructions: '<p>For each problem, what catches it: the strict schema itself, or your own validation code?</p>',
        buckets: ['Strict schema', 'Your validation code'],
        items: [
          { text: 'category is "shipping" but must be one of billing, delivery, returns, other', bucket: 'Strict schema', why: 'An enum makes this impossible.' },
          { text: 'The model writes a sentence before the JSON', bucket: 'Strict schema', why: 'Constrained decoding allows only schema output.' },
          { text: 'order_id is A-9999 but the email said A-1234', bucket: 'Your validation code', why: 'Valid shape, wrong value: cross-check with the source.' },
          { text: 'A required field is missing', bucket: 'Strict schema', why: 'required fields are enforced.' },
          { text: 'The refund amount is larger than the order total', bucket: 'Your validation code', why: 'A business rule the schema cannot know.' },
          { text: 'The delivery date is in the past', bucket: 'Your validation code', why: 'Content, not shape.' }
        ],
        hint: 'Is it about the form of the JSON or about whether it is true?'
      },
      {
        id: 'so-null',
        kind: 'scenario',
        type: 'choice',
        title: 'The invented phone numbers',
        instructions: '<p>An extraction schema has <code>"phone": { "type": "string" }</code> as a required field. For emails with no phone number, the model returns plausible-looking made-up numbers. Best fix?</p>',
        options: [
          { text: 'Make phone nullable (type string or null), describe it as "null if no phone number is in the email", and cross-check that any number appears in the text', why: 'Yes. Give the model a legal way to say "missing", and verify values against the source.' },
          { text: 'Lower the temperature', why: 'The schema still forces a string, so the model still has to invent one.' },
          { text: 'Remove the schema and parse text instead', why: 'Loses the shape guarantee and does not fix the cause.' },
          { text: 'Add "DO NOT MAKE UP NUMBERS" in capitals', why: 'The schema still requires a string; give it a null option.' }
        ],
        answer: 0,
        hint: 'What is the model allowed to output when there is no phone number?'
      },
      {
        id: 'so-validate',
        title: 'A small schema validator',
        instructions: `<p>Write <code>validate(schema, value)</code> that returns an array of error strings (empty if valid) for this small subset of JSON Schema:</p>
          <ul>
            <li><code>schema.type</code> is <code>'object'</code> with <code>properties</code>, <code>required</code> (array) and optional <code>additionalProperties: false</code>.</li>
            <li>Each property has <code>type</code>: one of <code>'string'</code>, <code>'number'</code>, <code>'boolean'</code>, or an array of types that may include <code>'null'</code>. It may have an <code>enum</code>.</li>
          </ul>
          <p>Error messages, exactly: <code>'not an object'</code>, <code>'missing NAME'</code>, <code>'unexpected NAME'</code>, <code>'NAME should be TYPE'</code> (TYPE joined with <code>' or '</code> if it is an array), <code>'NAME must be one of A, B, C'</code>. Check in this order: object, then required fields in order, then each key of the value in order (unexpected, then type, then enum).</p>`,
        starter: `function validate(schema, value) {
}

const schema = {
  type: 'object',
  properties: {
    category: { type: 'string', enum: ['billing', 'delivery', 'returns', 'other'] },
    order_id: { type: ['string', 'null'] },
    urgent: { type: 'boolean' }
  },
  required: ['category', 'order_id', 'urgent'],
  additionalProperties: false
};
console.log(validate(schema, { category: 'billing', order_id: null, urgent: true }));
console.log(validate(schema, { category: 'shipping', urgent: 'yes', mood: 'cross' }));`,
        solution: `function validate(schema, value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return ['not an object'];
  const errors = [];
  for (const name of schema.required || []) if (!(name in value)) errors.push('missing ' + name);
  const typeOf = (v) => (v === null ? 'null' : typeof v);
  for (const name of Object.keys(value)) {
    const prop = schema.properties[name];
    if (!prop) { if (schema.additionalProperties === false) errors.push('unexpected ' + name); continue; }
    const types = Array.isArray(prop.type) ? prop.type : [prop.type];
    if (!types.includes(typeOf(value[name]))) { errors.push(name + ' should be ' + types.join(' or ')); continue; }
    if (prop.enum && !prop.enum.includes(value[name])) errors.push(name + ' must be one of ' + prop.enum.join(', '));
  }
  return errors;
}

const schema = {
  type: 'object',
  properties: {
    category: { type: 'string', enum: ['billing', 'delivery', 'returns', 'other'] },
    order_id: { type: ['string', 'null'] },
    urgent: { type: 'boolean' }
  },
  required: ['category', 'order_id', 'urgent'],
  additionalProperties: false
};
console.log(validate(schema, { category: 'billing', order_id: null, urgent: true }));
console.log(validate(schema, { category: 'shipping', urgent: 'yes', mood: 'cross' }));`,
        tests: `
          const schema = { type: 'object', properties: { category: { type: 'string', enum: ['billing', 'delivery', 'returns', 'other'] }, order_id: { type: ['string', 'null'] }, urgent: { type: 'boolean' } }, required: ['category', 'order_id', 'urgent'], additionalProperties: false };
          test('a valid object has no errors', () => assertEqual(validate(schema, { category: 'billing', order_id: null, urgent: true }), []));
          test('not an object', () => { assertEqual(validate(schema, 'hi'), ['not an object']); assertEqual(validate(schema, null), ['not an object']); assertEqual(validate(schema, []), ['not an object']); });
          test('all the errors, in order', () => assertEqual(validate(schema, { category: 'shipping', urgent: 'yes', mood: 'cross' }), ['missing order_id', 'category must be one of billing, delivery, returns, other', 'urgent should be boolean', 'unexpected mood']));
          test('nullable types', () => assertEqual(validate(schema, { category: 'other', order_id: 5, urgent: false }), ['order_id should be string or null']));
          test('extra keys allowed without additionalProperties: false', () => assertEqual(validate({ ...schema, additionalProperties: undefined }, { category: 'other', order_id: 'A-1', urgent: false, x: 1 }), []));
        `,
        hint: 'Map null to "null" when checking types, because typeof null is "object".'
      }
    ],
    quiz: [
      { q: 'What does strict structured output (a JSON Schema) guarantee?', options: ['The output matches the schema\'s shape', 'The values are correct', 'The answer is short', 'No hallucination'], answer: 0, explain: 'Shape, not truth.' },
      { q: 'How does constrained decoding enforce a schema?', options: ['It removes tokens that would break the schema before sampling', 'It retries until valid', 'It edits the output afterwards', 'It lowers temperature'], answer: 0, explain: 'Invalid tokens are never candidates.' },
      { q: 'A field may be missing from the source. In the schema it should be…', options: ['Nullable, with a description saying when to use null', 'A required string', 'Removed', 'An enum of one value'], answer: 0, explain: 'Otherwise the model must invent a value.' },
      { q: 'Why put a "reasoning" field before "answer"?', options: ['The model writes fields in order, so it reasons before committing', 'JSON requires alphabetical order', 'It is cheaper', 'It hides the reasoning'], answer: 0, explain: 'Order of generation matters.' },
      { q: 'The output is half a JSON object. Most likely cause?', options: ['It was cut off by max_tokens', 'The schema is wrong', 'The temperature is 0', 'The key expired'], answer: 0, explain: 'Check the stop reason.' },
      { q: 'Validation fails. A good first step?', options: ['Retry once, sending the error back to the model', 'Retry ten times silently', 'Store the invalid output', 'Delete the record'], answer: 0, explain: 'Most errors get fixed with the error in view.' }
    ],
    project: {
      id: 'so-project',
      title: 'Extract, validate, repair',
      instructions: `<p>Build an extraction loop with one repair attempt. Write <code>async function extract(email, ask)</code> where <code>ask(messages)</code> is a function that calls a model and resolves to its <b>text</b>. (The tests pass in fake models.)</p>
        <ol>
          <li>Call <code>ask([{ role: 'user', content: 'Extract JSON {order_id, urgent} from:\\n' + email }])</code>.</li>
          <li>Parse the text as JSON (catch errors). Check: <code>order_id</code> is a string that <b>appears in the email</b> or is <code>null</code>; <code>urgent</code> is a boolean. Collect error strings.</li>
          <li>If valid, return <code>{ ok: true, value, attempts: 1 }</code>.</li>
          <li>If not, call <code>ask</code> once more with the first message, an <code>assistant</code> message containing the bad text, and a <code>user</code> message <code>'Fix these problems and reply with JSON only: ' + errors.join('; ')</code>. Validate again; return <code>{ ok: true, value, attempts: 2 }</code> or <code>{ ok: false, errors, attempts: 2 }</code>.</li>
        </ol>
        <p>Use these error strings: <code>'invalid JSON'</code>, <code>'order_id not in email'</code>, <code>'urgent must be boolean'</code>.</p>`,
      starter: `async function extract(email, ask) {
}

const email = 'Hi, order A-1234 never arrived and I need it for tomorrow!';
const replies = ['{"order_id": "A-9999", "urgent": true}', '{"order_id": "A-1234", "urgent": true}'];
const fake = async () => replies.shift();
console.log(await extract(email, fake));`,
      solution: `function check(text, email) {
  let value;
  try { value = JSON.parse(text); } catch (e) { return { errors: ['invalid JSON'] }; }
  const errors = [];
  if (value.order_id !== null && !(typeof value.order_id === 'string' && email.includes(value.order_id))) errors.push('order_id not in email');
  if (typeof value.urgent !== 'boolean') errors.push('urgent must be boolean');
  return { value, errors };
}

async function extract(email, ask) {
  const first = { role: 'user', content: 'Extract JSON {order_id, urgent} from:\\n' + email };
  const text1 = await ask([first]);
  const r1 = check(text1, email);
  if (!r1.errors.length) return { ok: true, value: r1.value, attempts: 1 };
  const text2 = await ask([first, { role: 'assistant', content: text1 }, { role: 'user', content: 'Fix these problems and reply with JSON only: ' + r1.errors.join('; ') }]);
  const r2 = check(text2, email);
  if (!r2.errors.length) return { ok: true, value: r2.value, attempts: 2 };
  return { ok: false, errors: r2.errors, attempts: 2 };
}

const email = 'Hi, order A-1234 never arrived and I need it for tomorrow!';
const replies = ['{"order_id": "A-9999", "urgent": true}', '{"order_id": "A-1234", "urgent": true}'];
const fake = async () => replies.shift();
console.log(await extract(email, fake));`,
      tests: `
        const email = 'Hi, order A-1234 never arrived and I need it for tomorrow!';
        const scripted = (list) => { const seen = []; const f = async (m) => { seen.push(m); return list.shift(); }; f.seen = seen; return f; };
        test('valid first time', async () => assertEqual(await extract(email, scripted(['{"order_id": "A-1234", "urgent": true}'])), { ok: true, value: { order_id: 'A-1234', urgent: true }, attempts: 1 }));
        test('null order id is allowed', async () => assertEqual((await extract('Where is my parcel?', scripted(['{"order_id": null, "urgent": false}']))).ok, true));
        test('repairs a wrong order id', async () => assertEqual(await extract(email, scripted(['{"order_id": "A-9999", "urgent": true}', '{"order_id": "A-1234", "urgent": true}'])), { ok: true, value: { order_id: 'A-1234', urgent: true }, attempts: 2 }));
        test('sends the errors back', async () => { const f = scripted(['{"order_id": "A-9999", "urgent": "yes"}', '{"order_id": "A-1234", "urgent": true}']); await extract(email, f); const m = f.seen[1]; assertEqual(m.length, 3); assertEqual(m[1], { role: 'assistant', content: '{"order_id": "A-9999", "urgent": "yes"}' }); assertEqual(m[2].content, 'Fix these problems and reply with JSON only: order_id not in email; urgent must be boolean'); });
        test('gives up after one repair', async () => assertEqual(await extract(email, scripted(['oops', 'still not json'])), { ok: false, errors: ['invalid JSON'], attempts: 2 }));
      `,
      hint: 'Write a check(text, email) helper that returns { value, errors }, and use it twice.'
    }
  });
})();
