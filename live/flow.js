/* The running order of the evening: what comes next, one button for all of it, rehearsal, results. */
const CONTINUE = 2600;
const isArt = (x) => !!x && x.n > 0,
  FNAME = { wait: 'Αναμονή', reveal: 'Αποκάλυψη', vote: 'Ψηφοφορία', result: 'Μέσος όρος', mood: 'Συναισθήματα', quote: 'Φράση' },
  sName = (t) => FNAME[t] || (GEN.find((g) => g[0] === t) || [, t === 'score' ? 'Σκορ του κουίζ' : ''])[1];
/* who has the number n: the one already announced with it, or the next ones of the list in their order */
const rest = () => D.arts.filter((a) => !D.out.includes(a.id)),
  artFor = (n) => {
    const L = said();
    return n <= L.length ? art(L[n - 1]) : rest()[n - 1 - L.length];
  };
function makeFlow(o) {
  const F = [],
    add = (t, x = {}) => F.push({ id: uid(), t, ...x }),
    st = FLOW.map((f) => f[0]).filter((t) => o.st.includes(t)),
    R = [...new Set(D.quiz.items.map((q) => q.r || 1))].sort();
  if (o.welcome) add('welcome');
  if (o.quiz && R[0]) {
    add('quiz', { r: R[0] });
    if (o.welcome) add('welcome');
  }
  if (o.start) add('start');
  let q = 1;
  for (let n = 1; n <= o.total; n++) {
    F.push({ id: uid(), n, st: [...st] });
    if (o.every && n % o.every === 0 && n < o.total) {
      add('auto');
      if (o.quiz && R[q] && n % 10 === 0) add('quiz', { r: R[q++] });
    }
  }
  if (o.every) add('auto');
  if (o.quiz && R[q]) add('quiz', { r: R[q] });
  for (const t of ['semis', 'moods', 'top5', 'msg']) if (o[t]) add(t);
  D.flow = F;
  D.nx = F[0] ? { id: F[0].id, k: 0 } : null;
  D.fl = null;
  D.hist = [];
}
const FDEF = {
  st: ['wait', 'reveal', 'vote', 'result', 'mood'],
  total: 20,
  every: 5,
  welcome: true,
  start: true,
  quiz: true,
  semis: true,
  moods: true,
  top5: true,
  msg: true,
};
function flowInit() {
  D.flow = D.flow || [];
  D.hist = D.hist || [];
  D.fo = { ...FDEF, ...(D.fo || {}) };
  /* once: everybody starts again from the order as it was made the first time */
  if ((!D.flow.length && !D.fmade) || D.fv !== 2) flowDef();
  /* once: an order made before gets the start of the show in front of the first artist, everything else stays */
  if (!D.fs && !D.flow.some((x) => x.t === 'start')) {
    const i = D.flow.findIndex(isArt),
      j = i < 0 ? D.flow.length : i,
      N = [...(j && D.flow[j - 1].t !== 'welcome' ? [{ id: uid(), t: 'welcome' }] : []), { id: uid(), t: 'start' }],
      a = D.flow[j];
    D.flow.splice(j, 0, ...N);
    if (a && D.nx && D.nx.id === a.id && !D.nx.k && !D.out.length) D.nx = { id: N[0].id, k: 0 };
  }
  D.fs = 1;
  /* once: every artist gets all five steps; the place we are at stays the same */
  if (!D.f5) {
    const at = D.nx && D.flow.find((x) => x.id === D.nx.id),
      was = at && isArt(at) ? at.st[D.nx.k] : '';
    for (const x of D.flow)
      if (isArt(x) && D.flow.filter((y) => y.n === x.n).length === 1) x.st = [...FDEF.st, ...(x.st.includes('quote') ? ['quote'] : [])];
    if (was) D.nx.k = Math.max(0, at.st.indexOf(was));
    D.fo.st = [...FDEF.st];
  }
  D.f5 = 1;
  D.fmade = 1;
  D.fv = 2;
}

