const $ = (i) => document.getElementById(i),
  esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
  uid = () => Math.random().toString(36).slice(2, 9),
  num = (v) => v.toFixed(1).replace('.', ','),
  ord = (n) => (n === 20 ? '20ή' : n + 'η');
/* ---------- what the operator prepares; it never leaves this computer until it goes on air ---------- */
const KEY = 'evfl-control',
  read = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k) || 'null');
    } catch (e) {
      return null;
    }
  };
let D = read(KEY) || read(KEY + '-safe');
const demo = () => ({
  arts: [
    ['Άννα Δοκιμή', 'Πρώτο τραγούδι'],
    ['Νίκος Δείγμα', 'Μια νύχτα τεστ'],
    ['The Demo Band', 'Second Song'],
  ].map(([name, song]) => ({ id: uid(), name, song, photo: '', cut: false, semi: 0 })),
  photos: {},
  votes: {},
  txt: {},
  total: 20,
  poll: {
    id: uid(),
    text: 'Τι περιμένεις περισσότερο στο Sing for Greece;',
    opts: ['Τα τραγούδια', 'Τις εμφανίσεις στη σκηνή', 'Να το δούμε όλοι μαζί'],
  },
  news: { q: '', items: [], off: [] },
  social: { url: '', text: 'Δες το στα social μας!' },
  quiz: {
    sec: 15,
    run: 0,
    /* the questions live only in the browser of the control, never in this public code */
    items: [],
  },
  welcome: {
    text: 'Καλώς ήρθες στο Eurovisionfun!',
    sub: 'Παρακολουθούμε μαζί το Sing for Greece 2027\u00a0|\u2060\u00a0Οι\u00a0Φιναλίστ και γνωρίζουμε τις 20 συμμετοχές που διεκδικούν μια θέση στον μεγάλο τελικό.',
    note: 'Η ψηφοφορία γίνεται από Eurofans για Eurofans και δεν αποτελεί μέρος της επίσημης διαδικασίας του Sing\u00a0for\u00a0Greece\u00a02027.',
    until: '',
  },
  start: {
    word: 'Ξεκινάμε!',
    text: 'Το Sing for Greece 2027\u00a0|\u2060\u00a0Οι\u00a0Φιναλίστ μόλις ξεκίνησε!',
    sub: 'Στην εκπομπή της ΕΡΤ, η Μπέττυ Μαγγίρα, η Κέλλυ Βρανάκη και ο Θάνος Παπαχάμος μας γνωρίζουν τους 20 καλλιτέχνες που θα διαγωνιστούν για μια θέση στον μεγάλο τελικό στις 13\u00a0Φεβρουαρίου.',
    who: 'Μπέττυ Μαγγίρα, Κέλλυ Βρανάκη, Θάνος Παπαχάμος',
    note: 'Κράτα αυτή τη σελίδα ανοιχτή, ανανεώνεται μόνη της.',
  },
  msg: { text: 'Μείνε μαζί μας!', sub: 'Όλα τα νέα για το Sing for Greece 2027 στο eurovisionfun.com.', until: '' },
  auto: { sec: 30 },
  polls: [
    ['Τι γλώσσα θέλεις να ακούσουμε στη Eurovision 2027;', 'Ελληνικά', 'Αγγλικά', 'Και τα δύο μαζί'],
    ['Τι θα ήθελες να στείλουμε στο Μπουργκάς;', 'Μια μπαλάντα', 'Κάτι χορευτικό', 'Κάτι με ελληνικό ήχο', 'Κάτι που δεν έχουμε ξανακάνει'],
    ['Με ποιον βλέπεις απόψε το Sing for Greece;', 'Με φίλους', 'Με την οικογένεια', 'Παρέα με το Eurovisionfun'],
    ['Από πού μας παρακολουθείς;', 'Αθήνα', 'Θεσσαλονίκη', 'Υπόλοιπη Ελλάδα', 'Κύπρος', 'Από άλλη χώρα'],
    ['Πόσες συμμετοχές ξεχώρισες απόψε;', 'Μία', 'Δύο ή τρεις', 'Πολλές', 'Όλες έχουν κάτι'],
  ].map(([text, ...opts]) => ({ id: uid(), text, opts })),
  semi: { d1: 'Τρίτη 9 Φεβρουαρίου', d2: 'Πέμπτη 11 Φεβρουαρίου' },
});
D = D ? { ...demo(), ...D } : demo();
if (D.ver !== 2) {
  D.txt = {};
  D.live = null;
  D.ver = 2;
}
D.out = D.out || [];
for (const k in D.txt)
  if (
    [
      'Πόσες καρδιές στέλνετε;',
      'Οι καρδιές της κοινότητας μας',
      'Η κατάταξη της κοινότητας μας',
      'Πώς σας φαίνεται;',
      'Η κατάταξη του κοινού',
      'Η γνώμη του κοινού μας',
      'Η γνώμη σας',
    ].includes(D.txt[k])
  )
    delete D.txt[k];
D.rem = D.rem || {};
D.dec = D.dec || {};
if (D.welcome.note === undefined) D.welcome.note = demo().welcome.note;
if (D.poll.text === 'Ποιος ημιτελικός είναι πιο δυνατός;') D.poll = demo().poll;
/* texts nobody touched follow the new wording */
{
  const N = demo(),
    was = {
      'Δείτε το στα social μας!': 1,
      'Καλώς ήρθατε στο Eurovisionfun!': 1,
      'Μείνετε μαζί μας!': 1,
      'Τι περιμένετε περισσότερο στο Sing for Greece;': 1,
      'Αντιδράσεις από Eurofans για Eurofans, χωρίς κανέναν επίσημο χαρακτήρα.': 1,
      'Αντιδράσεις από Eurofans για Eurofans, χωρίς επίσημο χαρακτήρα και χωρίς σχέση με την ΕΡΤ.': 1,
      'Μια ψηφοφορία από Eurofans για Eurofans, χωρίς επίσημο χαρακτήρα και χωρίς σχέση με την ΕΡΤ.': 1,
      'Επιστρέφουμε σε λίγο!': 1,
      'Μείνετε συντονισμένοι στο Eurovisionfun.': 1,
      'Καλώς ήρθατε στο LIVE μας!': 1,
      'Παρακολουθούμε μαζί το Sing for Greece 2027 και ψηφίζουμε τους αγαπημένους μας.': 1,
      'Παρακολουθούμε μαζί το Sing for Greece 2027\u00a0|\u00a0Οι\u00a0Φιναλίστ και γνωρίζουμε μία μία τις 20 συμμετοχές.': 1,
      'Ψηφίστε τους αγαπημένους σας στο Sing for Greece 2027.': 1,
      'Επιστρέφουμε σε λίγο': 1,
      'Μείνετε στη σελίδα, η παρουσίαση συνεχίζεται.': 1,
      'Δες το απόσπασμα που ανέβασε η ομάδα μας': 1,
      'Ποιος ημιτελικός σας φαίνεται πιο δυνατός;': 1,
    };
  for (const [o, n] of [
    [D.msg, N.msg],
    [D.welcome, N.welcome],
    [D.social, N.social],
    [D.poll, N.poll],
  ])
    for (const k of ['text', 'sub', 'note']) if (was[o[k]]) o[k] = n[k];
}
D.ep = D.ep || 0;
/* the poll of the form is one of the ready ones */
if (!D.polls.some((p) => p.id === D.poll.id)) D.polls.unshift(D.poll);
D.poll = D.polls.find((p) => p.id === D.poll.id);
/* saving: texts and votes in localStorage a moment after the change, photos in their own database so they never fill it */
let idle = false,
  saveT = 0,
  phReady = false,
  phDb = null;
const stored = new Set();
const flush = () => {
    clearTimeout(saveT);
    saveT = 0;
    if (idle) return;
    try {
      const S = reh ? { ...D, ...reh.was, arts: D.arts } : D;
      localStorage.setItem(KEY, JSON.stringify(phDb || !phReady ? { ...S, photos: undefined } : S));
    } catch (e) {
      say('Ο χώρος αυτού του browser γέμισε. Αφαίρεσε κάποιες φωτογραφίες.');
    }
    photosSave();
  },
  save = () => {
    if (!saveT) saveT = setTimeout(flush, 250);
  };
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flush();
});
const tx = (m, f) =>
  new Promise((ok, no) => {
    const t = phDb.transaction('ph', m),
      r = f(t.objectStore('ph'));
    t.oncomplete = () => ok(r && r.result);
    t.onerror = t.onabort = () => no(t.error);
  });
function photosSave() {
  if (!phDb || !phReady) return;
  for (const id in D.photos)
    if (!stored.has(id)) {
      stored.add(id);
      tx('readwrite', (s) => s.put(D.photos[id], id)).catch((e) => {
        stored.delete(id);
        console.warn('photo', e);
        say('Μια φωτογραφία δεν αποθηκεύτηκε. Θα χαθεί αν ανανεώσεις τη σελίδα.');
      });
    }
  for (const id of [...stored])
    if (!D.photos[id]) {
      stored.delete(id);
      tx('readwrite', (s) => s.delete(id)).catch(() => {});
    }
}
async function photosLoad() {
  const had = { ...(D.photos || {}) };
  D.photos = had;
  try {
    phDb = await new Promise((ok, no) => {
      const r = indexedDB.open('evfl-photos-' + Net.ROOM, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('ph');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
      setTimeout(() => no(new Error('slow')), 4000);
    });
    const ids = await tx('readonly', (s) => s.getAllKeys()),
      vals = await tx('readonly', (s) => s.getAll());
    ids.forEach((id, i) => {
      stored.add(id);
      if (D.arts.some((a) => a.photo === id) || Object.values(D.rem).some((r) => r.photo === id)) D.photos[id] = vals[i];
    });
  } catch (e) {
    console.warn('photos', e);
    phDb = null;
  }
  await mendOld();
  phReady = true;
  save();
  paint();
  pk = '';
  preview();
  if (live) allowed().forEach((p) => photoMsg(p).forEach(both));
  try {
    localStorage.setItem(KEY + '-safe', JSON.stringify({ ...D, photos: undefined }));
    navigator.storage && navigator.storage.persist && navigator.storage.persist();
  } catch (e) {}
}
/* photos that came before the clothes were kept solid and the weak ones were helped get the same treatment once */
async function mendOld() {
  if (D.fine) return;
  const L = [...D.arts, ...Object.values(D.rem)].filter((a) => a.photo && a.cut && D.photos[a.photo]),
    done = {};
  for (const a of L) {
    const old = a.photo;
    try {
      if (!done[old]) {
        const im = await createImageBitmap(await (await fetch(D.photos[old])).blob()),
          c = document.createElement('canvas');
        c.width = im.width;
        c.height = im.height;
        c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0);
        done[old] = uid();
        const f = Cut.better(D.sol ? c : Cut.mend(c));
        D.photos[done[old]] = f.changed ? pack(f.c, true) : D.sol ? D.photos[old] : pack(c, true);
        await new Promise((r) => setTimeout(r, 20));
      }
      a.photo = done[old];
      if (live && live.sc.photo === old) live.sc.photo = a.photo;
    } catch (e) {
      console.warn('mend', e);
    }
  }
  for (const o in done) delete D.photos[o];
  D.sol = D.fine = 1;
}
let sel = { t: 'welcome', a: D.arts[0] && D.arts[0].id },
  live = null,
  take = 0,
  seen = new Map(),
  up = false,
  fileFor = null;
