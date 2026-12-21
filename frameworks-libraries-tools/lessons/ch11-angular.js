// Frameworks, Libraries & Tools · Chapter 11 · Angular in depth
// Angular needs its compiler and a build step, so it cannot run inside a lesson page. The exercises rebuild Angular's key mechanisms
// (signals, the injector, control flow, forms validation, interceptors, guards) in plain TypeScript so you see exactly how they work,
// and the widgets and labs simulate the Angular CLI and the running app.
var NG_NOTE = '<p class="muted">Angular itself needs its compiler and the CLI, so it cannot run inside this page. This exercise rebuilds the mechanism in plain TypeScript, without decorators, so you can see exactly what Angular does for you.</p>';

window.LESSONS.push({
  id: 'ngcli',
  title: 'Angular: the CLI, workspace and project structure',
  summary: 'What makes Angular a "batteries included" platform, creating a workspace with ng new, the files it generates, ng serve, ng generate, ng build, ng test and ng update.',
  sections: [
    { heading: 'The problem', html: `<p>React and Vue let each team pick a router, form library, HTTP client, test runner and folder layout. Large organisations with dozens of teams often want the opposite: one official way to do everything, so developers can move between projects and upgrades are automated. That is Angular's pitch.</p>` },
    { heading: 'How it works', html: `<ul><li>Angular ships the framework <i>and</i> official packages for routing (<code>@angular/router</code>), forms, HTTP (<code>HttpClient</code>), animations, i18n, service workers, SSR and testing.</li><li>The <b>Angular CLI</b> (<code>ng</code>) creates and runs projects: <code>ng new shop</code> (asks about styles and SSR), <code>ng serve</code> (dev server on :4200), <code>ng generate component product-card</code> (or <code>ng g c</code>), <code>ng build</code>, <code>ng test</code>, <code>ng lint</code>, <code>ng add @angular/material</code>, <code>ng update</code>.</li><li>A workspace contains <code>angular.json</code> (build targets and options), <code>package.json</code>, <code>tsconfig*.json</code>, and <code>src/</code> with <code>main.ts</code> (bootstraps the app), <code>app/app.ts</code> (root component), <code>app/app.config.ts</code> (providers: router, HTTP...), <code>app/app.routes.ts</code>, <code>index.html</code> and <code>styles.css</code>.</li><li>Modern Angular (v17+) uses <b>standalone components</b> (no NgModules required), <b>signals</b>, and the built-in <code>@if</code>/<code>@for</code> control flow. Versions ship every six months.</li></ul><p>Run through a project in the simulated terminal.</p>` },
    { heading: 'Under the hood', html: `<p>The CLI is a front end to <b>builders</b> configured in <code>angular.json</code>. The default application builder uses <b>esbuild</b> and <b>Vite</b> (for the dev server). The Angular <b>compiler</b> (<code>ngc</code>) runs ahead of time (AOT): it reads decorators like <code>@Component</code>, compiles templates into instructions (<code>ɵɵelementStart</code>, <code>ɵɵtext</code>...), and type-checks templates against component classes. <b>Schematics</b> power <code>ng generate</code>, <code>ng add</code> and <code>ng update</code>; update schematics rewrite your code automatically when APIs change between versions.</p>` },
    { heading: 'Worked example', html: `<pre><code>$ npm install -g @angular/cli
$ ng new shop --style=scss --ssr=false
$ cd shop &amp;&amp; ng serve            # http://localhost:4200
$ ng g c features/product-card     # product-card.ts, .html, .scss, .spec.ts
$ ng g s core/cart                 # cart.service.ts (@Injectable)

// src/main.ts
bootstrapApplication(App, appConfig);

// src/app/app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes), provideHttpClient(withFetch())]
};</code></pre>` },
    { heading: 'In real tools', html: `<p>Angular is used by Google (many internal apps), Microsoft, banks, airlines and enterprise portals. Nx adds monorepo tooling around the Angular CLI. Angular Material and CDK provide official UI components. Analog is a meta-framework for Angular (Chapter 15). The Angular DevTools browser extension shows the component tree and signal graph.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Following old tutorials with NgModules, <code>*ngIf</code> and RxJS everywhere when the project uses standalone components and signals.</li><li>Editing generated build output or ignoring <code>angular.json</code> budgets that warn about bundle size.</li><li>Skipping versions when upgrading instead of running <code>ng update</code> one major at a time.</li><li>Fighting the CLI's conventions instead of using them.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use <code>ng generate</code> so files follow conventions.</li><li>Keep providers in <code>app.config.ts</code>; prefer standalone components.</li><li>Upgrade with <code>ng update</code> every six months.</li><li>Set bundle budgets in <code>angular.json</code> and keep them green.</li></ol>` }
  ],
  recap: [
    'Angular is a full platform: router, forms, HTTP, testing included.',
    'The ng CLI creates, serves, generates, builds, tests and updates.',
    'main.ts bootstraps; app.config.ts lists providers.',
    'The AOT compiler turns templates into instructions and type-checks them.',
    'Schematics automate code generation and upgrades.'
  ],
  exercises: [
    {
      kind: 'scenario', type: 'sort', id: 'ngcli-files', title: 'Which file do you change?',
      instructions: '<p>Match each task to the file in a new Angular workspace.</p>',
      buckets: ['app.config.ts', 'app.routes.ts', 'angular.json', 'main.ts'],
      items: [
        { text: 'Turn on HttpClient for the whole app', bucket: 'app.config.ts', why: 'provideHttpClient() goes in the providers.' },
        { text: 'Add a /products/:id page', bucket: 'app.routes.ts', why: 'The route table.' },
        { text: 'Raise the bundle size budget warning', bucket: 'angular.json', why: 'Build options live there.' },
        { text: 'Change which root component starts the app', bucket: 'main.ts', why: 'bootstrapApplication(App, appConfig).' },
        { text: 'Add a global error handler provider', bucket: 'app.config.ts', why: 'An app-wide provider.' },
        { text: 'Add a global stylesheet to the build', bucket: 'angular.json', why: 'The styles array of the build target.' }
      ],
      hint: 'Providers, routes, build config, bootstrap.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ngcli-upgrade', title: 'Upgrading from Angular 16 to 20',
      instructions: '<p>A team on Angular 16 wants Angular 20. What is the recommended path?</p>',
      options: [
        { text: 'Run ng update one major version at a time (17, 18, 19, 20), testing after each', why: 'Update schematics migrate code step by step; the Angular update guide lists each step.' },
        { text: 'Change every @angular/* version to 20 in package.json and npm install', why: 'Skips the automatic code migrations, so you fix breakages by hand.' },
        { text: 'Rewrite the app in a new workspace', why: 'Rarely needed; Angular upgrades are designed to be incremental.' },
        { text: 'Stay on 16 forever', why: 'Unsupported versions miss security fixes.' }
      ],
      answer: 0,
      hint: 'Angular automates migrations, one version at a time.'
    }
  ],
  quiz: [
    { q: 'ng g c product-card creates:', options: ['A component with its template, styles and test', 'A route', 'A service only'], answer: 0, explain: 'Schematics follow conventions.' },
    { q: 'Where are app-wide providers like the router registered in a standalone app?', options: ['app.config.ts', 'index.html', 'styles.css'], answer: 0, explain: 'Passed to bootstrapApplication.' },
    { q: 'AOT compilation means:', options: ['Templates compile at build time and are type-checked', 'The app runs on the server', 'Code is minified only'], answer: 0, explain: 'Ahead of time.' },
    { q: 'ng update does what besides bumping versions?', options: ['Runs migration schematics that rewrite code', 'Deploys', 'Nothing'], answer: 0, explain: 'Automated upgrades.' },
    { q: 'Angular releases a major version about every:', options: ['Six months', 'Five years', 'Week'], answer: 0, explain: 'Predictable schedule with LTS.' }
  ],
  project: {
    id: 'ngcli-project', title: 'Pick a framework for a 40-team bank portal',
    kind: 'decision',
    instructions: '<p>A bank is building an internal portal: 40 teams, strict security reviews, a long life (10+ years), many forms, and developers who rotate between teams. Argue for or against Angular versus React with a chosen set of libraries.</p>',
    prompts: [{ label: 'Your recommendation and the three strongest reasons.', rows: 5 }, { label: 'Risks and how you would reduce them.', rows: 3 }],
    checklist: ['Consistency across teams (one router, forms, HTTP).', 'Upgrade story (ng update vs many libraries).', 'Forms-heavy fit (typed reactive forms).', 'Hiring and learning curve.', 'A concrete mitigation for the chosen option\'s weakness.'],
    model: '<p>Angular fits: one official stack means a developer moving from payments to loans finds the same structure, router, forms and HTTP; typed reactive forms suit form-heavy screens; <code>ng update</code> and the six-month cadence with long-term support make a 10-year lifespan manageable; DI makes swapping services for audits and tests easy. Risks: steeper learning curve and smaller hiring pool than React. Mitigate with an internal starter (Nx workspace + shared UI library + lint rules), training, and a platform team that runs upgrades. React would also work, but only with an equally strict internal "golden path" of chosen libraries.</p>',
    hint: 'Weigh consistency and upgrades against flexibility and hiring.'
  }
});

