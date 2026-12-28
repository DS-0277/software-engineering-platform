/* Tools inside the lessons of chapter 30 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('five-months', {
    kind: 'sim',
    who: 'The project', meters: { trust: ['Trust', 50], money: ['Money left (in thousands)', 48, '', -10, 48], risk: ['Risk', 50] },
scenes: {
  a: { t: 'December: the first talk', p: 'Rosa: "We need a website, an app, a chat and AI recognition. By May, the fair is on the 8th."', c: [
    { a: 'Promise all of it, the contract is important', e: 'trust+15 risk+30', r: 'She\'s delighted. For four months.' },
    { a: 'Ask which problem is hurting most, and visit the shop for a day', e: 'trust+10 risk-10 money-1', r: 'Twelve lost calls a day, and Paul\'s book with things crossed out. Nobody mentions a chat.' },
    { a: 'Send a questionnaire with 40 questions', e: 'trust-10', r: 'It comes back in January. Half of it says "up to you".' } ] },
  b: { t: 'December: the paper', p: 'What does it say about the price?', c: [
    { a: 'A fixed price for "the plant clinic, with everything needed"', e: 'risk+25', r: 'Four words that\'ll come back in April.' },
    { a: 'A fixed price for a list, with what\'s not included and how changes are decided', e: 'trust+10 risk-15', r: 'Rosa crosses out "chat" herself.' },
    { a: 'By the hour, open end', e: 'trust-15', r: 'Rosa thinks of the bicycle dealer whose website is in its third year.' } ] },
  c: { t: 'January: the stack', p: 'Jonas would like Kotlin Multiplatform, Priya knows TypeScript, Kofi has four hours a month.', c: [
    { a: 'Whatever\'s new, everybody\'s motivated', e: 'risk+20 money-6', r: 'Five weeks of learning, paid for by Rosa.' },
    { a: 'Needs first, then points, then a sheet with reasons and a plan B', e: 'risk-10 money-1', r: 'Jonas gets his way with one thing: the desk program in Tauri, after two days of trying.' },
    { a: 'You decide by yourself, there\'s no time', e: 'trust-10 risk+5', r: 'Kofi sees it in March. "Who\'s going to look after that?"' } ] },
  d: { t: 'January: what first?', p: 'The team wants to start. With what?', c: [
    { a: 'With the database, all 40 tables', e: 'money-8 risk+15', r: 'At the end of January, there\'s nothing that you could show.' },
    { a: 'With a thin thread: one photo gets from Mrs. Yilmaz\'s phone to Lena and back, live', e: 'money-5 trust+10 risk-15', r: 'On 22 January, Lena answers the first photo. It doesn\'t look nice. It works.' },
    { a: 'With the design of every page', e: 'money-7', r: 'Beautiful. And in March it turns out that Paul doesn\'t have a mouse.' } ] },
  e: { t: 'March: "one more small thing"', p: 'Rosa: "Vouchers! For Mother\'s Day. That\'s surely only a small button?"', c: [
    { a: '"Sure!"', e: 'money-7 risk+15 trust+5', r: 'It\'s twelve days. They come out of testing.' },
    { a: '"No, that isn\'t in the contract"', e: 'trust-15', r: 'You\'re right. You\'re also no longer invited to coffee.' },
    { a: '"Twelve days, $7,200. Instead of what, or in June?"', e: 'trust+10 risk-5', r: 'She thinks about it. "June. I\'ll write the vouchers by hand."' } ] },
  f: { t: 'April: testing', p: 'Three weeks to go, money\'s getting tight. Elif has a list.', c: [
    { a: 'Everything a little', e: 'money-9 risk+5', r: 'On Friday, everything\'s been touched and nothing\'s been checked.' },
    { a: 'By risk: money, booking, foreign data, Android 11. With eight real customers, Ben is one of them', e: 'money-9 risk-25 trust+5', r: 'Seven faults that would have hurt. One of them is a blue button that Ben can\'t find.' },
    { a: 'The developers test for themselves, saves money', e: 'money-3 risk+25', r: '"It works on my machine."' } ] },
  g: { t: '26 April: a week to go', p: 'Paul\'s label printer only prints half of the words.', c: [
    { a: 'Nobody will notice', e: 'risk+15 trust-15', r: 'Paul has noticed.' },
    { a: 'Move the whole launch by two weeks', e: 'trust-10 money-4', r: 'Because of a printer. The fair\'s over.' },
    { a: 'Start on 3 May, the labels with short names, a fix within the week, and say so today', e: 'trust+10 money-1 risk-5', r: 'Paul: "Fern, Yilmaz. That\'s enough for me."' } ] },
  h: { t: '3 May: launch', p: 'How does it go live?', c: [
    { a: 'All at once at 8:00, with a press release', e: 'risk+20', r: '8:04: 400 people at the same time.' },
    { a: 'First 20 regular customers for a week from 26 April, then a staircase, way back tried out, somebody on call', e: 'risk-20 trust+10 money-2', r: 'On 3 May, hardly anything happens. That\'s the most beautiful launch of all.' },
    { a: 'Friday evening, it\'s quiet then', e: 'risk+25', r: 'It\'s also quiet in the office. Nobody picks up the phone.' } ] },
  z: { t: '8 May: the fair', p: 'You\'re standing next to Rosa.' }
},
ends: [[function (m) { return m.trust >= 90 && m.risk <= 15 && m.money >= 10; }, 'good', '"Next year\'s contract? Yes. With you."', 'You asked, drew a line, built a thread, tested by risk and climbed a staircase. Whatever\'s left of the money covers the warranty and the weeks afterwards.'], [function (m) { return m.trust >= 55 && m.risk <= 60; }, 'mixed', 'It\'s running, with a few plasters', 'Rosa\'s satisfied, Kofi\'s tired. Where did you let in a risk that you then had to pay for?'], [function () { return true; }, 'bad', '"Where\'s the chat?"', 'What wasn\'t said in December comes back in May. Go back to the paper.']],
    goals: [
      { t: 'Reach the calm launch', f: function (s, h) { return (h.end === 'good'); } }
    ],
    hint: 'Ask, limit, thread, price, risk, staircase.',
    solution: `2 2 2 2 3 2 3 2`
  });
})();
