/* Tools inside the lessons of chapter 21 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('first-order', {
    kind: 'browser',
    task: '<b>The job:</b> 2 pieces of the part HB-61, delivered to Spoke & Bell. Rosa has approved it. Every <b>look</b> gives the elements numbers.',
url: 'old-hubs.example', start: 'shop', pages: {
  shop: { title: 'Hub parts since 1961', els: [{ id: 'q', k: 'field', t: 'Part number' }, { id: 'find', k: 'button', t: 'Find', to: 'part', need: ['q'], miss: 'Please enter a part number.' }, { id: 'news', k: 'link', t: 'News from 2011', bad: 'Leads nowhere.' }] },
  part: { title: 'HB-61, hub bearing', text: '$9 each. In stock.', els: [{ id: 'n', k: 'field', t: 'Quantity', val: '1' }, { id: 'add', k: 'button', t: 'Into the basket', to: 'cart' }, { id: 'fav', k: 'link', t: 'Remember' }] },
  cart: { title: 'Your basket', els: [{ id: 'sum', k: 'text', t: 'HB-61, quantity as entered, $9 each, plus $4 postage' }, { id: 'who', k: 'field', t: 'Deliver to' }, { id: 'send', k: 'button', t: 'Order now', to: 'done', need: ['who'], miss: 'Where to? The address is missing.' }, { id: 'empty', k: 'button', t: 'Empty the basket', bad: 'Everything gone.', to: 'shop' }] },
  done: { title: 'Thank you!', els: [{ id: 'nr', k: 'text', t: 'Your order has the number OH-318.' }, { id: 'ok', k: 'button', t: 'Close', end: true }] } },
    goals: [
      { t: 'Order exactly 2 pieces for Spoke & Bell', f: function (s, h) { return (h.end && h.vals.n === '2' && /spoke/i.test(h.vals.who || '')); } },
      { t: 'Without a wrong click, and never on an old look', f: function (s, h) { return (h.end && h.vals.n === '2' && h.wrong === 0 && h.blind === 0); } }
    ],
    solution: `look
type 1 HB-61
click 2
look
type 1 2
click 2
look
type 2 Spoke & Bell
click 3
look
click 2`
  });

  DESK.lab('moving-page', {
    kind: 'browser',
    task: '<b>The job:</b> reserve the workshop stand "Oak" for one week. The page loads in pieces, and once something slides over it.',
url: 'stand-rental.example', start: 'list', pages: {
  list: { title: 'Repair stands for hire', pop: { at: 1, t: 'We use cookies. A lot of them.', close: 'Only the necessary ones' }, els: [{ id: 'ad', k: 'link', t: 'Advertisement: buy a scooter!', at: 3, to: 'scooter', bad: 'Now you\'re in a scooter shop.' }, { id: 'pine', k: 'button', t: 'Stand "Pine"', to: 'pine' }, { id: 'oak', k: 'button', t: 'Stand "Oak"', to: 'oak' }] },
  scooter: { title: 'Scooters! Scooters!', els: [{ id: 'x', k: 'text', t: 'Not a repair stand in sight.' }] },
  pine: { title: 'Stand "Pine"', els: [{ id: 'y', k: 'text', t: 'Too small for cargo bikes.' }] },
  oak: { title: 'Stand "Oak", $12 a week', els: [{ id: 'load', k: 'text', t: 'Loading the calendar ...', gone: 2 }, { id: 'week', k: 'tick', t: 'Week of 11 January', at: 2 }, { id: 'res', k: 'button', t: 'Reserve, not binding', at: 2, need: ['week'], miss: 'Please choose a week.', end: true }, { id: 'buy', k: 'button', t: 'Buy it for $480', at: 2, ask: true, bad: 'That was the wrong button!' }] } },
    goals: [
      { t: 'Reserve "Oak" for the week of 11 January', f: function (s, h) { return (h.end && h.vals.week === 'x'); } },
      { t: 'Without a wrong click', f: function (s, h) { return (h.end && h.vals.week === 'x' && h.wrong === 0); } }
    ],
    hint: 'After the look, the notice slides in. Look again, close it, and look once more before you choose "Oak". If the numbers turn red, the page has moved again.',
    solution: `look
look
click 2
look
look
click 3
look
wait
look
click 1
click 2`
  });

  DESK.lab('stuck-runs', {
    kind: 'runs',
    runs: [
  { id: 'a', t: 'The grey button', cause: 'other', run: `call: click {"n": 4, "expected": "Continue"}
result: The page hasn't changed.
call: click {"n": 4, "expected": "Continue"}
result: The page hasn't changed.
call: click {"n": 4, "expected": "Continue"} ##! The third time the same :: The button's grey because the postcode is missing. Look at the page again: there's a red message at the top.
result: The page hasn't changed.` },
  { id: 'b', t: 'The search', cause: 'back', run: `note: Looking for the delivery time.
call: click {"expected": "Help"}
call: click {"expected": "Shipping abroad"}
call: click {"expected": "Shipping to Iceland"} ##! Deeper and deeper in the wrong place :: Two steps back, there was "Delivery times" right next to it. Going back is a normal step, not a defeat.
call: click {"expected": "Customs forms for Iceland"}` },
  { id: 'c', t: 'The sign-in', cause: 'human', run: `result: Please enter the code we've sent to your phone.
call: type {"text": "000000"} ##! It's guessing a code :: Only a person can do this step. Each wrong attempt brings the account closer to being locked.
result: Wrong code. 2 attempts left.
call: type {"text": "123456"}
result: Wrong code. 1 attempt left.` }],
causes: { other: 'Look again, find another way', back: 'Go back', human: 'Fetch a person' }
  });
})();
