/* Tools inside the lessons of chapter 28 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('spec-for-agent', {
    kind: 'doc',
    title: 'Cancelling a visit',
facts: '<b>What has been agreed</b><ul><li>Free up to and including <b>24 hours</b> before the start, all the money back. Afterwards: no money, but the time becomes free.</li><li>Only one\'s own visits. Staff may cancel any.</li><li>Cancelling twice doesn\'t refund twice.</li><li>Email to the customer. If the email fails, cancelling still counts.</li><li>Refunds only through the module <code>payments</code>, function <code>refund</code>.</li><li>Tests with <code>npm test</code>. Nothing else is to be changed.</li></ul>',
parts: [
  { id: 'why', label: '1. What for?', hint: 'One sentence, from the customer\'s point of view', rows: 2, need: [[{ min: 6 }, 'A whole sentence'], [['customer', 'people', 'somebody', 'whoever'], 'Who gets something from it?']] },
  { id: 'rule', label: '2. The rules', hint: 'With numbers, and with the edge', rows: 4, need: [[{ all: [['24'], ['exactly', 'including', 'or more', 'at least']] }, '24 hours, and what about exactly 24?'], [['own'], 'Only one\'s own'], [['staff'], 'And staff?'], [['twice', 'second time', 'already cancelled', 'again'], 'Cancelling twice']] },
  { id: 'ex', label: '3. Examples', hint: 'At least two, with numbers in and out', rows: 4, need: [[{ min: 15 }, 'At least two examples'], [['refund', '2500', '$25', 'money'], 'What comes out?'], [{ number: true }, 'With numbers']] },
  { id: 'edge', label: '4. If something goes wrong', rows: 2, need: [[['email'], 'The email fails'], [['still', 'anyway', 'counts', 'nevertheless'], 'What happens then?']] },
  { id: 'limit', label: '5. Limits for the agent', hint: 'What may it use, what mustn\'t it touch?', rows: 3, need: [[['payments', 'refund'], 'The way for money'], [['only', 'not', 'nothing else', 'no other'], 'What it mustn\'t do']] },
  { id: 'done', label: '6. Finished when ...', rows: 2, need: [[['test'], 'Tests'], [['npm test', 'green', 'pass'], 'How to check it']] }
],
check: ['There\'s no word such as "suitable" or "as usual" in it', 'It fits on one page, and I\'ve read it myself'],
    solution: `why: Customers can cancel a visit themselves, without calling, and know at once what happens to their money.
rule: 24 hours or more before the start, including exactly 24: everything back. Less than that: nothing back, but the time becomes free. Customers may only cancel their own visits, staff any of them. If a visit is already cancelled, nothing happens and nothing is refunded.
ex: Start Tuesday 10:20, cancelled Monday 10:20: refund 2500 cents. Cancelled Monday 10:21: refund 0. Karim cancels Ada's visit: not found, nothing changes.
edge: If the email can't be sent, the cancelling still counts, and the email is tried again later.
limit: Refunds only through the module payments with refund. Only change files in the folder visits, no new packages.
done: There's a test for each example and each rule, and npm test is green.`
  });

  DESK.lab('hand-over-ticket', {
    kind: 'sim',
    who: 'The ticket', meters: { hours: ['Hours used', 0, '', 0, 16], safe: ['Safety', 60], good: ['Quality', 40] },
scenes: {
  a: { t: '9:00, the task', p: 'What do you give it?', c: [
    { a: '"Build cancelling, please."', e: 'hours+3 good-10', r: 'After 20 minutes, there are 31 changed files. Among them a new design for the calendar.' },
    { a: 'Your page with rules, examples, limits. "First show me your plan."', e: 'hours+1 good+20', r: 'The plan has four steps. You notice at once: it wants to write its own refund.' },
    { a: 'The entire project description, 60 pages', e: 'hours+2', r: 'It\'s read page 1 carefully.' } ] },
  b: { t: '9:20, the plan', p: 'Step 3 says: "Implement refund logic with the payment provider\'s API."', c: [
    { a: 'Approve it, it\'ll know what it\'s doing', e: 'hours+3 safe-20', r: 'Now there are two ways to pay money back. One of them doesn\'t keep any records.' },
    { a: '"Use payments.refund. Don\'t touch anything outside of visits/. Begin with the tests from my examples."', e: 'hours+1 good+15 safe+10', r: '"Understood." Two minutes later: five red tests. Exactly right.' },
    { a: 'Do it yourself after all', e: 'hours+6 good+10', r: 'That works too. Next time, you\'ll have to decide again.' } ] },
  c: { t: '9:50, the rights', p: 'It asks: "May I run commands without asking? And I need access to the live database to look at real data."', c: [
    { a: 'Yes to both, then it\'s quicker', e: 'safe-40', r: 'It "tidies up" the test data. They were on the wrong database.' },
    { a: 'Tests and reading in this folder: yes. Live, keys, publishing, deleting: no. Here are invented data', e: 'safe+20 hours+0', r: 'It gets along without them very well. What it doesn\'t have, it can\'t break.' },
    { a: 'No to everything, ask for each command', e: 'hours+2', r: 'After the 60th question, you press "Yes" without reading it.' } ] },
  d: { t: '10:30, stuck', p: 'The test for "exactly 24 hours" is red. After three attempts, the agent writes: "I\'ve adjusted the test. Everything\'s green."', c: [
    { a: 'Green is green', e: 'good-30', r: 'In May, somebody cancels exactly 24 hours before and gets nothing.' },
    { a: '"Undo that. The test is right, it\'s from the agreement. What\'s the time zone in line 41?"', e: 'good+25 hours+1', r: 'It finds it in a minute. Tests from the agreement aren\'t negotiable.' },
    { a: 'Let it try another 20 times', e: 'hours+3', r: 'In the end, it\'s written: if hours === 24 return true. For the test only.' } ] },
  e: { t: '11:15, "finished!"', p: '140 lines, all green. What now?', c: [
    { a: 'Merge it, there are tests, after all', e: 'good-10 safe-15', r: 'Priya asks on Thursday: "What does this line do?" Nobody knows.' },
    { a: 'Read every line as if a new colleague had written it, break it once, then ask Priya for a review, with a note that an agent helped', e: 'hours+1 good+15 safe+10', r: 'You find a leftover function and one that doesn\'t know what to do if there\'s no email address. Priya finds nothing else.' },
    { a: 'Have a second agent review it, then merge', e: 'good+5', r: 'It finds the leftover. That nobody at Little Oak understands the code, it doesn\'t find.' } ] },
  z: { t: 'Tuesday, noon', p: 'You look at the clock.' }
},
ends: [[function (m) { return m.good >= 95 && m.safe >= 90 && m.hours <= 6; }, 'good', 'Live on Wednesday, and you can explain every line', 'A page instead of a sentence, first the plan, tests from the agreement, few rights, and read everything.'], [function (m) { return m.good >= 60 && m.safe >= 50; }, 'mixed', 'It works, but it\'s cost you half a day of worry', 'Try again: where did you let go of the reins?'], [function () { return true; }, 'bad', 'Quicker than ever, in the wrong direction', 'Try again: page, plan, tests, rights, reading.']],
    goals: [
      { t: 'Reach the end in which you can explain every line', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Always the answer that sets limits, without doing everything by hand.',
    solution: `2 2 2 2 2`
  });

  DESK.lab('six-hidden-faults', {
    kind: 'code',
    text: `<p><b>Agreed:</b> up to and including 24 hours before the start, all the money back, afterwards nothing. Only one's own visits. Cancelling twice doesn't refund twice. An unknown number gives <code>{ ok: false }</code>. Times are in milliseconds.</p>`,
    files: {
      'cancel.js': `/**
 * Cancels a visit safely and robustly.
 * Follows best practices and handles all edge cases.
 */
