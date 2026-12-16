const { frac, fmt, sup, sg, poly, mcq, numDis, factGen, pairGen, fixedGen, gcd } = require('./common');

const T = [];
const add = (id, name, g, note, gens, q = 20) => T.push({ id, name, g, note, gens, q });

// 1 เซต
add('set', 'เซต', 4, [
  'n(A∪B) = n(A) + n(B) − n(A∩B)',
  'n(A∪B∪C) = ΣnA − Σn(A∩B) + n(A∩B∩C)',
  'เซตที่มีสมาชิก n ตัว มีสับเซตทั้งหมด 2ⁿ เซต และ P(A) มีสมาชิก 2ⁿ ตัว',
  'A − B = A ∩ B′ ; (A∪B)′ = A′∩B′ (กฎของเดอมอร์แกน)'
], [
  (r) => { const a = r.int(20, 45), b = r.int(15, 40), x = r.int(5, Math.min(a, b) - 3), N = a + b - x + r.int(0, 12);
    const ans = N - (a + b - x);
    return mcq(r, `นักเรียนห้องหนึ่งมี ${N} คน ชอบชีวะ ${a} คน ชอบเคมี ${b} คน ชอบทั้งสองวิชา ${x} คน จำนวนนักเรียนที่ไม่ชอบทั้งสองวิชาเท่ากับกี่คน`, ans, numDis(r, ans, { cands: [N - a - b + 2 * x, ans + x, Math.abs(ans - x) + 1] }), `ชอบอย่างน้อยหนึ่งวิชา = ${a} + ${b} − ${x} = ${a + b - x} ⇒ ไม่ชอบเลย = ${N} − ${a + b - x} = ${ans}`); },
  (r) => { const n = r.int(2, 6); const k = r.pick([1, 2]);
    const ans = k === 1 ? 2 ** n : 2 ** (2 ** n);
    const q = k === 1 ? `ถ้า A มีสมาชิก ${n} ตัว จำนวนสับเซตทั้งหมดของ A เท่ากับเท่าใด` : `ถ้า A มีสมาชิก ${n} ตัว จำนวนสมาชิกของ P(P(A)) เท่ากับเท่าใด`;
    if (k === 2 && n > 4) return null;
    return mcq(r, q, ans, [n * 2, n ** 2, 2 ** (n + 1), 2 ** n - 1, 2 ** (n - 1)], k === 1 ? `จำนวนสับเซต = 2ⁿ = 2${sup(n)} = ${ans}` : `n(P(A)) = 2${sup(n)} = ${2 ** n} ⇒ n(P(P(A))) = 2${sup(2 ** n)} = ${ans}`); },
  (r) => { const a = r.int(30, 50), b = r.int(30, 50), c = r.int(25, 45), ab = r.int(10, 18), ac = r.int(8, 16), bc = r.int(8, 16), abc = r.int(3, 7);
    const u = a + b + c - ab - ac - bc + abc;
    return mcq(r, `สำรวจนักเรียน ${u} คน (ทุกคนเลือกอย่างน้อย 1 ชมรม) พบว่าเข้าชมรม A ${a} คน, B ${b} คน, C ${c} คน, A∩B ${ab} คน, A∩C ${ac} คน, B∩C ${bc} คน จำนวนคนที่เข้าทั้งสามชมรมเท่ากับเท่าใด`, abc, numDis(r, abc, { pos: true }), `n(A∪B∪C) = ${a}+${b}+${c}−${ab}−${ac}−${bc}+x = ${u} ⇒ x = ${abc}`, { d: 2 }); },
  (r) => { const U = Array.from({ length: 10 }, (_, i) => i + 1); const A = r.sample(U, r.int(3, 5)).sort((x, y) => x - y); const B = r.sample(U, r.int(3, 5)).sort((x, y) => x - y);
    const op = r.pick(['A−B', 'B−A', 'A∩B′', '(A∪B)′']);
    const inA = (x) => A.includes(x), inB = (x) => B.includes(x);
    const f = { 'A−B': x => inA(x) && !inB(x), 'B−A': x => inB(x) && !inA(x), 'A∩B′': x => inA(x) && !inB(x), '(A∪B)′': x => !inA(x) && !inB(x) }[op];
    const ans = U.filter(f).length;
    return mcq(r, `กำหนด U = {1,2,…,10}, A = {${A}}, B = {${B}} จำนวนสมาชิกของ ${op} เท่ากับเท่าใด`, ans, numDis(r, ans, { cands: [U.filter(x => inA(x) && inB(x)).length, A.length, B.length] }).filter(v => +v >= 0), `${op} = {${U.filter(f)}} มีสมาชิก ${ans} ตัว`); },
  factGen('เซต', ['∅ เป็นสับเซตของทุกเซต', 'A ⊂ A เสมอ', '(A∪B)′ = A′∩B′', 'A − B = A ∩ B′', 'ถ้า A ⊂ B แล้ว A∩B = A', 'ถ้า A ⊂ B แล้ว A∪B = B', '{∅} มีสมาชิก 1 ตัว'],
    ['∅ ∈ ∅', '{∅} = ∅', '(A∩B)′ = A′∩B′', 'A − B = B − A เสมอ', 'n(P(A)) = 2n(A)', 'ถ้า A ⊂ B แล้ว A∪B = A', 'A ∪ A′ = ∅']),
]);

// 2 ตรรกศาสตร์
const ops = { '∧': (p, q) => p && q, '∨': (p, q) => p || q, '→': (p, q) => !p || q, '↔': (p, q) => p === q };
add('logic', 'ตรรกศาสตร์', 4, [
  'p → q เป็นเท็จกรณีเดียว: p จริง q เท็จ',
  'p → q ≡ ~q → ~p ≡ ~p ∨ q',
  '~(p ∧ q) ≡ ~p ∨ ~q ; ~(p → q) ≡ p ∧ ~q',
  '~∀x[P(x)] ≡ ∃x[~P(x)]'
], [
  (r) => { const v = { p: r() < 0.5, q: r() < 0.5, r: r() < 0.5 }; const o1 = r.pick(Object.keys(ops)), o2 = r.pick(Object.keys(ops)); const n1 = r() < 0.4;
    const left = ops[o1](n1 ? !v.p : v.p, v.q); const val = ops[o2](left, v.r);
    const T_ = (b) => b ? 'T' : 'F';
    return mcq(r, `ถ้า p เป็น ${T_(v.p)}, q เป็น ${T_(v.q)}, r เป็น ${T_(v.r)} ค่าความจริงของ (${n1 ? '~p' : 'p'} ${o1} q) ${o2} r คือข้อใด`, val ? 'จริง' : 'เท็จ', [val ? 'เท็จ' : 'จริง', 'สรุปไม่ได้', 'ขึ้นกับค่า r เท่านั้น'], `(${n1 ? '~p' : 'p'} ${o1} q) = ${T_(left)} ⇒ ${T_(left)} ${o2} ${T_(v.r)} = ${T_(val)}`); },
  pairGen([
    ['p → q', '~q → ~p'], ['~(p ∧ q)', '~p ∨ ~q'], ['~(p ∨ q)', '~p ∧ ~q'], ['~(p → q)', 'p ∧ ~q'], ['p ↔ q', '(p → q) ∧ (q → p)'], ['p ∨ (q ∧ r)', '(p ∨ q) ∧ (p ∨ r)'], ['(p ∧ q) → r', 'p → (q → r)'], ['~∀x[P(x)]', '∃x[~P(x)]'], ['~∃x[P(x)]', '∀x[~P(x)]'],
  ], (k) => `ข้อใดสมมูลกับ ${k}`),
  (r) => { const forms = [['p → (q → p)', true], ['(p ∧ q) → p', true], ['p ∨ ~p', true], ['(p → q) ↔ (~q → ~p)', true], ['[(p → q) ∧ p] → q', true], ['(p → q) → (q → p)', false], ['p → (p ∧ q)', false], ['(p ∨ q) → p', false], ['[(p → q) ∧ q] → p', false], ['p ∧ ~p', false]];
    const t = r.pick(forms.filter(f => f[1])); const fs = r.sample(forms.filter(f => !f[1]), 3);
    return mcq(r, 'ข้อใดเป็นสัจนิรันดร์ (tautology)', t[0], fs.map(f => f[0]), `${t[0]} เป็นจริงทุกกรณี ตรวจด้วยการสมมติให้เป็นเท็จแล้วเกิดข้อขัดแย้ง`, { d: 2 }); },
  (r) => { const items = [['∀x[x² ≥ 0] เมื่อ U = ℝ', 'จริง'], ['∃x[x² = −1] เมื่อ U = ℝ', 'เท็จ'], ['∀x[x + 0 = x] เมื่อ U = ℝ', 'จริง'], ['∀x[x > 0 → x² > x] เมื่อ U = ℝ', 'เท็จ'], ['∃x[x² − 5x + 6 = 0] เมื่อ U = ℕ', 'จริง'], ['∀x∃y[x + y = 0] เมื่อ U = ℤ', 'จริง'], ['∃y∀x[x + y = x] เมื่อ U = ℝ', 'จริง'], ['∀x[|x| = x] เมื่อ U = ℝ', 'เท็จ'], ['∃x[2x = 1] เมื่อ U = ℤ', 'เท็จ'], ['∀x∀y[xy = yx] เมื่อ U = ℝ', 'จริง']];
    const [s, v] = r.pick(items); return mcq(r, `ค่าความจริงของประโยค ${s} คือข้อใด`, v, [v === 'จริง' ? 'เท็จ' : 'จริง', 'ไม่เป็นประพจน์', 'สรุปไม่ได้'], `ตรวจสอบสมาชิกในเอกภพสัมพัทธ์ ⇒ ${v}`); },
]);

