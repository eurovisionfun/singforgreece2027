/* The list of the social team, read only. It waits in an inbox: nothing reaches the evening before the operator takes it. */
const Team = (() => {
  const URL_ = 'https://qvkryczcydbvqaglalzm.supabase.co',
    KEY_ = 'sb_publishable_A3B09-Jx0ZPOG95ux5W90w_ew2ijOQE',
    K = 'evfl-team';
  let S = { token: '', client: '' },
    rev = 0,
    busy = false,
    pics = false,
    fails = 0,
    last = 0;
  try {
    S = { ...S, ...JSON.parse(localStorage.getItem(K) || '{}') };
  } catch (e) {}
  const mem = () => {
    try {
      localStorage.setItem(K, JSON.stringify(S));
    } catch (e) {}
  };
  async function rpc(fn, args = {}) {
    const c = new AbortController(),
      t = setTimeout(() => c.abort(), 15000);
    try {
      const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
          method: 'POST',
          credentials: 'omit',
          signal: c.signal,
          headers: { 'Content-Type': 'application/json', apikey: KEY_ },
          body: JSON.stringify(args),
        }),
        o = await r.json().catch(() => null);
      if (!r.ok) throw new Error((o && o.message) || 'http ' + r.status);
      return o;
    } finally {
      clearTimeout(t);
    }
  }
  async function login(code) {
    if (!S.client)
      S.client = 'live-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
    const s = await rpc('evf_status');
    if (!s || !s.ready) return 'Η πλατφόρμα δεν έχει ακόμα κωδικό ομάδας.';
    const r = await rpc('evf_login', { p_code: code, p_name: 'Control του LIVE', p_client: S.client, p_channel: null });
    if (r.error)
      return (
        { code: 'Ο κωδικός δεν είναι σωστός.', wait: 'Έγιναν πολλές προσπάθειες. Δοκίμασε ξανά σε δέκα λεπτά.' }[r.error] ||
        'Δεν έγινε η σύνδεση.'
      );
    S.token = r.token;
    rev = 0;
    fails = 0;
    mem();
    await sync();
    return '';
  }
  function out() {
    S.token = '';
    mem();
    teamUi();
  }
  /* the 16:9 one when there is, otherwise the picture inside the vertical one */
  const clipOf_ = (c) => {
    const o = c && (c.x && c.x.path ? c.x : c.path ? c : null);
    return o ? { cl: String(o.path), cq: o === c ? 'v' : 'x', cd: +o.dur || 0 } : { cl: '', cq: '', cd: 0 };
  };
  /* D.rem: what the team has now. D.dec: what the operator already decided about it. */
  function merge(rows) {
    let ch = false;
    for (const r of rows) {
      const old = D.rem[r.id];
      if (r.deleted) {
        if (old) {
          drop(old.photo);
          delete D.rem[r.id];
          ch = true;
        }
        continue;
      }
      const n = {
        name: String(r.name || '').trim(),
        song: String(r.song || '').trim(),
        semi: r.semi | 0,
        so: r.so | 0,
        ord: +r.ord || 0,
        ph: r.photo_rev || 0,
        ...clipOf_(r.clip),
      };
      if (!old || Object.keys(n).some((k) => old[k] !== n[k])) ch = true;
      D.rem[r.id] = { ...old, ...n };
    }
    /* somebody written here by hand is the same person as the one with that name there */
    for (const id in D.rem) {
      const r = D.rem[id];
      if (!r.name || mine(id)) continue;
      const a = D.arts.find((x) => !x.rid && !D.rem[x.id] && flat(x.name) === flat(r.name));
      if (a) {
        a.rid = id;
        ch = true;
      }
    }
    return ch;
  }
  async function sync() {
    if (!S.token || busy || idle) return;
    busy = true;
    try {
      const r = await rpc('evf_pull', { p_token: S.token, p_since: rev, p_log: 9e15 });
      rev = Math.max(rev, r.rev || 0);
      fails = 0;
      last = Date.now();
      if (merge(r.artists || [])) save();
      autoIn();
      inbox();
      photosIn();
    } catch (e) {
      if (/evf_auth/.test(e.message)) out();
      else if (++fails > 1) console.warn('team', e.message);
    } finally {
      busy = false;
      teamUi();
    }
  }
  const bmp = async (b) => createImageBitmap(await (await fetch('data:image/jpeg;base64,' + b)).blob());
  /* the photo of the team as it goes on the air: whole clothes, no wall between the curls, and with hq the fine detail too */
  async function make(o, hq) {
    const im0 = await bmp(o.photo),
      c0 = document.createElement('canvas');
    c0.width = im0.width;
    c0.height = im0.height;
    const x0 = c0.getContext('2d', { willReadFrequently: true });
    x0.drawImage(im0, 0, 0);
    if (!o.mask) {
      try {
        return { out: await Cut.run(c0, hq || (() => {}), hq), cut: true };
      } catch (e) {
        if (hq) throw e;
        const f = Cut.better(im0);
        return { out: f.changed ? f.c : c0, cut: false };
      }
    }
    const w0 = c0.width,
      h0 = c0.height,
      mc = document.createElement('canvas');
    mc.width = w0;
    mc.height = h0;
    const mx = mc.getContext('2d', { willReadFrequently: true });
    mx.imageSmoothingQuality = 'high';
    mx.drawImage(await bmp(o.mask), 0, 0, w0, h0);
    const g = mx.getImageData(0, 0, w0, h0),
      m0 = new Uint8Array(w0 * h0);
    for (let i = 0; i < m0.length; i++) m0[i] = Math.max(0, Math.min(255, (g.data[i * 4] - 6) * 1.05));
    const m1 = Cut.solid(m0, w0, h0, 14, x0.getImageData(0, 0, w0, h0).data);
    for (let i = 0; i < m1.length; i++) g.data[i * 4 + 3] = m1[i];
    mx.putImageData(g, 0, 0);
    const S = hq ? (await Sharp.run(im0, mc, hq)).c : null,
      fine = Cut.better(S || im0, !!S),
      im = fine.changed ? fine.c : im0,
      c = document.createElement('canvas');
    c.width = im.width;
    c.height = im.height;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0);
    x.globalCompositeOperation = 'destination-in';
    x.imageSmoothingQuality = 'high';
    x.drawImage(mc, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height);
    Cut.edge(d.data, c.width, c.height);
    x.globalCompositeOperation = 'source-over';
    x.putImageData(d, 0, 0);
    return { out: c, cut: true };
  }
  /* when nothing is happening on the air, the photos that are there already get their fine detail, one by one. The new picture
     takes the place of the old one everywhere */
  const calm = () => (!live || live.s.t === 'welcome') && !reh;
  let finerOn = false;
  const HQ = '~2',
    bad = new Set();
  async function finer() {
    if (finerOn || pics || !phReady || !calm()) return;
    finerOn = true;
    const go = () => {
        if (!calm()) throw new Error('live');
      },
      swap = (was, b) => {
        const id = uid();
        D.photos[id] = b;
        for (const a of D.arts) if (a.photo === was) a.photo = id;
        for (const r of Object.values(D.rem)) if (r.photo === was) r.photo = id;
        for (const d of Object.values(D.dec)) if (d.pp === was) d.pp = id;
        delete D.photos[was];
        return id;
      };
    try {
      for (let k = 0; k < 80 && calm() && !pics; k++) {
        const e =
            S.token &&
            Object.entries(D.rem).find(([, r]) => r.photo && !bad.has(r.photo) && D.photos[r.photo] && r.pr === r.ph && r.hq !== r.ph + HQ),
          a =
            !e &&
            D.arts.find(
              (a) =>
                a.photo &&
                !bad.has(a.photo) &&
                D.photos[a.photo] &&
                a.hq !== a.photo &&
                !Object.values(D.rem).some((r) => r.photo === a.photo),
            );
        if (!e && !a) break;
        const r = e ? e[1] : null,
          was = r ? r.photo : a.photo,
          want = r && r.ph;
        try {
          if (r) {
            const o = await rpc('evf_photo', { p_token: S.token, p_id: e[0] });
            if (o && o.photo) {
              const { out, cut } = await make(o, go);
              const now = D.rem[e[0]];
              if (!now || now.photo !== was || now.ph !== want || !D.photos[was]) continue;
              go();
              now.cut = cut;
              for (const a of D.arts) if (a.photo === was) a.cut = cut;
              swap(was, pack(out, cut));
            }
            if (D.rem[e[0]]) D.rem[e[0]].hq = want + HQ;
          } else {
            const s = (await Sharp.run(await createImageBitmap(await (await fetch(D.photos[was])).blob()), null, go)).c;
            if (a.photo !== was || !D.photos[was]) continue;
            go();
            if (s) swap(was, pack(s, a.cut));
            a.hq = a.photo;
          }
        } catch (x) {
          if (x.message === 'live') break;
          console.warn('finer', x);
          /* no connection or no memory: not again before the page is opened anew */
          bad.add(was);
        }
        save();
        paint();
        pk = '';
        preview();
        await new Promise((r) => setTimeout(r, 300));
      }
    } finally {
      finerOn = false;
    }
  }
  async function photosIn() {
    if (pics) return;
    pics = true;
    try {
      for (const [id, r] of Object.entries(D.rem)) {
        const d = D.dec[id] || {};
        if (!phReady || !r.ph || d.no || d.ph === r.ph || (r.pr === r.ph && (!r.photo || D.photos[r.photo]))) continue;
        const want = r.ph,
          o = await rpc('evf_photo', { p_token: S.token, p_id: id });
        if (!o || !o.photo) {
          r.pr = want;
          continue;
        }
        const { out, cut } = await make(o);
        const now = D.rem[id];
        if (!now) continue;
        drop(now.photo);
        now.photo = uid();
        now.cut = cut;
        now.pr = want;
        D.photos[now.photo] = pack(out, cut);
        save();
        autoIn();
        inbox();
        teamUi();
      }
    } catch (e) {
      console.warn('team photo', e);
    } finally {
      pics = false;
    }
  }
  return {
    clipUrl: (p) => `${URL_}/storage/v1/object/public/evf-clips/${p.split('/').map(encodeURIComponent).join('/')}`,
    login,
    finer,
    calm,
    sync,
    out,
    get on() {
      return !!S.token;
    },
    get lost() {
      return fails > 1;
    },
    get last() {
      return last;
    },
    get waiting() {
      return Object.entries(D.rem).filter(([id, r]) => r.ph && r.pr !== r.ph && (D.dec[id] || {}).ph !== r.ph && !(D.dec[id] || {}).no)
        .length;
    },
  };
})();

