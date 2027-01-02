/* Voice analysis that runs entirely in the browser. No server and no API key.
   VoiceAnalysis.analyze(samples, sampleRate, transcript) returns the result as JSON. */
window.VoiceAnalysis = (() => {
  const clamp = (n, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));
  const FRAME = 0.03;
  const FILLERS = [['um', /\b(um+|umm+|uhm+)\b/g], ['uh', /\b(uh+|er+|erm+)\b/g], ['hmm', /\bhm+\b/g], ['like', /\blike\b/g],
    ['you know', /\byou know\b/g], ['I mean', /\bi mean\b/g], ['actually', /\bactually\b/g], ['basically', /\bbasically\b/g],
    ['sort of / kind of', /\b(sort of|kind of|kinda|sorta)\b/g]];

  const percentile = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
  const spread = (a) => { const m = a.reduce((s, x) => s + x, 0) / a.length; return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length); };

  // Voice pitch of one frame by autocorrelation, or 0 when there is no clear pitch
  function pitch(x, start, size, rate) {
    const min = Math.floor(rate / 400), max = Math.floor(rate / 70);
    if (start + size + max >= x.length) return 0;
    let best = 0, at = 0;
    for (let lag = min; lag <= max; lag++) {
      let ab = 0, aa = 0, bb = 0;
      for (let i = start; i < start + size; i += 2) { ab += x[i] * x[i + lag]; aa += x[i] * x[i]; bb += x[i + lag] * x[i + lag]; }
      const c = ab / (Math.sqrt(aa * bb) || 1);
      if (c > best + 0.01) { best = c; at = lag; }
    }
    return best > 0.6 ? rate / at : 0;
  }

  function measure(x, rate) {
    const size = Math.round(rate * FRAME), db = [];
    let clipped = 0;
    for (let s = 0; s + size <= x.length; s += size) {
      let sum = 0;
      for (let i = s; i < s + size; i++) { sum += x[i] * x[i]; if (Math.abs(x[i]) > 0.98) clipped++; }
      db.push(10 * Math.log10(sum / size + 1e-10));
    }
    const sorted = [...db].sort((a, b) => a - b);
    const noise = percentile(sorted, 0.1) ?? -100, loud = percentile(sorted, 0.92) ?? -100;
    // Speech is what stands clearly above the background
    const gate = Math.max(-55, Math.min(loud - 6, noise + (loud - noise) * 0.4));
    const speech = db.map((v) => v > gate);
    const first = speech.indexOf(true), last = speech.lastIndexOf(true);
    const voiced = db.filter((_, i) => speech[i]);
    let pauses = 0, longPauses = 0, gap = 0;
    for (let i = first; first >= 0 && i <= last; i++) {
      if (!speech[i]) { gap++; continue; }
      if (gap * FRAME >= 0.6) pauses++;
      if (gap * FRAME >= 2) longPauses++;
      gap = 0;
    }
    const pitches = [];
    for (let i = 0; i < db.length; i += 3) {
      if (!speech[i]) continue;
      const hz = pitch(x, i * size, size, rate);
      if (hz) pitches.push(12 * Math.log2(hz / 100)); // semitones
    }
    let tones = 0;
    if (pitches.length > 10) {
      pitches.sort((a, b) => a - b);
      tones = spread(pitches.slice(Math.floor(pitches.length * 0.1), Math.ceil(pitches.length * 0.9)));
    }
    return {
      seconds: x.length / rate,
      spoken: voiced.length * FRAME,
      span: first >= 0 ? (last - first + 1) * FRAME : 0,
      level: voiced.length ? voiced.reduce((s, v) => s + v, 0) / voiced.length : -100,
      background: loud - noise,
      steadiness: voiced.length ? spread(voiced) : 0,
      clipped: clipped / (x.length || 1),
      pauses, longPauses, tones
    };
  }

  function countFillers(text) {
    const t = text.toLowerCase();
    return FILLERS.map(([word, re]) => ({ word, count: (t.match(re) || []).length })).filter((f) => f.count).sort((a, b) => b.count - a.count);
  }

  function tips(m, wpm, fillerRate, clarity) {
    const list = [];
    const add = (weight, text) => list.push({ weight, text });
    if (m.background < 22) add(9, 'Record somewhere quieter, away from fans and traffic, and keep the phone an arm\'s length or closer.');
    if (m.level < -32) add(8, 'Speak a little louder, or move closer to the microphone.');
    if (m.clipped > 0.005) add(8, 'Your voice is distorting. Move slightly away from the microphone.');
    if (wpm && wpm > 170) add(7, `You spoke fast (about ${wpm} words a minute). Pause after each idea and aim for 120 to 160.`);
    if (wpm && wpm < 110) add(7, `Your pace was slow (about ${wpm} words a minute). Practise your main points so they flow, aiming for 120 to 160.`);
    if (fillerRate > 3) add(8, 'Cut filler words: when you feel one coming, close your mouth and pause for a second instead.');
    if (m.longPauses) add(6, 'You had long silences. Note three key points before you start, so you know what comes next.');
    if (m.tones && m.tones < 2) add(6, 'Your voice stayed on one note. Stress the important words and let your pitch rise and fall.');
    if (m.steadiness > 9) add(5, 'Your volume rose and fell a lot. Keep your breath steady to the end of each sentence.');
    if (!m.pauses && m.spoken > 15) add(4, 'Add short pauses between ideas so the listener can follow.');
    add(3, 'Open with your main point in one sentence, then give one example.');
    add(2, 'Look into the camera lens while speaking, as if it were the listener.');
    add(1, clarity >= 75 ? 'Your sound is good. Try a harder topic, or answer without preparing.' : 'Open your mouth a little more and finish the last sound of each word.');
    return list.sort((a, b) => b.weight - a.weight).slice(0, 3).map((t) => t.text);
  }

  /* Returns { error } when there is not enough speech to judge. */
  function analyze(samples, rate, transcript = '') {
    const m = measure(samples, rate);
    if (m.seconds < 5) return { error: 'The clip is too short. Record at least 5 seconds.' };
    if (m.spoken < 2.5 || m.level < -55) return { error: 'We could not hear enough speech. Check the microphone and try again.' };

    const words = (transcript.trim().match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu) || []).length;
    // Too few words for the clip means the speech service missed most of it
    const rate60 = words / m.span * 60;
    const enough = words >= 8 && rate60 >= 40 && rate60 <= 300; // outside this, the words do not match the clip
    const wpm = enough ? Math.round(rate60) : null;
    const fillers = countFillers(transcript);
    const fillerCount = fillers.reduce((s, f) => s + f.count, 0);
    const fillerRate = enough ? fillerCount / words * 100 : 0;

    const noiseScore = clamp((m.background - 10) / 28 * 100);
    const levelScore = clamp(100 - Math.max(0, -28 - m.level) * 5 - Math.max(0, m.level + 10) * 6);
    const clipScore = clamp(100 - m.clipped * 5000);
    const clarity = Math.round(noiseScore * 0.55 + levelScore * 0.3 + clipScore * 0.15);

    const parts = [
      [clamp(100 - Math.max(0, m.steadiness - 5) * 10), 2],                       // steady volume
      [clamp(100 - m.longPauses * 20 - Math.max(0, 0.6 - m.spoken / m.span) * 200), 3], // few long silences
      [levelScore, 2]
    ];
    if (m.tones) parts.push([clamp(40 + m.tones * 20), 1]);                       // lively pitch
    if (wpm) parts.push([clamp(100 - Math.max(0, 120 - wpm) * 1.2 - Math.max(0, wpm - 160) * 1.2), 2]);
    if (enough) parts.push([clamp(100 - fillerRate * 8), 2]);
    const confidence = Math.round(parts.reduce((s, [v, w]) => s + v * w, 0) / parts.reduce((s, [, w]) => s + w, 0));

    return {
      voice_clarity_score: clarity,
      confidence_score: confidence,
      pacing_wpm: wpm,
      filler_words_detected: enough || fillerCount ? { total: fillerCount, list: fillers } : null,
      overall_communication_rating: clamp(Math.round((clarity * 0.45 + confidence * 0.55) / 10), 1, 10),
      actionable_tips: tips(m, wpm, fillerRate, clarity),
      details: { seconds: Math.round(m.seconds), speaking_seconds: Math.round(m.spoken), pauses: m.pauses, long_pauses: m.longPauses, words: enough ? words : null }
    };
  }
  return { analyze, countFillers };
})();
