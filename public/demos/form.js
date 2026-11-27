(() => {
  const page = document.querySelector('#form-page');if (!page || page.dataset.ready) return;page.dataset.ready = 'true';
  let finish = 'lavender', context = null, playing = false, timer;
  const finishes = { lavender: ['Lavender', 'A little unexpected. A soft lavender finish.'], chalk: ['Chalk', 'Quietly at home. A warm chalk finish.'], sage: ['Sage', 'A breath of fresh air. A gentle sage finish.'] };
  document.querySelectorAll('[data-finish-choice]').forEach(button => button.addEventListener('click', () => {
    finish = button.dataset.finishChoice;page.dataset.finish = finish;
    document.querySelector('#config-finish').textContent = finishes[finish][0];document.querySelector('#finish-description').textContent = finishes[finish][1];document.querySelector('#audio-device').setAttribute('aria-label', `Illustrated ${finish} speaker`);document.querySelector('#config-result').textContent = '';
    document.querySelectorAll('[data-finish-choice]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  }));
  const button = document.querySelector('#audio-preview'), status = document.querySelector('#audio-status');
  function reset() { playing = false;button.textContent = 'Play a little tone';button.setAttribute('aria-pressed','false');clearTimeout(timer); }
  async function stop() { const old = context;context = null;reset();if (old && old.state !== 'closed') await old.close().catch(()=>{}); }
  button.addEventListener('click', async () => {
    if (playing) { await stop();return; }
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;if (!Audio) throw new Error('unsupported');
      context = new Audio();await context.resume();playing = true;button.textContent = 'Stop the tone';button.setAttribute('aria-pressed','true');
      const now = context.currentTime;
      [220, 277.18, 329.63].forEach((frequency, i) => {
        const osc = context.createOscillator(), gain = context.createGain();osc.type='sine';osc.frequency.value=frequency;gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.035,now+.08+i*.12);gain.gain.exponentialRampToValueAtTime(.0001,now+2.2);osc.connect(gain);gain.connect(context.destination);osc.start(now);osc.stop(now+2.3);
      });
      status.textContent = 'A softly generated chord. This demonstrates the interaction, not the sound quality of a real product.';
      timer=setTimeout(stop,2500);
    } catch { await stop();status.textContent = 'Audio is unavailable in this browser. You can still choose and save a finish.'; }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});window.addEventListener('pagehide',stop);
  document.querySelector('#save-config').addEventListener('click', () => {
    const text = `FORM ONE — DESIGN CONFIGURATION\n\nFinish: ${finishes[finish][0]}\n\nA fictional product and brand demonstration by Sold Before Sunday. Nothing is ordered or charged.\nBuild a page for your brand: https://www.soldbeforesunday.com`;
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='form-one-configuration.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);document.querySelector('#config-result').textContent = `${finishes[finish][0]}, saved to your device.`;
  });
})();
