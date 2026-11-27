(() => {
  const page = document.querySelector('#sora-page');
  if (!page || page.dataset.ready) return;page.dataset.ready = 'true';
  let room = 'courtyard', plan = '';
  const rooms = { courtyard: ['The Courtyard Room', 'A sheltered terrace, warm stone and a place for your morning coffee.'], garden: ['The Garden Room', 'Green views, soft linen and a quiet corner to let the day unfold.'] };
  document.querySelectorAll('[data-light-choice]').forEach(button => button.addEventListener('click', () => {
    page.dataset.light = button.dataset.lightChoice;
    document.querySelectorAll('[data-light-choice]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  }));
  document.querySelectorAll('[data-room]').forEach(button => button.addEventListener('click', () => {
    room = button.dataset.room;
    document.querySelector('#room-name').textContent = rooms[room][0];document.querySelector('#room-detail').textContent = rooms[room][1];
    document.querySelector('.room-illustration').style.backgroundColor = room === 'garden' ? '#bdc5ac' : '#dfccb2';
    document.querySelectorAll('[data-room]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    document.querySelector('#stay-form').hidden = false;document.querySelector('#stay-result').hidden = true;
  }));
  const today = new Date();today.setHours(12, 0, 0, 0);
  const localDate = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const start = document.querySelector('#stay-start');start.min = localDate(today);
  const defaultArrival = new Date(today);defaultArrival.setDate(defaultArrival.getDate()+7);start.value = localDate(defaultArrival);
  const dateLabel = date => date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  document.querySelector('#stay-form').addEventListener('submit', event => {
    event.preventDefault();const arrival = new Date(start.value + 'T12:00:00');
    const error = document.querySelector('#stay-error');error.hidden = true;
    const current = new Date();current.setHours(0,0,0,0);
    if (!Number.isFinite(arrival.getTime()) || arrival < current) { error.hidden = false;error.textContent = 'Choose today or a future arrival date.';start.focus();return; }
    const nights = Number(document.querySelector('#stay-nights').value), guests = Number(document.querySelector('#stay-guests').value);
    const departure = new Date(arrival);departure.setDate(departure.getDate()+nights);
    const title = `${nights} unhurried nights.`;
    const detail = `${rooms[room][0]} · ${guests} ${guests === 1 ? 'guest' : 'guests'} · ${dateLabel(arrival)} to ${dateLabel(departure)}.`;
    plan = `SORA — AN IMAGINED STAY\n\n${title}\n${detail}\n\nThis is a fictional hospitality demonstration by Sold Before Sunday. No room has been reserved, no availability checked, and no payment taken.\n\nBuild a page for your brand: https://www.soldbeforesunday.com`;
    document.querySelector('#stay-summary').textContent = title;document.querySelector('#stay-description').textContent = detail;
    event.currentTarget.hidden = true;const result = document.querySelector('#stay-result');result.hidden = false;result.focus();
  });
  document.querySelector('#edit-stay').addEventListener('click', () => { document.querySelector('#stay-form').hidden = false;document.querySelector('#stay-result').hidden = true;start.focus(); });
  document.querySelector('#save-stay').addEventListener('click', () => { const url = URL.createObjectURL(new Blob([plan],{type:'text/plain;charset=utf-8'}));const a = document.createElement('a');a.href=url;a.download='sora-stay-plan.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000); });
})();