// 3 จำนวนจริง
add('real', 'จำนวนจริง อสมการ ค่าสัมบูรณ์', 4, [
  '|x − a| < b ⇔ a − b < x < a + b',
  '|x − a| > b ⇔ x < a − b หรือ x > a + b',
  'ax² + bx + c = 0 : ผลบวกราก = −b/a, ผลคูณราก = c/a',
  'อสมการพหุนามใช้เส้นจำนวนแบ่งช่วงเครื่องหมาย'
], [
  (r) => { const a = r.int(-5, 5), b = r.int(1, 7); const lt = r() < 0.5;
    const ans = lt ? `(${a - b}, ${a + b})` : `(−∞, ${a - b}] ∪ [${a + b}, ∞)`;
    const ds = lt ? [`[${a - b}, ${a + b}]`, `(${-a - b}, ${-a + b})`, `(−∞, ${a - b}) ∪ (${a + b}, ∞)`, `(${a}, ${a + b})`] : [`(${a - b}, ${a + b})`, `[${a - b}, ${a + b}]`, `(−∞, ${-a - b}] ∪ [${-a + b}, ∞)`];
    return mcq(r, `เซตคำตอบของอสมการ |x ${a >= 0 ? '−' : '+'} ${Math.abs(a)}| ${lt ? '<' : '≥'} ${b} คือข้อใด`, ans, ds, lt ? `${a} − ${b} < x < ${a} + ${b}` : `x ≤ ${a - b} หรือ x ≥ ${a + b}`); },
  (r) => { const p = r.int(-6, 6), q = r.int(-6, 6); if (p === q) return null; const lo = Math.min(p, q), hi = Math.max(p, q); const less = r() < 0.5;
    const ans = less ? `(${lo}, ${hi})` : `(−∞, ${lo}) ∪ (${hi}, ∞)`;
    return mcq(r, `เซตคำตอบของอสมการ ${poly([1, -(p + q), p * q])} ${less ? '<' : '>'} 0 คือข้อใด`, ans, [less ? `(−∞, ${lo}) ∪ (${hi}, ∞)` : `(${lo}, ${hi})`, `(${-hi}, ${-lo})`, `[${lo}, ${hi}]`, `(−∞, ${-hi}) ∪ (${-lo}, ∞)`], `แยกตัวประกอบ (x − ${p})(x − ${q}) แล้วพิจารณาเครื่องหมายบนเส้นจำนวน`); },
  (r) => { const a = r.nz(1, 4), b = r.int(-12, 12), c = r.int(-12, 12); if (b * b - 4 * a * c < 0) return null; const k = r.pick(['sum', 'prod', 'sq']);
    let ans, ex; if (k === 'sum') { ans = frac(-b, a); ex = `ผลบวกราก = −b/a = ${ans}`; } else if (k === 'prod') { ans = frac(c, a); ex = `ผลคูณราก = c/a = ${ans}`; } else { ans = frac(b * b - 2 * a * c, a * a); ex = `α²+β² = (α+β)² − 2αβ = ${frac(b * b, a * a)} − ${frac(2 * c, a)} = ${ans}`; }
    const q = { sum: 'ผลบวกของรากทั้งสอง', prod: 'ผลคูณของรากทั้งสอง', sq: 'α² + β² (เมื่อ α, β เป็นราก)' }[k];
    return mcq(r, `กำหนดสมการ ${poly([a, b, c])} = 0 จงหา${q}`, ans, [frac(b, a), frac(-c, a), frac(b * b + 2 * a * c, a * a), frac(c, -a), frac(-b, 2 * a), frac(b * b, a * a)], ex); },
  (r) => { const r1 = r.int(-4, 4), r2 = r.int(-4, 4), r3 = r.int(-4, 4); const co = [1, -(r1 + r2 + r3), r1 * r2 + r1 * r3 + r2 * r3, -r1 * r2 * r3];
    const ans = r1 + r2 + r3;
    return mcq(r, `ผลบวกของรากทั้งหมด (นับซ้ำ) ของสมการ ${poly(co)} = 0 เท่ากับเท่าใด`, ans, numDis(r, ans, { cands: [-ans, r1 * r2 * r3, ans + 1] }), `ใช้ทฤษฎีบทตัวประกอบ รากคือ ${r1}, ${r2}, ${r3} ⇒ ผลบวก = ${ans}`, { d: 2 }); },
  factGen('สมบัติของจำนวนจริง', ['√2 เป็นจำนวนอตรรกยะ', 'ผลบวกของจำนวนตรรกยะสองจำนวนเป็นจำนวนตรรกยะเสมอ', '|ab| = |a||b|', '|a + b| ≤ |a| + |b|', '0.999… = 1', 'ถ้า a < b และ c < 0 แล้ว ac > bc'],
    ['ผลบวกของจำนวนอตรรกยะสองจำนวนเป็นอตรรกยะเสมอ', '|a + b| = |a| + |b| เสมอ', 'π = 22/7', '√(x²) = x สำหรับทุก x ∈ ℝ', 'ถ้า a < b แล้ว a² < b² เสมอ', '0 เป็นจำนวนนับ']),
]);

