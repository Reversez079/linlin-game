/* ฝูงศัตรูแบบเบา สำหรับโหมดศึกพายุดาว
   อบโมเดลเดิมจาก mons3d.js เป็นชิ้นเดียวต่อวัสดุ ลดจำนวนสามเหลี่ยม แล้ววาดทั้งฝูงในครั้งเดียว (InstancedMesh)
   ของเดิมวาดราว 25 ครั้งต่อตัว แบบนี้ราว 2-4 ครั้งต่อ "ชนิด" ไม่ว่าจะมีกี่ตัว; ขยับแค่ทั้งตัว (เด้ง เอียง หมุน) ไม่ขยับแขนขา */
const Herd = (() => {
  const { T } = Clay, CELL = .072, V = new T.Vector3(), M3 = new T.Matrix3();
  /* รวมชิ้นส่วนที่มองเห็นของ root เป็น [{ geo, mat }]; ยุบจุดที่อยู่ใกล้กันและสีเดียวกันให้เหลือจุดเดียว */
  function bake(root, cell = CELL) {
    root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), solid = [], maps = new Map();
    root.traverseVisible(o => { if (!o.isMesh || !o.geometry.attributes.normal) return; const m = o.material;
      if (m.map) { const k = m.map.uuid + m.transparent; if (!maps.has(k)) maps.set(k, []); maps.get(k).push(o); } else if (m.opacity > .45) solid.push(o); });
    const parts = [], mtx = o => inv.clone().multiply(o.matrixWorld);
    if (solid.length) {
      const pos = [], nor = [], col = [], n = [], idx = [], at = new Map();
      for (const o of solid) {
        const g = o.geometry, p = g.attributes.position, q = g.attributes.normal, vc = g.attributes.color, w = mtx(o), c = o.material.color,
          e = o.material.emissive,
          ei = e ? o.material.emissiveIntensity * .8 : 0, ids = []; M3.getNormalMatrix(w);
        for (let i = 0; i < p.count; i++) {
          V.fromBufferAttribute(p, i).applyMatrix4(w); const x = V.x, y = V.y, z = V.z; V.fromBufferAttribute(q, i).applyMatrix3(M3).normalize();
          const r = (vc ? vc.getX(i) * c.r : c.r) + (e ? e.r * ei : 0), s = (vc ? vc.getY(i) * c.g : c.g) + (e ? e.g * ei : 0),
            b = (vc ? vc.getZ(i) * c.b : c.b) + (e ? e.b * ei : 0),
            k = [Math.round(x / cell), Math.round(y / cell), Math.round(z / cell), (r * 40) | 0, (s * 40) | 0, (b * 40) | 0].join();
          let j = at.get(k); if (j === undefined) { j = n.length; at.set(k, j); n.push(0); pos.push(0, 0, 0); nor.push(0, 0, 0); col.push(r, s, b); }
          pos[j * 3] += x; pos[j * 3 + 1] += y; pos[j * 3 + 2] += z; nor[j * 3] += V.x; nor[j * 3 + 1] += V.y; nor[j * 3 + 2] += V.z; n[j]++; ids.push(j); }
        const ix = g.index, len = ix ? ix.count : p.count, f = i => ids[ix ? ix.getX(i) : i], flip = w.determinant() < 0;
        for (let i = 0; i < len; i += 3) { const a = f(i), b = f(i + (flip ? 2 : 1)), c2 = f(i + (flip ? 1 : 2));
          if (a !== b && b !== c2 && a !== c2) idx.push(a, b, c2); } }
      for (let j = 0; j < n.length; j++) { for (let i = 0; i < 3; i++) pos[j * 3 + i] /= n[j];
        const l = Math.hypot(nor[j * 3], nor[j * 3 + 1], nor[j * 3 + 2]) || 1; for (let i = 0; i < 3; i++) nor[j * 3 + i] /= l; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); parts.push({ geo: g, mat: clay }); }
    for (const l of maps.values()) {
      const pos = [], nor = [], uv = [], idx = []; let off = 0;
      for (const o of l) { const g = o.geometry.clone().applyMatrix4(mtx(o)), a = g.attributes; for (const v of a.position.array) pos.push(v);
        for (const v of a.normal.array) nor.push(v); for (const v of a.uv.array) uv.push(v); const n = a.position.count;
        if (g.index) for (const v of g.index.array) idx.push(v + off); else for (let i = 0; i < n; i++) idx.push(i + off); off += n; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = l[0].material;
      parts.push({ geo: g, top: m.transparent,
        mat: m.transparent ? new T.MeshBasicMaterial({ map: m.map, transparent: true, depthWrite: false, polygonOffset: true,
        polygonOffsetFactor: -4, polygonOffsetUnits: -4 }) : new T.MeshLambertMaterial({ map: m.map }) }); }
    return parts;
  }
  const clay = new T.MeshLambertMaterial({ vertexColors: true });
  // สีเข้มที่ขอบเงาไม่ให้มืดเกินไป และมีแสงขอบแบบดินน้ำมันเหมือนตัวอื่นในเกม
  clay.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>',
    `float rimK = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6); gl_FragColor.rgb += rimK * 0.22;
#include <dithering_fragment>`); };
  const baked = {}, look = (id, pure) => { const k = id + (pure ? '+' : ''); if (baked[k]) return baked[k];
    const m = Cast.make(id); m.tick(.4, pure ? 'pure' : 'idle'); m.body.position.y = 0; m.body.scale.set(1, 1, 1);
    m.root.children.forEach(c => { if (c !== m.body) c.visible = false; });
    return baked[k] = bake(m.root); };
  /* ฝูงในฉากหนึ่ง: begin() > put(...) ทุกตัว > end() ทุกเฟรม */
  function make(scene, cap) {
    const pool = {}, O = new T.Object3D(), C = new T.Color(); O.rotation.order = 'YXZ';
    const get = (id, pure) => { const k = id + (pure ? '+' : ''); if (pool[k]) return pool[k];
      return pool[k] = { n: 0,
        list: look(id, pure).map(p => { const m = new T.InstancedMesh(p.geo, p.mat, cap); m.frustumCulled = false; m.count = 0; m.visible = false;
        m.instanceMatrix.setUsage(T.DynamicDrawUsage); if (!p.top) for (let i = 0; i < cap; i++) m.setColorAt(i, C.set('#fff')); else m.renderOrder = 2;
        scene.add(m); return m; }) }; };
    return { load: (id, pure) => get(id, pure), pool,
      begin() { for (const k in pool) pool[k].n = 0; },
      /* s = ขนาด, sq = ความสูงเทียบปกติ (ยุบตัว), tip = เอียงไปข้างหน้า, lit = สว่างวาบตอนโดนตี */
      put(id, pure, x, y, z, yaw, s, sq = 1, tip = 0, lit = 0) { const p = get(id, pure); if (p.n >= cap) return; const i = p.n++, w = s / Math.sqrt(sq);
        O.position.set(x, y, z); O.rotation.set(tip, yaw, 0); O.scale.set(w, s * sq, w); O.updateMatrix(); C.setScalar(1 + lit);
        for (const m of p.list) { m.setMatrixAt(i, O.matrix); if (m.instanceColor) m.setColorAt(i, C); } },
      end() {
        for (const k in pool) { const p = pool[k];
          for (const m of p.list) { m.visible = p.n > 0; m.count = p.n; if (!p.n) continue; m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true; } } } };
  }
  return { bake, look, make };
})();