/* the order as it was in the beginning; those already announced stay behind us */
function flowDef() {
  D.fo = { ...FDEF };
  D.total = FDEF.total;
  makeFlow(D.fo);
  const n = D.out.filter((i) => art(i)).length,
    x = n && D.flow.find((y) => y.n === n + 1);
  if (x) D.nx = { id: x.id, k: 0 };
}
function flowBack() {
  flowDef();
  save();
  cue(D.nx);
  paint();
  say('Η ροή γύρισε όπως ήταν στην αρχή.');
  scrollCue();
}

/* ---------- the pointer ---------- */
const itemOf = (r) => (r && D.flow.find((x) => x.id === r.id)) || null,
  after = (r) => {
    const i = D.flow.findIndex((x) => r && x.id === r.id),
      x = D.flow[i];
    if (!x) return null;
    if (isArt(x) && r.k + 1 < x.st.length) return { id: x.id, k: r.k + 1 };
    return D.flow[i + 1] ? { id: D.flow[i + 1].id, k: 0 } : null;
  };
function sceneAt(r) {
  const x = itemOf(r);
  if (!x) return null;
  if (isArt(x)) {
    const a = artFor(x.n);
    return { t: x.st[r.k] || x.st[0], a: a ? a.id : '' };
  }
  return { t: x.t, a: x.a || sel.a, ...(x.r ? { r: x.r } : {}), ...(x.p ? { p: x.p } : {}) };
}
/* shows in the middle and in the preview what the big button will put on air */
function cue(r, see = true) {
  D.nx = r;
  const s = sceneAt(r);
  if (s && see) pick(s);
  save();
}
function pick(s) {
  if (s.p && D.polls.some((p) => p.id === s.p)) D.poll = D.polls.find((p) => p.id === s.p);
  if (s.t === 'quiz' && s.r) D.quiz.r = s.r;
  if (FNAME[s.t] && !art(s.a)) return;
  sel = { ...s };
  delete sel.p;
}
/* something went on air by hand: if the order has it next, the order moves on too */
function follow(s) {
  const x = itemOf(D.nx),
    c = sceneAt(D.nx);
  let hit = null;
  if (
    c &&
    c.t === s.t &&
    (!FNAME[s.t] || c.a === s.a) &&
    (s.t !== 'poll' || !c.p || c.p === D.poll.id) &&
    (s.t !== 'quiz' || !c.r || c.r === s.r)
  )
    hit = D.nx;
  else if (FNAME[s.t]) {
    const i = D.flow.findIndex((y) => isArt(y) && (artFor(y.n) || {}).id === s.a),
      now = D.flow.indexOf(x);
    if (i >= 0 && D.flow[i].st.includes(s.t) && (now < 0 || i >= now - 1)) hit = { id: D.flow[i].id, k: D.flow[i].st.indexOf(s.t) };
  }
  if (!hit) return;
  D.fl = hit;
  D.nx = after(hit);
}
const mark = () => {
  if (!live || live.key === 'score' || live.s.t === 'quiz') return;
  D.hist = [
    ...D.hist,
    {
      s: live.auto ? { t: 'auto', a: live.s.a } : { ...live.s, ...(live.s.t === 'poll' ? { p: D.poll.id } : {}) },
      nx: D.nx,
      fl: D.fl,
      out: [...D.out],
    },
  ].slice(-40);
};
let pressed = 0;
function put(s) {
  if (s.t === 'quiz') {
    const w = ready(s);
    if (w) return (say(w), false);
    D.quiz.run++;
    quizAsk(0, s.r || D.quiz.r);
    return true;
  }
  if (s.t === 'auto') {
    const w = ready(s);
    if (w) return (say(w), false);
    autoGo();
    return true;
  }
  return goLive(s, null, true);
}
function next() {
  if (Date.now() - pressed < 900 || idle) return;
  let r = D.nx,
    skipped = [];
  for (let i = 0; i < D.flow.length * 6 && r; i++) {
    const x = itemOf(r);
    if (!x) break;
    if (isArt(x) && !artFor(x.n)) D.arts.push({ id: uid(), name: '', song: '', photo: '', cut: false, semi: 0 });
    const s = sceneAt(r);
    if (s.p) pick(s);
    /* the name is missing: the only thing that really stops the evening */
    if (s.t === 'reveal' && !(art(s.a).name || '').trim()) {
      D.nx = r;
      paint();
      say('Ποιος ανακοινώθηκε; Διάλεξε ή γράψε το όνομα.');
      const e = $('whoN');
      if (e) e.focus();
      return;
    }
    const w = ready(s);
    if (w) {
      skipped.push(sName(s.t));
      r = after(r);
      continue;
    }
    pressed = Date.now();
    mark();
    const now = r;
    if (!put(s)) {
      D.hist.pop();
      return;
    }
    D.fl = now;
    cue(after(now));
    paint();
    say(skipped.length ? `Δεν είχε τι να δείξει, οπότε το προσπέρασα: ${skipped.join(', ')}.` : '');
    scrollCue();
    return;
  }
  say(
    skipped.length
      ? `Δεν έχουν ακόμα τι να δείξουν: ${skipped.join(', ')}.`
      : 'Η ροή τελείωσε. Πάτα ό,τι θέλεις για να συνεχίσεις από εκεί.',
  );
}
function back() {
  if (Date.now() - pressed < 900 || idle) return;
  let h;
  while ((h = D.hist.pop())) {
    if (h.s.p) pick(h.s);
    /* the count of the evening goes back too */
    if (h.out) D.out = h.out.filter((i) => art(i));
    if ((FNAME[h.s.t] && !art(h.s.a)) || ready(h.s)) continue;
    pressed = Date.now();
    put(h.s);
    D.nx = h.nx;
    D.fl = h.fl;
    cue(D.nx);
    paint();
    say('Γύρισες στο προηγούμενο.');
    scrollCue();
    return;
  }
  stepBack();
}
/* nothing usable is remembered: the order itself knows what comes before */
const before = (r) => {
  const i = D.flow.findIndex((x) => r && x.id === r.id),
    x = D.flow[i],
    y = D.flow[i - 1];
  if (!x) return null;
  if (isArt(x) && r.k > 0) return { id: x.id, k: r.k - 1 };
  return y ? { id: y.id, k: isArt(y) ? y.st.length - 1 : 0 } : null;
};
/* how many have been announced when the evening stands at this step */
function outAt(r) {
  const N = new Set();
  for (const x of D.flow) {
    if (isArt(x)) {
      const k = x.st.indexOf('reveal');
      if (k >= 0 && (x.id !== r.id || r.k >= k)) N.add(x.n);
    }
    if (x.id === r.id) break;
  }
  return N.size;
}
/* the step before the one on the air (or before the next one, when what is on the air was put by hand) */
function prevStep() {
  let r = live && D.fl ? D.fl : D.nx || (D.flow.length ? { id: D.flow[D.flow.length - 1].id, k: 99 } : null);
  while ((r = before(r))) {
    const s = sceneAt(r);
    /* a quiz or a round of votes does not start again by itself */
    if (s && s.t !== 'quiz' && s.t !== 'auto' && !(FNAME[s.t] && !art(s.a)) && !ready(s)) return [r, s];
  }
  return null;
}
function stepBack() {
  const p = prevStep();
  if (!p) {
    /* nothing earlier was on the air: then the choice itself goes one step back */
    const b = D.nx && before(D.nx);
    if (!b) return say('Είσαι στο πρώτο βήμα της ροής.');
    pressed = Date.now();
    cue(b);
    paint();
    say('Επόμενο είναι πάλι το προηγούμενο βήμα.');
    return scrollCue();
  }
  const [r, s] = p;
  pressed = Date.now();
  if (s.p) pick(s);
  D.out = said().slice(0, outAt(r));
  put(s);
  D.fl = r;
  cue(after(r));
  paint();
  say('Γύρισες στο προηγούμενο βήμα της ροής.');
  scrollCue();
}
function skip() {
  if (!D.nx) return;
  cue(after(D.nx));
  paint();
  scrollCue();
}
function brk() {
  if (live && live.s.t === 'msg') return back();
  mark();
  if (!put({ t: 'msg', a: sel.a })) D.hist.pop();
  paint();
}
/* the scene of the middle becomes the next one */
function insert() {
  const s = { t: sel.t },
    x = { id: uid(), t: sel.t };
  if (FNAME[s.t]) x.a = sel.a;
  if (s.t === 'poll') x.p = D.poll.id;
  if (s.t === 'quiz') x.r = D.quiz.r;
  const y = itemOf(D.nx);
  let i = y ? D.flow.indexOf(y) : D.flow.length;
  if (y && isArt(y) && D.nx.k > 0) {
    /* in the middle of an artist: his remaining steps come after it */
    const z = { id: uid(), n: y.n, st: y.st.slice(D.nx.k) };
    y.st = y.st.slice(0, D.nx.k);
    D.flow.splice(i + 1, 0, x, z);
  } else D.flow.splice(i, 0, x);
  D.nx = { id: x.id, k: 0 };
  save();
  paint();
  say('Μπήκε στη ροή, είναι το επόμενο.');
  scrollCue();
}
function move(x, d) {
  const i = D.flow.indexOf(x),
    j = i + d;
  if (j < 0 || j >= D.flow.length) return;
  D.flow.splice(i, 1);
  D.flow.splice(j, 0, x);
  save();
  lists();
}
function away(x) {
  if (D.nx && D.nx.id === x.id) {
    const n = D.flow[D.flow.indexOf(x) + 1];
    D.nx = n ? { id: n.id, k: 0 } : null;
  }
  D.flow.splice(D.flow.indexOf(x), 1);
  save();
  paint();
}