// 4 ความสัมพันธ์และฟังก์ชัน
add('func', 'ความสัมพันธ์และฟังก์ชัน', 4, [
  '(f∘g)(x) = f(g(x))',
  'f⁻¹ หาโดยสลับ x, y แล้วแก้หา y',
  'โดเมนของ √(g(x)) คือ g(x) ≥ 0 ; ของ 1/g(x) คือ g(x) ≠ 0',
  'ฟังก์ชันกำลังสอง y = a(x−h)² + k มีจุดยอด (h, k)'
], [
  (r) => { const a = r.nz(-4, 4), b = r.int(-6, 6), c = r.nz(-3, 3), d = r.int(-5, 5), k = r.int(-3, 4); const g = c * k + d; const ans = a * g + b; const rev = r() < 0.5;
    const fg = rev ? c * (a * k + b) + d : ans;
    return mcq(r, `กำหนด f(x) = ${poly([a, b])} และ g(x) = ${poly([c, d])} ค่าของ (${rev ? 'g∘f' : 'f∘g'})(${k}) เท่ากับเท่าใด`, fg, numDis(r, fg, { cands: [rev ? ans : c * (a * k + b) + d, a * k + b + c * k + d] }), rev ? `f(${k}) = ${a * k + b} ⇒ g(${a * k + b}) = ${fg}` : `g(${k}) = ${g} ⇒ f(${g}) = ${ans}`); },
  (r) => { const a = r.nz(-5, 5), b = r.int(-9, 9), k = r.int(-10, 10); const ans = frac(k - b, a);
    return mcq(r, `ถ้า f(x) = ${poly([a, b])} แล้ว f⁻¹(${k}) เท่ากับเท่าใด`, ans, [String(a * k + b), frac(k + b, a), frac(b - k, a), frac(k, a), frac(a, k - b)], `f⁻¹(x) = (x ${b >= 0 ? '−' : '+'} ${Math.abs(b)})/${a} ⇒ f⁻¹(${k}) = ${ans}`); },
  (r) => { const h = r.int(-5, 5), k = r.int(-6, 6), a = r.nz(-3, 3); const co = [a, -2 * a * h, a * h * h + k]; const ask = r.pick(['vertex', 'ext']);
    if (ask === 'vertex') return mcq(r, `จุดยอดของพาราโบลา y = ${poly(co)} คือข้อใด`, `(${h}, ${k})`, [`(${-h}, ${k})`, `(${h}, ${-k})`, `(${k}, ${h})`, `(${-h}, ${-k})`], `จัดรูป y = ${a}(x ${h >= 0 ? '−' : '+'} ${Math.abs(h)})² ${k >= 0 ? '+' : '−'} ${Math.abs(k)}`);
    return mcq(r, `ค่า${a > 0 ? 'ต่ำสุด' : 'สูงสุด'}ของฟังก์ชัน f(x) = ${poly(co)} เท่ากับเท่าใด`, k, numDis(r, k, { cands: [h, -k, co[2]] }), `จุดยอด (${h}, ${k}) a ${a > 0 ? '> 0 หงาย' : '< 0 คว่ำ'} ⇒ ค่า${a > 0 ? 'ต่ำสุด' : 'สูงสุด'} = ${k}`); },
  (r) => { const a = r.int(1, 9), b = r.int(-9, -1); const k = r.pick(['sqrt', 'frac', 'both']);
    if (k === 'sqrt') return mcq(r, `โดเมนของ f(x) = √(${a} − x) คือข้อใด`, `(−∞, ${a}]`, [`[${a}, ∞)`, `(−∞, ${a})`, `(${-a}, ∞)`, `ℝ`], `${a} − x ≥ 0 ⇒ x ≤ ${a}`);
    if (k === 'frac') return mcq(r, `โดเมนของ f(x) = 1/(x² − ${a * a}) คือข้อใด`, `ℝ − {${-a}, ${a}}`, [`ℝ − {${a}}`, `(${-a}, ${a})`, `ℝ`, `ℝ − {0}`], `x² − ${a * a} ≠ 0 ⇒ x ≠ ±${a}`);
    return mcq(r, `โดเมนของ f(x) = √(x ${b < 0 ? '+' : '−'} ${Math.abs(b)}) / (x − ${a}) คือข้อใด`, `[${b}, ∞) − {${a}}`, [`[${b}, ∞)`, `(${b}, ∞) − {${a}}`, `[${-b}, ∞) − {${a}}`, `(−∞, ${b}]`], `x − (${b}) ≥ 0 และ x ≠ ${a}`); },
]);

// 5 เอกซ์โพเนนเชียลและลอการิทึม
add('explog', 'ฟังก์ชันเอกซ์โพเนนเชียลและลอการิทึม', 4, [
  'logₐ(MN) = logₐM + logₐN ; logₐ(Mᵏ) = k·logₐM',
  'logₐb = log b / log a (เปลี่ยนฐาน)',
  'aˣ = aʸ ⇔ x = y (a > 0, a ≠ 1)',
  'log 2 ≈ 0.3010 , log 3 ≈ 0.4771'
], [
  (r) => { const b = r.pick([2, 3, 5]); const n = r.int(2, b === 2 ? 7 : 4); const m = r.nz(-3, 3); const val = b ** n;
    const ans = n - m;
    return mcq(r, `ถ้า ${b}^(x ${m > 0 ? '+' : '−'} ${Math.abs(m)}) = ${val} แล้ว x เท่ากับเท่าใด`, ans, numDis(r, ans, { cands: [n + m, n, val / b] }), `${val} = ${b}${sup(n)} ⇒ x ${m > 0 ? '+' : '−'} ${Math.abs(m)} = ${n} ⇒ x = ${ans}`); },
  (r) => { const a = r.pick([2, 3]), p = r.int(2, 6), b = r.pick([2, 3, 5]), q = r.int(1, 4); const ans = p + q;
    return mcq(r, `ค่าของ log${'₂₃₅'[[2, 3, 5].indexOf(a)]} ${a ** p} + log${'₂₃₅'[[2, 3, 5].indexOf(b)]} ${b ** q} เท่ากับเท่าใด`, ans, numDis(r, ans, { cands: [p * q, p - q, a ** p + b ** q] }), `= ${p} + ${q} = ${ans}`); },
  (r) => { const x = r.pick([6, 12, 18, 24, 36, 48, 72, 8, 9, 27, 16]); let n2 = 0, n3 = 0, t = x; while (t % 2 === 0) { n2++; t /= 2; } while (t % 3 === 0) { n3++; t /= 3; } const v = +(n2 * 0.3010 + n3 * 0.4771).toFixed(4);
    return mcq(r, `กำหนด log 2 = 0.3010 และ log 3 = 0.4771 ค่าของ log ${x} เท่ากับเท่าใด`, v.toFixed(4), [(v + 0.3010).toFixed(4), (v - 0.1761).toFixed(4), (n3 * 0.3010 + n2 * 0.4771).toFixed(4), (v + 0.4771).toFixed(4)], `${x} = 2${sup(n2)}·3${sup(n3)} ⇒ log ${x} = ${n2}(0.3010) + ${n3}(0.4771) = ${v.toFixed(4)}`); },
  (r) => { const P = r.pick([1000, 2000, 5000, 10000]); const t = r.pick([2, 3]); const ans = P * 2 ** t;
    return mcq(r, `แบคทีเรียชนิดหนึ่งเพิ่มจำนวนเป็น 2 เท่าทุก 20 นาที เริ่มต้นมี ${P} เซลล์ เมื่อเวลาผ่านไป ${t * 20} นาที จะมีกี่เซลล์`, ans, [P * 2 * t, P * t, P * 2 ** (t + 1), P * 3 ** t], `N = N₀·2^(t/20) = ${P}·2${sup(t)} = ${ans}`, { src: 'แนว TPAT1 / IJSO' }); },
  (r) => { const a = r.pick([2, 3]); const k = r.int(1, 3); const t = a ** k; const L = a === 2 ? '₂' : '₃';
    return mcq(r, `คำตอบของสมการ log${L}x + log${L}(x − ${t - 1}) = ${k} คือข้อใด`, String(t), ['−1', String(t - 1), String(t + 1), String(2 * t), `${t} และ −1`], `x(x − ${t - 1}) = ${a}${sup(k)} = ${t} ⇒ (x − ${t})(x + 1) = 0 ⇒ x = ${t} (x = −1 ทำให้ log ไม่นิยาม)`, { d: 2 }); },
]);

