/* Tools inside the lessons of chapter 7 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('write-the-proposal', {
    kind: 'doc',
    title: 'Proposal: Plant Clinic for Fern & Field',
facts: '<b>Your notes</b><ul><li>About <b>12 calls a day</b> are lost, <b>one booking in ten</b> goes wrong.</li><li>Trial: 34 photos in a week, Lena could help with 22 of them without a visit.</li><li>First version: photo and answer, booking and cancelling, the front desk with labels. Web page and front desk first, then the phone app.</li><li>Not in it: chat, shop, AI recognition.</li><li>In 2025 Little Oak built the booking for a bicycle workshop: 35% fewer calls after three months. Contact on request.</li><li>Start 11 January, first version 3 May 2027. $48,000.</li><li>Next step: one hour with Rosa, Lena and Paul, on <b>5 January</b>.</li></ul>',
parts: [
  { id: 'problem', label: '1. Your situation', hint: 'In the client\'s words, with a number', rows: 3, need: [[{ number: true }, 'A number from their own daily work'], [{ not: ['we are', 'our company', 'little oak', 'founded', 'leading'] }, 'Nothing about ourselves here']] },
  { id: 'way', label: '2. Our suggestion', hint: 'What first, what then, and why?', rows: 3, need: [[['first', 'begin', 'start'], 'What comes first'], [['because', 'so that', 'since'], 'A reason'], [{ not: ['react', 'postgresql', 'kubernetes', 'api', 'framework'] }, 'No technical names. Rosa doesn\'t need them here']] },
  { id: 'scope', label: '3. What you get, and what not', hint: 'Included: ... Not included: ...', rows: 4, need: [[{ all: ['not included'] }, 'A line "Not included"'], [(t) => ['chat', 'shop', 'ai'].filter((w) => new RegExp('\\b' + w, 'i').test(t)).length >= 2, 'At least two things that aren\'t in it'], [['label', 'desk'], 'The front desk isn\'t forgotten']] },
  { id: 'proof', label: '4. Why us', hint: 'One example with a result', rows: 2, need: [[{ all: ['35'] }, 'A result, not only a name'], [{ not: ['best', 'leading', 'passionate', 'world-class', 'innovative'] }, 'Without big words']] },
  { id: 'next', label: '5. Price, time, next step', hint: 'How much, when, and what now?', rows: 3, need: [[{ money: true }, 'The price'], [{ all: [['3 may', 'may 3']] }, 'When it\'s ready'], [{ all: [['5 january', 'january 5']] }, 'A next step with a date']] }
],
check: ['Rosa could explain it to Omar without us', 'I\'d be able to keep every promise in it'],
    solution: `problem: About 12 calls a day are lost at the clinic, and one booking in ten goes wrong. People with a sick plant come too late, or not at all.
way: We start with photos and booking on the web page and with the front desk, because that takes the load off the telephone soonest. The phone app comes after that.
scope: Included: sending photos and answering them, booking and cancelling, the program for the front desk with labels, the phone app.
+ Not included: chat, a shop, recognising diseases with AI.
proof: In 2025 we built the booking for a bicycle workshop. Three months later they had 35% fewer calls. You can talk to them.
next: $48,000. We begin on 11 January, and the first version is ready on 3 May 2027. Next step: one hour with you, Lena and Paul on 5 January.`
  });

  DESK.lab('the-price-sheet', {
    kind: 'sheet',
    sheet: `Part | Hours | Price
Photos and answers | 110 | .
Booking and cancelling | 130 | .
Front desk with labels | 100 | .
Phone app | 120 | .
All parts | . | .
Talks, tests, releases: 30% | . | .
Reserve: 7% | . | .
Total | . | .
!format C2:C9 $#,##0
!format B2:B9 0
!width A 240
!input C2:C5
!input B6:C9`,
    goals: [
      { t: 'C2 to C5: hours times 75', f: function (s, h) { return ([2,3,4,5].every(r => h.is('C' + r, '=B' + r + '*75'))); } },
      { t: 'Row 6: the sum of hours and prices', f: function (s, h) { return (h.is('B6', '=SUM(B2:B5)') && h.is('C6', '=SUM(C2:C5)')); } },
      { t: 'C7 is 30% of all parts, C8 is 7% of parts and row 7 together', f: function (s, h) { return (h.is('C7', '=C6*30%') && h.is('C8', '=(C6+C7)*7%')); } },
      { t: 'C9 is the total', f: function (s, h) { return (h.is('C9', '=C6+C7+C8')); } }
    ],
    ask: [
      { q: 'The total is a little under $48,000. Rosa asks what the reserve is for. What do you say?', options: [['"For our summer party."', 'Funny, once.'], ['"It\'s nothing, only a formality."', 'Then she\'d like to have it off the price.'], ['"For what neither of us knows yet. If we don\'t need it, we\'ll tell you, and you decide what happens with it."', 'Open, and it stays with her.']], answer: 2 }
    ],
    hint: 'C2 <code>=B2*75</code>. C7 <code>=C6*30%</code>. C8 <code>=(C6+C7)*7%</code>.',
    solution: `C2: =B2*75
C3: =B3*75
C4: =B4*75
C5: =B5*75
B6: =SUM(B2:B5)
C6: =SUM(C2:C5)
C7: =C6*30%
C8: =(C6+C7)*7%
C9: =C6+C7+C8`
  });

  DESK.lab('complete-the-statement', {
    kind: 'doc',
    title: 'Statement of work no. 1: Plant Clinic, first version',
facts: '<b>Agreed in the talks</b><ul><li>Delivered: <b>web page</b>, <b>phone app</b> (iPhone and Android), <b>front desk program</b> for one computer, short <b>instructions</b>.</li><li>Rosa delivers texts and prices by <b>15 February</b>. Lena has two hours a week.</li><li>Accepted when the <b>12 test cases</b> in Appendix A pass, and Fern & Field has had <b>10 working days</b> to check. If nobody says anything in that time, it counts as accepted.</li><li>Changes: in writing, with price and date, signed by <b>Rosa and Noor</b> before anybody begins.</li></ul>',
parts: [
  { id: 'get', label: '1. What is delivered', hint: 'Things you can count', rows: 3, need: [[['web'], 'The web page'], [{ all: [['iphone', 'ios'], 'android'] }, 'The app, with both platforms by name'], [['desk'], 'The front desk program'], [['instruction', 'manual', 'guide'], 'The instructions']] },
  { id: 'client', label: '2. What the client does', hint: 'Who, what, by when', rows: 3, need: [[{ all: [['15 february', 'february 15']] }, 'The date for texts and prices'], [['two hours', '2 hours'], 'How much time Lena has']] },
  { id: 'done', label: '3. When it\'s accepted', hint: 'How is it checked, how long?', rows: 3, need: [[{ all: ['12'] }, 'What is checked'], [{ all: ['10'] }, 'How long there\'s time'], [['nobody', 'no answer', 'nothing', 'silence', 'counts as'], 'What happens if nobody answers'], [{ not: ['satisfied', 'happy', 'pleased'] }, 'Not "when the client is satisfied"']] },
  { id: 'change', label: '4. How something is changed', hint: 'Before anybody begins', rows: 3, need: [[['writing', 'written'], 'In writing'], [{ all: ['price', 'date'] }, 'With price and date'], [{ all: ['rosa', 'noor'] }, 'Who signs']] }
],
check: ['Two strangers would understand it in the same way', 'Nothing in it depends on a feeling'],
    solution: `get: One web page, one phone app for iPhone and Android, one front desk program for one computer, and short instructions.
client: Rosa delivers texts and prices by 15 February. Lena answers questions, two hours a week.
done: The 12 test cases in Appendix A pass. Fern & Field has 10 working days to check. If nobody reports a fault in that time, it counts as accepted.
change: Every change is agreed in writing, with price and date, and signed by Rosa and Noor before the work on it begins.`
  });

  DESK.lab('that-was-included', {
    kind: 'sim',
    who: 'Rosa', meters: { trust: ['Trust', 60], money: ['Left for the studio', 6000, '', -8000, 12000, '$'], days: ['Days of reserve', 8, '', -15, 20] },
scenes: {
  a: { t: 'April: invoices', p: 'Rosa: "The front desk program prints invoices too, doesn\'t it?" In the statement of work it says "labels". Nothing about invoices.', c: [
    { a: '"No. It isn\'t in the contract."', e: 'trust-15', r: 'She takes out the contract and reads it to the end. From now on, both read it often.' },
    { a: '"Sure, we\'ll put it in." You don\'t mention the 40 hours.', e: 'trust+5 money-3000 days-5', r: 'She\'s pleased. She doesn\'t know what she got as a present.', later: [1, 'trust-5', 'At the next wish, Rosa expects a present again. "Last time it was no problem."'] },
    { a: '"Labels are in it, invoices aren\'t. What do you need them for?" Then a change order: $2,600, five days, or the simple version for $600.', e: 'trust+10 money+400 days-1', r: 'It turns out: only companies need an invoice, about three a week. The simple version is enough. Both sign.' } ] },
  b: { t: 'May: acceptance', p: 'The twelve test cases pass. Rosa says: "I\'d rather not sign yet. Perhaps we\'ll still find something." The last third of the money depends on it.', c: [
    { a: '"Then we\'ll wait."', e: 'money-2500 trust+2', r: 'It\'s used every day, for weeks. Nobody has accepted it. The money doesn\'t come.' },
    { a: '"Acceptance doesn\'t mean that we leave. For 90 days we repair faults for free. The twelve cases have passed. What are you worried about?"', e: 'trust+12', r: '"That nobody answers the phone any more." You show her the paragraph about the warranty and the support agreement. She signs.' },
    { a: '"By contract, it counts as accepted after ten days."', e: 'trust-12', r: 'That\'s right. It sounds like a door slamming.' } ] },
  c: { t: 'June: late payment', p: 'The last bill has been due for 25 days. $14,400.', c: [
    { a: 'Switch off the web page.', e: 'trust-40', r: 'Sixty customers can\'t book. Rosa calls a lawyer. The bill was in the wrong folder.' },
    { a: 'Call: "Has the bill arrived? Is there something wrong with it?" Then a written reminder with a date.', e: 'trust+3 money+500', r: '"Oh no, it\'s with Omar!" Three days later the money is there.' },
    { a: 'Wait and be annoyed.', e: 'money-1500 trust-5', r: 'In the studio, two people talk about it every day. Rosa knows nothing of it.' } ] },
  d: { t: 'July: a goodbye?', p: 'Rosa: "My nephew studies computer science. He would like to look after it from autumn on."', c: [
    { a: '"Then we\'ll give him everything: code, accounts, a list of what to do each month, and two hours of talk. The three months\' notice begins today."', e: 'trust+15', r: 'In November the nephew calls: "Could you perhaps ..." You\'ve got the support agreement back, and a client for life.' },
    { a: '"He won\'t manage that."', e: 'trust-15', r: 'Perhaps not. But now Rosa wants to prove it to you.' },
    { a: '"The passwords cost extra."', e: 'trust-35', r: 'That will be told in the town for years.' } ] },
  z: { t: 'August', p: 'The project is behind you.' }
},
ends: [[function (m) { return m.trust >= 75 && m.money >= 5000; }, 'good', 'Clear and friendly', 'You\'ve said "yes, and it costs" instead of only yes or only no. That\'s why both sides are doing well.'], [function (m) { return m.trust >= 45; }, 'mixed', 'It went well enough', 'Something got lost: some money, or some trust. Which talk was it?'], [function () { return true; }, 'bad', 'Right, and alone', 'You may have been right every time. A second job won\'t come from it.']],
    goals: [
      { t: 'Reach an end in which both sides are doing well', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'In each talk there\'s an answer that asks first and then says clearly what applies.',
    solution: `3 2 2 1`
  });
})();
