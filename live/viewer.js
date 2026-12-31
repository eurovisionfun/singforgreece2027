const Q = new URLSearchParams(location.search),
  MON = Q.get('mon'),
  $ = (i) => document.getElementById(i),
  app = $('app'),
  stage = $('stage');
const D = 'M50 95C10 63 0 45 0 29C0 11 13 0 28 0C38 0 46 5 50 15C54 5 62 0 72 0C87 0 100 11 100 29C100 45 90 63 50 95Z',
  HP = new Path2D(D),
  CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.querySelectorAll('svg path:not([d])').forEach((p) => p.setAttribute('d', D));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
  up = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/([\u0370-\u03ff]\u0308?)\u0301/g, '$1')
      .normalize('NFC')
      .toUpperCase();
const heart = (c = '') => `<svg viewBox="0 0 100 95" class="${c}" aria-hidden="true"><path d="${D}"/></svg>`,
  num = (v) => v.toFixed(1).replace('.', ','),
  safe = (u) => (/^(https?:|data:image\/|blob:)/i.test(u || '') ? u : ''),
  embedOk = (u) =>
    /^https:\/\/(www\.instagram\.com|platform\.twitter\.com|www\.tiktok\.com|www\.youtube-nocookie\.com)\//.test(u || '')
      ? u
      : 'about:blank';
/* older phones (iOS 15) do not know the units of a container; ours is the whole screen, so the plain ones do the same work */
if (!(window.CSS && CSS.supports && CSS.supports('width', '1cqw')) || new URLSearchParams(location.search).has('nocq'))
  for (const s of document.querySelectorAll('style'))
    s.textContent = s.textContent.replace(/(-?\d*\.?\d+)cq([wh])/g, 'calc($1*var(--v$2))').replace(/@container \(/g, '@media (');
if (!CanvasRenderingContext2D.prototype.roundRect)
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(+r || 0, w / 2, h / 2);
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
  };
/* text that comes up word by word */
const words = (t, d = 0, i0 = 0) => {
  let i = i0;
  return `<span aria-hidden="true">${String(t || '')
    .split('\n')
    .filter((l) => l.trim())
    .map(
      (l) =>
        `<span class="ln">` +
        l
          .trim()
          .split(/\s+/)
          .map((w) => `<span class="w"><i style="--i:${i++};--d:${d}ms">${esc(w)}</i></span>`)
          .join(' ') +
        '</span>',
    )
    .join('')}</span><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">${esc(t)}</span>`;
};
/* the heart: levels that alternate the direction of their gradient, flat bands with clean edges */
const HB = [
    [50, 95],
    [10, 63, 0, 45, 0, 29],
    [0, 11, 13, 0, 28, 0],
    [38, 0, 46, 5, 50, 15],
    [54, 5, 62, 0, 72, 0],
    [87, 0, 100, 11, 100, 29],
    [100, 45, 90, 63, 50, 95],
  ],
  RR = 1.22,
  LN = 6;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
  mx = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  css = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const PAL = {
    A: ['#ff4fe0', '#ff66ec', '#ff92f2'].map(rgb),
    M: ['#7a22ea', '#9222ee', '#b226ee'].map(rgb),
    B: ['#1b0d78', '#271197', '#3b14ae'].map(rgb),
  },
  r3 = (R, t) => (t < 0.5 ? mx(R[0], R[1], t * 2) : mx(R[1], R[2], t * 2 - 1));
function hp(x, cx, cy, s) {
  const k = s / 100,
    X = (v) => cx + (v - 50) * k,
    Y = (v) => cy + (v - 45.6) * k;
  x.moveTo(X(50), Y(95));
  for (let i = 1; i < 7; i++) {
    const p = HB[i];
    x.bezierCurveTo(X(p[0]), Y(p[1]), X(p[2]), Y(p[3]), X(p[4]), Y(p[5]));
  }
  x.closePath();
}
/* one level, from size s down to size n (0: it is the core). i: how far out it is, j: its own number */
function fold(x, cx, cy, s, n, i, j) {
  if (s < 1) return;
  const d = 1 - Math.max(0, Math.min(1, i / 8)),
    a = css(r3(PAL.A, d)),
    m = css(r3(PAL.M, d)),
    b = css(r3(PAL.B, d)),
    q = (54 * Math.PI) / 180,
    X = cx + s * 0,
    Y = cy - s * 0.016,
    rx = Math.cos(q) * s * 0.46,
    ry = Math.sin(q) * s * 0.46,
    g = x.createLinearGradient(X - rx, Y - ry, X + rx, Y + ry),
    o = j % 2;
  g.addColorStop(0, o ? b : a);
  g.addColorStop(0.5, m);
  g.addColorStop(1, o ? a : b);
  x.fillStyle = g;
  x.beginPath();
  hp(x, cx, cy, s);
  if (n > 12) {
    hp(x, cx, cy, n - 3);
    x.fill('evenodd');
  } else x.fill();
}
/* the small heart: the light of the big one with two levels, so that it stays clean at any size */
const spr = (flip) => {
  const c = document.createElement('canvas');
  c.width = 200;
  c.height = 192;
  const x = c.getContext('2d');
  fold(x, 100, 90.5, 196, 0, 0.8, 1 + flip);
  fold(x, 100, 90.5, 196 / 1.5, 0, 0, flip);
  return c;
};
const SP = [spr(0), spr(1)],
  SU = SP.map((c) => c.toDataURL('image/png')),
  GR = `<linearGradient id="gf" x1=".12" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#ff66ec"/><stop offset=".5" stop-color="#9222ee"/><stop offset="1" stop-color="#2a1299"/></linearGradient>`;
const mini = (c = '') =>
  `<svg viewBox="0 0 100 95" class="${c}" aria-hidden="true"><image class="lv" href="${SU[0]}" x="-1" y="0" width="102" height="97.9"/></svg>`;
const hb = (txt = '') =>
  `<div class="hb" data-t="${esc(txt)}"><svg class="echo" viewBox="0 0 100 95" aria-hidden="true">${[1.16, 1.36, 1.62].map((k, i) => `<path d="${D}" style="--n:${i}" transform="translate(${50 - 50 * k} ${45.6 - 45.6 * k}) scale(${k})"/>`).join('')}</svg><canvas aria-hidden="true"></canvas></div>`;
let beat0 = 0;
const outQ = (t) => 1 - Math.pow(1 - cl(t), 4);
const beat = (k, now) => {
  const b = CALM ? 0 : (now - beat0) / 1000;
  return 0.014 * Math.min(1, b / 1.5) * Math.sin(b * 1.7 - k * 0.45);
};
function digit(x, s, cx, cy, c, a = 1) {
  if (s === '' || a <= 0 || c < 2) return;
  x.save();
  x.globalAlpha = a;
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#fff';
  x.font = `800 ${(c * (s.length > 1 ? 0.46 : 0.54)).toFixed(2)}px PN,sans-serif`;
  x.fillText(s, cx, cy + c * 0.155);
  x.restore();
}
/* the number comes up from inside the heart and leaves upwards. u: -1 below, 0 in place, 1 gone */
function digitAt(x, s, cx, cy, c, u) {
  if (s === '' || Math.abs(u) >= 1 || c < 2) return;
  if (!u) {
    digit(x, s, cx, cy, c);
    return;
  }
  x.save();
  x.beginPath();
  hp(x, cx, cy, c * 0.985);
  x.clip();
  digit(x, s, cx, cy - u * c * 0.86, c * (1 - Math.abs(u) * 0.25), 1 - Math.pow(Math.abs(u), 2));
  x.restore();
}
/* ---- feelings: small hearts with an expression ---- */
const FEEL = ['Αγαπώ!', 'Συγκίνηση', 'Έκπληξη', 'Περιέργεια'],
  FX = [
    '<path d="M25 39q8-11 16 0M59 39q8-11 16 0"/><path class="fl" d="M33 53h34q-3 19-17 19t-17-19z"/>',
    '<path d="M26 36q7 8 15 0M59 36q8 8 15 0M40 62q10 8 20 0"/><path class="dr" d="M70 45q8 10 0 14q-8-4 0-14z"/>',
    '<path d="M26 26q7-5 14-1M60 25q7-4 14 1"/><circle class="fl" cx="33" cy="39" r="5"/><circle class="fl" cx="67" cy="39" r="5"/><ellipse class="fl" cx="50" cy="62" rx="7" ry="9"/>',
    '<path d="M59 25q8-6 16-1M39 60q10 7 21-1"/><circle class="fl" cx="34" cy="40" r="4.6"/><circle class="fl" cx="67" cy="38" r="4.6"/>',
  ],
  face = (k) =>
    `<svg class="fc" viewBox="0 0 100 95" aria-hidden="true"><path class="bo" d="${D}" fill="url(#fg)"/><g>${FX[k - 1]}</g></svg>`,
  share = (g, i) => (g && g.n ? (g.k[i] || 0) / g.n : 0);
function reactGo(e, s) {
  man(e, s);
  const B = [...e.querySelectorAll('.rx button')],
    ln = e.querySelector('.rxl');
  if (!B.length) return;
  let was = null;
  const puff = (b, n) => {
    if (CALM || document.hidden) return;
    const r = b.getBoundingClientRect(),
      a = stage.parentElement.getBoundingClientRect();
    float(n, r.left - a.left + r.width / 2, r.top - a.top + 6);
  };
  e._sync = () => {
    const g = agg[cur.q],
      mine = store.v[cur.q] || 0;
    B.forEach((b, i) => {
      b.classList.toggle('me', mine === i + 1);
      b.setAttribute('aria-pressed', String(mine === i + 1));
      b.querySelector('em').textContent = (mine || MON) && g && g.n ? Math.round(share(g, i) * 100) + '%' : '';
      if (was && g) {
        const n = (g.k[i] || 0) - (was[i] || 0);
        if (n > 0 && mine !== i + 1) puff(b, Math.min(5, n));
      }
    });
    e.querySelector('.rxb').classList.toggle('did', !!mine || !!MON);
    if (g) was = g.k.slice();
    ln.textContent = !mine
      ? 'Ποια είναι η αντίδραση σου;'
      : g && g.n > 1
        ? `Αντέδρασαν ${g.n.toLocaleString('el-GR')} μαζί σου.`
        : 'Η πρώτη αντίδραση είναι δική σου!';
  };
  B.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (MON) return;
        const n = store.v[cur.q] !== i + 1;
        if (n) send(cur.q, i + 1);
        puff(b, n ? 9 : 4);
        if (!CALM)
          b.firstChild.animate([{ transform: 'none' }, { transform: 'scale(1.3) rotate(-7deg)', offset: 0.35 }, { transform: 'none' }], {
            duration: 620,
            easing: 'cubic-bezier(.3,0,.2,1)',
          });
        e._sync();
      }),
  );
  e._sync();
}
/* one big, the others around it: never a list, so that it does not look like the ranking */
const cloud = (L) =>
    `<div class="cl n${L.length}">${L.map((x, i) => `<figure class="pop" style="--d:${300 + i * 170}ms;--b:${(i * 0.7).toFixed(1)}s;--z:${x.z.toFixed(2)}"><div class="bob">${x.h}</div><figcaption>${x.c}</figcaption></figure>`).join('')}</div>`,
  pct = (p) => Math.round(p * 100) + '%';
function moodsGo(e, s) {
  e._ph = () => {
    e.querySelectorAll('.mh').forEach((m, i) => {
      const p = pic(s.rows[i].photo);
      if (p && !m.firstChild) m.innerHTML = `<img class="${s.rows[i].cut ? 'cut' : ''}" src="${p}" alt="">`;
    });
    const n = s.rows.find((r) => r.photo && !pic(r.photo));
    if (n && !MON) {
      wantT = 0;
      need(n.photo);
    }
  };
  e._ph();
}
/* ---- the quiz: everybody learns the right answer together, when the time is over ---- */
const right = (P) => P.filter(([q, ok]) => store.v[q] === ok).length,
  OKP = 'M4.5 12.8l5 5L19.5 7',
  NOP = 'M6 6l12 12M18 6L6 18';