window.LESSONS.push({
  id: 'ngcomponents',
  title: 'Angular: components, templates and bindings',
  summary: 'The @Component decorator, template syntax (interpolation, property, event and two-way binding), signal inputs and outputs, component styles and view encapsulation.',
  sections: [
    { heading: 'The problem', html: `<p>A product card in Angular needs a template, styles that do not leak, inputs from its parent, an event when "Add" is clicked, and type checking that catches a wrong property name in the template. Angular puts all of that on one decorated class.</p>` },
    { heading: 'How it works', html: `<ul><li>A component is a TypeScript class with <code>@Component({ selector, template or templateUrl, styles or styleUrl, imports })</code>.</li><li><b>Interpolation</b>: <code>{{ product().name }}</code>.</li><li><b>Property binding</b>: <code>[src]="product().photo"</code>, <code>[disabled]="soldOut()"</code>, <code>[class.sale]="onSale()"</code>.</li><li><b>Event binding</b>: <code>(click)="add.emit(product())"</code>, <code>(keyup.enter)="search()"</code>.</li><li><b>Two-way binding</b>: <code>[(ngModel)]="query"</code> or <code>[(value)]</code> on components with a <code>model()</code>.</li><li><b>Inputs/outputs</b> (modern): <code>product = input.required&lt;Product&gt;()</code>, <code>add = output&lt;Product&gt;()</code>. Older code uses <code>@Input()</code> and <code>@Output() add = new EventEmitter()</code>.</li><li><b>View encapsulation</b>: component styles are scoped by default (emulated with attributes like <code>_ngcontent-abc</code>).</li><li>Template reference variables: <code>#search</code> then <code>search.value</code>.</li></ul>` },
    { heading: 'Under the hood', html: `<p>The compiler turns the template into a <b>template function</b> with two modes: <i>create</i> (build DOM nodes once) and <i>update</i> (compare each binding's current value with the previous one and write only changed ones). <b>Change detection</b> decides when update mode runs. Historically Zone.js patched every async API (clicks, timers, HTTP) and checked the whole tree after each. With <code>ChangeDetectionStrategy.OnPush</code> and signals, Angular checks only components whose inputs changed or whose signals were read and updated; Angular 20+ supports running fully <b>zoneless</b>.</p>` },
    { heading: 'Worked example', html: `<pre><code>import { Component, input, output, computed } from '@angular/core';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe],
  template: \`
    &lt;article class="card" [class.sold]="soldOut()"&gt;
      &lt;img [src]="product().photo" [alt]="product().name"&gt;
      &lt;h3&gt;{{ product().name }}&lt;/h3&gt;
      &lt;p&gt;{{ product().price | currency:'EUR' }}&lt;/p&gt;
      &lt;button [disabled]="soldOut()" (click)="add.emit(product())"&gt;Add&lt;/button&gt;
    &lt;/article&gt;\`,
  styles: \`.card { border-radius: 12px } .sold { opacity: .6 }\`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductCard {
  product = input.required&lt;Product&gt;();
  add = output&lt;Product&gt;();
  soldOut = computed(() =&gt; this.product().stock === 0);
}

// parent template
&lt;app-product-card [product]="p" (add)="cart.add($event)" /&gt;</code></pre>` },
    { heading: 'In real tools', html: `<p>The Angular Language Service (VS Code extension) gives completion and errors inside templates. Angular DevTools shows component inputs, outputs and change detection cycles. Angular Material components (<code>mat-button</code>, <code>mat-table</code>) use the same inputs/outputs pattern. Storybook supports Angular components.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Binding with <code>src="{{ url }}"</code> vs <code>[src]="url"</code> inconsistently (both work for strings; use property binding for non-strings).</li><li>Forgetting to add a used component or pipe to <code>imports</code> (template error).</li><li>Calling expensive methods in templates; they run on every change detection pass. Use <code>computed</code> or pure pipes.</li><li>Mutating input objects inside the child.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use signal <code>input()</code>/<code>output()</code> and <code>computed()</code> in new code.</li><li>Use <code>OnPush</code> change detection by default.</li><li>Keep templates simple; move logic to the class.</li><li>Small, focused components; presentational vs container split.</li></ol>` }
  ],
  recap: [
    '@Component = class + template + styles + selector + imports.',
    '{{ }}, [property], (event), [(two-way)] bindings.',
    'input() and output() replace @Input/@Output in modern code.',
    'Styles are scoped to the component by default.',
    'OnPush and signals limit change detection to what changed.'
  ],
  exercises: [
    {
      id: 'ngc-binding', title: 'Build Angular\'s update pass',
      instructions: NG_NOTE + '<p>Angular\'s compiled update function compares each binding with its previous value and writes only changed ones. Write <code>createView(bindings)</code>: <code>bindings</code> is an array of <code>{ el, prop, expr }</code> where <code>expr(ctx)</code> computes the value. It returns <code>{ update(ctx) }</code>, which evaluates every expression and sets <code>el[prop]</code> <b>only when the value differs from last time</b>, and returns the number of DOM writes it made.</p>',
      starter: `function createView(bindings) {
  return {
    update(ctx) {
      return 0;
    }
  };
}

const h3 = { textContent: '' }, btn = { disabled: false };
const view = createView([
  { el: h3, prop: 'textContent', expr: c => c.name },
  { el: btn, prop: 'disabled', expr: c => c.stock === 0 }
]);
console.log(view.update({ name: 'Mug', stock: 3 }), h3, btn);   // 2 writes? (first pass)
console.log(view.update({ name: 'Mug', stock: 0 }));            // 1 write`,
      solution: `function createView(bindings) {
  const last = bindings.map(() => undefined);
  let first = true;
  return {
    update(ctx) {
      let writes = 0;
      bindings.forEach((b, i) => {
        const v = b.expr(ctx);
        if (first || !Object.is(v, last[i])) {
          b.el[b.prop] = v;
          last[i] = v;
          writes++;
        }
      });
      first = false;
      return writes;
    }
  };
}

const h3 = { textContent: '' }, btn = { disabled: false };
const view = createView([
  { el: h3, prop: 'textContent', expr: c => c.name },
  { el: btn, prop: 'disabled', expr: c => c.stock === 0 }
]);
console.log(view.update({ name: 'Mug', stock: 3 }), h3, btn);   // 2 writes? (first pass)
console.log(view.update({ name: 'Mug', stock: 0 }));            // 1 write`,
      tests: `
        const mk = () => { const a = { textContent: '' }, b = { disabled: null }; return { a, b, v: createView([{ el: a, prop: 'textContent', expr: c => c.name }, { el: b, prop: 'disabled', expr: c => c.stock === 0 }]) }; };
        test('first pass writes all', () => { const { a, b, v } = mk(); assertEqual(v.update({ name: 'Mug', stock: 3 }), 2); assertEqual([a.textContent, b.disabled], ['Mug', false]); });
        test('only changed bindings write', () => { const { b, v } = mk(); v.update({ name: 'Mug', stock: 3 }); assertEqual(v.update({ name: 'Mug', stock: 0 }), 1); assertEqual(b.disabled, true); });
        test('no change, no writes', () => { const { v } = mk(); v.update({ name: 'A', stock: 1 }); assertEqual(v.update({ name: 'A', stock: 2 }), 0); });
      `,
      hint: 'Keep an array of last values; on update, compare with Object.is and count writes.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'ngc-syntax', title: 'Which binding?',
      instructions: '<p>Match each need to the Angular template syntax.</p>',
      buckets: ['{{ interpolation }}', '[property]', '(event)', '[(two-way)]'],
      items: [
        { text: 'Show the product name in a heading', bucket: '{{ interpolation }}', why: 'Text content.' },
        { text: 'Disable the button when sold out', bucket: '[property]', why: '[disabled]="soldOut()".' },
        { text: 'Call search() when Enter is pressed', bucket: '(event)', why: '(keyup.enter)="search()".' },
        { text: 'Keep an input and a query field in sync', bucket: '[(two-way)]', why: '[(ngModel)] or a model() input.' },
        { text: 'Pass a product object to a child component', bucket: '[property]', why: '[product]="p".' },
        { text: 'React to a child\'s add output', bucket: '(event)', why: '(add)="cart.add($event)".' }
      ],
      hint: 'Brackets go in, parentheses come out, both = two-way.'
    }
  ],
  quiz: [
    { q: '[disabled]="soldOut()" is:', options: ['Property binding', 'Event binding', 'Interpolation'], answer: 0, explain: 'Square brackets set a DOM property.' },
    { q: 'Modern Angular declares an input with:', options: ['product = input<Product>()', 'props: ["product"]', 'useState'], answer: 0, explain: 'Signal inputs (v17.1+).' },
    { q: 'What does OnPush change detection do?', options: ['Checks a component only when inputs change, events fire inside it, or its signals change', 'Disables updates', 'Pushes to the server'], answer: 0, explain: 'Fewer checks.' },
    { q: 'How are component styles kept local by default?', options: ['Emulated encapsulation with generated attributes', 'Inline styles', 'They are global'], answer: 0, explain: '_ngcontent-xxx.' },
    { q: 'Why avoid calling heavy methods in templates?', options: ['They run on every change detection pass', 'They are not allowed', 'They break AOT'], answer: 0, explain: 'Use computed or pure pipes.' }
  ],
  project: {
    id: 'ngc-project', title: 'Split a page into Angular components',
    kind: 'decision',
    instructions: '<p>An order details page shows a header with status, a customer box, an items table with quantity editing, a totals box and "Cancel order" / "Reorder" buttons. Plan the components with their inputs and outputs.</p>',
    prompts: [{ label: 'Components, inputs, outputs.', rows: 6 }, { label: 'Which is the container and why.', rows: 2 }],
    checklist: ['One container (OrderPage) that talks to services.', 'Presentational children with input()/output().', 'Quantity edits flow up as outputs.', 'Totals as computed in the container or a service.', 'OnPush everywhere.'],
    model: '<p><b>OrderPage</b> (container): injects OrderService, holds <code>order = signal&lt;Order&gt;()</code>, <code>totals = computed(...)</code>. Children: <b>OrderHeader</b> [order] ; <b>CustomerBox</b> [customer] ; <b>ItemsTable</b> [items] (qtyChange) → {itemId, qty} ; <b>TotalsBox</b> [totals] ; <b>OrderActions</b> [status] (cancel) (reorder). The container handles outputs by calling the service and updating the signal; children are pure and OnPush.</p>',
    hint: 'One smart container, many dumb children.'
  }
});

window.LESSONS.push({
  id: 'ngdirectives',
  title: 'Angular: control flow, directives and pipes',
  summary: 'The built-in @if, @for (with track) and @switch blocks, @defer for lazy loading, attribute directives, legacy structural directives, and pipes for formatting.',
  sections: [
    { heading: 'The problem', html: `<p>An Angular orders list must show a spinner while loading, an empty message when there are no orders, one row per order that updates efficiently, a status badge with different colours, money and dates formatted for the user's locale, and a heavy chart only when it scrolls into view.</p>` },
    { heading: 'How it works', html: `<ul><li><code>@if (cond) { ... } @else if (...) { ... } @else { ... }</code>, also <code>@if (user(); as u)</code>.</li><li><code>@for (item of items(); track item.id) { ... } @empty { ... }</code>. <code>track</code> is required: it is Angular's key. Implicit variables: <code>$index</code>, <code>$first</code>, <code>$last</code>, <code>$even</code>, <code>$count</code>.</li><li><code>@switch (status) { @case ('paid') {...} @default {...} }</code>.</li><li><code>@defer (on viewport) { &lt;app-chart /&gt; } @placeholder { ... } @loading { ... }</code> lazy-loads a component's code.</li><li><b>Attribute directives</b> add behaviour to an element: <code>[class]</code>, <code>[style]</code>, <code>[ngClass]</code>, custom ones like <code>appHighlight</code> or <code>appAutofocus</code>.</li><li>Older code uses <b>structural directives</b> <code>*ngIf</code>, <code>*ngFor</code>, <code>*ngSwitch</code>; <code>ng update</code> can migrate them.</li><li><b>Pipes</b> format values in templates: <code>{{ total | currency:'EUR' }}</code>, <code>date:'medium'</code>, <code>uppercase</code>, <code>async</code>, <code>json</code>, and custom pure pipes.</li></ul><p>Try the control-flow simulator in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>The built-in control flow is compiled directly into template instructions (no directive objects), which is faster and needs no imports. <code>@for</code> uses the <code>track</code> expression to diff the list: rows with the same key are kept and moved, new keys are created, missing keys destroyed. A <b>pure pipe</b> is only re-run when its input reference changes (memoised); an impure pipe runs every change detection pass. <code>@defer</code> splits the deferred components into a separate chunk and loads it when the trigger fires (viewport, interaction, idle, timer).</p>` },
    { heading: 'Worked example', html: `<pre><code>@if (loading()) {
  &lt;app-spinner /&gt;
} @else {
  @for (o of orders(); track o.id; let i = $index) {
    &lt;tr [class.odd]="i % 2"&gt;
      &lt;td&gt;{{ o.placedAt | date:'mediumDate' }}&lt;/td&gt;
      &lt;td&gt;{{ o.total | currency:'EUR' }}&lt;/td&gt;
      &lt;td&gt;@switch (o.status) {
        @case ('paid') { &lt;span class="ok"&gt;Paid&lt;/span&gt; }
        @case ('refunded') { &lt;span class="warn"&gt;Refunded&lt;/span&gt; }
        @default { &lt;span&gt;{{ o.status | titlecase }}&lt;/span&gt; }
      }&lt;/td&gt;
    &lt;/tr&gt;
  } @empty {
    &lt;tr&gt;&lt;td colspan="3"&gt;No orders yet&lt;/td&gt;&lt;/tr&gt;
  }
}
@defer (on viewport) { &lt;app-sales-chart [orders]="orders()" /&gt; } @placeholder { &lt;div class="chart-box"&gt;&lt;/div&gt; }

// custom pure pipe
@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(name: string) { return name.split(' ').map(p =&gt; p[0]).join('').toUpperCase(); }
}</code></pre>` },
    { heading: 'In real tools', html: `<p>Running <code>ng generate @angular/core:control-flow</code> migrates <code>*ngIf</code>/<code>*ngFor</code> to the new blocks. Angular Material and the CDK provide directives such as <code>cdkDrag</code>, <code>matTooltip</code> and <code>cdkVirtualFor</code> (virtual scrolling). The <code>async</code> pipe subscribes to Observables and unsubscribes automatically. Locale data drives <code>currency</code> and <code>date</code> formatting.</p>` },
    { heading: 'Common mistakes', html: `<ul><li><code>track $index</code> for lists that reorder or insert (state attaches to the wrong rows).</li><li>Impure pipes or method calls doing heavy work every pass.</li><li>Forgetting to import a standalone pipe or directive into the component.</li><li>Mixing old <code>*ngFor</code> with the new blocks inconsistently in one codebase.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Use <code>@if</code>/<code>@for</code>/<code>@switch</code> in new code; migrate old templates.</li><li>Track by a stable id.</li><li>Format with pipes, keep them pure.</li><li>Use <code>@defer</code> for heavy, below-the-fold components.</li></ol>` }
  ],
  recap: [
    '@if, @for (with track), @switch and @empty are built into templates.',
    'track is Angular\'s key for list diffing.',
    '@defer lazy-loads components on viewport, interaction or idle.',
    'Attribute directives add behaviour; *ngIf/*ngFor are the legacy form.',
    'Pure pipes format values and recompute only when inputs change.'
  ],
  exercises: [
    {
      id: 'ngd-track', title: 'Diff a list the way @for track does',
      instructions: NG_NOTE + '<p>Write <code>diffList(oldItems, newItems, track)</code> returning <code>{ created, removed, kept }</code>: arrays of keys (from <code>track(item)</code>) that are new, gone, or present in both. Keys in <code>kept</code> and <code>created</code> follow the new order; <code>removed</code> follows the old order.</p>',
      starter: `function diffList(oldItems, newItems, track) {

}

const before = [{ id: 1 }, { id: 2 }, { id: 3 }];
const after = [{ id: 3 }, { id: 1 }, { id: 4 }];
console.log(diffList(before, after, o => o.id));
// { created: [4], removed: [2], kept: [3, 1] }`,
      solution: `function diffList(oldItems, newItems, track) {
  const oldKeys = new Set(oldItems.map(track));
  const newKeys = new Set(newItems.map(track));
  return {
    created: newItems.map(track).filter(k => !oldKeys.has(k)),
    removed: oldItems.map(track).filter(k => !newKeys.has(k)),
    kept: newItems.map(track).filter(k => oldKeys.has(k))
  };
}

const before = [{ id: 1 }, { id: 2 }, { id: 3 }];
const after = [{ id: 3 }, { id: 1 }, { id: 4 }];
console.log(diffList(before, after, o => o.id));
// { created: [4], removed: [2], kept: [3, 1] }`,
      tests: `
        test('example', () => assertEqual(diffList([{ id: 1 }, { id: 2 }, { id: 3 }], [{ id: 3 }, { id: 1 }, { id: 4 }], o => o.id), { created: [4], removed: [2], kept: [3, 1] }));
        test('all new', () => assertEqual(diffList([], [{ k: 'a' }], o => o.k), { created: ['a'], removed: [], kept: [] }));
        test('index tracking keeps everything', () => { const r = diffList(['a', 'b', 'c'], ['x', 'a', 'b', 'c'], (x) => x); assertEqual(r.created, ['x']); });
      `,
      hint: 'Build Sets of old and new keys, then filter.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ngd-pipe', title: 'A slow table',
      instructions: '<p>An Angular table calls <code>{{ formatPrice(row) }}</code> in every cell. Profiling shows <code>formatPrice</code> runs 40,000 times per minute while the user only scrolls. Best fix?</p>',
      options: [
        { text: 'Use a pure pipe (or a computed value) so formatting reruns only when the row changes', why: 'Pure pipes are memoised on their input reference.' },
        { text: 'Make formatPrice faster', why: 'Still runs on every change detection pass.' },
        { text: 'Use an impure pipe', why: 'Impure pipes also run on every pass.' },
        { text: 'Turn off change detection', why: 'Breaks updates.' }
      ],
      answer: 0,
      hint: 'What runs on every check, and what is memoised?'
    }
  ],
  quiz: [
    { q: 'In @for (item of items(); track item.id), track is used to:', options: ['Match rows between renders', 'Count items', 'Sort the list'], answer: 0, explain: 'Angular\'s key.' },
    { q: '@empty renders when:', options: ['The @for list has no items', 'A request fails', 'The page is blank'], answer: 0, explain: 'Empty state.' },
    { q: '@defer (on viewport) does what?', options: ['Loads and renders the block when it scrolls into view', 'Delays forever', 'Runs on the server'], answer: 0, explain: 'Lazy loading in templates.' },
    { q: 'A pure pipe recomputes when:', options: ['Its input reference changes', 'Every change detection', 'Never'], answer: 0, explain: 'Memoised.' },
    { q: 'The older form of @if is:', options: ['*ngIf', 'v-if', '{#if}'], answer: 0, explain: 'Structural directive.' }
  ],
  project: {
    id: 'ngd-project', title: 'Migrate and tune an old template',
    kind: 'decision',
    instructions: '<p>An Angular 12-era template uses <code>*ngIf="orders$ | async as orders; else loading"</code>, <code>*ngFor="let o of orders; let i = index"</code> without trackBy, <code>[ngSwitch]</code> for status, a method <code>getStatusColor(o)</code> in every row, and an analytics chart at the bottom of the page. Plan the migration.</p>',
    prompts: [{ label: 'New template outline.', rows: 6 }, { label: 'Performance changes.', rows: 3 }],
    checklist: ['@if / @for / @switch blocks (via the control-flow migration).', 'track o.id.', 'Pipe or computed for status colour.', '@defer (on viewport) for the chart.', 'Signals or toSignal() for orders.'],
    model: '<p>Run the control-flow migration, then: <code>orders = toSignal(service.orders$)</code>; <code>@if (orders(); as list) { @for (o of list; track o.id) { ... @switch (o.status) {...} } @empty {...} } @else { &lt;app-spinner/&gt; }</code>. Replace <code>getStatusColor(o)</code> with a pure <code>statusColor</code> pipe. Wrap the chart in <code>@defer (on viewport) { ... } @placeholder { ... }</code>. Turn on OnPush.</p>',
    hint: 'New blocks, stable keys, pure formatting, lazy extras.'
  }
});

