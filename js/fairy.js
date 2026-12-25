/* ภูตแสงนำทาง */
function makeFairy() {
  const { T, G, B, lathe, puff, face, glow, mat } = Clay, root = new T.Group(); const gl = glow(root, 1.5, '#ffe36b', 0, 0, -.1, .75);
  B(root, .2, mat('#ffe066', { glow: .35 }), 0, 0, 0); const f = face(root, .2, 0, 0, 0, 1, 1, 1, { s: 36, gap: 1.4, dy: 10 }); f.mood('happy');
  lathe(root, [[0, 0], [.06, .03], [.04, .1], [0, .17]], '#6fd38a', 0, .17, 0, 0, 0, -.4);
  const w = [-1, 1].map(d => { const q = G(root, d * .12, .06, -.1);
    puff(q, [[0, 0], [.1, .2], [.28, .24], [.3, .06], [.12, -.04]].map(v => [v[0] * d, v[1]]), .01, .015, mat('#c8f6ff', { op: .85, two: 1 })); return q; });
  return { root,
    tick: t => { w[0].rotation.y = -Math.sin(t * 30) * .6; w[1].rotation.y = Math.sin(t * 30) * .6; gl.scale.setScalar(1.5 + Math.sin(t * 5) * .15); } };
}
