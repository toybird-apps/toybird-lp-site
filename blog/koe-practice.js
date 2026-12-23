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
  const link = cta.querySelector('a');
  // Touch devices only: the Mac layout and behaviour stay as they were.
  const touch = window.matchMedia?.('(pointer:coarse)').matches === true;
  const canCopy = Boolean(navigator.clipboard?.writeText);
  if (canCopy || touch) {
    const save = document.createElement('button');
    save.type = 'button'; save.className = 'save';
    save.textContent = canCopy ? 'あとでMacで開くためにリンクをコピー' : 'Macで開くリンクを表示';
    const saved = document.createElement('span');
    saved.setAttribute('role','status'); saved.className = 'saved';
    const manual = document.createElement('input');
    manual.className = 'maclink'; manual.readOnly = true; manual.hidden = true;
    manual.value = link.href; manual.setAttribute('aria-label','Macで開くリンク');
    const showLink = lead => {
      saved.textContent = lead + '下のリンクを長押しして、すべて選択してからコピーしてください。';
      manual.hidden = false; manual.focus(); manual.setSelectionRange(0,manual.value.length);
    };
    save.onclick = async () => {
      if (!canCopy) return showLink('');
      try {
        await navigator.clipboard.writeText(link.href);
        manual.hidden = true;
        saved.textContent = 'コピーしました。Macで開けるメモに貼り付けてください。';
        report('copy');
      } catch {
        if (touch) showLink('コピーできませんでした。');
        else saved.textContent = '上のリンクを長押ししてコピーしてください。';
      }
    };
    cta.append(save,saved);
    if (touch) cta.append(manual);
    const data = {title:'声サブ（Mac App Store）', url:link.href};
    let shareable = false;
    try { shareable = touch && typeof navigator.share === "function" && navigator.canShare?.(data) !== false; } catch {}
    if (shareable) {
      const share = document.createElement('button');
      share.type = 'button'; share.className = 'save share';
      share.textContent = 'Macで開くために共有';
      share.onclick = async () => {
        saved.textContent = ''; manual.hidden = true;
        try {
          await navigator.share(data);
          saved.textContent = '共有先でリンクを確認し、Macで開いてください。';
          report('share');
        } catch (e) {
          // Closing the sheet, or tapping again while it is open, is not an error.
          if (!['AbortError','InvalidStateError'].includes(e?.name)) showLink('共有できませんでした。');
        }
      };
      save.before(share);
    }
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
