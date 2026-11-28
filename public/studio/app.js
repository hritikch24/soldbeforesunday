(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let motionPaused = reducedMotion.matches;
  let modalOpen = false;
  let toastTimer;
  const toast = message => {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  };

  // A small, original, software-rendered sculpture. No 3D engine, remote image,
  // animation library, tracking pixel or continuous offscreen rendering.
  const canvas = $('#sculpture');
  if (!canvas || canvas.dataset.ready) return;
  canvas.dataset.ready = 'true';
  const ctx = canvas.getContext('2d', { alpha: true });
  const scene = $('#object-world');
  const mobile = matchMedia('(max-width: 540px)').matches;
  const U = mobile ? 90 : 116;
  const V = mobile ? 22 : 28;
  const names = ['SOFT STRUCTURE', 'BOLD BY NATURE', 'A FRESH PERSPECTIVE'];
  const colours = [[190, 170, 232], [236, 134, 95], [163, 189, 109]];
  const polygons = [];
  const shapes = [];
  let points, targetPoints, rgb = [...colours[0]], targetRGB = [...rgb];
  let width = 0, height = 0, dpr = 1;
  let yaw = -.46, pitch = .68, roll = -.46;
  let drag = null, velocity = 0, sceneVisible = true, frame = 0;
  let lastFrame = 0, transition = false, lastMode = 0;
  let seenDrag = false;

  function makeShape(mode) {
    const result = new Float64Array((U + 1) * (V + 1) * 3);
    for (let i = 0; i <= U; i++) {
      const u = i / U * Math.PI * 2;
      const radius = mode === 0 ? 1.22 : mode === 1 ? 1.14 + .18 * Math.cos(u * 3) : 1.17 + .20 * Math.cos(u * 3);
      const twist = mode === 0 ? 1.5 * u + .25 : mode === 1 ? .5 * u - .35 : 2 * u;
      for (let j = 0; j <= V; j++) {
        const v = j / V * Math.PI * 2;
        const wide = (mode === 0 ? .68 : mode === 1 ? .75 : .49) * Math.cos(v);
        const thick = (mode === 0 ? .19 : mode === 1 ? .20 : .34) * Math.sin(v);
        const radial = wide * Math.cos(twist) - thick * Math.sin(twist);
        const z = wide * Math.sin(twist) + thick * Math.cos(twist);
        const k = (i * (V + 1) + j) * 3;
        result[k] = (radius + radial) * Math.cos(u);
        result[k + 1] = (radius + radial) * Math.sin(u);
        result[k + 2] = z + (mode === 2 ? .14 * Math.sin(u * 3) : .06 * Math.sin(u * 3));
      }
    }
    return result;
  }
  for (let mode = 0; mode < 3; mode++) shapes.push(makeShape(mode));
  points = new Float64Array(shapes[0]);
  targetPoints = shapes[0];
  for (let i = 0; i < U; i++) {
    for (let j = 0; j < V; j++) {
      const a = i * (V + 1) + j, b = (i + 1) * (V + 1) + j;
      polygons.push({ indices: [a, b, b + 1, a + 1], depth: 0, light: 0, highlight: 0 });
    }
  }
  const transformed = Array.from({ length: (U + 1) * (V + 1) }, () => [0, 0, 0, 0, 0]);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function draw() {
    if (!ctx || !width) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const scale = Math.min(width * .233, height * .257);
    const centreX = width * .49, centreY = height * .49;
    const shadow = ctx.createRadialGradient(width * .50, height * .86, 1, width * .50, height * .86, width * .32);
    shadow.addColorStop(0, 'rgba(68, 55, 87, .16)');
    shadow.addColorStop(.42, 'rgba(68, 55, 87, .075)');
    shadow.addColorStop(1, 'rgba(68, 55, 87, 0)');
    ctx.save();ctx.translate(0, height * .86);ctx.scale(1, .14);ctx.translate(0, -height * .86);
    ctx.fillStyle = shadow;ctx.fillRect(0, 0, width, height * 7);ctx.restore();
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll), sz = Math.sin(roll);
    for (let n = 0; n < transformed.length; n++) {
      const k = n * 3;
      const x = points[k], y = points[k + 1], z = points[k + 2];
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
      const x2 = x1 * cz - y1 * sz, y2 = x1 * sz + y1 * cz;
      const perspective = 5.8 / (5.8 - z2 * .21);
      const t = transformed[n];
      t[0] = x2;t[1] = y2;t[2] = z2;t[3] = centreX + x2 * scale * perspective;t[4] = centreY - y2 * scale * perspective;
    }
    for (const p of polygons) {
      const a = transformed[p.indices[0]], b = transformed[p.indices[1]], c = transformed[p.indices[2]], d = transformed[p.indices[3]];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const length = Math.hypot(nx, ny, nz) || 1; nx /= length;ny /= length;nz /= length;
      // The final visible surface is the frontmost face, drawn after hidden faces.
      const diffuse = Math.max(0, nx * -.40 + ny * .58 + nz * .70);
      const specular = Math.pow(Math.max(0, nx * -.23 + ny * .33 + nz * .915), 26);
      const rim = Math.pow(Math.max(0, nx * .62 + ny * -.35 + nz * .70), 5) * .17;
      p.depth = (a[2] + b[2] + c[2] + d[2]) * .25;
      p.light = .51 + diffuse * .49;
      p.highlight = clamp(specular * .60 + rim, 0, .80);
    }
    polygons.sort((a, b) => a.depth - b.depth);
    ctx.lineWidth = .45;ctx.lineJoin = 'round';
    for (const p of polygons) {
      const channel = i => Math.round(clamp(rgb[i] * p.light + (255 - rgb[i] * p.light) * p.highlight, 0, 255));
      ctx.fillStyle = ctx.strokeStyle = `rgb(${channel(0)},${channel(1)},${channel(2)})`;
      ctx.beginPath();
      p.indices.forEach((id, i) => { const t = transformed[id];if (i === 0) ctx.moveTo(t[3], t[4]);else ctx.lineTo(t[3], t[4]); });
      ctx.closePath();ctx.fill();ctx.stroke();
    }
  }
  function mayAnimate() { return sceneVisible && !document.hidden && !modalOpen && (!motionPaused || transition || drag !== null || Math.abs(velocity) > .0003); }
  function animate(time) {
    frame = 0;
    if (!mayAnimate()) return;
    const interval = drag ? 1000 / 50 : 1000 / 30;
    if (time - lastFrame >= interval) {
      const dt = Math.min((time - lastFrame) / 33.33, 2);lastFrame = time;
      if (!drag) {
        if (!motionPaused) yaw += .0028 * dt;
        yaw += velocity * dt;velocity *= Math.pow(.89, dt);
      }
      if (transition) {
        let remaining = 0;
        const speed = reducedMotion.matches ? 1 : .13;
        for (let i = 0; i < points.length; i++) { const delta = targetPoints[i] - points[i];points[i] += delta * speed;remaining += Math.abs(delta); }
        for (let i = 0; i < 3; i++) rgb[i] += (targetRGB[i] - rgb[i]) * speed;
        if (remaining < .02) { points.set(targetPoints);rgb = [...targetRGB];transition = false; }
      }
      draw();
    }
    if (mayAnimate()) frame = requestAnimationFrame(animate);
  }
  function wake() { if (!frame && mayAnimate()) { lastFrame = performance.now() - 50;frame = requestAnimationFrame(animate); } }
  function resize() {
    const box = canvas.getBoundingClientRect();
    width = box.width;height = box.height;dpr = Math.min(devicePixelRatio || 1, 1.7);
    canvas.width = Math.round(width * dpr);canvas.height = Math.round(height * dpr);
    draw();wake();
  }
  const resizeObserver = new ResizeObserver(resize);resizeObserver.observe(canvas);
  const sceneObserver = new IntersectionObserver(entries => {
    sceneVisible = entries[0].isIntersecting;
    if (sceneVisible) wake();else { cancelAnimationFrame(frame);frame = 0; }
  }, { rootMargin: '80px' });sceneObserver.observe(scene);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(frame);frame = 0; } else wake(); });
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    drag = { x: event.clientX, y: event.clientY, initialX: event.clientX, initialY: event.clientY, touch: event.pointerType !== 'mouse', locked: false };
    velocity = 0;
    if (!drag.touch) canvas.setPointerCapture(event.pointerId);
    wake();
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag) return;
    if (drag.touch && !drag.locked) {
      const dx = event.clientX - drag.initialX, dy = event.clientY - drag.initialY;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { drag = null;return; }
      if (Math.abs(dx) < 8) return;
      drag.locked = true;canvas.setPointerCapture(event.pointerId);
    }
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    yaw += dx * .008;pitch = clamp(pitch - dy * .005, -.7, 1.5);
    velocity = reducedMotion.matches || motionPaused ? 0 : clamp(dx * .005, -.1, .1);
    drag.x = event.clientX;drag.y = event.clientY;
    if (!seenDrag) { seenDrag = true;$('#canvas-hint').textContent = 'An entirely new perspective. Yours.'; }
    draw();wake();
  });
  const release = () => { drag = null;wake(); };
  canvas.addEventListener('pointerup', release);canvas.addEventListener('pointercancel', release);canvas.addEventListener('lostpointercapture', release);
  $('#rotate-object').addEventListener('click', () => {
    if (motionPaused || reducedMotion.matches) { yaw += Math.PI / 4;draw(); }
    else { velocity = .11;wake(); }
    $('#canvas-hint').textContent = 'A new angle on a good idea.';
  });
  $$('.direction').forEach(button => button.addEventListener('click', () => {
    const mode = Number(button.dataset.direction);
    if (mode === lastMode) return;
    lastMode = mode;targetPoints = shapes[mode];targetRGB = colours[mode];transition = true;
    $('#direction-name').textContent = names[mode];
    $('#canvas-hint').textContent = ['Soft structure. A little unexpected.', 'Bold by nature. Made to stand out.', 'A fresh perspective. Room to grow.'][mode];
    canvas.setAttribute('aria-label', `Interactive ${['lavender', 'terracotta', 'sage green'][mode]} ribbon sculpture. Drag to rotate or use the Give it a spin button.`);
    $$('.direction').forEach(b => { const active = b === button;b.classList.toggle('active', active);b.setAttribute('aria-pressed', String(active)); });
    if (reducedMotion.matches) { points.set(targetPoints);rgb = [...targetRGB];transition = false;draw(); }
    wake();
  }));

  const motionButton = $('#motion-toggle');
  function updateMotionUI() {
    document.body.classList.toggle('motion-paused', motionPaused);
    motionButton.textContent = motionPaused ? 'Motion paused · resume' : 'Pause motion';
    motionButton.setAttribute('aria-pressed', String(motionPaused));
    if (motionPaused) { velocity = 0;cancelAnimationFrame(frame);frame = 0;draw(); } else wake();
  }
  motionButton.addEventListener('click', () => { motionPaused = !motionPaused;updateMotionUI(); });
  reducedMotion.addEventListener('change', event => { motionPaused = event.matches;updateMotionUI(); });
  updateMotionUI();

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
    modalOpen = true;cancelAnimationFrame(frame);frame = 0;
    document.body.classList.add('modal-open');dialog.showModal();
    const target = $('input:not([type=radio])', dialog) || $('button', dialog);
    if (target) target.focus({ preventScroll: true });
  }
  $$('dialog').forEach(dialog => {
    dialog.addEventListener('close', () => { modalOpen = Boolean($('dialog[open]'));document.body.classList.toggle('modal-open', modalOpen);wake(); });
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