const NOW = Date.now();
const art = (id) => D.arts.find((a) => a.id === id),
  /* a note stays as long as it takes to read it, and goes at once with the next press */
  unsay = () => {
    clearTimeout(say.t);
    say.end = 0;
    $('msg').classList.add('off');
    say.t = setTimeout(() => {
      $('msg').textContent = '';
    }, 260);
  },
  say = (t) => {
    clearTimeout(say.t);
    say.end = 0;
    $('msg').textContent = t || '';
    $('msg').classList.remove('off');
    if (!t) return;
    const ms = Math.min(7000, Math.max(3200, t.length * 62));
    say.end = Date.now() + ms;
    say.t = setTimeout(unsay, ms);
  };
addEventListener('pointerdown', () => say.end && unsay(), true);
const FLOW = [
    ['wait', 'Αναμονή'],
    ['reveal', 'Αποκάλυψη'],
    ['vote', 'Ψηφοφορία'],
    ['result', 'Μέσος όρος'],
    ['mood', 'Συναισθήματα'],
    ['quote', 'Φράση'],
  ],
  FEEL = ['Αγαπώ!', 'Συγκίνηση', 'Έκπληξη', 'Περιέργεια'],
  GEN = [
    ['welcome', 'Καλωσόρισμα'],
    ['start', 'Ξεκινάμε'],
    ['auto', 'Αυτόματο Ψηφίστε'],
    ['board', 'Κατάταξη'],
    ['moods', 'Συναισθήματα βραδιάς'],
    ['top5', 'Το Top 5 μου'],
    ['poll', 'Ερώτηση'],
    ['quiz', 'Κουίζ'],
    ['semis', 'Ημιτελικοί'],
    ['news', 'Άρθρα'],
    ['social', 'Social'],
    ['msg', 'Μήνυμα'],
  ];
const keyOf = (s) =>
    s.t +
    (FLOW.some((f) => f[0] === s.t)
      ? ':' + s.a
      : s.t === 'quiz'
        ? `/${s.r || D.quiz.r || 1}.${s.i || 0}`
        : s.t === 'poll'
          ? '/' + D.poll.id
          : ''),
  most = (sc) => (sc.type === 'poll' || sc.type === 'quiz' ? sc.opts.length : sc.type === 'reveal' ? 4 : 5);
/* the questions that are complete, with the empty answers left out */
const quizL = (r = D.quiz.r || 1) =>
    D.quiz.items
      .filter((q) => !r || (q.r || 1) === r)
      .map((q) => ({
        id: q.id,
        t: q.t.trim(),
        o: q.o.map((x) => x.trim()).filter(Boolean),
        ok: q.o[q.ok].trim() ? q.o.slice(0, q.ok).filter((x) => x.trim()).length + 1 : 0,
      }))
      .filter((q) => q.t && q.ok && q.o.length > 1),
  moodQ = (id) => `r:${id}${ep()}`,
  quizQ = (q) => `z:${q.id}-${D.quiz.run}${ep()}`;

/* ---------- votes ---------- */
let tot = {};
function agg(q, m = 5) {
  if (reh) {
    const g = reh.tot[q] || { n: 0, s: 0, k: [] };
    return { n: g.n, s: g.s, k: Array.from({ length: m }, (_, i) => g.k[i] || 0) };
  }
  if (Net.CF) {
    const g = tot[q] || { n: 0, s: 0, k: [] };
    return { n: g.n, s: g.s, k: Array.from({ length: m }, (_, i) => g.k[i] || 0) };
  }
  const v = Object.values(D.votes[q] || {}),
    k = Array(m).fill(0);
  let s = 0,
    n = 0;
  for (const x of v)
    if (x >= 1 && x <= m) {
      k[x - 1]++;
      s += x;
      n++;
    }
  return { n, s, k };
}
const ep = () => (D.ep ? '~' + D.ep : ''),
  qOf = (s) => (s.t === 'poll' ? 'p:' + D.poll.id : 'a:' + s.a) + ep(),
  avg = (id) => {
    const g = agg('a:' + id + ep());
    return g.n ? g.s / g.n : 0;
  };

/* ---------- scenes ---------- */
function defText(s) {
  return (
    {
      wait: () => 'Αναμένουμε τον επόμενο καλλιτέχνη…',
      reveal: () => 'Μόλις ανακοινώθηκε…',
      vote: () => 'Πώς σου φάνηκε το απόσπασμα;',
      result: () => 'Η γνώμη της κοινότητας μας',
      board: () => 'Η κατάταξη της κοινότητας μας',
      moods: () => 'Τα συναισθήματα της βραδιάς',
      mood: () => 'Η κοινότητα αντέδρασε…',
      poll: () => D.poll.text,
    }[s.t]?.() || ''
  );
}
/* first comes the semi-final, later the place in it: so < 1000 is only the order they were drawn, 1000 + n is place n */
const placeOf = (a) => (a.so > 1000 ? a.so - 1000 : 0),
  semiList = (k) =>
    D.arts
      .filter((a) => a.semi === k && a.name.trim())
      .sort((p, q) => (p.so || 999) - (q.so || 999))
      .map((a) => ({ i: a.id, n: a.name.trim(), p: placeOf(a) }));
function setSemi(a, k) {
  if (a.semi === k) return;
  a.semi = k;
  a.so = k ? 1 + Math.max(0, ...D.arts.filter((x) => x !== a && x.semi === k && x.so < 1000).map((x) => x.so || 0)) : 0;
  save();
  paint();
}
function setPlace(a, p) {
  const o = p && D.arts.find((x) => x !== a && x.semi === a.semi && placeOf(x) === p);
  if (o) {
    say(`Τη θέση ${p} την έχει ήδη: ${o.name.trim()}.`);
    paint();
    return;
  }
  a.so = p ? 1000 + p : 1 + Math.max(0, ...D.arts.filter((x) => x !== a && x.semi === a.semi && x.so < 1000).map((x) => x.so || 0));
  save();
  paint();
}
const placeOpts = (a) => {
  const n = Math.max(10, D.arts.filter((x) => x.semi === a.semi).length);
  return [[0, 'Θέση'], ...Array.from({ length: n }, (_, i) => [i + 1, String(i + 1)])];
};
/* everybody announced so far, in the order of the evening */
/* the order of the evening: the number of an artist is his turn in it, never his place in the list on the left */
const said = () => D.out.filter((i) => art(i)),
  turnOf = (id) => {
    const L = said(),
      i = L.indexOf(id);
    return i < 0 ? L.length + 1 : i + 1;
  };
