// 지원 페이지 — 언어 고르기 + release.json(버전 · 날짜 · 크기 · 바뀐 점) 채우기. 빌드: python -m can_ctl.tools.support_site build
(() => {
  const root = document.documentElement;
  const saved = localStorage.getItem('lang');
  const lang = saved === 'en' || saved === 'ko' ? saved : navigator.language.startsWith('ko') ? 'ko' : 'en';
  let release = null;

  function setLang(l) {
    root.dataset.lang = l;
    root.lang = l;
    localStorage.setItem('lang', l);
    document.querySelectorAll('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === l)));
    renderNotes();
  }

  function renderNotes() {
    const box = document.getElementById('notes');
    const notes = release && (release.notes[root.dataset.lang] || release.notes.en || release.notes.ko || []);
    box.hidden = !notes || notes.length === 0;
    if (box.hidden) return;
    const list = document.getElementById('notesList');
    list.replaceChildren(...notes.map((n) => Object.assign(document.createElement('li'), { textContent: n })));
  }

  document.querySelectorAll('[data-set-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.setLang)));
  setLang(lang);

  fetch('release.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((r) => {
      if (!r) return;
      release = r;
      if (r.available === false) {
        document.getElementById('download').hidden = true;
        document.getElementById('soon').hidden = false;
        document.getElementById('ver').textContent = ''; // 낸 버전이 없음
        return;
      }
      document.getElementById('ver').textContent = `v${r.version}`;
      document.getElementById('notesVer').textContent = `v${r.version}`;
      if (r.published) document.getElementById('published').textContent = `· ${r.published}`;
      if (r.sizeMb) document.getElementById('size').textContent = `· ${r.sizeMb.toFixed(1)} MB`;
      renderNotes();
    })
    .catch(() => {});
})();
