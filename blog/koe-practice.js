(() => {
  const box = document.querySelector('.practice[data-topic]');
  if (!box) return;
  const report = action => {
    try { window.gtag?.('event', 'koe_' + box.dataset.topic + '_' + action, {transport_type:'beacon'}); } catch {}
  };
  document.querySelectorAll('a[data-koe-store]').forEach(a => {
    const visit = () => report('store');
    a.addEventListener('click', visit);
    a.addEventListener('auxclick', e => { if(e.button === 1) visit(); });
  });
  const cta = box.querySelector('.practice-cta');
  if (navigator.clipboard?.writeText) {
    const save = document.createElement('button');
    save.type = 'button'; save.className = 'save';
    save.textContent = 'あとでMacで開くためにリンクをコピー';
    const saved = document.createElement('span');
    saved.setAttribute('role','status'); saved.className = 'saved';
    save.onclick = async () => {
      try {
        await navigator.clipboard.writeText(cta.querySelector('a').href);
        saved.textContent = 'コピーしました。Macで開けるメモに貼り付けてください。';
        report('copy');
      } catch { saved.textContent = '上のリンクを長押ししてコピーしてください。'; }
    };
    cta.append(save,saved);
  }
  const choices = box.querySelector('.answers');
  const buttons = [...choices.children];
  const answer = Number(box.dataset.answer);
  const solution = box.querySelector('.solution');
  const feedback = box.querySelector('.feedback');
  const script = box.querySelector('details');
  const listen = box.querySelector('.listen');
  buttons.forEach((button,i) => button.addEventListener('click', () => {
    buttons.forEach(b => b.setAttribute('aria-pressed',String(button === b)));
    feedback.textContent = (i === answer ? '正解です。' : '正解は「'+buttons[answer].textContent+'」です。') +
      solution.querySelector('p').textContent.slice(buttons[answer].textContent.length+1);
    script.open = true;
    report('answer');
  }));
  choices.hidden = false;
  solution.hidden = true;

  // Only the fixed practice sentence is spoken, using an installed English voice.
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) return;
  let voice, playing, started = false;
  function ready(){
    voice = synth.getVoices().find(v => v.localService && /^en[-_]US/i.test(v.lang));
    if (voice && listen.hidden && !started) {
      listen.hidden = false;
      if (!started && !feedback.textContent && !script.contains(document.activeElement)) script.open = false;
    }
  }
  function reset() { playing = null; listen.textContent = '▶　英語を聞く'; }
  function stop() { if(playing){ reset(); synth.cancel(); } }
  listen.onclick = () => {
    if (playing) return stop();
    if (!voice) { script.open = true; listen.hidden = true; return; }
    started = true;
    const line = new SpeechSynthesisUtterance(script.querySelector('p').textContent);
    line.lang = 'en-US'; line.voice = voice; line.rate = .92;
    line.onend = () => { if(playing === line) reset(); };
    line.onerror = () => { if(playing === line){ reset(); script.open=true; listen.hidden=true; } };
    playing = line;
    listen.textContent = '■　停止';
    try { synth.speak(line); } catch { line.onerror(); }
  };
  window.addEventListener('pagehide',stop);
  script.addEventListener('click', () => {started = true;});
  synth.addEventListener('voiceschanged',ready);
  ready();
})();
