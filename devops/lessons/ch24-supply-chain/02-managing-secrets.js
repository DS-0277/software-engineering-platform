window.LESSONS.push({
  id: 'managing-secrets',
  title: 'Secrets',
  summary: 'A leaked key: what to do in the first ten minutes. And how to have no long-lived keys at all.',
  sections: [
    {
      heading: 'Once pushed, always burnt',
      html: `
<p>A key was in a commit and has been pushed. "I'll quickly delete it with the next commit" does not help: it is in the history, in copies, in the logs of the pipeline. Bots find keys on public GitHub <b>within minutes</b>. So this order:</p>
<ol><li><b>Switch it off</b> (or replace it). At once, even if something breaks for a short time.</li><li><b>Look</b> at what was done with it: the audit log.</li><li><b>Clean up</b> what strangers have created.</li><li><b>Put a new key</b> in a proper place.</li><li><b>Prevent</b> it happening again: a check before the commit and in the pipeline.</li></ol>
<p>Cleaning up the history comes last, if at all. It is only cosmetic, because the key no longer opens anything.</p>
`
    },
    {
      heading: 'Even better: keys that expire by themselves',
      html: `
<p>A key from 2025 that still works is a problem that is waiting. Three steps away from it:</p>
<ol><li><b>No key at all</b>: the pipeline identifies itself with a signed ID (OIDC, lesson 6.6) and gets access for 15 minutes.</li><li><b>Created on demand</b>: <b>Vault</b> (or its open fork OpenBao) creates a separate database user for each pod, valid for an hour. If it leaks, it is already worthless, and one can see whose it was.</li><li><b>If it must be long-lived</b>: in a secret manager, with a date for renewal, and the change practised.</li></ol>
`,
      examples: [
        { caption: 'A database user that only lives for an hour', noRun: true, lang: 'bash', code: `$ vault read database/creds/api
Key                Value
---                -----
lease_id           database/creds/api/3f1c…
lease_duration     60m
username           v-api-9b2e41c7
password           A1a-…` }
      ]
    }
  ],
  exercises: [
    {
      id: 'managing-secrets-1',
      title: 'Access on loan',
      instructions: `<p>Vault is running. The API should get its own database user, and nothing else.</p>
<ol><li>Shorten the role: <code>vault write database/roles/api default_ttl=15m max_ttl=1h</code>.</li><li>Write <code>api.hcl</code>: the API may <b>read</b> <code>database/creds/api</code> and <code>secret/data/cafe/api</code>. Nothing else. Upload it: <code>vault policy write api api.hcl</code>.</li><li>Create a token with this policy for an hour, and put it into the variable <code>VAULT_TOKEN</code>: <code>export VAULT_TOKEN=$(vault token create -policy=api -ttl=1h -field=token)</code>.</li><li>Get a database user, and try it: <code>db-login USER PASSWORD</code>. Then try to read <code>secret/cafe/admin</code>: it must fail!</li><li>Back to the administrator (<code>unset VAULT_TOKEN</code>): "This user has leaked!" Revoke all users of the role: <code>vault lease revoke -prefix database/creds/api</code>.</li></ol>`,
      kind: 'ops',
      files: {
      'api.hcl': `path "secret/data/*" {
  capabilities = ["read", "update", "delete"]
}
`
    },
      open: ["api.hcl"],
      boards: [],
      world: function () { return {cwd: 'cafe', vault: { kv: { 'secret/cafe/api': { mail_token: 'pigeon-post' }, 'secret/cafe/admin': { password: 'grand-piano' } }, roles: { api: { ttl: 86400, max: 2592000 } } }}; },
      goals: [
      { t: 'The role lends for 15 minutes only', f: function (w, h) { return (w.vault.roles.api.ttl === 900 && w.vault.roles.api.max === 3600); } },
      { t: 'The rule allows exactly two things', f: function (w, h) { return ((t => t && !/\*/.test(t) && !/update|delete|create/.test(t) && /database\/creds\/api/.test(t) && /secret\/data\/cafe\/api/.test(t) && (t.match(/path\s+"/g) || []).length === 2)(w.vault.policies.api)); } },
      { t: 'A user of its own, and it worked', f: function (w, h) { return (h.ran(/^db-login /) && w.vault.leases.length > 0 && Object.values(w.vault.tokens).some(t => t.policies.join() === 'api')); } },
      { t: 'The administrator\'s secret was refused', f: function (w, h) { return (w.log.some(l => /cafe\/admin/.test(l.line) && l.code && /permission denied/.test(l.out))); } },
      { t: 'All borrowed users are locked out', f: function (w, h) { return (w.vault.leases.length > 0 && OPS.leases(w).length === 0); } }
    ],
      solution: { files: {
      'api.hcl': `path "database/creds/api" {
  capabilities = ["read"]
}

path "secret/data/cafe/api" {
  capabilities = ["read"]
}
`
    }, run: `vault write database/roles/api default_ttl=15m max_ttl=1h
vault policy write api api.hcl
export VAULT_TOKEN=$(vault token create -policy=api -ttl=1h -field=token)
vault read database/creds/api > login.txt
cat login.txt
db-login $(grep username login.txt | awk '{print $2}') $(grep password login.txt | awk '{print $2}')
vault kv get secret/cafe/admin
unset VAULT_TOKEN
rm login.txt
vault lease revoke -prefix database/creds/api` }
    }
  ],
  quiz: [
    { q: 'A key was pushed to GitHub by mistake. What is the first step?', options: ['Delete it with a new commit', 'Rewrite the history', 'Switch the key off or replace it', 'Make the repository private'], answer: 2, explain: 'Everything else only hides a key that still opens the door.' },
    { q: 'What is good about a database user that lives for one hour?', options: ['It is faster', 'It needs no password', 'If it leaks, it soon becomes worthless, and one can see who had it', 'Nobody can see it'], answer: 2, explain: 'Each pod has its own. That also makes the audit log readable.' },
    { q: 'Why does one look into the audit log after a leak?', options: ['To find the guilty colleague', 'To see what strangers have done with it, and what they left behind', 'To delete the log', 'To copy the key'], answer: 1, explain: 'Perhaps they have created their own access in the meantime.' }
  ],
  project:
  {
    id: 'managing-secrets-p',
    title: 'Your emergency sheet',
    instructions: `<p>Write the emergency sheet "A key has leaked" for the café.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The first ten minutes', placeholder: 'With real commands', rows: 4 }, { label: 'Whom do you tell, and when? |', placeholder: '', rows: 4 }, { label: 'Where are all our long-lived keys?', placeholder: 'A list with dates', rows: 4 }, { label: 'Which of them can disappear altogether?', placeholder: 'And by what?', rows: 4 }],
    checklist: ['"Switch off" stands before "clean up"', 'There is a way for people who report their own mistake'],
    model: `<p><b>The first ten minutes:</b> 1. <code>harbour keys disable ID</code>. 2. <code>harbour audit --key ID</code>. 3. Delete strange servers and strange users. 4. Create a new key, put it into the secret store, restart whatever needs it.</p>
<p><b>Tell:</b> At once in <code>#incident</code>, also when unsure. If guest data was readable: the data protection officer on the same day, because there is a legal deadline of 72 hours in the EU.</p>
<p><b>Long-lived keys:</b> deploy (2025, much too old), backup (February), mail provider (unknown!), Ann's laptop.</p>
<p><b>Can disappear:</b> deploy, through OIDC. The database password of the API, through Vault. Ann's key, through login with a second factor, valid for eight hours.</p>
<p>And at the top: "You did it yourself? Thank you for reporting it. Nobody is told off for this."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
