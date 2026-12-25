import * as React from "react"
import * as THREE from "three"

// Kelopak melengkung: u = lebar, v = pangkal ke ujung
function petal(len: number, wid: number, cup: number, flare: number, base: string, tip: string, tipSharp = 0.6) {
  const g = new THREE.PlaneGeometry(1, 1, 12, 18)
  const p = g.attributes.position
  const colors: number[] = []
  const a = new THREE.Color(base), b = new THREE.Color(tip)
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, v = p.getY(i) + 0.5
    const w = wid * Math.pow(Math.sin(Math.PI * Math.min(0.97, v * 0.86 + 0.07)), tipSharp)
    p.setXYZ(i, u * w, v * len, Math.sin(v * Math.PI * 0.62) * cup + v * v * flare + u * u * wid * 0.45)
    const c = a.clone().lerp(b, Math.pow(v, 0.8))
    colors.push(c.r, c.g, c.b)
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.65 }))
}

const green = () => new THREE.MeshStandardMaterial({ color: "#5f8f55", roughness: 0.8 })

function stem(points: [number, number, number][], r: number) {
  const curve = new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q)))
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 24, r, 8), green())
}

function leaf(len: number, wid: number, x: number, y: number, tilt: number) {
  const m = petal(len, wid, 0.12, 0.1, "#4d7f47", "#8fbb72", 0.9)
  m.position.set(x, y, 0)
  m.rotation.z = tilt
  return m
}

function ring(to: THREE.Object3D, n: number, offset: number, tilt: number, make: () => THREE.Mesh, r = 0.04) {
  for (let i = 0; i < n; i++) {
    const holder = new THREE.Group()
    holder.rotation.y = offset + (i / n) * Math.PI * 2
    const m = make()
    m.position.z = r
    m.rotation.x = tilt
    holder.add(m)
    to.add(holder)
  }
}

function tulip() {
  const g = new THREE.Group()
  const head = new THREE.Group()
  head.position.y = 0.05
  // cup: melengkung keluar di bawah, menutup lagi di ujung
  ring(head, 3, 0, 0.62, () => petal(1.05, 0.36, 0.05, -0.62, "#f7b7c6", "#d9486e"))
  ring(head, 3, Math.PI / 3, 0.72, () => petal(1.0, 0.36, 0.05, -0.62, "#f9c9d3", "#e76486"), 0.07)
  g.add(head, stem([[0, -1.15, 0], [0.06, -0.55, 0], [0, 0.08, 0]], 0.045))
  g.add(leaf(1.05, 0.15, 0, -1.1, 0.55), leaf(0.9, 0.14, 0.02, -1.05, -0.65))
  return g
}

function zinnia(color: string, tip: string) {
  const g = new THREE.Group()
  ring(g, 13, 0, 1.45, () => petal(0.46, 0.09, 0.05, -0.02, color, tip, 0.45), 0.08)
  ring(g, 11, 0.25, 1.15, () => petal(0.38, 0.085, 0.05, -0.03, color, tip, 0.45), 0.07)
  ring(g, 8, 0.1, 0.8, () => petal(0.27, 0.07, 0.04, -0.03, color, tip, 0.45), 0.06)
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), new THREE.MeshStandardMaterial({ color: "#e9a21f", roughness: 0.9 }))
  heart.scale.y = 0.7
  heart.position.y = 0.08
  g.add(heart)
  g.rotation.x = 0.75 // hadapkan ke pembaca
  return g
}

function thumbelina() {
  const g = new THREE.Group()
  const blooms: [string, string, number, number, number, number][] = [
    ["#d94f7c", "#ffa9c2", 0, 0.45, 0.1, 1],
    ["#f07a3c", "#ffc27a", -0.72, -0.05, -0.1, 0.78],
    ["#9c5fc0", "#dcb4f0", 0.72, 0.02, -0.1, 0.78],
  ]
  blooms.forEach(([c, t, x, y, z, s]) => {
    const f = zinnia(c, t)
    f.position.set(x, y, z)
    f.scale.setScalar(s)
    g.add(f, stem([[0, -1.15, 0], [x * 0.55, -0.55, z], [x, y, z]], 0.03))
  })
  g.add(leaf(0.7, 0.17, 0, -0.85, 1.05), leaf(0.7, 0.17, 0, -0.75, -1.1))
  return g
}

export default function Flowers() {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const box = ref.current
    if (!box) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%"
    box.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.add(new THREE.HemisphereLight("#ffffff", "#e8b8c4", 2.4))
    const sun = new THREE.DirectionalLight("#fff4e6", 1.4)
    sun.position.set(2, 3, 4)
    scene.add(sun)
    const top = tulip(), bottom = thumbelina()
    top.position.y = 1.3
    bottom.position.y = -1.2
    scene.add(top, bottom)

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
    const fit = () => {
      // ukuran layout, tidak terpengaruh animasi balik halaman
      const w = box.clientWidth || 1, h = box.clientHeight || 1
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      const half = Math.tan((15 * Math.PI) / 180)
      camera.position.z = Math.max(2.75 / half, 1.35 / (half * camera.aspect))
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    fit()

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const start = performance.now()
    renderer.setAnimationLoop((now) => {
      const t = still ? 10 : (now - start) / 1000
      const bloom = 1 - Math.pow(1 - Math.min(1, t / 1.6), 3)
      top.scale.setScalar(0.3 + 0.7 * bloom)
      bottom.scale.setScalar(0.3 + 0.7 * bloom)
      top.rotation.y = Math.sin(t * 0.6) * 0.5
      bottom.rotation.y = Math.sin(t * 0.5 + 1) * 0.3
      renderer.render(scene, camera)
    })

    return () => {
      renderer.setAnimationLoop(null)
      ro.disconnect()
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose()
          ;(o.material as THREE.Material).dispose()
        }
      })
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={ref} aria-label="Bunga tulip dan tumbelina" style={{ position: "relative", flex: 1, minHeight: 0, width: "100%" }} />
}
