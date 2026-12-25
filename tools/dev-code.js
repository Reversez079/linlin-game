// ตั้งรหัสเข้าโหมดทดสอบ: node tools/dev-code.js รหัสใหม่
// เขียนเฉพาะค่าแฮชลง js/dev.js (ตัวรหัสไม่ถูกเก็บที่ไหน) แล้วรัน python3 build.py อีกครั้ง
const fs = require('fs'), path = require('path'), { createHash, randomBytes } = require('crypto'), code = process.argv[2], N = 100000,
  file = path.resolve(__dirname, '../js/dev.js');
if (!code) { console.error('ใช้: node tools/dev-code.js รหัสใหม่'); process.exit(1); }
const salt = randomBytes(8).toString('hex'), sha = b => createHash('sha256').update(b).digest(); let h = sha(salt + code);
for (let i = 1; i < N; i++) h = sha(Buffer.concat([h, Buffer.from(salt)]));
const s = fs.readFileSync(file, 'utf8'), t = s.replace(/const LOCK = \{[^}]*\};/, `const LOCK = { salt: '${salt}', hash: '${h.toString('hex')}', n: ${N} };`);
if (s === t) throw Error('หา LOCK ใน js/dev.js ไม่เจอ'); fs.writeFileSync(file, t); console.log('ตั้งรหัสแล้ว');
