/* Background removal on the operator's own computer. It uses the model that is already in the team platform. */
const Cut = (() => {
  const BASE = new URL(
      new URLSearchParams(location.search).get('base') ||
        (Net.CF ? 'https://eurovisionfun.github.io/singforgreece2027/' : '/singforgreece2027/'),
      location.href,
    ).href,
    PARTS = 11;
  const mk = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  function cleanMask(m) {
    const n = 1024,
      N = n * n,
      lab = new Int32Array(N),
      stack = new Int32Array(N),
      area = [0];
    let k = 0;
    const flood = (seed, test) => {
      k++;
      let sp = 0,
        c = 0;
      stack[sp++] = seed;
      lab[seed] = k;
      while (sp) {
        const i = stack[--sp],
          x = i % n;
        c++;
        if (x > 0 && !lab[i - 1] && test(i - 1)) {
          lab[i - 1] = k;
          stack[sp++] = i - 1;
        }
        if (x < n - 1 && !lab[i + 1] && test(i + 1)) {
          lab[i + 1] = k;
          stack[sp++] = i + 1;
        }
        if (i >= n && !lab[i - n] && test(i - n)) {
          lab[i - n] = k;
          stack[sp++] = i - n;
        }
        if (i < N - n && !lab[i + n] && test(i + n)) {
          lab[i + n] = k;
          stack[sp++] = i + n;
        }
      }
      area[k] = c;
    };
    const on = (i) => m[i] > 90;
    for (let i = 0; i < N; i++) if (!lab[i] && on(i)) flood(i, on);
    if (!k) return m;
    let big = 0;
    for (let i = 1; i <= k; i++) big = Math.max(big, area[i]);
    const keep = area.map((a) => a >= big * 0.12);
    const near = new Uint8Array(N),
      R = 14;
    for (let y = 0; y < n; y++) {
      let last = -99;
      for (let x = 0; x < n; x++) {
        const i = y * n + x;
        if (lab[i] && keep[lab[i]]) last = x;
        if (x - last <= R) near[i] = 1;
      }
      last = 9999;
      for (let x = n - 1; x >= 0; x--) {
        const i = y * n + x;
        if (lab[i] && keep[lab[i]]) last = x;
        if (last - x <= R) near[i] = 1;
      }
    }
    const nr = new Uint8Array(N);
    for (let x = 0; x < n; x++) {
      let last = -99;
      for (let y = 0; y < n; y++) {
        const i = y * n + x;
        if (near[i]) last = y;
        if (y - last <= R) nr[i] = 1;
      }
      last = 9999;
      for (let y = n - 1; y >= 0; y--) {
        const i = y * n + x;
        if (near[i]) last = y;
        if (last - y <= R) nr[i] = 1;
      }
    }
    const out = new Uint8Array(N);
    for (let i = 0; i < N; i++) out[i] = nr[i] && !(lab[i] && !keep[lab[i]]) ? m[i] : 0;
    lab.fill(0);
    k = 0;
    area.length = 1;
    const off = (i) => out[i] <= 90;
    for (let i = 0; i < N; i++) if (!lab[i] && off(i)) flood(i, off);
    const lim = N * 0.0004;
    for (let i = 0; i < N; i++) if (lab[i] && area[lab[i]] < lim) out[i] = 255;
    return out;
  }
  /* the soft edge takes its colour from the person inside it, so no rim of the old background shows on the blue */
  function cleanEdge(px, w, h) {
    const r = Math.max(3, Math.round(Math.max(w, h) / 160)),
      N = w * h,
      acc = [0, 1, 2, 3].map(() => new Float32Array(N));
    for (let i = 0; i < N; i++) {
      if (px[i * 4 + 3] >= 250) {
        acc[0][i] = px[i * 4];
        acc[1][i] = px[i * 4 + 1];
        acc[2][i] = px[i * 4 + 2];
        acc[3][i] = 1;
      }
    }
    const line = new Float32Array(Math.max(w, h));
    for (const a of acc)
      for (let pass = 0; pass < 2; pass++) {
        for (let y = 0; y < h; y++) {
          let s = 0;
          const o = y * w;
          for (let x = 0; x < w; x++) line[x] = a[o + x];
          for (let x = 0; x < Math.min(r, w); x++) s += line[x];
          for (let x = 0; x < w; x++) {
            if (x + r < w) s += line[x + r];
            if (x - r - 1 >= 0) s -= line[x - r - 1];
            a[o + x] = s;
          }
        }
        for (let x = 0; x < w; x++) {
          let s = 0;
          for (let y = 0; y < h; y++) line[y] = a[y * w + x];
          for (let y = 0; y < Math.min(r, h); y++) s += line[y];
          for (let y = 0; y < h; y++) {
            if (y + r < h) s += line[y + r];
            if (y - r - 1 >= 0) s -= line[y - r - 1];
            a[y * w + x] = s / ((2 * r + 1) * (2 * r + 1));
          }
        }
      }
    for (let i = 0; i < N; i++) {
      const al = px[i * 4 + 3];
      if (al === 0 || al >= 250) continue;
      const q = acc[3][i];
      if (q < 1e-4) continue;
      const t = Math.min(1, (250 - al) / 110);
      for (let c = 0; c < 3; c++) px[i * 4 + c] = px[i * 4 + c] * (1 - t) + (acc[c][i] / q) * t;
    }
  }
  const WORKER_SRC = `let s=null;onmessage=async e=>{const d=e.data;try{
  if(d.init){importScripts(d.ort);ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.simd=true;ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':d.wasm,'ort-wasm.wasm':d.wasm};
    s=await ort.InferenceSession.create(new Uint8Array(d.model),{executionProviders:['wasm'],graphOptimizationLevel:'all',enableMemPattern:false});postMessage({ok:1});return;}
  const o=await s.run({input:new ort.Tensor('float32',d.x,[1,3,1024,1024])}),m=o.output.data,r=new Uint8Array(1048576);for(let i=0;i<r.length;i++)r[i]=Math.max(0,Math.min(255,Math.round(m[i]*255)));
  postMessage({m:r},[r.buffer]);}catch(x){postMessage({err:String(x&&x.message||x)});}};`;
  let W = null,
    starting = null;
  const ask = (w, m, tr, ms) =>
    new Promise((ok, no) => {
      const t = setTimeout(() => no(new Error('timeout')), ms);
      w.onmessage = (e) => {
        clearTimeout(t);
        e.data.err ? no(new Error(e.data.err)) : ok(e.data);
      };
      w.onerror = (e) => {
        clearTimeout(t);
        no(e);
      };
      w.postMessage(m, tr);
    });
  async function start(say) {
    let done = 0;
    const load = async (i) => {
      const r = await fetch(BASE + `isnet-${String(i).padStart(2, '0')}.txt`);
      if (!r.ok) throw new Error('model');
      const b = atob((await r.text()).trim()),
        u = new Uint8Array(b.length);
      for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k);
      say(`Ετοιμάζεται η αφαίρεση φόντου για πρώτη φορά: ${Math.round((++done / PARTS) * 100)}%`);
      return u;
    };
    const P = [];
    for (let i = 0; i < PARTS; i += 3) P.push(...(await Promise.all([i, i + 1, i + 2].filter((x) => x < PARTS).map(load))));
    const n = P.reduce((a, b) => a + b.length, 0),
      M = new Uint8Array(n);
    let o = 0;
    for (const x of P) {
      M.set(x, o);
      o += x.length;
    }
    const w = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' })));
    await ask(w, { init: 1, ort: BASE + 'ort.min.js', wasm: BASE + 'ort-wasm-simd.wasm', model: M.buffer }, [M.buffer], 120000);
    W = w;
  }
  let q = Promise.resolve();
  async function run(img, say = () => {}) {
    if (!W) {
      starting =
        starting ||
        start(say).catch((e) => {
          starting = null;
          throw e;
        });
      await starting;
    }
    say('Αφαιρείται το φόντο…');
    const n = 1024,
      N = n * n,
      c = mk(n, n),
      x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, 0, 0, n, n);
    const d = x.getImageData(0, 0, n, n).data,
      f = new Float32Array(3 * N);
    for (let i = 0; i < N; i++) {
      f[i] = (d[i * 4] - 128) / 256;
      f[i + N] = (d[i * 4 + 1] - 128) / 256;
      f[i + 2 * N] = (d[i * 4 + 2] - 128) / 256;
    }
    const m = cleanMask((await ask(W, { x: f }, [f.buffer], 180000)).m),
      mc = mk(n, n),
      mx = mc.getContext('2d'),
      id = mx.createImageData(n, n);
    let on = 0;
    for (let i = 0; i < N; i++) {
      let a = (m[i] / 255 - 0.12) / 0.78;
      a = a < 0 ? 0 : a > 1 ? 1 : a;
      a = a * a * (3 - 2 * a);
      id.data[i * 4 + 3] = a * 255;
      if (a > 0.5) on++;
    }
    if (on < N * 0.004) throw new Error('empty');
    mx.putImageData(id, 0, 0);
    const o = mk(img.width, img.height),
      y = o.getContext('2d', { willReadFrequently: true });
    y.drawImage(img, 0, 0);
    y.globalCompositeOperation = 'destination-in';
    y.imageSmoothingQuality = 'high';
    y.drawImage(mc, 0, 0, o.width, o.height);
    const all = y.getImageData(0, 0, o.width, o.height);
    cleanEdge(all.data, o.width, o.height);
    y.globalCompositeOperation = 'source-over';
    y.putImageData(all, 0, 0);
    return o;
  }
  return {
    run: (i, s) => {
      const r = q.then(() => run(i, s));
      q = r.catch(() => {});
      return r;
    },
  };
})();
