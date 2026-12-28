// 다운로드 페이지 — 언어 고르기 + release.json(버전 · 날짜 · 크기 · SHA-256 · 바뀐 점) 채우기.
// 빌드: python -m can_ctl.tools.support_site build
(() => {
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const saved = localStorage.getItem('lang');
  let release = null;

  // 예전에 이 주소에 붙었던 MES 의 서비스 워커가 남은 브라우저 정리 (sw.js 도 같은 일을 한다)
  navigator.serviceWorker?.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});

  function render() {
    if (!release) return;
    const ko = root.dataset.lang === 'ko';
    if (release.available === false) {
      $('download').hidden = true;
      $('soon').hidden = false;
      return;
    }
    const parts = [ko ? `버전 ${release.version}` : `Version ${release.version}`];
    if (release.published) parts.push(release.published);
    if (release.sizeMb) parts.push(`${release.sizeMb.toFixed(1)} MB`);
    parts.push('FARADAY-win-Setup.exe');
    $('meta').textContent = parts.join(' · ');
    if (release.sha256) {
      $('hash').hidden = false;
      $('hash').textContent = `SHA-256 ${release.sha256}`;
    }
    const notes = release.notes[root.dataset.lang] || release.notes.en || release.notes.ko || [];
    $('changes').hidden = notes.length === 0;
    $('chVer').innerHTML = '';
    $('chVer').append(release.version, Object.assign(document.createElement('small'), { textContent: release.published || '' }));
    $('chList').replaceChildren(...notes.map((n) => Object.assign(document.createElement('li'), { textContent: n })));
  }

  function setLang(l) {
    root.dataset.lang = l;
    root.lang = l;
    localStorage.setItem('lang', l);
    document.querySelectorAll('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === l)));
    render();
  }

  document.querySelectorAll('[data-set-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.setLang)));
  setLang(saved === 'en' || saved === 'ko' ? saved : navigator.language.startsWith('ko') ? 'ko' : 'en');

  fetch('release.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((r) => { release = r; render(); })
    .catch(() => {});
})();
