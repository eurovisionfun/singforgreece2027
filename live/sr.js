/* Sharper photos, on the operator's own computer. A small model that only redraws edges (Real-ESRGAN general x4v3, BSD-3-Clause,
   (c) 2021 Xintao Wang) works on the parts with the person, and its result is held to the photo: shapes and colours stay those of
   the original, only the fine detail gets cleaner. Nobody's face is changed. A photo that is already sharp is left alone. */
const Sharp = (() => {
  const BASE = () =>
      new URL(
        typeof Net !== 'undefined' && Net.CF
          ? 'https://eurovisionfun.github.io/singforgreece2027/'
          : typeof Net !== 'undefined'
            ? '/singforgreece2027/'
            : './',
        location.href,
      ).href,
    SRC = `let s=null;onmessage=async e=>{const d=e.data;try{
  if(d.init){importScripts(d.ort);ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.simd=true;ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':d.wasm,'ort-wasm.wasm':d.wasm};
    s=await ort.InferenceSession.create(new Uint8Array(d.model),{executionProviders:['wasm'],graphOptimizationLevel:'all',enableMemPattern:false});postMessage({ok:1});return;}
  const n=d.n,o=(await s.run({input:new ort.Tensor('float32',d.x,[1,3,n,n])})).output.data,w=n*4,q=n*2,r=new Float32Array(3*q*q);
  for(let c=0;c<3;c++)for(let y=0;y<q;y++)for(let x=0;x<q;x++){const i=c*w*w+(y*w+x)*2;r[c*q*q+y*q+x]=(o[i]+o[i+1]+o[i+w]+o[i+w+1])*63.75;}
  postMessage({r},[r.buffer]);}catch(x){postMessage({err:String(x&&x.message||x)});}};`,
    TILE = 160,
    PAD = 14,
    mk = (w, h) => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w));
      c.height = Math.max(1, Math.round(h));
      return c;
    },
    draw = (src, w, h) => {
      const c = mk(w, h),
        x = c.getContext('2d', { willReadFrequently: true });
      x.imageSmoothingQuality = 'high';
      x.drawImage(src, 0, 0, c.width, c.height);
      return [c, x];
    };
  let pool = null,
    idle = 0,
    line = Promise.resolve();
  const ask = (w, m, tr, ms) =>
    new Promise((ok, no) => {
      const t = setTimeout(() => no(new Error('timeout')), ms);
      w.onmessage = (e) => {
        clearTimeout(t);
        e.data.err ? no(new Error(e.data.err)) : ok(e.data);
      };
      w.onerror = (e) => {
        clearTimeout(t);
        no(new Error(e.message || 'worker'));
      };
      w.postMessage(m, tr || []);
    });
  const close = () => {
    if (pool) pool.forEach((w) => w.terminate());
    pool = null;
  };
  async function open() {
    clearTimeout(idle);
    if (pool) return pool;
    const b = BASE(),
      r = await fetch(b + 'sr.onnx');
    if (!r.ok) throw new Error('model');
    const m = await r.arrayBuffer(),
      phone = /iPhone|iPad|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent)),
      n = phone ? 1 : Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1)),
      url = URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' })),
      L = [];
    try {
      for (let i = 0; i < n; i++) {
        const w = new Worker(url);
        L.push(w);
        await ask(w, { init: 1, ort: b + 'ort.min.js', wasm: b + 'ort-wasm-simd.wasm', model: m.slice(0) }, [], 60000);
      }
    } catch (e) {
      L.forEach((w) => w.terminate());
      throw e;
    }
    return (pool = L);
  }
  /* how much of its size the photo really fills with detail: what is lost when it is made smaller and larger again */
  function detail(src, W, H) {
    const Yof = (x, w, h) => {
        const d = x.getImageData(0, 0, w, h).data,
          y = new Float32Array(w * h);
        for (let i = 0; i < y.length; i++)
          y[i] = d[i * 4 + 3] < 250 ? -999 : d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
        return y;
      },
      [, x] = draw(src, W, H),
      A = Yof(x, W, H),
      at = (k) => {
        const [c] = draw(src, W * k, H * k),
          [, z] = draw(c, W, H),
          B = Yof(z, W, H),
          hist = new Uint32Array(256);
        let n = 0;
        for (let i = 0; i < A.length; i++)
          if (A[i] >= 0 && B[i] >= 0) {
            hist[Math.min(255, Math.abs(A[i] - B[i]) * 4) | 0]++;
            n++;
          }
        let s = 0;
        for (let v = 0; v < 256; v++) if ((s += hist[v]) >= n * 0.985) return v / 4;
        return 64;
      };
    return { half: at(0.5), third: at(0.34), most: at(0.7) };
  }
  function soften(a, w, h) {
    /* gaussian, sigma 2 */
    const k = [0.1995, 0.1761, 0.121, 0.0648, 0.027, 0.0088],
      t = new Float32Array(a.length);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let s = a[y * w + x] * k[0];
        for (let d = 1; d < 6; d++) s += (a[y * w + Math.max(0, x - d)] + a[y * w + Math.min(w - 1, x + d)]) * k[d];
        t[y * w + x] = s;
      }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let s = t[y * w + x] * k[0];
        for (let d = 1; d < 6; d++) s += (t[Math.max(0, y - d) * w + x] + t[Math.min(h - 1, y + d) * w + x]) * k[d];
        a[y * w + x] = s;
      }
    return a;
  }
  /* src: the photo. who: where the person is (anything drawable with transparency), so nothing is spent on the wall */
  async function run(src, who, say) {
    const W = src.naturalWidth || src.width,
      H = src.naturalHeight || src.height,
      big = Math.max(W, H),
      k0 = Math.min(1, 1400 / big),
      D = detail(src, Math.round(W * k0), Math.round(H * k0)),
      /* the size at which the photo still has everything it has */
      real = big * k0 * (D.third < 6 ? 0.42 : D.half < 8 ? 0.58 : D.most < 6 ? 0.78 : 1),
      why = { ...D, big, real: Math.round(real) };
    if (real > 1050) return { c: null, why };
    const f = Math.min(1, Math.max(real, Math.min(big, 320)) / big, 900 / big),
      w = Math.max(24, Math.round(W * f)),
      h = Math.max(24, Math.round(H * f)),
      w2 = w * 2,
      h2 = h * 2,
      [, ax] = draw(src, w, h),
      a = ax.getImageData(0, 0, w, h).data,
      [out, ox] = draw(src, w2, h2),
      O = ox.getImageData(0, 0, w2, h2),
      p = O.data,
      m = who ? draw(who, w, h)[1].getImageData(0, 0, w, h).data : a,
      S = TILE - 2 * PAD,
      jobs = [];
    /* the smaller the person, the fewer dots there are in the face and the more careful the help */
    let top = h,
      low = 0;
    for (let i = 0; i < w * h; i++)
      if (m[i * 4 + 3] > 128) {
        const y = (i / w) | 0;
        if (y < top) top = y;
        if (y > low) low = y;
      }
    const mix = Math.max(0.35, Math.min(0.88, 0.35 + ((low - top - 225) / 150) * 0.6)),
      room = 4 + (mix - 0.35) * 26;
    for (let y = 0; y < h; y += S)
      for (let x = 0; x < w; x += S) {
        let on = false;
        for (let j = Math.max(0, y - 4); j < Math.min(h, y + S + 4) && !on; j += 3)
          for (let i = Math.max(0, x - 4); i < Math.min(w, x + S + 4); i += 3)
            if (m[(j * w + i) * 4 + 3] > 20) {
              on = true;
              break;
            }
        if (on) jobs.push([x, y]);
      }
    const P = await open(),
      R = [0, 1, 2].map(() => new Float32Array(w2 * h2));
    for (let c = 0; c < 3; c++) for (let i = 0; i < w2 * h2; i++) R[c][i] = p[i * 4 + c];
    let done = 0,
      next = 0;
    const T = TILE * 2;
    const hand = async (wk) => {
      while (next < jobs.length) {
        const [X, Y] = jobs[next++],
          x = new Float32Array(3 * TILE * TILE);
        for (let j = 0; j < TILE; j++)
          for (let i = 0; i < TILE; i++) {
            const q = (Math.max(0, Math.min(h - 1, Y - PAD + j)) * w + Math.max(0, Math.min(w - 1, X - PAD + i))) * 4,
              o = j * TILE + i;
            x[o] = a[q] / 255;
            x[o + TILE * TILE] = a[q + 1] / 255;
            x[o + 2 * TILE * TILE] = a[q + 2] / 255;
          }
        const { r } = await ask(wk, { n: TILE, x }, [x.buffer], 90000);
        for (let j = 0; j < S * 2 && Y * 2 + j < h2; j++)
          for (let i = 0; i < S * 2 && X * 2 + i < w2; i++) {
            const o = (Y * 2 + j) * w2 + X * 2 + i,
              q = (j + PAD * 2) * T + i + PAD * 2;
            for (let c = 0; c < 3; c++) R[c][o] = r[c * T * T + q];
          }
        done++;
        if (say) say(done / jobs.length);
      }
    };
    try {
      await Promise.all(P.map(hand));
    } catch (e) {
      close();
      throw e;
    }
    /* whatever is larger than a fine line stays as it was in the photo */
    for (let c = 0; c < 3; c++) {
      const r = R[c],
        lo = new Float32Array(r.length);
      for (let i = 0; i < lo.length; i++) lo[i] = p[i * 4 + c] - r[i];
      soften(lo, w2, h2);
      for (let i = 0; i < lo.length; i++) r[i] = Math.max(-41, Math.min(41, r[i] + lo[i] - p[i * 4 + c]));
    }
    /* and nothing gets lighter or darker than what is right next to it, so no new glint appears in an eye */
    const B = new Uint8ClampedArray(p);
    for (let y = 2; y < h2 - 2; y++)
      for (let x = 2; x < w2 - 2; x++) {
        const i = y * w2 + x;
        if (
          p[i * 4 + 3] < 250 ||
          p[(i - 2) * 4 + 3] < 250 ||
          p[(i + 2) * 4 + 3] < 250 ||
          p[(i - 2 * w2) * 4 + 3] < 250 ||
          p[(i + 2 * w2) * 4 + 3] < 250
        )
          continue;
        for (let c = 0; c < 3; c++) {
          let lo = 255,
            hi = 0;
          for (let j = -2; j < 3; j++)
            for (let k = -2; k < 3; k++) {
              const v = B[(i + j * w2 + k) * 4 + c];
              if (v < lo) lo = v;
              if (v > hi) hi = v;
            }
          p[i * 4 + c] = Math.max(lo - room, Math.min(hi + room, B[i * 4 + c] + R[c][i] * mix));
        }
      }
    ox.putImageData(O, 0, 0);
    idle = setTimeout(close, 20000);
    return { c: out, why: { ...why, mix, tiles: jobs.length } };
  }
  return {
    detail,
    run: (s, w, say) => {
      const r = line.then(() => run(s, w, say));
      line = r.catch(() => {});
      return r;
    },
  };
})();
