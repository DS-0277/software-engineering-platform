window.LESSONS.push({
  id: 'question-to-decision',
  title: 'From a question to a decision',
  summary: 'What analysis is for, and the six steps that every good analysis goes through.',
  sections: [
    {
      heading: 'Numbers are not the goal',
      html: `
<p>A plant shop writes down every sale. After two years it owns 31,000 lines of data and still can't say why May was better than March. <b>Data</b> is what was recorded. <b>Analysis</b> is the work that turns it into an answer somebody can act on.</p>
<p>The last part matters most. Imagine two sentences in a meeting:</p>
<ul><li>"Station Road sold for $2,028 in March."</li><li>"Station Road lost about a third of its spring sales when the road in front of it was closed. The road opens again on 22 May. Let's not close the shop, let's put its orders online until then."</li></ul>
<p>The first is a number. The second is an analysis: it compares, it explains, and it ends in something to do.</p>
`
    },
    {
      heading: 'The six steps',
      html: `
<p>Every analysis in this course follows the same path. Real work jumps back and forth between the steps, but none of them can be left out.</p>
<ol><li><b>Ask.</b> What exactly do we want to know, and who will decide what with the answer?</li><li><b>Get the data.</b> Where is it, what does one row stand for, and what is missing?</li><li><b>Clean it.</b> Names spelled in five ways, dates that are texts, orders that appear twice.</li><li><b>Explore and calculate.</b> Group, compare, look for a reason, test the reason.</li><li><b>Show it.</b> One clear chart or table, not twelve.</li><li><b>Decide and follow up.</b> Recommend something. Later, check whether it worked.</li></ol>
<p>Beginners spend their time on step 4, because that is where the tools are. Experienced analysts spend it on steps 1 and 3, because that is where wrong answers come from.</p>
`
    },
    {
      heading: 'What makes an answer good',
      html: `
<p>An answer can be exact and still useless. Before you send one, ask four things:</p>
<div class="tbl"><table><tr><th>Question</th><th>A weak answer</th><th>A good answer</th></tr><tr><td>Is it right?</td><td>Nobody checked the total</td><td>It matches the books, or says why it doesn't</td></tr><tr><td>Is it about the question?</td><td>"Here are all sales by day"</td><td>"Sales fell in one shop only"</td></tr><tr><td>Is it honest?</td><td>"The road works cost us $6,000"</td><td>"Between $5,000 and $7,000, if the spring had been like last year's"</td></tr><tr><td>Can somebody act on it?</td><td>"Interesting, isn't it?"</td><td>"Move the orders online until 22 May"</td></tr></table></div>
`,
      tip: 'Write the last sentence of your report first, with a gap where the number goes: "We should ... because ... fell by ___." If you can\'t write it, you don\'t know the question yet.'
    }
  ],
  exercises: [
    {
      id: 'question-to-decision-1',
      title: 'Put the steps in order',
      instructions: `<p>Omar buys the plants for Fern & Field. He asks: "Do we throw away too many ferns?" These are the steps of the analysis, in the wrong order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask Omar what he would change if the answer were yes, and what "too many" means to him', 'Find the stock list and the list of thrown-away plants, and see what one row stands for', 'Remove rows that were entered twice, and give the ferns one name', 'Work out the share that was thrown away, per month and per shop', 'Draw one chart: the share per month, with the shop that stands out in colour', 'Suggest smaller deliveries for that shop, and look at the share again after two months'],
      explain: 'The order can bend. If the cleaning shows that half of the list is missing, you go back to the question.'
    },
    {
      id: 'question-to-decision-2',
      title: 'Which answer helps most?',
      instructions: `<p>Rosa, who owns the company, asks: "Should we open longer on Saturdays?" Four people send an answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"On Saturdays the last hour sells as much as the best hour on a Tuesday, and people still wait at the door. Try one more hour at Harbour Street for six weeks. It pays off from $140 a day."', why: 'It answers the question, gives the reason, limits the risk, and says when it has worked.' },
      { text: '"We need more data before we can say anything."', why: 'Sometimes true. Here it is a way of not answering, because a small test would bring that data.' },
      { text: 'A table with the sales of every hour of the last two years', why: 'Everything is in there, and Rosa has to do the analysis herself.' },
      { text: '"Saturdays are our best day. 21% of our sales are made on Saturdays."', why: 'True and interesting, but it says nothing about the hours after closing.' }
    ],
      answer: 0,
      explain: 'A useful answer contains a decision, a reason and a way to notice that you were wrong.'
    }
  ],
  quiz: [
    { q: 'What turns a number into an analysis?', options: ['More decimal places', 'A comparison, an explanation and something to decide', 'A chart with several colours', 'A larger table'], answer: 1, explain: '"$2,028" alone says nothing. Compared with last year, with a reason and a suggestion, it becomes useful.' },
    { q: 'You have two days for an analysis. Where do wrong answers most often come from?', options: ['Slow computers', 'Charts in the wrong colour', 'An unclear question and data that nobody cleaned', 'Formulas that are too long'], answer: 2, explain: 'A perfect calculation on the wrong question, or on doubled rows, is still wrong.' },
    { q: 'Why does the last step say "follow up"?', options: ['To write a longer report', 'To learn whether the decision really had the effect you promised', 'Because the data must be deleted afterwards', 'To find new colleagues'], answer: 1, explain: 'Without looking back you never learn which of your explanations were right.' }
  ],
  project:
  {
    id: 'question-to-decision-p',
    title: 'Plan your first analysis',
    instructions: `<p>Tess does the books at Fern & Field. She writes to you: "Online is growing nicely, but the parcels cost us a lot. Is online still worth it?"</p>
<p>You don't need any numbers yet. Plan the analysis: what would you ask, what data would you need, and what might come out of it?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What do you ask Tess before you start?', placeholder: 'What will be decided, and by when? What does "worth it" mean?', rows: 4 }, { label: '2. Which data do you need, and what could be wrong with it?', placeholder: 'Sales, costs, parcels ...', rows: 4 }, { label: '3. Which comparison would answer the question?', placeholder: 'Online compared with ...', rows: 4 }, { label: '4. Write the last sentence of your report, with a gap for the number', placeholder: 'We should ... because ...', rows: 4 }],
    checklist: ['I asked what will be decided with the answer', 'I said what "worth it" means, in money or in something else', 'I named the cost of the parcels as data I need', 'I compare online with something, not only look at it alone', 'My last sentence contains a decision'],
    model: `<p><b>1. Questions for Tess.</b> What would you change if online weren't worth it: the price of a parcel, the smallest order, or the whole shop? By when do you need to know? Does "worth it" mean profit after all costs, or are new customers worth something too?</p>
<p><b>2. Data.</b> The sales per order, what the plants cost us, the price of each parcel, and the working hours for packing. The last two may only exist on paper or in the bills of the parcel company. Orders that came back must not count as sold.</p>
<p><b>3. Comparison.</b> What is left of every $100 of sales after all costs, online and in the shops. And for small and large online orders separately, because one parcel costs nearly the same whatever is in it.</p>
<p><b>4. Last sentence.</b> "We should ask for a parcel fee below $__, because orders under this amount lose $__ each."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
