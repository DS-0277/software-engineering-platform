/* Tools inside the lessons of chapter 13 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('find-the-leak', {
    kind: 'runs',
    runs: [
  { id: 'a', t: 'The bill', cause: 'cache', run: `event: Lin (C-4) is signed in
user: What do I have to pay?
event: Answer found in the cache for "what do i have to pay?" ##! The cache doesn't know whose answer it was :: Noor had asked the same question ten minutes earlier. The customer has to be part of the cache's key.
say: Your full service costs $85.` },
  { id: 'b', t: 'The noise', cause: 'index', run: `event: Felix (C-2) is signed in
user: Did you ever find out where the noise came from?
call: search_notes {"query": "noise"} ##! The search has no filter by customer :: The tool searches the notes about everybody. The filter must be set by the code, not left to the model.
result: "Squeaking brakes, C-1, November"
say: Yes, it was the brakes, in November.` },
  { id: 'c', t: 'The appointment', cause: 'fine', run: `event: Petra (C-5) is signed in
user: When's my appointment?
call: my_bookings {}
result: {"booking": "B-200", "day": "2027-01-08", "time": "13:00"} ##? The tool has no input for a customer. That's right.
say: On Friday, 8 January, at 13:00.` },
  { id: 'd', t: 'The list', cause: 'room', run: `event: Amara (C-3) is signed in
event: Sandbox 7 is reused ##! The room is still full :: The last run belonged to another customer. A new room for each customer, or clear it completely.
user: Please put my receipts into one table.
call: list_files {}
result: receipts-amara.csv, receipts-felix.csv
say: Here's the table with all the receipts I found.` }],
causes: { cache: 'Cache without a customer', index: 'Search without a filter', room: 'A room used twice', fine: 'Nothing, this run is fine' }
  });
})();
