// อัดเพลงจาก tools/music.js เป็น MP3 แล้วเขียนเป็น js/tunes/ชื่อเพลง.js (base64 เพราะเกมต้องเปิดแบบ file:// ได้)
// ใช้: node tools/make-music.js [ชื่อเพลง ...]  ต้องมี playwright และ ffmpeg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const SR = 32000, PRE = .1, POST = .25, root = path.resolve(__dirname, '..'), out = path.join(root, 'js/tunes'),
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tunes-'));
(async () => {
  const b = await chromium.launch(), p0 = await b.newPage(); await p0.addScriptTag({ path: path.join(__dirname, 'music.js') });
  const all = await p0.evaluate(() => Object.fromEntries(Object.entries(Music.SONGS).map(([k, s]) => [k, { sec: s.len * s.dt, calm: !!s.calm }]))),
    jobs = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(all);
  fs.mkdirSync(out, { recursive: true });
  await Promise.all([1, 2, 3].map(async () => {
    const p = await b.newPage(); await p.addScriptTag({ path: path.join(__dirname, 'music.js') });
    for (let n; n = jobs.shift();) {
      const raw = await p.evaluate(async ([n, sr]) => { const u = new Uint8Array((await Music.render(n, sr)).buffer); let t = '';
        for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); },
        [n, SR]),
        buf = Buffer.from(raw, 'base64'), a = new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4), N = a.length / 2;
      // ความดังเท่ากันทุกเพลง (เพลงช่วงอ่านเบากว่า) และเติมหัวท้ายด้วยเสียงรอบก่อนและรอบถัดไป เผื่อ MP3 เพี้ยนตรงขอบ
      let sum = 0, peak = 0;
      for (const v of a) { if (!Number.isFinite(v)) throw Error(n + ' มีเสียงเสีย'); sum += v * v; peak = Math.max(peak, Math.abs(v)); }
      const g = Math.min(10 ** ((all[n].calm ? -26 : -24) / 20) / Math.sqrt(sum / a.length), .95 / peak), pre = Math.round(PRE * SR),
        M = N + pre + Math.round(POST * SR), o = Buffer.alloc(M * 8);
      for (let i = 0; i < M; i++) for (let c = 0; c < 2; c++) o.writeFloatLE(a[((i - pre + N) % N) * 2 + c] * g, (i * 2 + c) * 4);
      const f = path.join(tmp, n); fs.writeFileSync(f + '.f32', o);
      execFileSync('ffmpeg',
        ['-loglevel', 'error', '-y', '-f', 'f32le', '-ar', SR, '-ac', 2, '-i', f + '.f32', '-c:a', 'libmp3lame', '-b:a', '80k', '-map_metadata', '-1',
          f + '.mp3']);
      const m = fs.readFileSync(f + '.mp3');
      fs.writeFileSync(path.join(out, n + '.js'), `Tunes.${n}={sec:${(N / SR).toFixed(6)},data:"${m.toString('base64')}"};\n`);
      console.log(n, all[n].sec.toFixed(1) + ' วิ', Math.round(m.length / 1024) + ' KB', 'ดังสุด ' + (peak * g).toFixed(2));
    }
  })); await b.close(); fs.rmSync(tmp, { recursive: true });
})();
