// Shared helpers for question generation
function makeRng(seed) {
  let s = seed % 2147483647; if (s <= 0) s += 2147483646;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.pick = (arr) => arr[Math.floor(r() * arr.length)];
  r.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  r.sample = (arr, n) => r.shuffle(arr).slice(0, n);
  r.nz = (a, b) => { let v = 0; while (v === 0) v = r.int(a, b); return v; };
  return r;
}

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function frac(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d); n /= g; d /= g;
  return d === 1 ? String(n) : `${n}/${d}`;
}
const fmt = (x, dp = 2) => {
  if (Number.isInteger(x)) return String(x);
  const v = Math.round(x * 10 ** dp) / 10 ** dp;
  return String(v);
};
const sup = (n) => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || (c === '-' ? '⁻' : c)).join('');
const sub = (n) => String(n).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'['0123456789'.indexOf(c)] || c).join('');
// signed term helper: "+ 3x" / "− 3x"
const sg = (v, t = '', first = false) => {
  if (v === 0) return '';
  const a = Math.abs(v); const coef = (a === 1 && t) ? '' : a;
  if (first) return (v < 0 ? '−' : '') + coef + t;
  return (v < 0 ? ' − ' : ' + ') + coef + t;
};
function poly(coefs) { // [a_n ... a_0] in x
  const n = coefs.length - 1; let out = ''; let first = true;
  coefs.forEach((c, i) => {
    const p = n - i; if (c === 0) return;
    const t = p === 0 ? '' : p === 1 ? 'x' : 'x' + sup(p);
    if (p === 0) out += first ? (c < 0 ? '−' : '') + Math.abs(c) : (c < 0 ? ' − ' : ' + ') + Math.abs(c);
    else out += sg(c, t, first);
    first = false;
  });
  return out || '0';
}

// Build MCQ: correct + distractors -> shuffled 4 choices (or 5)
function mcq(rng, q, correct, distractors, e, extra = {}) {
  const seen = new Set([String(correct)]); const ds = [];
  for (const d of distractors) { const s = String(d); if (!seen.has(s)) { seen.add(s); ds.push(s); } if (ds.length >= (extra.n || 4) - 1) break; }
  if (ds.length < (extra.n || 4) - 1) return null;
  const choices = rng.shuffle([String(correct), ...ds]);
  const o = { q, c: choices, a: choices.indexOf(String(correct)), e };
  if (extra.why) o.w = choices.map((c, i) => i === o.a ? '' : (extra.why[c] || ''));
  if (extra.d) o.d = extra.d; if (extra.src) o.src = extra.src;
  return o;
}
// numeric distractors near the correct value
function numDis(rng, x, opts = {}) {
  const out = []; const dp = opts.dp ?? 2;
  const cands = opts.cands || [];
  for (const c of cands) out.push(c);
  const tries = [x * 2, x / 2, x + (opts.step || 1), x - (opts.step || 1), -x, x * 1.5, x + 2 * (opts.step || 1), x * 10, x / 10, x - 2 * (opts.step || 1)];
  for (const t of rng.shuffle(tries)) out.push(t);
  const isInt = Number.isInteger(x) && !opts.allowFrac;
  return out.filter(v => !(isInt && typeof v === 'number' && !Number.isInteger(v))).map(v => typeof v === 'number' ? fmt(v, dp) : v).filter(v => v !== fmt(x, dp) && v !== 'NaN' && !(opts.pos && parseFloat(v) <= 0));
}
const nums = (x, dp = 2) => fmt(x, dp);

// Fact-based: from true/false statements build "ข้อใดถูกต้อง"/"ข้อใดไม่ถูกต้อง"
const CORR = require('./corrections.json');
function factGen(about, trues, falses) {
  return (rng) => {
    const neg = rng() < 0.4 && trues.length >= 3;
    if (!neg) {
      const t = rng.pick(trues); const fs = rng.sample(falses, 3);
      const why = {}; fs.forEach(f => why[f] = 'ข้อความนี้ผิด — ' + (CORR[f] || 'ขัดกับหลักการของบทนี้'));
      return mcq(rng, `ข้อใด<b>ถูกต้อง</b>เกี่ยวกับ${about}`, t, fs, `ข้อความ “${t}” ถูกต้องตามหลักของบทนี้ ⇒ ส่วนอีกสามตัวเลือกเป็นความเข้าใจผิดที่พบบ่อย (ดูเหตุผลรายตัวเลือกด้านล่าง)`, { why });
    } else {
      const f = rng.pick(falses); const ts = rng.sample(trues, 3);
      const why = {}; ts.forEach(t => why[t] = 'ข้อความนี้ถูกต้อง จึงไม่ใช่คำตอบของคำถาม “ข้อใดไม่ถูกต้อง”');
      return mcq(rng, `ข้อใด<b>ไม่ถูกต้อง</b>เกี่ยวกับ${about}`, f, ts, `ข้อความ “${f}” ไม่ถูกต้อง ⇒ ที่ถูกคือ: ${CORR[f] || '-'}`, { why });
    }
  };
}
// Matching pairs: [key, value] ; template(key) -> question; ask value
function pairGen(pairs, qtpl, opts = {}) {
  return (rng) => {
    const [k, v, ex] = rng.pick(pairs);
    const reverse = opts.reverse && rng() < 0.5;
    const why = {};
    if (!reverse) {
      const ds = rng.shuffle(pairs.filter(p => p[1] !== v).map(p => p[1]));
      pairs.forEach(p => { if (p[1] !== v && !why[p[1]]) why[p[1]] = `“${p[1]}” เป็นคำตอบของ “${p[0]}” ไม่ใช่ของ “${k}”`; });
      return mcq(rng, qtpl(k), v, ds, ex || `${k} → ${v}`, { why });
    } else {
      const ds = rng.shuffle(pairs.filter(p => p[0] !== k).map(p => p[0]));
      pairs.forEach(p => { if (p[0] !== k && !why[p[0]]) why[p[0]] = `“${p[0]}” คือ “${p[1]}” ไม่ใช่ “${v}”`; });
      return mcq(rng, opts.rtpl(v), k, ds, ex || `${v} → ${k}`, { why });
    }
  };
}
// Fixed authored questions: [q, correct, [distractors], explanation, src?]
function fixedGen(list) {
  let i = 0; const order = list.map((_, j) => j);
  return (rng) => {
    if (i >= order.length) return null;
    const [q, a, ds, e, src, d, w] = list[order[i++]];
    const why = w ? Object.fromEntries(ds.map((x, j) => [x, w[j]]).filter(p => p[1])) : undefined;
    return mcq(rng, q, a, ds, e, { src, d, why });
  };
}

module.exports = { makeRng, gcd, frac, fmt, sup, sub, sg, poly, mcq, numDis, nums, factGen, pairGen, fixedGen };
