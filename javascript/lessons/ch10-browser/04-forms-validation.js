window.LESSONS.push({
  id: 'forms-validation',
  title: 'Forms & Validation',
  summary: 'Read what people type into forms, handle submit without reloading the page, use the browser\'s built-in validation, and show clear, accessible error messages.',
  sections: [
    {
      heading: 'Reading form values',
      html: `
        <p>Every form field has a <code>value</code> (always a <b>string</b>, even for <code>type="number"</code>). Checkboxes use <code>checked</code> instead.</p>
        <p>Instead of finding every field by id, you can use the form itself:</p>
        <ul>
          <li><code>form.elements.email</code> finds the field with <code>name="email"</code>.</li>
          <li><code>new FormData(form)</code> collects every named field at once. <code>Object.fromEntries(new FormData(form))</code> turns it into a plain object.</li>
        </ul>`,
      examples: [
        {
          preview: true,
          html: `<form id="f">
  <input name="name" value="Ada">
  <input name="age" type="number" value="36">
  <label><input name="news" type="checkbox" checked> newsletter</label>
</form>`,
          code: `const form = document.getElementById("f");
console.log(form.elements.name.value);
console.log(typeof form.elements.age.value, "→ use Number() to get a number:", Number(form.elements.age.value));
console.log("checkbox:", form.elements.news.checked);
console.log(Object.fromEntries(new FormData(form)));`
        }
      ]
    },
    {
      heading: 'The submit event',
      html: `
        <p>Listen for <code>submit</code> on the <b>form</b>, not <code>click</code> on the button: submit also fires when someone presses Enter in a field.</p>
        <p>By default the browser sends the form to a server and loads a new page. Call <code>event.preventDefault()</code> to stop that and handle the data in JavaScript instead.</p>`,
      examples: [
        {
          caption: 'Type something and press Enter or the button:',
          preview: true,
          html: `<form id="f">
  <input name="city" placeholder="Your city" required>
  <button>Save</button>
</form>
<p id="out"></p>`,
          code: `const form = document.getElementById("f");
form.addEventListener("submit", (event) => {
  event.preventDefault();                       // no page reload
  const data = Object.fromEntries(new FormData(form));
  document.getElementById("out").textContent = "Saved: " + data.city;
  form.reset();
});`
        }
      ]
    },
    {
      heading: 'Built-in validation',
      html: `
        <p>HTML can validate many things for free, before your submit handler even runs:</p>
        <table class="tbl">
          <tr><th>Attribute</th><th>Checks</th></tr>
          <tr><td><code>required</code></td><td>not empty</td></tr>
          <tr><td><code>type="email"</code>, <code>type="url"</code></td><td>looks like an email / URL</td></tr>
          <tr><td><code>minlength</code>, <code>maxlength</code></td><td>text length</td></tr>
          <tr><td><code>min</code>, <code>max</code>, <code>step</code></td><td>number range</td></tr>
          <tr><td><code>pattern="[A-Z]{3}"</code></td><td>matches a regular expression</td></tr>
        </table>
        <p>In JavaScript, <code>field.checkValidity()</code> returns true or false, <code>field.validity</code> says which rule failed, and <code>field.setCustomValidity("message")</code> adds your own rule (an empty string clears it). The CSS selectors <code>:invalid</code> and <code>:user-invalid</code> style invalid fields.</p>
        <p><b>Important:</b> browser validation is for convenience. Anyone can bypass it, so the <b>server must validate again</b>.</p>`,
      examples: [
        {
          preview: true,
          html: `<input id="code" pattern="[A-Z]{3}" required placeholder="3 capital letters">
<button id="check">Check</button>
<p id="out"></p>`,
          code: `const field = document.getElementById("code");
document.getElementById("check").addEventListener("click", () => {
  const v = field.validity;
  document.getElementById("out").textContent =
    field.checkValidity() ? "valid!" : v.valueMissing ? "it is empty" : v.patternMismatch ? "wrong pattern" : "invalid";
});`
        }
      ]
    },
    {
      heading: 'Custom validation and clear errors',
      html: `
        <p>For rules HTML cannot express ("passwords must match", "username is taken"), write a function that takes the values and returns the errors. Keeping it a <b>pure function</b> makes it easy to test and reuse on the server.</p>
        <p>Good error messages:</p>
        <ul>
          <li>appear <b>next to the field</b> they are about, and say <b>how to fix it</b> ("Use at least 8 characters", not "Invalid").</li>
          <li>are linked to the field for screen readers: set <code>aria-invalid="true"</code> on the field and point <code>aria-describedby</code> at the message's id.</li>
          <li>do not shout while someone is still typing: validate on <code>blur</code> or submit, then live on <code>input</code> once a field has been marked wrong.</li>
        </ul>`,
      examples: [
        {
          code: `function validateSignup({ email, password, confirm }) {
  const errors = {};
  if (!email.includes("@")) errors.email = "Enter an email address like name@example.com.";
  if (password.length < 8) errors.password = "Use at least 8 characters.";
  if (confirm !== password) errors.confirm = "The two passwords do not match.";
  return errors;
}
console.log(validateSignup({ email: "ada", password: "short", confirm: "shorter" }));
console.log(validateSignup({ email: "ada@example.com", password: "longenough", confirm: "longenough" }));`
        }
      ],
      tip: 'Never trust form data on the server just because the browser checked it. Client-side validation is for a friendly experience; server-side validation is for safety.'
    }
  ],
  exercises: [
    {
      id: 'form-validate',
      title: 'A validation function',
      instructions: `<p>Write <code>validateBooking({ name, guests, date })</code> that returns an object of error messages (empty when everything is fine):</p>
        <ul>
          <li><code>name</code>: required after trimming → <code>"Enter your name."</code></li>
          <li><code>guests</code> (a string from a form): must be a whole number from 1 to 8 → <code>"Guests must be 1 to 8."</code></li>
          <li><code>date</code>: required → <code>"Choose a date."</code></li>
        </ul>`,
      starter: `function validateBooking({ name, guests, date }) {
  const errors = {};

  return errors;
}`,
      hint: 'const n = Number(guests); if (!Number.isInteger(n) || n < 1 || n > 8) errors.guests = "...". Remember guests is a string, and "" becomes 0.',
      solution: `function validateBooking({ name, guests, date }) {
  const errors = {};
  if (!name.trim()) errors.name = "Enter your name.";
  const n = Number(guests);
  if (!Number.isInteger(n) || n < 1 || n > 8) errors.guests = "Guests must be 1 to 8.";
  if (!date) errors.date = "Choose a date.";
  return errors;
}`,
      tests: `
        test('valid booking', () => assertEqual(validateBooking({ name: 'Ada', guests: '4', date: '2025-06-01' }), {}));
        test('all wrong', () => assertEqual(validateBooking({ name: '  ', guests: '0', date: '' }), { name: 'Enter your name.', guests: 'Guests must be 1 to 8.', date: 'Choose a date.' }));
        test('guests edge cases', () => { assertEqual(Object.keys(validateBooking({ name: 'a', guests: '2.5', date: 'x' })), ['guests']); assertEqual(Object.keys(validateBooking({ name: 'a', guests: '9', date: 'x' })), ['guests']); assertEqual(validateBooking({ name: 'a', guests: '8', date: 'x' }), {}); });
      `
    },
    {
      id: 'form-submit',
      kind: 'dom',
      title: 'Handle a submit',
      instructions: `<p>When the form <code>#signup</code> is submitted: stop the page from reloading, read the <code>email</code> field, and write into <code>#msg</code> either <code>"Thanks, EMAIL!"</code> (when it contains <code>@</code>) or <code>"Please enter a valid email."</code>.</p>`,
      html: `<form id="signup">
  <input name="email" placeholder="you@example.com">
  <button>Sign up</button>
</form>
<p id="msg"></p>`,
      starter: `const form = document.getElementById("signup");

// listen for submit here
`,
      hint: 'form.addEventListener("submit", (e) => { e.preventDefault(); const email = form.elements.email.value; ... });',
      solution: `const form = document.getElementById("signup");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = form.elements.email.value;
  document.getElementById("msg").textContent = email.includes("@") ? "Thanks, " + email + "!" : "Please enter a valid email.";
});`,
      tests: `
        const form = doc.getElementById('signup');
        const submit = (v) => { form.elements.email.value = v; const ev = new Event('submit', { cancelable: true }); form.dispatchEvent(ev); return ev; };
        test('valid email', () => { const ev = submit('ada@example.com'); assertEqual(doc.getElementById('msg').textContent, 'Thanks, ada@example.com!'); assert(ev.defaultPrevented, 'Call preventDefault() so the page does not reload.'); });
        test('invalid email', () => { submit('ada'); assertEqual(doc.getElementById('msg').textContent, 'Please enter a valid email.'); });
      `
    },
    {
      id: 'form-aria',
      kind: 'dom',
      title: 'Show an accessible error',
      instructions: `<p>Write <code>showError(input, message)</code> and <code>clearError(input)</code>. <code>showError</code> puts the message into the element whose id is <code>input.id + "-error"</code>, and sets <code>aria-invalid="true"</code> and <code>aria-describedby</code> (that error element's id) on the input. <code>clearError</code> empties the message and removes both attributes.</p>`,
      html: `<label for="pw">Password</label>
<input id="pw" type="password">
<p id="pw-error" class="error"></p>`,
      starter: `function showError(input, message) {

}

function clearError(input) {

}`,
      hint: 'const box = document.getElementById(input.id + "-error"); box.textContent = message; input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", box.id);',
      solution: `function showError(input, message) {
  const box = document.getElementById(input.id + "-error");
  box.textContent = message;
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", box.id);
}

function clearError(input) {
  document.getElementById(input.id + "-error").textContent = "";
  input.removeAttribute("aria-invalid");
  input.removeAttribute("aria-describedby");
}`,
      tests: `
        const pw = doc.getElementById('pw');
        test('shows the error', () => { showError(pw, 'Use at least 8 characters.'); assertEqual(doc.getElementById('pw-error').textContent, 'Use at least 8 characters.'); assertEqual(pw.getAttribute('aria-invalid'), 'true'); assertEqual(pw.getAttribute('aria-describedby'), 'pw-error'); });
        test('clears the error', () => { showError(pw, 'x'); clearError(pw); assertEqual(doc.getElementById('pw-error').textContent, ''); assertEqual(pw.hasAttribute('aria-invalid'), false); assertEqual(pw.hasAttribute('aria-describedby'), false); });
      `
    }
  ],
  mistakes: [
    'Listening for click on the button instead of submit on the form.',
    'Forgetting preventDefault(), so the page reloads and your message disappears.',
    'Treating input values as numbers: "5" + 1 is "51".',
    'Relying on browser validation alone; the server must check again.'
  ],
  recap: [
    'field.value is always a string; checkboxes use checked; FormData collects a whole form.',
    'Handle submit on the form and call event.preventDefault().',
    'HTML attributes (required, type, pattern, min/max) give free validation; checkValidity() and setCustomValidity() control it from JS.',
    'Errors should sit next to the field, explain the fix, and be linked with aria-invalid and aria-describedby.'
  ],
  project: {
    id: 'form-project',
    kind: 'dom',
    title: 'Project: A sign-up form that checks itself',
    instructions: `<p>Make the form <code>#signup</code> work:</p>
      <ul>
        <li>On submit, prevent the reload and validate: <code>username</code> needs 3+ characters (<code>"At least 3 characters."</code>), <code>password</code> needs 8+ (<code>"At least 8 characters."</code>), and <code>confirm</code> must equal password (<code>"Passwords do not match."</code>).</li>
        <li>Show each error in <code>#FIELD-error</code> and set <code>aria-invalid="true"</code> on that field. Fields without an error get an empty message and no <code>aria-invalid</code>.</li>
        <li>If there are no errors, write <code>"Welcome, USERNAME!"</code> into <code>#result</code>; otherwise make <code>#result</code> empty.</li>
      </ul>`,
    html: `<form id="signup" novalidate>
  <label>Username <input id="username" name="username"></label>
  <p id="username-error"></p>
  <label>Password <input id="password" name="password" type="password"></label>
  <p id="password-error"></p>
  <label>Confirm <input id="confirm" name="confirm" type="password"></label>
  <p id="confirm-error"></p>
  <button>Create account</button>
</form>
<p id="result"></p>`,
    starter: `const form = document.getElementById("signup");

function validate(values) {
  const errors = {};
  // add the three rules here
  return errors;
}

form.addEventListener("submit", (e) => {
  // prevent the reload, validate, show the errors or the welcome
});`,
    hint: 'In the handler: const values = Object.fromEntries(new FormData(form)); const errors = validate(values); for (const name of ["username", "password", "confirm"]) { set the message and toggle aria-invalid } then fill #result.',
    solution: `const form = document.getElementById("signup");

function validate(values) {
  const errors = {};
  if (values.username.trim().length < 3) errors.username = "At least 3 characters.";
  if (values.password.length < 8) errors.password = "At least 8 characters.";
  if (values.confirm !== values.password) errors.confirm = "Passwords do not match.";
  return errors;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  const errors = validate(values);
  for (const name of ["username", "password", "confirm"]) {
    const field = document.getElementById(name);
    document.getElementById(name + "-error").textContent = errors[name] || "";
    if (errors[name]) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }
  document.getElementById("result").textContent = Object.keys(errors).length ? "" : "Welcome, " + values.username + "!";
});`,
    tests: `
      const form = doc.getElementById('signup');
      const fill = (u, p, c) => { form.elements.username.value = u; form.elements.password.value = p; form.elements.confirm.value = c; const ev = new Event('submit', { cancelable: true }); form.dispatchEvent(ev); return ev; };
      const err = (n) => doc.getElementById(n + '-error').textContent;
      test('shows every error', () => { const ev = fill('ab', 'short', 'other'); assert(ev.defaultPrevented, 'Prevent the reload.'); assertEqual([err('username'), err('password'), err('confirm')], ['At least 3 characters.', 'At least 8 characters.', 'Passwords do not match.']); assertEqual(doc.getElementById('password').getAttribute('aria-invalid'), 'true'); assertEqual(doc.getElementById('result').textContent, ''); });
      test('success clears errors', () => { fill('ab', 'x', 'y'); fill('ada', 'longpassword', 'longpassword'); assertEqual([err('username'), err('password'), err('confirm')], ['', '', '']); assertEqual(doc.getElementById('username').hasAttribute('aria-invalid'), false); assertEqual(doc.getElementById('result').textContent, 'Welcome, ada!'); });
      test('only the wrong field is marked', () => { fill('ada', 'longpassword', 'different'); assertEqual(doc.getElementById('confirm').getAttribute('aria-invalid'), 'true'); assertEqual(doc.getElementById('password').hasAttribute('aria-invalid'), false); });
    `,
    stretch: ['Validate a field on blur, and live on every input once it has been marked invalid.']
  },
  quiz: [
    { q: 'What type is input.value for <input type="number">?', options: ['number', 'string', 'bigint', 'it depends'], answer: 1, explain: 'Always a string. Convert with Number().' },
    { q: 'Why listen to submit instead of the button\'s click?', options: ['It is faster', 'Submit also fires when Enter is pressed', 'Click does not exist on buttons', 'No reason'], answer: 1, explain: 'It catches every way of sending the form.' },
    { q: 'What does event.preventDefault() do on submit?', options: ['Deletes the form', 'Stops the browser sending the form and reloading', 'Validates the form', 'Clears the inputs'], answer: 1, explain: 'Then JavaScript handles the data.' },
    { q: 'Is browser-side validation enough for security?', options: ['Yes', 'No, the server must validate again', 'Only with pattern', 'Only on HTTPS'], answer: 1, explain: 'Anyone can bypass the browser.' }
  ]
});
