// 다운로드 페이지 — 언어 고르기 + release.json(버전 · 날짜 · 크기 · 바뀐 점) 채우기. SHA-256 은 release.json 에만 (화면엔 안 보임, 2026-12-28 사용자)
// 빌드: python -m can_ctl.tools.support_site build
(() => {
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const saved = localStorage.getItem('lang');
  let release = null;
  const RELEASES = 'https://github.com/ParadayDynamics/support/releases/latest/download/';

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
    // 받기 링크 = 그 버전에 올린 설치 파일 이름 (0.1.0 = FARADAY-win-Setup.exe, 그 뒤 FD-Studio-win-Setup.exe)
    const setup = release.setupName || 'FD-Studio-win-Setup.exe';
    $('download').href = RELEASES + setup;
    const parts = [ko ? `버전 ${release.version}` : `Version ${release.version}`];
    if (release.published) parts.push(release.published);
    if (release.sizeMb) parts.push(`${release.sizeMb.toFixed(1)} MB`);
    $('meta').textContent = parts.join(' · ');
    const notes = release.notes[root.dataset.lang] || release.notes.en || release.notes.ko || [];
    $('changes').hidden = notes.length === 0;
    $('chVer').innerHTML = '';
    $('chVer').append(release.version, Object.assign(document.createElement('small'), { textContent: release.published || '' }));
    $('chList').replaceChildren(...notes.map((n) => Object.assign(document.createElement('li'), { textContent: n })));
  }

  function setLang(l) {
    root.dataset.lang = l;
    root.lang = l;
    // 브라우저 탭 제목도 고른 언어로 (2026-12-28 사용자)
    document.title = l === 'ko' ? 'FD Studio 다운로드 · Faraday Dynamics' : 'FD Studio Download · Faraday Dynamics';
    localStorage.setItem('lang', l);
    document.querySelectorAll('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === l)));
    $('email').title = l === 'ko' ? '눌러서 복사' : 'Click to copy';
    render();
  }

  document.querySelectorAll('[data-set-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.setLang)));

  // 이메일 누르면 복사 + 잠깐 "복사됨" (2026-12-29 사용자 — 메일 앱 열지 말고 복사)
  let copiedTimer = 0;
  $('email').addEventListener('click', async (e) => {
    const text = e.currentTarget.dataset.copy;
    try { await navigator.clipboard.writeText(text); } catch {
      const t = Object.assign(document.createElement('textarea'), { value: text });
      document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
    }
    const ko = root.dataset.lang === 'ko';
    $('copied').textContent = ko ? '복사됨' : 'Copied';
    $('copied').classList.add('on');
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => $('copied').classList.remove('on'), 1600);
  });
  setLang(saved === 'en' || saved === 'ko' ? saved : navigator.language.startsWith('ko') ? 'ko' : 'en');

  fetch('release.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((r) => { release = r; render(); })
    .catch(() => {});
})();
