/* The server of the live page. Viewers read a ready copy of the scene every few seconds and send anonymous votes;
   only the control, with the secret CONTROL_KEY, can change what is on the air. */
import { DurableObject } from 'cloudflare:workers';

const POINTS = 12,
  /* new devices that one connection may bring to one vote: mobile networks put many people behind the same address,
     so the limit grows with the vote itself; a phone that was left out tries again a few seconds later */
  SAME = 150,
  SHARE = 0.15,
  ID = /^[\w-]{8,40}$/,
  Q = /^[\w:~-]{2,60}$/,
  PH = /^[\w-]{4,40}$/;
const json = (x, s = 200, h = {}) =>
  new Response(typeof x === 'string' ? x : JSON.stringify(x), {
    status: s,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...h },
  });

/* ---------- one per server copy: a fresh scene for everybody without asking the counter each time ---------- */
const mem = { txt: '', at: 0, busy: 0 },
  photos = new Map(),
  clips = new Map(),
  ips = new Map();
let hits = 0,
  love = 0,
  buf = [],
  flushing = 0,
  ipT = 0;
const show = (env) => env.SHOW.get(env.SHOW.idFromName('live'));

async function refresh(env) {
  const n = hits,
    l = love;
  hits = 0;
  love = 0;
  mem.busy = Date.now();
  try {
    mem.txt = await show(env).read(n, l);
    mem.at = Date.now();
  } catch (e) {
    hits += n;
    love += l;
    throw e;
  } finally {
    mem.busy = 0;
  }
}
async function scene(env, ctx) {
  hits++;
  const now = Date.now(),
    age = now - mem.at;
  if (!mem.txt || age > 2500) {
    if (mem.txt && mem.busy && now - mem.busy < 1500 && age < 8000) {
      /* somebody else is already asking */
    } else
      try {
        await refresh(env);
      } catch (e) {
        if (!mem.txt) return json({ err: 'busy' }, 503, { 'retry-after': '3' });
      }
  } else if (age > 900 && !(mem.busy && now - mem.busy < 2000)) ctx.waitUntil(refresh(env).catch(() => {}));
  return json('{"t":"state","now":' + Date.now() + mem.txt);
}
async function flush(env) {
  await scheduler.wait(350);
  const b = buf;
  buf = [];
  flushing = 0;
  if (!b.length) return;
  for (let i = 0; i < 3; i++)
    try {
      await show(env).vote(b);
      return;
    } catch (e) {
      await scheduler.wait(300 * (i + 1));
    }
}
/* one connection: the whole address, or the first half of a v6 one */
const line = (req) => {
  const ip = req.headers.get('cf-connecting-ip') || '';
  if (!ip.includes(':')) return ip;
  const [a, b = ''] = ip.split('::'),
    x = a.split(':'),
    y = b.split(':').filter(Boolean);
  return [...x, ...Array(Math.max(0, 8 - x.length - y.length)).fill('0'), ...y].slice(0, 4).join(':');
};
function tooMany(ip) {
  const now = Date.now();
  if (now - ipT > 60000) {
    ips.clear();
    ipT = now;
  }
  const n = (ips.get(ip) || 0) + 1;
  ips.set(ip, n);
  return n > 3000;
}
async function voteIn(req, env, ctx) {
  if (+(req.headers.get('content-length') || 0) > 400) return json({ err: 'size' }, 413);
  const ip = line(req);
  if (tooMany(ip)) return json({ err: 'slow' }, 429, { 'retry-after': '20' });
  let m;
  try {
    const t = await req.text();
    if (t.length > 400) throw 0;
    m = JSON.parse(t);
  } catch (e) {
    return json({ err: 'body' }, 400);
  }
  if (m.l) love = Math.min(5000, love + Math.max(1, Math.min(20, m.l | 0)));
  if (m.q !== undefined) {
    if (
      typeof m.d !== 'string' ||
      !ID.test(m.d) ||
      typeof m.q !== 'string' ||
      !Q.test(m.q) ||
      !Number.isInteger(m.v) ||
      m.v < 1 ||
      m.v > POINTS
    )
      return json({ err: 'vote' }, 400);
    buf.push([m.q, m.d, m.v, ip]);
    if (!flushing || Date.now() - flushing > 3000) {
      flushing = Date.now();
      ctx.waitUntil(flush(env));
    }
  }
  return json({ ok: 1 }, 202);
}
async function photo(id, env) {
  if (!PH.test(id)) return json({ err: 'id' }, 400);
  let p = photos.get(id);
  if (!p) {
    p = await show(env).photo(id);
    if (!p) return json({ err: 'none' }, 404);
    if (photos.size > 40) photos.clear();
    photos.set(id, p);
  }
  return new Response(p.b, {
    headers: {
      'content-type': p.t,
      'cache-control': 'public, max-age=86400, immutable',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'",
    },
  });
}

