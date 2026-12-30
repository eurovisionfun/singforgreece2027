const Net = (() => {
  const Q = new URLSearchParams(location.search),
    LOCAL = Q.has('local'),
    ROOM = 'evf-live-' + (Q.get('room') || 'live'),
    OFF = /\.github\.io$/.test(location.hostname),
    CF = !LOCAL && !OFF;
  let send = () => {},
    up = false,
    hear = () => {},
    state = () => {};
  const set = (v) => {
    if (up !== v || v) {
      up = v;
      state(v);
    }
  };
  /* ---------- our own server ---------- */
  const later = (ms) => new Promise((r) => setTimeout(r, ms)),
    call = async (p, o = {}) => {
      const c = new AbortController(),
        t = setTimeout(() => c.abort(), 9000);
      try {
        return await fetch(p, { cache: 'no-store', credentials: 'omit', ...o, signal: c.signal });
      } finally {
        clearTimeout(t);
      }
    };
  function viewer() {
    let fails = 0,
      iv = 3000,
      lv = -1,
      own = 0,
      tm = 0,
      busy = false;
    const want = {},
      sent = {},
      going = {},
      pics = {};
    async function poll() {
      clearTimeout(tm);
      if (busy || document.hidden) return;
      busy = true;
      try {
        const r = await call('/api/s');
        if (!r.ok) throw new Error(r.status);
        const m = await r.json();
        fails = 0;
        set(true);
        iv = Math.min(15, m.iv || 3) * 1000;
        const more = lv < 0 ? 0 : Math.max(0, m.lv - lv - own);
        own = lv < 0 ? 0 : Math.max(0, own - (m.lv - lv));
        lv = m.lv;
        if (more) hear({ t: 'love', n: Math.min(14, more) });
        if (m.sc) hear(m);
      } catch (e) {
        if (++fails > 1) set(false);
      } finally {
        busy = false;
        tm = setTimeout(poll, (fails ? Math.min(15000, 1800 * Math.pow(1.6, fails)) : iv) * (0.85 + Math.random() * 0.3));
      }
    }
    async function push(q) {
      if (going[q]) return;
      going[q] = 1;
      try {
        for (let i = 0; i < 8 && sent[q] !== want[q]; i++) {
          await later(i ? 1500 + Math.random() * 3000 * i : Math.random() * 600);
          const v = want[q];
          try {
            const r = await call('/api/v', { method: 'POST', body: JSON.stringify({ q, d: id, v }) });
            if (r.ok || r.status === 400) {
              sent[q] = v;
              if (r.ok)
                setTimeout(
                  () => {
                    if (want[q] === v) call('/api/v', { method: 'POST', body: JSON.stringify({ q, d: id, v }) }).catch(() => {});
                  },
                  8000 + Math.random() * 4000,
                );
            }
          } catch (e) {}
        }
      } finally {
        going[q] = 0;
      }
    }
    async function pic(i) {
      if (pics[i]) return;
      pics[i] = 1;
      try {
        await later(Math.random() * 500);
        const u = '/api/p/' + i,
          g = new Image();
        g.src = u;
        await g.decode();
        hear({ t: 'photo', id: i, i: 0, n: 1, b: u });
      } catch (e) {
        pics[i] = 0;
      }
    }
    /* a snippet is asked for once and stays in the memory of the phone while it is needed */
    async function film(i) {
      if (pics[i]) return;
      pics[i] = 1;
      const c = new AbortController(),
        t = setTimeout(() => c.abort(), 45000);
      try {
        const r = await fetch('/api/m/' + i, { credentials: 'omit', signal: c.signal });
        if (!r.ok) throw new Error(r.status);
        hear({ t: 'clip', id: i, b: await r.blob() });
      } catch (e) {
      } finally {
        clearTimeout(t);
        setTimeout(() => (pics[i] = 0), 2500);
      }
    }
    let id = '';
    send = (m) => {
      if (m.d) id = m.d;
      if (m.q && m.v) {
        want[m.q] = m.v;
        if (sent[m.q] !== m.v) push(m.q);
      }
      if (m.t === 'love') {
        own += m.n;
        call('/api/v', { method: 'POST', body: JSON.stringify({ l: m.n }) }).catch(() => {});
      } else if (m.t === 'need') m.c ? film(m.id) : pic(m.id);
    };
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) poll();
    });
    addEventListener('online', poll);
    addEventListener('pageshow', (e) => {
      if (e.persisted) poll();
    });
    poll();
  }
  function operator() {
    let last = null,
      next = null,
      busy = false,
      fails = 0;
    const parts = {},
      up = {};
    const auth = () => ({ authorization: 'Bearer ' + key }),
      lost = () => {
        if (++fails > 1) set(false);
      };
    function got(r, m) {
      if (r.status === 401 || r.status === 503) {
        hear({ t: 'lock', why: m.err });
        return false;
      }
      if (!r.ok) throw new Error(r.status);
      fails = 0;
      set(true);
      hear({ t: 'tot', ...m });
      const s = last && last.sc;
      if (s)
        for (const p of new Set([s.photo, ...(s.rows || []).map((x) => x.photo), ...(s.arts || []).map((x) => x.photo)]))
          if (p && !m.have.includes(p) && !up[p]) hear({ t: 'need', id: p, d: 'server' });
      return true;
    }
    async function put() {
      if (busy || !key) return;
      busy = true;
      try {
        while (next) {
          const m = next;
          next = null;
          last = m;
          try {
            const r = await call('/api/c?c=' + Net.cid, { method: 'POST', headers: auth(), body: JSON.stringify(m) });
            if (!got(r, await r.json())) return;
          } catch (e) {
            lost();
            if (!next) next = m;
            await later(1500);
          }
        }
      } finally {
        busy = false;
      }
    }
    every(1500, async () => {
      if (busy || !key || next) return;
      busy = true;
      try {
        const r = await call('/api/c?c=' + Net.cid, { headers: auth() });
        got(r, await r.json());
      } catch (e) {
        lost();
      } finally {
        busy = false;
        if (next) put();
      }
    });
    send = async (m) => {
      if (m.t === 'state') {
        next = m;
        put();
      } else if (m.t === 'photo') {
        const f = (parts[m.id] = parts[m.id] || []);
        f[m.i] = m.b;
        if (f.filter(Boolean).length === m.n && !up[m.id]) {
          up[m.id] = 1;
          delete parts[m.id];
          try {
            const b = await (await fetch(f.join(''))).blob(),
              r = await call('/api/c/' + m.id, { method: 'PUT', headers: { ...auth(), 'content-type': b.type }, body: b });
            if (!r.ok) throw 0;
            setTimeout(() => {
              up[m.id] = 0;
            }, 15000);
          } catch (e) {
            up[m.id] = 0;
          }
        }
      }
    };
  }
  let key = '';
  /* a snippet goes up in pieces */
  async function clip(id, b) {
    const z = 800000,
      n = Math.ceil(b.size / z);
    try {
      for (let i = 0; i < n; i++) {
        const r = await fetch(`/api/c/m/${id}/${i}/${n}`, {
          method: 'PUT',
          credentials: 'omit',
          headers: { authorization: 'Bearer ' + key, 'content-type': 'video/mp4' },
          body: b.slice(i * z, (i + 1) * z),
        });
        if (!r.ok) return false;
      }
      return true;
    } catch (e) {
      return false;
    }
  }
  return {
    clip,
    CF,
    OFF,
    cid: Math.random().toString(36).slice(2, 12),
    /* true: right code, false: wrong, null: no answer, 'nokey': the server has no code yet */
    async login(k) {
      try {
        const r = await call('/api/c', { headers: { authorization: 'Bearer ' + k } });
        if (r.ok) {
          key = k;
          return true;
        }
        return r.status === 503 ? 'nokey' : r.status === 401 ? false : null;
      } catch (e) {
        return null;
      }
    },
    open(h, s = () => {}, role = 'viewer') {
      hear = (m) => {
        try {
          h(m);
        } catch (e) {
          console.warn('message', e);
        }
      };
      state = s;
      if (CF) (role === 'control' ? operator : viewer)();
      else if (LOCAL) {
        const b = new BroadcastChannel(ROOM);
        b.onmessage = (e) => hear(e.data);
        send = (m) => b.postMessage(m);
        set(true);
      }
    },
    send: (m) => {
      try {
        send(m);
      } catch (e) {
        console.warn('send', e);
      }
    },
    LOCAL,
    ROOM,
    get up() {
      return up;
    },
  };
})();
/* which upload this page belongs to */
const VER = (() => {
  try {
    return new URL([...document.scripts].find((s) => /net\.js/.test(s.src)).src).searchParams.get('v') || '';
  } catch (e) {
    return '';
  }
})();
/* timers that keep their pace when the tab is in the background */
const every = (() => {
  const L = [];
  const run = () => {
    const n = Date.now();
    for (const x of L)
      if (n - x.t >= x.ms - 20) {
        x.t = n;
        try {
          x.f();
        } catch (e) {
          console.warn('timer', e);
        }
      }
  };
  try {
    const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),200)'], { type: 'text/javascript' })));
    w.onmessage = run;
    w.onerror = () => setInterval(run, 200);
  } catch (e) {
    setInterval(run, 200);
  }
  return (ms, f) => L.push({ ms, f, t: Date.now() });
})();
const awake = (() => {
  let l = null;
  const f = async () => {
    if (document.hidden || (l && !l.released) || !navigator.wakeLock) return;
    try {
      l = await navigator.wakeLock.request('screen');
    } catch (e) {}
  };
  document.addEventListener('visibilitychange', f);
  addEventListener('pointerdown', f, { passive: true });
  return f;
})();
