# รายละเอียดของแต่ละไฟล์
อ่านเมื่อจะแก้ไฟล์นั้น (ตารางย่ออยู่ใน CLAUDE.md)

| ไฟล์ | หน้าที่ |
|---|---|
| js/compat.js | โหลดก่อนไฟล์อื่น เขียนแบบ ES5: เติม `roundRect` ให้เบราว์เซอร์เก่า และ `showFail()` ขึ้นข้อความแทนจอว่าง; `#boot` ใน index.html คือหน้า "กำลังเปิดเกม" ที่ขึ้นโดยไม่ใช้โค้ด (ผู้ใช้เคยเปิดไฟล์ในพรีวิวแล้วเจอจอฟ้าว่าง) |
| js/kit.js | `K` วาด Canvas 2D ใช้ทำใบหน้าและลวดลาย |
| js/clay.js | `Clay` วัสดุ รูปทรง ใบหน้า `bake`/`bakeVC` รวมเมชลดภาระเครื่อง |
| js/linrig.js | `makeLinRig()` ลิ่นลิ่น: `pose(t, state, k, q, dt)` |
| js/fairy.js | ภูตแสงนำทาง |
| js/mons3d.js | `Cast.make(id)` มอนสเตอร์และบอส: `tick(t, idle/warn/attack/hurt/pure)`; การโจมตีของศัตรูอยู่ที่ `mind()` และ `BRAIN` (เยลลี่ ลูกอม หน้ากาก) ใน app.js |
| js/vfx.js | `makeVFX(scene)` เรียกเช่น `fx.hit(x, y, face, big)` |
| js/fly.js | `Fly.move` กติกาเดียวของทุกตัวที่ลอยหรือบินได้: แท่นและเนินคือกำแพง (ผู้ใช้กำหนด) ตัวบินใหม่ทุกด่านต้องใช้ |
| js/save.js | `Boot` ที่เก็บข้อมูลและการส่งปลายทางข้ามการโหลดหน้า (ผ่าน `window.name`; อ่านเขียนความคืบหน้าผ่าน `Boot.get/set/del` เท่านั้น ห้ามเรียก localStorage ตรง); `Save` ด่านที่ผ่าน เหรียญ ดาวสะสม; ท้ายไฟล์เลือก `LEVEL` `World` `Lv` ของหน้านี้ (เปลี่ยนด่าน = `Boot.go('lv=2&new')` แล้วโหลดหน้าใหม่; `new` `go` `hunt=ช่วง` `train=ด่าน` ดู `travel()` ใน app.js; `#lv=2` เฉย ๆ คือลิงก์ที่ครูส่งให้เด็กเข้าด่าน 2) |
| js/signs.js | `Signs()` ป้าย กระดาน และปุ่มแดง ใช้ร่วมทุกด่าน |
| js/ally.js | `Ally` เพื่อนที่มาช่วยเข้าและออกจากฉากแบบไม่หายวับ ใช้ทุกด่าน (กติกาใน new-level.md) |
| js/epic.js | `makeEpic()` ฉากอลังการของบอสทุกด่าน: `rays` แสงพุ่ง `tail` หางแสง `flow` เกลียวสายรุ้ง `slow` ภาพช้า `freeze` หยุดแวบ `title` ป้ายชื่อท่าและแถบดำ `look` กล้อง `prep` อุ่นของไว้ตอนโหลด (กติกาใน new-level.md) |
| js/show.js | `makeShow()` ฉากเปิดตัว ท่าปิดรอบ และฉากชนะของบอสด่าน 1-4: `L.stage.play('intro'/'fin'/'win', จบแล้วทำอะไร)` `stop()` `on` `hidden`; ข้อความอยู่ใน `show` ของ content แต่ละด่าน |
| js/aid.js | `makeAid()` ตัวช่วยเมื่อไม่ผ่านของบอสและคำถามทุกด่าน ท่าที่ตกจากฟ้า ป้ายบอกกระโดดซ้ำ; `makeGhost()` เงาลิ่นลิ่นที่ทำให้ดู (รายละเอียดใน new-level.md) |
| js/world3d.js | `World1` พื้น แท่น ฉาก ตำแหน่งศัตรู; `pads` ชนิด `move` (เลื่อน) `lift` (ขึ้นลง) `cloud` (เมฆนิ่ง) `leaf` (ยุบหลังเหยียบ), `beds` หนาม, `winds` ลำลม ขยับโดย `W.movePads(dt)` |
| js/content.js | ข้อความทั้งหมดของด่าน 1 (ใบประกาศ บทพูด เป้าหมาย การ์ด สมุดความรู้) แก้ที่นี่ที่เดียว แล้วปรับ `docs/bubble-texts.md` ให้ตรงกัน |
| js/world2.js, js/content2.js, js/level2.js | ฉาก (`World2`) ข้อความ (`Content2`) และภารกิจ (`makeLevel2`) ของด่าน 2; ด่านใหม่ทำ 3 ไฟล์แบบเดียวกัน แล้วเพิ่มใน `Save.worlds` `Save.texts` และรายการด่านใน app.js |
| js/world3.js, js/content3.js, js/level3.js | ด่าน 3 แบบเดียวกัน (`World3` `Content3` `makeLevel3`); โหมดดำน้ำอยู่ที่ `swim()` ใน app.js กับ `swimAt` `fit` ใน world3.js |
| js/world4.js, js/content4.js, js/level4.js | ด่าน 4 แบบเดียวกัน; ห้องย่อยใช้ `World4.reg` กับ `L.snap` (กล้องตามไปทันที) และ `ui.fade()` ตอนผ่านประตู; `L.answer()` บอกจุดคำตอบให้โหมดทดสอบ |
| js/world5.js, js/content5.js, js/level5.js | ด่าน 5 และฉากจบทั้งเกม; โหมดขี่วาฬใช้ `swimAt` เดียวกับดำน้ำ เปิดด้วย `World5.sky.on` (`World.ride`), `L.mash` = ฟังก์ชันรับการรัว J (ล็อกตัวละคร), `L.snap` ให้กล้องไปที่ตัวทันที |
| js/ui.js | `makeUI()` หน้าจอ HTML: หัวใจ เป้าหมาย บทพูด กล่องคำอธิบายกลางจอ (`explain`) โจทย์กลางจอ (`ask`) และแถบโจทย์ด้านบน (`banner`) แถบบอส เมนู สมุดความรู้ เลือกด่าน ตั้งค่า สรุปผล; `trail` จำทางที่เปิดมาให้ปุ่ม "กลับ" |
| js/sound.js | `Sound.play(ชื่อ)` เอฟเฟกต์สังเคราะห์สดด้วย Web Audio; `Sound.music(ชื่อ)` เล่นเพลงที่อัดไว้ โหลดทีละเพลงและวนไม่มีรอยต่อ; `Sound.wrap(fx)` ใส่เสียงให้ VFX ของการเล่น ส่วน level1.js ใช้ VFX เปล่าแล้วเรียกเสียงเอง |
| tools/music.js, js/tunes/ | โน้ตเพลงทั้ง 10 เพลง แนว "กล่องดนตรีในฝัน" (ผู้ใช้เลือก) แต่งเองทั้งหมด; แก้แล้วรัน `node tools/make-music.js ชื่อเพลง` เพื่ออัดเป็น MP3 ใน js/tunes/ (ห้ามแก้ไฟล์ใน tunes ด้วยมือ) |
| js/level1.js | `makeLevel1()` ลำดับภารกิจ (`quests`) ใบประกาศ บทลงโทษ บอส จุดพัก บันทึก (localStorage: `linlin-level1` เกมที่เล่นค้าง, `linlin-progress` ด่านที่ผ่านและเหรียญ, `linlin-sound` เสียง) |
| js/app.js | การควบคุม (คีย์บอร์ดและปุ่มบนจอ) ฟิสิกส์ การต่อสู้ กล้อง หน้าดูตัวละคร/VFX; `window.demo` ไว้ทดสอบ |
| js/bot.js, js/bot2.js, js/bot3.js, js/bot4.js, js/bot5.js | บอตเล่นทั้งด่านผ่านปุ่ม เขียนเป็น generator: `Bot.x()` เดินรวดเดียวในชุดทดสอบ, `Bot.gen.x()` เล่นให้ดูทีละเฟรมในโหมดทดสอบ; `node tests/play.js fullRun` เลือกรันเฉพาะชุดได้ |
| js/dev.js, tests/dev.js | โหมดทดสอบสำหรับผู้พัฒนา (ดูหัวข้อด้านล่าง) และชุดทดสอบ `realtimeSmooth devLock devSpots1-5 devSelf1 devSelf2 devSelf3 devSelf3b devSelf4 devSelf4b devSelf5 devSelf5b devPanelPc phoneDev uprightDev devTools devAuto1-5 realtimeDev phoneChat uprightChat` |
| tests/level3.js | ชุดทดสอบด่าน 3 (`full3 levels3 floors3 foes3 swim3 wrong3 boss3 stars3 extras3 desktop3 phone3 upright3`); play.js ทยอยรันพร้อมกันไม่เกินจำนวนคอร์+1 หน้า |
| tests/level4.js | ชุดทดสอบด่าน 4 (`full4 levels4 floors4 foes4 rooms4 wrong4 boss4 puzzle4 help4 stars4 extras4 desktop4 phone4 upright4`) |
| tests/level5.js | ชุดทดสอบด่าน 5 (`full5 levels5 floors5 foes5 tasks5 wrong5 boss5 beam5 allies5 final5 stars5 extras5 desktop5 phone5 upright5`); `final5` = ฉากจบและปุ่มข้าม |
| tests/aid.js | ชุดทดสอบ `seen1-5` (เห็นท่าบอสก่อนโดน) `quizAid1-5` `clumsy1-5` `jumpAny` `jumpCue` `dummy` `runIn` `partsFly` `stairCloud` |
| tests/epic.js | ชุดทดสอบ `epic1-5`: ฉากเปิดตัว ปิดรอบ ชนะ เล่นครบ ข้ามได้ บอสไม่วาป ไฟกลับเท่าเดิม และเพิ่มการวาดไม่เกิน 10 ครั้งต่อเฟรม, กำปั้นด่าน 5 แตกให้เห็น, ท่าคู่หูจบเองได้แม้ไม่กด, แถบบนจอกลับมา |
| js/storm.js, js/wise.js, js/herd.js, js/content6.js, js/bot6.js, tests/storm.js | โหมดพิเศษศึกพายุดาว ดู docs/dev/storm.md |
| tests/level2.js | ชุดทดสอบด่าน 2 (`full2 levels2 floors2 foes2 wrong2 boss2 stars2 extras2 desktop2 phone2 upright2`); `starsClear` ใน play.js ตรวจว่าดาวของทุกด่านไม่ซ้อนแท่น |