/* ---------- the inbox ---------- */
const flat = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/ς/g, 'σ')
      .replace(/\s+/g, ' ')
      .trim(),
  mine = (id) => D.arts.find((a) => a.id === id || a.rid === id),
  drop = (p) => {
    if (p && !D.arts.some((a) => a.photo === p)) delete D.photos[p];
  },
  drawKey = (x) => x.semi + ':' + placeOf(x),
  drawText = (x) => `${x.semi}ος ημιτελικός${placeOf(x) ? `, θέση ${placeOf(x)}` : ''}`,
  hasPic = (r) => r.photo && r.pr === r.ph && D.photos[r.photo];
let drafts = {},
  inWas = '';
function waiting() {
  const L = [];
  for (const [id, r] of Object.entries(D.rem).sort((p, q) => p[1].ord - q[1].ord)) {
    const d = D.dec[id] || {},
      a = mine(id);
    if (!r.name || (d.no && !a)) continue;
    if (!a) {
      L.push({ id, k: 'new', r });
      continue;
    }
    for (const k of ['name', 'song']) if (r[k] && r[k] !== a[k].trim() && r[k] !== d[k]) L.push({ id, k, r, a });
    if (r.semi && drawKey(r) !== drawKey(a) && drawKey(r) !== d.draw && !(r.semi === a.semi && !placeOf(r)))
      L.push({ id, k: 'draw', r, a });
    if (hasPic(r) && d.ph !== r.ph && a.photo !== r.photo) L.push({ id, k: 'ph', r, a });
  }
  return L;
}
function decide(x) {
  const d = (D.dec[x.id] = D.dec[x.id] || {}),
    all = x.k === 'new';
  if (all || x.k === 'name') d.name = x.r.name;
  if (all || x.k === 'song') d.song = x.r.song;
  if (all || x.k === 'draw') d.draw = drawKey(x.r);
  if (x.k === 'ph' || (all && hasPic(x.r))) {
    d.ph = x.r.ph;
    d.pp = x.r.photo;
  }
  delete drafts[x.id + 'name'];
  delete drafts[x.id + 'song'];
}
function giveDraw(a, r) {
  const p = placeOf(r),
    o = p && D.arts.find((x) => x !== a && x.semi === r.semi && placeOf(x) === p);
  if (o) {
    say(`Τη θέση ${p} στον ${r.semi}ο την έχει ήδη: ${o.name.trim()}. Διόρθωσέ το στη σκηνή «Ημιτελικοί».`);
    return false;
  }
  if (p) {
    a.semi = r.semi;
    a.so = r.so;
  } else setSemi(a, r.semi);
  return true;
}
function givePic(a, r) {
  const was = a.photo;
  a.photo = r.photo;
  a.cut = r.cut;
  if (was !== r.photo) drop(was);
}
function takeIn(x) {
  const val = (k) => (drafts[x.id + k] ?? x.r[k]).trim();
  let a = x.a;
  if (x.k === 'new') {
    if (!D.team) {
      const names = demo().arts.map((q) => q.name);
      D.arts = D.arts.filter((q) => !names.includes(q.name) && (q.name.trim() || q.photo));
      D.out = D.out.filter((i) => art(i));
      D.team = 1;
    }
    a = { id: x.id, name: val('name') || x.r.name, song: val('song'), photo: '', cut: false, semi: 0, so: 0 };
    const i = D.arts.findIndex((q) => {
      const o = D.rem[q.rid || q.id];
      return o && o.ord > x.r.ord;
    });
    if (i < 0) D.arts.push(a);
    else D.arts.splice(i, 0, a);
    if (hasPic(x.r)) givePic(a, x.r);
    if (x.r.semi) giveDraw(a, x.r);
    if (!art(sel.a)) sel = { ...sel, a: a.id };
  } else if (x.k === 'draw') {
    if (!giveDraw(a, x.r)) return;
  } else if (x.k === 'ph') givePic(a, x.r);
  else a[x.k] = val(x.k) || x.r[x.k];
  decide(x);
  save();
  paint();
  if (x.k === 'ph') lateph(a);
}
/* whatever the team writes goes straight into the list and the order, never on the air: that is always our own press.
   What the operator has corrected here, and what the audience is looking at right now, still waits for him in the inbox. */
