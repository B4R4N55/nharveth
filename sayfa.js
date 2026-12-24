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
  const film = document.querySelector('video');
  if (still) { film.controls = true; film.preload = 'metadata'; }
  else new IntersectionObserver(([e]) => e.isIntersecting ? film.play().catch(() => film.controls = true) : film.pause(), { threshold: .25 }).observe(film);

  // Embers over the castle; they rest when the first screen is out of sight.
  const c = $('koz'), g = c.getContext('2d'); let w, h, on = false, last = 0;
  const born = low => ({ x: Math.random(), y: low ? 1.05 : Math.random(), v: .02 + Math.random() * .05, r: .7 + Math.random() * 1.8, p: Math.random() * 6 });
  const sparks = Array.from({ length: 46 }, () => born());
  const fit = () => { const d = Math.min(2, devicePixelRatio); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); };
  const draw = t => {
    if (!on) return; const s = Math.min(.05, (t - last) / 1000); last = t; g.clearRect(0, 0, w, h);
    sparks.forEach((k, i) => {
      k.y -= k.v * s; if (k.y < -.05) k = sparks[i] = born(true);
      const x = (k.x + Math.sin(t / 1900 + k.p) * .012) * w, a = (.45 + .4 * Math.sin(t / 420 + k.p)) * Math.min(1, k.y * 4);
      g.fillStyle = `rgba(255,150,60,${Math.max(0, a * .25)})`; g.beginPath(); g.arc(x, k.y * h, k.r * 3, 0, 7); g.fill();
      g.fillStyle = `rgba(255,214,140,${Math.max(0, a)})`; g.beginPath(); g.arc(x, k.y * h, k.r, 0, 7); g.fill();
    });
    requestAnimationFrame(draw);
  };
  if (!still) {
    new ResizeObserver(fit).observe(c);
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(draw); } }).observe(c);
  }
}