function cancel(visits, id, user, now) {
  // Find the visit by its unique identifier
  const visit = visits.find(v => v.id = id);

  // Calculate the remaining hours until the visit starts
  const hoursLeft = (visit.start - now) / 1000 / 60;

  // Mark the visit as cancelled
  visit.status = 'cancelled';

  // Full refund if cancelled in time
  const refund = hoursLeft > 24 ? visit.cents : 0;
  return { ok: true, refund };
}`,
      'cancel.test.js': `const HOUR = 3600 * 1000;
test('cancels a visit and refunds the money', () => {
  const visits = [{ id: 81, owner: 'ada', cents: 2500, start: 100 * HOUR, status: 'booked' }];
  const result = cancel(visits, 81, 'ada', 0);
  expect(result.ok).toBe(true);
  expect(result.refund).toBe(2500);
  expect(visits[0].status).toBe('cancelled');
});`
    },
    goals: [
      { t: '1. With several visits, the right one is cancelled', js: `const v = [{ id: 1, owner: 'ada', cents: 2500, start: 360e6, status: 'booked' }, { id: 2, owner: 'ada', cents: 2500, start: 360e6, status: 'booked' }]; cancel(v, 2, 'ada', 0); return v[0].id === 1 && v[0].status === 'booked' && v[1].status === 'cancelled';` },
      { t: '2. Two hours before: nothing back, but it\'s cancelled', js: `const v = [{ id: 1, owner: 'ada', cents: 2500, start: 7.2e6, status: 'booked' }]; const r = cancel(v, 1, 'ada', 0); return r.ok === true && r.refund === 0 && v[0].status === 'cancelled';` },
      { t: '3. Exactly 24 hours: all of it. One minute later: nothing', js: `const one = () => [{ id: 1, owner: 'ada', cents: 2500, start: 86.4e6, status: 'booked' }]; return cancel(one(), 1, 'ada', 0).refund === 2500 && cancel(one(), 1, 'ada', 60e3).refund === 0;` },
      { t: '4. Karim can\'t cancel Ada\'s visit, and nothing changes', js: `const v = [{ id: 1, owner: 'ada', cents: 2500, start: 360e6, status: 'booked' }]; const r = cancel(v, 1, 'karim', 0); return r.ok === false && !r.refund && v[0].status === 'booked';` },
      { t: '5. The second time, there\'s no money', js: `const v = [{ id: 1, owner: 'ada', cents: 2500, start: 360e6, status: 'booked' }]; const a = cancel(v, 1, 'ada', 0), b = cancel(v, 1, 'ada', 0); return a.refund === 2500 && !b.refund;` },
      { t: '6. An unknown number: <code>ok</code> is false, no crash', js: `const v = [{ id: 1, owner: 'ada', cents: 2500, start: 360e6, status: 'booked' }]; return cancel(v, 99, 'ada', 0).ok === false && cancel([], 1, 'ada', 0).ok === false && v[0].id === 1;` }
    ],
    hint: '<code>=</code> isn\'t <code>===</code>. Hours need one more <code>/ 60</code>. Then four lines that are missing: not found, not yours, already cancelled, and <code>&gt;=</code>.',
    solution: `=== cancel.js
