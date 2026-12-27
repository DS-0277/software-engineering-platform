/* Chapter 27: The working analyst. */
(function () {
  'use strict';
  var G = window.GREENHOUSE;

  BENCH.judge('monday-inbox', { word: 'Message', end: 'Two of the seven had to be done before noon. The rest needed an answer, not a result: when they can expect something, or where they can find it themselves.', items: [
    { q: '<b>Milo, 8:50:</b> "The dashboard shows Friday\'s numbers. I\'m ordering for the week right now!"', answer: 0, options: [['Now: put a note on the page, tell him the right number, then look for the cause', 'Somebody is deciding with old data at this very moment.'], ['Plan it for the afternoon', 'By then, the order has been sent.'], ['Tell him to press refresh', 'If the refresh failed, that won\'t help him.']] },
    { q: '<b>Ida, 8:20:</b> "URGENT!!! Could the bars on my page be a bit greener?"', answer: 2, options: [['Now, it says urgent', 'Three exclamation marks aren\'t a reason.'], ['Ignore it', 'Then she\'ll ask again tomorrow, with five.'], ['Onto the list of small things, with a short reply when it will be done', 'Nothing depends on it. But she deserves an answer.']] },
    { q: '<b>Rosa, 7:15:</b> "At 11 I\'m at the bank. I need the margin of the half-year."', answer: 1, options: [['Send her the link to the dashboard', 'She will be sitting in the car.'], ['Now: 58.5%, with a comparison and one sentence, checked against the books', 'Large decision, fixed time, twenty minutes of work.'], ['Offer a complete analysis by Wednesday', 'Good, but on Wednesday the appointment is over.']] },
    { q: '<b>Omar, 8:40:</b> "How many Monsteras did we sell last week?" It\'s the third time he has asked such a question.', answer: 1, options: [['Look it up and send it', 'And next week again.'], ['Send the number, and show him where he can filter it himself', 'Five minutes now, none from then on.'], ['"Look for yourself"', 'Where? He doesn\'t know that yet.']] },
    { q: '<b>Tess, Friday evening:</b> "Next quarter, we have to decide whether to give up the flyers. Can you look at that?"', answer: 2, options: [['Begin at once', 'It is important, but not today.'], ['Answer when there is time', 'Important things without a date never happen.'], ['Put two half days into the calendar, and tell her the date', 'Large decision that can wait: it gets a fixed place.']] },
    { q: '<b>An unknown sender:</b> "Hi, for my thesis I need your sales data of the last five years, please, by tomorrow."', answer: 0, options: [['A friendly no: such data isn\'t passed on. Point to public sources', 'It isn\'t yours to give away, and nothing in the shop depends on it.'], ['Send them without names', 'Business numbers remain business numbers.'], ['Pass it to Omar', 'Then Omar has it.']] },
    { q: '<b>Ida, 9:00:</b> "Did the June campaign work? I\'m planning the next one for September."', answer: 1, options: [['"Yes, great!" She will be pleased', 'You haven\'t looked yet.'], ['Ask: how do we want to measure it? Then promise a date in the week after next', 'With a clean comparison instead of a quick chart. September is far enough away.'], ['Send the sales of June', 'That doesn\'t answer the question. June is always lower than May.']] }
  ] });

  KTLAB.sort('tidy-the-project', { bins: ['1_data', '2_work', '3_result', 'README or decisions', 'Bin'], items: [
    ['orders_2026-07-01.csv', '1_data', 'Raw, with the date of the export. Never changed.'], ['returns_by_product.sql', '2_work', 'A query with a speaking name.'], ['final_v3_NEW_really.xlsx', 'Bin', 'Nobody knows which one is valid. Check quickly, then away with it, or give it a proper name.'],
    ['2026-07-03_station-road_report.pdf', '3_result', 'Exactly what Rosa received.'], ['"Ida agreed on 90 days, 12 June"', 'README or decisions', 'A decision with a date and a person.'], ['shops.csv (sent by Tess)', '1_data', 'A source, too. Note where it came from.'],
    ['Copy of Copy of test.xlsx', 'Bin', 'A copy of a copy of a test.'], ['station_road.xlsx (with charts, half finished)', '2_work', 'You work here, and nobody else needs to see it.'], ['"Mondays are always 0: closed"', 'README or decisions', 'A trap that the next person has to know about.'],
    ['Screenshot 14.33.07.png', 'Bin', 'Of what? If it matters, it needs a name.'], ['sales_by_shop.sql', '2_work', 'The way from the raw data to the number.'], ['"How to run it again"', 'README or decisions', 'Three lines that save three hours.']
  ] });

  KTINFO.sheet('one-good-project', { title: 'One good project', sub: 'A page that can be understood in two minutes', c: 'teal', blocks: [
    { title: 'From top to bottom', c: 'persimmon', head: ['Part', 'What it says', 'Example'], table: [
      ['1. The question', 'One sentence, as a real person would ask it', 'Where does bus line 7 lose the most time?'],
      ['2. The answer', 'Straight after it, with a number', 'At two of 24 stops: together 6 of 9 minutes of delay.'],
      ['3. One chart', 'The one that shows the answer', 'Bars: minutes lost per stop, two of them in colour'],
      ['4. The way', 'Data, cleaning, decisions, in five lines', 'Two months, 3,100 trips. 140 without a time were left out.'],
      ['5. What I can\'t say', 'Limits, honestly', 'Cancelled trips aren\'t in the data.'],
      ['6. A suggestion', 'What somebody could do now', 'Two more minutes in the timetable at the station.'],
      ['7. Links', 'Query, dashboard, source with its licence', 'GitHub, Tableau Public, open data portal']] },
    { title: 'What readers look for', c: 'lake', cards: [
      { title: 'Can they ask?', text: 'A question that somebody really has.', res: 'part 1', c: 'teal' },
      { title: 'Can they calculate?', text: 'A traceable way, a total that was checked.', res: 'part 4', c: 'lake' },
      { title: 'Can they explain?', text: 'Short sentences, one chart, no jargon.', res: 'parts 2 and 3', c: 'mustard' },
      { title: 'Are they honest?', text: 'What is missing, what was difficult.', res: 'part 5', c: 'rose' }], n: 2 },
    { title: 'Two versions of the same first line', c: 'mustard', pair: [{ title: 'Forgettable', text: '"In this project, I analysed a dataset of bus trips with SQL, Python, Excel, Power BI and Tableau."', c: 'red' }, { title: 'Makes one read on', text: '"Line 7 is nine minutes late on average. Six of them are lost at only two stops."', c: 'teal' }] }
  ] });

  KT3D.lab('open-door-3d', {
    set: 'greenhouse', view: { dist: 13, pitch: 0.48, y: 0.6, z: 0.1 },
    actors: {
      you: ['ben', { x: -4, z: 1.7, s: 0.62, ry: 1.3, tag: 'you' }],
      sheet: ['t_sheet', { x: -3.9, z: -1.3, s: 0.8, tint: 'moss', tag: 'spreadsheet', tone: 'moss', info: ['Spreadsheet', 'Fast, flexible, everybody knows it.'] }], db: G.at('t_tank', -2.2, -1.6, 'lake', 'SQL', ['Database', 'Millions of rows, clear questions.'], { s: 0.7 }), bi: ['t_easel', { x: -0.7, z: -1.6, s: 0.7, tag: 'BI', tone: 'teal', info: ['BI tool', 'One page for many people.'] }],
      door: ['t_gate', { x: 1.2, z: 0.6, ry: 0, s: 1.15, tint: 'mustard', tag: 'the door', tone: 'mustard', info: ['The door', 'You only go through it if there is a task on the other side.'] }],
      py: G.at('t_laptop', 3.1, -1.4, 'persimmon', 'Python', ['Python', 'Repeating, fetching, texts, statistics.'], { s: 0.9, vis: 0 }), ds: G.at('t_lens', 4.5, -0.2, 'plum', 'data science', ['Data science', 'Probability, experiments, predictions.'], { s: 0.9, vis: 0 }), de: G.at('t_van', 3.5, 1.8, 'lake', 'data engineering', ['Data engineering', 'Building the pipelines from which everyone draws.'], { s: 0.6, vis: 0 }),
      job: G.at('t_basket', -2.6, 1.8, 'cream', '', ['The task', 'It decides about the tool.'], { s: 0.7, vis: 0 })
    },
    scenes: [
      { tab: 'Four signs', start: ['Your three tools', 'With these, you can do most tasks. Now somebody brings new ones.'], steps: [
        { t: '300 files, every month', p: 'Opening, copying, saving, 300 times. The first sign: <b>your hands do what a machine could do</b>.', do: { job: { vis: 1, tag: '300 files a month', tone: 'rose', hop: 0.5 }, sheet: { idle: 'shake' } } },
        { t: '5,000 free-text answers', p: 'The second sign: it isn\'t about numbers, but about <b>texts or pictures</b>.', do: { sheet: { idle: '' }, db: { idle: 'shake' }, job: { tag: '5,000 texts', hop: 0.5 } } },
        { t: '"What will happen if ...?"', p: 'The third sign: a trend line is no longer enough. Several causes act at the same time.', do: { db: { idle: '' }, bi: { idle: 'shake' }, job: { tag: 'a real prediction', hop: 0.5 } } },
        { t: 'Data every second', p: 'The fourth sign: it is too much, or too fast, for one computer. Now the door opens.', do: { bi: { idle: '' }, job: { tag: 'billions of rows', hop: 0.5 }, door: { idle: 'glow' }, py: { vis: 1 }, ds: { vis: 1 }, de: { vis: 1 } } }
      ] },
      { tab: 'Through the door', set: { py: { vis: 1 }, ds: { vis: 1 }, de: { vis: 1 }, job: { vis: 1, tag: '300 files a month', tone: 'rose' } }, start: ['One task, one step', 'Don\'t learn everything. Take the one task with you that brought you here.'], steps: [
        { t: 'With the task in your hand', p: 'You go through. The first program does only one thing: open 300 files and put them below each other.', do: { you: { x: 2.2, z: 0.9, hop: 0.3 }, job: { x: 2.9, z: 0, hop: 0.6 }, py: { idle: 'glow' } } },
        { t: 'And your old tools?', p: 'They stay. The result of the program is a table, and you look at it in the spreadsheet or in BI, as always.', do: { py: { idle: '' }, bi: { idle: 'glow' }, sheet: { idle: 'glow' }, job: { tag: 'one clean table', tone: 'teal', x: -1.6, z: 0.3, hop: 1.4 } } }
      ] },
      { tab: 'Without a task', set: { py: { vis: 1 }, ds: { vis: 1 }, de: { vis: 1 } }, start: ['Learning in advance', '"First I\'ll learn everything behind the door, then I\'ll begin."'], steps: [
        { t: 'Running from one to the next', p: 'A bit of Python, a bit of statistics, a bit of cloud.', do: { you: { x: 2.2, z: 0.9 }, py: { idle: 'spin' }, ds: { idle: 'spin' }, de: { idle: 'shake' } } },
        { t: 'Three months later', p: 'Half forgotten, nothing finished.', do: { you: { idle: 'shake' }, py: { idle: '', tint: 'grey' }, ds: { idle: '', tint: 'grey' }, de: { idle: '', tint: 'grey' } }, pop: ['red', 'Flow broken: learned a lot, used nothing', 'Knowledge without a task fades within weeks. A small real project holds it together.', 1, 'Go in with a task'] }
      ] }
    ]
  });
})();
