/* Tools inside the lessons of chapter 9 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('two-numbers', {
    kind: 'runs',
    runs: [
  { id: 'a', t: 'The wrong number', cause: 'add', run: `event: Memory: "Phone 555-0101 (March)" and "Phone 555-0199 (December)" ##! Both lie side by side :: When the new number was saved, the old one should have been given an end date.
user: Please call me when it's ready.
call: call_customer {"phone": "555-0101"} ##? It took the first one it found. The mistake lies further up.
result: Nobody answers.
say: I couldn't reach you.` },
  { id: 'b', t: 'The sister\'s bike', cause: 'who', run: `user: I'm bringing my sister's bike today. It's a racing bike. ##? A perfectly normal sentence.
call: remember {"fact": "Rides a racing bike"} ##! The fact is about somebody else :: It's the sister's bike. Now Noor's own bike has been overwritten in the memory.
result: Replaced: "Rides an electric city bike"
say: Fine, see you later!` },
  { id: 'c', t: 'Message in the evening', cause: 'old', run: `event: Memory: "Wants no messages after 18:00 (said, 2026-12-20)"
event: Import of the old customer file: "Reach best after 19:00 (2023)"
event: Memory updated: "Reach best after 19:00" ##! The older one has replaced the newer one :: The import ran later, but the fact in it is from 2023. What counts is when it was said, not when it was saved.
call: send_message {"customer": "C-1", "text": "Your bike is ready.", "at": "19:30"} ##? Follows from the memory.
user: I had asked you not to write in the evening!` }],
causes: { add: 'Only added, never replaced', who: 'About the wrong person', old: 'Old beats new', none: 'The model invented it' }
  });
})();
