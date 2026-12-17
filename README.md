# พีร์พิชิตหมอ

เว็บแอปเตรียมสอบหมอ (กสพท) ม.4–6 สำหรับน้องพีร์ พีราวิชญ์

- คลังโจทย์ 1,748 ข้อ: ชีวะ เคมี ฟิสิกส์ คณิต อังกฤษ (วิชาละ 300 ข้อ) + TPAT1 ไทย สังคม TGAT พร้อมเฉลยละเอียดรายตัวเลือก
- บทเรียน 78 บท: สรุป ข้อควรจำ สูตร มายแมพ ภาพประกอบ คลิปสอนสั้นในแอป และลิงก์คลิป YouTube
- ต้องทบทวนบทเรียนหรือดูคลิปอย่างน้อย 5 นาทีก่อนทำแบบฝึกหัด
- รายงานผลการเรียนรายเคสรายวันส่งให้ผู้ปกครองทาง LINE
- แผนสอบ กสพท, ปฏิทินกิจกรรมเก็บพอร์ตภาคเหนือ, สถิติ

## เปิดใช้งาน

เว็บไซต์ (GitHub Pages): https://baheang.github.io/Peer2med/

เพิ่มลงหน้าจอโฮมได้: iPhone ใช้ Safari > แชร์ > "เพิ่มไปยังหน้าจอโฮม" · Android ใช้ Chrome > เมนู > "ติดตั้งแอป"

## ซิงก์ข้ามเครื่อง (Firebase)

แท็บ **สถิติ** > **ซิงก์ข้ามเครื่อง (รหัสครอบครัว)**: สร้างรหัสที่เครื่องแรก แล้วใส่รหัสเดียวกันในเครื่องอื่น
ข้อมูลเก็บใน Firestore ที่ `families/<รหัส>/data` (ล็อกอินแบบ anonymous) ตั้งค่าโปรเจกต์ได้ที่ `js/firebase-config.js`

## โครงสร้าง

| ไฟล์ | หน้าที่ |
|---|---|
| `index.html` | ตัวแอปทั้งหมด |
| `js/fb-shim.js` | ชั้นเชื่อม Firebase แทนระบบเก็บข้อมูลของ claude.ai เมื่อเปิดเป็นเว็บไซต์ |
| `questions.json` | คลังโจทย์ (สร้างจาก `gen/` ด้วย `node gen/build.js`) |
| `figs.js`, `img/` | ภาพประกอบบทเรียน (รูปจาก Wikimedia Commons ดูเครดิตใน `img/credits.json`) |
| `clips/` | สคริปต์คลิปสอนสั้น และลิงก์ YouTube |
| `data/events.json` | สำเนาปฏิทินกิจกรรมเก็บพอร์ต |

โจทย์ทั้งหมดแต่งขึ้นใหม่ตามแนวหลักสูตร ไม่ใช่ข้อสอบจริง

## แยกโปรเจกต์ Firebase ของพีร์เอง

1. เปิด https://console.firebase.google.com แล้วกด **Add project** ตั้งชื่อ เช่น `peer2med` (ปิด Google Analytics ได้)
2. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable**
3. ใน Authentication เดียวกัน ไปที่ **Settings → Authorized domains → Add domain** แล้วใส่ `baheang.github.io`
4. **Build → Firestore Database → Create database** เลือกตำแหน่ง `asia-southeast1` (สิงคโปร์) และเลือก production mode
5. ในแท็บ **Rules** ของ Firestore ให้วางเนื้อหาไฟล์ `firestore.rules` ทั้งหมดแทนของเดิม แล้วกด **Publish**
6. **Project settings (รูปเฟือง) → Your apps → `</>` (Web)** ตั้งชื่อแอป แล้วคัดลอกค่า `firebaseConfig`
7. ใน `js/firebase-config.js` ให้แทน `FB_CONFIG` ด้วยค่าใหม่ และเปลี่ยน `FB_CODE_PREFIX` เป็น `"PEER"`

หลังเปลี่ยนแล้ว ทุกเครื่องต้องสร้างรหัสครอบครัวใหม่ (รูปแบบ `PEER-XXXXX-XXXXX`) เพราะรหัส PHUM เดิมอยู่ในโปรเจกต์ของน้องภูมิ

## แจ้งเตือนเข้าเรียน (Web Push)

ถ้าถึงเวลาที่ตั้งไว้ (17–21 น.) แล้ววันนั้นยังไม่ได้เข้าเรียน เครื่องที่เปิดแจ้งเตือนไว้จะเด้งข้อความ "วันนี้คุณยังไม่ได้เข้าเรียน โปรดเข้าเรียนตอนนี้" แม้ปิดแอปอยู่
ระบบส่งคือ `.github/workflows/remind.yml` ซึ่งรันทุกชั่วโมงบน GitHub Actions (ฟรีสำหรับ repo สาธารณะ) โดยใช้สคริปต์ `scripts/remind/remind.mjs`

ตั้งค่าครั้งเดียว:
1. Firebase console → Project settings → **Cloud Messaging** → Web configuration → **Generate key pair** แล้วนำ Key pair (public key) ไปใส่ `window.FB_VAPID` ใน `js/firebase-config.js`
2. Project settings → **Service accounts** → **Generate new private key** (ได้ไฟล์ JSON ซึ่งเป็นความลับ ห้าม commit)
3. GitHub repo → Settings → Secrets and variables → Actions → **New repository secret** ชื่อ `FIREBASE_SA` แล้ววางเนื้อหาไฟล์ JSON ทั้งไฟล์
4. ทดสอบ: แท็บ Actions → Study reminder → Run workflow (mode = test)

iPhone/iPad ต้องใช้ iOS 16.4 ขึ้นไป และต้อง "เพิ่มไปยังหน้าจอโฮม" แล้วเปิดแอปจากไอคอนก่อนจึงเปิดแจ้งเตือนได้
