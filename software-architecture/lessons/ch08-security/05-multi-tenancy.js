(function () {
  window.LESSONS.push({
    id: 'multi-tenancy',
    title: 'Multi-Tenancy',
    summary: 'A software-as-a-service product serves many customer organisations, called tenants, from one system. How much they share decides cost, isolation, noisy-neighbour risk and how hard operations become.',
    sections: [
      {
        heading: 'One product, many customers',
        html: `
          <p>A <b>tenant</b> is one customer organisation: a school, a shop, a company with its users. Every tenant\'s data must stay invisible to every other tenant. That is the one rule a multi-tenant system must never break.</p>`
      },
      {
        heading: 'Silo, pool and bridge',
        html: `
          <ul>
            <li><b>Silo:</b> each tenant gets its own stack (or at least its own database). Strongest isolation, easy per-tenant backup, region and customisation. Most expensive, and 2,000 tenants means 2,000 things to upgrade.</li>
            <li><b>Pool:</b> all tenants share the same services and tables; every row has a <code>tenant_id</code>. Cheapest and simplest to operate. Isolation depends on code getting the filter right every time, and one big tenant can slow everyone (the <b>noisy neighbour</b>).</li>
            <li><b>Bridge (hybrid):</b> shared services, but separate schemas or databases per tenant; or pool for small tenants and silo for big or regulated ones. Most real products end up here.</li>
          </ul>`
      },
      {
        heading: 'Compare the models',
        html: '<p>Pick a model and a number of tenants. Watch cost per tenant, isolation, noisy-neighbour risk and operations effort change.</p>'
      },
      {
        heading: 'Making the pool safe',
        html: `
          <ul>
            <li><b>Tenant context everywhere:</b> resolve the tenant once (from the token or the domain) and pass it through every call and query.</li>
            <li><b>Enforce in one place:</b> database row-level security, or a data-access layer that adds the tenant filter automatically, so a forgotten <code>WHERE</code> cannot leak data.</li>
            <li><b>Per-tenant limits:</b> quotas and rate limits per tenant, so one tenant\'s import job cannot starve the rest.</li>
            <li><b>Per-tenant visibility:</b> metrics and costs by tenant, so you know who is using what.</li>
          </ul>`,
        tip: 'Write a test that signs in as tenant A and tries to read tenant B\'s data through every endpoint. Run it in CI forever.'
      }
    ],
    mistakes: [
      'Relying on every developer remembering the tenant filter in every query.',
      'No per-tenant rate limits, so one tenant can slow everyone.',
      'Silo for every tenant from day one, then drowning in upgrades.',
      'Tenant ids taken from request parameters instead of the authenticated token.'
    ],
    recap: [
      'A tenant is a customer organisation; cross-tenant leaks must never happen.',
      'Silo: isolated and costly; pool: cheap and shared; bridge: a mix.',
      'Noisy neighbours need per-tenant quotas.',
      'Enforce tenant isolation centrally (row-level security, data-access layer).',
      'Big or regulated tenants can move to a silo while small ones share a pool.'
    ],
    exercises: [
      {
        id: 'ten-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Silo or pool?',
        instructions: '<p>Which model fits each tenant best?</p>',
        buckets: ['Silo', 'Pool'],
        items: [
          { text: 'A bank that requires its own database in its own region', bucket: 'Silo', why: 'Regulated, pays for isolation.' },
          { text: '5,000 small cafés on a free plan', bucket: 'Pool', why: 'Cost per tenant must be tiny.' },
          { text: 'A huge retailer whose nightly imports slow everyone else', bucket: 'Silo', why: 'Remove the noisy neighbour.' },
          { text: 'A new start-up customer trying the product for a month', bucket: 'Pool', why: 'Cheap and quick to set up.' }
        ],
        hint: 'Who pays for isolation, and who needs to be cheap?'
      },
      {
        id: 'ten-filter',
        title: 'Never forget the tenant',
        instructions: `<p>Write <code>scoped(rows, tenantId)</code> that returns a small data-access object with <code>all()</code> and <code>byId(id)</code>. Both must <b>only</b> ever see rows whose <code>tenantId</code> matches. <code>byId</code> returns <code>null</code> for another tenant\'s row, exactly as if it did not exist.</p>`,
        starter: `function scoped(rows, tenantId) {
  // your code here
}

const rows = [{ id: 1, tenantId: 'a', name: 'Invoice A1' }, { id: 2, tenantId: 'b', name: 'Invoice B1' }];
const a = scoped(rows, 'a');
console.log(a.all(), a.byId(2));`,
        solution: `function scoped(rows, tenantId) {
  const mine = () => rows.filter(r => r.tenantId === tenantId);
  return {
    all: () => mine(),
    byId: (id) => mine().find(r => r.id === id) || null
  };
}

const rows = [{ id: 1, tenantId: 'a', name: 'Invoice A1' }, { id: 2, tenantId: 'b', name: 'Invoice B1' }];
const a = scoped(rows, 'a');
console.log(a.all(), a.byId(2));`,
        tests: `
          const rows = [{ id: 1, tenantId: 'a' }, { id: 2, tenantId: 'b' }, { id: 3, tenantId: 'a' }];
          test('all only returns own rows', () => assertEqual(scoped(rows, 'a').all().map(r => r.id), [1, 3]));
          test('byId finds own row', () => assertEqual(scoped(rows, 'b').byId(2).id, 2));
          test('another tenant\\'s row is invisible', () => assertEqual(scoped(rows, 'a').byId(2), null));
        `,
        hint: 'Filter first, then search inside the filtered rows.'
      }
    ],
    quiz: [
      { q: 'What is a noisy neighbour?', options: ['A loud office', 'A tenant whose heavy use slows other tenants on shared resources', 'A logging bug', 'A DNS problem'], answer: 1, explain: 'Fix with quotas or moving them.' },
      { q: 'The pool model\'s main risk is…', options: ['High cost', 'A missing tenant filter leaking data across tenants', 'Too many databases', 'Slow deploys'], answer: 1, explain: 'Enforce isolation centrally.' },
      { q: 'Where should the tenant id come from?', options: ['A URL parameter the client chooses', 'The authenticated identity (token or domain)', 'A cookie anyone can edit', 'The request body'], answer: 1, explain: 'Never trust a client-chosen tenant.' },
      { q: 'Why not silo every tenant?', options: ['It is less secure', 'Cost and operational effort grow with every tenant', 'It is impossible', 'Databases forbid it'], answer: 1, explain: 'Thousands of stacks to run.' },
      { q: 'A bridge (hybrid) model can mean…', options: ['No tenants', 'Pool for small tenants, silo for big or regulated ones', 'Only one tenant', 'No database'], answer: 1, explain: 'Most products end up here.' }
    ],
    project: {
      id: 'ten-project',
      kind: 'decision',
      title: 'Choose a tenancy model for a school platform',
      instructions: `<p>A homework platform serves 3,000 small schools and 4 large school districts. Districts demand their data stay in their country, and one district runs heavy exports every night. Write a short ADR (decision record) for the tenancy model.</p>`,
      prompts: [
        { label: 'Context', rows: 2 },
        { label: 'Decision', rows: 3 },
        { label: 'Consequences (good and bad)', rows: 4 }
      ],
      checklist: [
        'A bridge model: pool for small schools, silo (own database, in-country region) for districts.',
        'Tenant id from the authenticated identity; isolation enforced by row-level security or a data-access layer.',
        'Per-tenant quotas; the heavy exporter moved to a silo or given a separate export pipeline.',
        'Consequences: more operational work for silos, a cross-tenant test suite, per-tenant cost tracking.'
      ],
      model: `<p><b>Context:</b> 3,000 small schools with tight budgets; 4 districts with residency rules; one district\'s nightly exports slow others.</p>
        <p><b>Decision:</b> bridge model. Small schools share a pooled database with row-level security on <code>tenant_id</code>. Each district gets its own database in its own country region, run by the same code. Per-tenant rate limits and export quotas.</p>
        <p><b>Consequences:</b> cheap for small schools; districts meet residency rules and stop being noisy neighbours. Cost: 4 extra databases to operate and upgrade, routing by tenant, and a cross-tenant leak test in CI. We track cost per tenant to price district plans.</p>`,
      hint: 'Different tenants can get different models.'
    }
  });
})();