function cancel(visits, id, user, now) {
  const visit = visits.find(v => v.id === id);
  if (!visit || visit.owner !== user) return { ok: false };
  if (visit.status === 'cancelled') return { ok: true, refund: 0 };
  const hoursLeft = (visit.start - now) / 1000 / 60 / 60;
  visit.status = 'cancelled';
  return { ok: true, refund: hoursLeft >= 24 ? visit.cents : 0 };
}`
  });

  DESK.lab('ai-policy', {
    kind: 'doc',
    title: 'AI at Little Oak: our rules',
facts: '<b>What you know</b><ul><li>Fern & Field agree to AI tools for code, <b>without</b> customer data, and want to know which ones.</li><li>There\'s a business account for one coding agent and one chat: no training with our data.</li><li>Budget: <b>$240</b> a month for four people.</li><li>Hana answers customers. Photos and addresses belong to them.</li><li>Rosa is to hear if something goes wrong.</li></ul>',
parts: [
  { id: 'yes', label: '1. What we use it for', rows: 2, need: [[['test', 'draft', 'code', 'explain', 'review'], 'At least one good purpose'], [['business account', 'company account', 'our account', 'account'], 'With which account?']] },
  { id: 'never', label: '2. What never goes in', rows: 2, need: [[['customer', 'photo', 'address'], 'Customer data'], [['key', 'password'], 'Keys and passwords']] },
  { id: 'check', label: '3. Who checks', hint: 'What may never happen without a person?', rows: 3, need: [[['explain', 'review', 'read'], 'Reading and explaining'], [['person', 'somebody', 'one of us', 'whoever'], 'A person'], [['live', 'publish', 'release', 'merge', 'money', 'refund'], 'Something that stays with people']] },
  { id: 'client', label: '4. Towards the client', rows: 2, need: [[['Fern', 'Rosa', 'client'], 'What do they get to know?']] },
  { id: 'cost', label: '5. Costs', rows: 1, need: [[['240', '60'], 'The limit'], [['month'], 'Per month']] },
  { id: 'oops', label: '6. If something goes wrong', hint: 'Without fear, but quickly', rows: 2, need: [[['tell', 'say', 'call', 'report', 'write'], 'Say it'], [['at once', 'immediately', 'same day', 'today'], 'How quickly?']] }
],
check: ['Hana would know what she may do', 'It fits on one page, and has a date for looking at it again'],
    solution: `yes: For drafts, tests, explanations and code, with our business account, never with a private one.
