{
  const $ = id => document.getElementById(id);
  const make = (tag, text, ...kids) => { const e = document.createElement(tag); if (text) e.textContent = text; e.append(...kids); return e; };
  const size = n => n >= 1e9 ? (n / 1e9).toLocaleString('tr', { maximumFractionDigits: 1 }) + ' GB' : Math.max(1, Math.round(n / 1e6)) + ' MB';

  // surum.json is written by the publisher (Installer/Yayinla.cs) with every version.
  fetch('surum.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject()).then(s => {
    const day = new Date(s.tarih).toLocaleDateString('tr', { day: 'numeric', month: 'long', year: 'numeric' });
    $('surum').textContent = `Sürüm ${s.surum}, ${day}`;
    $('boyut').textContent = `İlk indirme ${size(s.indirme)}`; $('boyut').hidden = !s.indirme;
    const rows = s.surumler.map(v => make('article', '', make('div', '', make('h3', v.ad), make('small', 'Sürüm ' + v.no)), make('ul', '', ...v.yenilik.map(y => make('li', y)))));
    $('liste').replaceChildren(...rows);
    if (rows.length > 4) {
      rows.slice(4).forEach(r => r.hidden = true); $('hepsi').hidden = false;
      $('hepsi').onclick = () => { rows.forEach(r => r.hidden = false); $('hepsi').hidden = true; };
    }
  }).catch(() => $('liste').replaceChildren(make('p', 'Sürüm listesi şu an açılamadı. Aynı listeyi oyunun menüsündeki Eklenenler bölümünde bulursun.')));

  if (/Android|iPhone|iPad|Mobile/.test(navigator.userAgent)) {
    document.querySelector('.phone').hidden = false;
    $('kopya').onclick = async e => { try { await navigator.clipboard.writeText(location.href.split('#')[0]); e.target.textContent = 'Kopyalandı'; } catch { e.target.textContent = location.host + location.pathname; } };
  }

  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const film = document.querySelector('.blade video');
  if (still) { film.controls = true; film.preload = 'metadata'; }
  else new IntersectionObserver(([e]) => e.isIntersecting ? film.play().catch(() => film.controls = true) : film.pause(), { threshold: .25 }).observe(film);

  // The opening film always moves, that is baran's wish: whoever wants it to rest has the button for it.
  const battle = document.querySelector('.hero .back'), rest = $('dur');
  let halted = false, seen = true;
  const roll = () => { if (halted || !seen) battle.pause(); else if (battle.paused) battle.play().catch(() => {}); };
  const say = () => { rest.textContent = battle.paused ? 'Filmi oynat' : 'Filmi durdur'; };
  battle.addEventListener('play', say); battle.addEventListener('pause', say); say();
  rest.onclick = () => { halted = !battle.paused; roll(); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; roll(); }).observe(battle);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) roll(); });
  // A browser that saves power may refuse to begin by itself; the first touch of the page is then enough.
  for (const kind of ['pointerdown', 'keydown']) document.addEventListener(kind, e => { if (e.target !== rest) roll(); }, { once: true });
}
