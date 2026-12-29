/*
 * A small law library for the legal project in chapter 6 (lessons 6.7 and 6.8).
 *
 * The country (Elmara), its three Acts and every article are invented for this course.
 * It adds these to the AI object from 00-ai-kit.js, on the page and in learner code:
 *   AI.lawFiles            the raw source files: { 'tenancies.md': '...', ... }
 *   AI.laws                the same files already split, one record per version of an article:
 *                          { id, law, code, part, title, text, from, to, note, refs }
 *                          `to` is null while the version is in force; refs are ids of articles it mentions
 *   AI.embedLaw(text)      a 16-number embedding that knows words about homes, work and shopping
 *   AI.lawSearch(articles, question, k)   half meaning, half exact words: [{ id, from, score }], best first
 */
(function () {
  function lawKit(AI) {
    AI.lawFiles = {
      'tenancies.md': [
        '# Residential Tenancies Act 2019',
        'code: TEN',
        '',
        '## Part 1: General',
        '',
        'Article 1. Meaning of words',
        '[in force 2020-01-01]',
        'In this Act, a tenant is a person who rents a home to live in, and a landlord is the person who lets it. Notice means a written message, on paper or by email.',
        '',
        '## Part 2: Deposits',
        '',
        'Article 7. Limit on deposits',
        '[in force 2020-01-01 to 2025-12-31; replaced]',
        'A landlord must not ask for a deposit of more than two months\' rent.',
        '',
        'Article 7. Limit on deposits',
        '[in force 2026-01-01; amended by Act 14 of 2025]',
        'A landlord must not ask for a deposit of more than one month\'s rent.',
        '',
        'Article 8. Returning the deposit',
        '[in force 2020-01-01]',
        'The landlord must return the deposit within 14 days after the tenancy ends. The landlord may keep back only the amounts allowed by Article 9.',
        '',
        'Article 9. Amounts a landlord may keep',
        '[in force 2020-01-01]',
        'The landlord may keep back unpaid rent and the cost of repairing damage caused by the tenant. The landlord must not keep back money for fair wear and tear, and must give the tenant a written list with receipts.',
        '',
        '## Part 3: Rent and repairs',
        '',
        'Article 14. Rent increases',
        '[in force 2020-01-01]',
        'A landlord may increase the rent once in any 12 months, and only after giving the tenant at least 60 days\' notice.',
        '',
        'Article 16. Repairs by the landlord',
        '[in force 2020-01-01]',
        'The landlord must keep the roof, walls, heating, water and electricity of the home in good repair. The landlord must start urgent repairs within 48 hours of being told.',
        '',
        'Article 17. Repairs paid by the tenant',
        '[in force 2020-01-01 to 2024-06-30; repealed]',
        'If the landlord does not start urgent repairs in time, the tenant may pay for the repairs and take the cost from the rent.',
        '',
        '## Part 4: Ending a tenancy',
        '',
        'Article 21. Notice by the tenant',
        '[in force 2020-01-01]',
        'A tenant may end the tenancy by giving the landlord 30 days\' notice. No reason is needed.',
        '',
        'Article 22. Notice by the landlord',
        '[in force 2020-01-01]',
        'A landlord may end the tenancy only by giving the tenant 90 days\' notice and one of the reasons listed in Article 23.',
        '',
        'Article 23. Reasons for ending a tenancy',
        '[in force 2020-01-01]',
        'The reasons are that the landlord or a close relative will live in the home, that the home will be sold, or that the tenant owes at least two months\' rent.'
      ].join('\n'),
      'employment.md': [
        '# Employment Act 2021',
        'code: EMP',
        '',
        '## Part 1: Starting work',
        '',
        'Article 1. Meaning of words',
        '[in force 2021-07-01]',
        'In this Act, an employee is a person who works for an employer in return for wages.',
        '',
        'Article 5. Written contract',
        '[in force 2021-07-01]',
        'The employer must give the employee a written contract within 7 days of the first day of work.',
        '',
        'Article 11. Probation',
        '[in force 2021-07-01]',
        'A probation period must not be longer than 90 days.',
        '',
        '## Part 2: Pay and holidays',
        '',
        'Article 12. Annual leave',
        '[in force 2021-07-01 to 2025-06-30; replaced]',
        'An employee has 15 working days of paid annual leave each year.',
        '',
        'Article 12. Annual leave',
        '[in force 2025-07-01; amended by Act 6 of 2025]',
        'An employee has 20 working days of paid annual leave each year.',
        '',
        'Article 18. Overtime',
        '[in force 2021-07-01]',
        'Work beyond 40 hours a week is overtime. The employer must pay overtime at one and a half times the normal hourly wage.',
        '',
        '## Part 3: Dismissal',
        '',
        'Article 30. Notice of dismissal',
        '[in force 2021-07-01]',
        'The employer must give an employee at least 30 days\' notice of dismissal, or 60 days\' notice after five years of work, except where Article 31 applies.',
        '',
        'Article 31. Dismissal without notice',
        '[in force 2021-07-01]',
        'The employer may dismiss an employee without notice only for serious misconduct, such as theft or violence, and must give the reason in writing.',
        '',
        'Article 32. Unfair dismissal',
        '[in force 2021-07-01]',
        'A dismissed employee may complain to the Labour Court within 90 days. An employee dismissed without the notice required by Article 30 is owed wages for the missing notice period.'
      ].join('\n'),
      'consumer.md': [
        '# Consumer Protection Act 2018',
        'code: CON',
        '',
        '## Part 1: Quality of goods',
        '',
        'Article 4. Quality of goods',
        '[in force 2018-09-01]',
        'Goods sold to a consumer must be safe, match their description and last a reasonable time.',
        '',
        'Article 6. Faulty goods',
        '[in force 2018-09-01]',
        'The seller must repair or replace faulty goods free of charge. If the seller does neither within 30 days, the consumer may ask for a full refund.',
        '',
        '## Part 2: Buying online',
        '',
        'Article 7. Cancelling an online purchase',
        '[in force 2018-09-01]',
        'A consumer who buys goods online may cancel the purchase within 14 days of receiving the goods, without giving a reason. Article 8 lists the exceptions.',
        '',
        'Article 8. Goods that cannot be cancelled',
        '[in force 2018-09-01]',
        'Article 7 does not apply to goods made to order, sealed goods opened after delivery, or fresh food.',
        '',
        '## Part 3: Contracts',
        '',
        'Article 12. Unfair terms',
        '[in force 2018-09-01]',
        'A term in a contract that takes away a right given by this Act has no effect.'
      ].join('\n')
    };

    function parse(text) {
      var law = '', code = '', part = '', cur = null, out = [];
      text.split('\n').forEach(function (line) {
        var m;
        if ((m = /^# (.+)/.exec(line))) law = m[1];
        else if ((m = /^code: (\w+)/.exec(line))) code = m[1];
        else if ((m = /^## (.+)/.exec(line))) part = m[1];
        else if ((m = /^Article (\d+)\. (.+)/.exec(line))) { cur = { id: code + '-' + m[1], law: law, code: code, part: part, title: m[2], text: '', from: '', to: null, note: '', refs: [] }; out.push(cur); }
        else if (cur && (m = /^\[in force (\S+?)(?: to (\S+?))?(?:; (.+))?\]$/.exec(line))) { cur.from = m[1]; cur.to = m[2] || null; cur.note = m[3] || ''; }
        else if (cur && line.trim()) cur.text += (cur.text ? ' ' : '') + line.trim();
      });
      out.forEach(function (a) {
        (a.text.match(/Article \d+/g) || []).forEach(function (r) { var id = a.code + '-' + r.slice(8); if (id !== a.id && a.refs.indexOf(id) === -1) a.refs.push(id); });
      });
      return out;
    }
    AI.laws = [];
    Object.keys(AI.lawFiles).forEach(function (f) { AI.laws = AI.laws.concat(parse(AI.lawFiles[f])); });

    // Words that mean similar things share a dimension, so "fired" finds the dismissal articles.
    var LEX = {
      deposit: 'deposit bond security', rent: 'rent rental increase raise', home: 'home house flat apartment landlord tenant tenancy lease room',
      repair: 'repair fix heating heater boiler roof water electricity leak leaking urgent damage damaged wear', ending: 'end ending evict eviction leave notice move terminate reason',
      work: 'work job employee employer boss staff contract probation trial', pay: 'pay paid wage wages salary overtime hour hours hourly owed', holiday: 'holiday holidays vacation annual leave',
      dismissal: 'dismiss dismissed dismissal fire fired sack sacked misconduct theft stealing unfair', goods: 'goods buy buys bought product seller shop store phone laptop online purchase consumer order item',
      refund: 'refund money return cancel cancelling back replace replacement exchange', fault: 'faulty broken fault defect defective quality broke stopped working safe'
    };
    var DIM = {}, names = Object.keys(LEX);
    names.forEach(function (c, i) { LEX[c].split(' ').forEach(function (w) { (DIM[w] = DIM[w] || []).push(i); }); });
    AI.lawLexicon = names.map(function (c) { return LEX[c].split(' '); });   // shared with python/00-kit.js
    function hash(w) { var h = 2166136261; for (var i = 0; i < w.length; i++) { h ^= w.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    AI.embedLaw = function (text) {
      var v = []; for (var i = 0; i < names.length + 4; i++) v.push(0);
      AI.terms(text).forEach(function (w) {
        var d = DIM[w] || DIM[w.replace(/(ing|ed|s)$/, '')];
        if (d) d.forEach(function (k) { v[k] += 1 / d.length; });
        v[names.length + hash(w) % 4] += 0.15;
      });
      var n = AI.norm(v);
      return n ? v.map(function (x) { return Math.round(x / n * 10000) / 10000; }) : v;
    };

    AI.lawSearch = function (articles, question, k) {
      var q = AI.embedLaw(question), skip = { much: 1, many: 1, long: 1, must: 1, may: 1, ask: 1, who: 1, day: 1, time: 1, give: 1, most: 1, more: 1, need: 1, should: 1, could: 1, about: 1, article: 1 };
      var words = AI.terms(question).filter(function (w, i, a) { return !skip[w] && a.indexOf(w) === i; });
      var docs = articles.map(function (a) { return AI.terms(a.law + ' ' + a.part + ' ' + a.title + ' ' + a.text); });
      var weight = words.map(function (w) { var df = docs.filter(function (d) { return d.indexOf(w) !== -1; }).length; return Math.log(1 + articles.length / (df + 0.5)); });
      var total = weight.reduce(function (s, x) { return s + x; }, 0) || 1;
      // "Article 8 of the Tenancies Act" or "TEN-8": an exact number wins over everything else
      var exact = /\b([A-Z]{3})-(\d+)\b/.exec(question), num = /\barticle (\d+)\b/i.exec(question);
      return articles.map(function (a, i) {
        var hit = 0; words.forEach(function (w, j) { if (docs[i].indexOf(w) !== -1) hit += weight[j]; });
        var score = 0.5 * Math.max(0, AI.cosine(q, AI.embedLaw(a.title + ' ' + a.text))) + 0.5 * hit / total;
        if (exact ? a.id === exact[0] : num && a.id.split('-')[1] === num[1]) score += 1;
        return { id: a.id, from: a.from, score: Math.round(score * 1000) / 1000 };
      }).sort(function (x, y) { return y.score - x.score; }).slice(0, k || articles.length);
    };
  }

  window.COURSE_PRELUDE += ';(' + lawKit.toString() + ')(AI);';
  lawKit(window.AIKIT);
})();
