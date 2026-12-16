const fs = require('fs');
const path = require('path');
const { makeRng } = require('./common');
const LESSONS = require('./lessons');

const subjects = (process.argv[2] ? process.argv[2].split(',') : ['math', 'physics', 'chem', 'bio', 'eng', 'tpat', 'thai', 'social', 'tgat'])
  .map(k => require('./' + k));

const toNum = (t) => { if (typeof t !== 'string') return NaN; let x = t.replace(/−/g, '-').replace(/,/g, '').trim(); const m = x.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); if (m) return +m[1] / +m[2]; if (!/^-?\d+(\.\d+)?$/.test(x)) return NaN; return +x; };
const near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
function numReason(D, A) {
  if (near(D, -A)) return 'เครื่องหมายผิด — มักเกิดจากลืมทิศทาง/เครื่องหมายลบ หรือลบสลับตัวตั้ง';
  if (near(D, 2 * A)) return 'ได้ค่า 2 เท่าของคำตอบ — มักลืมคูณ ½ หรือคูณ 2 ซ้ำ';
  if (near(D, A / 2)) return 'ได้ครึ่งหนึ่งของคำตอบ — มักลืมคูณ 2 (เช่น ไป-กลับ, สองข้าง) หรือหารเกิน';
  if (near(D, 10 * A) || near(D, A / 10) || near(D, 100 * A) || near(D, A / 100)) return 'คลาดเคลื่อน 10 หรือ 100 เท่า — ตรวจการแปลงหน่วยและตำแหน่งทศนิยม';
  if (A !== 0 && near(D, A * A)) return 'ได้ค่ากำลังสองของคำตอบ — ยกกำลังเกินหนึ่งขั้น';
  if (A > 0 && near(D * D, A)) return 'ได้รากที่สองของคำตอบ — ลืมยกกำลังสอง';
  if (Math.abs(D - A) <= Math.max(1, Math.abs(A) * 0.15)) return 'ใกล้เคียงแต่คลาดเคลื่อน — มักเกิดจากบวก/ลบผิดหรือนับจำนวนพจน์/รอบผิดไปหนึ่ง';
  return 'ไม่ตรงกับผลการคำนวณ — มักเกิดจากใช้สูตรผิดหรือแทนค่าผิดตัวแปร ลองทำตามขั้นตอนด้านบน';
}
const words = (t) => new Set(String(t).replace(/<[^>]+>/g, ' ').toLowerCase().split(/[\s,;:()\[\]{}·=+−\-×÷/→⇒⇔≈<>"“”'?]+/).filter(w => w.length >= 2));
function keyRule(T, q) {
  const L = T.L || {}; const cands = [].concat(L.f || [], L.m || [], L.s || [], T.note || []); if (!cands.length) return '';
  const qw = words(q.q + ' ' + q.e + ' ' + q.c[q.a]); let best = cands[0], bs = -1;
  cands.forEach((c, i) => { let sc = 0; words(c).forEach(w => { if (qw.has(w)) sc += Math.min(w.length, 6); }); sc -= i * 0.01; if (sc > bs) { bs = sc; best = c; } });
  return best;
}
const SRC_BY_D = { 1: 'พื้นฐาน ม.ปลาย (หลักสูตร สสวท.)', 2: 'แนว A-Level', 3: 'แนว IJSO / สอวน.' };
const out = { subjects: [], questions: [] };
let fail = false;

for (const S of subjects) {
  const rng = makeRng(S.key.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 100000 + 11);
  const subjQ = [];
  const meta = { key: S.key, name: S.name, topics: [] };
  for (const T of S.topics) {
    const seen = new Set(); const qs = []; let tries = 0; let gi = 0;
    while (qs.length < T.q && tries < T.q * 400) {
      tries++;
      const g = T.gens[gi++ % T.gens.length];
      let q; try { q = g(rng); } catch (e) { console.error('ERR', S.key, T.id, e.message); fail = true; break; }
      if (!q) continue;
      const norm = (t) => typeof t === 'string' ? t.replace(/([−+-]) -(?=\d)/g, (m, o) => (o === '+' ? '− ' : '+ ')).replace(/(^|[^\w.^])-(?=\d)/g, '$1−') : t;
      q.q = norm(q.q); q.e = norm(q.e); q.c = q.c.map(norm);
      if (q.c.some(c => c === 'NaN' || c === 'undefined' || c === 'Infinity' || c === '')) continue;
      if (new Set(q.c).size !== q.c.length) continue;
      const key = q.q + '|' + q.c.slice().sort().join('|');
      const k2 = q.q + '|' + q.c[q.a]; if (seen.has(k2)) continue; seen.add(k2);
      qs.push(q);
    }
    if (qs.length < T.q) { console.error(`SHORT ${S.key}/${T.id}: ${qs.length}/${T.q}`); fail = true; }
    qs.forEach((q, i) => {
      const d = q.d || T.d || (i % 5 === 4 ? 3 : i % 5 >= 2 ? 2 : 1);
      const A = toNum(q.c[q.a]);
      const w = q.c.map((c, j) => {
        if (j === q.a) return '';
        if (q.w && q.w[j]) return q.w[j];
        const D = toNum(c);
        if (!isNaN(A) && !isNaN(D)) return numReason(D, A);
        return 'ไม่ใช่คำตอบที่เหมาะสมที่สุด — หลักของข้อนี้: ' + String(q.e).replace(/<[^>]+>/g, '').slice(0, 120);
      });
      const TL = Object.assign({}, T, { L: LESSONS[S.key] && LESSONS[S.key][T.id] });
      subjQ.push({ id: `${S.key}-${T.id}-${i + 1}`, s: S.key, t: T.id, g: T.g, d, src: q.src || T.src || SRC_BY_D[d], q: q.q, c: q.c, a: q.a, e: q.e, w, k: keyRule(TL, q) });
    });
    meta.topics.push({ id: T.id, name: T.name, g: T.g, note: T.note, n: qs.length, part: T.part, L: (LESSONS[S.key] || {})[T.id] });
    if (!(LESSONS[S.key] || {})[T.id]) console.error('NO LESSON', S.key, T.id);
  }
  meta.total = subjQ.length;
  console.log(`${S.key}: ${subjQ.length} questions, ${S.topics.length} topics`);
  out.subjects.push(meta); out.questions.push(...subjQ);
}
if (process.argv[3] === '--sample') {
  const ks = process.argv[4] ? process.argv[4].split(',') : null;
  out.questions.filter(q => !ks || ks.includes(q.t)).forEach(q => console.log(`[${q.t}] ${q.q}\n   ${q.c.map((c, i) => (i === q.a ? '✔' : ' ') + c).join(' | ')}\n   → ${q.e}`));
}
fs.writeFileSync(path.join(__dirname, '..', 'questions.json'), JSON.stringify(out));
console.log('bytes', fs.statSync(path.join(__dirname, '..', 'questions.json')).size, fail ? 'WITH ERRORS' : 'OK');
