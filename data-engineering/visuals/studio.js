// Diorama Studio (the course playground): open any lab, or run free SQL on the sample database.
window.deStudio = function (page, store) {
  const body = document.createElement('div'); body.className = 'de-studio'; page.append(body);
  const labs = DIORAMA.labs, lessons = window.LESSONS || [];
  const titleOf = id => { const l = lessons.find(x => x.id === id); return l ? l.title : id; };
  body.innerHTML = '<h1>Diorama Studio</h1><p>Pick any of the ' + labs.length + ' dioramas. Your settings and missions are saved in this browser.</p>' +
    '<select aria-label="Choose a diorama">' + labs.map((s, i) => '<option value="' + i + '">' + (i + 1) + ' · ' + titleOf(s.id) + ' · ' + s.title + '</option>').join('') + '</select>' +
    '<p><a class="de-open"></a></p><div class="de-studio-lab"></div><h2>Free SQL</h2><p>Run anything against the sample database. Each run starts from a fresh copy.</p><div class="de-studio-sql"></div>';
  const pick = body.querySelector('select'); pick.value = store.draft('lab') || '0';
  pick.onchange = () => {
    const s = labs[+pick.value]; store.setDraft('lab', pick.value);
    const a = body.querySelector('.de-open'); a.href = '#/lesson/' + s.id + '/learn'; a.textContent = 'Open the lesson: ' + titleOf(s.id) + ' →';
    const host = body.querySelector('.de-studio-lab'); host.replaceChildren(); DIORAMA.mount(host, s, store);
  };
  if (labs.length) pick.onchange();
  window.deWorkshop(body.querySelector('.de-studio-sql'), { id: 'studio', challenge: 'Write any query, for example SELECT * FROM orders.', sql: 'SELECT * FROM orders ORDER BY id;', check: 'none' });
};