function quizGo(e) {
  const B = [...e.querySelectorAll('.opts button')],
    tb = e.querySelector('.tb'),
    ver = e.querySelector('.ver b'),
    ln = e.querySelector('.ver p');
  let told = !!cur.ok,
    was = '';
  const open = () => cur.on && !cur.ok && (!cur.end || cur.end > Date.now() + skew);
  e._sync = () => {
    const c = cur,
      mine = store.v[c.q] || 0,
      g = agg[c.q] || { n: 0, k: [] },
      o = open();
    was = o + '|' + !!c.ok;
    e.classList.toggle('done', !!c.ok);
    e.classList.toggle('shut', !o);
    B.forEach((b, i) => {
      const y = c.ok === i + 1,
        x = !!c.ok && mine === i + 1 && !y,
        p = g.n ? (g.k[i] || 0) / g.n : 0;
      b.classList.toggle('me', mine === i + 1);
      b.classList.toggle('yes', y);
      b.classList.toggle('bad', x);
      b.querySelector('.tk path').setAttribute('d', y ? OKP : x ? NOP : '');
      b.querySelector('i').style.transform = `scaleX(${c.ok ? p : 0})`;
      b.querySelector('em').textContent = c.ok && g.n ? Math.round(p * 100) + '%' : '';
      b.disabled = !o || !!MON;
      b.setAttribute('aria-pressed', String(mine === i + 1));
    });
    const all = [...(c.past || []), [c.q, c.ok]],
      n = right(all);
    ver.className = c.ok && mine ? (mine === c.ok ? 'win' : 'lose') : '';
    ver.textContent = c.ok ? (MON ? '' : mine === c.ok ? 'Σωστά!' : mine ? 'Λάθος απάντηση' : 'Δεν απάντησες') : o ? '' : 'Τέλος χρόνου!';
    ln.textContent = c.ok
      ? MON
        ? ''
        : `Έχεις ${n} ${n === 1 ? 'σωστή' : 'σωστές'} στις ${all.length}.`
      : o
        ? mine
          ? 'Μπορείς να την αλλάξεις μέχρι να τελειώσει ο χρόνος.'
          : 'Διάλεξε την απάντησή σου.'
        : 'Σε λίγο η σωστή απάντηση.';
    if (c.ok && !told) {
      told = true;
      const y = B[c.ok - 1];
      if (!CALM)
        y.animate([{ transform: 'none' }, { transform: 'scale(1.035)', offset: 0.35 }, { transform: 'none' }], {
          duration: 800,
          easing: 'cubic-bezier(.3,0,.2,1)',
        });
      if (mine === c.ok) {
        heat = 0.7;
        if (!MON) float(14);
      }
    }
  };
  B.forEach(
    (b) =>
      (b.onclick = () => {
        if (!open() || MON) return;
        send(cur.q, +b.dataset.v);
        e._sync();
      }),
  );
  e._sync();
  const bar = tb.firstChild;
  e._tick = () => {
    if (cur.end) bar.style.transform = `scaleX(${cl((cur.end - Date.now() - skew) / (cur.len || 1))})`;
    else bar.style.transform = `scaleX(${MON === 'pre' ? 1 : 0})`;
    if (was !== open() + '|' + !!cur.ok) e._sync();
  };
}
function scoreGo(e, s) {
  const P = s.past || [],
    n = right(P),
    did = P.filter(([q]) => store.v[q]).length,
    of = P.length;
  e.querySelector('.pts b').textContent = MON ? '–' : n;
  e.querySelector('.pts span').textContent = 'στα ' + of;
  e.querySelector('.hs').innerHTML = P.map(
    ([q, ok], i) =>
      `<svg viewBox="0 0 100 95" class="${store.v[q] === ok && !MON ? 'y' : ''} up" style="--d:${350 + i * 110}ms" aria-hidden="true"><path d="${D}"/></svg>`,
  ).join('');
  e.querySelector('.ok1').textContent = MON
    ? 'Εδώ ο καθένας βλέπει το δικό του σκορ.'
    : !did
      ? 'Το έχασες αυτή τη φορά, μείνε μαζί μας!'
      : n === of
        ? 'Κέρδισες! Τα βρήκες όλα.'
        : n / of >= 0.6
          ? 'Μπράβο, τα πήγες πολύ καλά!'
          : n
            ? 'Καλή προσπάθεια, την επόμενη φορά θα κερδίσεις!'
            : 'Αυτή τη φορά δεν σου βγήκε, θα υπάρξει και επόμενη!';
  e.querySelector('.soft').textContent = s.avg ? `Η κοινότητα μας βρήκε κατά μέσο όρο ${num(s.avg)} στις ${of}.` : '';
  if (!MON && of && n === of)
    setTimeout(() => {
      if (el === e) float(40);
    }, 1600);
}
function hearts(now) {
  if (!el) return;
  for (const c of el.querySelectorAll('.hb>canvas')) {
    const h = c.parentElement,
      w = h.offsetWidth;
    if (!w) continue;
    const z = Math.ceil(w * 1.12 * dpr);
    if (c.width !== z) {
      c.width = c.height = z;
    }
    const x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w * 1.12, w * 1.12);
    const txt = h.dataset.t || '';
    if (txt && h._n === undefined) h._n = now + (tr ? 1e9 : 260);
    if (txt && !tr && h._n > now + 900) h._n = now + 120;
    const na = txt ? (now - h._n) / 1000 : 9,
      p = (k) => (w / Math.pow(RR, LN - 1 - k)) * (1 + beat(k, now) + 0.055 * Math.sin(Math.PI * cl((na - 0.18 - k * 0.085) / 0.62)));
    for (let i = LN - 1; i >= 0; i--) fold(x, w * 0.56, w * 0.56, p(i), i ? p(i - 1) : 0, i, -i);
    /* the heart fills up and becomes one, so that a word can stand in it */
    if (h._fill) {
      x.globalAlpha = CALM ? 1 : io((now - h._fill) / 900);
      fold(x, w * 0.56, w * 0.56, p(4) + 1, 0, 3, 0);
      x.globalAlpha = 1;
    }
    const off = +h.dataset.off || 0;
    digitAt(x, txt, w * 0.56, w * 0.56, p(0), CALM ? 0 : off ? outQ((now - off) / 600) : -(1 - outQ(na / 0.95)));
  }
}
$('love').innerHTML = mini();
const card = (s) =>
  s.name
    ? `<div class="who"><div class="pic">${hb(s.photo ? '' : String(s.n || ''))}<div class="man"></div></div><h2 class="up" style="--d:140ms">${esc(s.name)}</h2>${s.song ? `<p class="up" style="--d:220ms">${esc(s.song)}</p>` : ''}</div>`
    : '';
/* the breaks: the snippet of the team in the place of the photo */
const SPK =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.6L13 19V5L7.6 9.5z"/><path class="w" d="M16.2 9a4.2 4.2 0 0 1 0 6M18.6 6.6a7.6 7.6 0 0 1 0 10.8"/><path class="x" d="m16.4 9.6 5 5m0-5-5 5"/></svg>',
  filmCard = (s) =>
    `<div class="who"><div class="clip pop" style="--d:120ms">${mini('ld')}<button class="snd" hidden>${SPK}<span></span></button></div><h2 class="up" style="--d:180ms">${esc(s.name)}</h2>${s.song ? `<p class="up" style="--d:250ms">${esc(s.song)}</p>` : ''}</div>`;
let store = {};
try {
  store = JSON.parse(localStorage.getItem('evfl') || '{}');
} catch (e) {}
const keep = () => {
  try {
    localStorage.setItem('evfl', JSON.stringify(store));
  } catch (e) {}
};
store.d = store.d || Math.random().toString(36).slice(2) + Date.now().toString(36);
store.v = store.v || {};
keep();

/* ---------- background: a calm gradient that lights up a little when people vote ---------- */
let W = 0,
  H = 0,
  dpr = 1,
  heat = 0,
  lastBg = 0;
const fx = $('fx').getContext('2d');
function size() {
  W = app.clientWidth;
  H = app.clientHeight;
  if (!W || !H) return;
  app.style.setProperty('--vw', W / 100 + 'px');
  app.style.setProperty('--vh', H / 100 + 'px');
  app.style.setProperty('--top', stage.offsetTop + 'px');
  dpr = Math.min(2, devicePixelRatio || 1);
  bd.canvas.width = Math.round(W * Math.min(1.5, dpr));
  bd.canvas.height = Math.round(H * Math.min(1.5, dpr));
  fx.canvas.width = W * dpr;
  fx.canvas.height = H * dpr;
  if (tr) {
    tr.C = coverS();
    if (tr.done) tr.B = middle(spot());
  }
  lastBg = 0;
  fit();
}
const lerp = (a, b, t) => a + (b - a) * t,
  cl = (v) => Math.max(0, Math.min(1, v)),
  mixC = (a, b, t) =>
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
const boxQ = [];
function boxIn(l, n, then) {
  const sp = l.querySelector('span'),
    put =
      then ||
      (() => {
        sp.textContent = n;
        l.classList.remove('no');
        sp.classList.remove('nm');
        void sp.offsetWidth;
        sp.classList.add('nm');
      });
  if (CALM) {
    put();
    return;
  }
  const w = boxQ.findIndex((b) => b.l === l);
  if (w >= 0) {
    boxQ[w].c.remove();
    boxQ.splice(w, 1);
  }
  const c = document.createElement('canvas');
  l.appendChild(c);
  boxQ.push({ l, c, put, t0: performance.now() + boxQ.length * 160 });
}
function boxes(now) {
  for (let q = boxQ.length - 1; q >= 0; q--) {
    const b = boxQ[q],
      t = (now - b.t0) / 1000,
      p = t / 2.1;
    if (t < 0) continue;
    if (!b.l.isConnected || p >= 1) {
      if (!b.did) b.put();
      b.c.remove();
      boxQ.splice(q, 1);
      continue;
    }
    const w = b.l.clientWidth,
      h = b.l.clientHeight,
      z = dpr;
    if (b.c.width !== Math.round(w * z) || b.c.height !== Math.round(h * z)) {
      b.c.width = Math.round(w * z);
      b.c.height = Math.round(h * z);
    }
    const x = b.c.getContext('2d');
    x.setTransform(z, 0, 0, z, 0, 0);
    x.clearRect(0, 0, w, h);
    const Z = 6,
      r = 1.36,
      e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p),
      k0 = Z * e,
      c0 = h * 0.74 * (1 - Math.pow(1 - cl(t / 0.7), 3)),
      mid = Math.sin(Math.PI * cl(p)) ** 2,
      op = io((p - 0.5) / 0.42),
      sz = (k) => (k >= 0 ? c0 * Math.pow(r, k) * (1 + mid * 0.13 * k * k) : c0 * Math.max(0, 1 + k)),
      fly = 1 + op * op * 9,
      cx = w / 2,
      cy = h * 0.5,
      L = [];
    if (!b.did && p > 0.5) {
      b.did = 1;
      b.put();
    }
    for (let j = -1; j <= Z; j++) {
      const k = k0 - j;
      if (k > -1) L.push([j, Math.max(0, k), sz(k) * fly * (j < 0 ? cl(t / 0.5) : 1)]);
    }
    L.forEach(([j, k, s], i) => {
      const n = i + 1 < L.length ? L[i + 1][2] : 0;
      if (n < w * 4) fold(x, cx, cy, s, n, k, j);
    });
    if (op > 0) {
      x.save();
      x.globalCompositeOperation = 'destination-out';
      x.beginPath();
      hp(x, cx, cy, w * 3.4 * op * op);
      x.fill();
      x.restore();
    }
  }
}
let flow = 0;
const bd = $('bd').getContext('2d');
function drawBg(t) {
  const dt = t - lastBg;
  if (dt < 48) return;
  lastBg = t;
  flow += CALM ? 0 : Math.min(0.1, dt / 1000) * (0.05 + heat * 0.25);
  {
    const q = bd.canvas.width / W;
    bd.setTransform(q, 0, 0, q, 0, 0);
    bd.clearRect(0, 0, W, H);
    const wide = W > H,
      cx = wide ? W * 0.84 : W * 0.92,
      cy = wide ? H * 0.72 : H * 0.8,
      c = Math.max(W, H) * 0.1,
      r = 1.42,
      far = Math.hypot(W, H) * 2.6,
      f = flow % 1,
      j0 = Math.floor(flow);
    let n = 0;
    while (c * Math.pow(r, n) < far) n++;
    for (let i = n; i >= -1; i--) {
      const S = (k) => (k < 0 ? c * f : c * Math.pow(r, k + f));
      fold(bd, cx, cy, S(i), i < 0 ? 0 : S(i - 1), 4, j0 - i);
    }
  }
  heat *= 0.93;
  const k = heat.toFixed(2);
  if (k !== drawBg.k) {
    drawBg.k = k;
    $('bg').style.opacity = k;
  }
}

/* ---------- the transition: the heart of this scene comes towards the viewer, level after level, and settles as the heart of the next one ---------- */
const parts = [];
let tr = null;
const outE = (t) => 1 - Math.pow(1 - cl(t), 3),
  inE = (t) => Math.pow(cl(t), 2.6),
  spring = (t) => {
    t = cl(t);
    return 1 - Math.cos(t * Math.PI * 2.4) * Math.exp(-t * 5.2);
  };