const seenNow = (a) => !!live && !!a && (live.s.a === a.id || ['board', 'moods', 'semis', 'top5'].includes(live.s.t));
function canIn(x) {
  if (x.k === 'new') return !(x.r.semi && live && live.s.t === 'semis');
  const a = x.a,
    d = D.dec[x.id] || {};
  if (seenNow(a)) return false;
  if (x.k === 'name' || x.k === 'song') return !a[x.k].trim() || a[x.k].trim() === d[x.k];
  if (x.k === 'ph') return !a.photo || a.photo === d.pp;
  const p = placeOf(x.r);
  if (p && D.arts.some((y) => y !== a && y.semi === x.r.semi && placeOf(y) === p)) return false;
  return !a.semi || drawKey(a) === d.draw;
}
function autoIn() {
  if (D.tin === false || reh) return;
  let n = 0;
  hush = true;
  try {
    for (let i = 0, L; i < 60 && (L = waiting().filter(canIn)).length; i++) {
      for (const x of L) takeIn(x);
      n += L.length;
    }
    if (byTeam()) n++;
  } finally {
    hush = false;
  }
  if (!n) return;
  save();
  if (D.nx) {
    /* the next one may be somebody else now */
    const s = sceneAt(D.nx);
    if (s && FNAME[s.t] && FNAME[sel.t] && !D.out.includes(sel.a) && s.t === sel.t) pick(s);
  }
  const f = document.activeElement;
  if (f && /INPUT|TEXTAREA|SELECT/.test(f.tagName) && ($('who').contains(f) || $('form').contains(f))) soft();
  else paint();
  pk = '';
  preview();
}
/* those not announced yet stand in the order of the platform; if somebody else comes first, the operator picks him
   and that stays, until the team changes the order again */
