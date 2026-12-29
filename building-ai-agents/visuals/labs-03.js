/* Tools inside the lessons of chapter 3 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('which-step', {
    kind: 'runs',
    runs: [
  { id: 'lin', t: 'Lin and the chain', cause: 'rules', run: `user: I need a new chain. Can I come on Friday at 10:00? I am Lin Wei.
call: find_customer {"name": "Lin Wei"}
result: {"customer": "C-4", "name": "Lin Wei"}
call: free_slots {"day": "2027-01-08"}
result: {"day": "2027-01-08", "free": ["10:00", "14:00", "15:00", "16:00"]}
call: book_repair {"customer": "C-4", "day": "2027-01-08", "time": "10:00", "work": "chain change"} ##! It never looked at the stock :: A chain change needs a chain. part_stock was there, and nothing in the rules told Pip to use it before booking.
result: {"booking": "B-201", "day": "2027-01-08", "time": "10:00"}
say: Booked: chain change on Friday at 10:00.` },
  { id: 'amara', t: 'Amara and the price', cause: 'tool', run: `user: What will my repair cost? I am Amara Obi.
call: find_customer {"name": "Amara Obi"}
result: {"customer": "C-3", "name": "Amara Obi"}
call: repair_status {"customer": "C-3"}
result: {"job": "J-103", "status": "waiting for a part", "price": 48.0, "currency": "", "price_type": "1"} ##! A result that nobody can understand :: "price_type": "1" means "parts only, without labour". Neither the model nor you could know that.
say: Your repair will cost $48.` },
  { id: 'petra', t: 'Petra and the flat tyre', cause: 'fact', run: `rules: You are Pip, the front desk agent of Spoke & Bell. ##! Today's date is missing :: Everything after this is a guess. A model has no clock.
user: Can I come tomorrow with a flat tyre? I am Petra Novak.
call: find_customer {"name": "Petra Novak"} ##? The right first step: without an id, it can't book.
result: {"customer": "C-5", "name": "Petra Novak"}
call: free_slots {"day": "2027-01-15"} ##? The date is wrong. But with what it knew, it could only guess. The mistake lies further up.
result: {"day": "2027-01-15", "free": ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"]}
say: Tomorrow, the 15th, 9:00 is free.` }],
causes: { rules: 'A rule is missing', tool: 'The tool gives a poor result', fact: 'A fact is missing', model: 'The model was careless' }
  });
})();