const outList = () => D.arts.filter((a) => D.out.includes(a.id) && a.name.trim());
const textOf = (s) => D.txt[keyOf(s)] ?? defText(s);
/* in the breaks the snippet plays instead of the photo; cn is the next one, so that it is already there when its turn comes */
const clipIn = (L, i) => {
  if (D.auto.clips === false) return {};
  const c = L[i] && Clips.of(L[i]),
    n = L[i + 1] && Clips.of(L[i + 1]);
  return { ...(c ? { clip: c } : {}), ...(n ? { cn: n } : {}) };
};
function scene(s) {
  const a = art(s.a),
    ph = a && a.photo ? { photo: a.photo, cut: a.cut } : {},
    id = a ? { n: turnOf(a.id), name: a.name.trim(), song: a.song.trim() } : {},
    x = textOf(s);
  switch (s.t) {
    case 'wait':
      return { type: 'wait', n: turnOf(s.a), of: D.total, text: x };
    case 'reveal':
      return {
        type: 'reveal',
        n: turnOf(s.a),
        name: a.name.trim() || 'Όνομα',
        song: a.song.trim(),
        pre: x,
        q: moodQ(a.id),
        on: true,
        ...ph,
      };
    case 'vote':
      return { type: 'vote', q: qOf(s), text: x, on: true, ...id, ...ph };
    case 'result':
      return { type: 'result', q: qOf(s), text: x, ...id, ...ph };
    case 'board':
      return {
        type: 'board',
        text: x,
        rows: D.arts
          .map((a) => ({
            id: a.id,
            cut: !!a.cut,
            name: a.name.trim(),
            song: a.song.trim(),
            v: avg(a.id),
            n: agg('a:' + a.id + ep()).n,
            photo: a.photo || '',
          }))
          .filter((r) => r.n)
          .sort((p, q) => q.v - p.v || q.n - p.n),
      };
    case 'quote':
      return { type: 'quote', text: (a.quote || '').trim(), ...id, ...ph };
    case 'auto': {
      const L = outList();
      return L.length
        ? { ...scene({ t: 'vote', a: L[0].id }), auto: [1, L.length], ...clipIn(L, 0) }
        : { type: 'msg', text: 'Δεν έχει ανακοινωθεί κανείς ακόμα', sub: '' };
    }
    case 'top5':
      return {
        type: 'top5',
        arts: outList().map((a) => ({
          id: a.id,
          q: 'a:' + a.id + ep(),
          name: a.name.trim(),
          song: a.song.trim(),
          photo: a.photo || '',
          cut: !!a.cut,
        })),
      };
    case 'poll':
      return { type: 'poll', q: qOf(s), text: x, opts: D.poll.opts.map((o) => o.trim()).filter(Boolean), on: true };
    case 'mood':
      return { type: 'mood', text: x, c: agg(moodQ(s.a), 4).k, ...id, ...ph };
    case 'moods': {
      /* for every feeling, the artist who gave it to the largest part of those who reacted */
      const A = outList()
          .map((r) => ({ r, g: agg(moodQ(r.id), 4) }))
          .filter((o) => o.g.n),
        min = Math.max(1, ...A.map((o) => o.g.n)) * 0.15,
        rows = [1, 2, 3, 4]
          .map((k) => {
            const b = A.filter((o) => o.g.n >= min && o.g.k[k - 1])
              .map((o) => ({ ...o, p: o.g.k[k - 1] / o.g.n }))
              .sort((p, q) => q.p - p.p || q.g.n - p.g.n)[0];
            return b && { f: k, id: b.r.id, name: b.r.name.trim(), photo: b.r.photo || '', cut: !!b.r.cut, p: b.p };
          })
          .filter(Boolean)
          .sort((p, q) => q.p - p.p);
      return { type: 'moods', text: x, rows };
    }
    case 'quiz': {
      const L = quizL(s.r),
        i = Math.min(s.i || 0, L.length - 1),
        q = L[i];
      /* the right answer is not in here: it leaves this computer only when the time is over */
      return q
        ? {
            type: 'quiz',
            q: quizQ(q),
            text: q.t,
            opts: q.o,
            n: i + 1,
            of: L.length,
            past: L.slice(0, i).map((p) => [quizQ(p), p.ok]),
            on: true,
          }
        : { type: 'msg', text: 'Γράψε πρώτα μία ερώτηση', sub: '' };
    }
    case 'score': {
      const L = quizL(s.r),
        G = L.map((q) => [agg(quizQ(q), q.o.length), q.ok]).filter(([g]) => g.n);
      return {
        type: 'score',
        past: L.map((q) => [quizQ(q), q.ok]),
        avg: G.length === L.length ? G.reduce((a, [g, ok]) => a + g.k[ok - 1] / g.n, 0) : 0,
      };
    }
    case 'welcome': {
      const w = D.welcome,
        u = w.until ? untilOf(w.until) : 0;
      return { type: 'welcome', text: w.text, sub: w.sub, note: w.note, ...(u ? { until: u } : {}) };
    }
    case 'start': {
      const w = (D.start = D.start || demo().start);
      return {
        type: 'start',
        ...w,
        who: (w.who || '')
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean),
      };
    }
    case 'semis':
      return { type: 'semis', d: [D.semi.d1, D.semi.d2], s1: semiList(1), s2: semiList(2) };
    case 'news':
      return { type: 'news', items: D.news.items.filter((i) => !D.news.off.includes(i.u)).slice(0, 5) };
    case 'social': {
      const e = embed(D.social.url);
      return e
        ? { type: 'social', text: D.social.text, ...e }
        : { type: 'msg', text: 'Επικόλλησε ένα link', sub: 'Instagram, X, TikTok ή YouTube' };
    }
    default: {
      const u = D.msg.until ? untilOf(D.msg.until) : 0;
      return { type: 'msg', text: D.msg.text, sub: D.msg.sub, ...(u ? { until: u } : {}) };
    }
  }
}
function untilOf(t) {
  const v = new Date(t).getTime();
  return v > Date.now() ? v : 0;
}
function embed(u) {
  u = (u || '').trim();
  let m;
  if ((m = u.match(/instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/i))) {
    const r = /^reel/i.test(m[1]);
    return { src: `https://www.instagram.com/${r ? 'reel' : 'p'}/${m[2]}/embed/`, url: u, site: 'Instagram', ar: r ? '9/15.6' : '4/5.7' };
  }
  if ((m = u.match(/(?:twitter|x)\.com\/\w+\/status\/(\d+)/i)))
    return { src: `https://platform.twitter.com/embed/Tweet.html?id=${m[1]}&theme=light&lang=el&dnt=true`, url: u, site: 'X', ar: '3/4.4' };
  if ((m = u.match(/tiktok\.com\/.*\/video\/(\d+)/i)))
    return { src: `https://www.tiktok.com/player/v1/${m[1]}?rel=0&description=0`, url: u, site: 'TikTok', ar: '9/16' };
  if ((m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/i)))
    return {
      src: `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&playsinline=1`,
      url: u,
      site: 'YouTube',
      ar: /shorts\//.test(u) ? '9/16' : '16/9',
    };
  return null;
}
const ready = (s) => {
  if (FLOW.some((f) => f[0] === s.t)) {
    const a = art(s.a);
    if (!a) return 'Πρόσθεσε πρώτα έναν καλλιτέχνη.';
    if (s.t !== 'wait' && !a.name.trim()) return 'Γράψε πρώτα το όνομα του καλλιτέχνη.';
    if (s.t === 'quote' && !(a.quote || '').trim()) return 'Γράψε πρώτα τη φράση του καλλιτέχνη.';
    if (s.t === 'result' && !agg(qOf(s)).n) return 'Δεν υπάρχουν ακόμα ψήφοι για αυτόν τον καλλιτέχνη.';
  }
  if ((s.t === 'auto' || s.t === 'top5') && !outList().length) return 'Δεν έχει ανακοινωθεί ακόμα κανένας καλλιτέχνης.';
  if (s.t === 'board' && !scene(s).rows.length) return 'Δεν υπάρχουν ακόμα ψήφοι για να βγει κατάταξη.';
  if (s.t === 'mood' && !agg(moodQ(s.a), 4).n) return 'Δεν έχει αντιδράσει ακόμα κανείς σε αυτόν τον καλλιτέχνη.';
  if (s.t === 'moods' && !scene(s).rows.length) return 'Δεν υπάρχουν ακόμα αντιδράσεις από το κοινό.';
  if (s.t === 'poll' && scene(s).opts.length < 2) return 'Γράψε τουλάχιστον δύο απαντήσεις.';
  if (s.t === 'quiz' && !quizL(s.r).length) return 'Γράψε μία ερώτηση με δύο απαντήσεις και διάλεξε τη σωστή.';
  if (s.t === 'news' && !scene(s).items.length) return 'Φόρτωσε πρώτα τα άρθρα.';
  if (s.t === 'social' && !embed(D.social.url))
    return 'Αυτό το link δεν αναγνωρίζεται. Αντίγραψέ το από την ίδια την ανάρτηση (όχι σύντομο link).';
  return '';
};

/* ---------- on air ---------- */
const frames = { pre: false, air: false };
function toFrame(id, m) {
  if (frames[id]) $(id).contentWindow.postMessage({ evfl: m }, location.origin);
}
const both = (m) => {
    if (idle) return;
    if (!reh) Net.send(m);
    toFrame('air', m);
  },
  CID = Net.cid;
const photoMsg = (id) => {
  const b = D.photos[id];
  if (!b) return [];
  const z = 90000,
    n = Math.ceil(b.length / z);
  return Array.from({ length: n }, (_, i) => ({ t: 'photo', id, i, n, b: b.slice(i * z, (i + 1) * z) }));
};
const allowed = () => {
  const s = live && live.sc;
  return s ? [s.photo, ...(s.rows || []).map((r) => r.photo), ...(s.arts || []).map((r) => r.photo)].filter(Boolean) : [];
};
const stateMsg = () => {
  const q = live && live.sc.q;
  return {
    t: 'state',
    c: CID,
    ver: VER,
    now: Date.now(),
    pg: prog(),
    rz: D.rz || 0,
    sc: live ? live.sc : null,
    agg: q ? { [q]: agg(q, most(live.sc)) } : {},
  };
};
/* while we wait for somebody, he and those after him have not been announced yet */
const prog = (s = live && live.s) => {
  const n = said().length;
  return { n: s && s.t === 'wait' ? turnOf(s.a) - 1 : s && s.t === 'reveal' ? Math.max(n, turnOf(s.a)) : n, of: D.total };
};
let lastState = 0;
function pushState(now) {
  const t = Date.now();
  if (!live || (!now && t - lastState < 700)) return;
  lastState = t;
  both(stateMsg());
}
function goLive(s = sel, auto = null, quiet = false) {
  const w = ready(s);
  if (w) {
    say(w);
    return false;
  }
  /* waited for and announced again: the evening goes on from here, what came after it was a rehearsal */
  if (s.t === 'reveal' && live && live.s.t === 'wait' && live.s.a === s.a && D.out.includes(s.a)) D.out = said().slice(0, turnOf(s.a));
  const same = !auto && live && live.key === keyOf(s) && s.t !== 'social' && s.t !== 'news',
    sc = scene(s);
  sc.k = same ? live.sc.k : 'k' + Date.now().toString(36) + ++take;
  if (sc.type === 'vote' || sc.type === 'poll') {
    const sec = auto ? auto.sec : +(D.sec || 0);
    if (auto) Object.assign(sc, { auto: auto.at }, clipIn(outList(), auto.at[0] - 1));
    if (same && live.sc.on) {
      sc.end = live.sc.end;
      sc.len = live.sc.len;
    } else if (sec) {
      sc.end = Date.now() + sec * 1000 + 1900;
      sc.len = sec * 1000;
    }
    if (!sc.end) {
      delete sc.end;
      delete sc.len;
    }
  }
  if (sc.type === 'quiz') {
    /* a few seconds more, so that the question has reached everybody before the time starts */
    sc.len = +(D.quiz.sec || 15) * 1000;
    sc.end = Date.now() + sc.len + 4000;
  }
  if (sc.type === 'reveal' && !D.out.includes(s.a)) D.out.push(s.a);
  if (sc.type === 'board') {
    const now = JSON.stringify(sc.rows.map((r) => [r.id, r.v]));
    if (same && now === JSON.stringify(live.sc.rows.map((r) => [r.id, r.v]))) sc.prev = live.sc.prev;
    else sc.prev = (same ? live.sc.rows : D.rank || []).map((r) => ({ id: r.id, v: r.v }));
    D.rank = sc.rows.map((r) => ({ id: r.id, v: r.v }));
  }
  live = {
    key: keyOf(s),
    s: { ...s },
    sc,
    at: same && live.at ? live.at : Date.now(),
    ...(auto ? { auto: true } : {}),
    ...(s.t === 'quiz' || s.t === 'score' ? { quiz: s.t === 'quiz' } : {}),
  };
  D.live = live;
  if (sc.photo) for (const m of photoMsg(sc.photo)) both(m);
  clipSend(sc.clip);
  clipSend(sc.cn);
  pushState(true);
  save();
  if (auto || quiet) soft();
  else paint();
  say(same ? 'Η αλλαγή βγήκε στον αέρα.' : '');
  return true;
}
function shut(on = false) {
  if (!live || !live.sc.q) return;
  live.sc.on = on;
  delete live.sc.end;
  delete live.sc.len;
  pushState(true);
  save();
  if (live.auto) soft();
  else paint();
}
/* refresh what changed on the page without touching a form somebody is typing in */
function soft() {
  lists();
  btns();
  votes();
}
/* the breaks: everybody announced so far, one after the other, and at the end the ranking */
function autoGo(id) {
  const L = outList();
  if (!L.length) return;
  const i = Math.max(
      0,
      L.findIndex((a) => a.id === id),
    ),
    a = L[i];
  goLive({ t: 'vote', a: a.id }, { sec: +(D.auto.sec || 30), at: [i + 1, L.length] });
}
function autoNext() {
  const L = outList(),
    i = L.findIndex((a) => a.id === live.s.a);
  if (i >= 0 && L[i + 1]) return autoGo(L[i + 1].id);
  /* after the last one: the ranking */
  if (!ready({ t: 'board' })) return follow({ t: 'board' }) || goLive({ t: 'board', a: sel.a }, null, true);
  delete live.auto;
  delete live.next;
  save();
  soft();
}
function autoStop() {
  if (!live) return;
  delete live.auto;
  delete live.next;
  shut();
}
/* the quiz runs by itself: question, time, right answer, next one, and the score at the end */
const quizOn = () => !!(live && live.quiz);
function quizAsk(i, r = (live && live.s.r) || D.quiz.r) {
  goLive({ t: 'quiz', a: sel.a, i, r }, null, true);
}
function quizShow() {
  const L = quizL(0),
    q = L.find((x) => quizQ(x) === live.sc.q);
  live.sc.on = false;
  delete live.sc.end;
  delete live.sc.len;
  if (q) live.sc.ok = q.ok;
  live.next = Date.now() + 9000;
  pushState(true);
  save();
  soft();
}
function quizNext() {
  const i = (live.s.i || 0) + 1;
  if (i < quizL(live.s.r).length) quizAsk(i);
  else goLive({ t: 'score', a: sel.a, r: live.s.r }, null, true);
}
function quizStop() {
  if (!live.sc.ok) quizShow();
  live.quiz = false;
  delete live.next;
  save();
  soft();
}
function takeIt() {
  if (sel.t === 'quiz' && quizOn()) return quizStop();
  if (sel.t === 'auto' && live && live.auto) return autoStop();
  const same = live && live.key === keyOf(sel);
  if (!same) mark();
  const s = { ...sel, ...(sel.t === 'quiz' ? { r: D.quiz.r || 1, i: 0 } : {}) };
  if (!(sel.t === 'quiz' || sel.t === 'auto' ? put(s) : goLive(sel))) {
    if (!same) D.hist.pop();
    return;
  }
  if (!same) follow(s);
  save();
  lists();
  btns();
}
every(400, () => {
  if (say.end && Date.now() > say.end + 300) unsay();
  if (!live || idle) return;
  if (live.sc.type === 'quiz') {
    if (live.sc.on && live.sc.end && Date.now() > live.sc.end) {
      live.sc.on = false;
      live.next = Date.now() + 2600;
      pushState(true);
      save();
      soft();
    } else if (!live.sc.on && !live.sc.ok && Date.now() > (live.next || 0)) quizShow();
    else if (live.quiz && live.sc.ok && Date.now() > (live.next || 0)) quizNext();
    return;
  }
  if (live.sc.end && live.sc.on && Date.now() > live.sc.end) {
    shut();
    if (live.auto) live.next = Date.now() + 2300;
    else if (D.fauto) goOn = Date.now() + CONTINUE;
  } else if (live.auto && !live.sc.on) {
    if (!live.next) live.next = Date.now() + 2300;
    if (Date.now() > live.next) autoNext();
  }
});
every(4000, () => pushState());
every(400, flowTimer);
every(900, crowd);
every(500, tick);
let dirty = false;
let other = 0,
  lvWas = -1,
  totWas = '';