ผนังข้างเนินตรวจทุกเฟรมด้วย `cliff()` ใน app.js (เคยมีบัคเกยมุมแล้วทะลุตกแมพ; ชุดทดสอบ `corners`) และหักหัวใจเฉพาะตกในน้ำจริง (`World1.gaps`)
ระนาบเล่นคือ z=0, 1 หน่วยราวครึ่งตัวละคร, ตัวละครหันหน้าไป +z ของโมเดล
กระโดดสองครั้งสูง 3.25-3.3 เท่ากันเสมอไม่ว่ากดเร็วหรือช้า (`P.jt` `P.jy` ใน app.js ชดเชยให้; เดิมกดรีบได้แค่ 1.5-2.2) กระโดดครั้งเดียว 1.84
โดนโจมตี: `P.inv` = กันโดนซ้ำ 1.5 วิ, `P.fade` = ภาพจางนุ่ม ๆ 2 ครั้ง (`makeFade` ใน aid.js) **ห้ามซ่อนตัวละครสลับกะพริบ** ผู้ใช้ติว่าเหมือนกะพริบตลอดเวลา; โล่ภูตแสงกันให้ตั้งแค่ `P.inv` ตัวจึงไม่จาง มีแค่ฟองทองแตก; ชุดทดสอบ `softHit`

