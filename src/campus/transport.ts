import * as T from 'three'
import { rise } from './kit'
import { mainStairs, dividerX, beltSpeed } from './layout'

const width = dividerX[4] - dividerX[3] - 0.46
const span = mainStairs.foot - mainStairs.top
const count = 34
const run = span / count
const step = rise / count

// One rotating run of steps per side. The soft landing transition takes
// the first and last riser below the fixed comb plates.
export function movingStairs(scene: T.Scene) {
  const center = (dividerX[4] + dividerX[3]) * 0.5
  const tread = new T.InstancedMesh(
    new T.BoxGeometry(width, step * 1.98, run + 0.001),
    new T.MeshStandardMaterial({ color: 0x444849, roughness: 0.42, metalness: 0.52 }),
    count * 2,
  )
  const lip = new T.InstancedMesh(
    new T.BoxGeometry(width, 0.021, 0.03),
    new T.MeshStandardMaterial({ color: 0xf3b621 }),
    count * 2,
  )
  const groove = new T.InstancedMesh(
    new T.BoxGeometry(0.012, 0.006, run - 0.01),
    new T.MeshStandardMaterial({ color: 0x90918a, metalness: 0.66, roughness: 0.3 }),
    count * 2 * 21,
  )
  scene.add(tread, lip, groove)
  for (const obj of [tread, lip, groove]) {
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    obj.frustumCulled = false
    obj.receiveShadow = true
  }
  const m = new T.Matrix4()
  let elapsed = 0
  function update(dt: number, eye: T.Vector3) {
    elapsed += dt
    const distance = eye.x * eye.x + (eye.z - 14) ** 2
    groove.visible = distance < 420
    tread.visible = lip.visible = distance < 1950
    if (!tread.visible) return
    for (let i = 0; i < count * 2; i++) {
      const dir = i < count ? -1 : 1
      const x = center * dir
      const t = ((i % count) + 1 + (((elapsed * beltSpeed) / run) % 1) * -dir) % count
      const z = mainStairs.foot - t * run
      const y = step * t + 0.012
      tread.setMatrixAt(i, m.makeTranslation(x, y - step, z))
      lip.setMatrixAt(i, m.makeTranslation(x, y - 0.007, z + run * 0.48))
      if (groove.visible)
        for (let k = 0; k < 21; k++)
          groove.setMatrixAt(i * 21 + k, m.makeTranslation(x + (width * (k - 10)) / 23, y + 0.002, z))
    }
    tread.instanceMatrix.needsUpdate = lip.instanceMatrix.needsUpdate = true
    if (groove.visible) groove.instanceMatrix.needsUpdate = true
  }
  return update
}