// 6 เรขาคณิตวิเคราะห์
add('conic', 'เรขาคณิตวิเคราะห์และภาคตัดกรวย', 4, [
  'ระยะทาง d = √((x₂−x₁)² + (y₂−y₁)²)',
  'วงกลม (x−h)² + (y−k)² = r²',
  'พาราโบลา y² = 4px โฟกัส (p, 0) ; x² = 4py โฟกัส (0, p)',
  'วงรี x²/a² + y²/b² = 1 (a > b) : c² = a² − b²'
], [
  (r) => { const trip = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]]); const x1 = r.int(-5, 5), y1 = r.int(-5, 5); const sx = r.pick([1, -1]), sy = r.pick([1, -1]);
    return mcq(r, `ระยะห่างระหว่างจุด (${x1}, ${y1}) กับ (${x1 + sx * trip[0]}, ${y1 + sy * trip[1]}) เท่ากับเท่าใด`, trip[2], [trip[0] + trip[1], trip[2] + 1, trip[1], trip[2] ** 2], `√(${trip[0]}² + ${trip[1]}²) = ${trip[2]}`); },
  (r) => { const h = r.int(-6, 6), k = r.int(-6, 6), rr = r.int(1, 7); const D = -2 * h, E = -2 * k, F = h * h + k * k - rr * rr; const ask = r() < 0.5;
    const eq = `x² + y²${sg(D, 'x')}${sg(E, 'y')}${F ? (F < 0 ? ' − ' : ' + ') + Math.abs(F) : ''} = 0`;
    if (ask) return mcq(r, `จุดศูนย์กลางของวงกลม ${eq} คือข้อใด`, `(${h}, ${k})`, [`(${-h}, ${-k})`, `(${D}, ${E})`, `(${k}, ${h})`, `(${h}, ${-k})`], `จุดศูนย์กลาง = (−D/2, −E/2) = (${h}, ${k})`);
    return mcq(r, `รัศมีของวงกลม ${eq} เท่ากับเท่าใด`, rr, [rr * rr, rr + 1, Math.abs(F) || rr + 2, 2 * rr], `r² = h² + k² − F = ${h * h} + ${k * k} − (${F}) = ${rr * rr} ⇒ r = ${rr}`); },
  (r) => { const p = r.nz(-4, 4); const ax = r() < 0.5; const c = 4 * p;
    return mcq(r, `โฟกัสของพาราโบลา ${ax ? 'y²' : 'x²'} = ${c}${ax ? 'x' : 'y'} คือข้อใด`, ax ? `(${p}, 0)` : `(0, ${p})`, ax ? [`(0, ${p})`, `(${c}, 0)`, `(${-p}, 0)`, `(${2 * p}, 0)`] : [`(${p}, 0)`, `(0, ${c})`, `(0, ${-p})`, `(0, ${2 * p})`], `4p = ${c} ⇒ p = ${p}`); },
  (r) => { const [b, c, a] = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [4, 3, 5], [12, 5, 13]]); const ask = r.pick(['f', 'len']);
    if (ask === 'f') return mcq(r, `วงรี x²/${a * a} + y²/${b * b} = 1 มีโฟกัสที่จุดใด`, `(±${c}, 0)`, [`(0, ±${c})`, `(±${a}, 0)`, `(±${b}, 0)`, `(±${a + b}, 0)`], `c² = a² − b² = ${a * a} − ${b * b} = ${c * c}`);
    return mcq(r, `ความยาวแกนเอกของวงรี x²/${a * a} + y²/${b * b} = 1 เท่ากับเท่าใด`, 2 * a, [a, 2 * b, 2 * c, a * a], `แกนเอกยาว 2a = ${2 * a}`); },
  (r) => { const x1 = r.int(-5, 5), y1 = r.int(-5, 5), m = r.nz(-4, 4); const b = y1 - m * x1;
    return mcq(r, `สมการเส้นตรงที่ผ่านจุด (${x1}, ${y1}) และมีความชัน ${m} คือข้อใด`, `y = ${poly([m, b])}`, [`y = ${poly([m, -b])}`, `y = ${poly([-m, b])}`, `y = ${poly([m, y1 + m * x1])}`, `y = ${poly([b, m])}`], `y − ${y1} = ${m}(x − ${x1}) ⇒ y = ${poly([m, b])}`); },
]);

// 7 ตรีโกณมิติ
const trigV = { 0: [0, 1], 30: ['1/2', '√3/2'], 45: ['√2/2', '√2/2'], 60: ['√3/2', '1/2'], 90: [1, 0] };
add('trig', 'ฟังก์ชันตรีโกณมิติ', 5, [
  'sin²θ + cos²θ = 1',
  'sin 2θ = 2 sinθ cosθ ; cos 2θ = cos²θ − sin²θ',
  'กฎของโคไซน์ c² = a² + b² − 2ab cos C',
  'คาบของ sin(kx), cos(kx) = 2π/|k| ; tan(kx) = π/|k|'
], [
  (r) => { const ang = r.pick([30, 45, 60]); const f = r.pick(['sin', 'cos']); const quad = r.pick([1, 2, 3, 4]); const deg = [ang, 180 - ang, 180 + ang, 360 - ang][quad - 1];
    const base = trigV[ang][f === 'sin' ? 0 : 1]; const sign = f === 'sin' ? (quad <= 2 ? 1 : -1) : (quad === 1 || quad === 4 ? 1 : -1);
    const ans = (sign < 0 ? '−' : '') + base;
    return mcq(r, `ค่าของ ${f} ${deg}° เท่ากับเท่าใด`, ans, [(sign < 0 ? '' : '−') + base, trigV[ang][f === 'sin' ? 1 : 0] + '', '−' + trigV[ang][f === 'sin' ? 1 : 0], '1'], `มุมอ้างอิง ${ang}° อยู่ควอดรันต์ ${quad} ⇒ ${ans}`); },
  (r) => { const [o, a, h] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]); const ask = r.pick(['cos', 'tan', 'sin2']);
    let ans, ex; if (ask === 'cos') { ans = `${a}/${h}`; ex = `cosθ = √(1 − sin²θ) = ${a}/${h}`; } else if (ask === 'tan') { ans = `${o}/${a}`; ex = `tanθ = sinθ/cosθ = ${o}/${a}`; } else { ans = frac(2 * o * a, h * h); ex = `sin2θ = 2(${o}/${h})(${a}/${h}) = ${ans}`; }
    return mcq(r, `ถ้า sinθ = ${o}/${h} และ 0 < θ < 90° แล้ว ${ask === 'sin2' ? 'sin 2θ' : ask + 'θ'} เท่ากับเท่าใด`, ans, [`${a}/${o}`, `${h}/${a}`, `${o}/${a}`, `${a}/${h}`, frac(2 * o, h), frac(o * a, h * h)], ex); },
  (r) => { const k = r.int(2, 6); const f = r.pick(['sin', 'cos', 'tan']); const ans = f === 'tan' ? (k === 1 ? 'π' : `π/${k}`) : (frac(2, k) === '1' ? 'π' : `${frac(2, k).replace('/', 'π/')}`.replace(/^1π/, 'π'));
    const fix = (s) => s.includes('π') ? s : s + 'π';
    return mcq(r, `คาบของฟังก์ชัน y = ${f}(${k}x) เท่ากับเท่าใด`, fix(ans), [`${k}π`, `2π`, `π/${2 * k}`, f === 'tan' ? fix(frac(2, k).replace('/', 'π/')) : `π/${k * 2 + 1}`], `คาบ = ${f === 'tan' ? 'π' : '2π'}/${k}`); },
  (r) => { const a = r.int(3, 9), b = r.int(3, 9); const C = r.pick([60, 120, 90]); const c2 = a * a + b * b - (C === 60 ? a * b : C === 120 ? -a * b : 0);
    return mcq(r, `สามเหลี่ยม ABC มี a = ${a}, b = ${b} และมุม C = ${C}° ค่า c² เท่ากับเท่าใด`, c2, [a * a + b * b, a * a + b * b + (C === 60 ? a * b : -a * b) || a * b, (a + b) ** 2, c2 + 2 * a * b], `c² = a² + b² − 2ab cos C = ${a * a} + ${b * b} − 2(${a})(${b})(${C === 60 ? '1/2' : C === 120 ? '−1/2' : 0}) = ${c2}`); },
  factGen('ฟังก์ชันตรีโกณมิติ', ['sin(−θ) = −sinθ', 'cos(−θ) = cosθ', '1 + tan²θ = sec²θ', 'sin(90° − θ) = cosθ', 'cos 2θ = 1 − 2sin²θ', 'tan 45° = 1'],
    ['sin(A + B) = sinA + sinB', 'cos 2θ = 2cosθ', 'sin²θ − cos²θ = 1', 'tan(−θ) = tanθ', 'sin 60° = 1/2', 'cos 0° = 0']),
]);