/* ---------- the list of the order ---------- */
let flWas = '',
  open_ = '';
function scrollCue() {
  setTimeout(() => {
    const e = document.querySelector('#flow .cue');
    if (e && e.offsetParent) $('flowBox').scrollTo({ top: e.offsetTop - 90, behavior: 'smooth' });
  }, 60);
}
const subOf = (x) =>
  x.t === 'quiz'
    ? `Γύρος ${x.r || 1}, ${quizL(x.r || 1).length === 1 ? '1 ερώτηση' : quizL(x.r || 1).length + ' ερωτήσεις'}`
    : x.t === 'poll'
      ? ((D.polls.find((p) => p.id === x.p) || D.poll).text || '').trim()
      : x.t === 'auto'
        ? 'Και στο τέλος η κατάταξη'
        : x.a
          ? (art(x.a) || { name: '' }).name
          : '';
const face = (a) => {
  const n = a ? a.name.trim() : '';
  return a && a.photo && D.photos[a.photo]
    ? `<span class="im"><img src="${D.photos[a.photo]}" alt=""></span>`
    : `<span class="im${n ? '' : ' no'}">${esc([...n][0] || '')}</span>`;
};
function flowList() {
  const at = D.flow.indexOf(itemOf(D.nx)),
    airAt = live && D.fl ? D.fl : null,
    rows = D.flow.map((x, i) => {
      const a = isArt(x) ? artFor(x.n) : null;
      return [
        x.id,
        x.n || 0,
        x.t || '',
        a ? a.name.trim() : '',
        a && a.photo && D.photos[a.photo] ? a.photo : '',
        x.st || 0,
        isArt(x) ? '' : subOf(x),
        i,
      ];
    }),
    sig = JSON.stringify([rows, D.nx, airAt, !!live, open_]);
  if (sig === flWas) return;
  flWas = sig;
  $('flow').replaceChildren(
    ...D.flow.map((x, i) => {
      const r = document.createElement('div'),
        isNx = i === at,
        isAir = airAt && airAt.id === x.id;
      r.className =
        'fi' +
        (isNx ? ' cue' : '') +
        (isAir ? ' onair' : '') +
        (at >= 0 ? (i < at && !isAir ? ' done' : '') : isAir ? '' : ' done') +
        (isArt(x) ? ' ar' : '');
      const h = document.createElement('button');
      h.className = 'fh';
      if (isArt(x)) {
        const a = artFor(x.n);
        h.innerHTML = `<b>${x.n}</b>${face(a)}<span class="nm${a && a.name.trim() ? '' : ' no'}">${esc((a && a.name.trim()) || 'Θα ανακοινωθεί')}</span>`;
      } else h.innerHTML = `<i></i><span class="nm">${esc(sName(x.t))}<small>${esc(subOf(x))}</small></span>`;
      h.setAttribute('aria-label', 'Επόμενο: ' + (isArt(x) ? x.n + 'ος καλλιτέχνης' : sName(x.t)));
      h.onclick = () => {
        open_ = open_ === x.id ? '' : x.id;
        cue({ id: x.id, k: 0 });
        paint();
      };
      r.append(h);
      if (isArt(x)) {
        const s = document.createElement('div');
        s.className = 'st4';
        x.st.forEach((t, k) => {
          const b = document.createElement('button');
          b.textContent = FNAME[t];
          b.className =
            (isAir && airAt.k === k ? 'air ' : '') +
            (isNx && D.nx.k === k ? 'nx ' : '') +
            ((isNx && k < D.nx.k) || (at >= 0 && i < at) || (at < 0 && airAt) ? 'ok' : '');
          b.onclick = () => {
            cue({ id: x.id, k });
            paint();
          };
          s.append(b);
        });
        r.append(s);
      }
      if (open_ === x.id) {
        const m = document.createElement('div');
        m.className = 'fm';
        m.append(
          mini('Πιο πάνω', () => move(x, -1)),
          mini('Πιο κάτω', () => move(x, 1)),
          mini('Βγάλ’ το', () => away(x)),
        );
        r.append(m);
      }
      r.draggable = matchMedia('(hover:hover)').matches;
      r.ondragstart = (e) => e.dataTransfer.setData('text/evf', x.id);
      r.ondragover = (e) => {
        if ([...e.dataTransfer.types].includes('text/evf')) {
          e.preventDefault();
          r.classList.add('over');
        }
      };
      r.ondragleave = () => r.classList.remove('over');
      r.ondrop = (e) => {
        const y = D.flow.find((z) => z.id === e.dataTransfer.getData('text/evf'));
        r.classList.remove('over');
        if (!y || y === x) return;
        e.preventDefault();
        const to = D.flow.indexOf(x);
        D.flow.splice(D.flow.indexOf(y), 1);
        D.flow.splice(to, 0, y);
        save();
        lists();
      };
      return r;
    }),
  );
  $('flowN').textContent = D.flow.length ? (at < 0 ? 'Τελείωσε' : `${at + 1} από ${D.flow.length}`) : '';
}

