(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let modalOpen = false;
  let toastTimer;
  const toast = message => {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  };

  const previews = {
    sora: { title: 'A slower kind of escape.', label: 'sora / hospitality', name: 'Sora Retreats', alt: 'Sora hospitality homepage with an original desert retreat illustration' },
    form: { title: 'A little more presence.', label: 'form / product', name: 'Form Audio', alt: 'Form Audio product homepage with an original sculptural speaker' },
    cedar: { title: 'Room for the everyday.', label: 'cedar / interiors', name: 'Cedar Studio', alt: 'Cedar interiors homepage with an original sunlit room illustration' },
    field: { title: 'A clearer way forward.', label: 'field / services', name: 'Field Advisory', alt: 'Field consulting homepage with bold editorial typography' },
    folio: { title: 'A different way of looking.', label: 'folio / creative', name: 'Folio Works', alt: 'Folio creative portfolio with bold typography and original visual work' }
  };
  $$('[data-preview]').forEach((button, index) => button.addEventListener('click', () => {
    const slug = button.dataset.preview, preview = previews[slug];
    const image = $('#hero-preview-image');
    image.src = '/studio/previews/' + slug + '.jpg';image.alt = preview.alt;
    $('#hero-preview-link').href = '/demos/' + slug;
    $('#hero-preview-link').setAttribute('aria-label', 'Open the ' + preview.name + ' live demo');
    $('#preview-address').textContent = preview.label;
    $('#hero-preview-title').textContent = preview.title;
    $('.studio-heading>span:last-child').textContent = '0' + (index + 1) + ' / 05';
    $$('[data-preview]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  }));

  // Content remains visible if script loading fails or reduced motion is on.
  if (!reducedMotion.matches) {
    document.documentElement.classList.add('js-reveal');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible');observer.unobserve(entry.target); }
    }), { threshold: .06 });
    $$('.reveal').forEach(el => observer.observe(el));
  }
  $$('.process-list details').forEach(details => details.addEventListener('toggle', () => {
    if (details.open) $$('.process-list details').forEach(other => { if (other !== details) other.open = false; });
  }));

  function openDialog(dialog) {
    modalOpen = true;
    document.body.classList.add('modal-open');dialog.showModal();
    const target = $('input:not([type=radio])', dialog) || $('button', dialog);
    if (target) target.focus({ preventScroll: true });
  }
  $$('dialog').forEach(dialog => {
    dialog.addEventListener('close', () => { modalOpen = Boolean($('dialog[open]'));document.body.classList.toggle('modal-open', modalOpen); });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    $$('[data-close-dialog]', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
  });
  function chooseDemo(name) {
    const select = $('#project-direction');
    if ([...select.options].some(option => option.value === name)) select.value = name;
  }
  const requestedDemo = new URLSearchParams(location.search).get('demo');
  if (requestedDemo) chooseDemo(requestedDemo);
  $$('[data-open-brief]').forEach(button => button.addEventListener('click', () => {
    if (button.dataset.demo) chooseDemo(button.dataset.demo);
    openDialog($('#brief-dialog'));
  }));
  if (location.hash === '#brief') openDialog($('#brief-dialog'));
  let brief = '';
  let requestId = crypto.randomUUID();
  let lastPayload = '';
  const intakeLabel = iso => new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });
  let cutoff = null, clockOffset = 0, refreshing = false;
  let currentPrice = $('[data-offer-price]')?.textContent || 'Price to confirm';
  async function refreshIntake() {
    if (refreshing) return;
    refreshing = true;
    try {
      const response = await fetch('/api/intake', { cache: 'no-store' });
      if (!response.ok) return;
      const data = await response.json();
      currentPrice = data.priceUSD ? '$' + data.priceUSD : 'Price to confirm';
      $$('[data-offer-price]').forEach(el => el.textContent = currentPrice);
      const availability = data.remainingSlots === null ? 'Availability to be confirmed' : data.remainingSlots > 0 ? `${data.remainingSlots} of 3 founding-client slots available` : 'Founding places filled · standard rate now applies';
      $$('[data-offer-slots]').forEach(el => el.textContent = availability);
      $$('[data-weekly-slots]').forEach(el => el.textContent = data.weeklyRemainingSlots === null ? 'Weekly availability to be confirmed' : `${data.weeklyRemainingSlots} of 10 weekly places currently available`);
      cutoff = new Date(data.cutoff).getTime();clockOffset = new Date(data.serverNow).getTime() - Date.now();
      $$('[data-cutoff-label]').forEach(el => el.textContent = intakeLabel(data.cutoff) + ', 23:59 UTC');
      updateClock();
    } catch { /* The dated server window is optional; the form still uses server time. */ }
    finally { refreshing = false; }
  }
  function updateClock() {
    if (!cutoff) return;
    const left = cutoff - Date.now() - clockOffset;
    if (left <= 0) { refreshIntake();return; }
    const hours = Math.floor(left / 3600000), minutes = Math.floor(left / 60000) % 60;
    $$('[data-time-left]').forEach(el => el.textContent = `${Math.floor(hours / 24)}d ${hours % 24}h ${minutes}m`);
  }
  refreshIntake();setInterval(() => { if (!document.hidden) { updateClock();refreshIntake(); } }, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshIntake(); });
  $$('[data-cookie-settings]').forEach(el => el.addEventListener('click', () => window.dispatchEvent(new Event('sbs:cookie-settings'))));
  function prepareContact(event) {
    const form = $('#brief-form');
    const value = name => form.elements.namedItem(name)?.value?.trim() || '';
    const text = `Sold Before Sunday — launch enquiry\nName: ${value('name')}\nBusiness: ${value('brand')}\nEmail: ${value('email')}\nGoal: ${form.querySelector('[name=goal]:checked')?.value || ''}\n\n${value('idea')}\n\nPage: ${value('pageType')} · Design: ${value('direction')}\nProposed scope: ${currentPrice} USD custom-page sprint. Please confirm scope and availability.`;
    event.currentTarget.href = event.currentTarget.id === 'email-brief' ? 'mailto:support@burgeonus.com?subject=Sold%20Before%20Sunday%20launch%20enquiry&body=' + encodeURIComponent(text) : 'https://wa.me/17738708925?text=' + encodeURIComponent(text);
  }
  $('#email-brief').addEventListener('click', prepareContact);$('#whatsapp-brief').addEventListener('click', prepareContact);
  $('#brief-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const fields = Object.fromEntries(formData);
    const attribution = { landing: location.pathname };
    const search = new URLSearchParams(location.search);
    for (const key of ['source', 'medium', 'campaign', 'content']) {
      const value = search.get('utm_' + key);if (value) attribution[key] = value.slice(0, 200);
    }
    const payload = { ...fields, consent: formData.get('consent') === 'yes', attribution };
    const signature = JSON.stringify(payload);
    if (lastPayload && lastPayload !== signature) requestId = crypto.randomUUID();
    lastPayload = signature;
    const button = $('#submit-brief'), error = $('#brief-error');
    button.disabled = true;button.textContent = 'Sending your brief…';form.setAttribute('aria-busy', 'true');error.hidden = true;
    try {
      const response = await fetch('/api/brief', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, requestId }), signal: AbortSignal.timeout(25000) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok !== true) throw new Error(result.error || 'Your brief could not be delivered. Please try again or email us.');
      brief = `SOLD BEFORE SUNDAY — LAUNCH BRIEF\n\nReference: ${result.reference}\nName: ${fields.name}\nBrand: ${fields.brand}\nReply email: ${fields.email}\nGoal: ${fields.goal}\nPage: ${fields.pageType}\nDesign direction: ${fields.direction}\n\nThe offer\n${fields.idea}\n\nRequested intake: ${intakeLabel(result.cutoff)}\nTarget launch: ${intakeLabel(result.targetLaunch)}\nProposed scope: One responsive homepage or landing page (up to six sections), one enquiry integration, copy refinement, basic metadata, one revision, source-code handover.\nProposed fixed price: ${result.priceUSD ? `USD ${result.priceUSD}` : 'To be confirmed'}\n\nScope, capacity, content, payment and the delivery date must be confirmed in writing. This receipt is not a booking or invoice.`;
      $('#brief-output').textContent = brief;
      $('#receipt-note').textContent = `Reference ${result.reference}. Your brief is in the ${intakeLabel(result.cutoff)} intake. We’ll use ${fields.email} to discuss scope and availability.`;
      $('#brief-form-view').hidden = true;$('#brief-result').hidden = false;
      $('#brief-title').innerHTML = 'A good idea.<br><span class="serif">Now in motion.</span>';
      $('#download-brief').focus();
      window.dispatchEvent(new CustomEvent('sbs:conversion', { detail: { action: 'brief_received' } }));
    } catch (err) {
      error.textContent = err.name === 'TimeoutError' ? 'Delivery is taking longer than expected. Your text is still here. Retry with the same details, or email us.' : err.message;
      error.hidden = false;error.tabIndex = -1;error.focus();
    } finally {
      button.disabled = false;button.innerHTML = 'Send my launch brief <span class="button-plus" aria-hidden="true">+</span>';form.removeAttribute('aria-busy');
    }
  });
  $('#download-brief').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([brief], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');link.href = url;link.download = 'sold-before-sunday-brief.txt';link.click();setTimeout(() => URL.revokeObjectURL(url), 1000);toast('Your launch brief, saved.');
  });
  $('#copy-brief').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(brief);toast('Launch brief copied.'); }
    catch { toast('Use Download a copy to save your brief.'); }
  });
})();