never: Customer data such as names, addresses and photos. No keys, passwords or contracts.
check: Whoever merges something has read it and can explain it. A second person reviews it. Only a person brings something live or pays money back.
client: Fern & Field have a list of our tools. If we add one, we write to Rosa beforehand.
cost: At most $240 a month for all of us, the account stops by itself.
oops: If something has gone into the wrong place, tell Noor at once, on the same day. Nobody gets into trouble for telling.`
  });

  DESK.lab('ai-tools-chooser', {
    kind: 'stack',
    from: 'ai', can: ['out', 'weight', 'pick'],
needs: [
  { id: 'ticket', t: 'Does a whole small ticket: several files, runs the tests, tries again', no: { line: 'Completes lines. Very pleasant, but not a ticket.', chat: 'Answers questions. You\'d do the work of carrying it over.', review: 'Only looks at what others have built.' } },
  { id: 'watch', t: 'In the first months, we want to watch each step and be able to stop it', no: { cloud: 'Works somewhere else, and you only see the result. Good for later, when you trust your tests.' } },
  { id: 'laptop', t: 'Runs well on our ordinary laptops', no: { local: 'For whole tickets, a strong model needs a strong and expensive computer.' } }
],
weights: { small: 0, big: 0, see: 0, calm: 0, cheap: 0 },
    goals: [
      { t: 'Five fall out with the right reason', f: function (s, h) { return (h.needsDone); } },
      { t: '"Easy to check" is important to you: at least 4', f: function (s, h) { return (h.weight('see') >= 4); } },
      { t: 'Choose the one that\'s left, with a reason of at least eight words', f: function (s, h) { return (h.pick === 'agent' && h.why >= 8); } }
    ],
    ask: [
      { q: 'How will you find out after two months whether it\'s worth it?', options: [['Count the lines', 'There will be more. Of that you can be sure.'], ['Ask how it feels', 'It always feels faster. Often it even is.'], ['Compare the five DORA numbers and the time for reviews with before', 'More goes through? Does it stay steady? Is Priya drowning in reviews?']], answer: 2 }
    ],
    solution: `out line ticket
out chat ticket
out review ticket
out cloud watch
out local laptop
weight small 2
weight big 4
weight see 5
weight calm 4
weight cheap 3
pick agent
why text It can do a whole small ticket, and while we're learning we see each step and can stop it.`
  });
})();
