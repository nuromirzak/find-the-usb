import type { Zone } from './kit.ts'
const pi = Math.PI
const anodised = 0x202a31,
  honey = 0xffce39,
  linen = 0xe6ded0

// Local +Z faces reception. The threshold stays flush with the two pavements.
export function portal(s: Zone) {
  s.block(0, 0, 2.4, 0.182, 2.65, 2.745)
  s.box('glass', 0, 3.248, 0, 4.729, 1.012, 0.027)
  s.box(anodised, 0, 2.777, 0, 4.729, 0.137, 0.154)
  s.box('steel', 0, 0.004, -0.054, 2.406, 0.013, 0.348)
  s.box('metal', 0, -0.026, -0.251, 2.408, 0.053, 0.105, 0, 0.246)
  for (const side of [-1, 1]) {
    s.slider(0.594 * side, 0.182, 1.149, 2.704, side, honey)
    s.box('glass', 1.772 * side, 1.584, 0, 1.179, 2.333, 0.029)
    s.box(anodised, 1.19 * side, 1.371, 0, 0.059, 2.742, 0.176)
    s.box(anodised, 2.375 * side, 2.129, 0, 0.104, 3.613, 0.176)
    s.box('metal', 1.768 * side, 1.35, 0, 1.16, 0.012, 0.032)
    for (let j = 0; j < 9; j++) {
      const x = side * (1.315 + j * 0.115)
      s.box(0xeff1e8, x, 1.414, -0.02, 0.05, 0.05, 0.003, 0, 0, pi / 4)
      s.box(0xeff1e8, x, 1.414, 0.02, 0.05, 0.05, 0.003, 0, 0, pi / 4)
    }
    const jamb = s.local(2.631 * side, 0, 0)
    jamb.block(0, -0.122, 0.525, 0.37, 3.73)
    jamb.box(0x3d4246, 0, 1.907, -0.143, 0.514, 3.809, 0.312)
    for (let j = 0; j < 5; j++) jamb.box('brass', -0.18 + j * 0.09, 1.968, -0.314, 0.032, 3.607, 0.055)
    jamb.box('ink', 0, 0.097, -0.14, 0.521, 0.198, 0.372)
    jamb.box('light', -side * 0.254, 1.74, -0.218, 0.025, 2.952, 0.09)
    const panel = jamb.local(0, 0, -0.356, pi)
    panel.box(0x202b33, 0, 1.66, 0, 0.437, 0.69, 0.068)
    panel.text(side > 0 ? '280' : '24/7', 0, 1.773, 0.036, 0.363, 0.18, linen)
    panel.text(side > 0 ? 'BAIZAKOV' : 'WELCOME', 0, 1.526, 0.036, 0.352, 0.058, honey)
    panel.box('steel', 0, 1.631, 0.036, 0.36, 0.008, 0.007)
    const over = s.local(2.92 * side, 3.786, -1.6)
    over.beam('steel', 0, 1.086, 1.456, 0, -0.082, -1.385, 0.032)
    for (let i = 0; i < 2; i++) over.box(anodised, 0.094 * side, 0.028 - i * 0.173, 0, 0.08, 0.054, 3.183)
    over.box('steel', 0.094 * side, -0.078, -1.446, 0.089, 0.237, 0.055)
  }
  // Entry mat and brass inlay visible from both sides of the lobby.
  s.floor(0x394341, 0, 1.672, 4.477, 2.493, 0.019)
  for (let j = 0; j < 34; j++) s.detail(11).box(0x29322e, 0, 0.021, 0.489 + j * 0.0711, 4.457, 0.004, 0.019)
  for (const side of [-1, 1]) {
    s.box('brass', side * 2.239, 0.021, 1.67, 0.031, 0.009, 2.506)
    s.box('brass', 0, 0.021, 1.67 + side * 1.253, 4.49, 0.009, 0.028)
    s.box(honey, side * 0.153, 0.024, 2.471, 0.386, 0.005, 0.052, side * 0.695)
  }
  const hall = s.local(0, 3.12, 0.201)
  hall.box(anodised, 0, 0, 0, 4.704, 0.614, 0.108)
  hall.text('CITY WALK   /   EXIT', 0, 0.022, 0.057, 2.435, 0.253, linen)
  for (const side of [-1, 1])
    hall.box(honey, 1.758 + side * 0.109, 0.009, 0.059, 0.29, 0.047, 0.01, 0, 0, -side * 0.79)
  const sign = s.local(0, 3.192, -0.36, pi)
  sign.box(anodised, 0, 0, 0, 5.76, 0.723, 0.115)
  sign.text('SmArt.Point', 0, 0.01, 0.061, 3.374, 0.54, 0xfff7e1)
  sign.box(honey, -1.947, 0, 0.064, 0.298, 0.298, 0.014, 0, 0, pi / 4)
  sign.box(honey, 1.947, 0, 0.064, 0.298, 0.298, 0.014, 0, 0, pi / 4)
  const canopy = s.local(0, 3.707, -1.592)
  canopy.box(anodised, 0, -0.052, -1.56, 6.482, 0.29, 0.138)
  canopy.box('light', 0, -0.184, -1.612, 6.422, 0.031, 0.052)
  for (let j = -4; j <= 4; j++) {
    canopy.box('metal', j * 0.801, -0.056, 0, 0.061, 0.076, 3.109)
    if (j < 4) canopy.box('glass', j * 0.801 + 0.4, -0.063, 0.018, 0.753, 0.026, 3.047)
    if (j % 2 === 0) canopy.box('light', j * 0.801, -0.107, 0, 0.028, 0.012, 2.945)
  }
  s.shade(0, -1.811, 10.08, 5.61, -0.01, 0.415)
}