## โหมดทดสอบสำหรับผู้พัฒนา (js/dev.js)
- **กล้องต้องเดินด้วยเวลาเท่ากับตัวละครเสมอ**: เกมเล่นเองเดินทีละ 1/60 วิ แต่กล้องเคยเดินทุกเฟรม บนจอ 120Hz ตัวจึงสั่นราว 5 พิกเซลจนเหมือนภาพเบลอ (ผู้ใช้ติ);
  `D.drive` จึงคืนเวลาที่เดินจริงให้ `playCam`; ชุดทดสอบ `realtimeSmooth` เดินลูปจริงด้วยเวลาจำลอง 60/120/144Hz
- ป้ายและจดปัญหาบอกจำนวนเฟรมตกใน 5 วินาที (เฟรมที่นานเกิน 1.6 เท่าของปกติ) และระดับความคม: ถ้าผู้ใช้แจ้งว่าภาพเบลอหรือสั่น ดูสองค่านี้ก่อน
- เข้าทาง: ตั้งค่า > แตะเลขรุ่นล่างสุด 7 ครั้ง > ใส่รหัส (ผิด 5 ครั้งรอ 1 นาที); **ห้ามเขียนรหัสจริงลง repo, ชุดทดสอบ, เอกสาร หรือ commit** เพราะ repo เป็นสาธารณะ ในโค้ดมีเฉพาะค่าแฮช เปลี่ยนด้วย `node tools/dev-code.js รหัสใหม่` แล้ว build ใหม่
- หัวแผงติดอยู่บนสุด: เลือก `ฉันเล่น` / `เกมเล่นเอง` แล้วกดช่วงไหนก็ได้ (`SPOTS`; บอตเริ่มจากท่าใน `SELF`), ความเร็วถึง x3; ซ่อนแผงแล้วมีแถบเล็ก `#devBar` ไว้พัก เปลี่ยนความเร็ว และรับช่วงเล่นต่อ
- แท็บ: ไปที่ช่วง, ตัวช่วย, ตรวจ; กรอบชน, อ่านโจทย์ทั้งหมด, ฟังเพลงและเสียง, ลองเป็นเด็กใหม่, จดปัญหา (คัดลอกข้อมูลมาวางในแชท)
- ข้อมูลอยู่ในกล่องแยก `Boot.dev.box` ไม่ปนกับดาวและเหรียญจริง และหายเมื่อปิดแท็บ; ด่านใหม่ต้องเพิ่มใน `SPOTS`, `SELF`, `texts()` และบอต; ออกรุ่นใหม่ให้แก้ `VERSION`
