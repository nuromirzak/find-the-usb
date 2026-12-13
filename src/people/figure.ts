import * as T from 'three'

type Profile = [number, number, number, number?, number?]
type XYZ = [number, number, number]
type Axis = T.Bone

// Each rigid piece lives in its joint's local coordinates. At the end all
// pieces share a single indexed mesh, one material and one draw per resident.
export class Figure {
  private joints: Axis[] = []
  private vertices: number[] = []
  private colors: number[] = []
  private triangles: number[] = []
  private skin: number[] = []
  private tone = new T.Color()
  joint(parent?: Axis, x = 0, y = 0, z = 0) {
    const joint = new T.Bone()
    this.joints.push(joint)
    if (parent) parent.add(joint)
    joint.position.set(x, y, z)
    return joint
  }
  private vertex(bone: number, x: number, y: number, z: number, brightness = 1) {
    this.vertices.push(x, y, z)
    const { r, g, b } = this.tone
    this.colors.push(brightness * r, brightness * g, brightness * b)
    this.skin.push(bone, 0, 0, 0)
  }
  form(node: Axis, tint: number, rings: Profile[], sides = 12, placement?: T.Matrix4) {
    const begin = this.vertices.length / 3
    const bone = this.joints.indexOf(node)
    this.tone.setHex(tint)
    const p = new T.Vector3()
    for (let r = 0; r < rings.length; r++) {
      const [y, w, d, z = 0, x = 0] = rings[r]
      for (let k = 0; k < sides; k++) {
        const t = (k * 2 * Math.PI) / sides
        p.set(x + w * Math.sin(t), y, z + d * Math.cos(t))
        if (placement) p.applyMatrix4(placement)
        this.vertex(bone, p.x, p.y, p.z, 0.85 + (0.15 * r) / (rings.length - 1))
        if (r > 0) {
          const u = begin + (r - 1) * sides + k
          const v = begin + (r - 1) * sides + ((k + 1) % sides)
          this.triangles.push(u, v, u + sides, v, v + sides, u + sides)
        }
      }
    }
    const top = begin + sides * (rings.length - 1)
    for (let k = 1; k < sides - 1; k++)
      this.triangles.push(begin, begin + k + 1, begin + k, top, top + k, top + k + 1)
  }
  oval(
    node: Axis,
    tint: number,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    roll = 0,
    segments = 9,
  ) {
    const rings: Profile[] = []
    for (let j = 0; j <= 6; j++) {
      const t = (j - 3) * 0.513
      rings.push([ry * Math.sin(t), rx * Math.cos(t), rz * Math.cos(t)])
    }
    this.form(node, tint, rings, segments, new T.Matrix4().makeRotationZ(roll).setPosition(x, y, z))
  }
  link(node: Axis, tint: number, a: XYZ, b: XYZ, r: number, t = r, sides = 8) {
    const start = new T.Vector3(...a)
    const dir = new T.Vector3(...b).sub(start)
    const length = dir.length()
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize())
    this.form(
      node,
      tint,
      [
        [0, r, r],
        [length, t, t],
      ],
      sides,
      new T.Matrix4().makeRotationFromQuaternion(q).setPosition(start),
    )
  }
  slab(
    node: Axis,
    tint: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    pitch = 0,
    yaw = 0,
    roll = 0,
  ) {
    // Separate edge normals for crisp seams on books, buckles and pockets.
    const bone = this.joints.indexOf(node)
    const matrix = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, roll)).setPosition(x, y, z)
    const points: T.Vector3[] = []
    this.tone.setHex(tint)
    for (let i = 0; i < 8; i++)
      points.push(
        new T.Vector3(i & 1 ? w / 2 : -w / 2, i & 2 ? h / 2 : -h / 2, i & 4 ? d / 2 : -d / 2).applyMatrix4(
          matrix,
        ),
      )
    for (const quad of [
      [4, 5, 7, 6],
      [0, 2, 3, 1],
      [0, 4, 6, 2],
      [5, 1, 3, 7],
      [2, 6, 7, 3],
      [0, 1, 5, 4],
    ]) {
      const k = this.vertices.length / 3
      for (const id of quad) {
        const p = points[id]
        this.vertex(bone, p.x, p.y, p.z)
      }
      this.triangles.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
  }
  bind(root: Axis) {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.vertices, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    geometry.setIndex(this.triangles)
    geometry.computeVertexNormals()
    geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.skin, 4))
    const weight = new Float32Array(this.skin.length)
    for (let i = 0; i < weight.length; i += 4) weight[i] = 1
    geometry.setAttribute('skinWeight', new T.BufferAttribute(weight, 4))
    const mesh = new T.SkinnedMesh(geometry, cloth)
    mesh.add(root)
    // Geometry is already local to its parent joint, so the inverse bind
    // transforms are the identity. Model-space animation remains on the rig.
    const identity = this.joints.map(() => new T.Matrix4())
    const skel = new T.Skeleton(this.joints, identity)
    mesh.bind(skel, new T.Matrix4())
    mesh.frustumCulled = true
    mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.88, 0), 1.28)
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
}
const cloth = new T.MeshStandardMaterial({ roughness: 0.73, vertexColors: true })
