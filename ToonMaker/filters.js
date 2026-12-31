/* Photo styles, worked out pixel by pixel on the phone. Input and output are RGBA arrays. */
const ToonFilters = (() => {
  const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

  function grayOf(d, n) {
    const g = new Float32Array(n);
    for (let i = 0; i < n; i++) g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
    return g;
  }

  // Running-sum box blur; three passes are close to a Gaussian blur
  function blur(src, w, h, r, passes = 3) {
    let a = Float32Array.from(src), b = new Float32Array(src.length);
    if (r < 1) return a;
    const size = 2 * r + 1;
    for (let p = 0; p < passes; p++) {
      for (let y = 0; y < h; y++) {
        const row = y * w;
        let sum = 0;
        for (let k = -r; k <= r; k++) sum += a[row + Math.min(w - 1, Math.max(0, k))];
        for (let x = 0; x < w; x++) {
          b[row + x] = sum / size;
          sum += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)];
        }
      }
      for (let x = 0; x < w; x++) {
        let sum = 0;
        for (let k = -r; k <= r; k++) sum += b[Math.min(h - 1, Math.max(0, k)) * w + x];
        for (let y = 0; y < h; y++) {
          a[y * w + x] = sum / size;
          sum += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x];
        }
      }
    }
    return a;
  }

  // Smooths flat areas but keeps the borders between different colours (a fast two-pass bilateral filter)
  function smooth(data, w, h, radius, passes) {
    const weight = new Float32Array(766);
    for (let i = 0; i < 766; i++) weight[i] = Math.exp(-(i * i) / (2 * 48 * 48));
    let src = Uint8ClampedArray.from(data), dst = Uint8ClampedArray.from(data);
    const run = (dx, dy) => {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const c = (y * w + x) * 4;
          let r = 0, g = 0, b = 0, total = 0;
          for (let k = -radius; k <= radius; k++) {
            const xx = x + k * dx, yy = y + k * dy;
            if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
            const i = (yy * w + xx) * 4;
            const wt = weight[Math.abs(src[i] - src[c]) + Math.abs(src[i + 1] - src[c + 1]) + Math.abs(src[i + 2] - src[c + 2])];
            r += src[i] * wt; g += src[i + 1] * wt; b += src[i + 2] * wt; total += wt;
          }
          dst[c] = r / total; dst[c + 1] = g / total; dst[c + 2] = b / total;
        }
      }
      [src, dst] = [dst, src];
    };
    for (let p = 0; p < passes; p++) { run(1, 0); run(0, 1); }
    return src;
  }

  // Ink lines where the brightness changes sharply. Returns 0 (ink) to 1 (paper) for every pixel.
  function ink(gray, w, h, amount) {
    const out = new Float32Array(w * h).fill(1);
    if (amount <= 0) return out;
    const unit = Math.max(1, Math.round(Math.max(w, h) / 900));
    const near = blur(gray, w, h, unit, 2), far = blur(gray, w, h, unit * 3, 2);
    const cut = 6.5 - amount * 7;   // more lines = a lower bar
    for (let i = 0; i < out.length; i++) {
      const diff = near[i] - far[i] + cut;
      if (diff < 0) out[i] = 1 - Math.min(1, -diff / 3.5) * Math.min(1, amount * 1.6);
    }
    return out;
  }

  // Changes colour strength, then rounds brightness to a few flat steps
  function flatten(px, i, sat, levels, lift) {
    let r = px[i], g = px[i + 1], b = px[i + 2];
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    r = y + (r - y) * sat; g = y + (g - y) * sat; b = y + (b - y) * sat;
    if (levels) {
      const step = 255 / levels, pos = y / step, base = Math.floor(pos);
      // a short ramp between steps avoids ragged patches
      const target = (base + Math.min(1, Math.max(0, (pos - base - 0.5) * 4 + 0.5))) * step;
      const k = (target + 6) / (y + 6);
      r *= k; g *= k; b *= k;
    }
    return [r + lift, g + lift, b + lift];
  }

  // The same speckle every time, so a picture does not change when it is redrawn
  const speckle = (x, y) => {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295 - 0.5;
  };
  // Gentle S-shaped contrast
  const curve = (v, k) => { const t = clamp(v) / 255; return 255 * (t + k * (t * t * (3 - 2 * t) - t)); };
  // Darker towards the corners
  const corner = (x, y, w, h, k) => 1 - k * Math.max(0, ((x / w - 0.5) ** 2 + (y / h - 0.5) ** 2) * 2 - 0.2);

  /* opts: style, lines (0-1), colour (0-2), soft (1-4). cache keeps the slow steps for reuse. */
  function apply(data, w, h, opts, cache = {}) {
    const n = w * h, out = new Uint8ClampedArray(data.length);
    const { style, lines, colour, soft } = opts;
    const long = Math.max(w, h);
    const gentle = (times) => {
      const key = 'smooth' + times;
      return cache[key] || (cache[key] = smooth(data, w, h, Math.max(2, Math.round(long / 220)), times));
    };
    const put = (i, r, g, b) => { const j = i * 4; out[j] = clamp(r); out[j + 1] = clamp(g); out[j + 2] = clamp(b); out[j + 3] = 255; };

    if (style === 'pencil' || style === 'sketch') {
      // "colour dodge" of the picture with its blurred negative gives pencil strokes
      const s = gentle(soft), gray = grayOf(data, n);
      const soften = blur(gray.map((v) => 255 - v), w, h, Math.max(3, Math.round(long / 120)));
      const edge = ink(gray, w, h, lines);
      for (let i = 0; i < n; i++) {
        let v = Math.min(255, (gray[i] * 256) / (256 - soften[i]));
        v = 255 * Math.pow(v / 255, 1.5 + lines * 3) * (0.35 + 0.65 * edge[i]);
        if (style === 'sketch') { put(i, v, v, v); continue; }
        const [r, g, b] = flatten(s, i * 4, colour * 1.2, 0, 20);
        put(i, (r * v) / 255 + v * 0.08, (g * v) / 255 + v * 0.08, (b * v) / 255 + v * 0.08);
      }
      return out;
    }

    if (style === 'anime') {
      // smooth colours, but keep enough of the real picture for eyes and faces to stay clear
      const s = gentle(Math.max(1, soft - 1)), gray = grayOf(data, n), edge = ink(gray, w, h, lines * 0.55);
      const keep = Math.max(0.2, 0.75 - soft * 0.15);
      const mix = new Uint8ClampedArray(data.length);
      for (let i = 0; i < data.length; i++) mix[i] = s[i] * (1 - keep) + data[i] * keep;
      for (let i = 0; i < n; i++) {
        let [r, g, b] = flatten(mix, i * 4, colour * 1.25, 0, 14);
        r = r * 1.02 + 3; b = b * 1.05 + 5;
        const e = 0.55 + 0.45 * edge[i];
        put(i, r * e + 18 * (1 - e), g * e + 10 * (1 - e), b * e + 14 * (1 - e));
      }
      return out;
    }

    const gray = grayOf(data, n);
    const local = blur(gray, w, h, Math.max(3, Math.round(long / 60)), 2);
    for (let i = 0; i < n; i++) {
      const x = i % w, y = (i / w) | 0, j = i * 4;
      const detail = (gray[i] - local[i]) * (0.1 + lines * 0.7);
      const light = gray[i];
      let r = data[j], g = data[j + 1], b = data[j + 2];
      if (style === 'vivid') {
        const sat = 0.45 + colour * 0.75;
        [r, g, b] = [r, g, b].map((v) => curve(light + (v - light) * sat + detail, 0.3));
      } else if (style === 'mono') {
        const v = curve((0.4 * r + 0.5 * g + 0.1 * b) + detail * 1.3, 0.55) * corner(x, y, w, h, 0.4);
        r = g = b = v;
      } else if (style === 'vintage') {
        const sat = 0.3 + colour * 0.35, fine = speckle(x, y) * 18, dim = corner(x, y, w, h, 0.45);
        [r, g, b] = [r, g, b].map((v) => curve(light + (v - light) * sat + detail * 0.5, 0.15));
        r = (r * 0.9 + 34 + fine) * dim; g = (g * 0.86 + 26 + fine) * dim; b = (b * 0.74 + 30 + fine) * dim;
      }
      put(i, r, g, b);
    }
    return out;
  }
  return { apply };
})();
