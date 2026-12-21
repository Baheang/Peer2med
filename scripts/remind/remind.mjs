// Hourly study reminder: for each family, if nothing was studied today (Thai time) and a device
// asked to be reminded at this hour, send a push notification to that device.
// Env: FIREBASE_SA (service-account JSON), MODE ("hourly" | "test"), TEST_CODE (optional family code for test mode).
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';

// Never echo the secret: Actions logs of a public repo are public.
let sa = null;
try { sa = JSON.parse(process.env.FIREBASE_SA || 'null'); } catch { sa = 'bad'; }
if (!sa) { console.log('FIREBASE_SA secret is not set; nothing to do.'); process.exit(0); }
if (sa === 'bad' || !sa.private_key || !sa.client_email) {
  console.log('FIREBASE_SA is not a service-account key file. Paste the whole downloaded .json file (it starts with {"type": "service_account" ...).');
  process.exit(1);
}
initializeApp({ credential: cert(sa) });
const db = getFirestore(), fcm = getMessaging();
const MODE = process.env.MODE || 'hourly', TEST_CODE = (process.env.TEST_CODE || '').trim().toUpperCase();
const APP = 'https://baheang.github.io/Peer2med/';

const th = new Date(Date.now() + 7 * 3600e3);              // Thailand is UTC+7 all year
const today = th.toISOString().slice(0, 10), hour = th.getUTCHours();
const parse = d => { try { return JSON.parse(d.get('j') || '{}'); } catch { return {}; } };
const studied = p => (p.days && p.days[today] > 0) ||
  Object.values((p.study && p.study[today]) || {}).some(s => s >= 60) ||
  Object.values((p.log && p.log[today]) || {}).some(v => v && v[0] > 0);

let sent = 0, skipped = 0, removed = 0;
const fams = await db.collection('families').listDocuments();
for (const fam of fams) {
  const code = fam.id;
  if (MODE === 'test' && TEST_CODE && code !== TEST_CODE) continue;
  const docs = (await fam.collection('data').get()).docs;
  const prog = docs.find(d => d.id === 'progress'), p = prog ? parse(prog) : {};
  for (const d of docs.filter(d => d.id.startsWith('push__'))) {
    const s = parse(d); if (!s.token) continue;
    const logRef = db.collection('pushlog').doc(code + '__' + d.id);
    if (MODE !== 'test') {
      // GitHub may delay or drop scheduled runs, so remind on any run from the chosen hour until 23:59.
      if (hour < s.hour || studied(p)) { skipped++; continue; }
      const log = await logRef.get();
      if (log.exists && log.get('d') === today) { skipped++; continue; }
    }
    const body = MODE === 'test' ? 'ทดสอบแจ้งเตือน: ถ้าเห็นข้อความนี้ แปลว่าแจ้งเตือนใช้ได้แล้ว ✅'
                                 : 'วันนี้คุณยังไม่ได้เข้าเรียน โปรดเข้าเรียนตอนนี้ 📚';
    try {
      await fcm.send({ token: s.token, webpush: {
        notification: { title: 'พีร์พิชิตหมอ', body, icon: APP + 'icons/icon-192.png', badge: APP + 'icons/icon-192.png', tag: 'study-reminder', renotify: true },
        fcmOptions: { link: APP } } });
      sent++;
      if (MODE !== 'test') await logRef.set({ d: today, at: Date.now() });
    } catch (e) {
      const c = e.errorInfo?.code || e.code || '';
      if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(c)) { await d.ref.delete(); removed++; }
      console.log('send failed', code, d.id, c);
    }
  }
}
console.log(JSON.stringify({ mode: MODE, today, hour, families: fams.length, sent, skipped, removed }));
