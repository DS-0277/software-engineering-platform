window.LESSONS.push({
  id: 'dates-intl',
  title: 'Dates, Times & Formatting',
  summary: 'Work with dates safely, and show numbers, money and dates the way people expect.',
  sections: [
    {
      heading: 'The Date object',
      html: `
        <p>A <code>Date</code> stores a single moment in time, as the number of <b>milliseconds</b> since 1 January 1970 (UTC). You can make one in a few ways:</p>
        <ul>
          <li><code>new Date()</code>: right now</li>
          <li><code>new Date("2026-11-13T10:30:00Z")</code>: from an ISO text (the <code>Z</code> means UTC)</li>
          <li><code>new Date(2026, 10, 13)</code>: year, <b>month (0 to 11!)</b>, day, in the <b>local</b> time zone</li>
          <li><code>new Date(Date.UTC(2026, 10, 13))</code>: the same but in UTC</li>
        </ul>
        <p>The month starting at 0 (January is 0, December is 11) catches everyone out.</p>`,
      examples: [
        {
          code: `const d = new Date(Date.UTC(2026, 10, 13, 10, 30));   // month 10 = November

console.log(d.toISOString());      // "2026-11-13T10:30:00.000Z"
console.log(d.getTime());          // milliseconds since 1970
console.log(d.getUTCFullYear());   // 2026
console.log(d.getUTCMonth());      // 10 (November!)
console.log(d.getUTCDate());       // 13
console.log(d.getUTCDay());        // 5 (0 = Sunday, 5 = Friday)`
        }
      ]
    },
    {
      heading: 'Doing math with dates',
      html: `
        <p>Dates turn into numbers (milliseconds) when you subtract them, which makes "how long between?" easy. To move a date, use the <b>setters</b> (they handle overflow for you: day 32 becomes the next month).</p>`,
      examples: [
        {
          code: `const start = new Date("2026-11-13T00:00:00Z");
const end = new Date("2026-12-25T00:00:00Z");

const MS_PER_DAY = 24 * 60 * 60 * 1000;
console.log((end - start) / MS_PER_DAY);   // 42 days

const later = new Date(start);             // copy first!
later.setUTCDate(later.getUTCDate() + 30);
console.log(later.toISOString());          // 2026-12-13...
console.log(start.toISOString());          // unchanged`
        }
      ],
      tip: 'A <code>Date</code> is <b>mutable</b>: setters change it. Always copy with <code>new Date(old)</code> before changing.'
    },
    {
      heading: 'Time zones and a golden rule',
      html: `
        <p>The same moment shows as different clock times around the world. The golden rules:</p>
        <ul>
          <li><b>Store and send</b> moments in <b>UTC</b> (ISO text ending in <code>Z</code>).</li>
          <li><b>Convert to local time</b> only when showing it to a person.</li>
          <li>Never parse unusual date texts like <code>"11/12/2026"</code>: is that November or December?</li>
        </ul>
        <p>For harder date work (recurring events, time zones) many teams use a small library such as <code>date-fns</code>. A new built-in called <code>Temporal</code> is arriving in browsers to fix the Date problems.</p>`,
      examples: [
        {
          code: `const moment = new Date("2026-11-13T15:00:00Z");

const show = (zone) =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: zone, hour: "numeric", minute: "2-digit", hour12: true
  }).format(moment);

console.log("London:  ", show("Europe/London"));
console.log("New York:", show("America/New_York"));
console.log("Tokyo:   ", show("Asia/Tokyo"));`
        }
      ]
    },
    {
      heading: 'Intl: formatting for people',
      html: `
        <p>The built-in <code>Intl</code> tools format numbers, money, dates and lists for any language and country, so you do not have to write the rules yourself.</p>
        <ul>
          <li><code>Intl.NumberFormat</code>: numbers, percentages, currency, compact numbers</li>
          <li><code>Intl.DateTimeFormat</code>: dates and times</li>
          <li><code>Intl.RelativeTimeFormat</code>: "in 3 days", "yesterday"</li>
          <li><code>Intl.ListFormat</code> and <code>Intl.PluralRules</code></li>
        </ul>`,
      examples: [
        {
          code: `const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
console.log(money.format(1234.5));            // $1,234.50

console.log(new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(1234.5));
console.log(new Intl.NumberFormat("en-US", { style: "percent" }).format(0.256));
console.log(new Intl.NumberFormat("en-US", { notation: "compact" }).format(1500000));

const when = new Date("2026-11-13T10:30:00Z");
console.log(new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(when));

console.log(new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(-1, "day"));
console.log(new Intl.ListFormat("en", { type: "conjunction" }).format(["a", "b", "c"]));`
        }
      ]
    },
    {
      heading: 'Quick wins: toLocale methods and sorting text',
      html: `
        <p><code>number.toLocaleString("en-US")</code>, <code>date.toLocaleDateString(...)</code> and <code>string.localeCompare(other)</code> use the same engine. <code>localeCompare</code> is the right way to sort text with accents and mixed capitals.</p>`,
      examples: [
        {
          code: `console.log((1234567.891).toLocaleString("en-US"));
console.log(["b", "a", "C", "A"].sort());                          // capitals first!
console.log(["b", "a", "C", "A"].sort((x, y) => x.localeCompare(y)));
console.log(["é", "e", "z", "a"].sort((x, y) => x.localeCompare(y)));`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'di-days',
      title: 'Days between',
      instructions: `<p>Finish <code>daysBetween(a, b)</code>. Both are ISO date texts such as <code>"2026-11-13"</code>. Return the number of whole days from <code>a</code> to <code>b</code> (negative if <code>b</code> is earlier). Subtract the dates and divide by the milliseconds in a day.</p>`,
      starter: `function daysBetween(a, b) {

}`,
      hint: 'const MS = 24 * 60 * 60 * 1000; return Math.round((new Date(b) - new Date(a)) / MS);',
      solution: `function daysBetween(a, b) {
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  return Math.round((new Date(b) - new Date(a)) / MS_PER_DAY);
}`,
      tests: `
        test('same day', () => assertEqual(daysBetween('2026-11-13', '2026-11-13'), 0));
        test('42 days', () => assertEqual(daysBetween('2026-11-13', '2026-12-25'), 42));
        test('negative when going back', () => assertEqual(daysBetween('2026-03-01', '2026-02-01'), -28));
        test('across a leap day', () => assertEqual(daysBetween('2024-02-28', '2024-03-01'), 2));
      `
    },
    {
      id: 'di-add',
      title: 'Add days',
      instructions: `<p>Finish <code>addDays(isoDate, n)</code>. Given an ISO date text like <code>"2026-11-28"</code>, return a <b>new ISO date text</b> (only the date part, <code>YYYY-MM-DD</code>) that is <code>n</code> days later. Use the UTC methods so the time zone does not matter. Do not change the input.</p>`,
      starter: `function addDays(isoDate, n) {

}`,
      hint: 'const d = new Date(isoDate + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);',
      solution: `function addDays(isoDate, n) {
  const d = new Date(isoDate + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}`,
      tests: `
        test('adds days', () => assertEqual(addDays('2026-11-13', 5), '2026-11-18'));
        test('rolls into the next month', () => assertEqual(addDays('2026-11-28', 5), '2026-12-03'));
        test('rolls into the next year', () => assertEqual(addDays('2026-12-30', 3), '2027-01-02'));
        test('negative days', () => assertEqual(addDays('2026-03-01', -1), '2026-02-28'));
        test('leap year', () => assertEqual(addDays('2024-02-28', 1), '2024-02-29'));
      `
    },
    {
      id: 'di-money',
      title: 'Format money',
      instructions: `<p>Finish <code>formatMoney(amount, currency)</code>. Use <code>Intl.NumberFormat</code> with the <code>"en-US"</code> locale and <code>style: "currency"</code> to return text like <code>"$1,234.50"</code>. The currency code (such as <code>"USD"</code> or <code>"EUR"</code>) comes from the argument.</p>`,
      starter: `function formatMoney(amount, currency) {

}`,
      hint: 'return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);',
      solution: `function formatMoney(amount, currency) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}`,
      tests: `
        test('dollars', () => assertEqual(formatMoney(1234.5, 'USD'), '$1,234.50'));
        test('zero', () => assertEqual(formatMoney(0, 'USD'), '$0.00'));
        test('euros', () => assertEqual(formatMoney(10, 'EUR'), '€10.00'));
        test('uses Intl', () => assert(source.includes('Intl.NumberFormat') || source.includes('toLocaleString'), 'Use Intl.NumberFormat.'));
      `
    },
    {
      id: 'di-weekday',
      title: 'Day of the week',
      instructions: `<p>Finish <code>weekdayName(isoDate)</code>. Return the English weekday name (<code>"Monday"</code>, <code>"Tuesday"</code>...) of an ISO date like <code>"2026-11-13"</code>. Use <code>getUTCDay()</code> (0 is Sunday) with an array of names.</p>`,
      starter: `function weekdayName(isoDate) {

}`,
      hint: 'const names = ["Sunday", "Monday", ...]; return names[new Date(isoDate + "T00:00:00Z").getUTCDay()];',
      solution: `function weekdayName(isoDate) {
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return names[new Date(isoDate + "T00:00:00Z").getUTCDay()];
}`,
      tests: `
        test('2026-11-13 is a Friday', () => assertEqual(weekdayName('2026-11-13'), 'Friday'));
        test('2000-01-01 was a Saturday', () => assertEqual(weekdayName('2000-01-01'), 'Saturday'));
        test('1970-01-01 was a Thursday', () => assertEqual(weekdayName('1970-01-01'), 'Thursday'));
        test('2024-02-29 was a Thursday', () => assertEqual(weekdayName('2024-02-29'), 'Thursday'));
      `
    }
  ],
  mistakes: [
    'Forgetting that months start at 0: <code>new Date(2026, 11, 1)</code> is <b>December</b>.',
    'Changing a date with a setter without copying it first, so the original date changes too.',
    'Mixing local and UTC methods (<code>getDate</code> vs <code>getUTCDate</code>), which gives answers that differ by time zone.',
    'Parsing non-standard texts such as <code>"11/12/2026"</code>. Use ISO format.'
  ],
  recap: [
    'A <code>Date</code> is a moment in ms since 1970. Months count from 0. Subtracting dates gives milliseconds.',
    'Store in UTC (<code>toISOString()</code>), convert for display. Copy before using setters.',
    '<code>Intl.NumberFormat</code>, <code>Intl.DateTimeFormat</code>, <code>RelativeTimeFormat</code>, <code>ListFormat</code> format things for any language. <code>localeCompare</code> sorts text properly.'
  ],
  quiz: [
    {
      q: 'Which month is <code>new Date(2026, 0, 15)</code> in?',
      options: ['December 2025', 'January 2026', 'February 2026', 'It is invalid'],
      answer: 1,
      explain: 'Month numbers start at 0, so 0 is January.'
    },
    {
      q: 'What does <code>new Date("2026-03-02") - new Date("2026-03-01")</code> give?',
      options: ['1', '86400000', '"1 day"', 'A Date'],
      answer: 1,
      explain: 'Subtracting dates gives milliseconds. One day is 24 * 60 * 60 * 1000 = 86,400,000.'
    },
    {
      q: 'What is the best way to store a moment in time?',
      options: ['A local time text like "3pm"', 'An ISO text in UTC (ending with Z)', 'A text like "11/12/26"', 'A local Date object'],
      answer: 1,
      explain: 'UTC ISO text is unambiguous. Convert it to local time only when you show it to people.'
    },
    {
      q: 'Which tool formats a number as money?',
      options: ['Math.currency', 'Intl.NumberFormat with style "currency"', 'String.money', 'Date.format'],
      answer: 1,
      explain: 'Intl.NumberFormat handles symbols, separators and decimals for each locale.'
    }
  ],
  project: {
    id: 'dates-intl-project',
    title: 'Project: Event planner helpers',
    instructions: `<p>Build the date logic for a small event planner. Dates are ISO texts like <code>"2026-11-13"</code>. Use UTC methods throughout so the answers do not depend on your time zone.</p>
      <ol>
        <li><code>isWeekend(isoDate)</code>: true for Saturday or Sunday.</li>
        <li><code>nextWeekday(isoDate)</code>: the next date (after the given one) that is Monday to Friday, as ISO text.</li>
        <li><code>daysUntil(from, to)</code>: whole days from one date to another.</li>
        <li><code>describeEvent({ title, date, price }, today)</code>: returns text like <code>"Party on November 20, 2026 (in 7 days) - $15.00"</code>. Use <code>Intl.DateTimeFormat</code> (en-US, <code>dateStyle: "long"</code>, <code>timeZone: "UTC"</code>) for the date, and <code>Intl.NumberFormat</code> for the price. For 1 day say <code>"in 1 day"</code>, for 0 say <code>"today"</code>, for negative say <code>"N days ago"</code> (use <code>"1 day ago"</code> for -1).</li>
        <li><code>sortEvents(events)</code>: a new array sorted by date, earliest first (ties by title with <code>localeCompare</code>).</li>
      </ol>`,
    starter: `function isWeekend(isoDate) {

}

function nextWeekday(isoDate) {

}

function daysUntil(from, to) {

}

function describeEvent(event, today) {

}

function sortEvents(events) {

}`,
    hint: 'Make small helpers first: parse(iso) => new Date(iso + "T00:00:00Z"). nextWeekday: loop adding 1 day until isWeekend is false. sortEvents: events.slice().sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title)) (ISO dates sort correctly as text).',
    solution: `const parse = (iso) => new Date(iso + "T00:00:00Z");

function isWeekend(isoDate) {
  const day = parse(isoDate).getUTCDay();
  return day === 0 || day === 6;
}

function nextWeekday(isoDate) {
  const d = parse(isoDate);
  do {
    d.setUTCDate(d.getUTCDate() + 1);
  } while (d.getUTCDay() === 0 || d.getUTCDay() === 6);
  return d.toISOString().slice(0, 10);
}

function daysUntil(from, to) {
  return Math.round((parse(to) - parse(from)) / (24 * 60 * 60 * 1000));
}

function describeEvent({ title, date, price }, today) {
  const dateText = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(parse(date));
  const priceText = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price);
  const days = daysUntil(today, date);
  let when;
  if (days === 0) when = "today";
  else if (days > 0) when = "in " + days + (days === 1 ? " day" : " days");
  else when = Math.abs(days) + (days === -1 ? " day ago" : " days ago");
  return title + " on " + dateText + " (" + when + ") - " + priceText;
}

function sortEvents(events) {
  return events.slice().sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}`,
    tests: `
      test('isWeekend on a Saturday', () => assertEqual(isWeekend('2026-11-14'), true));
      test('isWeekend on a Sunday', () => assertEqual(isWeekend('2026-11-15'), true));
      test('isWeekend on a Friday', () => assertEqual(isWeekend('2026-11-13'), false));
      test('nextWeekday from a Monday', () => assertEqual(nextWeekday('2026-11-09'), '2026-11-10'));
      test('nextWeekday from a Friday skips the weekend', () => assertEqual(nextWeekday('2026-11-13'), '2026-11-16'));
      test('nextWeekday from a Saturday', () => assertEqual(nextWeekday('2026-11-14'), '2026-11-16'));
      test('nextWeekday over a month end', () => assertEqual(nextWeekday('2026-10-30'), '2026-11-02'));
      test('daysUntil', () => assertEqual(daysUntil('2026-11-13', '2026-11-20'), 7));
      test('daysUntil negative', () => assertEqual(daysUntil('2026-11-20', '2026-11-13'), -7));
      test('describeEvent in the future', () => assertEqual(describeEvent({ title: 'Party', date: '2026-11-20', price: 15 }, '2026-11-13'), 'Party on November 20, 2026 (in 7 days) - $15.00'));
      test('describeEvent tomorrow', () => assertEqual(describeEvent({ title: 'Talk', date: '2026-11-14', price: 0 }, '2026-11-13'), 'Talk on November 14, 2026 (in 1 day) - $0.00'));
      test('describeEvent today', () => assertEqual(describeEvent({ title: 'Lunch', date: '2026-11-13', price: 8.5 }, '2026-11-13'), 'Lunch on November 13, 2026 (today) - $8.50'));
      test('describeEvent in the past', () => assertEqual(describeEvent({ title: 'Old', date: '2026-11-10', price: 1000 }, '2026-11-13'), 'Old on November 10, 2026 (3 days ago) - $1,000.00'));
      test('describeEvent yesterday', () => assertEqual(describeEvent({ title: 'Old', date: '2026-11-12', price: 1 }, '2026-11-13').includes('1 day ago'), true));
      test('sortEvents', () => assertEqual(sortEvents([{ title: 'B', date: '2026-12-01' }, { title: 'A', date: '2026-12-01' }, { title: 'Z', date: '2026-11-01' }]).map((e) => e.title), ['Z', 'A', 'B']));
      test('sortEvents does not change the original', () => { const e = [{ title: 'B', date: '2026-12-01' }, { title: 'A', date: '2026-11-01' }]; sortEvents(e); assertEqual(e[0].title, 'B'); });
    `,
    stretch: [
      'Add <code>weekdaysBetween(from, to)</code> that counts only Monday to Friday.',
      'Use <code>Intl.RelativeTimeFormat</code> to produce the "in 3 days" text instead of building it yourself.'
    ]
  }
});