/* ---------- the deck at the bottom ---------- */
const mmss = (ms) => {
    const s = Math.max(0, Math.round(ms / 1000));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  },
  title = (s) => {
    if (!s) return ['', ''];
    const a = FNAME[s.t] && art(s.a);
    return [sName(s.t), a ? (s.t !== 'wait' && a.name.trim()) || `${turnOf(a.id)}ος καλλιτέχνης` : ''];
  };
let whoWas = '';
function deck() {
  const c = sceneAt(D.nx),
    x = itemOf(D.nx),
    l = live && live.sc,
    [an, as] = title(live && (live.auto ? { ...live.s, t: 'vote' } : live.s)),
    [nn, ns] = title(c);
  $('airT').textContent = live ? (live.auto ? 'Αυτόματο Ψηφίστε' : an) : 'Τίποτα ακόμα';
  $('airS').textContent = live
    ? live.auto
      ? `${l.auto[0]} από ${l.auto[1]}, ${as}`
      : l.type === 'quiz'
        ? `Ερώτηση ${l.n} από ${l.of}`
        : as
    : '';
  $('nextT').textContent = c ? nn : 'Τέλος ροής';
  $('nextS').textContent = c
    ? isArt(x)
      ? ns && !/ος καλλιτέχνης$/.test(ns) && c.t !== 'wait'
        ? ns
        : `${x.n}ος καλλιτέχνης`
      : subOf(x)
    : '';
  $('next').disabled = !c;
  $('skip').disabled = !c;
  $('back').disabled = !D.hist.length && !prevStep() && !(D.nx && before(D.nx));
  $('brk').textContent = live && live.s.t === 'msg' ? 'Τέλος διαλείμματος' : 'Διάλειμμα';
  /* who is it? as soon as we wait for somebody */
  const ask = c && isArt(x) && c.t === 'reveal' && x.n > said().length,
    L = ask ? rest().filter((a) => a.name.trim()) : [],
    cur = ask && artFor(x.n),
    sig = JSON.stringify([ask && x.n, L.map((a) => [a.id, a.name]), cur && cur.id]);
  if (sig === whoWas) return;
  if ($('whois').contains(document.activeElement) && document.activeElement.tagName === 'INPUT' && ask) return;
  whoWas = sig;
  $('whois').hidden = !ask;
  if (!ask) return;
  const q = document.createElement('b'),
    row = document.createElement('div'),
    f = document.createElement('form'),
    i = document.createElement('input');
  q.textContent = `Ποιος είναι ο ${x.n}ος;`;
  row.className = 'chips';
  for (const a of L) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = a.name.trim();
    b.setAttribute('aria-pressed', String(cur && cur.id === a.id));
    b.onclick = () => first(a);
    row.append(b);
  }
  i.id = 'whoN';
  i.placeholder = L.length ? 'Άλλο όνομα' : 'Γράψε το όνομα';
  i.setAttribute('aria-label', 'Όνομα που ανακοινώθηκε');
  i.autocomplete = 'off';
  f.append(i);
  f.onsubmit = (e) => {
    e.preventDefault();
    const n = i.value.trim();
    if (!n) return;
    let a = rest().find((y) => flat(y.name) === flat(n));
    if (!a) {
      a = rest().find((y) => !y.name.trim() && !y.photo);
      if (!a) {
        a = { id: uid(), name: '', song: '', photo: '', cut: false, semi: 0 };
        D.arts.push(a);
      }
      a.name = n;
    }
    i.blur();
    first(a);
  };
  $('whois').replaceChildren(q, row, f);
}
/* he is the one who comes now: first among those not announced yet */
function first(a) {
  const f = rest()[0];
  if (f && f !== a) {
    D.arts.splice(D.arts.indexOf(a), 1);
    D.arts.splice(D.arts.indexOf(f), 0, a);
  }
  cue(D.nx);
  whoWas = '';
  say('');
  paint();
}
function tick() {
  const l = live && live.sc,
    left = l && l.on && l.end ? l.end - Date.now() : 0,
    q = l && l.q ? agg(l.q, most(l)).n : 0;
  $('airC').textContent = !live
    ? ''
    : [
        left > 0 ? mmss(Math.min(left, l.len || left)) : live.at ? mmss(Date.now() - live.at) : '',
        l.q && l.type !== 'result'
          ? l.type === 'reveal'
            ? q === 1
              ? '1 αντίδραση'
              : q + ' αντιδράσεις'
            : l.type === 'vote' || l.type === 'poll'
              ? q === 1
                ? '1 συμμετοχή'
                : q + ' συμμετοχές'
              : q === 1
                ? '1 απάντηση'
                : q + ' απαντήσεις'
          : '',
      ]
        .filter(Boolean)
        .join(', ');
  $('bar').style.transform = `scaleX(${left > 0 && l.len ? Math.min(1, left / l.len) : 0})`;
  const d = new Date();
  $('clk').textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map((v) => String(v).padStart(2, '0')).join(':');
}
/* the vote closed by itself and the operator asked the order to go on */
let goOn = 0;
function flowTimer() {
  if (!goOn || Date.now() < goOn) return;
  goOn = 0;
  if (D.fauto && live && !live.auto && !live.sc.on) next();
}

