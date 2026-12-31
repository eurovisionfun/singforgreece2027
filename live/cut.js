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
  /* between the curls the wall behind still shows: a small spot that was unsure and has the colour of the wall is a gap,
     not clothes. m: how sure the model was, out: after the clothes were made whole, px: the colours of the photo */
  function gaps(m, out, w, h, px) {
    const N = w * h,
      C = Math.max(12, Math.round(Math.max(w, h) / 28)),
      gw = Math.ceil(w / C),
      gh = Math.ceil(h / C),
      G = [0, 1, 2, 3].map(() => new Float32Array(gw * gh));
    for (let i = 0; i < N; i++) {
      if (m[i] > 5) continue;
      const g = ((((i / w) | 0) / C) | 0) * gw + (((i % w) / C) | 0);
      G[0][g] += px[i * 4];
      G[1][g] += px[i * 4 + 1];
      G[2][g] += px[i * 4 + 2];
      G[3][g]++;
    }
    for (let g = 0; g < gw * gh; g++)
      if (G[3][g] > C) for (let c = 0; c < 3; c++) G[c][g] /= G[3][g];
      else G[3][g] = 0;
    /* where nothing of the wall is seen, its colour comes from the nearest place where it is */
    for (let r = 0; r < gw + gh; r++) {
      let open = 0;
      const add = [];
      for (let y = 0; y < gh; y++)
        for (let x = 0; x < gw; x++) {
          const g = y * gw + x;
          if (G[3][g]) continue;
          const v = [0, 0, 0, 0];
          for (const [a, b] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            const X = x + a,
              Y = y + b,
              q = Y * gw + X;
            if (X < 0 || Y < 0 || X >= gw || Y >= gh || !G[3][q]) continue;
            for (let c = 0; c < 3; c++) v[c] += G[c][q];
            v[3]++;
          }
          if (v[3]) add.push([g, v]);
          else open++;
        }
      for (const [g, v] of add) {
        for (let c = 0; c < 3; c++) G[c][g] = v[c] / v[3];
        G[3][g] = 1;
      }
      if (!open && !add.length) break;
    }
    const like = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      if (m[i] > 225 || out[i] < m[i] + 24) continue;
      const g = ((((i / w) | 0) / C) | 0) * gw + (((i % w) / C) | 0);
      if (!G[3][g]) continue;
      const d = Math.hypot(px[i * 4] - G[0][g], px[i * 4 + 1] - G[1][g], px[i * 4 + 2] - G[2][g]);
      like[i] = Math.max(0, Math.min(1, (62 - d) / 26));
    }
    const seen = new Uint8Array(N),
      st = new Int32Array(N);
    for (let s = 0; s < N; s++) {
      if (seen[s] || !like[s]) continue;
      let sp = 0;
      const part = [];
      st[sp++] = s;
      seen[s] = 1;
      while (sp) {
        const i = st[--sp],
          x = i % w;
        part.push(i);
        for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
          if (j >= 0 && j < N && !seen[j] && like[j]) {
            seen[j] = 1;
            st[sp++] = j;
          }
      }
      /* a large one is a dress in the colour of the wall */
      if (part.length > N * 0.011) continue;
      for (const i of part) out[i] = out[i] * (1 - like[i]) + Math.min(m[i], 255) * 0.55 * like[i];
    }
  }
  /* clothes in the colour of the background come out of the model half transparent: everything well inside the person
     becomes solid, only the outline stays soft. Gaps between arms and body stay open. */
  function solid(m, w, h, T = 14, px = null) {
    const N = w * h,
      seen = new Uint8Array(N),
      stack = new Int32Array(N),
      gap = new Uint8Array(N);
    for (let s = 0; s < N; s++) {
      if (seen[s] || m[s] > T) continue;
      let sp = 0,
        n = 0,
        rim = false;
      const part = [];
      stack[sp++] = s;
      seen[s] = 1;
      while (sp) {
        const i = stack[--sp],
          x = i % w;
        part.push(i);
        n++;
        if (!x || x === w - 1 || i < w || i >= N - w) rim = true;
        for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
          if (j >= 0 && j < N && !seen[j] && m[j] <= T) {
            seen[j] = 1;
            stack[sp++] = j;
          }
      }
      if (rim || n > N * 0.0004) for (const i of part) gap[i] = 1;
    }
    /* the faint fringe that touches a real gap belongs to the outline, a faint patch inside the clothes does not */
    const R = Math.max(3, Math.max(w, h) / 114);
    let edge = [];
    for (let i = 0; i < N; i++) if (gap[i]) edge.push(i);
    for (let k = 0; k < R * 1.5 && edge.length; k++) {
      const next = [];
      for (const i of edge) {
        const x = i % w;
        for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
          if (j >= 0 && j < N && !gap[j] && m[j] <= 90) {
            gap[j] = 1;
            next.push(j);
          }
      }
      edge = next;
    }
    const d = new Float32Array(N).fill(1e6);
    for (let i = 0; i < N; i++) if (gap[i]) d[i] = 0;
    const lo = (i, j, c) => {
      if (d[j] + c < d[i]) d[i] = d[j] + c;
    };
    for (let i = 0; i < N; i++) {
      const x = i % w;
      if (x) lo(i, i - 1, 1);
      if (i >= w) {
        lo(i, i - w, 1);
        if (x) lo(i, i - w - 1, 1.41);
        if (x < w - 1) lo(i, i - w + 1, 1.41);
      }
    }
    for (let i = N - 1; i >= 0; i--) {
      const x = i % w;
      if (x < w - 1) lo(i, i + 1, 1);
      if (i < N - w) {
        lo(i, i + w, 1);
        if (x) lo(i, i + w - 1, 1.41);
        if (x < w - 1) lo(i, i + w + 1, 1.41);
      }
    }
    const out = new Uint8Array(N);
    for (let i = 0; i < N; i++) out[i] = gap[i] ? m[i] : Math.max(m[i], Math.min(255, Math.max(0, ((d[i] - R * 0.6) / R) * 255)));
    if (px) gaps(m, out, w, h, px);
    return out;
  }
  /* a weak photo gets a little help: small ones are enlarged, flat or dark ones get their light back, noise is calmed and soft
     edges are sharpened. Nothing is invented: the face stays the one of the photo. A good photo is left as it is. */
  function better(src, sharp = false) {
    const W = src.naturalWidth || src.width,
      H = src.naturalHeight || src.height,
      big = Math.max(W, H),
      f = !sharp && big < 1000 ? Math.min(2, 1200 / big) : 1,
      c = document.createElement('canvas');
    c.width = Math.round(W * f);
    c.height = Math.round(H * f);
    const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingQuality = 'high';
    x.drawImage(src, 0, 0, c.width, c.height);
    const w = c.width,
      h = c.height,
      N = w * h,
      D = x.getImageData(0, 0, w, h),
      p = D.data,
      Y = new Float32Array(N),
      hist = new Uint32Array(256),
      laps = new Uint32Array(256);
    let n = 0,
      sum = 0,
      lit = 0,
      m = 0;
    for (let i = 0; i < N; i++) {
      Y[i] = p[i * 4] * 0.299 + p[i * 4 + 1] * 0.587 + p[i * 4 + 2] * 0.114;
      if (p[i * 4 + 3] > 200) {
        hist[Y[i] | 0]++;
        n++;
        /* a black wall behind somebody does not make him dark */
        if (Y[i] > 18) {
          sum += Y[i];
          lit++;
        }
      }
    }
    if (n < 400) return { c, f, changed: false };
    for (let y = 1; y < h - 1; y++)
      for (let k = 1; k < w - 1; k++) {
        const i = y * w + k;
        if (p[i * 4 + 3] < 250) continue;
        laps[Math.min(255, Math.abs(4 * Y[i] - Y[i - 1] - Y[i + 1] - Y[i - w] - Y[i + w]) | 0)]++;
        m++;
      }
    const at = (H, T, q) => {
      let s = 0;
      for (let k = 0; k < 256; k++) if ((s += H[k]) >= T * q) return k;
      return 255;
    };
    const lo = at(hist, n, 0.01),
      hi = at(hist, n, 0.996),
      mean = sum / Math.max(1, lit),
      noise = at(laps, m, 0.5),
      crisp = at(laps, m, 0.97),
      black = lo > 20 ? Math.min(20, (lo - 14) * 0.7) : 0,
      gain = hi < 190 && mean < 100 ? Math.min(1.35, 205 / Math.max(60, hi)) : 1,
      gam = mean < 66 && hi < 235 ? 0.9 : 1,
      tiny = big < 620,
      calm = !sharp && (noise > 5 || tiny),
      amt = sharp ? 0 : Math.min(tiny ? 0.3 : 0.38, Math.max(f > 1.05 ? 0.18 : 0, (30 - crisp * f) / 45)),
      changed = sharp || f > 1.05 || black > 1 || gain > 1.03 || gam < 0.985 || calm || amt > 0.12;
    if (!changed) return { c, f, changed };
    /* noise: every point leans on the neighbours that look like it */
    if (calm) {
      for (let pass = 0; pass < 1; pass++) {
        const T = tiny ? 8 : 5 + noise * 1.1,
          o = new Uint8ClampedArray(p),
          Q = Float32Array.from(Y),
          off = [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1];
        for (let y = 1; y < h - 1; y++)
          for (let k = 1; k < w - 1; k++) {
            const i = y * w + k;
            if (o[i * 4 + 3] < 250) continue;
            let r = o[i * 4] * 2,
              g = o[i * 4 + 1] * 2,
              b = o[i * 4 + 2] * 2,
              s = 2;
            for (const d of off) {
              const j = i + d;
              if (Math.abs(Q[j] - Q[i]) < T && o[j * 4 + 3] > 249) {
                r += o[j * 4];
                g += o[j * 4 + 1];
                b += o[j * 4 + 2];
                s++;
              }
            }
            p[i * 4] = r / s;
            p[i * 4 + 1] = g / s;
            p[i * 4 + 2] = b / s;
          }
        for (let i = 0; i < N; i++) Y[i] = p[i * 4] * 0.299 + p[i * 4 + 1] * 0.587 + p[i * 4 + 2] * 0.114;
      }
    }
    if (black > 1 || gain > 1.03 || gam < 0.985) {
      const L = new Uint8ClampedArray(256);
      for (let k = 0; k < 256; k++) {
        const v = Math.min(255, Math.max(0, (k - black) * (255 / (255 - black)) * gain));
        /* the bright end bends instead of burning */
        L[k] = 255 * Math.pow((v > 225 ? 225 + (v - 225) * 0.8 : v) / 255, gam);
      }
      for (let i = 0; i < N * 4; i += 4) {
        p[i] = L[p[i]];
        p[i + 1] = L[p[i + 1]];
        p[i + 2] = L[p[i + 2]];
      }
    }
    if (amt > 0.12) {
      const r = f > 1.3 ? 2 : 1,
        a = new Float32Array(N),
        b = new Float32Array(N);
      for (let i = 0; i < N; i++) Y[i] = p[i * 4] * 0.299 + p[i * 4 + 1] * 0.587 + p[i * 4 + 2] * 0.114;
      for (let y = 0; y < h; y++)
        for (let k = 0; k < w; k++) {
          let s = 0,
            q = 0;
          for (let d = -r; d <= r; d++)
            if (k + d >= 0 && k + d < w) {
              s += Y[y * w + k + d];
              q++;
            }
          a[y * w + k] = s / q;
        }
      for (let y = 0; y < h; y++)
        for (let k = 0; k < w; k++) {
          let s = 0,
            q = 0;
          for (let d = -r; d <= r; d++)
            if (y + d >= 0 && y + d < h) {
              s += a[(y + d) * w + k];
              q++;
            }
          b[y * w + k] = s / q;
        }
      for (let y = r; y < h - r; y++)
        for (let k = r; k < w - r; k++) {
          const i = y * w + k;
          if (
            p[i * 4 + 3] < 250 ||
            p[(i - r) * 4 + 3] < 250 ||
            p[(i + r) * 4 + 3] < 250 ||
            p[(i - r * w) * 4 + 3] < 250 ||
            p[(i + r * w) * 4 + 3] < 250
          )
            continue;
          let v = (Y[i] - b[i]) * amt * 1.5;
          if (Math.abs(v) < 1.2) continue;
          v = Math.max(-26, Math.min(26, v));
          p[i * 4] += v;
          p[i * 4 + 1] += v;
          p[i * 4 + 2] += v;
        }
    }
    x.putImageData(D, 0, 0);
    return { c, f, changed, why: { noise, crisp, lo, hi, mean, amt } };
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
  async function run(img, say = () => {}, hq = null) {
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
    const m = solid(cleanMask((await ask(W, { x: f }, [f.buffer], 180000)).m), n, n, 40, d),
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
    let S = null;
    if (hq)
      try {
        S = (await Sharp.run(img, mc, (v) => say(`Βελτιώνεται η ποιότητα: ${Math.round(v * 100)}%`))).c;
      } catch (e) {
        console.warn('sharp', e);
      }
    const fine = better(S || img, !!S),
      pic = fine.changed ? fine.c : img,
      o = mk(pic.width, pic.height),
      y = o.getContext('2d', { willReadFrequently: true });
    y.drawImage(pic, 0, 0);
    y.globalCompositeOperation = 'destination-in';
    y.imageSmoothingQuality = 'high';
    y.drawImage(mc, 0, 0, o.width, o.height);
    const all = y.getImageData(0, 0, o.width, o.height);
    cleanEdge(all.data, o.width, o.height);
    y.globalCompositeOperation = 'source-over';
    y.putImageData(all, 0, 0);
    return o;
  }
  /* a picture that is already cut: same treatment, on its own transparency */
  function mend(c) {
    const x = c.getContext('2d', { willReadFrequently: true }),
      d = x.getImageData(0, 0, c.width, c.height),
      m = new Uint8Array(c.width * c.height);
    for (let i = 0; i < m.length; i++) m[i] = d.data[i * 4 + 3];
    const s = solid(m, c.width, c.height);
    for (let i = 0; i < m.length; i++) d.data[i * 4 + 3] = s[i];
    x.putImageData(d, 0, 0);
    return c;
  }
  return {
    solid,
    better,
    mend,
    edge: cleanEdge,
    run: (i, s, hq) => {
      const r = q.then(() => run(i, s, hq));
      q = r.catch(() => {});
      return r;
    },
  };
})();