function coverS() {
  let s = Math.max(W, H);
  const t = document.createElement('canvas').getContext('2d');
  for (; s < W * 9 + H * 9; s *= 1.05) {
    const f = (x, y) => t.isPointInPath(HP, ((x - W / 2) * 100) / s + 50, ((y - H * 0.47) * 100) / s + 45.6);
    if (
      [
        [0, 0],
        [W, 0],
        [0, H],
        [W, H],
        [W / 2, 0],
        [W / 2, H],
      ].every((p) => f(...p))
    )
      break;
  }
  return s * 1.05;
}
const io = (t) => {
  t = cl(t);
  return t * t * (3 - 2 * t);
};
function spot() {
  const h = el && el.querySelector('.hb');
  if (!h || !h.offsetWidth) return null;
  const a = app.getBoundingClientRect(),
    r = h.getBoundingClientRect();
  return {
    x: r.left - a.left + r.width / 2,
    y: r.top - a.top + r.width * 0.456,
    c: r.width / Math.pow(RR, LN - 1),
    t: h.dataset.off ? '' : h.dataset.t || '',
    h,
  };
}
/* whatever happens (hidden tab, slow phone, an error), the next scene always ends up on the screen */
function finishTr() {
  const T = tr;
  if (!T) return;
  tr = null;
  fx.canvas.style.opacity = 1;
  fx.globalAlpha = 1;
  fx.globalCompositeOperation = 'source-over';
  if (!T.done) {
    T.done = true;
    T.swap();
  }
  if (!T.open) {
    T.open = true;
    T.start();
  }
  T.end();
}
/* the travelling heart lives in the middle of the screen; hearts elsewhere stay where they are */
const MID = 0.45,
  middle = (q) => (q && Math.abs(q.x - W / 2) < W * 0.05 && Math.abs(q.y - H * MID) < H * 0.05 ? q : null);
/* ---- two lighter ways to change scene; the big heart stays for the artists ---- */
const KIND = {
    quiz: 'bands',
    news: 'bands',
    social: 'bands',
    semis: 'bands',
    board: 'tiles',
    top5: 'tiles',
    mood: 'tiles',
    moods: 'tiles',
    score: 'tiles',
  },
  tint = (d, o) => {
    const p = o ? ['B', 'M', 'A'] : ['A', 'M', 'B'];
    return p.map((k) => css(r3(PAL[k], d)));
  };
function turn(T, cover, open) {
  if (cover && !T.done) {
    T.done = true;
    T.swap();
  }
  if (open && T.done && !T.open) {
    T.open = true;
    T.start();
  }
}
/* wide ribbons cross the screen one after the other and leave from the other side */
function drawBands(t) {
  const T = tr,
    N = 6,
    A = -0.3,
    L = Math.abs(W * Math.cos(A)) + Math.abs(H * Math.sin(A)) + 40,
    Q = Math.abs(W * Math.sin(A)) + Math.abs(H * Math.cos(A)) + 40,
    b = Q / N,
    R = L + b * 1.2;
  if (t >= 2) return finishTr();
  turn(T, t >= 1, t >= 1.02);
  fx.save();
  fx.translate(W / 2, H / 2);
  fx.rotate(A);
  for (let i = 0; i < N; i++) {
    const d = (i % 2 ? N - i : i) * 0.055,
      a = io((t - d) / 0.68),
      z = io((t - 1.04 - d) / 0.68),
      x1 = -R / 2 + R * a + (a >= 1 ? b : 0),
      x0 = -R / 2 - b + (R + b * 2) * z,
      y = -Q / 2 + b * i;
    if (x1 - x0 < 2 || z >= 1) continue;
    const g = fx.createLinearGradient(-L / 2, 0, L / 2, b),
      C = tint(0.25 + 0.5 * ((i * 2) % 3) * 0.5, i % 2);
    C.forEach((c, k) => g.addColorStop(k / 2, c));
    fx.fillStyle = g;
    fx.beginPath();
    const r = Math.min(b / 2, (x1 - x0) / 2);
    fx.roundRect(x0, y - 0.7, x1 - x0, b + 1.4, r);
    fx.fill();
    /* where the ribbons are straight there is no gap between the round ends */
    if (a >= 1 && z <= 0) fx.fillRect(-R / 2, y - 0.7, R, b + 1.4);
  }
  fx.restore();
}
/* many hearts bloom from the middle until they cover everything, then they open in the same order */
function drawTiles(t) {
  const T = tr,
    c = Math.max(74, Math.max(W, H) / 8),
    nx = Math.ceil(W / c / 2) + 1,
    ny = Math.ceil(H / c / 2) + 1,
    far = Math.hypot(W / 2, H / 2) + c;
  if (t >= 2.1) return finishTr();
  turn(T, t >= 1.02, t >= 1.04);
  const P = [];
  for (let y = -ny; y <= ny; y++)
    for (let x = -nx; x <= nx; x++) {
      const px = W / 2 + (x + (y & 1 ? 0.5 : 0)) * c,
        py = H * MID + y * c * 0.86;
      P.push([px, py, Math.hypot(px - W / 2, py - H * MID) / far, x + y]);
    }
  P.sort((a, b) => b[2] - a[2]);
  if (t < 1.02) {
    for (const [x, y, d, j] of P) {
      const s = io((t - d * 0.42) / 0.6) * c * 2.5;
      if (s > 1) fold(fx, x, y, s, 0, d * 7, Math.abs(j));
    }
    return;
  }
  for (const [x, y, d, j] of P) fold(fx, x, y, c * 2.5, 0, d * 7, Math.abs(j));
  for (const [x, y, d] of P) {
    const s = io((t - 1.1 - d * 0.36) / 0.6) * c * 2.5;
    if (s > 1) cutOut(x, y, s);
  }
}
function drawTr(now) {
  /* the first moment the drawn heart melts over the one of the page */
  fx.canvas.style.opacity = tr.kind || !tr.A ? 1 : cl((now - tr.t0) / 340);
  if (tr.kind) return (tr.kind === 'bands' ? drawBands : drawTiles)((now - tr.t0) / 1000);
  const T = tr,
    t = (now - T.t0) / 1000,
    du = T.tease ? 3.7 : 2.15,
    Z = T.tease ? 14 : 8,
    p = cl(t / du),
    e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p),
    z = Z * e,
    D0 = { x: W / 2, y: H * MID, c: Math.min(W * 0.3, H * 0.17, 150) };
  if (p >= 1) {
    finishTr();
    return;
  }
  const A = T.A,
    B = T.B || D0,
    F = A || { x: B.x, y: B.y, c: B.c },
    mo = io(p * 1.25),
    cx = lerp(F.x, B.x, mo),
    cy = lerp(F.y, B.y, mo),
    c0 = lerp(F.c, B.c, mo) * (A ? 1 : outE(t / 0.75)),
    mid = Math.sin(Math.PI * cl(p * 1.02)) ** 2,
    op = io((p - (T.tease ? 0.66 : 0.5)) / (T.tease ? 0.34 : 0.5)),
    fly = Math.pow(34, op * op),
    last = T.B || !T.done ? Z - LN + 1 : Z + 1,
    sz = (k) =>
      k >= 0 ? c0 * Math.pow(RR, k) * (1 + mid * 0.075 * k * k) * (A ? 1 + beat(k, now) * (1 - io(t / 0.6)) : 1) : c0 * Math.max(0, 1 + k);
  if (!T.done && (sz(z + LN - 1) > T.C * 1.3 || p > 0.52)) {
    T.done = true;
    T.swap();
    T.B = middle(spot());
    if (T.B) el.classList.add('hold');
    return drawTr(now);
  }
  if (T.done && !T.open && op > (T.tease ? 0.3 : 0.02)) {
    T.open = true;
    T.start();
  }
  const L = [];
  for (let j = -LN + 1; j <= Z; j++) {
    const k = z - j;
    if (k <= -1) continue;
    L.push([j, k, sz(k) * (j < last ? fly : 1)]);
  }
  let hole = false;
  const h = sz(z - last + 1) * fly;
  for (let q = 0; q < L.length; q++) {
    const [j, k, s] = L[q];
    if (!hole && j >= last && op > 0 && T.done) {
      hole = true;
      cutOut(cx, cy, h);
    }
    const nx = q + 1 < L.length ? L[q + 1][2] : 0;
    if (nx > T.C * 1.6) continue;
    fold(fx, cx, cy, s, j === last - 1 && op > 0 ? Math.min(s * 0.98, Math.max(nx, h * 0.98)) : nx, Math.max(0, k), j);
  }
  if (!hole && op > 0 && T.done) cutOut(cx, cy, h);
  /* number and line */
  {
    const same = A && A.t && A.t === T.num,
      cc = sz(0),
      go = p - (T.tease ? 0.72 : 0.45);
    if (A && A.t && !(same && T.tease)) digitAt(fx, A.t, cx, cy, cc, cl(t / 0.55) ** 2);
    if (T.tease && T.num !== '') {
      const stay = !T.done || (T.B && T.B.t === T.num);
      digitAt(fx, T.num, cx, cy, cc, !stay && go > 0 ? cl(go / 0.13) ** 2 : same ? 0 : -(1 - outQ((t - 0.5) / 0.95)));
    }
  }
  if (T.tease && T.label) {
    const a = io((p - 0.14) / 0.12) * (1 - io((p - 0.66) / 0.1));
    if (a > 0) {
      const g = fx.createLinearGradient(0, H * 0.62, 0, H);
      g.addColorStop(0, 'rgba(14,4,56,0)');
      g.addColorStop(0.55, 'rgba(14,4,56,.84)');
      g.addColorStop(1, 'rgba(14,4,56,.94)');
      fx.globalAlpha = a;
      fx.fillStyle = g;
      fx.fillRect(0, H * 0.62, W, H * 0.38);
      const fs = Math.min(27, Math.max(19, W * 0.052));
      fx.font = `700 ${fs}px PN,sans-serif`;
      const Q = wrap(T.label, Math.min(W * 0.84, 460));
      Q.forEach((l, i) => txtc(l, W / 2, H * 0.84 + fs * 1.28 * (i - (Q.length - 1) / 2) + (1 - a) * 12, fs, a));
    }
  }
  fx.globalAlpha = 1;
}
function cutOut(cx, cy, h) {
  fx.save();
  fx.globalCompositeOperation = 'destination-out';
  fx.fillStyle = '#000';
  fx.beginPath();
  hp(fx, cx, cy, h);
  fx.fill();
  fx.restore();
}
function txtc(s, x, y, f, a) {
  fx.save();
  fx.globalAlpha = a;
  fx.textAlign = 'center';
  fx.textBaseline = 'middle';
  fx.fillStyle = '#fff';
  fx.font = `800 ${f}px PN,sans-serif`;
  fx.fillText(s, x, y + f * 0.04);
  fx.restore();
}
function wrap(t, w) {
  const o = [];
  let l = '';
  for (const k of t.split(' ')) {
    const n = l ? l + ' ' + k : k;
    if (l && fx.measureText(n).width > w) {
      o.push(l);
      l = k;
    } else l = n;
  }
  if (l) o.push(l);
  return o;
}
/* small hearts */
function burst(x, y, n = 22, pw = 1) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283,
      v = (130 + Math.random() * 420) * pw;
    parts.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 160 * pw,
      s: 8 + Math.random() * 17,
      r: (Math.random() - 0.5) * 0.9,
      w: (Math.random() - 0.5) * 5,
      c: ['#f610ff', '#f610ff', '#7a4dff', '#aef36f'][i % 4],
      l: 0,
      m: 0.9 + Math.random() * 0.7,
      g: 520,
    });
  }
}
function float(n = 1, x0, y0) {
  for (let i = 0; i < n && parts.length < 150; i++) {
    const r = $('love').getBoundingClientRect();
    parts.push({
      x: (x0 ?? r.left + 23) + (Math.random() - 0.5) * 34,
      y: y0 ?? r.top + 10,
      vx: (Math.random() - 0.5) * 36,
      vy: -(120 + Math.random() * 130),
      s: 9 + Math.random() * 9,
      r: 0,
      w: (Math.random() - 0.5) * 1.2,
      c: ['#f610ff', '#ff7bff', '#8d63ff', '#aef36f'][(Math.random() * 4) | 0],
      l: -i * 0.07,
      m: 2 + Math.random() * 1.2,
      g: -10,
      sw: 16 + Math.random() * 24,
      ph: Math.random() * 6,
    });
  }
}
const lime = (() => {
  const g = fx.createLinearGradient(16, 0, 74, 95);
  g.addColorStop(0, '#e2ffb4');
  g.addColorStop(1, '#6fc93a');
  return g;
})();
let lt = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (!W || !H) return;
  try {
    frame(now);
  } catch (e) {
    console.warn('frame', e);
    if (tr)
      try {
        finishTr();
      } catch (_) {
        tr = null;
      }
    parts.length = 0;
  }
}
function frame(now) {
  const dt = Math.min(0.05, (now - lt) / 1000);
  lt = now;
  drawBg(now);
  hearts(now);
  if (el && el._frame) el._frame(now);
  boxes(now);
  if (!tr && !parts.length) {
    if (fx.dirty) {
      fx.setTransform(1, 0, 0, 1, 0, 0);
      fx.clearRect(0, 0, fx.canvas.width, fx.canvas.height);
      fx.dirty = false;
    }
    return;
  }
  fx.dirty = true;
  fx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fx.globalAlpha = 1;
  fx.globalCompositeOperation = 'source-over';
  fx.clearRect(0, 0, W, H);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.l += dt;
    if (p.l < 0) continue;
    if (p.l > p.m) {
      parts.splice(i, 1);
      continue;
    }
    p.vy += p.g * dt;
    if (p.g > 0) {
      p.vx *= 0.985;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.r += p.w * dt;
    const u = p.l / p.m;
    fx.save();
    fx.translate(p.x + (p.sw ? Math.sin(p.l * 3 + p.ph) * p.sw : 0), p.y);
    fx.rotate(p.r);
    const s = p.s * Math.min(1, p.l * 9);
    fx.scale(s / 100, s / 100);
    fx.translate(-50, -46);
    fx.globalAlpha = Math.min(1, (1 - u) * 2.6);
    if (p.c === '#aef36f') {
      fx.fillStyle = lime;
      fx.fill(HP);
    } else fx.drawImage(SP[p.c === '#7a4dff' || p.c === '#8d63ff' ? 1 : 0], -1, 0, 102, 97.9);
    fx.restore();
  }
  if (tr) drawTr(now);
}