/* a snippet of the breaks: read once from the counter, then every copy of the server gives it from its memory */
async function clip(id, env) {
  if (!PH.test(id)) return json({ err: 'id' }, 400);
  let p = clips.get(id);
  if (!p) {
    p = show(env).clip(id);
    clips.set(id, p);
    p.then(
      (b) => {
        if (!b) clips.delete(id);
        else while (clips.size > 6) clips.delete(clips.keys().next().value);
      },
      () => clips.delete(id),
    );
  }
  const b = await p;
  if (!b) return json({ err: 'none' }, 404);
  return new Response(b, {
    headers: {
      'content-type': 'video/mp4',
      'cache-control': 'public, max-age=86400, immutable',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'",
    },
  });
}

/* the ranking as it was last shown on the air, for the posts of the team; public, like the scene it came from */
const last = { txt: '', at: 0 };
async function results(env) {
  if (!last.txt || Date.now() - last.at > 4000) {
    last.txt = await show(env).results();
    last.at = Date.now();
  }
  return json(last.txt, 200, { 'access-control-allow-origin': '*' });
}

/* ---------- the control ---------- */
async function same(a, b) {
  const h = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  return crypto.subtle.timingSafeEqual(x, y);
}
/* wrong codes from the same address: after 20 it stops answering for ten minutes */
const wrong = new Map();
async function control(req, env, url) {
  const ip = line(req),
    bad = wrong.get(ip);
  if (bad && bad.n >= 20 && Date.now() - bad.t < 600000) return json({ err: 'wait' }, 429, { 'retry-after': '600' });
  if (!env.CONTROL_KEY || env.CONTROL_KEY.length < 10) return json({ err: 'nokey' }, 503);
  if (!(await same((req.headers.get('authorization') || '').replace(/^Bearer /, ''), env.CONTROL_KEY))) {
    if (wrong.size > 5000) wrong.clear();
    wrong.set(ip, { n: await show(env).bad(ip), t: Date.now() });
    await scheduler.wait(700);
    return json({ err: 'key' }, 401);
  }
  const s = show(env),
    id = url.pathname.slice('/api/c/'.length);
  if (id.startsWith('m/') && req.method === 'PUT') {
    const [, k, i, n] = id.split('/');
    if (!PH.test(k || '') || !/^\d$/.test(i || '') || !/^\d$/.test(n || '') || +i >= +n) return json({ err: 'id' }, 400);
    const b = await req.arrayBuffer();
    if (req.headers.get('content-type') !== 'video/mp4' || !b.byteLength || b.byteLength > 900000) return json({ err: 'clip' }, 400);
    await s.putClip(k, +i, +n, b);
    return json({ ok: 1 });
  }
  if (id && req.method === 'PUT') {
    if (!PH.test(id)) return json({ err: 'id' }, 400);
    const t = req.headers.get('content-type') || '',
      b = await req.arrayBuffer();
    if (!/^image\/(webp|png|jpeg)$/.test(t) || b.byteLength > 900000) return json({ err: 'photo' }, 400);
    await s.putPhoto(id, t, b);
    return json({ ok: 1 });
  }
  if (req.method === 'POST') {
    const t = await req.text();
    if (t.length > 200000) return json({ err: 'size' }, 413);
    let m;
    try {
      m = JSON.parse(t);
    } catch (e) {
      return json({ err: 'body' }, 400);
    }
    mem.at = 0;
    return json(await s.control(m, url.searchParams.get('c') || ''));
  }
  return json(await s.control(null, url.searchParams.get('c') || ''));
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url),
      p = url.pathname,
      o = req.headers.get('origin');
    try {
      if (p === '/api/r' && req.method === 'GET') return await results(env);
      if (o && o !== url.origin) return json({ err: 'origin' }, 403);
      if (p === '/api/s' && req.method === 'GET') return await scene(env, ctx);
      if (p === '/api/v' && req.method === 'POST') return await voteIn(req, env, ctx);
      if (p.startsWith('/api/p/') && req.method === 'GET') return await photo(p.slice(7), env);
      if (p.startsWith('/api/m/') && req.method === 'GET') return await clip(p.slice(7), env);
      if (p === '/api/c' || p.startsWith('/api/c/')) return await control(req, env, url);
      if (p.startsWith('/api/')) return json({ err: 'none' }, 404);
      return env.ASSETS.fetch(req);
    } catch (e) {
      console.error(e);
      return json({ err: 'server' }, 500);
    }
  },
};