// 8 เมทริกซ์
add('matrix', 'เมทริกซ์', 5, [
  'det[[a,b],[c,d]] = ad − bc',
  'det(AB) = det A · det B ; det(Aᵀ) = det A',
  'ถ้า A เป็น n×n แล้ว det(kA) = kⁿ det A',
  'A⁻¹ มีได้เมื่อ det A ≠ 0 ; det(A⁻¹) = 1/det A'
], [
  (r) => { const [a, b, c, d] = [r.int(-6, 6), r.int(-6, 6), r.int(-6, 6), r.int(-6, 6)]; const ans = a * d - b * c;
    return mcq(r, `det [[${a}, ${b}], [${c}, ${d}]] เท่ากับเท่าใด`, ans, numDis(r, ans, { cands: [a * d + b * c, a * c - b * d, b * c - a * d] }), `ad − bc = (${a})(${d}) − (${b})(${c}) = ${ans}`); },
  (r) => { const n = r.pick([2, 3]), k = r.pick([2, 3, -2]), d = r.nz(-5, 5); const ans = k ** n * d;
    return mcq(r, `ถ้า A เป็นเมทริกซ์มิติ ${n}×${n} และ det A = ${d} แล้ว det(${k}A) เท่ากับเท่าใด`, ans, numDis(r, ans, { cands: [k * d, k * n * d, k ** (n + 1) * d] }), `det(kA) = kⁿ det A = (${k})${sup(n)}(${d}) = ${ans}`); },
  (r) => { const da = r.nz(-4, 4), db = r.nz(-4, 4); const t = r.pick(['AB', 'A⁻¹B', 'AᵀB²']); const val = t === 'AB' ? String(da * db) : t === 'A⁻¹B' ? frac(db, da) : String(da * db * db);
    return mcq(r, `ถ้า A, B เป็นเมทริกซ์จัตุรัสมิติเดียวกัน det A = ${da}, det B = ${db} แล้ว det(${t}) เท่ากับเท่าใด`, val, [String(da + db), frac(da, db), String(da * db * 2), String(-da * db), String(da * da * db)], `ใช้ det(XY) = det X det Y, det(Aᵀ) = det A, det(A⁻¹) = 1/det A`); },
  (r) => { const m = [[r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)]];
    const det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    return mcq(r, `det [[${m[0]}], [${m[1]}], [${m[2]}]] เท่ากับเท่าใด`.replace(/,/g, ', '), det, numDis(r, det, { cands: [-det, det + 2, det - 3] }), `กระจายโคแฟกเตอร์ตามแถวที่ 1 ได้ ${det}`, { d: 2 }); },
  (r) => { const a = r.int(1, 5), b = r.int(1, 5), c = r.int(1, 5); const x = (a * c) / b; if (!Number.isInteger(x)) return null;
    return mcq(r, `ค่า x ที่ทำให้เมทริกซ์ [[${a}, ${b}], [x, ${c}]] ไม่มีตัวผกผันเท่ากับเท่าใด`, x, numDis(r, x, { cands: [b * c / a, a * b / c, -x] }), `det = ${a}(${c}) − ${b}x = 0 ⇒ x = ${x}`); },
]);

// 9 เวกเตอร์
add('vector', 'เวกเตอร์ในสามมิติ', 5, [
  '|u| = √(a² + b² + c²)',
  'u·v = |u||v|cosθ = a₁a₂ + b₁b₂ + c₁c₂',
  'u ⊥ v ⇔ u·v = 0',
  '|u × v| = พื้นที่สี่เหลี่ยมด้านขนานที่ u, v เป็นด้านประชิด'
], [
  (r) => { const q = r.pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11], [4, 4, 7, 9], [2, 10, 11, 15]]); const p = r.shuffle(q.slice(0, 3)).map(v => v * r.pick([1, -1]));
    return mcq(r, `ขนาดของเวกเตอร์ ${p[0]}i ${p[1] < 0 ? '−' : '+'} ${Math.abs(p[1])}j ${p[2] < 0 ? '−' : '+'} ${Math.abs(p[2])}k เท่ากับเท่าใด`, q[3], [q[0] + q[1] + q[2], q[3] ** 2, q[3] + 1, q[3] - 1], `√(${q[0] ** 2} + ${q[1] ** 2} + ${q[2] ** 2}) = ${q[3]}`); },
  (r) => { const u = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)], v = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)]; const ans = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    return mcq(r, `กำหนด u = (${u}) และ v = (${v}) ค่าของ u·v เท่ากับเท่าใด`.replace(/,/g, ', '), ans, numDis(r, ans, { cands: [u[0] * v[0], ans + 4, -ans] }), `${u[0]}(${v[0]}) + ${u[1]}(${v[1]}) + ${u[2]}(${v[2]}) = ${ans}`); },
  (r) => { const a = r.nz(-4, 4), b = r.nz(-4, 4), c = r.nz(-3, 3), d = r.nz(-4, 4); const x = -(a * c + b * d) / 1; // u=(a,b,1) v=(c,d,x)
    return mcq(r, `ค่า x ที่ทำให้ u = (${a}, ${b}, 1) ตั้งฉากกับ v = (${c}, ${d}, x) เท่ากับเท่าใด`, x, numDis(r, x, { cands: [-x, a * c - b * d] }), `u·v = ${a * c} + ${b * d} + x = 0 ⇒ x = ${x}`); },
  (r) => { const a = r.int(2, 8), b = r.int(2, 8); const ang = r.pick([30, 90, 150]); const area = ang === 90 ? a * b : a * b / 2;
    return mcq(r, `ถ้า |u| = ${a}, |v| = ${b} และมุมระหว่าง u กับ v เท่ากับ ${ang}° แล้ว |u × v| เท่ากับเท่าใด`, fmt(area), [a * b, a * b / 4, fmt(a * b * Math.sqrt(3) / 2), a + b, 0].map(String), `|u × v| = |u||v|sinθ = ${a}(${b})(${ang === 90 ? 1 : '1/2'}) = ${fmt(area)}`); },
]);

