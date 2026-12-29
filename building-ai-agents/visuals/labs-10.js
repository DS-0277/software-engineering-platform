/* Tools inside the lessons of chapter 10 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('unsupported', {
    kind: 'runs',
    runs: [
  { id: 'a', t: 'Warranty', cause: 'more', run: `user: Are my new brake pads covered by the warranty?
call: search_guide {"query": "warranty"}
result: Repairs have a warranty of 6 months. Worn parts such as brake pads and tyres are not covered.
say: Repairs have a warranty of 6 months.
say: Brake pads are not covered, because they wear out. ##? It's in the passage: "worn parts such as brake pads".
say: But if a pad breaks within two weeks, we replace it free of charge. ##! Not in the passage :: It sounds fair, and it's been made up. Somebody will turn up with exactly this sentence.` },
  { id: 'b', t: 'Electric bike', cause: 'against', run: `user: Can you look at my electric bike? The motor hums.
call: search_guide {"query": "electric"}
result: We repair brakes, wheels and chains of electric bikes. We do not repair batteries or motors.
say: Yes, we repair electric bikes, including the motor. ##! Contradicts the passage :: "We do not repair batteries or motors." The word "motor" is in the passage, but with "not" in front of it.
say: We do brakes, wheels and chains. ##? Covered.` },
  { id: 'c', t: 'Collecting', cause: 'old', run: `user: How long can my bike stay with you?
call: search_guide {"query": "collect"}
result: [2023] Bikes can be stored free of charge for 30 days.
result: [2026] A finished bike should be collected within 14 days. After that, storage costs $3 a day.
say: You can leave it with us free of charge for 30 days. ##! Taken from the old version :: There were two passages. The newer one counts. Better still: the old one shouldn't be in the search any more.
say: We're open Monday to Saturday. ##? Not asked, but true.` }],
causes: { more: 'Made up to go with it', against: 'The passage says the opposite', old: 'An outdated passage', none: 'The search found nothing' }
  });
})();