function byTeam() {
  const key = Object.entries(D.rem)
    .sort((p, q) => p[1].ord - q[1].ord)
    .map((e) => e[0])
    .join();
  if (D.ordK === key) return false;
  D.ordK = key;
  const L = rest().filter((a) => D.rem[a.rid || a.id]),
    S = [...L].sort((p, q) => D.rem[p.rid || p.id].ord - D.rem[q.rid || q.id].ord),
    at = L.map((a) => D.arts.indexOf(a));
  at.forEach((i, k) => (D.arts[i] = S[k]));
  return true;
}
function leaveOut(x) {
  decide(x);
  if (x.k === 'new') D.dec[x.id].no = 1;
  save();
}
function inbox(force) {
  const box = $('inbox'),
    L = waiting(),
    no = Object.keys(D.rem).filter((id) => (D.dec[id] || {}).no && !mine(id) && D.rem[id].name),
    air = (x) =>
      live &&
      ((live.sc.type === 'semis' && (x.k === 'draw' || (x.k === 'new' && x.r.semi))) ||
        (x.k === 'ph' && live.sc.type === 'reveal' && live.s.a === x.a.id)),
    sig = JSON.stringify([
      L.map((x) => [x.id, x.k, x.r, x.a && [x.a.name, x.a.song, x.a.semi, x.a.so], !!hasPic(x.r), !!air(x)]),
      no,
      Team.on,
    ]);
  $('inb').hidden = !L.length;
  $('inb').textContent = L.length === 1 ? '1 νέο από τα social' : L.length + ' νέα από τα social';
  if (sig === inWas && !force) return;
  /* never rebuild under somebody who is correcting a name in it */
  if (!force && box.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  inWas = sig;
  box.hidden = !Team.on && !L.length;
  const H = document.createElement('h2');
  H.textContent = 'Από τα social';
  const out = [H];
  out.push(
    tick_('Ό,τι βάζει η ομάδα μπαίνει μόνο του στη ροή', D.tin !== false, (v) => {
      D.tin = v;
      if (v) autoIn();
      inbox(true);
    }),
  );
  if (!L.length)
    out.push(
      note(
        D.tin === false
          ? 'Ό,τι βάζει η ομάδα περιμένει εδώ. Στη βραδιά μπαίνει μόνο ό,τι περάσεις εσύ.'
          : 'Στον αέρα βγαίνει μόνο ό,τι πατήσεις εσύ. Εδώ περιμένουν όσα έχεις διορθώσει ή δείχνεις εκείνη τη στιγμή.',
      ),
    );
  if (L.length > 1)
    out.push(
      mini('Πέρνα τα όλα', () => {
        for (let i = 0, W; i < 400 && (W = waiting()).length > 0; i++) {
          const n = W.length;
          for (const x of W) takeIn(x);
          if (waiting().length >= n) break;
        }
        inbox(true);
      }),
    );
  for (const x of L) {
    const c = document.createElement('div'),
      h = document.createElement('b'),
      im = document.createElement('span'),
      g = document.createElement('div'),
      inp = (k, l) => {
        const e = document.createElement('input');
        e.value = drafts[x.id + k] ?? x.r[k];
        e.placeholder = l;
        e.setAttribute('aria-label', l);
        e.oninput = () => (drafts[x.id + k] = e.value);
        e.onkeydown = (v) => {
          if (v.key === 'Enter') ok.click();
        };
        return e;
      },
      ok = mini(air(x) ? 'Στον αέρα' : 'Πέρνα το', () => {
        takeIn(x);
        inbox(true);
      }),
      skip = mini('Αγνόησέ το', () => {
        leaveOut(x);
        inbox(true);
      });
    c.className = 'in' + (x.k === 'new' || x.k === 'ph' ? ' pic' : '');
    im.className = 'im';
    if ((x.k === 'new' || x.k === 'ph') && hasPic(x.r)) {
      const p = document.createElement('img');
      p.src = D.photos[x.r.photo];
      p.alt = '';
      im.append(p);
    }
    h.textContent = {
      new: 'Νέος καλλιτέχνης',
      name: `Άλλαξαν το όνομα: ${x.a && x.a.name}`,
      song: `Τραγούδι: ${x.a && x.a.name}`,
      draw: x.a && x.a.name,
      ph: `Φωτογραφία: ${x.a && x.a.name}`,
    }[x.k];
    g.append(h);
    if (x.k === 'new') g.append(inp('name', 'Όνομα'), inp('song', 'Τραγούδι'));
    if (x.k === 'name') g.append(inp('name', 'Όνομα'));
    if (x.k === 'song') g.append(inp('song', 'Τραγούδι'));
    if (x.r.semi && (x.k === 'new' || x.k === 'draw')) g.append(note(drawText(x.r)));
    ok.className = 'b s ' + (air(x) ? 'mag' : 'lime');
    const r = document.createElement('div');
    r.append(ok, skip);
    g.append(r);
    if (x.k === 'new' || x.k === 'ph') c.append(im);
    c.append(g);
    out.push(c);
  }
  if (no.length)
    out.push(
      mini(`Φέρε πίσω όσους αγνόησες (${no.length})`, () => {
        for (const id of no) delete D.dec[id];
        save();
        inbox(true);
        Team.sync();
      }),
    );
  box.replaceChildren(...out);
}