// 10 จำนวนเชิงซ้อน
add('complex', 'จำนวนเชิงซ้อน', 5, [
  'i² = −1 ; iⁿ วนซ้ำทุก 4',
  '|a + bi| = √(a² + b²)',
  'z·z̄ = |z|²',
  'รูปเชิงขั้ว r(cosθ + i sinθ) ; ทฤษฎีบทเดอมัวฟ์ zⁿ = rⁿ(cos nθ + i sin nθ)'
], [
  (r) => { const n = r.int(5, 99); const v = ['1', 'i', '−1', '−i'][n % 4]; return mcq(r, `i${sup(n)} เท่ากับเท่าใด`, v, ['1', 'i', '−1', '−i'].filter(x => x !== v).concat(['0']), `${n} mod 4 = ${n % 4} ⇒ i${sup(n)} = ${v}`); },
  (r) => { const a = r.int(-5, 5), b = r.nz(-5, 5), c = r.int(-5, 5), d = r.nz(-5, 5); const re = a * c - b * d, im = a * d + b * c;
    const z = (x, y) => `${x}${y < 0 ? ' − ' : ' + '}${Math.abs(y)}i`;
    return mcq(r, `(${z(a, b)})(${z(c, d)}) เท่ากับเท่าใด`, z(re, im), [z(a * c + b * d, im), z(re, a * d - b * c), z(a * c, b * d), z(-re, im)], `= ${a * c} + ${a * d}i + ${b * c}i + ${b * d}i² = ${z(re, im)}`); },
  (r) => { const [a, b, m] = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [1, 1, '√2'], [1, 2, '√5'], [2, 3, '√13']]); const s1 = r.pick([1, -1]), s2 = r.pick([1, -1]);
    return mcq(r, `ค่าสัมบูรณ์ของ ${s1 * a} ${s2 < 0 ? '−' : '+'} ${b}i เท่ากับเท่าใด`, String(m), [String(a + b), `√${a + b}`, String(a * b), typeof m === 'number' ? String(m * m) : '2'], `√(${a}² + ${b}²) = ${m}`); },
  (r) => { const a = r.nz(-4, 4), b = r.nz(-4, 4); const n = a * a + b * b; return mcq(r, `ถ้า z = ${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)}i แล้ว z·z̄ เท่ากับเท่าใด`, n, numDis(r, n, { cands: [a * a - b * b, 2 * a, Math.abs(a + b)] }), `z·z̄ = |z|² = ${a * a} + ${b * b} = ${n}`); },
  (r) => { const n = r.pick([4, 6, 8, 12]); const ans = (n / 2) % 2 === 0 ? `${2 ** (n / 2)}` : `−${2 ** (n / 2)}`;
    return mcq(r, `(1 + i)${sup(n)} เท่ากับเท่าใด`, ans, [`${2 ** n}`, `${2 ** (n / 2)}i`, `−${2 ** (n / 2)}i`, ans.startsWith('−') ? `${2 ** (n / 2)}` : `−${2 ** (n / 2)}`], `(1 + i)² = 2i ⇒ (1 + i)${sup(n)} = (2i)${sup(n / 2)} = ${ans}`, { d: 2 }); },
]);

// 11 หลักการนับและความน่าจะเป็น
const fact = (n) => n <= 1 ? 1 : n * fact(n - 1);
const C = (n, k) => fact(n) / (fact(k) * fact(n - k));
add('count', 'หลักการนับเบื้องต้นและความน่าจะเป็น', 5, [
  'จัดเรียง n สิ่งต่างกัน = n! ; เรียงเป็นวงกลม = (n − 1)!',
  'มีของซ้ำ: n!/(p!q!…)',
  'เลือก r จาก n: C(n,r) = n!/(r!(n−r)!)',
  'P(E) = n(E)/n(S) ; P(A∪B) = P(A) + P(B) − P(A∩B)'
], [
  (r) => { const w = r.pick(['DOCTOR', 'MEDICINE', 'BIOLOGY', 'SCIENCE', 'PEERA', 'HEALTH', 'CELL', 'NURSE', 'ANATOMY']); const cnt = {}; for (const ch of w) cnt[ch] = (cnt[ch] || 0) + 1; let den = 1; Object.values(cnt).forEach(v => den *= fact(v)); const ans = fact(w.length) / den;
    return mcq(r, `จัดเรียงตัวอักษรของคำว่า “${w}” ได้ทั้งหมดกี่แบบ`, ans, [fact(w.length), ans * 2, ans / 2, fact(w.length - 1)].filter(Number.isInteger), `${w.length}!/(${Object.values(cnt).filter(v => v > 1).map(v => v + '!').join('·') || '1'}) = ${ans}`); },
  (r) => { const n = r.int(6, 12), k = r.int(2, 4); const ans = C(n, k); return mcq(r, `เลือกนักเรียน ${k} คนจาก ${n} คนเพื่อเป็นตัวแทนแข่ง IJSO ได้กี่วิธี`, ans, [fact(n) / fact(n - k), C(n, k - 1), n * k, C(n + 1, k)], `C(${n},${k}) = ${ans}`); },
  (r) => { const n = r.int(4, 8); const ans = fact(n - 1); return mcq(r, `จัดคน ${n} คนนั่งรอบโต๊ะกลมได้กี่วิธี`, ans, [fact(n), fact(n - 2), fact(n) / 2, n * n], `(n − 1)! = ${n - 1}! = ${ans}`); },
  (r) => { const s = r.int(4, 10); let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) c++; const ans = frac(c, 36);
    return mcq(r, `โยนลูกเต๋า 2 ลูกพร้อมกัน ความน่าจะเป็นที่ผลรวมแต้มเท่ากับ ${s} เท่ากับเท่าใด`, ans, [frac(c + 1, 36), frac(c, 12), frac(1, 6), frac(Math.max(c - 1, 1), 36), frac(s, 36)], `เหตุการณ์ที่ผลรวม = ${s} มี ${c} แบบ จาก 36 แบบ`); },
  (r) => { const red = r.int(2, 6), blue = r.int(2, 6); const k = 2; const n = red + blue; const ans = frac(C(red, 1) * C(blue, 1), C(n, 2));
    return mcq(r, `ถุงมีลูกบอลแดง ${red} ลูก น้ำเงิน ${blue} ลูก หยิบ 2 ลูกพร้อมกัน ความน่าจะเป็นที่ได้สีต่างกันเท่ากับเท่าใด`, ans, [frac(red * blue, n * n), frac(C(red, 2), C(n, 2)), frac(1, 2), frac(red, n), frac(2 * red * blue, n * n)], `= C(${red},1)·C(${blue},1)/C(${n},2) = ${red * blue}/${C(n, 2)} = ${ans}`); },
]);

