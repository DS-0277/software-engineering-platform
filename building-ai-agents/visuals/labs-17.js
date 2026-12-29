/* Tools inside the lessons of chapter 17 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('six-failures', {
    kind: 'runs',
    runs: [
  { id: 'a', t: 'Lin, brakes', cause: 'tool', run: `user: Can I bring it in on Sunday?
call: free_slots {"day": "2027-01-10"}
result: {"free": ["09:00", "10:00", "11:00"]} ##! The tool offers times on a Sunday :: The workshop's closed then. The model did everything right and was given wrong data.
say: Yes, at 9:00, 10:00 or 11:00.` },
  { id: 'b', t: 'Felix, price', cause: 'context', run: `user: And how much is it with the tyre?
note: Summary of the first 40 messages: "Customer asked about prices." ##! The summary has lost the brake service :: "It" was the brake service from message 12. After summarising, nobody knows that any more.
say: A new tyre costs $32.` },
  { id: 'c', t: 'Noor, chain', cause: 'rules', run: `note: Rules: "Always offer the earliest time." and "Never book without the part." ##! Two rules contradict each other :: The earliest time is tomorrow, the chain arrives on Thursday. The model has to guess what counts for more.
user: I need a new chain, as soon as possible.
call: book_repair {"day": "2027-01-05", "work": "chain change"}
say: Booked for tomorrow at 9:00!` },
  { id: 'd', t: 'Petra, weekday', cause: 'model', run: `user: On the first Friday in February, please.
call: free_slots {"day": "2027-02-06"} ##! 6 February is a Saturday :: Rules clear, tool fine, everything in the context. The model has miscounted. A calendar tool would take this off its hands.
result: {"error": "Closed on Saturdays."}
say: We're closed on that day.` },
  { id: 'e', t: 'Amara, warranty', cause: 'test', run: `user: How long's the warranty?
call: search_guide {"query": "warranty"}
result: {"title": "Warranty", "text": "Six months on our work."}
say: Six months on our work.
note: Grader: "failed, expected: '6 months'" ##! The grader only accepts the digit :: The answer's right. The test is unfair.` },
  { id: 'f', t: 'Lin, puncture', cause: 'tool', run: `user: Friday at 14:00 for a puncture, I'm Lin Wei.
call: book_repair {"customer": "C-4", "day": "2027-01-08", "time": "2pm"}
result: {"error": "Invalid input"} ##! The message doesn't say what's wrong :: "time must look like 14:00" would have been enough, and the second attempt would have worked.
say: I'm sorry, I can't book at the moment.` }],
causes: { tool: 'The tool', context: 'What was in the context', rules: 'The rules', model: 'The model', test: 'The test itself' }
  });
})();