/* what our server counted */
function counted(m) {
  $('viewers').textContent = m.n === 1 ? '1 θεατής' : m.n.toLocaleString('el-GR') + ' θεατές';
  if (m.n > (D.peak || 0) && live) D.peak = m.n;
  if (m.other && Date.now() - other > 20000) {
    other = Date.now();
    say('Προσοχή: βγάζει σκηνές και ένα δεύτερο control, σε άλλη συσκευή ή browser. Κλείσε το ένα από τα δύο.');
  }
  if (lvWas >= 0 && m.lv > lvWas) toFrame('air', { t: 'love', n: Math.min(14, m.lv - lvWas) });
  lvWas = m.lv;
  const j = JSON.stringify(m.tot);
  if (j === totWas) return;
  totWas = j;
  tot = m.tot;
  const s = live && live.sc;
  if (s && s.q) toFrame('air', { t: 'agg', agg: { [s.q]: agg(s.q, most(s)) } });
  votes();
  lists();
  if (sel.t === 'board' || sel.t === 'result') preview();
}
function hear(m) {
  if (!m || !m.t || idle) return;
  if (m.t === 'tot') {
    if (m.hm) Clips.seen(m.hm);
    counted(m);
    return;
  }
  if (m.t === 'lock') {
    lock(m.why);
    return;
  }
  if (m.t === 'state') {
    if (m.c && m.c !== CID) {
      if (Date.now() - other > 20000)
        say('Προσοχή: βγάζει σκηνές και ένα δεύτερο control, σε άλλη συσκευή ή browser. Κλείσε το ένα από τα δύο.');
      other = Date.now();
    }
    return;
  }
  if (m.t === 'hi') {
    if (typeof m.d !== 'string' || m.d.length > 40) return;
    if (m.q && m.v) hear({ t: 'vote', q: m.q, d: m.d, v: m.v });
    const nu = !seen.has(m.d) || !live || m.k !== live.sc.k;
    seen.set(m.d, Date.now());
    if (nu) pushState(Date.now() - lastState > 250);
    count();
  } else if (m.t === 'vote') {
    if (reh) return;
    seen.set(m.d, Date.now());
    const s = live && live.sc;
    if (!s || s.q !== m.q || !s.on || typeof m.d !== 'string' || m.d.length > 40) return;
    const max = most(s),
      v = Math.round(m.v);
    if (!(v >= 1 && v <= max)) return;
    const V = (D.votes[m.q] = D.votes[m.q] || {});
    if (V[m.d] !== v) {
      V[m.d] = v;
      dirty = true;
    }
  } else if (m.t === 'need' && m.c) {
    if (live && [live.sc.clip, live.sc.cn].includes(m.id) && Date.now() - (sent[m.id] || 0) > 3000) {
      sent[m.id] = Date.now();
      clipSend(m.id);
    }
  } else if (m.t === 'need') {
    if (allowed().includes(m.id) && Date.now() - (sent[m.id] || 0) > 1200) {
      sent[m.id] = Date.now();
      if (!reh) photoMsg(m.id).forEach((x) => Net.send(x));
    }
  } else if (m.t === 'love') {
    love += Math.min(20, Math.max(1, m.n | 0));
  }
}
const sent = {};
let love = 0;
every(800, () => {
  if (dirty && live && live.sc.q) {
    dirty = false;
    const q = live.sc.q;
    both({ t: 'agg', agg: { [q]: agg(q, most(live.sc)) } });
    save();
    votes();
    lists();
  }
  if (love) {
    both({ t: 'love', n: love });
    love = 0;
  }
});
function count() {
  if (Net.CF) return;
  const t = Date.now();
  for (const [k, v] of seen) if (t - v > 21000) seen.delete(k);
  const n = seen.size;
  $('viewers').textContent = n === 1 ? '1 θεατής' : n + ' θεατές';
}
every(3000, count);

/* ---------- preview ---------- */
let pt = 0,
  pk = '';
function preview() {
  clearTimeout(pt);
  pt = setTimeout(() => {
    const s = scene(sel),
      q = s.q;
    if (s.type === 'vote' || s.type === 'poll') s.on = true;
    const j = JSON.stringify([s, prog(sel)]);
    if (j === pk) return;
    pk = j;
    s.k = 'p';
    for (const id of [s.photo, ...(s.rows || []).map((r) => r.photo)].filter(Boolean)) photoMsg(id).forEach((m) => toFrame('pre', m));
    if (s.clip) toFrame('pre', { t: 'clip', id: s.clip, b: Clips.blob(s.clip) });
    toFrame('pre', {
      t: 'state',
      now: Date.now(),
      pg: prog(sel),
      sc: s,
      agg: q ? { [q]: agg(q, most(s)) } : {},
    });
  }, 300);
}
addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data || !e.data.evflReady) return;
  const id = e.data.evflReady === 'pre' ? 'pre' : 'air';
  frames[id] = true;
  if (id === 'pre') {
    pk = '';
    preview();
  } else if (live) {
    allowed().forEach((p) => photoMsg(p).forEach((m) => toFrame('air', m)));
    for (const c of [live.sc.clip, live.sc.cn]) if (c && Clips.blob(c)) toFrame('air', { t: 'clip', id: c, b: Clips.blob(c) });
    toFrame('air', stateMsg());
  }
});

/* ---------- interface ---------- */
let liWas = '',
  geWas = '';