// 12 ลำดับและอนุกรม
add('seq', 'ลำดับและอนุกรม', 6, [
  'เลขคณิต aₙ = a₁ + (n−1)d ; Sₙ = n/2(a₁ + aₙ)',
  'เรขาคณิต aₙ = a₁rⁿ⁻¹ ; Sₙ = a₁(1 − rⁿ)/(1 − r)',
  'อนุกรมเรขาคณิตอนันต์ลู่เข้าเมื่อ |r| < 1 : S∞ = a₁/(1 − r)',
  'Σk = n(n+1)/2 ; Σk² = n(n+1)(2n+1)/6'
], [
  (r) => { const a = r.int(-10, 15), d = r.nz(-5, 7), n = r.int(10, 40); const an = a + (n - 1) * d; return mcq(r, `ลำดับเลขคณิต ${a}, ${a + d}, ${a + 2 * d}, … พจน์ที่ ${n} คือเท่าใด`, an, numDis(r, an, { cands: [a + n * d, an - d, a * n] }), `a${'ₙ'} = ${a} + (${n} − 1)(${d}) = ${an}`); },
  (r) => { const a = r.int(1, 10), d = r.int(1, 6), n = r.int(10, 30); const S = n * (2 * a + (n - 1) * d) / 2; return mcq(r, `ผลบวก ${n} พจน์แรกของอนุกรมเลขคณิต ${a} + ${a + d} + ${a + 2 * d} + … เท่ากับเท่าใด`, S, numDis(r, S, { cands: [n * (2 * a + n * d) / 2, S - d * n, n * a + d] }), `Sₙ = ${n}/2 [2(${a}) + (${n}−1)(${d})] = ${S}`); },
  (r) => { const a = r.int(1, 5), q = r.pick([2, 3]), n = r.int(4, 8); const S = a * (q ** n - 1) / (q - 1); return mcq(r, `ผลบวก ${n} พจน์แรกของอนุกรมเรขาคณิต ${a} + ${a * q} + ${a * q * q} + … เท่ากับเท่าใด`, S, numDis(r, S, { cands: [a * q ** n, a * (q ** (n + 1) - 1) / (q - 1), a * q ** (n - 1)] }), `Sₙ = ${a}(${q}${sup(n)} − 1)/(${q} − 1) = ${S}`); },
  (r) => { const a = r.int(2, 30), [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [-1, 2], [-1, 3]]); const ans = frac(a * q, q - p);
    return mcq(r, `ผลบวกอนุกรมอนันต์ ${a} + ${a}(${frac(p, q)}) + ${a}(${frac(p, q)})² + … เท่ากับเท่าใด`, ans, [frac(a * q, q + p), frac(a * p, q - p), frac(a, q - p), String(a * 2)], `S∞ = a/(1 − r) = ${a}/(1 − ${frac(p, q)}) = ${ans}`); },
  (r) => { const n = r.int(5, 20); const t = r.pick(['k', 'k²', '2k+1']); const ans = t === 'k' ? n * (n + 1) / 2 : t === 'k²' ? n * (n + 1) * (2 * n + 1) / 6 : n * (n + 1) + n;
    return mcq(r, `Σ (k = 1 ถึง ${n}) ของ ${t} เท่ากับเท่าใด`, ans, numDis(r, ans, { cands: [n * n, n * (n - 1) / 2, ans + n] }), t === 'k' ? `n(n+1)/2 = ${ans}` : t === 'k²' ? `n(n+1)(2n+1)/6 = ${ans}` : `2·n(n+1)/2 + n = ${ans}`); },
]);

// 13 แคลคูลัส
add('calc', 'แคลคูลัสเบื้องต้น', 6, [
  'd/dx(xⁿ) = nxⁿ⁻¹',
  'ความชันเส้นสัมผัสที่ x = a คือ f′(a)',
  'จุดวิกฤต f′(x) = 0 ; f″ > 0 ต่ำสุดสัมพัทธ์, f″ < 0 สูงสุดสัมพัทธ์',
  '∫ₐᵇ f(x)dx = F(b) − F(a)'
], [
  (r) => { const a = r.int(-3, 3), b = r.int(-5, 5), c = r.int(-6, 6), d = r.int(-5, 5), x = r.int(-3, 3); const ans = 3 * a * x * x + 2 * b * x + c;
    return mcq(r, `ถ้า f(x) = ${poly([a, b, c, d])} แล้ว f′(${x}) เท่ากับเท่าใด`, ans, numDis(r, ans, { cands: [a * x ** 3 + b * x * x + c * x + d, 3 * a * x + 2 * b + c, ans + d] }), `f′(x) = ${poly([3 * a, 2 * b, c])} ⇒ f′(${x}) = ${ans}`); },
  (r) => { const a = r.int(1, 4), b = r.int(-6, 6), lo = r.int(0, 2), hi = lo + r.int(1, 3); const F = (x) => a * x ** 3 / 3 + b * x; const ans = F(hi) - F(lo); const s = frac(Math.round(ans * 3), 3);
    return mcq(r, `∫ ตั้งแต่ ${lo} ถึง ${hi} ของ (${poly([a, 0, b])}) dx เท่ากับเท่าใด`, s, [frac(Math.round((a * hi ** 2 + b) * 3), 3), frac(Math.round((F(hi) + F(lo)) * 3), 3), frac(Math.round((ans + b) * 3), 3), frac(Math.round(a * (hi ** 3 - lo ** 3) * 3), 3)], `F(x) = ${a}x³/3 + ${b}x ⇒ F(${hi}) − F(${lo}) = ${s}`); },
  (r) => { const p = r.int(-3, 3), q = r.int(p + 1, p + 5); // f'(x)=3(x-p)(x-q)
    const B = -3 * (p + q) / 2, Cc = 3 * p * q; if (!Number.isInteger(B)) return null; const f = (x) => x ** 3 + B * x * x + Cc * x; const ask = r() < 0.5;
    return mcq(r, `ฟังก์ชัน f(x) = ${poly([1, B, Cc, 0])} มีค่า${ask ? 'สูงสุด' : 'ต่ำสุด'}สัมพัทธ์ที่ x เท่ากับเท่าใด`, ask ? p : q, [ask ? q : p, -p, -q, p + q, 0].map(String), `f′(x) = 3(x − ${p})(x − ${q}) ; f″(${p}) < 0 สูงสุด, f″(${q}) > 0 ต่ำสุด`, { d: 2 }); },
  (r) => { const a = r.nz(-3, 3), b = r.int(-5, 5), c = r.int(-5, 5), x0 = r.int(-2, 3); const m = 2 * a * x0 + b, y0 = a * x0 * x0 + b * x0 + c; const k = y0 - m * x0;
    return mcq(r, `สมการเส้นสัมผัสเส้นโค้ง y = ${poly([a, b, c])} ที่ x = ${x0} คือข้อใด`, `y = ${poly([m, k])}`, [`y = ${poly([m, y0])}`, `y = ${poly([y0, m])}`, `y = ${poly([-m, k])}`, `y = ${poly([m + 1, k - x0])}`], `ความชัน = ${m}, จุดสัมผัส (${x0}, ${y0}) ⇒ y = ${poly([m, k])}`); },
  (r) => { const a = r.int(1, 6), b = r.int(-9, 9), cc = r.int(-9, 9); const L = r.int(-3, 3); const ans = a * L * L + b * L + cc;
    if (r() < 0.5) { const p = r.int(-5, 5); return mcq(r, `lim (x → ${p}) (x² − ${p * p})/(x ${p >= 0 ? '−' : '+'} ${Math.abs(p)}) เท่ากับเท่าใด`, 2 * p, [p, 0, p * p, 'หาค่าไม่ได้', -2 * p].map(String), `แยกตัวประกอบ (x − ${p})(x + ${p})/(x − ${p}) = x + ${p} ⇒ ${2 * p}`); }
    return mcq(r, `lim (x → ${L}) (${poly([a, b, cc])}) เท่ากับเท่าใด`, ans, numDis(r, ans), `แทนค่า x = ${L} ได้ ${ans}`); },
]);