/* ---------- scenes ---------- */
const photos = {};
let cur = null,
  el = null,
  agg = {},
  wantT = 0;
const pic = (id) => photos[id] || '';
function need(id) {
  if (id && !photos[id] && Date.now() - wantT > 1500) {
    wantT = Date.now();
    Net.send({ t: 'need', id });
  }
}
const VG = (id) =>
    `<linearGradient id="${id}" x1=".1" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#ff8cf2"/><stop offset=".5" stop-color="#d52df2"/><stop offset="1" stop-color="#6d1fe6"/></linearGradient>`,
  five = () =>
    `<svg class="five" viewBox="-2 -2 604 99" aria-hidden="true"><defs><clipPath id="fv"><rect x="-2" y="-4" width="0" height="104"/></clipPath></defs>${[0, 1].map((k) => `<g ${k ? 'clip-path="url(#fv)"' : 'class="ol"'}>${[0, 1, 2, 3, 4].map((i) => (k ? `<image href="${SU[0]}" x="${i * 125 - 1}" y="0" width="102" height="97.9"/>` : `<path d="${D}" transform="translate(${i * 125} 0)"/>`)).join('')}</g>`).join('')}</svg>`;
/* on the quiet scenes the two logos of the header come down into the picture */
const LOGOS = '<div class="logos" aria-hidden="true"><i></i><s></s><i></i></div>',
  clockOf = (s) =>
    s.until
      ? `<div class="clock up" style="--d:600ms">${['μέρες', 'ώρες', 'λεπτά', 'δεύτερα'].map((x) => `<div><b>00</b><span>${x}</span></div>`).join('')}</div>`
      : '';
function logos() {
  const top = $('top'),
    box = el && el.querySelector('.logos'),
    p = top.getBoundingClientRect();
  /* when the show begins its logo stands inside the heart, so the one of the header steps aside */
  top.classList.toggle('one', !!el && el.classList.contains('s-start'));
  [...top.querySelectorAll(':scope > img')].forEach((g, i) => {
    if (!box) {
      g.style.transform = '';
      return;
    }
    const q = box.querySelectorAll('i')[i];
    if (!q) return;
    const r = q.getBoundingClientRect();
    if (r.height && g.offsetHeight)
      g.style.transform = `translate(${(r.left - p.left - g.offsetLeft).toFixed(1)}px,${(r.top - p.top - g.offsetTop).toFixed(1)}px) scale(${(r.height / g.offsetHeight).toFixed(4)})`;
  });
}
const S = {
  wait: (s) => ({ cls: 's-wait', h: `${hb(String(s.n || ''))}<h1 class="big">${words(s.text, 150)}</h1>` }),
  reveal: (s) => ({
    cls: 's-reveal',
    h: `<div class="pic">${hb(pic(s.photo) ? '' : String(s.n || ''))}<div class="man"></div></div><div class="txt"><h1>${words(s.name, 240)}</h1>${s.song ? `<p class="song up" style="--d:700ms">«${esc(s.song)}»</p>` : ''}</div>${s.q ? `<div class="rxb up" style="--d:1100ms"><p class="soft rxl"></p><div class="rx" role="group" aria-label="Ποια είναι η αντίδραση σου;">${FEEL.map((f, i) => `<button aria-label="${f}">${face(i + 1)}<span>${f}</span><em></em></button>`).join('')}</div></div>` : ''}`,
    go: reactGo,
  }),
  mood: (s) => {
    const n = s.c.reduce((a, b) => a + b, 0) || 1,
      L = s.c
        .map((q, i) => ({ f: i + 1, p: q / n }))
        .filter((x) => x.p)
        .sort((a, b) => b.p - a.p);
    return {
      cls: 's-mood',
      h: `<div class="qh"><p class="qn up">${esc(s.text)}</p><h1 class="big">${words(s.name, 120)}</h1></div>${cloud(L.map((x) => ({ z: 0.72 + 0.28 * Math.sqrt(x.p / L[0].p), h: face(x.f), c: `<b>${pct(x.p)}</b><span>${FEEL[x.f - 1]}</span>` })))}`,
    };
  },
  moods: (s) => ({
    cls: 's-mood all',
    h: `<h1 class="big">${words(s.text, 120)}</h1>${cloud(s.rows.map((r) => ({ z: 0.8 + 0.2 * Math.sqrt(r.p / s.rows[0].p), h: `<span class="mh"></span>${face(r.f)}`, c: `<em>${FEEL[r.f - 1]}</em><b>${esc(r.name)}</b>` })))}`,
    go: moodsGo,
  }),
  vote: (s) => ({
    cls: 's-vote' + (s.clip ? ' film' : ''),
    h: `${s.clip ? filmCard(s) : card(s)}<div class="act">${s.auto ? `<p class="aut up" style="--d:240ms">Στείλε καρδιές σε όλους! ${s.auto[0]} από ${s.auto[1]}</p>` : ''}<h1 class="ask up" style="--d:300ms">${esc(s.text)}</h1><div class="stars" role="radiogroup" aria-label="Από μία έως πέντε καρδιές">${[1, 2, 3, 4, 5].map((v) => `<button role="radio" aria-checked="false" data-v="${v}" class="pop" style="--d:${380 + v * 60}ms" aria-label="${v} ${v === 1 ? 'καρδιά' : 'καρδιές'}"><svg viewBox="-2 -2 104 99" aria-hidden="true"><path class="off0" d="${D}"/><image class="lv" href="${SU[0]}" x="-1" y="0" width="102" height="97.9"/></svg></button>`).join('')}</div><p class="say"></p></div>${s.end ? '<div class="tb"><i></i></div>' : ''}<p class="soft"></p>`,
    go: voteGo,
  }),
  result: (s) => ({
    cls: 's-result',
    h: `${card(s)}<h1 class="ask up" style="--d:160ms">${esc(s.text)}</h1><div class="avg up" style="--d:260ms"><b></b>${five()}</div><div class="dist up" style="--d:450ms"></div><p class="soft up" style="--d:600ms"></p>`,
    go: resultGo,
  }),
  board: (s) => ({
    cls: 's-board',
    h: `<h1 class="big up">${esc(s.text)}</h1><div class="lead"></div><div class="rows"></div>`,
    go: boardGo,
  }),
  poll: (s) => ({
    cls: 's-poll',
    h: `${LOGOS}<h1 class="big">${words(s.text, 80)}</h1><div class="opts">${s.opts.map((o, i) => `<button data-v="${i + 1}" class="up" style="--d:${300 + i * 90}ms"><i></i><span>${esc(o)}</span><em></em></button>`).join('')}</div><p class="soft"></p>`,
    go: pollGo,
  }),
  quiz: (s) => ({
    cls: 's-quiz',
    h: `<div class="qh"><p class="qn up">Ερώτηση ${s.n} από ${s.of}</p><h1 class="big">${words(s.text, 80)}</h1></div><div class="opts">${s.opts.map((o, i) => `<button data-v="${i + 1}" class="up" style="--d:${300 + i * 90}ms"><i></i><span>${esc(o)}</span><em></em><svg class="tk" viewBox="0 0 24 24" aria-hidden="true"><path/></svg></button>`).join('')}</div><div class="tb"><i></i></div><div class="ver" aria-live="polite"><b></b><p class="soft"></p></div>`,
    go: quizGo,
  }),
  score: (s) => ({
    cls: 's-score',
    h: `${LOGOS}<h1 class="big up">Το σκορ σου</h1><div class="pts pop"><b></b><span></span></div><div class="hs"></div><p class="ok1 up" style="--d:900ms"></p><p class="soft up" style="--d:1100ms"></p>`,
    go: scoreGo,
  }),
  semis: (s) => ({
    cls: 's-semis',
    h: `<div class="cols">${[1, 2]
      .map(
        (k) =>
          `<section><h2><em>${k}ος</em> ημιτελικός</h2>${s.d && s.d[k - 1] ? `<p class="soft">${esc(s.d[k - 1])}</p>` : ''}<ol></ol></section>`,
      )
      .join('')}</div>`,
    go: semisGo,
  }),
  news: (s) => ({
    cls: 's-news',
    h: `<a class="hero" target="_blank" rel="noopener"><div class="cap"><b></b></div></a><div class="th">${s.items
      .slice(0, 5)
      .map((a, i) => `<button data-i="${i}">${safe(a.im) ? `<img src="${esc(a.im)}" alt="">` : '<i></i>'}<span>${esc(a.t)}</span></button>`)
      .join('')}</div>`,
    go: newsGo,
  }),
  social: (s) => ({
    cls: 's-social',
    h: `${s.text ? `<h1 class="big">${words(s.text, 60)}</h1>` : ''}<div class="frame"><div class="card pop" style="--d:150ms;aspect-ratio:${s.ar || '9/16'}"><iframe src="${esc(embedOk(s.src))}" title="${esc(s.text || 'Ανάρτηση')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="eager"></iframe></div></div><a href="${esc(safe(s.url))}" target="_blank" rel="noopener">Άνοιγμα στο ${esc(s.site)}</a>`,
  }),
  quote: (s) => ({
    cls: 's-quote',
    h: `<div class="pic">${hb(s.photo ? '' : String(s.n || ''))}<div class="man"></div></div><div class="txt"><blockquote class="${s.text.length > 100 ? 'long' : ''}">${words('«' + s.text.replace(/^[«"“\s]+|[»"”\s]+$/g, '') + '»', 260)}</blockquote><p class="by up" style="--d:900ms">${esc(s.name)}</p></div>`,
    go: man,
  }),
  top5: (s) => ({
    cls: 's-top5',
    h: `<h1 class="big up">Το Top ${Math.min(5, s.arts.length)} σου!</h1><p class="soft up" style="--d:120ms"></p><div class="picks">${s.arts.map((a, i) => `<button class="pk up" data-id="${esc(a.id)}" style="--d:${Math.min(12, i) * 50 + 200}ms"><b></b><span class="im"></span><span class="nm1">${esc(a.name)}</span><em></em></button>`).join('')}</div><button class="go5 up" style="--d:500ms">Πάρε το story σου</button>`,
    go: topGo,
  }),
  welcome: (s) => ({
    cls: 's-welcome',
    h: `${LOGOS}${hb('')}<div class="txt"><h1 class="big">${words(s.text, 200)}</h1>${s.sub ? `<p class="soft up" style="--d:700ms">${esc(s.sub)}</p>` : ''}${clockOf(s)}${s.note ? `<p class="soft up fan" style="--d:1000ms">${esc(s.note)}</p>` : ''}</div>`,
    go: clockGo,
  }),
  start: (s) => ({
    cls: 's-start',
    h: `<canvas class="sl" aria-hidden="true"></canvas><div class="logos" aria-hidden="true"><i></i></div><div class="gw">${hb('')}<img src="sfg.webp" alt="Sing for Greece 2027"></div><div class="txt"><h1>${words(s.word, 500)}</h1><h2 class="big">${words(s.text, 750)}</h2>${s.sub ? `<p class="soft up" style="--d:1250ms">${bold(s.sub, s.who)}</p>` : ''}${s.note ? `<p class="soft up fan" style="--d:1650ms">${esc(s.note)}</p>` : ''}</div>`,
    go: startGo,
  }),
  msg: (s) => ({
    cls: 's-msg',
    h: `${LOGOS}<h1 class="big">${words(s.text, 250)}</h1>${s.sub ? `<p class="soft up" style="--d:700ms">${esc(s.sub)}</p>` : ''}${clockOf(s)}`,
    go: clockGo,
  }),
};
function man(e, s) {
  const m = e.querySelector('.man'),
    b = e.querySelector('.hb'),
    src = pic(s.photo);
  if (!s.photo || m.dataset.id === s.photo) return;
  if (!src) {
    need(s.photo);
    return;
  }
  const had = e.classList.contains('in') && !m.dataset.id && e.dataset.up;
  m.dataset.id = s.photo;
  m.parentElement.classList.add('has');
  if (b.dataset.t && !b.dataset.off) b.dataset.off = performance.now();
  /* a cut-out stands inside the big heart and dissolves towards its tip; any other photo is cropped to the heart */
  m.innerHTML = s.cut
    ? `<svg class="man1" viewBox="0 -12.35 100 107.35" role="img" aria-label="${esc(s.name)}"><defs><clipPath id="mc"><path d="M-20 -60H120V29H100C100 45 90 63 50 95C10 63 0 45 0 29H-20Z"/></clipPath></defs><g clip-path="url(#mc)"><image href="${src}" x="0" y="-12.35" width="100" height="107" preserveAspectRatio="xMidYMax meet"/></g></svg>`
    : `<svg viewBox="0 0 100 95" role="img" aria-label="${esc(s.name)}"><defs><clipPath id="mc"><path d="${D}" transform="translate(9.02 8.22) scale(.8197)"/></clipPath></defs><g clip-path="url(#mc)"><image href="${src}" x="9" y="8" width="82" height="80" preserveAspectRatio="xMidYMin slice"/></g></svg>`;
  const go = () => m.classList.add('go');
  if (e.classList.contains('in') && !tr) requestAnimationFrame(go);
  e._photo = go;
  if (had) heat = 0.6;
}
/* ---- scoreboard: the order the audience last saw, then the changes happen in front of them ---- */
const TRI = '<svg viewBox="0 0 10 8" aria-hidden="true"><path d="M5 0.6 9.4 7.4H0.6Z"/></svg>';
const mark = (b, m) => {
  b.className = 'mv' + (m === 'new' ? ' nw' : m > 0 ? ' u' : m < 0 ? ' d' : '');
  b.innerHTML = m === 'new' ? 'νέο' : m ? TRI + Math.abs(m) : '';
  b.setAttribute('aria-label', m === 'new' ? 'νέα είσοδος' : m > 0 ? `ανέβηκε ${m}` : m < 0 ? `έπεσε ${-m}` : '');
};
function rowOf(r) {
  const d = document.createElement('div');
  d.className = 'row';
  d.dataset.id = r.id;
  d.innerHTML = `<span class="pl"></span><span class="mv"></span><span class="im"></span><span class="nm1">${esc(r.name)}</span><span class="av"></span><div class="bar"></div>`;
  return d;
}
function rowSet(d, r, i, m) {
  d.querySelector('.pl').textContent = i + 1;
  d.querySelector('.av').textContent = num(r.v);
  d.style.setProperty('--p', r.v / 5);
  mark(d.querySelector('.mv'), m);
  const im = d.querySelector('.im'),
    p = pic(r.photo);
  if (p && !im.firstChild) im.innerHTML = `<img src="${p}" alt="">`;
}
function leadSet(e, r, m, anim) {
  const L = e.querySelector('.lead'),
    same = L.dataset.id === r.id;
  /* the newest leader wins, also when it changes again while the previous one is still fading out */
  L._to = r;
  if (same) {
    if (L._out) {
      L._out.onfinish = null;
      L._out.cancel();
      L._out = null;
    }
    L.querySelector('.lv1').textContent = num(r.v);
    mark(L.querySelector('.mv'), m);
    return;
  }
  if (L._out && anim) return;
  const put = () => {
    r = L._to;
    L.dataset.id = r.id;
    L.innerHTML = `<div class="pic">${hb(r.photo ? '' : '1')}<div class="man"></div></div><div class="lt"><div class="pr"><b>1</b><span class="mv"></span></div><h2>${esc(r.name)}</h2>${r.song ? `<p>${esc(r.song)}</p>` : ''}<b class="lv1">${num(r.v)}</b></div>`;
    mark(L.querySelector('.mv'), m);
    e._photo = null;
    man(e, r);
    if (e._photo && e.classList.contains('in') && !tr) requestAnimationFrame(e._photo);
  };
  if (!anim) {
    put();
    return;
  }
  L._out = L.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
  L._out.onfinish = (x) => {
    L._out = null;
    put();
    x.target.cancel();
    L.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' });
  };
}
/* put the rows in this order without taking out and back in the ones that stay: a row that is put in again would replay its entrance */
function place(box, E) {
  const S = new Set(E);
  for (const c of [...box.children]) if (!S.has(c)) c.remove();
  E.forEach((d, i) => {
    if (box.children[i] !== d) box.insertBefore(d, box.children[i] || null);
  });
}
const settle = (box) => box.querySelectorAll(':scope > .up').forEach((d) => d.classList.remove('up')),
  at = (d) => {
    const r = d.getBoundingClientRect();
    return [r.left, r.top];
  },
  still = (d) => d.getAnimations().forEach((a) => a.id === 'mv' && a.cancel()),
  glide = (d, dx, dy, ms, end) => {
    const a = d.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], {
      duration: ms,
      easing: 'cubic-bezier(.6,0,.15,1)',
    });
    a.id = 'mv';
    a.onfinish = a.oncancel = end;
  };