/* ---------- the counter: the scene on the air, the votes, the photos ---------- */
export class Show extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(
      'CREATE TABLE IF NOT EXISTS votes(q TEXT,d TEXT,v INTEGER,PRIMARY KEY(q,d)) WITHOUT ROWID;CREATE TABLE IF NOT EXISTS photos(id TEXT PRIMARY KEY,t TEXT,b BLOB,at INTEGER);CREATE TABLE IF NOT EXISTS clips(id TEXT,i INTEGER,n INTEGER,b BLOB,at INTEGER,PRIMARY KEY(id,i)) WITHOUT ROWID;CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT);',
    );
    const s = this.sql.exec("SELECT v FROM kv WHERE k='state'").toArray()[0];
    this.state = s ? JSON.parse(s.v) : { sc: null };
    const b = this.sql.exec("SELECT v FROM kv WHERE k='board'").toArray()[0];
    this.board = b ? JSON.parse(b.v) : null;
    this.tot = {};
    for (const r of this.sql.exec('SELECT q,v,COUNT(*) n FROM votes GROUP BY q,v')) this.add(r.q, r.v, r.n);
    this.seen = new Map();
    this.seenQ = '';
    this.from = new Map();
    this.wrong = new Map();
    this.hits = [];
    this.lv = 0;
    this.who = {};
  }
  add(q, v, n) {
    const g = (this.tot[q] = this.tot[q] || { n: 0, s: 0, k: Array(POINTS).fill(0) });
    g.n += n;
    g.s += v * n;
    g.k[v - 1] += n;
  }
  agg(q, m) {
    const g = this.tot[q] || { n: 0, s: 0, k: [] };
    return { n: g.n, s: g.s, k: Array.from({ length: m }, (_, i) => g.k[i] || 0) };
  }
  max() {
    const s = this.state.sc;
    return s && (s.type === 'poll' || s.type === 'quiz') ? (s.opts || []).length : 5;
  }
  viewers() {
    const now = Date.now();
    this.hits = this.hits.filter((h) => now - h[0] < 12000);
    const t = this.hits.reduce((a, h) => a + h[1], 0),
      iv = this.iv || 3;
    return Math.round((t * iv) / 12);
  }
  /* everything after {"t":"state","now":… */
  read(n, l) {
    if (n) this.hits.push([Date.now(), n]);
    this.lv += l || 0;
    const v = this.viewers();
    this.iv = v > 12000 ? 5 : 3;
    const { now, t, agg, ...s } = this.state,
      q = s.sc && s.sc.q;
    return (
      ',"iv":' + this.iv + ',"lv":' + this.lv + ',' + JSON.stringify({ ...s, agg: q ? { [q]: this.agg(q, this.max()) } : {} }).slice(1)
    );
  }
  vote(list) {
    const s = this.state.sc;
    if (!s || !s.q || !s.on || (s.end && Date.now() > s.end + 2500)) return 0;
    const m = this.max();
    let c = 0;
    if (this.seenQ !== s.q) {
      this.seen.clear();
      this.from.clear();
      this.seenQ = s.q;
      for (const r of this.sql.exec('SELECT d,v FROM votes WHERE q=?', s.q)) this.seen.set(r.d, r.v);
    }
    this.ctx.storage.transactionSync(() => {
      for (const [q, d, v, ip] of list) {
        if (q !== s.q || v > m) continue;
        const o = this.seen.get(d);
        if (o === v) continue;
        if (!o) {
          /* counted in memory only, nothing about the connection is written down */
          const n = this.from.get(ip) || 0;
          if (n >= Math.max(SAME, SHARE * ((this.tot[q] || {}).n || 0))) continue;
          this.from.set(ip, n + 1);
        }
        this.sql.exec('INSERT INTO votes(q,d,v) VALUES(?,?,?) ON CONFLICT(q,d) DO UPDATE SET v=excluded.v', q, d, v);
        if (o) this.add(q, o, -1);
        this.add(q, v, 1);
        this.seen.set(d, v);
        c++;
      }
    });
    return c;
  }
  control(m, cid) {
    const now = Date.now();
    if (m && m.t === 'state') {
      const { t, now: x, agg, rz, ...s } = m;
      this.keepBoard(s, rz);
      if (typeof s.sc === 'object') {
        const j = JSON.stringify(s);
        if (j !== this.last) {
          this.last = j;
          this.state = s;
          this.sql.exec("INSERT INTO kv(k,v) VALUES('state',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", j);
        }
      }
      if (cid) this.who[cid] = now;
    }
    for (const k in this.who) if (now - this.who[k] > 9000) delete this.who[k];
    return {
      tot: this.tot,
      n: this.viewers(),
      lv: this.lv,
      other: Object.keys(this.who).some((k) => k !== cid),
      hm: this.sql
        .exec('SELECT id FROM clips GROUP BY id HAVING COUNT(*)=MAX(n)')
        .toArray()
        .map((r) => r.id),
      have: this.sql
        .exec('SELECT id FROM photos')
        .toArray()
        .map((r) => r.id),
    };
  }
  /* a ranking stays here after its scene has gone; a reset of the evening throws away what came before it */
  keepBoard(s, rz) {
    const c = s.sc;
    if (this.board && rz > this.board.at) {
      this.board = null;
      this.sql.exec("DELETE FROM kv WHERE k='board'");
    }
    if (!c || c.type !== 'board' || !Array.isArray(c.rows) || !c.rows.length) return;
    const rows = c.rows.slice(0, 60).map((r) => ({ id: r.id, name: r.name, song: r.song, v: Math.round(r.v * 1000) / 1000 })),
      of = (s.pg && s.pg.of) || 0,
      j = JSON.stringify([rows, of]);
    if (this.board && j === this.boardJ) return;
    this.boardJ = j;
    this.board = { at: Date.now(), of, rows };
    this.sql.exec("INSERT INTO kv(k,v) VALUES('board',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", JSON.stringify(this.board));
  }
  results() {
    return JSON.stringify(this.board || { at: 0, of: 0, rows: [] });
  }
  /* wrong codes, counted once for all the copies of the server */
  bad(ip) {
    const now = Date.now(),
      w = this.wrong.get(ip);
    if (this.wrong.size > 20000) this.wrong.clear();
    const n = (w && now - w.t < 600000 ? w.n : 0) + 1;
    this.wrong.set(ip, { n, t: now });
    return n;
  }
  putPhoto(id, t, b) {
    this.sql.exec('INSERT OR REPLACE INTO photos(id,t,b,at) VALUES(?,?,?,?)', id, t, b, Date.now());
    this.sql.exec('DELETE FROM photos WHERE id NOT IN (SELECT id FROM photos ORDER BY at DESC LIMIT 80)');
  }
  putClip(id, i, n, b) {
    this.sql.exec('INSERT OR REPLACE INTO clips(id,i,n,b,at) VALUES(?,?,?,?,?)', id, i, n, b, Date.now());
    if (i === n - 1) this.sql.exec('DELETE FROM clips WHERE id NOT IN (SELECT id FROM clips GROUP BY id ORDER BY MAX(at) DESC LIMIT 45)');
  }
  clip(id) {
    const L = this.sql.exec('SELECT n,b FROM clips WHERE id=? ORDER BY i', id).toArray();
    if (!L.length || L.length !== L[0].n) return null;
    const o = new Uint8Array(L.reduce((a, r) => a + r.b.byteLength, 0));
    let z = 0;
    for (const r of L) {
      o.set(new Uint8Array(r.b), z);
      z += r.b.byteLength;
    }
    return o;
  }
  photo(id) {
    const r = this.sql.exec('SELECT t,b FROM photos WHERE id=?', id).toArray()[0];
    return r ? { t: r.t, b: r.b } : null;
  }
}