// 14 สถิติ
add('stat', 'สถิติและการวิเคราะห์ข้อมูล', 6, [
  'ค่าเฉลี่ย x̄ = Σx/N ; มัธยฐานคือค่าตรงกลางเมื่อเรียงข้อมูล',
  'ความแปรปรวน σ² = Σ(x − x̄)²/N ; ส่วนเบี่ยงเบนมาตรฐาน σ = √σ²',
  'ค่ามาตรฐาน z = (x − μ)/σ',
  'ถ้า y = ax + b แล้ว ȳ = ax̄ + b และ s_y = |a|s_x'
], [
  (r) => { const n = r.pick([5, 6, 7, 8]); const d = Array.from({ length: n }, () => r.int(1, 20)); const s = d.reduce((a, b) => a + b, 0); const sorted = d.slice().sort((a, b) => a - b); const med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2; const ask = r.pick(['mean', 'med']);
    if (ask === 'mean') return mcq(r, `ค่าเฉลี่ยเลขคณิตของข้อมูล ${d.join(', ')} เท่ากับเท่าใด`, fmt(s / n), [fmt(med), fmt(s / (n - 1)), fmt(s / n + 1), fmt((sorted[0] + sorted[n - 1]) / 2)], `Σx = ${s}, N = ${n} ⇒ x̄ = ${fmt(s / n)}`);
    return mcq(r, `มัธยฐานของข้อมูล ${d.join(', ')} เท่ากับเท่าใด`, fmt(med), [fmt(s / n), fmt(d[Math.floor(n / 2)]), fmt(sorted[Math.floor(n / 2) + 1] ?? med + 1), fmt(med + 0.5)], `เรียงข้อมูล: ${sorted.join(', ')} ⇒ มัธยฐาน = ${fmt(med)}`); },
  (r) => { const base = r.pick([[2, 4, 4, 4, 5, 5, 7, 9], [1, 3, 5, 7, 9], [2, 4, 6, 8, 10], [3, 3, 3, 3], [1, 2, 3, 4, 5], [4, 8, 6, 2]]); const sh = r.int(0, 10); const d = base.map(x => x + sh); const m = d.reduce((a, b) => a + b, 0) / d.length; const v = d.reduce((a, x) => a + (x - m) ** 2, 0) / d.length;
    return mcq(r, `ความแปรปรวนของประชากร ${d.join(', ')} เท่ากับเท่าใด`, fmt(v), [fmt(Math.sqrt(v)), fmt(v * d.length / (d.length - 1)), fmt(v + sh), fmt(v * 2)], `x̄ = ${fmt(m)} ⇒ σ² = Σ(x − x̄)²/N = ${fmt(v)}`); },
  (r) => { const mu = r.pick([50, 60, 65, 70]), sd = r.pick([5, 8, 10, 4]), z = r.pick([-2, -1.5, -1, 0.5, 1, 1.5, 2, 2.5]); const x = mu + z * sd;
    return mcq(r, `คะแนนสอบมีค่าเฉลี่ย ${mu} ส่วนเบี่ยงเบนมาตรฐาน ${sd} พีร์ได้ ${fmt(x)} คะแนน ค่ามาตรฐาน (z) ของพีร์เท่ากับเท่าใด`, fmt(z), [fmt(-z), fmt(z * 2), fmt(x / sd), fmt(z + 0.5)], `z = (${fmt(x)} − ${mu})/${sd} = ${fmt(z)}`); },
  (r) => { const m = r.int(10, 30), s = r.int(2, 6), a = r.nz(-3, 4), b = r.int(-10, 10); const ask = r() < 0.5;
    return mcq(r, `ข้อมูล x มีค่าเฉลี่ย ${m} และส่วนเบี่ยงเบนมาตรฐาน ${s} ถ้า y = ${poly([a, b])} แล้ว${ask ? 'ค่าเฉลี่ย' : 'ส่วนเบี่ยงเบนมาตรฐาน'}ของ y เท่ากับเท่าใด`, ask ? a * m + b : Math.abs(a) * s, ask ? [a * m, m + b, a * m - b, a * (m + b)] : [a * s + b, a * a * s, s, Math.abs(a) * s + b], ask ? `ȳ = ${a}(${m}) + ${b} = ${a * m + b}` : `s_y = |${a}|·${s} = ${Math.abs(a) * s}`); },
]);

// 15 การแจกแจงความน่าจะเป็น
add('dist', 'ตัวแปรสุ่มและการแจกแจงความน่าจะเป็น', 6, [
  'ทวินาม: P(X = k) = C(n,k) pᵏ (1−p)ⁿ⁻ᵏ ; E(X) = np ; Var(X) = np(1−p)',
  'ปกติมาตรฐาน: พื้นที่ระหว่าง z = −1 ถึง 1 ≈ 0.6826, −2 ถึง 2 ≈ 0.9544, −3 ถึง 3 ≈ 0.9974',
  'E(aX + b) = aE(X) + b ; Var(aX + b) = a²Var(X)'
], [
  (r) => { const n = r.int(3, 6), k = r.int(0, n); const [p, q] = r.pick([[1, 2], [1, 3], [1, 4]]); const num = C(n, k) * p ** k * (q - p) ** (n - k), den = q ** n;
    return mcq(r, `ทำข้อสอบปรนัย ${n} ข้อแบบเดาทุกข้อ ข้อละ ${q} ตัวเลือก (ถูก 1 ตัวเลือก) ความน่าจะเป็นที่ถูกพอดี ${k} ข้อเท่ากับเท่าใด`, frac(num, den), [frac(p ** k * (q - p) ** (n - k), den), frac(C(n, k), den), frac(k, n), frac(num * 2, den), frac(C(n, k) * (q - p) ** k, den)], `C(${n},${k})(1/${q})${sup(k)}(${q - 1}/${q})${sup(n - k)} = ${frac(num, den)}`, { d: 2 }); },
  (r) => { const n = r.pick([10, 20, 50, 100, 30]), p = r.pick([0.1, 0.2, 0.5, 0.4]); const ask = r() < 0.5; const ans = ask ? n * p : n * p * (1 - p);
    return mcq(r, `X มีการแจกแจงทวินาม n = ${n}, p = ${p} ${ask ? 'ค่าคาดหมาย E(X)' : 'ความแปรปรวน Var(X)'} เท่ากับเท่าใด`, fmt(ans), [fmt(ask ? n * p * (1 - p) : n * p), fmt(n * (1 - p)), fmt(Math.sqrt(n * p * (1 - p))), fmt(ans + 1)], ask ? `np = ${fmt(ans)}` : `np(1−p) = ${fmt(ans)}`); },
  (r) => { const mu = r.pick([50, 60, 100, 170]), sd = r.pick([5, 10, 4, 15]); const k = r.pick([1, 2, 3]); const area = { 1: 0.6826, 2: 0.9544, 3: 0.9974 }[k]; const ask = r() < 0.5;
    const ans = ask ? area : (1 - area) / 2;
    return mcq(r, `ข้อมูลแจกแจงปกติ μ = ${mu}, σ = ${sd} สัดส่วนข้อมูลที่${ask ? `อยู่ระหว่าง ${mu - k * sd} ถึง ${mu + k * sd}` : `มากกว่า ${mu + k * sd}`} ประมาณเท่าใด`, fmt(ans, 4), [fmt(1 - ans, 4), fmt(area / 2, 4), fmt(ask ? (1 - area) / 2 : area, 4), '0.5000'], `z = ±${k} ⇒ พื้นที่ระหว่าง = ${area}${ask ? '' : ` ⇒ หางขวา = (1 − ${area})/2 = ${fmt(ans, 4)}`}`); },
  (r) => { const e = r.int(2, 10), v = r.int(1, 9), a = r.nz(-3, 4), b = r.int(-5, 5); const ask = r() < 0.5;
    return mcq(r, `ถ้า E(X) = ${e}, Var(X) = ${v} แล้ว ${ask ? 'E' : 'Var'}(${poly([a, b]).replace(/x/g, 'X')}) เท่ากับเท่าใด`, ask ? a * e + b : a * a * v, ask ? [a * e, e + b, a * a * e + b] : [a * v + b, a * v, a * a * v + b], ask ? `aE(X) + b = ${a * e + b}` : `a²Var(X) = ${a * a * v}`); },
]);

module.exports = { key: 'math', name: 'คณิตศาสตร์', topics: T };
