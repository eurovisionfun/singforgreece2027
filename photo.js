/* Photos: the same care as on the live page. solid: clothes in the colour of the background stay whole. better: a weak photo gets a little help. */
const Fix = (() => {
  /* clothes in the colour of the background come out of the model half transparent: everything well inside the person
     becomes solid, only the outline stays soft. Gaps between arms and body stay open. */
  function solid(m, w, h, T = 14) {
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
    return out;
  }
  /* a weak photo gets a little help: small ones are enlarged, flat or dark ones get their light back, noise is calmed and soft
     edges are sharpened. Nothing is invented: the face stays the one of the photo. A good photo is left as it is. */
  function better(src) {
    const W = src.naturalWidth || src.width,
      H = src.naturalHeight || src.height,
      big = Math.max(W, H),
      f = big < 1000 ? Math.min(2, 1200 / big) : 1,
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
      calm = noise > 5 || tiny,
      amt = Math.min(tiny ? 0.3 : 0.38, Math.max(f > 1.05 ? 0.18 : 0, (30 - crisp * f) / 45)),
      changed = f > 1.05 || black > 1 || gain > 1.03 || gam < 0.985 || calm || amt > 0.12;
    if (!changed) return { c, f, changed };
    /* noise: every point leans on the neighbours that look like it */
    if (calm) {
      for (let pass = 0; pass < (tiny ? 2 : 1); pass++) {
        const T = tiny ? 13 : 5 + noise * 1.3,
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
  return { solid, better };
})();