/* ---------- rehearsal: everything works, nothing leaves this computer ---------- */
let reh = null;
const KEEP = () => ({
  out: D.out,
  rank: D.rank,
  votes: D.votes,
  fl: D.fl,
  nx: D.nx,
  hist: D.hist,
  live: D.live,
  arts: D.arts.map((a) => a.id),
});
function rehearse(on) {
  if (on === !!reh) return;
  if (on) {
    reh = { was: JSON.parse(JSON.stringify(KEEP())), tot: {}, run: D.quiz.run };
    D.out = [];
    D.rank = [];
    D.hist = [];
    D.fl = null;
    D.nx = D.flow[0] ? { id: D.flow[0].id, k: 0 } : null;
    live = D.live = null;
    $('air').src = $('air').src;
    cue(D.nx);
    say('Δοκίμασε ό,τι θέλεις. Το κοινό δεν βλέπει τίποτα και οι ψήφοι είναι ψεύτικες.');
  } else {
    const { arts, ...w } = reh.was;
    reh = null;
    Object.assign(D, w);
    D.arts = D.arts.filter((a) => arts.includes(a.id) || a.name.trim());
    D.arts.sort((a, b) => (arts.indexOf(a.id) + 1 || 999) - (arts.indexOf(b.id) + 1 || 999));
    live = D.live;
    if (live && live.sc.end && Date.now() > live.sc.end) {
      live.sc.on = false;
      delete live.sc.end;
    }
    $('air').src = $('air').src;
    cue(D.nx);
    if (live) {
      allowed().forEach((p) => photoMsg(p).forEach(both));
      pushState(true);
    }
    say('Η δοκιμή τελείωσε, όλα είναι όπως πριν.');
  }
  document.body.classList.toggle('reh', !!reh);
  $('reh').textContent = reh ? 'Τέλος δοκιμής' : 'Δοκιμή';
  save();
  paint();
}
/* the crowd of the rehearsal */
function crowd() {
  const s = reh && live && live.sc;
  if (!s || !s.q || !s.on) return;
  const m = most(s),
    g = (reh.tot[s.q] = reh.tot[s.q] || {
      n: 0,
      s: 0,
      k: Array(m).fill(0),
      w: Array.from({ length: m }, (_, i) => 0.25 + Math.random() * (s.type === 'vote' ? i + 0.6 : 2)),
    }),
    sum = g.w.reduce((a, b) => a + b, 0);
  for (let i = 0, n = 2 + Math.random() * 9; i < n; i++) {
    let r = Math.random() * sum,
      k = 0;
    while (k < m - 1 && (r -= g.w[k]) > 0) k++;
    g.k[k]++;
    g.n++;
    g.s += k + 1;
  }
  toFrame('air', { t: 'agg', agg: { [s.q]: agg(s.q, m) } });
  if (Math.random() < 0.25) toFrame('air', { t: 'love', n: 3 });
  votes();
  lists();
}

