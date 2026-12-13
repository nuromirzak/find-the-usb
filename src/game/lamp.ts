import * as T from 'three'

// Offset the lens from the eye. Parallax below arm's length makes the
// edge of the beam travel across open drawers and the edges of labels.
export function inspectionLamp(scene: T.Scene) {
  const beam = new T.SpotLight(0xfff3da, 6.8, 8.2, 0.412, 0.79, 1.57)
  beam.visible = false
  beam.castShadow = true
  beam.shadow.mapSize.set(512, 512)
  beam.shadow.camera.near = 0.055
  beam.shadow.normalBias = 0.002
  beam.shadow.bias = -0.00038
  scene.add(beam, beam.target)
  const oldEye = new T.Vector3()
  const oldLook = new T.Quaternion()
  return {
    on: false,
    update(camera: T.Camera, uv: boolean, visible: boolean) {
      if (!visible || !this.on) {
        beam.visible = false
        return false
      }
      if (beam.visible && oldEye.equals(camera.position) && oldLook.equals(camera.quaternion)) return false
      beam.visible = true
      oldEye.copy(camera.position)
      oldLook.copy(camera.quaternion)
      beam.color.set(uv ? 0x9270ff : 0xfff1d1)
      beam.intensity = uv ? 10 : 6.5
      beam.position.set(0.126, -0.109, -0.045).applyQuaternion(oldLook).add(oldEye)
      beam.target.position.set(0, 0, -1.65).applyQuaternion(oldLook).add(oldEye)
      return true
    },
  }
}
