(function () {
  window.LESSONS.push({
    id: 'authn-authz',
    title: 'Authentication and Authorization',
    summary: 'Authentication answers "who are you?"; authorization answers "what may you do?". Architects decide where each happens, how identity travels between services, and which standard flows to use instead of inventing their own.',
    sections: [
      {
        heading: 'Two different questions',
        html: `
          <p><b>Authentication (authn)</b> proves identity: a password plus a second factor, a passkey, a certificate. <b>Authorization (authz)</b> decides what that identity may do: "can Ana refund this order?".</p>
          <p>Authenticate <b>once</b>, at the edge or an identity provider. Authorize <b>close to the data</b>, in the service that owns it, because only it knows the rules ("a support agent may refund up to $100 for orders in their region").</p>`
      },
      {
        heading: 'Sessions and tokens',
        html: `
          <ul>
            <li><b>Server sessions:</b> after login, the server stores a session and gives the browser a random session id in a secure cookie. Easy to revoke (delete the session); needs a shared session store when there are many servers.</li>
            <li><b>Signed tokens (JWTs):</b> the identity provider signs a token listing the user and claims. Any service can check the signature without a database call. Hard to revoke before expiry, so keep access tokens <b>short-lived</b> (minutes) and use refresh tokens.</li>
          </ul>
          <p>Never put secrets in a JWT (anyone can read its contents), and always check the signature, issuer, audience and expiry.</p>`
      },
      {
        heading: 'OAuth 2.0 and OpenID Connect',
        html: `
          <p><b>OAuth 2.0</b> lets an app get limited access to an API on a user\'s behalf, without ever seeing the user\'s password. <b>OpenID Connect</b> adds a standard way to learn who the user is (an ID token). Use a proven identity provider; do not build your own login protocol.</p>
          <p>For web and mobile apps, use the <b>authorization code flow with PKCE</b>. Step through it below.</p>`
      },
      {
        heading: 'Step through the code flow',
        html: '<p>A photo-printing app wants to read a user\'s photos from a photo service. Follow each message.</p>'
      },
      {
        heading: 'Roles, attributes and services',
        html: `
          <ul>
            <li><b>RBAC</b> (role-based): permissions belong to roles (admin, agent, customer). Simple, but roles multiply ("EU agent with refunds").</li>
            <li><b>ABAC</b> (attribute-based): rules over attributes of the user, the resource and the context ("agent.region == order.region and amount &lt; 100"). Flexible; needs a clear policy engine.</li>
            <li><b>Service-to-service:</b> services authenticate too: mTLS identities (lesson 3) or OAuth client-credentials tokens. Pass the <b>end user\'s identity</b> along as well, so the last service can still check what the user may do.</li>
          </ul>`,
        tip: 'Check authorization on every request in the owning service, even if the gateway already checked the token. The gateway knows who you are, not whether this order is yours.'
      }
    ],
    mistakes: [
      'Building your own password storage or login protocol.',
      'Long-lived JWT access tokens with no way to revoke them.',
      'Authorization only in the UI or the gateway, not in the service that owns the data.',
      'Using the implicit flow or putting tokens in URLs.',
      'Services trusting a user id in a header that any caller could set.'
    ],
    recap: [
      'Authentication: who are you? Authorization: what may you do?',
      'Authenticate once at the edge; authorize in the service that owns the data.',
      'Sessions are easy to revoke; JWTs scale but must be short-lived.',
      'OAuth 2.0 + OpenID Connect with the authorization code flow and PKCE.',
      'RBAC for simple roles, ABAC for richer rules; services authenticate each other too.'
    ],
    exercises: [
      {
        id: 'az-order',
        kind: 'scenario',
        type: 'order',
        title: 'Order the code flow',
        instructions: '<p>Put the authorization code flow with PKCE in order.</p>',
        items: ['App creates a random code verifier and sends its hash (the challenge) with the user to the identity provider', 'User signs in and agrees to share photos', 'Identity provider redirects back to the app with a one-time code', 'App sends the code plus the original verifier to the identity provider', 'Identity provider checks the verifier and returns an access token (and refresh token)', 'App calls the photo API with the access token'],
        hint: 'The verifier proves the app that started the flow is the one finishing it.'
      },
      {
        id: 'az-where',
        kind: 'scenario',
        type: 'sort',
        title: 'Authn or authz, and where?',
        instructions: '<p>Where should each check live?</p>',
        buckets: ['Identity provider / gateway', 'Owning service'],
        items: [
          { text: 'Check the password and the second factor', bucket: 'Identity provider / gateway', why: 'Authentication, once.' },
          { text: 'Check that the token\'s signature and expiry are valid', bucket: 'Identity provider / gateway', why: 'Can be done at the edge (and again in services).' },
          { text: 'Check that this order belongs to the signed-in customer', bucket: 'Owning service', why: 'Only Orders knows who owns order 42.' },
          { text: 'Allow refunds above $500 only for supervisors in the same region', bucket: 'Owning service', why: 'A business authorization rule.' }
        ],
        hint: 'Who knows the data and the rule?'
      },
      {
        id: 'az-abac',
        title: 'Write an access rule',
        instructions: `<p>Write <code>canRefund(user, order, amount)</code>. <code>user</code> is <code>{ id, role, region }</code>; <code>order</code> is <code>{ customerId, region }</code>. Rules:</p>
          <ul>
            <li>A <code>'customer'</code> may never refund.</li>
            <li>An <code>'agent'</code> may refund up to 100, only for orders in their own region.</li>
            <li>A <code>'supervisor'</code> may refund any amount in their own region.</li>
            <li>Anything else: false.</li>
          </ul>`,
        starter: `function canRefund(user, order, amount) {
  // your code here
}

console.log(canRefund({ id: 'u1', role: 'agent', region: 'EU' }, { customerId: 'c9', region: 'EU' }, 80));`,
        solution: `function canRefund(user, order, amount) {
  if (user.region !== order.region) return false;
  if (user.role === 'agent') return amount <= 100;
  if (user.role === 'supervisor') return true;
  return false;
}

console.log(canRefund({ id: 'u1', role: 'agent', region: 'EU' }, { customerId: 'c9', region: 'EU' }, 80));`,
        tests: `
          const eu = { customerId: 'c9', region: 'EU' };
          test('agent, small refund, same region', () => assertEqual(canRefund({ id: 'a', role: 'agent', region: 'EU' }, eu, 80), true));
          test('agent, too large', () => assertEqual(canRefund({ id: 'a', role: 'agent', region: 'EU' }, eu, 150), false));
          test('agent, other region', () => assertEqual(canRefund({ id: 'a', role: 'agent', region: 'US' }, eu, 10), false));
          test('supervisor, large', () => assertEqual(canRefund({ id: 's', role: 'supervisor', region: 'EU' }, eu, 900), true));
          test('customer never', () => assertEqual(canRefund({ id: 'c9', role: 'customer', region: 'EU' }, eu, 1), false));
        `,
        hint: 'Check the region first, then the role.'
      }
    ],
    quiz: [
      { q: 'Authorization answers…', options: ['Who are you?', 'What may you do?', 'Where are you?', 'How fast are you?'], answer: 1, explain: 'Authn is identity; authz is permission.' },
      { q: 'Why keep JWT access tokens short-lived?', options: ['They are large', 'They are hard to revoke before they expire', 'Browsers delete them', 'They are encrypted'], answer: 1, explain: 'Minutes, plus refresh tokens.' },
      { q: 'Which flow should a mobile app use?', options: ['Implicit flow', 'Authorization code with PKCE', 'Password grant', 'Tokens in the URL'], answer: 1, explain: 'The current best practice.' },
      { q: 'Where must "is this order yours?" be checked?', options: ['Only in the UI', 'In the service that owns orders', 'Only in the gateway', 'In the browser'], answer: 1, explain: 'Close to the data.' },
      { q: 'ABAC decides using…', options: ['Only roles', 'Attributes of the user, resource and context', 'IP addresses only', 'Random choice'], answer: 1, explain: 'Rich rules.' }
    ],
    project: {
      id: 'az-project',
      kind: 'decision',
      title: 'Identity for a clinic booking platform',
      instructions: `<p>A platform lets patients book appointments at many clinics. Clinic staff manage their own clinic\'s calendar; doctors see notes for their own patients; a partner insurance app needs read access to a patient\'s bookings, with the patient\'s consent.</p>`,
      prompts: [
        { label: 'How users sign in, and which flows each app uses', rows: 3 },
        { label: 'Authorization model and example rules', rows: 4 },
        { label: 'How identity travels between services', rows: 3 }
      ],
      checklist: [
        'A managed identity provider with OpenID Connect; code flow + PKCE for web and mobile; MFA for staff.',
        'Partner access through OAuth consent with narrow scopes (read bookings), short-lived tokens.',
        'ABAC-style rules: staff only for their clinic; doctors only for their patients; checked in the owning services.',
        'Service-to-service via mTLS or client credentials, passing the end user\'s identity along.'
      ],
      model: `<p><b>Sign-in:</b> a managed OpenID Connect provider. Patients and staff use the code flow with PKCE; staff must use MFA. The insurance partner uses OAuth: the patient consents to a <code>bookings:read</code> scope; tokens last 10 minutes with refresh.</p>
        <p><b>Rules:</b> roles patient, staff, doctor, plus attributes: <code>staff.clinicId == appointment.clinicId</code>; <code>doctor.id in patient.careTeam</code> for notes; partners only with an active consent record. Checked in Appointments and Notes services.</p>
        <p><b>Between services:</b> mesh mTLS for service identity; the user\'s token (or a down-scoped token) is passed along so the Notes service can apply the doctor rule itself.</p>`,
      hint: 'Separate who someone is from which clinic\'s data they may touch.'
    }
  });
})();