window.LESSONS.push({
  id: 'ngcomm',
  title: 'Angular: component communication and content projection',
  summary: 'Passing data down with inputs and up with outputs, model() for two-way binding, sharing state through services, viewChild, and projecting content with ng-content.',
  sections: [
    { heading: 'The problem', html: `<p>An Angular checkout has a quantity stepper inside a cart row inside a cart page, a reusable panel that should accept any content in its body and footer, and a header badge far away in the tree that must show the item count. Each relationship needs a different tool.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Parent → child</b>: <code>input()</code>. <b>Child → parent</b>: <code>output()</code> and <code>emit()</code>.</li><li><b>Two-way</b>: <code>value = model(0)</code> in the child; the parent writes <code>[(value)]="qty"</code>.</li><li><b>Unrelated components</b>: a shared <b>service</b> holding signals, injected wherever needed.</li><li><b>Parent reaching into a child</b>: <code>viewChild(ChildComponent)</code> or <code>viewChild('ref')</code> (use sparingly, e.g. focusing an input).</li><li><b>Content projection</b>: the child's template contains <code>&lt;ng-content /&gt;</code> slots, optionally with <code>select="[panel-footer]"</code>; the parent puts markup between the tags. Like Vue slots and React children.</li></ul><p>Follow the data in the workflow.</p>` },
    { heading: 'Under the hood', html: `<p>An <code>input()</code> is a read-only signal that Angular sets during the parent's update pass; reading it in a <code>computed</code> or template subscribes. An <code>output()</code> is an emitter; the compiler wires <code>(add)="..."</code> to a listener on it. <code>model()</code> is a writable signal plus an implicit <code>valueChange</code> output. Projected content is created by the <i>parent</i> (it belongs to the parent's change detection and injector context) and only <i>moved</i> into the child's <code>ng-content</code> position.</p>` },
    { heading: 'Worked example', html: `<pre><code>// qty-stepper.ts
@Component({ selector: 'app-qty', template: \`
  &lt;button (click)="value.set(value() - 1)" [disabled]="value() &lt;= 1"&gt;−&lt;/button&gt;
  {{ value() }}
  &lt;button (click)="value.set(value() + 1)"&gt;+&lt;/button&gt;\` })
export class QtyStepper { value = model(1); }

// panel.ts (content projection)
@Component({ selector: 'app-panel', template: \`
  &lt;section class="panel"&gt;&lt;h2&gt;{{ title() }}&lt;/h2&gt;
    &lt;ng-content /&gt;
    &lt;footer&gt;&lt;ng-content select="[panel-footer]" /&gt;&lt;/footer&gt;&lt;/section&gt;\` })
export class Panel { title = input(''); }

// cart.html
&lt;app-panel title="Your cart"&gt;
  @for (line of cart.lines(); track line.id) {
    &lt;app-cart-row [line]="line" (remove)="cart.remove(line.id)"&gt;
      &lt;app-qty [(value)]="line.qty" /&gt;
    &lt;/app-cart-row&gt;
  }
  &lt;button panel-footer (click)="checkout()"&gt;Checkout&lt;/button&gt;
&lt;/app-panel&gt;</code></pre>` },
    { heading: 'In real tools', html: `<p>Angular Material's <code>mat-card</code>, <code>mat-dialog</code> and <code>mat-table</code> use content projection and <code>ng-template</code> heavily. The CDK portal API renders content elsewhere (like Vue's Teleport). For cross-cutting state, teams use signal-based services or NgRx (lesson 11.10).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Chains of outputs re-emitted through five levels (use a service).</li><li>Using <code>viewChild</code> to read child state instead of outputs.</li><li>Expecting projected content to be created lazily by the child (it is created by the parent; use <code>ng-template</code> + <code>ngTemplateOutlet</code> for lazy).</li><li>Mutating input objects in the child.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Inputs down, outputs up for direct relationships.</li><li>A service with signals for shared state.</li><li>Use <code>model()</code> for form-like reusable controls.</li><li>Content projection for flexible layout components.</li></ol>` }
  ],
  recap: [
    'input() down, output() up.',
    'model() gives two-way binding with [( )].',
    'Services share state between unrelated components.',
    'viewChild reaches into a child; use sparingly.',
    'ng-content projects the parent\'s markup into the child.'
  ],
  exercises: [
    {
      id: 'ngcm-service', title: 'A shared cart service with signals',
      instructions: NG_NOTE + '<p>A tiny <code>signal</code>/<code>computed</code> is provided (call <code>s()</code> to read, <code>s.set(v)</code> / <code>s.update(fn)</code> to write). Write <code>class CartService</code> with a private-ish <code>lines</code> signal (array of <code>{ id, price, qty }</code>), a computed <code>count</code> (sum of qty), computed <code>total</code>, and methods <code>add(product)</code> (qty + 1 or new line) and <code>remove(id)</code>. Both the header badge and the cart page get the <b>same instance</b>, like Angular\'s root injector.</p>',
      starter: `function signal(v) { const s = () => v; s.set = n => { v = n; }; s.update = f => { v = f(v); }; return s; }
function computed(fn) { return () => fn(); }

class CartService {

}

const cart = new CartService();     // in Angular: providedIn: 'root', inject(CartService)
const header = { cart }, page = { cart };
page.cart.add({ id: 'mug', price: 12 });
console.log(header.cart.count(), header.cart.total());   // 1 12`,
      solution: `function signal(v) { const s = () => v; s.set = n => { v = n; }; s.update = f => { v = f(v); }; return s; }
function computed(fn) { return () => fn(); }

class CartService {
  lines = signal([]);
  count = computed(() => this.lines().reduce((n, l) => n + l.qty, 0));
  total = computed(() => this.lines().reduce((s, l) => s + l.qty * l.price, 0));
  add(p) {
    this.lines.update(ls => ls.some(l => l.id === p.id)
      ? ls.map(l => (l.id === p.id ? { ...l, qty: l.qty + 1 } : l))
      : [...ls, { id: p.id, price: p.price, qty: 1 }]);
  }
  remove(id) { this.lines.update(ls => ls.filter(l => l.id !== id)); }
}

const cart = new CartService();     // in Angular: providedIn: 'root', inject(CartService)
const header = { cart }, page = { cart };
page.cart.add({ id: 'mug', price: 12 });
console.log(header.cart.count(), header.cart.total());   // 1 12`,
      tests: `
        test('add and merge', () => { const c = new CartService(); c.add({ id: 'a', price: 5 }); c.add({ id: 'b', price: 2 }); c.add({ id: 'a', price: 5 }); assertEqual([c.count(), c.total()], [3, 12]); });
        test('remove', () => { const c = new CartService(); c.add({ id: 'a', price: 5 }); c.add({ id: 'b', price: 2 }); c.remove('a'); assertEqual([c.count(), c.total()], [1, 2]); });
        test('immutable lines', () => { const c = new CartService(); c.add({ id: 'a', price: 5 }); const before = c.lines(); c.add({ id: 'a', price: 5 }); assert(before !== c.lines(), 'update() should return a new array so signals see a change.'); });
      `,
      hint: 'lines = signal([]); count = computed(() => this.lines().reduce(...)); add uses this.lines.update(ls => ...).'
    },
    {
      kind: 'scenario', type: 'sort', id: 'ngcm-which', title: 'Which communication tool?',
      instructions: '<p>Pick the Angular tool for each relationship.</p>',
      buckets: ['input()', 'output()', 'shared service', 'ng-content'],
      items: [
        { text: 'A product card receives the product to show', bucket: 'input()', why: 'Parent → child data.' },
        { text: 'A delete button tells the list which row to remove', bucket: 'output()', why: 'Child → parent event.' },
        { text: 'The header badge shows the cart count', bucket: 'shared service', why: 'Unrelated components.' },
        { text: 'A dialog component shows any form the caller puts inside it', bucket: 'ng-content', why: 'Content projection.' },
        { text: 'The logged-in user is needed on 12 pages', bucket: 'shared service', why: 'App-wide state.' }
      ],
      hint: 'Down, up, across, or inside.'
    }
  ],
  quiz: [
    { q: '[(value)]="qty" on a custom component needs:', options: ['A model() (or value input + valueChange output)', 'A service', 'ng-content'], answer: 0, explain: 'Banana in a box.' },
    { q: 'Projected content is created by:', options: ['The parent', 'The child', 'The router'], answer: 0, explain: 'The child only places it.' },
    { q: 'ng-content select="[footer]" picks:', options: ['Projected elements with the footer attribute', 'The page footer', 'A CSS class'], answer: 0, explain: 'Multi-slot projection.' },
    { q: 'Best way for two unrelated components to share live state:', options: ['A service with signals', 'Chained outputs', 'Global variables'], answer: 0, explain: 'DI gives the same instance.' },
    { q: 'viewChild is best for:', options: ['Imperative access like focusing an input', 'All data flow', 'Routing'], answer: 0, explain: 'Use sparingly.' }
  ],
  project: {
    id: 'ngcm-project', title: 'Design a reusable Angular modal',
    kind: 'decision',
    instructions: '<p>Design a <code>&lt;app-modal&gt;</code> used for confirmations, forms and image previews: a title, any body content, optional footer buttons, open/close controlled by the parent, close on Escape, and an event when closed.</p>',
    prompts: [{ label: 'Inputs, outputs, model and projection slots.', rows: 5 }, { label: 'How the parent uses it.', rows: 3 }],
    checklist: ['open = model(false) for two-way control.', 'title input.', 'Default ng-content for body, select slot for footer.', 'closed output.', 'Escape handling and focus management (CDK Dialog as an alternative).'],
    model: '<p><code>open = model(false)</code>, <code>title = input(\'\')</code>, <code>closed = output&lt;\'escape\'|\'backdrop\'|\'button\'&gt;()</code>. Template: <code>@if (open()) { &lt;div class="backdrop" (click)="close(\'backdrop\')"&gt;&lt;section role="dialog" aria-modal="true"&gt;&lt;h2&gt;{{ title() }}&lt;/h2&gt;&lt;ng-content /&gt;&lt;footer&gt;&lt;ng-content select="[modal-actions]" /&gt;&lt;/footer&gt;</code>. <code>@HostListener(\'document:keydown.escape\')</code> closes. Parent: <code>&lt;app-modal [(open)]="showConfirm" title="Delete?" (closed)="log($event)"&gt;&lt;p&gt;...&lt;/p&gt;&lt;button modal-actions (click)="delete()"&gt;Delete&lt;/button&gt;&lt;/app-modal&gt;</code>. For production, consider the CDK Dialog for focus trapping.</p>',
    hint: 'model() for open, projection for content.'
  }
});