function lists() {
  flowList();
  deck();
  const sg = JSON.stringify([
    D.arts.map((a) => [a.id, a.name, a.photo && D.photos[a.photo] ? a.photo : '', num(avg(a.id)), D.out.includes(a.id)]),
    sel.a,
    FLOW.some((f) => f[0] === sel.t),
    live && live.s,
  ]);
  if (sg !== liWas) {
    liWas = sg;
    artList();
  }
  const ge = JSON.stringify([sel.t, live && live.key, live && live.auto]);
  if (ge !== geWas) {
    geWas = ge;
    genList();
  }
}
function artList() {
  $('list').replaceChildren(
    ...D.arts.map((a, i) => {
      const b = document.createElement('button'),
        v = avg(a.id);
      b.className = 'a' + (live && live.s.a === a.id && FLOW.some((f) => f[0] === live.s.t) ? ' air' : '');
      b.setAttribute('aria-pressed', String(sel.a === a.id && FLOW.some((f) => f[0] === sel.t)));
      b.innerHTML = `<b>${D.out.includes(a.id) ? turnOf(a.id) : ''}</b>${face(a)}<span class="nm">${esc(a.name.trim() || 'Χωρίς όνομα')}</span><em>${v ? num(v) + ' ♥' : ''}</em>`;
      b.onclick = () => {
        sel = { t: FLOW.some((f) => f[0] === sel.t) && sel.a === a.id ? sel.t : D.out.includes(a.id) ? 'vote' : 'reveal', a: a.id };
        paint();
        tab('edit');
      };
      return b;
    }),
  );
}
const GROUP = [
  ['Κοινότητα', ['auto', 'poll', 'quiz', 'top5']],
  ['Αποτελέσματα', ['board', 'moods', 'semis']],
  ['Ενημέρωση', ['welcome', 'start', 'news', 'social', 'msg']],
];
const SHORT = { auto: 'Αυτόματο', moods: 'Συναισθήματα', top5: 'Top 5' };
function genList() {
  const B = Object.fromEntries(
    GEN.map(([t, n]) => {
      const b = document.createElement('button');
      b.className =
        'b s' +
        (live && ((!live.auto && live.key.split('/')[0] === t) || (t === 'auto' && live.auto) || (t === 'quiz' && live.key === 'score'))
          ? ' air'
          : '');
      b.textContent = SHORT[t] || n;
      b.setAttribute('aria-label', n);
      b.setAttribute('aria-pressed', String(sel.t === t));
      b.onclick = () => {
        sel = { t, a: sel.a };
        paint();
        if (t === 'news' && !D.news.items.length) loadNews();
      };
      return [t, b];
    }),
  );
  $('gen').replaceChildren(
    ...GROUP.map(([n, L]) => {
      const g = document.createElement('div'),
        h = document.createElement('h3'),
        r = document.createElement('div');
      h.textContent = n;
      r.append(...L.map((t) => B[t]));
      g.append(h, r);
      return g;
    }),
  );
}
const field = (l, tag, val, on, o = {}) => {
  const L = document.createElement('label'),
    e = document.createElement(tag);
  L.className = 'f ' + (o.c || '');
  L.append(l, e);
  if (tag === 'select') for (const [v, t] of o.opts) e.add(new Option(t, v));
  for (const k of ['type', 'placeholder', 'rows', 'min', 'max']) if (o[k] !== undefined) e[k] = o[k];
  e.value = val ?? '';
  e[tag === 'select' ? 'onchange' : 'oninput'] = () => {
    on(e.value);
    save();
    preview();
    btns();
  };
  return L;
};
const tick_ = (t, on, f) => {
  const l = document.createElement('label'),
    c = document.createElement('input');
  c.type = 'checkbox';
  c.checked = on;
  c.onchange = () => {
    f(c.checked);
    save();
    pk = '';
    preview();
  };
  l.className = 'tk1';
  l.append(c, ' ' + t);
  return l;
};
let hush = false;
function paint() {
  if (hush) return;
  painted();
  clipUi();
}
function painted() {
  lists();
  const f = FLOW.some((x) => x[0] === sel.t),
    a = f && art(sel.a),
    W = $('who'),
    F = $('form');
  if (paint.k !== sel.t + sel.a) {
    paint.k = sel.t + sel.a;
    F.parentNode.scrollTop = 0;
  }
  $('edT').textContent = a ? a.name.trim() || `${turnOf(a.id)}ος καλλιτέχνης` : sName(sel.t);
  W.replaceChildren();
  F.replaceChildren();
  if (a) {
    const w = document.createElement('div');
    w.className = 'who';
    const p = document.createElement('button');
    p.className = 'ph';
    p.innerHTML = a.photo && D.photos[a.photo] ? `<img src="${D.photos[a.photo]}" alt="Αλλαγή φωτογραφίας">` : 'Προσθήκη φωτογραφίας';
    p.onclick = () => {
      fileFor = a.id;
      $('file').click();
    };
    p.ondragover = (e) => {
      e.preventDefault();
      p.classList.add('over');
    };
    p.ondragleave = () => p.classList.remove('over');
    p.ondrop = (e) => {
      e.preventDefault();
      p.classList.remove('over');
      addPhoto(a, e.dataTransfer.files[0]);
    };
    const g = document.createElement('div');
    g.className = 'g2';
    g.append(
      field(
        'Όνομα',
        'input',
        a.name,
        (v) => {
          a.name = v;
          lists();
        },
        { c: 'w2' },
      ),
      field(
        'Τραγούδι',
        'input',
        a.song,
        (v) => {
          a.song = v;
        },
        { c: 'w2' },
      ),
      field(
        'Σειρά στη λίστα',
        'select',
        D.arts.indexOf(a) + 1,
        (v) => {
          D.arts.splice(D.arts.indexOf(a), 1);
          D.arts.splice(v - 1, 0, a);
          paint();
        },
        { opts: D.arts.map((_, i) => [i + 1, i + 1]) },
      ),
      field('Ημιτελικός', 'select', a.semi, (v) => setSemi(a, +v), {
        opts: [
          [0, 'Δεν έχει κληρωθεί'],
          [1, '1ος'],
          [2, '2ος'],
        ],
      }),
      ...(a.semi ? [field('Θέση στον ημιτελικό', 'select', placeOf(a), (v) => setPlace(a, +v), { opts: placeOpts(a) })] : []),
    );
    w.append(p, g);
    W.append(w);
    const cb = document.createElement('div');
    cb.id = 'clipBox';
    cb.className = 'clb';
    W.append(cb);
    const fl = document.createElement('div');
    fl.className = 'flow';
    FLOW.forEach(([t, n], i) => {
      const b = document.createElement('button');
      b.className = 'b' + (live && live.key === t + ':' + a.id ? ' air' : '');
      b.textContent = n;
      b.setAttribute('aria-pressed', String(sel.t === t));
      b.onclick = () => {
        sel = { t, a: a.id };
        paint();
      };
      fl.append(b);
    });
    W.append(fl);
    if (sel.t === 'quote') {
      const f = field('Τι είπε στη συνέντευξη', 'textarea', a.quote || '', (v) => {
        a.quote = v;
      });
      f.lastChild.maxLength = 180;
      F.append(f, note('Βγαίνει μόνη της μέσα σε εισαγωγικά. Έως 180 χαρακτήρες, όσο πιο σύντομη τόσο καλύτερα.'));
    } else
      F.append(
        field(sel.t === 'reveal' ? 'Τι γράφει πριν εμφανιστεί το όνομα' : 'Κείμενο στην οθόνη', 'textarea', textOf(sel), (v) => {
          if (v === defText(sel)) delete D.txt[keyOf(sel)];
          else D.txt[keyOf(sel)] = v;
        }),
      );
    if (sel.t === 'vote') F.append(sec());
    const r = document.createElement('div');
    const x = document.createElement('button');
    x.className = 'b s';
    x.textContent = 'Διαγραφή καλλιτέχνη';
    x.onclick = () => {
      if (x.dataset.s) {
        delete D.photos[a.photo];
        D.arts.splice(D.arts.indexOf(a), 1);
        if (D.rem[a.rid || a.id]) D.dec[a.rid || a.id] = { no: 1 };
        sel = { t: 'wait', a: D.arts[0] && D.arts[0].id };
        save();
        paint();
      } else {
        x.dataset.s = 1;
        x.textContent = 'Πάτα ξανά για διαγραφή';
        setTimeout(() => {
          delete x.dataset.s;
          x.textContent = 'Διαγραφή καλλιτέχνη';
        }, 4000);
      }
    };
    r.append(x);
    if (a.photo && a.name) {
      const y = document.createElement('button');
      y.className = 'b s';
      y.style.marginLeft = '7px';
      y.textContent = 'Αφαίρεση φωτογραφίας';
      y.onclick = () => {
        delete D.photos[a.photo];
        a.photo = '';
        a.cut = false;
        save();
        paint();
      };
      r.append(y);
    }
    F.append(r);
  } else if (sel.t === 'auto')
    F.append(
      field(
        'Χρόνος για τον καθένα',
        'select',
        D.auto.sec,
        (v) => {
          D.auto.sec = +v;
        },
        {
          opts: [
            [15, '15 δευτερόλεπτα'],
            [20, '20 δευτερόλεπτα'],
            [30, '30 δευτερόλεπτα'],
            [45, '45 δευτερόλεπτα'],
            [60, '1 λεπτό'],
          ],
        },
      ),
      note(
        `Για τις διαφημίσεις. Περνάνε ένας ένας όσοι έχουν ανακοινωθεί (${outList().length} μέχρι τώρα) και στο τέλος βγαίνει η κατάταξη. Σταματάει με το κουμπί ή μόλις βγάλεις άλλη σκηνή. Άφησε ανοιχτή αυτή τη σελίδα.`,
      ),
      tick_('Παίξε το απόσπασμα 16:9 όπου υπάρχει', D.auto.clips !== false, (v) => {
        D.auto.clips = v;
      }),
      Object.assign(note(''), { id: 'clipBox' }),
    );
  else if (sel.t === 'top5')
    F.append(
      note('Για το τέλος. Ο κάθε θεατής βλέπει το δικό του Top 5 από τις ψήφους που έδωσε, το αλλάζει αν θέλει και παίρνει έτοιμο story.'),
    );
  else if (sel.t === 'board')
    F.append(
      field('Τίτλος', 'input', textOf(sel), (v) => {
        D.txt.board = v;
      }),
      note('Μπαίνουν αυτόματα όσοι καλλιτέχνες έχουν ψήφους, από τον μεγαλύτερο μέσο όρο προς τον μικρότερο.'),
    );
  else if (sel.t === 'moods')
    F.append(
      field('Τίτλος', 'input', textOf(sel), (x) => {
        D.txt.moods = x;
      }),
      note(
        'Για κάθε συναίσθημα βγαίνει ο καλλιτέχνης που το προκάλεσε περισσότερο. Οι αντιδράσεις μαζεύονται όσο είναι στον αέρα η αποκάλυψη του καθενός.',
      ),
    );
  else if (sel.t === 'poll') {
    F.append(
      field(
        'Έτοιμες ερωτήσεις',
        'select',
        D.poll.id,
        (v) => {
          D.poll = D.polls.find((p) => p.id === v);
          setTimeout(paint);
        },
        { opts: D.polls.map((p) => [p.id, p.text.trim() || 'Νέα ερώτηση']) },
      ),
      field('Ερώτηση', 'textarea', D.poll.text, (v) => {
        D.poll.text = v;
        delete D.txt.poll;
      }),
    );
    D.poll.opts.forEach((o, i) =>
      F.append(
        field('Απάντηση ' + (i + 1), 'input', o, (v) => {
          D.poll.opts[i] = v;
        }),
      ),
    );
    const r = document.createElement('div');
    r.append(
      mini('+ Απάντηση', () => {
        if (D.poll.opts.length < 6) {
          D.poll.opts.push('');
          save();
          paint();
        }
      }),
      mini('Νέα ερώτηση', () => {
        D.poll = { id: uid(), text: '', opts: ['', ''] };
        D.polls.push(D.poll);
        save();
        paint();
      }),
      ...(D.polls.length > 1
        ? [
            mini('Διαγραφή', () => {
              D.polls = D.polls.filter((p) => p !== D.poll);
              D.flow = D.flow.filter((x) => x.p !== D.poll.id);
              D.poll = D.polls[0];
              save();
              paint();
            }),
          ]
        : []),
    );
    F.append(sec(), r);
  } else if (sel.t === 'quiz') {
    F.append(
      note(
        'Παίζει μόνο του: ερώτηση, χρόνος, σωστή απάντηση, επόμενη, και στο τέλος το σκορ του καθενός. Πάτα τον κύκλο δίπλα στη σωστή απάντηση.',
      ),
      field('Χρόνος για κάθε ερώτηση', 'select', D.quiz.sec, (x) => (D.quiz.sec = +x), {
        opts: [10, 15, 20, 30].map((n) => [n, n + ' δευτερόλεπτα']),
      }),
    );
    const rs = document.createElement('div');
    rs.className = 'seg';
    for (const r of [1, 2, 3, 4]) {
      const b = document.createElement('button'),
        n = D.quiz.items.filter((q) => (q.r || 1) === r).length;
      b.innerHTML = `Γύρος ${r}<small>${n === 1 ? '1 ερώτηση' : n + ' ερωτήσεις'}</small>`;
      b.setAttribute('aria-pressed', String((D.quiz.r || 1) === r));
      b.onclick = () => {
        D.quiz.r = r;
        sel = { t: 'quiz', a: sel.a };
        save();
        paint();
      };
      rs.append(b);
    }
    F.append(rs);
    const QL = D.quiz.items.filter((q) => (q.r || 1) === (D.quiz.r || 1));
    QL.forEach((q, i) => {
      const box = document.createElement('div');
      box.className = 'qz';
      box.append(field('Ερώτηση ' + (i + 1), 'textarea', q.t, (x) => (q.t = x)));
      q.o.forEach((o, k) => {
        const r = document.createElement('div'),
          d = document.createElement('input'),
          e = document.createElement('input');
        r.className = 'qa';
        d.type = 'radio';
        d.name = 'ok' + q.id;
        d.checked = q.ok === k;
        d.setAttribute('aria-label', `Σωστή η απάντηση ${k + 1}`);
        d.onchange = () => {
          q.ok = k;
          save();
          preview();
        };
        e.value = o;
        e.placeholder = 'Απάντηση ' + (k + 1);
        e.setAttribute('aria-label', 'Απάντηση ' + (k + 1));
        e.oninput = () => {
          q.o[k] = e.value;
          save();
          preview();
        };
        r.append(d, e);
        box.append(r);
      });
      const r = document.createElement('div');
      r.append(
        mini('Δες την', () => {
          sel = {
            ...sel,
            r: D.quiz.r || 1,
            i: Math.max(
              0,
              quizL().findIndex((x) => x.id === q.id),
            ),
          };
          preview();
        }),
      );
      if (i)
        r.append(
          mini('Πιο πάνω', () => {
            const T = D.quiz.items,
              p = T.indexOf(QL[i - 1]);
            T.splice(T.indexOf(q), 1);
            T.splice(p, 0, q);
            save();
            paint();
          }),
        );
      r.append(
        mini('Διαγραφή', () => {
          D.quiz.items.splice(D.quiz.items.indexOf(q), 1);
          save();
          paint();
        }),
      );
      const mv = document.createElement('select');
      for (const k of [1, 2, 3, 4]) mv.add(new Option('Γύρος ' + k, k));
      mv.value = q.r || 1;
      mv.className = 'mv';
      mv.setAttribute('aria-label', 'Σε ποιον γύρο παίζει');
      mv.onchange = () => {
        q.r = +mv.value;
        save();
        paint();
      };
      r.append(mv);
      box.append(r);
      F.append(box);
    });
    const qa = document.createElement('div');
    qa.append(
      mini('+ Ερώτηση', () => {
        if (QL.length >= 12) return say('Μέχρι 12 ερωτήσεις σε κάθε γύρο.');
        D.quiz.items.push({ id: uid(), t: '', o: ['', '', '', ''], ok: 0, r: D.quiz.r || 1 });
        save();
        paint();
      }),
      mini('Επικόλληση ερωτήσεων', () => {
        $('pasteT').value = '';
        $('pasteDlg').showModal();
      }),
    );
    F.append(qa);
  } else if (sel.t === 'welcome') {
    F.append(
      field('Καλωσόρισμα', 'textarea', D.welcome.text, (v) => {
        D.welcome.text = v;
      }),
      field('Μικρότερο κείμενο από κάτω', 'input', D.welcome.sub, (v) => {
        D.welcome.sub = v;
      }),
      field('Σημείωση για την ψηφοφορία', 'textarea', D.welcome.note, (v) => {
        D.welcome.note = v;
      }),
      field(
        'Αντίστροφη μέτρηση μέχρι (προαιρετικά)',
        'input',
        D.welcome.until,
        (v) => {
          D.welcome.until = v;
        },
        { type: 'datetime-local' },
      ),
    );
  } else if (sel.t === 'start') {
    const w = (D.start = D.start || demo().start);
    for (const [k, l, h] of [
      ['word', 'Μεγάλη λέξη', 'input'],
      ['text', 'Τίτλος', 'textarea'],
      ['sub', 'Κείμενο', 'textarea'],
      ['who', 'Ονόματα που βγαίνουν πιο έντονα στο κείμενο (με κόμμα)', 'input'],
      ['note', 'Τελευταία γραμμή', 'input'],
    ])
      F.append(
        field(l, h, w[k], (v) => {
          w[k] = v;
        }),
      );
  } else if (sel.t === 'semis') {
    F.append(
      note(
        'Πάτα ημιτελικό μόλις βγει και διάλεξε θέση όταν ανακοινωθεί. Αν η σκηνή είναι στον αέρα, όλα γίνονται μόνα τους μπροστά στο κοινό.',
      ),
    );
    const box = document.createElement('div');
    box.className = 'drawl';
    for (const a of D.arts.filter((x) => x.name.trim())) {
      const r = document.createElement('div'),
        n = document.createElement('span'),
        s = document.createElement('select');
      r.className = 'drawr';
      n.textContent = a.name.trim();
      r.append(n);
      for (const k of [1, 2]) {
        const b = document.createElement('button');
        b.className = 'b s';
        b.textContent = k + 'ος';
        b.setAttribute('aria-pressed', String(a.semi === k));
        b.setAttribute('aria-label', `${a.name.trim()}, ${k}ος ημιτελικός`);
        b.onclick = () => setSemi(a, a.semi === k ? 0 : k);
        r.append(b);
      }
      for (const [v, t] of placeOpts(a)) s.add(new Option(t, v));
      s.value = placeOf(a);
      s.disabled = !a.semi;
      s.setAttribute('aria-label', 'Θέση: ' + a.name.trim());
      s.onchange = () => setPlace(a, +s.value);
      r.append(s);
      box.append(r);
    }
    const dt = document.createElement('div');
    dt.className = 'g2';
    for (const k of ['d1', 'd2'])
      dt.append(
        field(`Ημερομηνία ${k[1]}ου`, 'input', D.semi[k], (v) => {
          D.semi[k] = v;
        }),
      );
    F.append(box, dt);
  } else if (sel.t === 'news') {
    const r = document.createElement('div');
    r.style.cssText = 'display:flex;gap:8px';
    const i = document.createElement('input');
    i.placeholder = 'Λέξη, π.χ. Sing for Greece (ή κενό για όλα)';
    i.value = D.news.q;
    i.oninput = () => {
      D.news.q = i.value;
      save();
    };
    i.onkeydown = (e) => {
      if (e.key === 'Enter') loadNews();
    };
    const b = mini('Φόρτωση', loadNews);
    r.append(i, b);
    F.append(r, note('Στον αέρα βγαίνουν τα πέντε πρώτα που είναι επιλεγμένα.'));
    D.news.items.forEach((n) => {
      const l = document.createElement('label');
      l.className = 'nw';
      l.innerHTML = `<input type="checkbox" ${D.news.off.includes(n.u) ? '' : 'checked'}>${n.im ? `<img src="${esc(n.im)}" alt="">` : '<span></span>'}<span>${esc(n.t)}</span>`;
      l.firstChild.onchange = (e) => {
        D.news.off = D.news.off.filter((u) => u !== n.u);
        if (!e.target.checked) D.news.off.push(n.u);
        save();
        preview();
        btns();
      };
      F.append(l);
    });
  } else if (sel.t === 'social')
    F.append(
      field(
        'Link από Instagram, X, TikTok ή YouTube',
        'input',
        D.social.url,
        (v) => {
          D.social.url = v;
        },
        { placeholder: 'https://www.instagram.com/reel/…' },
      ),
      field('Τίτλος πάνω από την ανάρτηση', 'input', D.social.text, (v) => {
        D.social.text = v;
      }),
    );
  else
    F.append(
      field('Μήνυμα', 'textarea', D.msg.text, (v) => {
        D.msg.text = v;
      }),
      field('Μικρότερο κείμενο από κάτω', 'input', D.msg.sub, (v) => {
        D.msg.sub = v;
      }),
      field(
        'Αντίστροφη μέτρηση μέχρι (προαιρετικά)',
        'input',
        D.msg.until,
        (v) => {
          D.msg.until = v;
        },
        { type: 'datetime-local' },
      ),
    );
  btns();
  votes();
  preview();
  inbox();
}
const note = (t) => {
    const p = document.createElement('p');
    p.className = 'note';
    p.textContent = t;
    return p;
  },
  mini = (t, f) => {
    const b = document.createElement('button');
    b.className = 'b s';
    b.style.marginRight = '7px';
    b.textContent = t;
    b.onclick = f;
    return b;
  },
  sec = () =>
    field(
      'Διάρκεια ψηφοφορίας',
      'select',
      D.sec || 0,
      (v) => {
        D.sec = +v;
      },
      {
        opts: [
          [0, 'Μέχρι να την κλείσω εγώ'],
          [30, '30 δευτερόλεπτα'],
          [60, '1 λεπτό'],
          [90, '1,5 λεπτό'],
          [120, '2 λεπτά'],
          [180, '3 λεπτά'],
        ],
      },
    );
