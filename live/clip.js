/* The 16:9 snippets of the social team. Each one is made small on this computer, once, and goes to our own server:
   the phones of the audience never ask the platform of the team for anything. */
const Clips = (() => {
  const B = new Map(),
    bad = {},
    CROP = { x: [182, 38, 1556, 875], v: [2, 567, 1076, 605] } /* the clean picture inside the finished video */,
    MOST = 45;
  let db = null,
    ok = false,
    now = '',
    have = null,
    going = '';
  const idOf = (p) =>
      String(p || '')
        .replace(/\.mp4$/, '')
        .replace(/[^\w-]/g, '')
        .slice(-38),
    remOf = (a) => (a && D.rem[a.rid || a.id]) || null,
    tx = (m, f) =>
      new Promise((yes, no) => {
        const t = db.transaction('c', m),
          r = f(t.objectStore('c'));
        t.oncomplete = () => yes(r && r.result);
        t.onerror = t.onabort = () => no(t.error);
      });
  async function open() {
    try {
      db = await new Promise((yes, no) => {
        const r = indexedDB.open('evfl-clips-' + Net.ROOM, 1);
        r.onupgradeneeded = () => r.result.createObjectStore('c');
        r.onsuccess = () => yes(r.result);
        r.onerror = () => no(r.error);
        setTimeout(() => no(new Error('slow')), 4000);
      });
      const k = await tx('readonly', (s) => s.getAllKeys()),
        used = new Set(Object.values(D.rem).map((r) => idOf(r.cl)));
      for (const i of k)
        used.has(i) ? B.set(i, await tx('readonly', (s) => s.get(i))) : tx('readwrite', (s) => s.delete(i)).catch(() => {});
    } catch (e) {
      console.warn('clips', e);
      db = null;
    }
    ok = true;
  }
  const lib = () =>
      (lib.p =
        lib.p ||
        new Promise((yes, no) => {
          const s = document.createElement('script');
          s.src = 'mediabunny.js';
          s.onload = () => yes(window.Mediabunny);
          s.onerror = () => {
            lib.p = null;
            no(new Error('lib'));
          };
          document.head.append(s);
        })),
    aac = () =>
      new Promise((yes, no) => {
        const s = document.createElement('script');
        s.src = 'aac.js';
        s.onload = () => {
          window.MediabunnyAacEncoder.registerAacEncoder();
          yes();
        };
        s.onerror = no;
        document.head.append(s);
      });
  async function small(file, q) {
    const M = await lib(),
      W = 640,
      H = 360,
      input = new M.Input({ formats: M.ALL_FORMATS, source: new M.BlobSource(file) }),
      vt = await input.getPrimaryVideoTrack(),
      at = await input.getPrimaryAudioTrack(),
      dur = await input.computeDuration();
    if (!vt || !(await vt.canDecode())) throw new Error('nodec');
    const codec = Clips.codec || 'avc';
    if (!(await M.canEncodeVideo(codec, { width: W, height: H }))) throw new Error('noenc');
    if (at && codec === 'avc' && !(await M.canEncodeAudio('aac'))) await aac();
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d', { alpha: false }),
      out = new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new M.BufferTarget() }),
      conv = await M.Conversion.init({
        input,
        output: out,
        tracks: 'primary',
        trim: { start: 0, end: Math.min(dur, MOST) },
        video: {
          codec,
          bitrate: 620e3,
          keyFrameInterval: 2,
          forceTranscode: true,
          processedWidth: W,
          processedHeight: H,
          process: (s) => {
            x.imageSmoothingQuality = 'high';
            s.draw(x, ...CROP[q], 0, 0, W, H);
            return c;
          },
        },
        audio:
          codec === 'avc'
            ? { codec: 'aac', bitrate: 96e3, numberOfChannels: 2, sampleRate: 48000, forceTranscode: true }
            : { discard: true },
      });
    if (!conv.isValid) throw new Error('nodec');
    await conv.execute();
    return new Blob([out.target.buffer], { type: 'video/mp4' });
  }
  /* one at a time, first those already announced */
  async function run() {
    if (!ok || now || idle || !Team.on) return;
    const L = D.arts
      .map((a) => [a, remOf(a)])
      .filter(([, r]) => r && r.cl && !B.has(idOf(r.cl)) && (bad[r.cl] || 0) < 3)
      .sort((p, q) => D.out.includes(q[0].id) - D.out.includes(p[0].id));
    if (!L.length) return;
    const r = L[0][1],
      p = r.cl;
    now = p;
    try {
      const f = await fetch(Team.clipUrl(p), { credentials: 'omit' });
      if (!f.ok) throw new Error('http ' + f.status);
      const b = await small(await f.blob(), r.cq === 'v' ? 'v' : 'x');
      if (b.size > 6.5e6) throw new Error('big');
      B.set(idOf(p), b);
      if (db) tx('readwrite', (s) => s.put(b, idOf(p))).catch(() => {});
    } catch (e) {
      bad[p] = (bad[p] || 0) + (/lib|fetch|http/i.test(e.message) ? 1 : 3);
      console.warn('clip', e);
    } finally {
      now = '';
      if (sel.t === 'auto' || (sel.a && art(sel.a))) clipUi();
      pk = '';
      preview();
    }
  }
  /* to our server: only of somebody who has already been on the air */
  async function up() {
    if (!Net.CF || !have || going || reh) return;
    const a = D.arts.find((a) => D.out.includes(a.id) && of(a) && !have.includes(of(a)));
    if (!a) return;
    going = of(a);
    try {
      if (await Net.clip(going, B.get(going))) have.push(going);
    } finally {
      going = '';
    }
  }
  const of = (a) => {
    const r = remOf(a),
      i = r && r.cl && !a.nov ? idOf(r.cl) : '';
    return i && B.has(i) ? i : '';
  };
  return {
    open,
    run,
    up,
    of,
    blob: (i) => B.get(i),
    raw: (a) => B.get(idOf((remOf(a) || {}).cl)),
    seen: (l) => {
      have = l;
    },
    state(a) {
      const r = remOf(a);
      if (!r || !r.cl) return 'none';
      return B.has(idOf(r.cl)) ? 'ok' : bad[r.cl] >= 3 ? 'bad' : 'wait';
    },
    again(a) {
      const r = remOf(a);
      if (r) delete bad[r.cl];
      run();
    },
    len: (a) => Math.min(MOST, (remOf(a) || {}).cd || 0),
  };
})();
const clipSend = (id) => {
  const b = id && Clips.blob(id);
  if (!b) return;
  toFrame('air', { t: 'clip', id, b });
  if (Net.LOCAL && !reh) Net.send({ t: 'clip', id, b });
};
/* what the form says about the snippet; redrawn alone, so that nobody loses what he is typing */
function clipUi() {
  const box = document.querySelector('#clipBox');
  if (!box) return;
  if (sel.t === 'auto') {
    const L = outList(),
      n = L.filter((a) => Clips.of(a)).length,
      w = L.filter((a) => Clips.state(a) === 'wait').length;
    box.textContent = !L.length
      ? 'Τα αποσπάσματα έρχονται από την πλατφόρμα των social, μόλις τα ανεβάσει η ομάδα.'
      : `${n} από ${L.length} έχουν απόσπασμα${w ? `, ετοιμάζονται άλλα ${w}` : ''}. Οι υπόλοιποι βγαίνουν με τη φωτογραφία τους.`;
    return;
  }
  const a = art(sel.a),
    s = a ? Clips.state(a) : 'none';
  box.hidden = s === 'none';
  if (box.hidden) return;
  const t = document.createElement('span');
  t.textContent = {
    ok: a.nov ? 'Απόσπασμα: δεν θα βγει' : `Απόσπασμα από τα social: ${mmss(Clips.len(a) * 1000)}`,
    wait: 'Απόσπασμα από τα social: ετοιμάζεται…',
    bad: 'Το απόσπασμα δεν άνοιξε σε αυτόν τον browser.',
  }[s];
  const R = [t];
  if (s === 'ok')
    R.push(
      mini('Δες το', () => {
        const v = $('clipV');
        if (v.src) URL.revokeObjectURL(v.src);
        v.src = URL.createObjectURL(Clips.raw(a));
        $('clipDlg').showModal();
        v.play().catch(() => {});
      }),
      mini(a.nov ? 'Βάλ’ το ξανά' : 'Μην το βγάλεις', () => {
        a.nov = !a.nov;
        save();
        clipUi();
        pk = '';
        preview();
      }),
    );
  if (s === 'bad') R.push(mini('Δοκίμασε ξανά', () => (Clips.again(a), clipUi())));
  box.replaceChildren(...R);
}