window.LESSONS.push({
  id: 'ngsignals',
  title: 'Angular signals, computed, effect, and RxJS interop',
  summary: 'Angular\'s reactive primitives: writable signals, computed, effect and linkedSignal, how they drive change detection, and how they work with RxJS Observables.',
  sections: [
    { heading: 'The problem', html: `<p>For years Angular change detection checked the whole component tree after every click, timer and HTTP response, because it could not know what changed. RxJS gave precise streams but a steep learning curve. Signals give Angular fine-grained knowledge of what depends on what, with a simple API.</p>` },
    { heading: 'How it works', html: `<ul><li><code>count = signal(0)</code>: read with <code>count()</code>, write with <code>count.set(5)</code> or <code>count.update(c =&gt; c + 1)</code>.</li><li><code>double = computed(() =&gt; count() * 2)</code>: derived, lazy and cached; read-only.</li><li><code>effect(() =&gt; localStorage.setItem('count', String(count())))</code>: side effects that re-run when the signals they read change.</li><li><code>linkedSignal</code>: a writable signal that resets when a source changes (selected item resets when the list changes).</li><li><code>resource</code>/<code>httpResource</code>: async data as signals (value, isLoading, error).</li><li><b>RxJS interop</b>: <code>toSignal(obs$)</code> and <code>toObservable(sig)</code>. Use RxJS for event streams (debounce, switchMap); signals for state.</li></ul><p>The widget shows a live signal graph: change a source and watch which nodes recompute.</p>` },
    { heading: 'Under the hood', html: `<p>Each signal is a node in a graph. While a <code>computed</code>, <code>effect</code> or template is evaluating, it is the "active consumer"; every signal read adds an edge. A write marks downstream nodes <b>dirty</b> (push), but computed values only recalculate when read (pull), and only if one of their sources' versions changed. Templates are consumers too: when a signal a template read changes, Angular marks that component (and its ancestors) for check, so OnPush/zoneless apps update only affected views. Signals use equality checks, so setting the same value does nothing.</p>` },
    { heading: 'Worked example', html: `<pre><code>export class SearchPage {
  private api = inject(ProductApi);
  query = signal('');
  sort = signal&lt;'price' | 'name'&gt;('name');

  // RxJS for the stream: debounce + cancel stale requests
  private results$ = toObservable(this.query).pipe(
    debounceTime(300), distinctUntilChanged(),
    switchMap(q =&gt; this.api.search(q))
  );
  results = toSignal(this.results$, { initialValue: [] });

  sorted = computed(() =&gt; [...this.results()].sort(by(this.sort())));
  selected = linkedSignal(() =&gt; this.sorted()[0]);   // resets when results change

  constructor() {
    effect(() =&gt; console.log('showing', this.sorted().length, 'results'));
  }
}</code></pre>` },
    { heading: 'In real tools', html: `<p>Angular DevTools has a signal graph view. NgRx SignalStore builds stores from signals. Vue refs, Solid signals, Preact signals and Svelte runes share the same model, and the TC39 proposal for JavaScript signals is inspired by them. RxJS remains the tool for complex async streams (websockets, typeahead, retries).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Using <code>effect</code> to copy one signal into another (use <code>computed</code> or <code>linkedSignal</code>).</li><li>Mutating an array inside a signal (<code>items().push(x)</code>): the reference is the same, so nothing updates. Use <code>update(a =&gt; [...a, x])</code>.</li><li>Reading signals inside callbacks/timeouts and expecting tracking.</li><li>Converting everything to RxJS or everything to signals; use each where it fits.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>State in signals, derived values in computed.</li><li>Effects only for side effects that leave Angular (storage, logging, third-party libraries).</li><li>Update immutably.</li><li>RxJS for time-based streams, bridged with toSignal.</li></ol>` }
  ],
  recap: [
    'signal() holds state; read by calling, write with set/update.',
    'computed() derives lazily and caches.',
    'effect() runs side effects when dependencies change.',
    'Writes mark dependents dirty; templates re-render only affected views.',
    'toSignal / toObservable bridge to RxJS.'
  ],
  exercises: [
    {
      id: 'ngs-signals', title: 'Implement signal, computed and effect',
      instructions: NG_NOTE + '<p>Write <code>signal(v)</code>, <code>computed(fn)</code> and <code>effect(fn)</code>:</p><ul><li>Reading a signal inside a running computed/effect subscribes that consumer.</li><li><code>set</code> ignores equal values (<code>Object.is</code>); otherwise it notifies subscribers.</li><li><code>computed</code> caches its value and recomputes only after a dependency changed (lazy: on the next read).</li><li><code>effect</code> runs immediately and again when a dependency changes (synchronously is fine here).</li></ul>',
      starter: `let active = null;

function signal(value) {
  const s = () => value;
  s.set = v => { value = v; };
  s.update = f => s.set(f(value));
  return s;
}

function computed(fn) {
  return () => fn();
}

function effect(fn) {
  fn();
}

const price = signal(10), qty = signal(2);
const total = computed(() => price() * qty());
effect(() => console.log('total', total()));
qty.set(3);   // logs total 30`,
      solution: `let active = null;

function signal(value) {
  const subs = new Set();
  const s = () => { if (active) subs.add(active); return value; };
  s.set = v => {
    if (Object.is(v, value)) return;
    value = v;
    [...subs].forEach(notify => notify());
  };
  s.update = f => s.set(f(value));
  return s;
}

function computed(fn) {
  let cached, dirty = true;
  const subs = new Set();
  const markDirty = () => { if (!dirty) { dirty = true; [...subs].forEach(n => n()); } };
  return () => {
    if (active) subs.add(active);
    if (dirty) {
      const prev = active; active = markDirty;
      try { cached = fn(); } finally { active = prev; }
      dirty = false;
    }
    return cached;
  };
}

function effect(fn) {
  const run = () => { const prev = active; active = run; try { fn(); } finally { active = prev; } };
  run();
}

const price = signal(10), qty = signal(2);
const total = computed(() => price() * qty());
effect(() => console.log('total', total()));
qty.set(3);   // logs total 30`,
      tests: `
        test('computed value', () => { const a = signal(2), b = computed(() => a() * 10); assertEqual(b(), 20); a.set(3); assertEqual(b(), 30); });
        test('computed caches', () => { const a = signal(1); let runs = 0; const b = computed(() => { runs++; return a() + 1; }); b(); b(); b(); assertEqual(runs, 1); a.set(5); b(); b(); assertEqual(runs, 2); });
        test('effect re-runs on change', () => { const a = signal('x'); const seen = []; effect(() => seen.push(a())); a.set('y'); assertEqual(seen, ['x', 'y']); });
        test('equal values ignored', () => { const a = signal(1); let n = 0; effect(() => { a(); n++; }); a.set(1); assertEqual(n, 1); });
        test('effect through computed', () => { const p = signal(10), q = signal(2), t = computed(() => p() * q()); const seen = []; effect(() => seen.push(t())); q.set(3); assertEqual(seen, [20, 30]); });
      `,
      hint: 'Signals keep a Set of subscribers; reading adds `active`. computed sets active = its markDirty while computing; markDirty notifies its own subscribers.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ngs-push', title: 'The list never updates',
      instructions: '<p><code>todos = signal&lt;Todo[]&gt;([])</code>. A method does <code>this.todos().push(newTodo)</code>. The template\'s <code>@for</code> never shows the new todo. Why?</p>',
      options: [
        { text: 'The array reference did not change, so the signal never notified; use update(t => [...t, newTodo])', why: 'Signals compare by reference.' },
        { text: 'push is not allowed in TypeScript', why: 'It is allowed, just not noticed.' },
        { text: '@for needs track $index', why: 'Tracking is unrelated.' },
        { text: 'Signals only hold primitives', why: 'They hold any value.' }
      ],
      answer: 0,
      hint: 'How does a signal know it changed?'
    }
  ],
  quiz: [
    { q: 'How do you read a signal named count?', options: ['count()', 'count.value', 'count'], answer: 0, explain: 'Signals are getter functions.' },
    { q: 'computed() values are:', options: ['Lazy, cached and read-only', 'Writable', 'Recomputed every read'], answer: 0, explain: 'Recompute when a dependency changed.' },
    { q: 'What is effect() for?', options: ['Side effects such as storage, logging or third-party APIs', 'Deriving values', 'Routing'], answer: 0, explain: 'Not for copying state.' },
    { q: 'toSignal(obs$) does what?', options: ['Exposes an Observable\'s latest value as a signal', 'Converts a signal to RxJS', 'Debounces'], answer: 0, explain: 'And unsubscribes automatically.' },
    { q: 'Why do signals help change detection?', options: ['Angular knows exactly which views read the changed signal', 'They disable Zone.js warnings', 'They are faster to type'], answer: 0, explain: 'Fine-grained updates.' }
  ],
  project: {
    id: 'ngs-project', title: 'Convert a component from RxJS-everything to signals',
    kind: 'decision',
    instructions: '<p>A product filter component uses <code>BehaviorSubject</code>s for search text, selected category, sort and page; <code>combineLatest</code> to compute the visible list; manual <code>subscribe</code> with <code>takeUntil(destroy$)</code>; and the async pipe in the template. Plan the signals version.</p>',
    prompts: [{ label: 'What becomes signal, computed, effect, or stays RxJS.', rows: 6 }],
    checklist: ['Filters → signal().', 'Visible list → computed().', 'Debounced API search stays RxJS (toObservable → switchMap → toSignal).', 'Page resets via linkedSignal.', 'No manual subscriptions or destroy$.'],
    model: '<p><code>search = signal(\'\')</code>, <code>category = signal(\'all\')</code>, <code>sort = signal(\'name\')</code>. Server results: <code>toSignal(toObservable(search).pipe(debounceTime(300), switchMap(q =&gt; api.search(q))), { initialValue: [] })</code>. <code>visible = computed(() =&gt; sortBy(filterBy(results(), category()), sort()))</code>. <code>page = linkedSignal({ source: visible, computation: () =&gt; 1 })</code> resets when the list changes. <code>pageItems = computed(...)</code>. Template reads signals directly; no async pipe, no takeUntil.</p>',
    hint: 'State → signals, time → RxJS, derived → computed.'
  }
});

