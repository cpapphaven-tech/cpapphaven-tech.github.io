/* Cartoon effects, worked out pixel by pixel on the phone. Input and output are RGBA arrays. */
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

  const POP = [[38, 17, 84], [214, 40, 111], [255, 159, 28], [255, 240, 180]];

  /* opts: style, lines (0-1), colour (0-2), soft (1-4). cache keeps the slow smoothing step for reuse. */
  function apply(data, w, h, opts, cache = {}) {
    const n = w * h, out = new Uint8ClampedArray(data.length);
    const { style, lines, colour, soft } = opts;
    const radius = Math.max(2, Math.round(Math.max(w, h) / 220));
    const key = 'smooth' + soft;
    if (!cache[key]) cache[key] = smooth(data, w, h, radius, soft);
    const s = cache[key];
    const gray = grayOf(style === 'sketch' || style === 'pencil' ? data : s, n);
    const put = (i, r, g, b) => { const j = i * 4; out[j] = clamp(r); out[j + 1] = clamp(g); out[j + 2] = clamp(b); out[j + 3] = 255; };

    if (style === 'sketch' || style === 'pencil') {
      // "colour dodge" of the picture with its blurred negative gives pencil strokes
      const soften = blur(gray.map((v) => 255 - v), w, h, Math.max(3, Math.round(Math.max(w, h) / 120)));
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

    const edge = ink(gray, w, h, lines);
    const dot = Math.max(5, Math.round(Math.max(w, h) / 150));
    for (let i = 0; i < n; i++) {
      let r, g, b;
      if (style === 'pop') {
        const t = Math.min(3, Math.floor(gray[i] / 64));
        const keep = Math.max(0, 1 - colour * 0.75);
        const c = POP[t];
        [r, g, b] = [c[0] * (1 - keep) + gray[i] * keep, c[1] * (1 - keep) + gray[i] * keep, c[2] * (1 - keep) + gray[i] * keep];
      } else if (style === 'comic') {
        [r, g, b] = flatten(s, i * 4, colour * 1.35, 4, 10);
        if (gray[i] < 115) { // printed dots in the shadows
          const x = i % w, y = (i / w) | 0;
          const u = ((x + y) % dot) - dot / 2, v = ((x - y + h * dot) % dot) - dot / 2;
          if (u * u + v * v < (dot * dot) / 9) { r *= 0.62; g *= 0.62; b *= 0.62; }
        }
      } else if (style === 'anime') {
        [r, g, b] = flatten(s, i * 4, colour * 1.2, 0, 14);
        r = r * 1.04 + 4; b = b * 1.06 + 4;
      } else { // cartoon
        [r, g, b] = flatten(s, i * 4, colour * 1.25, 7, 6);
      }
      const e = style === 'anime' ? 0.4 + 0.6 * edge[i] : edge[i];
      put(i, r * e + 18 * (1 - e), g * e + 10 * (1 - e), b * e + 14 * (1 - e));
    }
    return out;
  }
  return { apply };
})();