function boardSet(e, rows, prev, anim) {
  if (!rows.length) {
    e.querySelector('.lead').innerHTML = '<p class="soft">Οι πρώτες καρδιές έρχονται σε λίγο.</p>';
    return;
  }
  const box = e.querySelector('.rows');
  if (anim) settle(box);
  const was = new Map([...box.children].map((d) => [d.dataset.id, [d, ...at(d)]])),
    oldLead = (e.querySelector('.lead')._to || {}).id,
    P = new Map((prev || []).map((r, i) => [r.id, i])),
    mk = (r, i) => (!P.size ? 0 : P.has(r.id) ? P.get(r.id) - i : 'new');
  leadSet(e, rows[0], mk(rows[0], 0), anim);
  const rest = rows.slice(1),
    two = rest.length > 10;
  box.classList.toggle('two', two);
  box.style.setProperty('--half', Math.ceil(rest.length / 2));
  const fresh = [],
    els = rest.map((r, k) => {
      const h = was.get(r.id),
        d = h ? h[0] : rowOf(r);
      if (!h) fresh.push([d, r]);
      rowSet(d, r, k + 1, mk(r, k + 1));
      return d;
    });
  place(box, els);
  els.forEach(still);
  e._ids = rows.map((r) => r.id);
  if (!anim) return els;
  let see = null;
  rest.forEach((r, k) => {
    const d = els[k],
      h = was.get(r.id),
      m = mk(r, k + 1);
    if (h) {
      const [x1, y1] = at(d),
        dx = h[1] - x1,
        dy = h[2] - y1;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        d.classList.toggle('lift', m > 0);
        glide(d, dx, dy, 1500, () => d.classList.remove('lift'));
      }
      if (m > 0) {
        see = see || d;
        setTimeout(() => {
          if (d.isConnected) boxIn(d, '', () => {});
        }, 1250);
      }
    } else if (r.id === oldLead)
      d.animate(
        [
          { transform: 'translateY(-70px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 1500, easing: 'cubic-bezier(.6,0,.15,1)', id: 'mv', fill: 'backwards' },
      );
    else {
      see = d;
      d.classList.add('veil');
      setTimeout(() => {
        if (d.isConnected) boxIn(d, '', () => d.classList.remove('veil'));
        else d.classList.remove('veil');
      }, 900);
    }
  });
  if (see && box.scrollHeight > box.clientHeight + 4 && !box.dataset.own) {
    box.scrollTo({ top: see.offsetTop - box.clientHeight / 2 + see.offsetHeight / 2, behavior: 'smooth' });
    clearTimeout(box._t);
    box._t = setTimeout(() => {
      if (!box.dataset.own) box.scrollTo({ top: 0, behavior: 'smooth' });
    }, 6500);
  }
  heat = 0.6;
  return els;
}
function boardGo(e, s) {
  const box = e.querySelector('.rows');
  box.onpointerdown = box.onwheel = () => {
    box.dataset.own = 1;
  };
  const by = new Map(s.rows.map((r) => [r.id, r])),
    old = (s.prev || []).filter((p) => by.has(p.id)).map((p) => ({ ...by.get(p.id), v: p.v })),
    chg = old.length && JSON.stringify(old.map((r) => [r.id, r.v])) !== JSON.stringify(s.rows.map((r) => [r.id, r.v]));
  const els = boardSet(e, chg ? old : s.rows, null, false) || [];
  els.forEach((d, i) => {
    d.classList.add('up');
    d.style.setProperty('--d', Math.min(10, els.length - 1 - i) * 70 + 200 + 'ms');
  });
  if (chg) {
    e._now = () => {
      e._now = null;
      box.querySelectorAll('.up').forEach((d) => d.classList.remove('up'));
      boardSet(e, cur.rows, s.prev, true);
    };
  }
}
/* ---- the draw: first the semi-final, then the place, and with the place the row locks ---- */
const LOCK = `<svg class="bd" viewBox="0 0 100 95" aria-hidden="true"><path class="sh" d="M31 16V-6a19 19 0 0 1 38 0V16"/><path class="ho" d="${D}"/><path class="hf" d="${D}" fill="url(#lk)"/></svg>`;
function semiRow(x) {
  const l = document.createElement('li');
  l.dataset.id = x.id;
  l.innerHTML = x.n ? `<b>${LOCK}<i></i></b><span>${esc(x.n)}</span>` : `<b><i>${x.at}</i></b><span></span>`;
  l.classList.toggle('no', !x.n);
  l.classList.toggle('lg', /\S{14}/.test(x.n));
  return l;
}
/* locked ones stand in their place, the rest fill the free places in the order they were drawn */
function semiPlan(L) {
  const n = Math.max(10, L.length, ...L.map((x) => x.p || 0)),
    A = Array(n).fill(null),
    free = [];
  for (const x of L)
    if (x.p && !A[x.p - 1]) A[x.p - 1] = { id: x.i, n: x.n, p: x.p };
    else free.push(x);
  for (let i = 0; i < n && free.length; i++)
    if (!A[i]) {
      const x = free.shift();
      A[i] = { id: x.i, n: x.n, p: 0 };
    }
  return A.map((x, i) => ({ ...(x || { id: 'e' + (i + 1), n: '', p: 0 }), at: i + 1 }));
}
function semiSet(e, s, k, anim) {
  const ol = e.querySelector(`section:nth-child(${k}) ol`);
  if (anim && JSON.stringify(s['s' + k]) === ol.dataset.j) return;
  ol.dataset.j = JSON.stringify(s['s' + k]);
  if (anim) settle(ol);
  const was = new Map([...ol.children].map((l) => [l.dataset.id, [l, ...at(l)]])),
    P = semiPlan(s['s' + k]),
    E = P.map((x) => {
      const h = was.get(x.id),
        l = h ? h[0] : semiRow(x);
      if (x.n && h && l.querySelector('span').textContent !== x.n) l.querySelector('span').textContent = x.n;
      return l;
    });
  place(ol, E);
  E.forEach(still);
  P.forEach((x, i) => {
    const l = E[i],
      h = was.get(x.id),
      lockd = l.classList.contains('lk');
    if (!x.n) return;
    if (!anim) {
      l.classList.toggle('lk', !!x.p);
      l.querySelector('i').textContent = x.p || '';
      if (x.p) l.dataset.to = x.p;
      return;
    }
    let wait_ = 0;
    if (!h) {
      l.classList.add('veil');
      boxIn(l, '', () => l.classList.remove('veil'));
      wait_ = 1500;
    } else {
      const [x1, y1] = at(l),
        dx = h[1] - x1,
        dy = h[2] - y1;
      if (Math.abs(dy) > 1 || Math.abs(dx) > 1) {
        l.classList.add('mvg');
        glide(l, dx, dy, 1200, () => l.classList.remove('mvg'));
        if (x.p) wait_ = 1050;
      }
    }
    if (x.p && l.dataset.to !== String(x.p)) {
      l.dataset.to = x.p;
      setTimeout(() => {
        if (l.isConnected && l.dataset.to === String(x.p)) lockRow(l, x.p);
      }, wait_ + 150);
    } else if (!x.p && (lockd || l.dataset.to)) {
      delete l.dataset.to;
      l.classList.remove('lk', 'lkg');
      l.querySelector('i').textContent = '';
    }
  });
}
function lockRow(l, p) {
  const b = l.querySelector('b');
  l.querySelector('i').textContent = p;
  l.classList.add('lk');
  l.classList.remove('lkg');
  void l.offsetWidth;
  l.classList.add('lkg');
  setTimeout(() => l.classList.remove('lkg'), 2200);
  heat = 0.5;
  if (CALM) return;
  for (const k of [0, 1]) {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    r.setAttribute('viewBox', '0 0 100 95');
    r.setAttribute('class', 'rg');
    r.innerHTML = `<path d="${D}"/>`;
    b.appendChild(r);
    r.animate(
      [
        { transform: 'scale(1)', opacity: 0.9 },
        { transform: `scale(${2.2 + k})`, opacity: 0 },
      ],
      { duration: 1100, delay: 420 + k * 140, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' },
    ).onfinish = () => r.remove();
  }
}
function semisGo(e, s) {
  e.insertAdjacentHTML(
    'afterbegin',
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${VG('lk')}</defs></svg>`,
  );
  for (const k of [1, 2]) {
    semiSet(e, s, k, false);
    [...e.querySelectorAll(`section:nth-child(${k}) ol li`)].forEach((l, i) => {
      l.classList.add('up');
      l.style.setProperty('--d', 120 + i * 50 + 'ms');
      setTimeout(() => l.classList.remove('up'), 6000);
    });
  }
}
/* ---- the viewer's own five, from the hearts they gave; it stays on their phone ---- */
function topGo(e, s) {
  const N = Math.min(5, s.arts.length),
    B = [...e.querySelectorAll('.pk')],
    by = new Map(s.arts.map((a) => [a.id, a])),
    note = e.querySelector('.soft'),
    go = e.querySelector('.go5'),
    mineOf = (a) => store.v[a.q] || 0;
  let P = (store.t5 || []).filter((i) => by.has(i));
  if (!P.length)
    P = s.arts
      .filter((a) => mineOf(a) > 0)
      .sort((a, b) => mineOf(b) - mineOf(a))
      .slice(0, N)
      .map((a) => a.id);
  /* the chosen ones first, then the rest by hearts */
  const order = [...s.arts].sort((a, b) => {
      const x = P.indexOf(a.id),
        y = P.indexOf(b.id);
      return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || mineOf(b) - mineOf(a);
    }),
    box = e.querySelector('.picks');
  order.forEach((a) => box.append(B.find((b) => b.dataset.id === a.id)));
  e._sync = () => {
    for (const b of B) {
      const a = by.get(b.dataset.id),
        i = P.indexOf(a.id),
        im = b.querySelector('.im'),
        h = mineOf(a);
      b.classList.toggle('on', i >= 0);
      b.setAttribute('aria-pressed', String(i >= 0));
      b.querySelector('b').textContent = i >= 0 ? i + 1 : '';
      b.querySelector('em').innerHTML = h ? h + heart() : '';
      if (pic(a.photo) && !im.firstChild) im.innerHTML = `<img src="${pic(a.photo)}" alt="">`;
    }
    note.textContent = P.length < N ? `Διάλεξε με τη σειρά, ${P.length} από ${N}.` : 'Πάτησε κάποιον για να τον αλλάξεις.';
    go.disabled = P.length < N;
  };
  B.forEach(
    (b) =>
      (b.onclick = () => {
        const id = b.dataset.id,
          i = P.indexOf(id);
        if (i >= 0) P.splice(i, 1);
        else if (P.length < N) P.push(id);
        else return;
        store.t5 = P;
        keep();
        e._sync();
      }),
  );
  go.onclick = async () => {
    go.disabled = true;
    try {
      await story(P.map((i) => by.get(i)));
    } catch (x) {
      console.warn('story', x);
    }
    go.disabled = false;
  };
  if (MON) e.querySelectorAll('button').forEach((b) => (b.tabIndex = -1));
  e._sync();
}
const loadPic = async (id) => {
  if (!id) return null;
  for (let i = 0; i < 12 && !pic(id); i++) {
    if (i % 4 === 0) {
      wantT = 0;
      need(id);
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!pic(id)) return null;
  const g = new Image();
  g.src = pic(id);
  try {
    await g.decode();
    return g;
  } catch (e) {
    return null;
  }
};
async function story(L) {
  const c = document.createElement('canvas'),
    X = 1080,
    Y = 1920;
  c.width = X;
  c.height = Y;
  const x = c.getContext('2d'),
    font = (w, s) => (x.font = `${w} ${s}px PN,sans-serif`),
    fit = (t, w, s, max) => {
      for (font(w, s); x.measureText(t).width > max && s > 22;) font(w, (s -= 2));
      return s;
    };
  await document.fonts.ready;
  const pics = await Promise.all(L.map((a) => loadPic(a.photo))),
    g = x.createRadialGradient(X / 2, 700, 0, X / 2, 700, 1300);
  g.addColorStop(0, '#321483');
  g.addColorStop(0.5, '#1a0a55');
  g.addColorStop(1, '#0f0538');
  x.fillStyle = g;
  x.fillRect(0, 0, X, Y);
  x.globalAlpha = 0.1;
  for (let i = 7; i >= 0; i--) fold(x, 900, 1500, 260 * Math.pow(1.42, i), i ? 260 * Math.pow(1.42, i - 1) : 0, 4, i);
  x.globalAlpha = 1;
  const [ef, sf] = [...document.querySelectorAll('#top > img')];
  const h1 = 82,
    h2 = 104,
    w1 = (ef.naturalWidth / ef.naturalHeight) * h1,
    w2 = (sf.naturalWidth / sf.naturalHeight) * h2,
    x0 = (X - w1 - w2 - 72) / 2;
  x.drawImage(ef, x0, 272 - h1 / 2, w1, h1);
  x.fillStyle = 'rgba(255,255,255,.35)';
  x.fillRect(x0 + w1 + 35, 272 - 40, 2, 80);
  x.drawImage(sf, x0 + w1 + 72, 272 - h2 / 2, w2, h2);
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#fff';
  font(800, 76);
  x.fillText(`Το δικό μου Top ${L.length}`, X / 2, 424);
  /* the first one inside the heart */
  const cx = X / 2,
    cy = 826,
    w = 520;
  /* the lines around the heart fade out before the title and before the name */
  const eg = x.createLinearGradient(0, cy - 0.456 * w, 0, cy + 0.44 * w);
  eg.addColorStop(0, '#c9a6ff');
  eg.addColorStop(0.5, '#c9a6ff');
  eg.addColorStop(1, 'rgba(201,166,255,0)');
  x.strokeStyle = eg;
  x.lineWidth = 2;
  [1.14, 1.3, 1.46].forEach((k, i) => {
    x.globalAlpha = 0.42 - i * 0.12;
    x.beginPath();
    hp(x, cx, cy, w * k);
    x.stroke();
  });
  x.globalAlpha = 1;
  for (let i = LN - 1; i >= 0; i--) {
    const s = w / Math.pow(RR, LN - 1 - i);
    fold(x, cx, cy, s, i ? s / RR : 0, i, -i);
  }
  const top = cy - 0.456 * w,
    p = pics[0];
  if (p) {
    const o = document.createElement('canvas');
    o.width = X;
    o.height = Y;
    const y = o.getContext('2d');
    y.save();
    y.beginPath();
    if (L[0].cut) {
      hp(y, cx, cy, w);
      y.rect(cx - w, top - w, w * 2, w * 1.29);
      y.clip();
      const bw = w,
        bh = w * 1.07,
        k = Math.min(bw / p.width, bh / p.height);
      y.drawImage(p, cx - (p.width * k) / 2, top - 0.1235 * w + bh - p.height * k, p.width * k, p.height * k);
      y.restore();
      y.globalCompositeOperation = 'destination-in';
      const f = y.createLinearGradient(0, top - 0.1235 * w, 0, top + 0.95 * w);
      f.addColorStop(0.9, '#000');
      f.addColorStop(1, 'transparent');
      y.fillStyle = f;
      y.fillRect(0, 0, X, Y);
    } else {
      hp(y, cx, cy, w * 0.82);
      y.clip();
      const bw = w * 0.82,
        k = Math.max(bw / p.width, bw / p.height);
      y.drawImage(p, cx - (p.width * k) / 2, cy - 0.456 * bw, p.width * k, p.height * k);
      y.restore();
    }
    x.drawImage(o, 0, 0);
  }
  x.fillStyle = '#fff';
  const s1 = fit(L[0].name, 800, 66, 900);
  x.fillText(L[0].name, X / 2, 1186);
  const nw = x.measureText(L[0].name).width;
  void s1;
  x.fillStyle = '#aef36f';
  font(800, 60);
  x.textAlign = 'right';
  if (nw < 760) x.fillText('1', X / 2 - nw / 2 - 26, 1186);
  /* the rest */
  L.slice(1).forEach((a, i) => {
    const y = 1226 + i * 94;
    x.fillStyle = 'rgba(46,24,112,.92)';
    x.beginPath();
    x.roundRect(150, y, 780, 84, 22);
    x.fill();
    x.fillStyle = '#aef36f';
    x.textAlign = 'center';
    font(800, 40);
    x.fillText(String(i + 2), 200, y + 56);
    x.save();
    x.beginPath();
    hp(x, 278, y + 41, 66);
    x.clip();
    const q = pics[i + 1],
      gr = x.createLinearGradient(245, y, 311, y + 70);
    gr.addColorStop(0, '#ff66ec');
    gr.addColorStop(0.55, '#9222ee');
    gr.addColorStop(1, '#3b14ae');
    x.fillStyle = gr;
    x.fillRect(240, y, 80, 84);
    if (q) {
      const k = Math.max(66 / q.width, 66 / q.height);
      x.drawImage(q, 278 - (q.width * k) / 2, y + 10, q.width * k, q.height * k);
    }
    x.restore();
    x.fillStyle = '#fff';
    x.textAlign = 'left';
    fit(a.name, 700, 38, 570);
    x.fillText(a.name, 336, y + 55);
  });
  x.textAlign = 'center';
  x.fillStyle = '#fff';
  font(700, 36);
  x.fillText('Φτιάξε κι εσύ το δικό σου στο eurovisionfun.com', X / 2, 1228 + (L.length - 1) * 94 + 62);
  const b = await new Promise((r) => c.toBlob(r, 'image/png')),
    u = URL.createObjectURL(b),
    file = new File([b], 'to-top-mou-sing-for-greece.png', { type: 'image/png' }),
    can = !!(navigator.canShare && navigator.canShare({ files: [file] })),
    d = document.createElement('div');
  d.className = 'ov';
  d.innerHTML = `<img src="${u}" alt="Το δικό μου Top ${L.length}"><p class="soft">Πάτησε παρατεταμένα στην εικόνα για αποθήκευση.</p><div>${can ? '<button class="sh">Κοινοποίηση</button>' : ''}<a href="${u}" download="${file.name}">Αποθήκευση</a><button class="cl">Κλείσιμο</button></div>`;
  app.append(d);
  const close = () => {
    d.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  };
  d.querySelector('.cl').onclick = close;
  if (can) d.querySelector('.sh').onclick = () => navigator.share({ files: [file] }).catch(() => {});
  return c;
}
const SAY = ['', 'Δεν με κέρδισε', 'Έτσι κι έτσι', 'Μου άρεσε!', 'Πολύ καλό!', 'Άριστα!'];
function send(q, v) {
  store.v[q] = v;
  keep();
  Net.send({ t: 'vote', q, d: store.d, v });
  heat = Math.min(0.7, heat + 0.35);
  clearInterval(send.t);
  let k = 0;
  send.t = setInterval(() => {
    if (++k > 4 || (cur && cur.q !== q)) return clearInterval(send.t);
    Net.send({ t: 'vote', q, d: store.d, v });
  }, 3500);
}
/* one player for the whole evening: once somebody has asked for the sound, he keeps it for the next ones too */
const VD = document.createElement('video'),
  films = {};
let loud = false;
VD.muted = VD.loop = VD.playsInline = true;
VD.setAttribute('playsinline', '');
VD.setAttribute('muted', '');
VD.setAttribute('aria-label', 'Απόσπασμα του τραγουδιού');
function wantFilm(id) {
  if (id && !films[id]) Net.send({ t: 'need', c: 1, id });
}
function filmGo(e, s) {
  const box = e.querySelector('.clip'),
    b = box.querySelector('.snd'),
    t0 = Date.now();
  const say = () => {
      b.classList.toggle('on', !VD.muted);
      b.lastChild.textContent = VD.muted ? 'Άκουσέ το' : 'Χωρίς ήχο';
    },
    play = () => {
      VD.muted = !loud || !!MON;
      VD.play()
        .catch(() => {
          VD.muted = true;
          return VD.play();
        })
        .catch(() => {})
        .then(say);
    };
  const put = () => {
    if (!films[s.clip] || box.contains(VD)) return;
    if (VD._id !== s.clip) {
      VD._id = s.clip;
      VD.src = films[s.clip];
    }
    box.prepend(VD);
    VD.onplaying = () => box.classList.add('go');
    play();
    b.hidden = !!MON;
    say();
  };
  b.onclick = () => {
    loud = VD.muted;
    play();
    if (loud) VD.currentTime = 0;
  };
  /* no snippet after a while: the photo takes its place */
  const plain = () => {
    if (!e.isConnected || box.classList.contains('go')) return;
    e.classList.remove('film');
    const d = document.createElement('div');
    d.innerHTML = card(s);
    e.querySelector('.who').replaceWith(d.firstElementChild);
    man(e, s);
    if (e._photo) e._photo();
    e._film = null;
    VD.pause();
  };
  VD.onerror = () => {
    if (box.contains(VD)) plain();
  };
  const tm = setInterval(() => {
    if (box.classList.contains('go')) return clearInterval(tm);
    if (Date.now() - t0 > 11000) {
      clearInterval(tm);
      plain();
    } else if (!films[s.clip]) wantFilm(s.clip);
  }, 3000);
  e._film = put;
  e._play = () => box.contains(VD) && VD.paused && play();
  e._off = () => {
    clearInterval(tm);
    VD.pause();
  };
  if (films[s.clip]) put();
  else wantFilm(s.clip);
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && el && el._play) el._play();
});
function voteGo(e, s) {
  if (s.clip) filmGo(e, s);
  else if (s.name) man(e, s);
  const B = [...e.querySelectorAll('.stars button')],
    box = e.querySelector('.stars'),
    say = e.querySelector('.say'),
    ln = e.querySelector('.soft'),
    bar = e.querySelector('.tb');
  let hold = 0;
  const show = (v) => {
    B.forEach((b, i) => {
      b.classList.toggle('on', i < v);
      b.setAttribute('aria-checked', String(i + 1 === v));
    });
    say.textContent = SAY[v] || '';
  };
  e._sync = () => {
    const c = cur,
      mine = store.v[c.q] || 0,
      g = agg[c.q],
      shut = !c.on;
    box.classList.toggle('off', shut || !!MON);
    if (!hold) show(mine);
    const n = g ? g.n : 0,
      cnt = n ? (n === 1 ? 'Συμμετέχει 1 Eurofan.' : `Συμμετέχουν ${n.toLocaleString('el-GR')} Eurofans.`) : '';
    ln.textContent = [shut ? 'Μαζέψαμε όλες τις καρδιές!' : mine ? 'Οι καρδιές σου έφτασαν!' : 'Πάτησε τις καρδιές.', cnt]
      .filter(Boolean)
      .join(' ');
    if (bar) bar.hidden = !c.end;
  };
  const at = (x) => {
    let v = 1;
    B.forEach((b, i) => {
      if (x >= b.getBoundingClientRect().left) v = i + 1;
    });
    return v;
  };
  if (!MON) {
    box.onpointerdown = (x) => {
      if (!cur.on) return;
      hold = at(x.clientX);
      show(hold);
      try {
        box.setPointerCapture(x.pointerId);
      } catch (_) {}
    };
    box.onpointermove = (x) => {
      if (hold) {
        hold = at(x.clientX);
        show(hold);
      }
    };
    box.onpointerup = (x) => {
      if (!hold) return;
      const v = hold;
      hold = 0;
      cast(v);
    };
    box.onpointercancel = () => {
      hold = 0;
      e._sync();
    };
    B.forEach(
      (b) =>
        (b.onkeydown = (x) => {
          if ((x.key === 'Enter' || x.key === ' ') && cur.on) {
            x.preventDefault();
            cast(+b.dataset.v);
          }
        }),
    );
  }
  const cast = (v) => {
    send(cur.q, v);
    B.slice(0, v).forEach((b, i) =>
      b.firstChild.animate([{ transform: 'none' }, { transform: 'scale(1.14)', offset: 0.4 }, { transform: 'none' }], {
        duration: 620,
        delay: i * 70,
        easing: 'cubic-bezier(.3,0,.2,1)',
      }),
    );
    e._sync();
  };
  e._sync();
  const tb = e.querySelector('.tb i');
  if (tb)
    e._tick = () => {
      if (!cur.end) return;
      const L = (cur.end - Date.now() - skew) / (cur.len || 1);
      tb.style.transform = `scaleX(${cl(L)})`;
    };
}
function resultGo(e, s) {
  if (s.name) man(e, s);
  const cr = e.querySelector('#fv rect'),
    b = e.querySelector('.avg b'),
    ds = e.querySelector('.dist'),
    ln = e.querySelector('.soft');
  let v = 0;
  ds.innerHTML = [5, 4, 3, 2, 1].map((k) => `<div><span class="n">${k}</span><span class="t"><i></i></span><span></span></div>`).join('');
  e._sync = () => {
    const g = agg[cur.q] || cur.g || { n: 0, s: 0, k: [0, 0, 0, 0, 0] };
    e._a = g.n ? g.s / g.n : 0;
    b.textContent = num(e._a);
    if (e.classList.contains('in'))
      [...ds.children].forEach((r, i) => {
        const p = g.n ? g.k[4 - i] / g.n : 0;
        r.querySelector('i').style.transform = `scaleX(${p})`;
        r.lastChild.textContent = Math.round(p * 100) + '%';
      });
    ln.textContent = g.n
      ? g.n === 1
        ? 'Μέσος όρος από 1 Eurofan'
        : `Μέσος όρος από ${g.n.toLocaleString('el-GR')} Eurofans`
      : 'Οι πρώτες καρδιές έρχονται σε λίγο.';
  };
  e._sync();
  let from = 0,
    to = -1,
    t0 = 0;
  e._frame = (t) => {
    if (!e.classList.contains('in')) return;
    if (e._a !== to) {
      from = v;
      t0 = t + (to < 0 ? 350 : 0);
      to = e._a;
    }
    const k = CALM ? 1 : cl((t - t0) / 1500);
    if (k === 1 && v === to) return;
    v = k === 1 ? to : from + (to - from) * (1 - Math.pow(1 - k, 4));
    cr.setAttribute('width', (2 + Math.floor(v + 1e-6) * 125 + (v % 1) * 100).toFixed(2));
    if (k > 0.72) b.classList.add('on');
  };
}
function pollGo(e) {
  const B = [...e.querySelectorAll('.opts button')],
    ln = e.querySelector('.soft');
  e._sync = () => {
    const c = cur,
      mine = store.v[c.q] || 0,
      g = agg[c.q] || { n: 0, k: [] },
      open = mine || !c.on || MON;
    B.forEach((b, i) => {
      const p = g.n ? (g.k[i] || 0) / g.n : 0;
      b.classList.toggle('me', mine === i + 1);
      b.querySelector('i').style.transform = `scaleX(${open ? p : 0})`;
      b.querySelector('em').textContent = open && g.n ? Math.round(p * 100) + '%' : '';
      b.disabled = !c.on || !!MON;
      b.style.cursor = c.on ? 'pointer' : 'default';
    });
    ln.textContent =
      (c.on
        ? mine
          ? 'Ευχαριστούμε για την απάντηση!'
          : 'Διάλεξε για να δεις τι λένε και οι υπόλοιποι.'
        : 'Ευχαριστούμε που συμμετείχες!') +
      (g.n ? (g.n === 1 ? ' Συμμετέχει 1 Eurofan.' : ` Συμμετέχουν ${g.n.toLocaleString('el-GR')} Eurofans.`) : '');
  };
  B.forEach(
    (b) =>
      (b.onclick = (x) => {
        if (!cur.on || MON) return;
        send(cur.q, +b.dataset.v);
        e._sync();
      }),
  );
  e._sync();
}
function newsGo(e, s) {
  const h = e.querySelector('.hero'),
    c = e.querySelector('.cap'),
    T = [...e.querySelectorAll('.th button')],
    I = s.items.slice(0, 5);
  let i = -1;
  const show = (k) => {
    i = (k + I.length) % I.length;
    const a = I[i];
    h.href = safe(a.u) || '#';
    const d = document.createElement('div');
    d.className = 'im';
    d.innerHTML = safe(a.im) ? `<img src="${esc(a.im)}" alt="">` : '';
    h.insertBefore(d, c);
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on')));
    setTimeout(() => h.querySelectorAll('.im').forEach((x) => x !== d && x.remove()), 900);
    const b = c.querySelector('b');
    b.innerHTML = words(a.t, 120);
    c.classList.remove('in');
    void c.offsetWidth;
    c.classList.add('in');
    T.forEach((t, k) => t.setAttribute('aria-pressed', String(k === i)));
    clearTimeout(e._n);
    e._n = setTimeout(() => show(i + 1), 8000);
  };
  T.forEach(
    (t) =>
      (t.onclick = () => {
        const k = +t.dataset.i;
        if (k === i) window.open(h.href, '_blank', 'noopener');
        else show(k);
      }),
  );
  if (I.length) show(0);
  e._off = () => clearTimeout(e._n);
}
/* some names inside a text a little stronger than the rest */
const bold = (t, L) =>
  (L || []).reduce((h, n) => {
    const k = esc(String(n).trim());
    return k ? h.split(k).join(`<b>${k.replace(/ /g, '\u00a0')}</b>`) : h;
  }, esc(t));
/* the show begins: the stage lights go on one after the other and meet on the heart */
let BM = null;
const beam = (c) => {
  const o = document.createElement('canvas'),
    w = 160,
    h = 320;
  o.width = w;
  o.height = h;
  const x = o.getContext('2d'),
    I = x.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let i = 0; i < w; i++) {
      const v = y / h,
        q = (i - w / 2 + 0.5) / (w * (0.035 + 0.3 * v)),
        a = Math.exp(-Math.pow(Math.abs(q), 2.6) * 1.5) * Math.min(1, v * 14) * Math.pow(1 - v, 1.15),
        p = (y * w + i) * 4;
      I.data[p] = c[0];
      I.data[p + 1] = c[1];
      I.data[p + 2] = c[2];
      I.data[p + 3] = a * 255;
    }
  x.putImageData(I, 0, 0);
  return o;
};
function startGo(e) {
  const c = e.querySelector('.sl'),
    x = c.getContext('2d'),
    B = [
      [0.04, 0.3, 0, 0.1],
      [0.96, 0.52, 1, 1.9],
      [0.27, 0.86, 1, 3.4],
      [0.73, 1.1, 0, 4.8],
    ],
    P = Array.from({ length: 16 }, (_, i) => ({
      x: (i * 0.618 + 0.07) % 1,
      o: (i * 0.377) % 1,
      s: 7 + ((i * 5) % 9),
      v: 0.045 + ((i * 7) % 5) * 0.008,
      k: i % 2,
    }));
  let t0 = 0,
    was = 0,
    lit = false;
  BM = BM || [beam([255, 176, 246]), beam([186, 160, 255])];
  e._frame = (now) => {
    if (!e.classList.contains('in') || now - was < 30) return;
    if (!t0) t0 = now;
    was = now;
    const t = CALM ? 60 : (now - t0) / 1000,
      z = Math.min(1.25, dpr),
      w = Math.round(W * z),
      h = Math.round(H * z);
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    x.setTransform(z, 0, 0, z, 0, 0);
    x.clearRect(0, 0, W, H);
    const wide = W > H,
      len = H * (wide ? 1.25 : 0.98),
      bw = Math.min(W * 0.95, H * 0.62);
    x.globalCompositeOperation = 'lighter';
    B.forEach(([px, d, k, ph]) => {
      /* a lamp warms up: it flickers once and stays on */
      const u = (t - d) / 0.9;
      if (u <= 0) return;
      const on = u < 0.16 ? u * 4.4 : u < 0.28 ? 0.7 - (u - 0.16) * 4 : 0.22 + 0.78 * io((u - 0.28) / 0.72),
        X = W * (wide ? 0.5 + (px - 0.5) * 0.8 : px),
        Y = -H * 0.03,
        aim = Math.atan2(H * MID - Y, W / 2 - X) - Math.PI / 2,
        sw = CALM ? 0 : Math.sin(t * 0.42 + ph) * 0.1 * io((t - d) / 3);
      x.save();
      x.globalAlpha = 0.3 * on;
      x.translate(X, Y);
      x.rotate(aim + sw);
      x.drawImage(BM[k], -bw / 2, 0, bw, len);
      x.restore();
    });
    x.globalCompositeOperation = 'source-over';
    /* small hearts come down slowly through the light */
    if (!CALM && t > 1.1)
      for (const p of P) {
        const y = (p.o + (t - 1.1) * p.v) % 1,
          a = 0.6 * io(y / 0.14) * (1 - io((y - 0.4) / 0.5)) * io((t - 1.1) / 1.6);
        if (a < 0.01) continue;
        x.save();
        x.globalAlpha = a;
        x.translate(W * p.x + Math.sin(t * 0.7 + p.o * 20) * 14, H * y * 0.95);
        x.rotate(Math.sin(t * 0.6 + p.o * 30) * 0.4);
        x.drawImage(SP[p.k], -p.s / 2, -p.s / 2, p.s, p.s * 0.96);
        x.restore();
      }
    if (!lit && (CALM || t > 0.75) && !tr) {
      lit = true;
      e.querySelector('.hb')._fill = now;
      e.classList.add('lit');
      const q = spot();
      if (!CALM && MON !== 'pre' && q && t < 4) burst(q.x, q.y, 26, 0.85);
    }
  };
}
function clockGo(e, s) {
  if (!s.until) return;
  const B = [...e.querySelectorAll('.clock div')],
    N = [
      ['μέρα', 'μέρες'],
      ['ώρα', 'ώρες'],
      ['λεπτό', 'λεπτά'],
      ['δεύτερο', 'δεύτερα'],
    ];
  /* far away it counts days too; the closer it gets, the fewer boxes are left */
  e._tick = () => {
    const d = Math.max(0, Math.round((cur.until - Date.now() - skew) / 1000)),
      v = [(d / 86400) | 0, ((d % 86400) / 3600) | 0, ((d % 3600) / 60) | 0, d % 60],
      from = d >= 86400 ? 0 : d >= 3600 ? 1 : 2;
    if (!d) B[0].parentElement.style.display = 'none';
    B.forEach((b, i) => {
      if (b.hidden !== i < from) b.hidden = i < from;
      const x = i > from ? String(v[i]).padStart(2, '0') : String(v[i]),
        t = N[i][v[i] === 1 ? 0 : 1];
      if (b.firstChild.textContent !== x) b.firstChild.textContent = x;
      if (b.lastChild.textContent !== t) b.lastChild.textContent = t;
    });
  };
  e._tick();
}

function fit() {
  if (el && el.classList.contains('in')) logos();
}
function road(p) {
  const r = $('road');
  r.hidden = !p || !p.of;
  app.style.setProperty('--top', stage.offsetTop + 'px');
  if (r.hidden) return;
  /* the count comes in with the first artist; its place is kept, so nothing moves when it does */
  r.classList.toggle('zero', !p.n);
  const k = p.n + '/' + p.of;
  if (r.dataset.k === k) return;
  r.dataset.k = k;
  r.innerHTML = `<span>${p.n === 1 ? 'Ανακοινώθηκε' : 'Ανακοινώθηκαν'} ${p.n} από ${p.of}</span><i>${Array.from({ length: p.of }, (_, i) => `<b class="${i < p.n ? 'on' : i === p.n ? 'now' : ''}"></b>`).join('')}</i>`;
}
function build(s) {
  let d;
  try {
    d = (S[s.type] || S.msg)(s);
  } catch (x) {
    /* a scene that cannot be drawn never leaves an empty screen */
    console.warn('scene', x);
    d = S.msg({ text: 'Μείνε μαζί μας!' });
  }
  const e = document.createElement('div');
  e.className = 'sc ' + d.cls;
  e.innerHTML = d.h;
  e._k = s.k;
  return [e, d];
}
function mount(s, run) {
  if (el && el._off) el._off();
  cur = s;
  const [e, d] = build(s);
  stage.replaceChildren(e);
  el = e;
  $('love').hidden =
    !!MON ||
    s.type === 'news' ||
    s.type === 'social' ||
    s.type === 'top5' ||
    s.type === 'mood' ||
    s.type === 'moods' ||
    (s.type === 'reveal' && !!s.q);
  fit();
  if (d.go) d.go(e, s);
  if (run) start();
}
function start() {
  if (!el) return;
  el.classList.add('in');
  logos();
  if (el._now) {
    const e = el;
    setTimeout(
      () => {
        if (el === e && e._now) e._now();
      },
      MON === 'pre' || CALM ? 0 : 3000,
    );
  }
  if (el._photo && !(tr && tr.B)) el._photo();
  if (el._sync) el._sync();
  setTimeout(() => {
    if (el) el.dataset.up = '1';
  }, 900);
  if (cur.type === 'reveal') heat = 0.7;
}
/* a change in the scene on air, without starting it over */
/* the same scene with something corrected: it melts into the new version instead of jumping */
function melt(s) {
  const old = el;
  mount(s, true);
  if (!old || CALM || MON === 'pre' || document.hidden) return;
  if (old._off) old._off = null;
  el.classList.add('now');
  old.classList.remove('hold');
  old.removeAttribute('data-up');
  stage.appendChild(old);
  void old.offsetWidth;
  old.classList.add('old');
  setTimeout(() => old.remove(), 560);
}
function patch(s) {
  const o = cur;
  cur = s;
  if (s.type === 'reveal') {
    if (o.name !== s.name || o.song !== s.song || (o.photo && o.photo !== s.photo) || o.cut !== s.cut) {
      melt(s);
      return;
    }
    man(el, s);
  } else if (s.type === 'board' && o.text === s.text) {
    const k = (x) => JSON.stringify(x.rows.map((r) => [r.id, r.v, r.name, r.song]));
    if (k(o) !== k(s)) {
      if (
        s.rows.some((r) => {
          const q = o.rows.find((z) => z.id === r.id);
          return q && (q.name !== r.name || q.song !== r.song);
        })
      ) {
        melt({ ...s, prev: [] });
        return;
      }
      if (!el._now) boardSet(el, s.rows, o.rows, true);
    }
  } else if (s.type === 'semis' && JSON.stringify(o.d) === JSON.stringify(s.d)) {
    for (const k of [1, 2]) semiSet(el, s, k, true);
  } else if (
    JSON.stringify({ ...o, on: 0, end: 0, len: 0, g: 0, ok: 0, cn: 0 }) !==
      JSON.stringify({ ...s, on: 0, end: 0, len: 0, g: 0, ok: 0, cn: 0 }) ||
    (!!s.end && !o.end && s.type !== 'quiz')
  )
    melt(s);
  if (el._sync) el._sync();
}
let wait = null;
function go(s) {
  if (document.hidden && tr) finishTr();
  if (MON === 'pre') {
    mount(s, true);
    return;
  }
  if (cur && s.k === cur.k && !tr) {
    patch(s);
    return;
  }
  if (tr) {
    if (tr.k === s.k) {
      tr.next = s;
      return;
    }
    wait = s;
    return;
  }
  if (!cur) {
    mount(s.prev ? { ...s, prev: [] } : s, true);
    return;
  }
  if (CALM || document.hidden || !W) {
    mount(s, true);
    return;
  }
  const tease = s.type === 'reveal' && s.tease !== false,
    kind = KIND[s.type] || '';
  const old = el;
  tr = {
    t0: performance.now(),
    C: coverS(),
    k: s.k,
    next: s,
    num: s.type === 'reveal' || (s.type === 'wait' && s.n) ? String(s.n || '') : '',
    tease,
    label: tease ? s.pre || '' : '',
    kind,
    A: kind ? null : middle(spot()),
    swap() {
      this.used = this.next;
      mount(this.next, false);
    },
    start() {
      start();
    },
    end() {
      beat0 = performance.now();
      {
        const h = this.B && this.B.h;
        if (h && this.tease && this.num !== '') h._n = -1e9;
      }
      el.classList.remove('hold');
      hearts(beat0);
      if (el.querySelector('.man')) {
        if (cur.type !== 'board') man(el, cur);
        if (el._photo) el._photo();
      }
      if (this.next !== this.used) patch(this.next);
      if (cur.type === 'board' || cur.type === 'top5' || cur.type === 'moods') softPhotos();
      const n = wait;
      wait = null;
      if (n) go(n);
    },
  };
  /* the old scene stays whole until it is covered; only a photo in the heart melts into it */
  if (old) {
    if (tr.A || tease) old.classList.add('bye');
    if (tease) old.classList.add('tz');
    if (tr.A) setTimeout(() => old.classList.add('held'), 380);
  }
}

/* ---------- live ---------- */
let heard = 0,
  early = '',
  skew = 0,
  seq = -1;
const frag = {};
const ses = {
  get(k) {
    try {
      return JSON.parse(sessionStorage.getItem(k) || 'null');
    } catch (e) {
      return null;
    }
  },
  set(k, x) {
    try {
      sessionStorage.setItem(k, JSON.stringify(x));
    } catch (e) {
      try {
        sessionStorage.removeItem('evfl-p');
      } catch (_) {}
    }
  },
};
let kept = '';
let keptP = '';
function remember(m) {
  if (MON || !m.sc) return;
  const p = m.sc.photo;
  if (p && photos[p] && keptP !== p) {
    keptP = p;
    ses.set('evfl-p', [p, photos[p]]);
  }
  const j = JSON.stringify([m.sc, m.pg]);
  if (j !== kept) {
    kept = j;
    ses.set('evfl-s' + Net.ROOM, { t: Date.now(), sc: m.sc, pg: m.pg, agg: m.agg });
  }
}
function newer(m) {
  if (MON || !m.ver || !VER || m.ver === VER || ses.get('evfl-v') === m.ver) return;
  ses.set('evfl-v', m.ver);
  if (ses.get('evfl-v') !== m.ver) return;
  setTimeout(() => {
    const u = new URL(location.href);
    u.searchParams.set('b', m.ver);
    location.replace(u);
  }, Math.random() * 4000);
}
function hear(m) {
  if (!m || !m.t) return;
  if (m.t === 'state') {
    heard = Date.now();
    newer(m);
    remember(m);
    skew = m.now - Date.now();
    if (Math.abs(skew) < 1500) skew = 0;
    Object.assign(agg, m.agg || {});
    if (m.pg) {
      if (tr) setTimeout(() => road(m.pg), 1500);
      else road(m.pg);
    }
    if (m.sc) {
      go(m.sc);
      /* the next snippet comes quietly, each phone at its own moment */
      if (m.sc.cn && !films[m.sc.cn] && early !== m.sc.cn) {
        const c = (early = m.sc.cn);
        setTimeout(() => wantFilm(c), 2500 + Math.random() * 7000);
      }
      (m.sc.photo ? [m.sc.photo] : [])
        .concat((m.sc.rows || m.sc.arts || []).map((r) => r.photo))
        .filter(Boolean)
        .filter((i) => !photos[i])
        .slice(0, 1)
        .forEach(need);
    }
  } else if (m.t === 'agg') {
    heard = Date.now();
    for (const q in m.agg) {
      if (agg[q] && m.agg[q].n > agg[q].n) heat = Math.min(0.7, heat + 0.12);
      agg[q] = m.agg[q];
    }
    if (el && el._sync && !tr) el._sync();
  } else if (m.t === 'photo') {
    if (photos[m.id]) return;
    const f = (frag[m.id] = frag[m.id] || []);
    f[m.i] = m.b;
    if (f.filter(Boolean).length === m.n) {
      photos[m.id] = f.join('');
      delete frag[m.id];
      if (cur && !tr) {
        if (cur.type === 'reveal') man(el, cur);
        else if (cur.photo === m.id || (cur.rows || cur.arts || []).some((r) => r.photo === m.id)) softPhotos();
      }
    }
  } else if (m.t === 'clip') {
    if (!films[m.id] && m.b) {
      const now = cur ? [cur.clip, cur.cn] : [];
      for (const i in films)
        if (!now.includes(i) && VD._id !== i) {
          URL.revokeObjectURL(films[i]);
          delete films[i];
        }
      films[m.id] = URL.createObjectURL(m.b);
      if (el && el._film && cur.clip === m.id) el._film();
    }
  } else if (m.t === 'love') {
    if (!$('love').hidden || MON) float(Math.min(14, m.n));
    heat = Math.min(0.7, heat + 0.04 * m.n);
  }
}
function softPhotos() {
  if (cur.type === 'board') {
    for (const d of el.querySelectorAll('.row')) {
      const r = cur.rows.find((q) => q.id === d.dataset.id),
        p = r && pic(r.photo),
        b = d.querySelector('.im');
      if (p && !b.firstChild) b.innerHTML = `<img src="${p}" alt="">`;
    }
    const l = cur.rows.find((q) => q.id === el.querySelector('.lead').dataset.id);
    if (l) man(el, l);
    const n = cur.rows.find((r) => r.photo && !pic(r.photo));
    if (n) {
      wantT = 0;
      need(n.photo);
    }
  } else if (el._ph) el._ph();
  else if (cur.type === 'top5') {
    if (el._sync) el._sync();
    const n = cur.arts.find((r) => r.photo && !pic(r.photo));
    if (n) {
      wantT = 0;
      need(n.photo);
    }
  } else if (el.querySelector('.man') && cur.name) man(el, cur);
}
let mine = 0;
$('love').onclick = () => {
  float(3);
  heat = Math.min(0.7, heat + 0.1);
  mine++;
};
if (MON) $('love').hidden = true;
setInterval(() => {
  if (mine && !MON) {
    Net.send({ t: 'love', n: Math.min(20, mine) });
  }
  mine = 0;
}, 900);
const hi = () => {
  if (!MON)
    Net.send({
      t: 'hi',
      d: store.d,
      k: cur && cur.k,
      ...(cur && cur.q && cur.on && store.v[cur.q] ? { q: cur.q, v: store.v[cur.q] } : {}),
    });
};
size();
new ResizeObserver(size).observe(app);
document.fonts &&
  document.fonts.ready.then(() => {
    fit();
  });
requestAnimationFrame(loop);
setInterval(() => {
  if (el && el._tick) el._tick(performance.now());
}, 33);
if (MON) {
  addEventListener('message', (e) => {
    if (e.origin === location.origin && e.data && e.data.evfl) hear(e.data.evfl);
  });
  parent.postMessage({ evflReady: MON }, location.origin);
} else {
  const s = ses.get('evfl-s' + Net.ROOM),
    p = ses.get('evfl-p');
  if (p && p[0]) photos[p[0]] = p[1];
  if (s && s.sc && Date.now() - s.t < 216e5)
    try {
      Object.assign(agg, s.agg || {});
      road(s.pg);
      go(s.sc);
    } catch (e) {
      console.warn(e);
    }
  every(2000, () => {
    const off = !Net.up || (heard && Date.now() - heard > 14000);
    $('live').classList.toggle('off', !!off);
    $('live').lastChild.textContent = off ? 'Σύνδεση…' : 'Live Watch Party';
  });
  addEventListener('pageshow', (e) => {
    if (e.persisted) hi();
  });
  awake();
  Net.open(hear, (ok) => {
    if (ok) hi();
  });
  every(8000, () => {
    if (!document.hidden) hi();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) hi();
  });
  setTimeout(() => {
    if (!cur)
      mount(
        {
          k: '0',
          type: 'welcome',
          text: 'Καλώς ήρθες στο Eurovisionfun!',
          sub: 'Σε λίγο παρακολουθούμε μαζί το Sing for Greece 2027\u00a0|\u2060\u00a0Οι\u00a0Φιναλίστ.',
        },
        true,
      );
  }, 2500);
}

addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
{
  let last = 0;
  document.addEventListener(
    'touchend',
    (e) => {
      const n = Date.now();
      if (n - last < 350 && e.cancelable && !e.target.closest('a,iframe')) {
        e.preventDefault();
        const b = e.target.closest('button');
        if (b && !b.closest('.stars')) b.click();
      }
      last = n;
    },
    { passive: false },
  );
}