window.LESSONS.push({
  id: 'ngdi',
  title: 'Angular: services and dependency injection',
  summary: 'Injectable services, inject(), providedIn root, the hierarchical injector tree (environment and element injectors), provider types, injection tokens, and testing with substitutes.',
  sections: [
    { heading: 'The problem', html: `<p>A <code>CheckoutPage</code> needs a cart, an HTTP client, a logger and a payment gateway. Creating them with <code>new</code> inside the component ties it to real implementations: tests hit the real payment API, and swapping the logger means editing 80 files. Dependency injection (DI) lets the component <i>ask</i> for what it needs while the app decides what to give it.</p>` },
    { heading: 'How it works', html: `<ul><li>A <b>service</b> is a class marked <code>@Injectable({ providedIn: 'root' })</code>: one shared instance for the app, created on first use and tree-shaken if unused.</li><li>Components and services get dependencies with <code>private cart = inject(CartService)</code> (or constructor parameters).</li><li><b>Providers</b> tell an injector how to create something: <code>{ provide: Logger, useClass: ConsoleLogger }</code>, <code>useValue</code>, <code>useFactory</code>, <code>useExisting</code>.</li><li><b>InjectionToken</b> for non-class values: <code>const API_URL = new InjectionToken&lt;string&gt;('API_URL')</code>.</li><li><b>Hierarchy</b>: the root (environment) injector, route-level injectors (providers on a route), and element injectors (<code>providers: [...]</code> on a component, giving each component instance its own copy). Lookup walks up from the requesting component to the root; if nothing provides the token, Angular throws <code>NullInjectorError</code>.</li><li>Modifiers: <code>inject(X, { optional: true })</code>, <code>{ self: true }</code>, <code>{ skipSelf: true }</code>, <code>{ host: true }</code>.</li></ul><p>Walk the injector tree in 3D, including the missing-provider error.</p>` },
    { heading: 'Under the hood', html: `<p>Each injector is a map from token to a record (the provider and, once created, the instance). <code>inject(Token)</code> checks the current element injector, then its parent element injectors up the component tree, then the environment injectors (route, then root, then platform), and finally a <code>NullInjector</code> that throws. Instances are created lazily and cached per injector, which is why a service provided in a component is per-instance while a root service is a singleton. <code>inject()</code> only works in an injection context (constructors, field initialisers, factory functions), because Angular sets the "current injector" while running them.</p>` },
    { heading: 'Worked example', html: `<pre><code>export const API_URL = new InjectionToken&lt;string&gt;('API_URL');

@Injectable({ providedIn: 'root' })
export class ProductApi {
  private http = inject(HttpClient);
  private base = inject(API_URL);
  list() { return this.http.get&lt;Product[]&gt;(\`\${this.base}/products\`); }
}

// app.config.ts
providers: [
  provideHttpClient(),
  { provide: API_URL, useValue: environment.apiUrl },
  { provide: Logger, useClass: environment.production ? RemoteLogger : ConsoleLogger }
]

// a component that needs its own state per instance
@Component({ selector: 'app-wizard', providers: [WizardState], template: '...' })
export class Wizard { state = inject(WizardState); }

// a test
TestBed.configureTestingModule({ providers: [{ provide: ProductApi, useValue: fakeApi }] });</code></pre>` },
    { heading: 'In real tools', html: `<p>DI is built into Angular, NestJS (Chapter 17, same decorators), Spring (Java), ASP.NET Core and Android's Hilt/Dagger. Angular DevTools shows the injector tree and where each service was resolved. Testing relies on DI: <code>TestBed</code> overrides providers with fakes.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Adding a root service to a component's <code>providers</code> by accident, creating a second instance with separate state.</li><li><code>NullInjectorError: No provider for HttpClient</code>: forgot <code>provideHttpClient()</code>.</li><li>Calling <code>inject()</code> outside an injection context (in a click handler).</li><li>Huge "god services" instead of focused ones.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li><code>providedIn: 'root'</code> for app-wide singletons.</li><li>Component-level providers only for per-instance state.</li><li>Tokens for configuration values.</li><li>Depend on abstractions you can replace in tests.</li></ol>` }
  ],
  recap: [
    'Services are injectable classes; inject() asks for them.',
    'Providers say how to create a token: useClass, useValue, useFactory, useExisting.',
    'Lookup walks up element injectors, then environment injectors.',
    'Missing provider → NullInjectorError.',
    'DI makes swapping implementations and testing easy.'
  ],
  exercises: [
    {
      id: 'ngdi-injector', title: 'Build a hierarchical injector',
      instructions: NG_NOTE + '<p>Write <code>class Injector</code> with <code>constructor(providers, parent = null, name = \'root\')</code> and <code>get(token)</code>. <code>providers</code> is an array of <code>{ provide, useClass }</code>, <code>{ provide, useValue }</code> or <code>{ provide, useFactory, deps }</code> (deps are tokens resolved from <i>this</i> injector). <code>get</code>:</p><ul><li>returns the cached instance if this injector already created it,</li><li>otherwise creates it if this injector has a provider (classes get <code>new useClass(this)</code>),</li><li>otherwise asks the parent,</li><li>and throws <code>Error(\'NullInjectorError: No provider for \' + name)</code> at the top, where <code>name</code> is <code>token.name || String(token)</code>.</li></ul>',
      starter: `class Injector {
  constructor(providers, parent = null, name = 'root') {

  }
  get(token) {

  }
}

class Logger { log(m) { return 'LOG ' + m; } }
class Cart { constructor(inj) { this.logger = inj.get(Logger); this.items = []; } }

const root = new Injector([{ provide: Logger, useClass: Logger }, { provide: Cart, useClass: Cart }]);
const page = new Injector([], root, 'CheckoutPage');
console.log(page.get(Cart) === root.get(Cart));   // true: one root instance`,
      solution: `class Injector {
  constructor(providers, parent = null, name = 'root') {
    this.parent = parent;
    this.name = name;
    this.records = new Map(providers.map(p => [p.provide, p]));
    this.instances = new Map();
  }
  get(token) {
    if (this.instances.has(token)) return this.instances.get(token);
    const p = this.records.get(token);
    if (p) {
      let value;
      if ('useValue' in p) value = p.useValue;
      else if (p.useFactory) value = p.useFactory(...(p.deps || []).map(d => this.get(d)));
      else value = new p.useClass(this);
      this.instances.set(token, value);
      return value;
    }
    if (this.parent) return this.parent.get(token);
    throw new Error('NullInjectorError: No provider for ' + (token.name || String(token)));
  }
}

class Logger { log(m) { return 'LOG ' + m; } }
class Cart { constructor(inj) { this.logger = inj.get(Logger); this.items = []; } }

const root = new Injector([{ provide: Logger, useClass: Logger }, { provide: Cart, useClass: Cart }]);
const page = new Injector([], root, 'CheckoutPage');
console.log(page.get(Cart) === root.get(Cart));   // true: one root instance`,
      tests: `
        class L { } class C { constructor(i) { this.l = i.get(L); } }
        test('singleton in root', () => { const r = new Injector([{ provide: L, useClass: L }, { provide: C, useClass: C }]); const child = new Injector([], r, 'x'); assert(child.get(C) === r.get(C)); assert(r.get(C).l === r.get(L)); });
        test('child overrides', () => { const r = new Injector([{ provide: L, useClass: L }]); const fake = { fake: true }; const c = new Injector([{ provide: L, useValue: fake }], r, 'c'); assertEqual(c.get(L), fake); assert(r.get(L) !== fake); });
        test('per-component instances', () => { const r = new Injector([]); const a = new Injector([{ provide: L, useClass: L }], r, 'a'), b = new Injector([{ provide: L, useClass: L }], r, 'b'); assert(a.get(L) !== b.get(L)); });
        test('factory with deps', () => { const URL = 'API_URL'; const r = new Injector([{ provide: URL, useValue: '/api' }, { provide: 'endpoint', useFactory: u => u + '/products', deps: [URL] }]); assertEqual(r.get('endpoint'), '/api/products'); });
        test('missing provider', () => { const r = new Injector([]); let msg = ''; try { r.get(class HttpClient {}); } catch (e) { msg = e.message; } assertEqual(msg, 'NullInjectorError: No provider for HttpClient'); });
      `,
      hint: 'Check instances, then this injector\'s records, then parent.get, else throw.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ngdi-two', title: 'Two carts',
      instructions: '<p>The header shows 0 items while the cart page shows 3. Both inject <code>CartService</code>, which has <code>providedIn: \'root\'</code>. The cart page component also has <code>providers: [CartService]</code>. What is happening?</p>',
      options: [
        { text: 'The component-level provider created a second CartService for the page and its children', why: 'Lookup finds the nearest provider first.' },
        { text: 'providedIn root creates one per component', why: 'Root gives one app-wide instance.' },
        { text: 'Signals are broken', why: 'State is fine; there are two instances.' },
        { text: 'The header needs OnPush', why: 'It reads a different instance.' }
      ],
      answer: 0,
      hint: 'Where does the lookup stop?'
    }
  ],
  quiz: [
    { q: 'providedIn: "root" gives:', options: ['One shared, lazily created instance', 'One per component', 'One per request'], answer: 0, explain: 'Tree-shakable singleton.' },
    { q: 'NullInjectorError means:', options: ['No injector up the chain provides the token', 'The service threw', 'The route is missing'], answer: 0, explain: 'Add a provider.' },
    { q: 'An InjectionToken is used for:', options: ['Non-class values such as config strings', 'Routing', 'Styles'], answer: 0, explain: 'e.g. API_URL.' },
    { q: 'useFactory lets you:', options: ['Build the value with a function and dependencies', 'Load lazily from the server', 'Skip DI'], answer: 0, explain: 'deps lists injected tokens.' },
    { q: 'Where can inject() be called?', options: ['In an injection context such as constructors and field initialisers', 'Anywhere, any time', 'Only in templates'], answer: 0, explain: 'Angular sets the current injector then.' }
  ],
  project: {
    id: 'ngdi-project', title: 'Make a feature testable with DI',
    kind: 'decision',
    instructions: '<p>A <code>PaymentForm</code> component calls <code>new StripeClient(\'pk_live_...\')</code>, writes to <code>localStorage</code> directly, uses <code>Date.now()</code> for a timeout, and logs with <code>console.log</code>. Redesign it with DI so it can be tested and configured per environment.</p>',
    prompts: [{ label: 'Services, tokens and providers.', rows: 5 }, { label: 'How a test configures it.', rows: 3 }],
    checklist: ['PaymentGateway abstraction with a Stripe implementation.', 'Token for the publishable key.', 'Storage and Clock services or tokens.', 'Logger service.', 'TestBed providers with fakes.'],
    model: '<p><code>abstract class PaymentGateway { abstract pay(...) }</code> with <code>StripeGateway</code> using <code>inject(STRIPE_KEY)</code>. Tokens: <code>STRIPE_KEY</code>, <code>CLOCK</code> (<code>useValue: { now: () =&gt; Date.now() }</code>), <code>STORAGE</code> (<code>useFactory: () =&gt; localStorage</code>). <code>Logger</code> service. app.config: <code>{ provide: PaymentGateway, useClass: StripeGateway }, { provide: STRIPE_KEY, useValue: env.stripeKey }</code>. Test: <code>providers: [{ provide: PaymentGateway, useValue: fakeGateway }, { provide: CLOCK, useValue: fakeClock }, { provide: STORAGE, useValue: new MemoryStorage() }]</code>, then assert on fake calls without network or real time.</p>',
    hint: 'Every outside dependency becomes something you inject.'
  }
});