/* ---------- results, check, copy of everything ---------- */
function results() {
  const L = [],
    b = scene({ t: 'board' }).rows,
    m = scene({ t: 'moods' }).rows,
    P = D.polls.map((p) => [p, agg('p:' + p.id + ep(), p.opts.length)]).filter(([, g]) => g.n);
  if (b.length)
    L.push(
      'Η κατάταξη της κοινότητας μας',
      ...b.map((r, i) => `${i + 1}. ${r.name}: ${num(r.v)} (${r.n === 1 ? '1 ψήφος' : r.n + ' ψήφοι'})`),
      '',
    );
  if (m.length) L.push('Τα συναισθήματα της βραδιάς', ...m.map((r) => `${FEEL[r.f - 1]} ${r.name}, ${Math.round(r.p * 100)}%`), '');
  for (const [p, g] of P) L.push(p.text, ...p.opts.map((o, i) => `${o}: ${Math.round((g.k[i] / g.n) * 100)}%`), '');
  if (D.peak) L.push(`Μαζί μας την ίδια στιγμή: έως ${D.peak.toLocaleString('el-GR')} άτομα`);
  return L.join('\n').trim();
}
function check() {
  const A = D.arts.filter((a) => a.name.trim()),
    demoN = demo().arts.map((a) => a.name),
    out = [],
    row = (ok, t) => out.push([ok, t]);
  row(up || Net.LOCAL, up || Net.LOCAL ? 'Η σύνδεση με τη σελίδα δουλεύει.' : 'Δεν υπάρχει σύνδεση με τη σελίδα.');
  row(
    !A.some((a) => demoN.includes(a.name)),
    A.some((a) => demoN.includes(a.name))
      ? 'Υπάρχουν ακόμα δοκιμαστικοί καλλιτέχνες στη λίστα.'
      : 'Δεν έχουν μείνει δοκιμαστικοί καλλιτέχνες.',
  );
  row(A.length >= D.total, `${A.length} από ${D.total} ονόματα στη λίστα. Όσα λείπουν τα γράφεις τη στιγμή που ανακοινώνονται.`);
  const ph = A.filter((a) => a.photo && D.photos[a.photo]).length;
  row(A.length && ph === A.length, `${ph} από ${A.length} φωτογραφίες.`);
  const s = A.filter((a) => a.song.trim()).length;
  row(A.length && s === A.length, `${s} από ${A.length} τίτλοι τραγουδιών.`);
  const all = D.quiz.items.length,
    okq = quizL(0).length;
  row(all && all === okq, all ? `${okq} από ${all} ερωτήσεις κουίζ είναι ολοκληρωμένες.` : 'Δεν υπάρχουν ερωτήσεις για το κουίζ.');
  row(
    !D.out.length,
    D.out.length
      ? `Έχουν ήδη βγει στον αέρα ${D.out.length} καλλιτέχνες. Πριν από τη βραδιά πάτα «Μηδενισμός βραδιάς».`
      : 'Η βραδιά ξεκινάει από την αρχή.',
  );
  row(D.flow.length > 0, D.flow.length ? `Η ροή έχει ${D.flow.length} σκηνές.` : 'Η ροή είναι άδεια.');
  return out;
}
function backup() {
  const b = new Blob(
      [JSON.stringify({ evf: 1, at: new Date().toISOString(), D: { ...D, ...(reh ? reh.was : {}), arts: D.arts, live: null } })],
      { type: 'application/json' },
    ),
    a = document.createElement('a'),
    d = new Date();
  a.href = URL.createObjectURL(b);
  a.download = `control-${d.getDate()}-${d.getMonth() + 1}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  say('Το αντίγραφο κατέβηκε. Έχει μέσα ονόματα και φωτογραφίες, μην το ανεβάσεις πουθενά δημόσια.');
}
async function restore(file) {
  let j;
  try {
    j = JSON.parse(await file.text());
  } catch (e) {}
  if (!j || j.evf !== 1 || !j.D || !Array.isArray(j.D.arts)) return say('Αυτό το αρχείο δεν είναι αντίγραφο του control.');
  if (!confirm('Θα αντικατασταθούν όλα όσα έχεις τώρα στο control. Να συνεχίσω;')) return;
  const N = j.D;
  try {
    if (phDb) for (const id in N.photos || {}) await tx('readwrite', (s) => s.put(N.photos[id], id));
    localStorage.setItem(KEY, JSON.stringify(phDb ? { ...N, photos: undefined } : N));
    idle = true;
    location.reload();
  } catch (e) {
    say('Το αντίγραφο δεν χώρεσε σε αυτόν τον browser.');
  }
}
/* questions pasted as text: the question, then its answers, the right one with a star */
function readQuiz(txt) {
  const Q = [];
  let r = D.quiz.r || 1,
    q = null;
  for (const l of txt
    .replace(/\r/g, '')
    .split('\n')
    .map((x) => x.trim())) {
    if (!l) continue;
    const h = l.match(/^#.*?(\d)/),
      a = l.match(/^([*\-•–])\s*(.+)$/);
    if (h) {
      r = Math.min(4, Math.max(1, +h[1]));
      q = null;
    } else if (a) {
      if (!q || q.o.length > 5) continue;
      if (a[1] === '*') q.ok = q.o.length;
      q.o.push(a[2].trim());
    } else Q.push((q = { id: uid(), t: l, o: [], ok: -1, r }));
  }
  const good = Q.filter((x) => x.o.length > 1 && x.ok >= 0);
  for (const x of good) {
    const i = D.quiz.items.findIndex((y) => flat(y.t) === flat(x.t));
    if (i < 0) D.quiz.items.push(x);
    else D.quiz.items[i] = { ...x, id: D.quiz.items[i].id };
  }
  return [good.length, Q.length - good.length];
}