function btns() {
  $('ins').hidden = quizOn() && sel.t === 'quiz';
  if (sel.t === 'quiz') {
    const on = quizOn(),
      open = on && !live.sc.ok;
    $('take').textContent = on ? 'Σταμάτα το κουίζ' : 'Ξεκίνα το κουίζ';
    $('take2').hidden = !on;
    $('take2').textContent = open ? 'Δείξε τη σωστή τώρα' : 'Επόμενη τώρα';
    $('take2').onclick = () => (live.sc.ok ? quizNext() : quizShow());
    return;
  }
  if (sel.t === 'auto') {
    $('take').textContent = live && live.auto ? 'Σταμάτα το' : 'Ξεκίνα το';
    $('take2').hidden = true;
    return;
  }
  const on = live && live.key === keyOf(sel),
    q = on && live.sc.q && live.sc.type !== 'result' && live.sc.type !== 'reveal';
  $('take').textContent = on && !['social', 'news'].includes(sel.t) ? 'Ενημέρωση στον αέρα' : 'Βγάλε το στον αέρα';
  $('take2').hidden = !q;
  $('take2').textContent = q && live.sc.on ? 'Κλείσιμο ψηφοφορίας' : 'Άνοιγμα ψηφοφορίας ξανά';
  $('take2').onclick = () => shut(!live.sc.on);
  /* a photo found while the artist is on air, or a new name in the draw, goes out at once */
  if (on && live.sc.type === 'reveal') {
    const s = scene(sel);
    if (s.photo && !live.sc.photo) goLive(sel);
  }
  if (live && live.sc.type === 'semis') {
    const s = scene({ t: 'semis' });
    if (JSON.stringify([s.s1, s.s2]) !== JSON.stringify([live.sc.s1, live.sc.s2])) goLive({ t: 'semis' }, null, true);
  }
}
function votes() {
  const b = $('votes'),
    s = live && live.sc;
  b.hidden = !s || !s.q;
  if (b.hidden) return;
  const g = agg(s.q, most(s));
  if (s.type === 'reveal') {
    b.innerHTML = `<b>${g.n}</b> ${g.n === 1 ? 'αντίδραση' : 'αντιδράσεις'}<br>${FEEL.map((f, i) => `${f}: ${g.n ? Math.round((g.k[i] / g.n) * 100) : 0}%`).join('<br>')}`;
    return;
  }
  if (s.type === 'quiz') {
    b.innerHTML = `Ερώτηση ${s.n} από ${s.of}, <b>${g.n}</b> ${g.n === 1 ? 'απάντηση' : 'απαντήσεις'}<br>${s.opts.map((o, i) => `${esc(o)}: ${g.n ? Math.round((g.k[i] / g.n) * 100) : 0}%${s.ok === i + 1 ? ' ✓' : ''}`).join('<br>')}`;
    return;
  }
  b.innerHTML =
    s.type === 'poll'
      ? `<b>${g.n}</b> ψήφοι<br>${s.opts.map((o, i) => `${esc(o)}: ${g.n ? Math.round((g.k[i] / g.n) * 100) : 0}%`).join('<br>')}`
      : `<b>${g.n ? num(g.s / g.n) : '–'}</b> μέσος όρος, ${g.n === 1 ? '1 ψήφος' : g.n + ' ψήφοι'}` +
        (s.type === 'vote' ? `<br>${s.on ? 'Η ψηφοφορία είναι ανοιχτή.' : 'Η ψηφοφορία έκλεισε.'}` : '');
}
/* photos: background off when possible, small enough to travel fast */
function pack(o, cut) {
  if (cut) o = trim(o);
  let z = Math.min(1, 1240 / Math.max(o.width, o.height)),
    b = '';
  for (let q = 0.86; q > 0.4; q -= 0.1) {
    const t = document.createElement('canvas');
    t.width = Math.round(o.width * z);
    t.height = Math.round(o.height * z);
    const y = t.getContext('2d');
    y.imageSmoothingQuality = 'high';
    y.drawImage(o, 0, 0, t.width, t.height);
    b = t.toDataURL('image/webp', q);
    if (!b.startsWith('data:image/webp')) b = t.toDataURL(cut ? 'image/png' : 'image/jpeg', q);
    if (b.length < 270000) break;
    z *= 0.92;
  }
  return b;
}
function putPhoto(a, b, cut) {
  const was = a.photo;
  a.photo = uid();
  if (was) delete D.photos[was];
  a.cut = cut;
  D.photos[a.photo] = b;
}
/* the photo of somebody who is already on the air goes out the moment it arrives */
function lateph(a) {
  if (live && live.s.a === a.id && live.sc.type === 'reveal' && live.sc.photo !== a.photo) {
    const s = scene(live.s);
    live.sc.photo = s.photo;
    live.sc.cut = s.cut;
    for (const m of photoMsg(s.photo)) both(m);
    pushState(true);
    save();
  }
}
function teamUi() {
  const b = $('team'),
    t = $('teamT');
  b.textContent = Team.on ? 'Αποσύνδεση' : 'Σύνδεση με τα social';
  t.textContent = !Team.on
    ? 'Ονόματα, σειρά, τραγούδια, φωτογραφίες και αποσπάσματα έρχονται από την πλατφόρμα των social. Στον αέρα βγαίνουν μόνο όταν το πατήσεις εσύ.'
    : Team.lost
      ? 'Χάθηκε η σύνδεση με την πλατφόρμα, ξαναπροσπαθεί. Συνεχίζεις κανονικά με όσα έχουν έρθει.'
      : `Συνδεδεμένο με τα social${Team.waiting ? `, έρχονται ακόμα ${Team.waiting} φωτογραφίες` : ''}. Ό,τι αλλάζεις εδώ μένει μόνο εδώ.`;
}
$('team').onclick = () => {
  if (Team.on) {
    Team.out();
    return;
  }
  $('teamMsg').textContent = '';
  $('teamDlg').showModal();
  $('teamCode').focus();
};
$('teamForm').onsubmit = async (e) => {
  e.preventDefault();
  const b = $('teamGo');
  b.disabled = true;
  $('teamMsg').textContent = '';
  let w = '';
  try {
    w = await Team.login($('teamCode').value);
  } catch (x) {
    w = 'Η πλατφόρμα δεν απαντάει. Δοκίμασε ξανά.';
  }
  b.disabled = false;
  $('teamMsg').textContent = w;
  if (!w) {
    $('teamCode').value = '';
    $('teamDlg').close();
  }
};
$('inb').onclick = () => {
  tab('arts');
  $('inbox').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
};
$('teamX').onclick = () => $('teamDlg').close();
every(6000, () => Team.sync());
every(7000, () => Team.finer());
every(2500, () => {
  Clips.run();
  Clips.up();
});
async function addPhoto(a, file) {
  if (!file || !file.type.startsWith('image/')) return;
  const im = await createImageBitmap(file).catch(() => null);
  if (!im) {
    say('Αυτή η εικόνα δεν άνοιξε. Δοκίμασε με JPG, PNG ή WebP.');
    return;
  }
  const k = Math.min(1, 1300 / Math.max(im.width, im.height)),
    c = document.createElement('canvas');
  c.width = Math.round(im.width * k);
  c.height = Math.round(im.height * k);
  const x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingQuality = 'high';
  x.drawImage(im, 0, 0, c.width, c.height);
  const alpha = (q) => {
    const d = q.getContext('2d').getImageData(0, 0, q.width, q.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 64) if (d[i] < 20) n++;
    return n > (d.length / 64) * 0.04;
  };
  let o = c,
    fine = false,
    cut = alpha(c);
  if (!cut) {
    try {
      o = await Cut.run(c, say, Team.calm());
      fine = Team.calm();
      cut = true;
      say('Η φωτογραφία είναι έτοιμη.');
    } catch (e) {
      console.warn(e);
      o = c;
      say('Το φόντο δεν αφαιρέθηκε, οπότε η φωτογραφία θα μπει μέσα σε καρδιά.');
    }
  }
  if (!art(a.id)) return;
  putPhoto(a, pack(o, cut), cut);
  if (fine) a.hq = a.photo;
  save();
  paint();
}
function trim(c) {
  const w = c.width,
    h = c.height,
    d = c.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w,
    y0 = h,
    x1 = 0,
    y1 = 0;
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2)
      if (d[(y * w + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 <= x0) return c;
  const o = document.createElement('canvas');
  o.width = x1 - x0 + 2;
  o.height = y1 - y0 + 2;
  o.getContext('2d').drawImage(c, -x0, -y0);
  return o;
}
$('file').onchange = (e) => {
  const a = art(fileFor),
    f = e.target.files[0];
  e.target.value = '';
  if (a) addPhoto(a, f);
};
addEventListener('paste', (e) => {
  const f = [...((e.clipboardData || {}).files || [])].find((f) => f.type.startsWith('image/')),
    a = art(sel.a);
  if (f && a && FLOW.some((x) => x[0] === sel.t)) {
    e.preventDefault();
    addPhoto(a, f);
  }
});
/* articles from the site */
async function loadNews() {
  say('Φορτώνουν τα άρθρα…');
  try {
    const r = await fetch(
      `https://eurovisionfun.com/wp-json/wp/v2/posts?per_page=10&_embed=wp:featuredmedia${D.news.q.trim() ? '&search=' + encodeURIComponent(D.news.q.trim()) : ''}`,
    );
    if (!r.ok) throw new Error(r.status);
    const t = document.createElement('textarea'),
      J = await r.json();
    D.news.items = J.map((p) => {
      t.innerHTML = p.title.rendered;
      const m = p._embedded && p._embedded['wp:featuredmedia'] && p._embedded['wp:featuredmedia'][0],
        z = (m && m.media_details && m.media_details.sizes) || {};
      return { t: t.value, u: p.link, im: (z.large || z.medium_large || z.full || {}).source_url || (m && m.source_url) || '' };
    });
    save();
    say(D.news.items.length ? '' : 'Δεν βρέθηκαν άρθρα με αυτή τη λέξη.');
    if (sel.t === 'news') paint();
  } catch (e) {
    console.warn(e);
    say('Τα άρθρα δεν φόρτωσαν από το eurovisionfun.com. Δοκίμασε ξανά σε λίγο.');
  }
}
$('take').onclick = () => takeIt();
$('add').onclick = () => {
  const a = { id: uid(), name: '', song: '', photo: '', cut: false, semi: 0 };
  D.arts.push(a);
  sel = { t: 'reveal', a: a.id };
  save();
  paint();
  tab('edit');
  $('who').querySelector('input').focus();
};
$('reset').onclick = (e) => {
  const b = e.target;
  if (b.dataset.s) {
    D.votes = {};
    D.out = [];
    D.rank = [];
    D.hist = [];
    D.fl = null;
    D.peak = 0;
    D.nx = D.flow[0] ? { id: D.flow[0].id, k: 0 } : null;
    D.ep++;
    D.rz = Date.now();
    delete b.dataset.s;
    b.textContent = 'Μηδενισμός βραδιάς';
    save();
    dirty = true;
    paint();
    if (live && (live.sc.q || live.s.t === 'wait') && live.s.t !== 'quiz' && !ready(live.s)) goLive(live.s);
    $('menu').close();
    cue(D.nx);
    paint();
    say('Μηδενίστηκαν οι ψήφοι και η πρόοδος της βραδιάς.');
  } else {
    b.dataset.s = 1;
    b.textContent = 'Πάτα ξανά για μηδενισμό';
    setTimeout(() => {
      if (b.dataset.s) {
        delete b.dataset.s;
        b.textContent = 'Μηδενισμός βραδιάς';
      }
    }, 4000);
  }
};
const url = () => {
  const u = new URL('./', location.href);
  for (const k of ['local', 'room']) {
    const v = new URLSearchParams(location.search).get(k);
    if (v !== null) u.searchParams.set(k, v);
  }
  return u.href;
};
$('share').onclick = () => {
  const q = qrcode(0, 'M');
  q.addData(url());
  q.make();
  $('qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
  $('lnk').textContent = url();
  $('dlg').showModal();
};
$('cl').onclick = () => $('dlg').close();
$('cp').onclick = () =>
  navigator.clipboard.writeText(url()).then(() => {
    $('cp').textContent = 'Αντιγράφηκε';
    setTimeout(() => {
      $('cp').textContent = 'Αντιγραφή link';
    }, 1500);
  });
addEventListener('keydown', (e) => {
  if (
    (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !/^(checkbox|radio|range|button)$/.test(e.target.type)) ||
    document.querySelector('dialog[open]') ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey
  )
    return;
  if (!$('lock').hidden || !$('busy').hidden) return;
  const btn = e.target.tagName === 'BUTTON' && e.target.matches(':focus-visible');
  /* Space always puts the chosen step on the air, whatever was clicked last */
  if (e.code === 'Space') {
    e.preventDefault();
    if (!e.repeat) next();
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault();
    back();
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault();
    skip();
  } else if (FLOW[+e.key - 1] && art(sel.a)) {
    sel = { t: FLOW[+e.key - 1][0], a: sel.a };
    paint();
  } else if (e.key === 'Enter' && !btn) takeIt();
});
/* a button that was clicked does not keep the keys for itself */
addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('button,input[type=checkbox],input[type=radio]');
  if (b && e.detail && !b.closest('dialog')) b.blur();
});
/* ---------- the parts of the screen ---------- */
function tab(t) {
  document.body.dataset.tab = t;
  if (t === 'flow' || t === 'arts') document.body.dataset.left = t;
  for (const b of document.querySelectorAll('[data-go]'))
    b.setAttribute('aria-pressed', String(b.dataset.go === t || (b.closest('.seg') && b.dataset.go === document.body.dataset.left)));
  fit();
  if (t === 'flow') scrollCue();
}
function fit() {
  const w = innerWidth,
    M = $('M').clientHeight || innerHeight - 170,
    k =
      w > 1240
        ? Math.min(256 / 390, (M - 150) / 798)
        : w > 820
          ? Math.min(232 / 390, (M - 128) / 2 / 798)
          : Math.min((w - 44) / 2 / 390, (M - 60) / 798);
  document.documentElement.style.setProperty('--mk', Math.max(0.16, k).toFixed(4));
}
new ResizeObserver(fit).observe($('M'));
addEventListener('resize', fit);
for (const b of document.querySelectorAll('[data-go]')) b.onclick = () => tab(b.dataset.go);
$('next').onclick = () => next();
$('back').onclick = () => back();
$('skip').onclick = () => skip();
$('brk').onclick = $('brk2').onclick = () => brk();
$('ins').onclick = () => insert();
$('reh').onclick = () => rehearse(!reh);
$('fauto').checked = !!D.fauto;
$('fauto').onchange = (e) => {
  D.fauto = e.target.checked;
  save();
  if (D.fauto && !D.sec) say('Θέλει και διάρκεια: διάλεξέ τη στη σκηνή «Ψηφοφορία».');
};
for (const b of document.querySelectorAll('[data-x]')) b.onclick = () => b.closest('dialog').close();
$('menuB').onclick = () => $('menu').showModal();
$('menu').onclick = (e) => {
  if (e.target === $('menu') || (e.target.tagName === 'BUTTON' && e.target.id !== 'reset')) $('menu').close();
};
$('resB').onclick = () => {
  const t = results();
  $('resT').value = t || 'Δεν υπάρχουν ακόμα αποτελέσματα.';
  $('resDlg').showModal();
};
$('resC').onclick = () =>
  navigator.clipboard.writeText($('resT').value).then(() => {
    $('resC').textContent = 'Αντιγράφηκε';
    setTimeout(() => ($('resC').textContent = 'Αντιγραφή'), 1500);
  });