window.LESSONS.push({
  id: 'ngrouting',
  title: 'Angular Router: routes, lazy loading, guards and resolvers',
  summary: 'Defining routes, router-outlet and routerLink, route params as inputs, child routes, lazy loading with loadComponent and loadChildren, functional guards and resolvers.',
  sections: [
    { heading: 'The problem', html: `<p>An Angular admin app has public pages, a product area with a list and detail pages, an admin area that only admins may open and that is large enough to load separately, and pages that need data before they show. The Angular Router covers all of this.</p>` },
    { heading: 'How it works', html: `<ul><li><code>app.routes.ts</code> exports <code>Routes</code>: <code>{ path: 'products/:id', component: ProductDetail }</code>; registered with <code>provideRouter(routes, withComponentInputBinding())</code>.</li><li><code>&lt;router-outlet /&gt;</code> renders the match; <code>&lt;a routerLink="/products" routerLinkActive="active"&gt;</code> navigates; <code>inject(Router).navigate(['/products', id])</code> in code.</li><li>With <code>withComponentInputBinding()</code>, params and query params arrive as component inputs: <code>id = input.required&lt;string&gt;()</code>.</li><li><b>Child routes</b> render in a parent's own outlet.</li><li><b>Lazy loading</b>: <code>loadComponent: () =&gt; import('./admin/admin')</code> or <code>loadChildren: () =&gt; import('./admin/routes')</code>.</li><li><b>Guards</b> (functions): <code>canActivate</code>, <code>canMatch</code>, <code>canDeactivate</code> (unsaved changes) return <code>true</code>, <code>false</code> or a <code>UrlTree</code> redirect.</li><li><b>Resolvers</b> fetch data before activation: <code>resolve: { product: productResolver }</code>.</li></ul><p>Try navigating as a guest and as an admin in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>On navigation the router parses the URL into a <code>UrlTree</code>, matches it against the route config (<code>canMatch</code> guards can skip a route), loads lazy routes, runs <code>canActivate</code> guards, then resolvers, then activates components in the outlets and updates the browser history. Guards are functions run in an injection context, so they can <code>inject(AuthService)</code>. Returning a <code>UrlTree</code> cancels the current navigation and starts a redirect. Router events (<code>NavigationStart</code>, <code>GuardsCheckEnd</code>, <code>NavigationEnd</code>, <code>NavigationError</code>) report each phase.</p>` },
    { heading: 'Worked example', html: `<pre><code>export const authGuard: CanActivateFn = () =&gt; {
  const auth = inject(AuthService), router = inject(Router);
  return auth.isLoggedIn() ? true : router.createUrlTree(['/login']);
};
export const adminMatch: CanMatchFn = () =&gt; inject(AuthService).role() === 'admin';
export const productResolver: ResolveFn&lt;Product&gt; = (route) =&gt;
  inject(ProductApi).get(route.paramMap.get('id')!);

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'products', component: ProductList },
  { path: 'products/:id', component: ProductDetail, resolve: { product: productResolver } },
  { path: 'account', canActivate: [authGuard], loadComponent: () =&gt; import('./account/account') },
  { path: 'admin', canMatch: [adminMatch], loadChildren: () =&gt; import('./admin/admin.routes') },
  { path: '**', component: NotFound }
];</code></pre>` },
    { heading: 'In real tools', html: `<p>Angular DevTools has a router tree view. <code>ng generate guard</code> and <code>ng generate resolver</code> scaffold the functions. Analog adds file-based routing for Angular. Vue Router (Chapter 10) and React Router (Chapter 14) are the same kind of client router; server routers such as Express Router (Chapter 16) route HTTP requests on the server instead.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Eagerly importing large feature areas.</li><li>Guards as the only security (the API must enforce permissions).</li><li>Resolvers that block navigation for slow data (show a skeleton instead and load in the component).</li><li>Forgetting <code>'**'</code> must be last; route order matters.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Lazy-load feature areas.</li><li>Functional guards with <code>inject()</code>; return UrlTrees for redirects.</li><li>Bind route params to inputs.</li><li><code>canDeactivate</code> for unsaved form changes.</li></ol>` }
  ],
  recap: [
    'Routes map paths to components; router-outlet renders the match.',
    'withComponentInputBinding passes params as inputs.',
    'loadComponent / loadChildren lazy-load features.',
    'Guards allow, block or redirect; resolvers prefetch data.',
    'The API must still enforce permissions.'
  ],
  exercises: [
    {
      id: 'ngr-match', title: 'Match routes and run guards',
      instructions: NG_NOTE + '<p>Write <code>navigate(url, routes, user)</code>. Each route is <code>{ path, guards?: [fn] }</code> where a path may contain <code>:params</code> or be <code>\'**\'</code>. Find the first route whose segments match (same count, static segments equal; <code>\'**\'</code> matches anything). Run its guards in order with <code>(params, user)</code>: a guard returns <code>true</code>, <code>false</code> or a redirect string. Return <code>{ path, params }</code> for success, <code>{ blocked: true }</code> for <code>false</code>, or the result of navigating to the redirect URL.</p>',
      starter: `function navigate(url, routes, user) {

}

const isLoggedIn = (p, user) => (user ? true : '/login');
const isAdmin = (p, user) => user && user.role === 'admin';
const routes = [
  { path: 'products/:id' },
  { path: 'account', guards: [isLoggedIn] },
  { path: 'admin', guards: [isLoggedIn, isAdmin] },
  { path: 'login' },
  { path: '**' }
];
console.log(navigate('/products/42', routes, null));   // { path: 'products/:id', params: { id: '42' } }
console.log(navigate('/account', routes, null));       // { path: 'login', params: {} }`,
      solution: `function navigate(url, routes, user) {
  const segs = url.split('/').filter(Boolean);
  for (const r of routes) {
    let params = {};
    if (r.path !== '**') {
      const rs = r.path.split('/').filter(Boolean);
      if (rs.length !== segs.length) continue;
      let ok = true;
      rs.forEach((s, i) => {
        if (s.startsWith(':')) params[s.slice(1)] = segs[i];
        else if (s !== segs[i]) ok = false;
      });
      if (!ok) continue;
    }
    for (const g of r.guards || []) {
      const res = g(params, user);
      if (res === false || res == null) return { blocked: true };
      if (typeof res === 'string') return navigate(res, routes, user);
    }
    return { path: r.path, params };
  }
  return { blocked: true };
}

const isLoggedIn = (p, user) => (user ? true : '/login');
const isAdmin = (p, user) => user && user.role === 'admin';
const routes = [
  { path: 'products/:id' },
  { path: 'account', guards: [isLoggedIn] },
  { path: 'admin', guards: [isLoggedIn, isAdmin] },
  { path: 'login' },
  { path: '**' }
];
console.log(navigate('/products/42', routes, null));   // { path: 'products/:id', params: { id: '42' } }
console.log(navigate('/account', routes, null));       // { path: 'login', params: {} }`,
      tests: `
        const ok = (p, u) => (u ? true : '/login'), adm = (p, u) => !!(u && u.role === 'admin');
        const R = [{ path: 'products/:id' }, { path: 'account', guards: [ok] }, { path: 'admin', guards: [ok, adm] }, { path: 'login' }, { path: '**' }];
        test('params', () => assertEqual(navigate('/products/42', R, null), { path: 'products/:id', params: { id: '42' } }));
        test('redirect to login', () => assertEqual(navigate('/account', R, null), { path: 'login', params: {} }));
        test('logged in', () => assertEqual(navigate('/account', R, { role: 'user' }).path, 'account'));
        test('admin blocked for users', () => assertEqual(navigate('/admin', R, { role: 'user' }), { blocked: true }));
        test('admin allowed', () => assertEqual(navigate('/admin', R, { role: 'admin' }).path, 'admin'));
        test('wildcard', () => assertEqual(navigate('/nope/x', R, null).path, '**'));
      `,
      hint: 'Split into segments, compare per route, collect :params, then run guards: false blocks, a string redirects (call navigate again).'
    },
    {
      kind: 'scenario', type: 'sort', id: 'ngr-which', title: 'Guard, resolver or lazy loading?',
      instructions: '<p>Pick the router feature.</p>',
      buckets: ['canActivate', 'canDeactivate', 'resolve', 'loadChildren'],
      items: [
        { text: 'Only logged-in users may open /account', bucket: 'canActivate', why: 'Allow or redirect.' },
        { text: 'Warn before leaving a form with unsaved changes', bucket: 'canDeactivate', why: 'Runs when leaving.' },
        { text: 'The invoice page needs the invoice before rendering', bucket: 'resolve', why: 'Prefetch data.' },
        { text: 'A 600 KB admin area used by 3% of users', bucket: 'loadChildren', why: 'Separate chunk.' }
      ],
      hint: 'Entering, leaving, data, or code size.'
    }
  ],
  quiz: [
    { q: 'A guard returning router.createUrlTree(["/login"]):', options: ['Redirects to /login', 'Throws', 'Allows navigation'], answer: 0, explain: 'UrlTree = redirect.' },
    { q: 'withComponentInputBinding() lets a component:', options: ['Receive route params as inputs', 'Skip guards', 'Render on the server'], answer: 0, explain: 'id = input<string>().' },
    { q: 'canMatch differs from canActivate because it:', options: ['Decides whether the route is considered at all (and its lazy code loaded)', 'Runs on leave', 'Prefetches data'], answer: 0, explain: 'Useful for role-based routes.' },
    { q: 'Where must the "**" route go?', options: ['Last', 'First', 'Anywhere'], answer: 0, explain: 'First match wins.' },
    { q: 'loadComponent: () => import("./x") gives:', options: ['A lazily loaded component chunk', 'A server route', 'A guard'], answer: 0, explain: 'Code splitting.' }
  ],
  project: {
    id: 'ngr-project', title: 'Route plan for an HR portal',
    kind: 'decision',
    instructions: '<p>Design routes for an HR portal: dashboard, employees list (filters in query params), employee profile with tabs (details, documents, time off), leave request form that warns on unsaved changes, a manager area for managers, an admin settings area for HR admins (large), login and 404.</p>',
    prompts: [{ label: 'Route table.', rows: 8 }, { label: 'Guards, resolvers and lazy loading.', rows: 3 }],
    checklist: ['Child routes for profile tabs.', 'Query params for filters.', 'canDeactivate on the leave form.', 'canMatch by role for manager/admin, lazy-loaded.', 'authGuard on everything but login; ** last.'],
    model: '<pre>login\n"" (canActivate auth) → Shell\n   dashboard\n   employees                 ?dept=&amp;status=\n   employees/:id  → Profile (resolve employee)\n      details | documents | time-off\n   leave/new      (canDeactivate unsaved)\n   manager        (canMatch role manager, loadChildren)\n   admin          (canMatch role hr-admin, loadChildren)\n**  NotFound</pre><p>API enforces the same roles.</p>',
    hint: 'One authenticated shell, role-matched lazy areas.'
  }
});

window.LESSONS.push({
  id: 'ngforms',
  title: 'Angular forms: template-driven, typed reactive forms and validation',
  summary: 'The two form approaches, FormControl, FormGroup and FormArray, built-in and custom validators, async validators, form state (touched, dirty, valid) and showing errors well.',
  sections: [
    { heading: 'The problem', html: `<p>A signup form needs an email that must be valid and not already taken (server check), a password with rules, a confirm field that must match, a dynamic list of phone numbers, and error messages that appear only after the user touches a field. Angular forms are built for exactly this.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Template-driven</b> forms: <code>FormsModule</code>, <code>[(ngModel)]</code> and validation attributes (<code>required</code>, <code>email</code>). Quick for simple forms.</li><li><b>Reactive forms</b>: the form model lives in the class. <code>FormControl</code> (one value), <code>FormGroup</code> (named controls), <code>FormArray</code> (a list). <code>FormBuilder</code> shortens it: <code>fb.nonNullable.group({...})</code>. Fully typed since Angular 14.</li><li><b>Validators</b>: <code>Validators.required</code>, <code>email</code>, <code>minLength(8)</code>, <code>pattern</code>; custom validators are functions returning <code>null</code> (valid) or an error object; group validators compare fields; async validators return an Observable/Promise (server checks).</li><li><b>State</b>: <code>valid</code>/<code>invalid</code>/<code>pending</code>, <code>touched</code>/<code>untouched</code>, <code>dirty</code>/<code>pristine</code>, <code>errors</code>. Angular also adds CSS classes <code>ng-invalid ng-touched</code>.</li><li>Binding: <code>&lt;form [formGroup]="form" (ngSubmit)="save()"&gt;&lt;input formControlName="email"&gt;</code>.</li></ul><p>Type into the simulated form and watch control state update.</p>` },
    { heading: 'Under the hood', html: `<p>Each control holds a value and runs its validators whenever the value changes (or on blur/submit, depending on <code>updateOn</code>). A group's validity is computed from its children plus its own validators; status changes bubble up to the root. <code>valueChanges</code> and <code>statusChanges</code> are Observables. The <code>formControlName</code> directive is a <b>ControlValueAccessor</b> bridge: it writes control values into the DOM element and reports input events back. Custom form controls implement <code>ControlValueAccessor</code> so they work with any form. Angular 21 adds experimental <b>signal forms</b> with the same ideas expressed with signals.</p>` },
    { heading: 'Worked example', html: `<pre><code>export class Signup {
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email], [emailFreeValidator(inject(UserApi))]],
    password: ['', [Validators.required, Validators.minLength(8), hasDigit]],
    confirm: [''],
    phones: this.fb.array([this.fb.control('')])
  }, { validators: matchFields('password', 'confirm') });

  addPhone() { this.form.controls.phones.push(this.fb.nonNullable.control('')); }
  save() { if (this.form.valid) this.api.signup(this.form.getRawValue()); else this.form.markAllAsTouched(); }
}

export const hasDigit: ValidatorFn = c =&gt; /\\d/.test(c.value) ? null : { digit: true };

// template
&lt;input formControlName="email"&gt;
@if (form.controls.email.touched &amp;&amp; form.controls.email.errors?.['email']) { &lt;small&gt;Enter a valid email&lt;/small&gt; }
@if (form.controls.email.pending) { &lt;small&gt;Checking…&lt;/small&gt; }</code></pre>` },
    { heading: 'In real tools', html: `<p>Angular Material form fields show errors with <code>mat-error</code> automatically when invalid and touched. Formly generates forms from JSON configs. On the React side, React Hook Form with Zod (Chapter 14) solves the same problems; on the backend, validation libraries (Zod, Pydantic) re-check everything because the client can be bypassed.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Showing every error immediately on page load (wait for <code>touched</code> or submit).</li><li>Async validators on every keystroke without debounce (hammering the API).</li><li>Using untyped <code>FormGroup&lt;any&gt;</code> and losing type safety.</li><li>Only validating on the client.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Reactive typed forms for anything non-trivial.</li><li>Small reusable validator functions.</li><li>Show errors after touch or submit; disable submit while pending.</li><li>Validate again on the server.</li></ol>` }
  ],
  recap: [
    'Template-driven for simple forms; reactive for complex ones.',
    'FormControl, FormGroup, FormArray; FormBuilder shortens setup.',
    'Validators return null or an error object; async ones check the server.',
    'touched, dirty, valid and pending drive what you show.',
    'Always validate on the server too.'
  ],
  exercises: [
    {
      id: 'ngf-validate', title: 'Validators and a group check',
      instructions: NG_NOTE + '<p>Angular validators are functions <code>control =&gt; null | errors</code>. Write <code>required</code>, <code>minLength(n)</code> and <code>email</code> for a control <code>{ value }</code>, and <code>matchFields(a, b)</code> as a group validator for <code>{ controls: { [name]: { value } } }</code> returning <code>{ mismatch: true }</code> when they differ. Then write <code>validate(group, fieldValidators, groupValidators)</code> returning <code>{ valid, errors }</code> where <code>errors</code> maps each field to its merged error object (only fields with errors) plus <code>_group</code> for group errors.</p>',
      starter: `const required = c => null;
const minLength = n => c => null;
const email = c => null;
const matchFields = (a, b) => g => null;

function validate(group, fieldValidators, groupValidators = []) {
  return { valid: true, errors: {} };
}

const form = { controls: { email: { value: 'ana@' }, password: { value: 'abc' }, confirm: { value: 'abd' } } };
console.log(validate(form,
  { email: [required, email], password: [required, minLength(8)] },
  [matchFields('password', 'confirm')]));`,
      solution: `const required = c => (c.value === '' || c.value == null ? { required: true } : null);
const minLength = n => c => (String(c.value || '').length < n ? { minlength: { requiredLength: n, actualLength: String(c.value || '').length } } : null);
const email = c => (!c.value || /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(c.value) ? null : { email: true });
const matchFields = (a, b) => g => (g.controls[a].value === g.controls[b].value ? null : { mismatch: true });

function validate(group, fieldValidators, groupValidators = []) {
  const errors = {};
  for (const [name, fns] of Object.entries(fieldValidators)) {
    const merged = Object.assign({}, ...fns.map(fn => fn(group.controls[name]) || {}));
    if (Object.keys(merged).length) errors[name] = merged;
  }
  const g = Object.assign({}, ...groupValidators.map(fn => fn(group) || {}));
  if (Object.keys(g).length) errors._group = g;
  return { valid: Object.keys(errors).length === 0, errors };
}

const form = { controls: { email: { value: 'ana@' }, password: { value: 'abc' }, confirm: { value: 'abd' } } };
console.log(validate(form,
  { email: [required, email], password: [required, minLength(8)] },
  [matchFields('password', 'confirm')]));`,
      tests: `
        test('required', () => { assertEqual(required({ value: '' }), { required: true }); assertEqual(required({ value: 'x' }), null); });
        test('minLength', () => { assertEqual(minLength(8)({ value: 'abc' }), { minlength: { requiredLength: 8, actualLength: 3 } }); assertEqual(minLength(2)({ value: 'abc' }), null); });
        test('email (empty is left to required)', () => { assertEqual(email({ value: 'ana@' }), { email: true }); assertEqual(email({ value: 'ana@x.io' }), null); assertEqual(email({ value: '' }), null); });
        test('group', () => { const f = { controls: { email: { value: 'a@b.co' }, password: { value: 'abcdefgh' }, confirm: { value: 'abcdefgX' } } }; const r = validate(f, { email: [required, email], password: [required, minLength(8)] }, [matchFields('password', 'confirm')]); assertEqual(r, { valid: false, errors: { _group: { mismatch: true } } }); });
        test('all good', () => { const f = { controls: { email: { value: 'a@b.co' }, password: { value: 'abcdefgh' }, confirm: { value: 'abcdefgh' } } }; assertEqual(validate(f, { email: [required, email], password: [minLength(8)] }, [matchFields('password', 'confirm')]), { valid: true, errors: {} }); });
      `,
      hint: 'Each validator returns null or an object; merge with Object.assign({}, ...results.map(r => r || {})).'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ngf-when', title: 'Errors everywhere',
      instructions: '<p>Users complain the signup page "shouts at them": every field is red with errors as soon as the page opens. Fix?</p>',
      options: [
        { text: 'Show a field\'s errors only when it is touched (or after a submit attempt with markAllAsTouched)', why: 'Errors appear after the user interacts.' },
        { text: 'Remove validators until submit', why: 'Loses live feedback and the valid state.' },
        { text: 'Make errors grey', why: 'Still noisy and confusing.' },
        { text: 'Use template-driven forms', why: 'Same issue; it is about when you display errors.' }
      ],
      answer: 0,
      hint: 'Validity is calculated immediately; display can wait.'
    }
  ],
  quiz: [
    { q: 'A validator returns null when:', options: ['The value is valid', 'The value is empty', 'It is async'], answer: 0, explain: 'Error object otherwise.' },
    { q: 'Comparing password and confirm needs:', options: ['A group-level validator', 'Two required validators', 'A pipe'], answer: 0, explain: 'It sees both controls.' },
    { q: 'control.pending is true when:', options: ['An async validator is still running', 'The form is pristine', 'The user is typing'], answer: 0, explain: 'Show "Checking…".' },
    { q: 'FormArray is for:', options: ['A dynamic list of controls', 'One value', 'HTTP arrays'], answer: 0, explain: 'e.g. phone numbers.' },
    { q: 'Why validate on the server too?', options: ['Client checks can be bypassed', 'Angular forms are unreliable', 'For speed'], answer: 0, explain: 'Never trust the client.' }
  ],
  project: {
    id: 'ngf-project', title: 'Design a typed reactive form',
    kind: 'decision',
    instructions: '<p>Design the form model for a job application: name, email (unique check), country select, phone with a country-specific pattern, a list of previous jobs (company, role, from, to with "to after from"), CV upload, and consent checkbox.</p>',
    prompts: [{ label: 'FormGroup structure and validators.', rows: 6 }, { label: 'Error display and submit behaviour.', rows: 3 }],
    checklist: ['nonNullable typed group.', 'Async email validator with debounce.', 'Phone validator depending on country.', 'FormArray of job groups with a date-range group validator.', 'requiredTrue for consent; markAllAsTouched on submit.'],
    model: '<p><code>fb.nonNullable.group({ name: [\'\', required], email: [\'\', [required, email], [uniqueEmail]], country: [\'\', required], phone: [\'\'], jobs: fb.array&lt;JobGroup&gt;([]), cv: [null as File | null, required], consent: [false, requiredTrue] }, { validators: phoneForCountry })</code>. Job group: <code>{ company, role, from, to }</code> with <code>dateRange(\'from\', \'to\')</code>. Errors appear on touch; a summary at the top after a failed submit; submit disabled while <code>pending</code>.</p>',
    hint: 'Nest groups; put cross-field rules on the group.'
  }
});

