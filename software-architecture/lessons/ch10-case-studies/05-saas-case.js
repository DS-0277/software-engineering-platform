(function () {
  window.LESSONS.push({
    id: 'saas-case',
    title: 'Case Study: A Multi-Tenant SaaS Product',
    summary: 'A booking product for clinics grows from 50 to 4,000 customers, including hospital groups with strict rules. We choose a tenancy model, isolate tenants, allow per-tenant customisation without forking the code, and tame noisy neighbours with cells.',
    sections: [
      {
        heading: 'Context and drivers',
        html: `
          <p><b>ClinicFlow</b> sells appointment booking to clinics. It started with 50 small physiotherapy clinics. Now it has 4,000 customers: most are small, but 12 hospital groups bring 40% of revenue, demand data stays in their country, ask for custom fields and workflows, and run huge imports that slow everyone else on Monday mornings.</p>
          <p>Drivers: <b>tenant isolation</b> (a leak of patient data would end the company), <b>cost per tenant</b> low enough for a $49-a-month plan, <b>customisation</b> without separate code per customer, and <b>blast radius</b>: one bad deploy or one heavy tenant must not take down all 4,000.</p>`
      },
      {
        heading: 'The tenancy model',
        html: `
          <p>Chapter 8 introduced silo, pool and bridge. ClinicFlow uses a <b>tiered</b> mix:</p>
          <ul>
            <li><b>Standard plan:</b> pooled. Shared services and databases; every row carries <code>tenant_id</code>, enforced by row-level security.</li>
            <li><b>Enterprise plan:</b> a dedicated database (and, if required, a dedicated deployment in the customer\'s country), running exactly the same code.</li>
          </ul>
          <p>A <b>tenant catalogue</b> (a small, highly available service) maps each tenant to its plan, region, database and feature settings. Every request resolves its tenant once, from the sign-in token, and is routed accordingly.</p>`
      },
      {
        heading: 'Cells: limit the blast radius',
        html: '<p>Step through ClinicFlow\'s growth: one big shared deployment, a noisy neighbour, then cells, a dedicated cell for a hospital group, and a bad deploy that only reaches one cell.</p>'
      },
      {
        heading: 'Customisation without forks',
        html: `
          <p>The worst thing a SaaS company can do is keep a separate code branch per big customer. Instead, make variation <b>data, not code</b>:</p>
          <ul>
            <li><b>Configuration and feature flags</b> per tenant (enable group bookings, set reminder times).</li>
            <li><b>Custom fields</b> defined by the tenant and stored as structured extra data with a schema per tenant.</li>
            <li><b>Workflow rules</b> from a small set of building blocks (if appointment type is X, require form Y).</li>
            <li><b>Extension points:</b> webhooks and a public API so big customers integrate their own systems, the plug-in idea from lesson 3.</li>
          </ul>`,
        tip: 'Every "just this once" code change for one customer becomes a permanent cost on every future release.'
      },
      {
        heading: 'Operating many tenants',
        html: `
          <ul>
            <li><b>Per-tenant limits</b> on API calls, imports and storage; big imports run in a separate, throttled queue.</li>
            <li><b>Per-tenant observability:</b> latency, errors and cost broken down by tenant, so you know who is suffering and who is expensive.</li>
            <li><b>Tenant lifecycle automation:</b> onboarding, moving a tenant to another cell, exporting and deleting all its data when it leaves.</li>
            <li><b>Progressive rollout by cell:</b> deploy to an internal cell, then a small cell, then the rest.</li>
          </ul>`
      }
    ],
    mistakes: [
      'One shared deployment for every tenant, so any failure hits all of them.',
      'Forking the code for big customers.',
      'Tenant ids taken from request parameters rather than the authenticated identity.',
      'No per-tenant metrics, so nobody knows who causes the Monday slowdown.',
      'No automation for moving or deleting a tenant.'
    ],
    recap: [
      'Tiered tenancy: pool for small tenants, dedicated databases or deployments for big or regulated ones.',
      'A tenant catalogue routes every request to the right place.',
      'Cells limit blast radius for noisy tenants and bad deploys.',
      'Customise through configuration, custom fields, rules and APIs, never forks.',
      'Per-tenant limits, metrics and lifecycle automation keep it operable.'
    ],
    exercises: [
      {
        id: 'saas-fit',
        kind: 'scenario',
        type: 'sort',
        title: 'Where does each tenant go?',
        instructions: '<p>Place each customer.</p>',
        buckets: ['Shared pooled cell', 'Dedicated database', 'Dedicated cell in their country'],
        items: [
          { text: 'A single physiotherapist on the $49 plan', bucket: 'Shared pooled cell', why: 'Cost must be tiny.' },
          { text: 'A hospital group whose law requires patient data to stay in-country', bucket: 'Dedicated cell in their country', why: 'Residency needs its own region.' },
          { text: 'A chain of 80 dental clinics that wants its own backups and restore times', bucket: 'Dedicated database', why: 'Per-tenant backup and isolation, same region.' },
          { text: '300 small clinics trialling the product', bucket: 'Shared pooled cell', why: 'Cheap and fast to onboard.' }
        ],
        hint: 'Cost, isolation needs, and law.'
      },
      {
        id: 'saas-cells',
        kind: 'estimate',
        title: 'Blast radius of a cell',
        instructions: '<p>ClinicFlow puts 4,000 tenants into cells of at most 250 tenants each (the 12 hospital groups have their own cells and are not counted here). A bad deploy breaks one cell before the rollout is stopped. At most what <b>percentage</b> of these tenants are affected?</p>',
        answer: 6.25,
        range: [6, 6.5],
        unit: '%',
        steps: '4,000 ÷ 250 = 16 cells. One cell out of 16 = 1/16 = <b>6.25%</b> of tenants, instead of 100% in a single shared deployment. Deploying to a small canary cell first cuts it further.',
        hint: 'How many cells, and how many break?'
      }
    ],
    quiz: [
      { q: 'What does a tenant catalogue do?', options: ['Sells plans', 'Maps each tenant to its plan, region, database and settings for routing', 'Stores invoices', 'Runs backups'], answer: 1, explain: 'Every request uses it.' },
      { q: 'A cell is…', options: ['A database row', 'A complete, independent copy of the system serving a subset of tenants', 'A phone', 'A queue'], answer: 1, explain: 'Limits blast radius.' },
      { q: 'How should big customers\' special needs be met?', options: ['A code fork each', 'Configuration, custom fields, rules and APIs on one codebase', 'Saying no to everything', 'Manual database edits'], answer: 1, explain: 'Variation as data.' },
      { q: 'Heavy imports from one tenant slowing everyone are best handled by…', options: ['Ignoring them', 'Per-tenant limits and a separate throttled import queue, or moving the tenant to its own cell', 'Bigger servers for all', 'Deleting the tenant'], answer: 1, explain: 'Noisy neighbour controls.' },
      { q: 'Why roll out deploys cell by cell?', options: ['It is cheaper', 'A bad release reaches only a small share of tenants before it is stopped', 'Cells require it by law', 'To confuse attackers'], answer: 1, explain: 'Progressive delivery.' }
    ],
    project: {
      id: 'saas-project',
      kind: 'decision',
      title: 'ADR: tenancy and cells for ClinicFlow',
      instructions: '<p>Write the ADR that sets ClinicFlow\'s tenancy model, cell layout and customisation approach for the next two years.</p>',
      prompts: [
        { label: 'Context', rows: 3 },
        { label: 'Decision: tenancy tiers and cells', rows: 4 },
        { label: 'Decision: customisation', rows: 2 },
        { label: 'Consequences', rows: 4 }
      ],
      checklist: [
        'Context: 4,000 tenants, 12 regulated hospital groups, noisy Monday imports, a $49 plan.',
        'Pooled cells of bounded size for standard tenants; dedicated databases or in-country cells for enterprise.',
        'A tenant catalogue and routing from the authenticated identity.',
        'Customisation through configuration, custom fields, rules and APIs, no forks.',
        'Consequences: more cells to operate, automation for moving tenants, per-tenant metrics, cell-by-cell rollout.'
      ],
      model: `<p><b>Context:</b> 4,000 tenants on one shared deployment; hospital groups need residency and isolation and cause noisy imports; a leak would be fatal; small plans must stay cheap.</p>
        <p><b>Tenancy and cells:</b> standard tenants in pooled cells of up to 250 tenants with row-level security. Enterprise tenants get a dedicated database; regulated ones a dedicated cell in their country. A tenant catalogue maps tenants to cells; a thin router sends each request by the tenant in its token. Imports run in a throttled per-tenant queue.</p>
        <p><b>Customisation:</b> per-tenant configuration and flags, custom fields with a per-tenant schema, a rules builder, webhooks and a public API. No customer-specific code.</p>
        <p><b>Consequences:</b> a bad deploy or noisy tenant affects at most one cell; costs rise with each dedicated cell (priced into enterprise plans); we must build tooling to create cells and move tenants, and dashboards per tenant and per cell. Deploys go internal cell → canary cell → the rest.</p>`,
      hint: 'Bounded cells plus a catalogue.'
    }
  });
})();