$('chkB').onclick = () => {
  $('chkL').innerHTML = check()
    .map(([ok, t]) => `<li class="${ok ? 'ok' : ''}">${esc(t)}</li>`)
    .join('');
  $('chkDlg').showModal();
};
$('keyB').onclick = () => $('keyDlg').showModal();
$('bakB').onclick = () => backup();
$('resoB').onclick = () => $('bakF').click();
$('bakF').onchange = (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (f) restore(f);
};
$('pasteGo').onclick = () => {
  const [n, bad] = readQuiz($('pasteT').value);
  if (!n) return ($('pasteM').textContent = 'Δεν βρήκα ερωτήσεις. Κάθε απάντηση θέλει μπροστά παύλα, και η σωστή αστεράκι.');
  $('pasteM').textContent = '';
  $('pasteDlg').close();
  save();
  paint();
  say(
    `${n === 1 ? 'Μπήκε 1 ερώτηση' : `Μπήκαν ${n} ερωτήσεις`}.${bad ? (bad === 1 ? ' Μία δεν είχε σωστή απάντηση και την άφησα έξω.' : ` Άλλες ${bad} δεν είχαν σωστή απάντηση και τις άφησα έξω.`) : ''}`,
  );
};
$('mkB').onclick = () => {
  const o = D.fo;
  for (const e of $('mkForm').elements)
    if (e.name === 'st') e.checked = o.st.includes(e.value);
    else if (e.type === 'checkbox') e.checked = !!o[e.name];
    else if (e.name) e.value = o[e.name];
  $('mkDlg').showModal();
};
$('mkR').onclick = () => {
  flowBack();
  $('mkDlg').close();
};
$('clipDlg').onclose = () => $('clipV').pause();
$('mkForm').onsubmit = (e) => {
  e.preventDefault();
  const o = { st: [] };
  for (const x of $('mkForm').elements)
    if (x.name === 'st') x.checked && o.st.push(x.value);
    else if (x.type === 'checkbox') o[x.name] = x.checked;
    else if (x.name) o[x.name] = +x.value;
  if (!o.st.includes('reveal')) o.st.push('reveal');
  o.total = Math.min(40, Math.max(1, o.total || 20));
  D.fo = o;
  D.total = o.total;
  makeFlow(o);
  /* those already announced are behind us */
  const n = said().length,
    x = n && D.flow.find((y) => y.n === n + 1);
  if (x) D.nx = { id: x.id, k: 0 };
  save();
  $('mkDlg').close();
  cue(D.nx);
  paint();
  scrollCue();
};
flowInit();
if (D.live && (D.live.key.indexOf(':') < 0 || art(D.live.s.a))) {
  live = D.live;
  if (live.sc.end && Date.now() > live.sc.end) {
    live.sc.on = false;
    delete live.sc.end;
  }
}
/* the code of the operator; it stays in this browser only */
const KK = 'evfl-key';
function lock(why) {
  $('lock').hidden = false;
  $('lockMsg').textContent =
    why === 'nokey'
      ? 'Ο server δεν έχει ακόμα κωδικό. Βάλε πρώτα το CONTROL_KEY στο Cloudflare.'
      : why === 'key'
        ? 'Ο κωδικός δεν είναι σωστός.'
        : why === 'net'
          ? 'Ο server δεν απαντάει. Δοκίμασε ξανά.'
          : '';
  setTimeout(() => $('code').focus(), 50);
}
async function enter(k) {
  const r = await Net.login(k);
  if (r === true) {
    try {
      localStorage.setItem(KK, k);
    } catch (e) {}
    $('lock').hidden = true;
    return true;
  }
  if (r === false)
    try {
      localStorage.removeItem(KK);
    } catch (e) {}
  lock(r === 'nokey' ? 'nokey' : r === false ? 'key' : 'net');
  return false;
}
let opened = false;
async function admit() {
  if (Net.OFF) {
    $('lock').hidden = false;
    for (const id of ['code', 'lockGo']) $(id).hidden = true;
    $('lockMsg').textContent = 'Το control δεν ανοίγει από εδώ.';
    return;
  }
  if (!Net.CF) {
    boot();
    return;
  }
  $('lockForm').onsubmit = async (e) => {
    e.preventDefault();
    const b = $('lockGo');
    b.disabled = true;
    if (await enter($('code').value.trim())) {
      $('code').value = '';
      if (!opened) {
        opened = true;
        boot();
      } else pushState(true);
    }
    b.disabled = false;
  };
  let k = '';
  try {
    k = localStorage.getItem(KK) || '';
  } catch (e) {}
  if (!k) {
    lock('');
    return;
  }
  if (await enter(k)) {
    opened = true;
    boot();
  }
}
/* one control at a time in this browser: a second tab waits, or takes over */
function boot() {
  $('pre').src = 'index.html?v=201feced&mon=pre' + (Net.LOCAL ? '&local' : '');
  $('air').src = 'index.html?v=201feced&mon=air' + (Net.LOCAL ? '&local' : '');
  tab('flow');
  cue(D.nx);
  paint();
  tick();
  scrollCue();
  teamUi();
  Promise.all([photosLoad(), Clips.open()]).then(() => {
    pk = '';
    preview();
    Team.sync();
  });
  Net.open(
    hear,
    (ok) => {
      up = ok;
      $('dot').classList.toggle('on', ok);
      $('net').textContent = ok ? 'Συνδεδεμένο' : 'Χωρίς σύνδεση, ξαναπροσπαθεί';
      if (ok && !Net.CF) pushState(true);
    },
    'control',
  );
  if (Net.CF) pushState(true);
}
function asleep() {
  idle = true;
  clearTimeout(saveT);
  $('busy').hidden = false;
}
$('mine').onclick = () => {
  try {
    sessionStorage.setItem('evfl-take', '1');
  } catch (e) {}
  location.reload();
};
(async () => {
  const name = 'evfl-control-' + Net.ROOM,
    hold = (o) =>
      new Promise((got) => {
        navigator.locks
          .request(name, o, (l) => {
            got(!!l);
            return l ? new Promise(() => {}) : 0;
          })
          .catch(() => {
            got(false);
            asleep();
          });
      });
  if (!navigator.locks) {
    admit();
    return;
  }
  let steal = false;
  try {
    steal = !!sessionStorage.getItem('evfl-take');
    sessionStorage.removeItem('evfl-take');
  } catch (e) {}
  if (steal) {
    await hold({ steal: true });
    admit();
    return;
  }
  for (let i = 0; i < 8; i++) {
    if (await hold({ ifAvailable: true })) {
      admit();
      return;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  asleep();
})();
/* a newer upload of the page */
if (VER)
  every(60000, async () => {
    try {
      const r = await fetch('version.json?' + Date.now(), { cache: 'no-store' }),
        j = await r.json();
      if (j.v && j.v !== VER) $('fresh').hidden = false;
    } catch (e) {}
  });
$('fresh').onclick = () => {
  flush();
  const u = new URL(location.href);
  u.searchParams.set('b', Date.now().toString(36));
  location.replace(u);
};
awake();