window.LESSONS.push({
  id: 'nghttp',
  title: 'Angular HttpClient, interceptors and RxJS for data',
  summary: 'Calling APIs with HttpClient, typed responses, the RxJS operators you need (map, catchError, switchMap, retry), functional interceptors for auth and errors, and httpResource.',
  sections: [
    { heading: 'The problem', html: `<p>Every request to the shop API needs the auth token, every 401 should send the user to login, every error should be logged, a slow search must cancel older requests, and a flaky endpoint should retry. Putting that in every component is repetitive and error-prone.</p>` },
    { heading: 'How it works', html: `<ul><li><code>provideHttpClient(withFetch(), withInterceptors([authInterceptor, errorInterceptor]))</code> in app.config.</li><li><code>http.get&lt;Product[]&gt;('/api/products')</code> returns an <b>Observable</b>: nothing happens until something subscribes (the async pipe, <code>toSignal</code>, or <code>subscribe</code>).</li><li>Operators: <code>map</code> (transform), <code>catchError</code> (handle errors), <code>retry({ count: 2, delay: 500 })</code>, <code>switchMap</code> (cancel the previous inner request), <code>debounceTime</code>, <code>shareReplay</code> (share one request between subscribers).</li><li><b>Interceptors</b> are functions <code>(req, next) =&gt; next(req.clone({...}))</code> that see every request and response, in order. Requests are immutable: clone to change them.</li><li><code>httpResource(() =&gt; '/api/products/' + id())</code> (Angular 19.2+) exposes a request as signals: <code>value()</code>, <code>isLoading()</code>, <code>error()</code>, re-fetching when <code>id</code> changes.</li></ul><p>Follow a request through the interceptor chain in the workflow.</p>` },
    { heading: 'Under the hood', html: `<p>HttpClient builds an <code>HttpRequest</code> and passes it to a chain: each interceptor receives the request and a <code>next</code> handler for the rest of the chain, ending in the backend (<code>fetch</code> or XHR). Responses travel back through the same functions in reverse, so an interceptor can pipe operators on <code>next(req)</code> to transform responses or catch errors. Because Observables are lazy and cancellable, unsubscribing (for example via <code>switchMap</code>) aborts the underlying HTTP request. <code>HttpTestingController</code> replaces the backend in tests.</p>` },
    { heading: 'Worked example', html: `<pre><code>export const authInterceptor: HttpInterceptorFn = (req, next) =&gt; {
  const token = inject(AuthService).token();
  return next(token ? req.clone({ setHeaders: { Authorization: \`Bearer \${token}\` } }) : req);
};

export const errorInterceptor: HttpInterceptorFn = (req, next) =&gt; {
  const router = inject(Router), log = inject(Logger);
  return next(req).pipe(catchError((err: HttpErrorResponse) =&gt; {
    if (err.status === 401) router.navigate(['/login']);
    log.error(req.method, req.url, err.status);
    return throwError(() =&gt; err);
  }));
};

@Injectable({ providedIn: 'root' })
export class ProductApi {
  private http = inject(HttpClient);
  search(q: string) {
    return this.http.get&lt;Product[]&gt;('/api/products', { params: { q } }).pipe(retry({ count: 2, delay: 300 }));
  }
}</code></pre>` },
    { heading: 'In real tools', html: `<p>OpenAPI generators produce typed Angular services from an API spec. TanStack Query has an Angular adapter for caching server state. MSW or <code>HttpTestingController</code> fake the backend in tests. The interceptor idea exists everywhere: Axios interceptors, fetch wrappers, Express middleware (Chapter 16) on the server side.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Forgetting to subscribe, so the request never runs (or subscribing twice, so it runs twice).</li><li>Using <code>mergeMap</code> for search so old responses arrive late and overwrite new ones (use <code>switchMap</code>).</li><li>Mutating the request in an interceptor (use <code>clone</code>).</li><li>Catching errors and returning nothing, so the UI spins forever.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Wrap endpoints in typed services.</li><li>Cross-cutting concerns in interceptors (auth, errors, logging, base URL).</li><li><code>switchMap</code> for typeahead, <code>retry</code> with backoff for idempotent GETs.</li><li>Expose data to templates as signals (<code>toSignal</code>, <code>httpResource</code>).</li></ol>` }
  ],
  recap: [
    'HttpClient returns lazy, cancellable Observables.',
    'Interceptors wrap every request and response in order.',
    'Clone requests to change them.',
    'switchMap cancels stale requests; retry handles flaky ones.',
    'toSignal / httpResource bring data into signals.'
  ],
  exercises: [
    {
      id: 'ngh-chain', title: 'Build an interceptor chain',
      instructions: NG_NOTE + '<p>Write <code>handle(req, interceptors, backend)</code>. Each interceptor is <code>(req, next) =&gt; Promise&lt;res&gt;</code> and <code>backend(req)</code> returns a Promise. The first interceptor wraps all the others. Then write two interceptors: <code>auth(token)</code> returns an interceptor that adds <code>headers.Authorization = \'Bearer \' + token</code> <b>without mutating</b> the original request, and <code>retryOnce</code> that calls <code>next(req)</code> again once if it rejects.</p>',
      starter: `function handle(req, interceptors, backend) {

}

const auth = token => (req, next) => next(req);
const retryOnce = (req, next) => next(req);

let calls = 0;
const backend = async req => { calls++; if (calls === 1) throw new Error('flaky'); return { status: 200, sentAuth: req.headers.Authorization }; };
handle({ url: '/api/me', headers: {} }, [auth('t0k3n'), retryOnce], backend).then(r => console.log(r, 'calls:', calls));`,
      solution: `function handle(req, interceptors, backend) {
  const run = (i, r) => (i === interceptors.length ? backend(r) : interceptors[i](r, nextReq => run(i + 1, nextReq)));
  return run(0, req);
}

const auth = token => (req, next) => next({ ...req, headers: { ...req.headers, Authorization: 'Bearer ' + token } });
const retryOnce = (req, next) => next(req).catch(() => next(req));

let calls = 0;
const backend = async req => { calls++; if (calls === 1) throw new Error('flaky'); return { status: 200, sentAuth: req.headers.Authorization }; };
handle({ url: '/api/me', headers: {} }, [auth('t0k3n'), retryOnce], backend).then(r => console.log(r, 'calls:', calls));`,
      tests: `
        test('order', async () => { const log = []; const a = (r, n) => { log.push('a in'); return n(r).then(x => { log.push('a out'); return x; }); }; const b = (r, n) => { log.push('b in'); return n(r).then(x => { log.push('b out'); return x; }); }; await handle({}, [a, b], async () => { log.push('backend'); return 1; }); assertEqual(log, ['a in', 'b in', 'backend', 'b out', 'a out']); });
        test('auth header, no mutation', async () => { const req = { url: '/x', headers: {} }; const res = await handle(req, [auth('abc')], async r => r.headers.Authorization); assertEqual(res, 'Bearer abc'); assertEqual(req.headers, {}); });
        test('retry once', async () => { let n = 0; const res = await handle({ headers: {} }, [retryOnce], async () => { n++; if (n < 2) throw new Error('x'); return 'ok'; }); assertEqual([res, n], ['ok', 2]); });
        test('no interceptors', async () => assertEqual(await handle({ v: 1 }, [], async r => r.v), 1));
      `,
      hint: 'Recursive run(i, req): at the end call backend, otherwise call interceptors[i](req, r => run(i + 1, r)).'
    },
    {
      kind: 'scenario', type: 'choice', id: 'ngh-switch', title: 'Old results overwrite new ones',
      instructions: '<p>Typeahead search: <code>query$.pipe(mergeMap(q =&gt; api.search(q)))</code>. Typing "lamp" quickly sometimes shows results for "la" because that slow request finished last. Fix?</p>',
      options: [
        { text: 'Use switchMap (plus debounceTime) so each new query cancels the previous request', why: 'Only the latest request can deliver results.' },
        { text: 'Use concatMap', why: 'Queues every request: correct order but slow.' },
        { text: 'Add retry', why: 'Unrelated to ordering.' },
        { text: 'Sort results by time', why: 'Treats the symptom.' }
      ],
      answer: 0,
      hint: 'Which operator unsubscribes from the previous inner Observable?'
    }
  ],
  quiz: [
    { q: 'When does http.get(...) send the request?', options: ['When something subscribes', 'Immediately', 'On page load'], answer: 0, explain: 'Observables are lazy.' },
    { q: 'Interceptors change requests by:', options: ['Cloning them', 'Mutating them', 'Reassigning globals'], answer: 0, explain: 'HttpRequest is immutable.' },
    { q: 'switchMap is ideal for typeahead because it:', options: ['Cancels the previous request', 'Runs all in parallel', 'Retries'], answer: 0, explain: 'Latest wins.' },
    { q: 'A 401 redirect to login for every API call belongs in:', options: ['An error interceptor', 'Every component', 'The template'], answer: 0, explain: 'Cross-cutting.' },
    { q: 'httpResource gives you:', options: ['Request state as signals (value, isLoading, error)', 'A WebSocket', 'A router guard'], answer: 0, explain: 'Re-fetches when inputs change.' }
  ],
  project: {
    id: 'ngh-project', title: 'Design the HTTP layer of an Angular app',
    kind: 'decision',
    instructions: '<p>Design the HTTP layer for a travel booking Angular app: auth tokens that expire (refresh token flow), a base URL per environment, global error toasts, request timing logs in development, retries for flaky search, and a loading bar while any request is in flight.</p>',
    prompts: [{ label: 'Interceptors in order and what each does.', rows: 6 }, { label: 'Services and how components consume data.', rows: 3 }],
    checklist: ['baseUrl, auth, refresh-on-401, error toast, timing (dev only), loading counter.', 'Order matters: auth before retry/refresh.', 'Refresh flow queues concurrent 401s.', 'Typed API services per domain.', 'Data exposed via toSignal/httpResource.'],
    model: '<p>Order: <code>baseUrl</code> → <code>loading</code> (increment/decrement a signal, finalize) → <code>auth</code> (Bearer token) → <code>refreshOn401</code> (on 401, call refresh once, share the in-flight refresh with a <code>shareReplay</code>, retry original) → <code>errorToast</code> (non-401 errors) → <code>timing</code> (only when <code>isDevMode()</code>). Search uses <code>retry({ count: 2, delay: backoff })</code> in its service. Services: <code>FlightsApi</code>, <code>HotelsApi</code>, <code>BookingsApi</code>; components use <code>httpResource</code> or <code>toSignal</code>.</p>',
    hint: 'Outer interceptors see everything; inner ones are closest to the network.'
  }
});

window.LESSONS.push({
  id: 'ngstate',
  title: 'Angular state management: signal services, NgRx Store and SignalStore, and testing',
  summary: 'Where Angular state lives, signal-based services, NgRx\'s actions/reducers/selectors/effects, the lighter NgRx SignalStore, choosing between them, and testing Angular code.',
  sections: [
    { heading: 'The problem', html: `<p>A large Angular app has a cart, the logged-in user, feature flags, notifications, and a complex order-editing workflow touched by many screens. Some teams need an audit trail of every state change and time-travel debugging; others just need a shared cart. Angular offers a ladder of options.</p>` },
    { heading: 'How it works', html: `<ul><li><b>Component signals</b> for local state.</li><li><b>Signal services</b> (<code>providedIn: 'root'</code> with private writable signals and public read-only <code>computed</code>s plus methods) for most shared state.</li><li><b>NgRx SignalStore</b>: <code>signalStore(withState(...), withComputed(...), withMethods(...))</code>; a structured, extensible store built on signals.</li><li><b>NgRx Store</b> (Redux pattern): <b>actions</b> describe events (<code>[Cart] Item Added</code>), <b>reducers</b> are pure functions producing new state, <b>selectors</b> derive memoised slices, <b>effects</b> run side effects (HTTP) in response to actions. Every change is a logged action, so Redux DevTools can time-travel.</li><li><b>Testing</b>: Angular uses <code>TestBed</code> to create components with providers; runners are Jasmine/Karma (classic) or Vitest/Jest (newer default is moving to Vitest). Component harnesses (CDK) interact with Material components; Playwright or Cypress for end-to-end.</li></ul><p>Dispatch actions in the widget and watch the reducer, selectors and an effect.</p>` },
    { heading: 'Under the hood', html: `<p>NgRx Store keeps one state object. <code>store.dispatch(action)</code> runs every reducer with <code>(state, action)</code>; the new root state is pushed to subscribers; selectors are memoised so they recompute only when their input slices change (by reference). Effects listen to the actions stream, perform async work, and dispatch new actions (<code>Load Products Success</code>/<code>Failure</code>). <code>store.selectSignal(selector)</code> exposes selections as signals. SignalStore generates a class with signals and methods, and uses <code>patchState</code> for immutable updates.</p>` },
    { heading: 'Worked example', html: `<pre><code>// signal service (most apps)
@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly _lines = signal&lt;Line[]&gt;([]);
  readonly lines = this._lines.asReadonly();
  readonly count = computed(() =&gt; this._lines().reduce((n, l) =&gt; n + l.qty, 0));
  add(p: Product) { this._lines.update(ls =&gt; addOrIncrement(ls, p)); }
}

// NgRx Store
export const CartActions = createActionGroup({ source: 'Cart', events: {
  'Item Added': props&lt;{ product: Product }&gt;(), 'Cleared': emptyProps() } });
export const cartReducer = createReducer(initial,
  on(CartActions.itemAdded, (s, { product }) =&gt; ({ ...s, lines: addOrIncrement(s.lines, product) })),
  on(CartActions.cleared, s =&gt; ({ ...s, lines: [] })));
export const selectCount = createSelector(selectLines, ls =&gt; ls.reduce((n, l) =&gt; n + l.qty, 0));

// component
count = inject(Store).selectSignal(selectCount);
add(p: Product) { this.store.dispatch(CartActions.itemAdded({ product: p })); }</code></pre>` },
    { heading: 'In real tools', html: `<p>NgRx (Store, Effects, Entity, SignalStore, DevTools) is the most used Angular state library; NGXS and Elf are alternatives. Redux DevTools works with NgRx Store. TanStack Query has an Angular adapter for server state. For tests: <code>TestBed</code>, <code>provideMockStore</code>, <code>HttpTestingController</code>, Angular Testing Library, and Playwright.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Adopting NgRx Store for a small app (lots of boilerplate for little gain).</li><li>Putting form drafts and hover state into the global store.</li><li>Mutating state in reducers.</li><li>Effects that do not handle errors, killing the effect stream.</li><li>Exposing writable signals publicly from services.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Start with signals in components and services.</li><li>Move to SignalStore for structured feature stores.</li><li>Use NgRx Store when you need strict event logs, time travel or many teams on shared state.</li><li>Expose read-only signals; change state only via methods or actions.</li></ol>` }
  ],
  recap: [
    'Local signals → signal services → SignalStore → NgRx Store.',
    'NgRx: actions, reducers (pure), selectors (memoised), effects (side effects).',
    'Expose read-only state; change it through methods or actions.',
    'Server data can live in a query library.',
    'TestBed + fakes for unit tests, Playwright for flows.'
  ],
  exercises: [
    {
      id: 'ngst-store', title: 'A mini NgRx: reducer, selector and store',
      instructions: NG_NOTE + '<p>1) Write <code>cartReducer(state, action)</code> handling <code>{ type: \'[Cart] Item Added\', product }</code> (add or increment qty), <code>{ type: \'[Cart] Item Removed\', id }</code> and <code>{ type: \'[Cart] Cleared\' }</code>; unknown actions return the same state object. 2) Write <code>createSelector(input, project)</code> that memoises: <code>project</code> runs again only when <code>input(state)</code> returns a different reference. 3) Write <code>createStore(reducer, initial)</code> with <code>dispatch</code>, <code>getState</code> and <code>actions</code> (an array log of every dispatched action).</p>',
      starter: `const initial = { lines: [] };

function cartReducer(state = initial, action) {
  return state;
}

function createSelector(input, project) {
  return state => project(input(state));
}

function createStore(reducer, init) {

}

const selectLines = s => s.lines;
const selectCount = createSelector(selectLines, ls => ls.reduce((n, l) => n + l.qty, 0));
const store = createStore(cartReducer, initial);
store.dispatch({ type: '[Cart] Item Added', product: { id: 'mug', price: 12 } });
console.log(selectCount(store.getState()), store.actions);`,
      solution: `const initial = { lines: [] };

function cartReducer(state = initial, action) {
  switch (action.type) {
    case '[Cart] Item Added': {
      const p = action.product;
      const has = state.lines.some(l => l.id === p.id);
      return { ...state, lines: has ? state.lines.map(l => (l.id === p.id ? { ...l, qty: l.qty + 1 } : l)) : [...state.lines, { id: p.id, price: p.price, qty: 1 }] };
    }
    case '[Cart] Item Removed':
      return { ...state, lines: state.lines.filter(l => l.id !== action.id) };
    case '[Cart] Cleared':
      return { ...state, lines: [] };
    default:
      return state;
  }
}

function createSelector(input, project) {
  let lastIn, lastOut, has = false;
  return state => {
    const v = input(state);
    if (!has || v !== lastIn) { lastIn = v; lastOut = project(v); has = true; }
    return lastOut;
  };
}

function createStore(reducer, init) {
  let state = init;
  const actions = [];
  return {
    actions,
    getState: () => state,
    dispatch(action) { actions.push(action); state = reducer(state, action); }
  };
}

const selectLines = s => s.lines;
const selectCount = createSelector(selectLines, ls => ls.reduce((n, l) => n + l.qty, 0));
const store = createStore(cartReducer, initial);
store.dispatch({ type: '[Cart] Item Added', product: { id: 'mug', price: 12 } });
console.log(selectCount(store.getState()), store.actions);`,
      tests: `
        const add = (id, price) => ({ type: '[Cart] Item Added', product: { id, price } });
        test('reducer', () => { let s = cartReducer(undefined, add('a', 5)); s = cartReducer(s, add('a', 5)); s = cartReducer(s, add('b', 1)); assertEqual(s.lines.map(l => [l.id, l.qty]), [['a', 2], ['b', 1]]); s = cartReducer(s, { type: '[Cart] Item Removed', id: 'a' }); assertEqual(s.lines.length, 1); assertEqual(cartReducer(s, { type: '[Cart] Cleared' }).lines, []); });
        test('pure', () => { const s0 = { lines: [] }; const s1 = cartReducer(s0, add('a', 1)); assertEqual(s0.lines, []); assert(s1 !== s0); assert(cartReducer(s1, { type: 'other' }) === s1, 'Unknown actions return the same object.'); });
        test('memoised selector', () => { let runs = 0; const sel = createSelector(s => s.lines, ls => { runs++; return ls.length; }); const s = { lines: [1, 2] }; sel(s); sel(s); sel({ ...s }); assertEqual(runs, 1); sel({ lines: [1] }); assertEqual(runs, 2); });
        test('store logs actions', () => { const st = createStore(cartReducer, { lines: [] }); st.dispatch(add('x', 3)); st.dispatch({ type: '[Cart] Cleared' }); assertEqual(st.actions.map(a => a.type), ['[Cart] Item Added', '[Cart] Cleared']); assertEqual(st.getState().lines, []); });
      `,
      hint: 'Reducer: switch on action.type and return new objects. Selector: remember the last input reference and output.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'ngst-ladder', title: 'Pick the level',
      instructions: '<p>Choose the simplest tool that fits each case.</p>',
      buckets: ['Component signal', 'Signal service', 'NgRx SignalStore', 'NgRx Store'],
      items: [
        { text: 'Whether a dropdown is open', bucket: 'Component signal', why: 'Local UI state.' },
        { text: 'The cart shared by header and checkout in a medium app', bucket: 'Signal service', why: 'Simple shared state.' },
        { text: 'A feature store with entities, loading state and reusable plugins', bucket: 'NgRx SignalStore', why: 'Structured, extensible.' },
        { text: 'A trading app needing a full audit log of every state change and time travel across 30 teams', bucket: 'NgRx Store', why: 'Actions as a log, strict patterns.' }
      ],
      hint: 'Climb the ladder only when needed.'
    }
  ],
  quiz: [
    { q: 'In NgRx, a reducer must be:', options: ['A pure function returning new state', 'An async function', 'A component'], answer: 0, explain: 'No side effects.' },
    { q: 'Where do HTTP calls go in NgRx Store?', options: ['Effects', 'Reducers', 'Selectors'], answer: 0, explain: 'Effects dispatch success/failure actions.' },
    { q: 'Memoised selectors recompute when:', options: ['Their input slices change by reference', 'Every dispatch', 'Never'], answer: 0, explain: 'Immutable updates make this work.' },
    { q: 'A good signal service exposes:', options: ['Read-only signals and methods', 'Writable signals for anyone', 'Raw arrays'], answer: 0, explain: 'asReadonly().' },
    { q: 'TestBed is used to:', options: ['Configure providers and create components in tests', 'Deploy', 'Lint'], answer: 0, explain: 'Swap real services for fakes.' }
  ],
  project: {
    id: 'ngst-project', title: 'State plan for an airline check-in app',
    kind: 'decision',
    instructions: '<p>An Angular check-in app: user session, booking lookup, passenger list with seat selection (seat map updates live), baggage add-ons with prices, a multi-step flow that must survive refresh, and analytics for each step. Plan where each piece of state lives and how you test it.</p>',
    prompts: [{ label: 'State placement.', rows: 6 }, { label: 'Testing plan.', rows: 3 }],
    checklist: ['Session in a signal service.', 'Check-in flow in a SignalStore (steps, passengers, seats, bags) persisted to sessionStorage.', 'Seat map live updates via WebSocket stream → signal.', 'Analytics via an effect or a store hook.', 'Store unit tests, component tests with TestBed fakes, Playwright happy path.'],
    model: '<p><code>SessionService</code> (signals). <code>CheckInStore = signalStore(withState({ step, booking, passengers, seats, bags }), withComputed({ total }), withMethods(...), withHooks({ onInit: restoreFromSessionStorage }))</code> plus an <code>effect</code> persisting changes. Seat map: <code>toSignal(seatSocket.updates$)</code>. Analytics: an effect on <code>step()</code>. Tests: store methods with plain inputs; components with TestBed and a fake store; <code>HttpTestingController</code> for booking lookup; Playwright for a full check-in.</p>',
    hint: 'Session global, flow in a feature store, live data from streams.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'In Angular, [disabled]="x" and (click)="y()" are:', options: ['Property binding and event binding', 'Two-way bindings', 'Pipes'], answer: 0, explain: 'Brackets in, parentheses out.' },
  { q: '@for in Angular requires:', options: ['A track expression', 'An index', 'A pipe'], answer: 0, explain: 'Angular\'s key.' },
  { q: 'NullInjectorError: No provider for HttpClient is fixed by:', options: ['provideHttpClient() in app.config', 'Importing HttpClient in the template', 'Restarting ng serve'], answer: 0, explain: 'Register the provider.' },
  { q: 'An Angular interceptor adds an auth header by:', options: ['Cloning the request with setHeaders', 'Mutating req.headers', 'Editing every service'], answer: 0, explain: 'Requests are immutable.' },
  { q: 'Mutating an array inside an Angular signal (items().push(x)):', options: ['Does not notify; use update with a new array', 'Updates instantly', 'Throws'], answer: 0, explain: 'Signals compare by reference.' }
);
