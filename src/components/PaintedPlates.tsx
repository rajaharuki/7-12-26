import React from "react"

export type PaintedPlateId =
  | "title-window"
  | "photo-curtain"
  | "photo-coffee"
  | "photo-walk"
  | "photo-rain"
  | "photo-moon"
  | "photo-balcony"
  | "film-still"
  | "closing-moon"

function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Subtle painterly pigment tooth overlaid on every plate so it feels printed on cotton rag. */
function addPaperTooth(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number, strength = 0.045) {
  const r = rng(seed)
  ctx.save()
  for (let i = 0; i < Math.floor((w * h) / 140); i++) {
    const x = r() * w
    const y = r() * h
    const rad = 0.6 + r() * 1.4
    ctx.fillStyle = r() > 0.5 ? `rgba(255,250,240,${strength})` : `rgba(52,44,36,${strength * 0.9})`
    ctx.fillRect(x, y, rad, rad)
  }
  ctx.restore()
}

function softCloud(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, color: string, alpha: number, seed: number) {
  const r = rng(seed)
  ctx.save()
  for (let i = 0; i < 12; i++) {
    const ox = (r() - 0.5) * rx * 1.2
    const oy = (r() - 0.5) * ry * 0.7
    const rad = rx * (0.28 + r() * 0.32)
    const g = ctx.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, rad)
    g.addColorStop(0, color)
    g.addColorStop(1, "rgba(255,250,240,0)")
    ctx.globalAlpha = alpha * (0.45 + r() * 0.55)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.ellipse(cx + ox, cy + oy, rad, rad * (ry / rx) * 0.95, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function paintSky(ctx: CanvasRenderingContext2D, w: number, h: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  for (const [pos, col] of stops) g.addColorStop(pos, col)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

function drawRidge(ctx: CanvasRenderingContext2D, w: number, h: number, baseY: number, amp: number, color: string, seed: number) {
  const r = rng(seed)
  ctx.save()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, h)
  const steps = 9
  const pts: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    pts.push([(i / steps) * w, baseY + (r() - 0.5) * amp])
  }
  ctx.lineTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) {
    const mx = (pts[i - 1][0] + pts[i][0]) / 2
    const my = (pts[i - 1][1] + pts[i][1]) / 2
    ctx.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], mx, my)
  }
  ctx.lineTo(w, pts[pts.length - 1][1])
  ctx.lineTo(w, h)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function paintPlate(canvas: HTMLCanvasElement, id: PaintedPlateId) {
  const w = canvas.width
  const h = canvas.height
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  ctx.clearRect(0, 0, w, h)

  switch (id) {
    case "title-window": {
      // Soft cotton cream ground with quiet sunlit window vignette
      ctx.fillStyle = "#f2ece0"
      ctx.fillRect(0, 0, w, h)

      const wx = w * 0.24
      const wy = h * 0.08
      const ww = w * 0.52
      const wh = h * 0.72

      // Exterior dusk sky painted softly inside window
      ctx.save()
      ctx.beginPath()
      ctx.rect(wx, wy, ww, wh)
      ctx.clip()

      const sky = ctx.createLinearGradient(0, wy, 0, wy + wh)
      sky.addColorStop(0, "#7f8c9f")
      sky.addColorStop(0.45, "#b7b2b0")
      sky.addColorStop(0.78, "#e3cdb7")
      sky.addColorStop(1, "#f2e1ca")
      ctx.fillStyle = sky
      ctx.fillRect(wx, wy, ww, wh)

      softCloud(ctx, wx + ww * 0.34, wy + wh * 0.56, ww * 0.32, wh * 0.14, "#faf1e2", 0.78, 12)
      softCloud(ctx, wx + ww * 0.72, wy + wh * 0.44, ww * 0.28, wh * 0.12, "#f6e7d4", 0.68, 29)
      softCloud(ctx, wx + ww * 0.52, wy + wh * 0.68, ww * 0.44, wh * 0.14, "#f9efe0", 0.55, 44)

      // Soft sun glow
      const sun = ctx.createRadialGradient(wx + ww * 0.68, wy + wh * 0.3, 4, wx + ww * 0.68, wy + wh * 0.3, ww * 0.45)
      sun.addColorStop(0, "rgba(255, 248, 232, 0.78)")
      sun.addColorStop(0.4, "rgba(246, 224, 198, 0.28)")
      sun.addColorStop(1, "rgba(246, 224, 198, 0)")
      ctx.fillStyle = sun
      ctx.fillRect(wx, wy, ww, wh)

      drawRidge(ctx, w, h, wy + wh * 0.85, wh * 0.12, "rgba(114, 108, 114, 0.48)", 91)
      drawRidge(ctx, w, h, wy + wh * 0.92, wh * 0.08, "rgba(88, 82, 86, 0.42)", 103)
      ctx.restore()

      // Diagonal sunshaft across warm sill
      ctx.save()
      const shaft = ctx.createLinearGradient(wx, wy + wh, wx + ww * 0.2, h)
      shaft.addColorStop(0, "rgba(255, 244, 222, 0.5)")
      shaft.addColorStop(1, "rgba(255, 244, 222, 0)")
      ctx.fillStyle = shaft
      ctx.beginPath()
      ctx.moveTo(wx, wy + wh)
      ctx.lineTo(wx + ww, wy + wh)
      ctx.lineTo(wx + ww + w * 0.14, h)
      ctx.lineTo(wx - w * 0.06, h)
      ctx.closePath()
      ctx.fill()
      ctx.restore()

      // Window frame & mullions (warm taupe walnut)
      ctx.strokeStyle = "#6c6157"
      ctx.lineWidth = Math.max(2, w * 0.005)
      ctx.strokeRect(wx, wy, ww, wh)
      ctx.lineWidth = Math.max(1.2, w * 0.0028)
      ctx.beginPath()
      ctx.moveTo(wx + ww / 2, wy)
      ctx.lineTo(wx + ww / 2, wy + wh)
      ctx.moveTo(wx, wy + wh * 0.56)
      ctx.lineTo(wx + ww, wy + wh * 0.56)
      ctx.stroke()

      // Sheer billowing linen curtains
      const drawCurtain = (xEdge: number, dir: 1 | -1) => {
        ctx.save()
        const cg = ctx.createLinearGradient(xEdge, wy, xEdge + dir * ww * 0.26, wy)
        cg.addColorStop(0, "rgba(248, 242, 232, 0.92)")
        cg.addColorStop(0.55, "rgba(235, 226, 212, 0.68)")
        cg.addColorStop(1, "rgba(225, 214, 198, 0.18)")
        ctx.fillStyle = cg
        ctx.beginPath()
        ctx.moveTo(xEdge - dir * 8, wy - 4)
        ctx.lineTo(xEdge + dir * ww * 0.22, wy - 4)
        ctx.bezierCurveTo(
          xEdge + dir * ww * 0.16,
          wy + wh * 0.38,
          xEdge + dir * ww * 0.26,
          wy + wh * 0.68,
          xEdge + dir * ww * 0.14,
          wy + wh + 26,
        )
        ctx.lineTo(xEdge - dir * 10, wy + wh + 26)
        ctx.closePath()
        ctx.fill()

        ctx.strokeStyle = "rgba(128, 114, 100, 0.18)"
        ctx.lineWidth = 1.2
        for (let k = 0; k < 3; k++) {
          const ox = xEdge + dir * (10 + k * ww * 0.055)
          ctx.beginPath()
          ctx.moveTo(ox, wy)
          ctx.quadraticCurveTo(ox + dir * 14, wy + wh * 0.52, ox - dir * 4, wy + wh + 20)
          ctx.stroke()
        }
        ctx.restore()
      }
      drawCurtain(wx, 1)
      drawCurtain(wx + ww, -1)

      // Wooden sill
      ctx.fillStyle = "#c9beae"
      ctx.fillRect(wx - 22, wy + wh, ww + 44, h * 0.036)
      ctx.fillStyle = "rgba(76, 66, 56, 0.16)"
      ctx.fillRect(wx - 22, wy + wh + h * 0.036, ww + 44, 6)

      // Ceramic vase with single dried olive branch
      const vx = wx + ww * 0.34
      const vy = wy + wh
      ctx.save()
      ctx.fillStyle = "#dfd4c3"
      ctx.strokeStyle = "#8a7c6e"
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(vx - 11, vy)
      ctx.quadraticCurveTo(vx - 17, vy - 24, vx - 7, vy - 38)
      ctx.lineTo(vx + 7, vy - 38)
      ctx.quadraticCurveTo(vx + 17, vy - 24, vx + 11, vy)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      ctx.strokeStyle = "#5c6055"
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(vx, vy - 38)
      ctx.quadraticCurveTo(vx - 6, vy - 72, vx - 18, vy - 98)
      ctx.moveTo(vx - 2, vy - 56)
      ctx.quadraticCurveTo(vx + 14, vy - 78, vx + 26, vy - 90)
      ctx.stroke()

      const leaves: [number, number, number][] = [
        [vx - 10, vy - 66, -0.8],
        [vx - 16, vy - 82, -0.9],
        [vx - 20, vy - 96, -0.5],
        [vx + 8, vy - 68, 0.6],
        [vx + 19, vy - 82, 0.5],
        [vx + 28, vy - 91, 0.3],
      ]
      ctx.fillStyle = "#8b907d"
      for (const [lx, ly, ang] of leaves) {
        ctx.save()
        ctx.translate(lx, ly)
        ctx.rotate(ang)
        ctx.beginPath()
        ctx.ellipse(0, 0, 8, 3.4, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
      ctx.restore()

      // Soft radial melt into surrounding cotton paper
      const fade = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.32, w / 2, h * 0.45, Math.max(w, h) * 0.56)
      fade.addColorStop(0, "rgba(245, 240, 230, 0)")
      fade.addColorStop(1, "rgba(245, 240, 230, 0.92)")
      ctx.fillStyle = fade
      ctx.fillRect(0, 0, w, h)
      addPaperTooth(ctx, w, h, 7, 0.04)
      break
    }

    case "photo-curtain": {
      paintSky(ctx, w, h, [
        [0, "#c8beb0"],
        [0.5, "#dfd5c5"],
        [1, "#b8a694"],
      ])
      // Golden sunlit rectangle on plaster wall
      ctx.save()
      const beam = ctx.createLinearGradient(w * 0.2, 0, w * 0.85, h)
      beam.addColorStop(0, "rgba(255, 242, 212, 0.78)")
      beam.addColorStop(0.6, "rgba(242, 215, 180, 0.45)")
      beam.addColorStop(1, "rgba(210, 170, 140, 0.08)")
      ctx.fillStyle = beam
      ctx.beginPath()
      ctx.moveTo(w * 0.28, h * 0.06)
      ctx.lineTo(w * 0.78, 0)
      ctx.lineTo(w * 0.94, h * 0.86)
      ctx.lineTo(w * 0.14, h)
      ctx.closePath()
      ctx.fill()

      // Window shadow bars
      ctx.fillStyle = "rgba(118, 102, 88, 0.18)"
      ctx.fillRect(w * 0.52, 0, 10, h)
      ctx.save()
      ctx.rotate(-0.14)
      ctx.fillRect(0, h * 0.52, w * 1.2, 9)
      ctx.restore()

      // Soft sheer curtain on left edge
      const cg = ctx.createLinearGradient(0, 0, w * 0.34, 0)
      cg.addColorStop(0, "rgba(246, 241, 232, 0.95)")
      cg.addColorStop(0.65, "rgba(232, 222, 206, 0.65)")
      cg.addColorStop(1, "rgba(232, 222, 206, 0)")
      ctx.fillStyle = cg
      ctx.fillRect(0, 0, w * 0.34, h)

      // Small stack of cloth books on stool silhouette at bottom right
      ctx.fillStyle = "#565d6a"
      ctx.fillRect(w * 0.66, h * 0.74, w * 0.18, h * 0.06)
      ctx.fillStyle = "#9e6b64"
      ctx.fillRect(w * 0.68, h * 0.69, w * 0.15, h * 0.05)
      ctx.fillStyle = "#d8cfc0"
      ctx.fillRect(w * 0.65, h * 0.8, w * 0.2, h * 0.03)
      ctx.fillStyle = "#7a6d5f"
      ctx.fillRect(w * 0.62, h * 0.83, w * 0.26, h * 0.17)
      ctx.restore()

      softCloud(ctx, w * 0.48, h * 0.34, w * 0.32, h * 0.24, "#fff6e6", 0.32, 55)
      addPaperTooth(ctx, w, h, 14, 0.055)
      break
    }

    case "photo-coffee": {
      // Warm oak cafe table bathed in golden side light
      paintSky(ctx, w, h, [
        [0, "#c8b7a2"],
        [0.55, "#b39d85"],
        [1, "#8d7660"],
      ])
      // Soft wood grain lines
      const r = rng(23)
      ctx.save()
      ctx.strokeStyle = "rgba(82, 64, 48, 0.14)"
      for (let i = 0; i < 36; i++) {
        ctx.lineWidth = 0.8 + r() * 1.4
        const y = r() * h
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.quadraticCurveTo(w * 0.5, y + (r() - 0.5) * 14, w, y + (r() - 0.5) * 8)
        ctx.stroke()
      }

      // Linen napkin corner
      ctx.save()
      ctx.translate(w * 0.5, h * 0.6)
      ctx.rotate(-0.08)
      ctx.fillStyle = "#efe7da"
      ctx.shadowColor = "rgba(56, 42, 30, 0.22)"
      ctx.shadowBlur = 18
      ctx.shadowOffsetY = 8
      ctx.fillRect(-w * 0.3, -h * 0.26, w * 0.6, h * 0.5)
      ctx.restore()

      // Diagonal sunbeam across table
      const sun = ctx.createLinearGradient(0, 0, w * 0.8, h * 0.8)
      sun.addColorStop(0, "rgba(255, 245, 224, 0.34)")
      sun.addColorStop(0.65, "rgba(255, 245, 224, 0.08)")
      sun.addColorStop(1, "rgba(60, 46, 36, 0.18)")
      ctx.fillStyle = sun
      ctx.fillRect(0, 0, w, h)

      // Two stoneware ceramic coffee cups from slightly overhead
      const drawCup = (cx: number, cy: number, rad: number, handleAngle: number, tint: string) => {
        // Soft directional cast shadow
        ctx.save()
        ctx.fillStyle = "rgba(52, 38, 28, 0.24)"
        ctx.beginPath()
        ctx.ellipse(cx + rad * 0.42, cy + rad * 0.32, rad * 1.18, rad * 0.96, 0.2, 0, Math.PI * 2)
        ctx.fill()

        // Saucer
        ctx.fillStyle = "#eae2d4"
        ctx.beginPath()
        ctx.arc(cx, cy, rad * 1.12, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = "rgba(110, 96, 82, 0.25)"
        ctx.lineWidth = 1.2
        ctx.stroke()

        // Handle
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(handleAngle)
        ctx.strokeStyle = tint
        ctx.lineWidth = rad * 0.18
        ctx.lineCap = "round"
        ctx.beginPath()
        ctx.arc(rad * 0.72, 0, rad * 0.22, -Math.PI / 2, Math.PI / 2)
        ctx.stroke()
        ctx.restore()

        // Outer rim
        ctx.fillStyle = tint
        ctx.beginPath()
        ctx.arc(cx, cy, rad * 0.76, 0, Math.PI * 2)
        ctx.fill()

        // Coffee surface
        const cof = ctx.createRadialGradient(cx - rad * 0.16, cy - rad * 0.16, rad * 0.08, cx, cy, rad * 0.64)
        cof.addColorStop(0, "#7a5338")
        cof.addColorStop(0.75, "#4c3222")
        cof.addColorStop(1, "#352217")
        ctx.fillStyle = cof
        ctx.beginPath()
        ctx.arc(cx, cy, rad * 0.64, 0, Math.PI * 2)
        ctx.fill()

        // Subtle crema swirl
        ctx.fillStyle = "rgba(232, 206, 178, 0.36)"
        ctx.beginPath()
        ctx.ellipse(cx - rad * 0.1, cy - rad * 0.08, rad * 0.26, rad * 0.14, -0.4, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      drawCup(w * 0.36, h * 0.48, Math.min(w, h) * 0.22, Math.PI * 0.9, "#dfd5c6")
      drawCup(w * 0.66, h * 0.56, Math.min(w, h) * 0.2, 0.25, "#cbbeb0")
      ctx.restore()
      addPaperTooth(ctx, w, h, 31, 0.05)
      break
    }

    case "photo-walk": {
      // Quiet twilight lane with glowing warm streetlamp
      paintSky(ctx, w, h, [
        [0, "#384255"],
        [0.42, "#636b7e"],
        [0.72, "#b89f97"],
        [0.9, "#e6cbb0"],
        [1, "#cbb39d"],
      ])
      softCloud(ctx, w * 0.3, h * 0.34, w * 0.26, h * 0.1, "#f2dac2", 0.36, 41)
      softCloud(ctx, w * 0.72, h * 0.44, w * 0.32, h * 0.12, "#eed0ba", 0.4, 42)

      // Distant trees & houses silhouette
      drawRidge(ctx, w, h, h * 0.62, h * 0.18, "rgba(56, 60, 72, 0.68)", 71)
      drawRidge(ctx, w, h, h * 0.68, h * 0.12, "rgba(42, 44, 52, 0.85)", 72)

      // Wet-warm twilight lane receding
      ctx.save()
      const road = ctx.createLinearGradient(0, h * 0.68, 0, h)
      road.addColorStop(0, "#756d72")
      road.addColorStop(1, "#3b383d")
      ctx.fillStyle = road
      ctx.beginPath()
      ctx.moveTo(w * 0.44, h * 0.68)
      ctx.lineTo(w * 0.58, h * 0.68)
      ctx.lineTo(w * 0.92, h)
      ctx.lineTo(w * 0.08, h)
      ctx.closePath()
      ctx.fill()

      // Warm streetlamp glow & reflection
      const lx = w * 0.31
      const ly = h * 0.32
      const pool = ctx.createRadialGradient(lx + 18, ly, 4, lx + 18, ly, w * 0.28)
      pool.addColorStop(0, "rgba(255, 232, 184, 0.85)")
      pool.addColorStop(0.22, "rgba(248, 206, 146, 0.35)")
      pool.addColorStop(1, "rgba(248, 206, 146, 0)")
      ctx.fillStyle = pool
      ctx.fillRect(0, 0, w, h)

      const ref = ctx.createRadialGradient(lx + 24, h * 0.84, 6, lx + 24, h * 0.84, w * 0.26)
      ref.addColorStop(0, "rgba(246, 204, 148, 0.38)")
      ref.addColorStop(1, "rgba(246, 204, 148, 0)")
      ctx.fillStyle = ref
      ctx.fillRect(0, h * 0.68, w, h * 0.32)

      // Lamp post
      ctx.strokeStyle = "#262830"
      ctx.lineWidth = Math.max(2, w * 0.008)
      ctx.beginPath()
      ctx.moveTo(lx, h)
      ctx.lineTo(lx, ly + 8)
      ctx.quadraticCurveTo(lx, ly - 10, lx + 18, ly - 4)
      ctx.stroke()

      ctx.fillStyle = "#fff2cc"
      ctx.beginPath()
      ctx.arc(lx + 18, ly, Math.max(3, w * 0.012), 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      addPaperTooth(ctx, w, h, 47, 0.05)
      break
    }

    case "photo-rain": {
      // Moody rainy glass with warm blurred dusk city bokeh
      paintSky(ctx, w, h, [
        [0, "#2f3542"],
        [0.52, "#4b4e5c"],
        [0.85, "#6b5a59"],
        [1, "#453a3d"],
      ])
      const r = rng(88)
      // Soft amber & rose bokeh circles behind glass
      const colors = ["rgba(246,204,142,0.42)", "rgba(222,162,138,0.34)", "rgba(255,238,204,0.36)", "rgba(180,192,214,0.24)"]
      for (let i = 0; i < 20; i++) {
        const bx = r() * w
        const by = h * 0.25 + r() * h * 0.65
        const rad = Math.min(w, h) * (0.045 + r() * 0.11)
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, rad)
        g.addColorStop(0, colors[i % colors.length])
        g.addColorStop(1, "rgba(0,0,0,0)")
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(bx, by, rad, 0, Math.PI * 2)
        ctx.fill()
      }

      // Faint window pane cross
      ctx.fillStyle = "rgba(28, 28, 34, 0.32)"
      ctx.fillRect(w * 0.49, 0, w * 0.022, h)

      // Raindrop streaks & beads
      for (let i = 0; i < 42; i++) {
        const dx = r() * w
        const dy = r() * h
        const len = 8 + r() * 34
        ctx.strokeStyle = `rgba(240, 236, 228, ${0.14 + r() * 0.2})`
        ctx.lineWidth = 1 + r() * 1.1
        ctx.lineCap = "round"
        ctx.beginPath()
        ctx.moveTo(dx, dy)
        ctx.lineTo(dx - len * 0.04, dy + len)
        ctx.stroke()
        ctx.fillStyle = `rgba(255, 246, 226, ${0.28 + r() * 0.3})`
        ctx.beginPath()
        ctx.arc(dx - len * 0.04, dy + len, 1.4 + r() * 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
      addPaperTooth(ctx, w, h, 89, 0.045)
      break
    }

    case "photo-moon": {
      // Quiet crescent moon above layered dusk clouds and soft hills
      paintSky(ctx, w, h, [
        [0, "#242a38"],
        [0.45, "#424b5e"],
        [0.78, "#8c8184"],
        [1, "#d9bea8"],
      ])
      const r = rng(109)
      for (let i = 0; i < 48; i++) {
        ctx.fillStyle = `rgba(250, 244, 232, ${0.18 + r() * 0.55})`
        ctx.beginPath()
        ctx.arc(r() * w, r() * h * 0.65, 0.6 + r() * 1.1, 0, Math.PI * 2)
        ctx.fill()
      }

      // Atmospheric moon glow
      const mx = w * 0.66
      const my = h * 0.3
      const mr = Math.min(w, h) * 0.11
      const halo = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 3.4)
      halo.addColorStop(0, "rgba(252, 242, 220, 0.48)")
      halo.addColorStop(0.45, "rgba(224, 214, 206, 0.14)")
      halo.addColorStop(1, "rgba(224, 214, 206, 0)")
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, w, h)

      // Clean crescent drawn via offscreen cutout
      const moonCanvas = document.createElement("canvas")
      moonCanvas.width = Math.ceil(mr * 3)
      moonCanvas.height = Math.ceil(mr * 3)
      const mctx = moonCanvas.getContext("2d")
      if (mctx) {
        const cx = moonCanvas.width / 2
        const cy = moonCanvas.height / 2
        mctx.fillStyle = "#f7eedb"
        mctx.beginPath()
        mctx.arc(cx, cy, mr, 0, Math.PI * 2)
        mctx.fill()
        mctx.globalCompositeOperation = "destination-out"
        mctx.beginPath()
        mctx.arc(cx + mr * 0.42, cy - mr * 0.24, mr * 0.88, 0, Math.PI * 2)
        mctx.fill()
        ctx.drawImage(moonCanvas, mx - cx, my - cy)
      }

      softCloud(ctx, w * 0.28, h * 0.56, w * 0.34, h * 0.1, "#e8d2be", 0.34, 111)
      softCloud(ctx, w * 0.72, h * 0.64, w * 0.28, h * 0.08, "#e6c9b4", 0.3, 112)
      drawRidge(ctx, w, h, h * 0.74, h * 0.16, "rgba(52, 54, 68, 0.72)", 113)
      drawRidge(ctx, w, h, h * 0.85, h * 0.1, "rgba(32, 34, 44, 0.92)", 114)
      addPaperTooth(ctx, w, h, 115, 0.04)
      break
    }

    case "photo-balcony": {
      // Two quiet empty chairs on a twilight balcony overlooking soft hills
      paintSky(ctx, w, h, [
        [0, "#4c5468"],
        [0.42, "#8e8389"],
        [0.72, "#d8b49e"],
        [1, "#eed3b6"],
      ])
      softCloud(ctx, w * 0.24, h * 0.34, w * 0.26, h * 0.1, "#fbe8d2", 0.58, 121)
      softCloud(ctx, w * 0.76, h * 0.38, w * 0.3, h * 0.11, "#f7e0c9", 0.5, 122)

      // Distant soft ridges
      drawRidge(ctx, w, h, h * 0.58, h * 0.12, "rgba(104, 92, 102, 0.52)", 123)
      drawRidge(ctx, w, h, h * 0.68, h * 0.08, "rgba(74, 68, 76, 0.62)", 124)

      // Balcony floor
      ctx.fillStyle = "#484244"
      ctx.fillRect(0, h * 0.78, w, h * 0.22)

      // Delicate railing
      ctx.strokeStyle = "#312d30"
      ctx.lineWidth = Math.max(2, h * 0.012)
      ctx.beginPath()
      ctx.moveTo(0, h * 0.6)
      ctx.lineTo(w, h * 0.6)
      ctx.stroke()
      ctx.lineWidth = Math.max(1, h * 0.005)
      for (let x = w * 0.04; x < w; x += w * 0.065) {
        ctx.beginPath()
        ctx.moveTo(x, h * 0.6)
        ctx.lineTo(x, h * 0.78)
        ctx.stroke()
      }

      // Small round table & two silhouettes of quiet chairs
      const drawChair = (cx: number, flip: number) => {
        ctx.strokeStyle = "#2b2626"
        ctx.lineWidth = Math.max(2, w * 0.006)
        ctx.beginPath()
        ctx.moveTo(cx - 22 * flip, h * 0.94)
        ctx.lineTo(cx - 24 * flip, h * 0.58)
        ctx.moveTo(cx + 18 * flip, h * 0.94)
        ctx.lineTo(cx + 18 * flip, h * 0.76)
        ctx.moveTo(cx - 22 * flip, h * 0.76)
        ctx.lineTo(cx + 20 * flip, h * 0.76)
        ctx.stroke()
      }
      drawChair(w * 0.31, 1)
      drawChair(w * 0.69, -1)

      ctx.strokeStyle = "#2b2626"
      ctx.lineWidth = Math.max(2.2, w * 0.0065)
      ctx.beginPath()
      ctx.moveTo(w * 0.5, h * 0.94)
      ctx.lineTo(w * 0.5, h * 0.71)
      ctx.moveTo(w * 0.42, h * 0.71)
      ctx.lineTo(w * 0.58, h * 0.71)
      ctx.stroke()

      // Two tiny mugs on table
      ctx.fillStyle = "#efe6d8"
      ctx.fillRect(w * 0.46, h * 0.68, 8, 9)
      ctx.fillRect(w * 0.525, h * 0.68, 8, 9)
      addPaperTooth(ctx, w, h, 129, 0.045)
      break
    }

    case "film-still": {
      // Wide poetic dusk horizon seen past sheer curtain
      paintSky(ctx, w, h, [
        [0, "#3a4354"],
        [0.36, "#6c6d7e"],
        [0.64, "#bc9f96"],
        [0.84, "#e6c9ae"],
        [1, "#c8a991"],
      ])
      softCloud(ctx, w * 0.52, h * 0.48, w * 0.44, h * 0.14, "#fbead6", 0.55, 141)
      softCloud(ctx, w * 0.28, h * 0.56, w * 0.26, h * 0.1, "#f2d6be", 0.45, 142)
      softCloud(ctx, w * 0.78, h * 0.42, w * 0.26, h * 0.09, "#f8e2cc", 0.45, 143)

      const sun = ctx.createRadialGradient(w * 0.62, h * 0.66, 8, w * 0.62, h * 0.66, w * 0.42)
      sun.addColorStop(0, "rgba(255, 244, 222, 0.85)")
      sun.addColorStop(0.32, "rgba(246, 208, 174, 0.34)")
      sun.addColorStop(1, "rgba(246, 208, 174, 0)")
      ctx.fillStyle = sun
      ctx.fillRect(0, 0, w, h)

      drawRidge(ctx, w, h, h * 0.76, h * 0.12, "rgba(74, 68, 76, 0.55)", 144)
      drawRidge(ctx, w, h, h * 0.86, h * 0.08, "rgba(42, 40, 46, 0.82)", 145)

      // Sheer curtain edge softening the left side of the frame
      const cg = ctx.createLinearGradient(0, 0, w * 0.22, 0)
      cg.addColorStop(0, "rgba(246, 240, 230, 0.86)")
      cg.addColorStop(0.5, "rgba(232, 222, 208, 0.34)")
      cg.addColorStop(1, "rgba(232, 222, 208, 0)")
      ctx.fillStyle = cg
      ctx.fillRect(0, 0, w * 0.22, h)
      addPaperTooth(ctx, w, h, 149, 0.04)
      break
    }

    case "closing-moon": {
      // Quiet tiny vignette plate for the back colophon page
      ctx.fillStyle = "#f2ece0"
      ctx.fillRect(0, 0, w, h)
      const cx = w / 2
      const cy = h / 2
      const rad = Math.min(w, h) * 0.38

      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, rad, 0, Math.PI * 2)
      ctx.clip()
      paintSky(ctx, w, h, [
        [0, "#3b4354"],
        [0.65, "#9c8e90"],
        [1, "#e8cfb6"],
      ])
      const halo = ctx.createRadialGradient(cx + rad * 0.2, cy - rad * 0.2, 2, cx + rad * 0.2, cy - rad * 0.2, rad * 0.9)
      halo.addColorStop(0, "rgba(255, 246, 228, 0.55)")
      halo.addColorStop(1, "rgba(255, 246, 228, 0)")
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, w, h)
      drawRidge(ctx, w, h, cy + rad * 0.42, rad * 0.24, "rgba(44, 42, 48, 0.82)", 171)
      ctx.restore()

      ctx.strokeStyle = "rgba(84, 76, 69, 0.28)"
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(cx, cy, rad, 0, Math.PI * 2)
      ctx.stroke()
      addPaperTooth(ctx, w, h, 173, 0.03)
      break
    }
  }
}

interface PaintedPlateProps {
  plate: PaintedPlateId
  width?: number
  height?: number
  alt: string
  className?: string
  style?: React.CSSProperties
}

export const PaintedPlate = React.memo(function PaintedPlate({
  plate,
  width = 640,
  height = 400,
  alt,
  className,
  style,
}: PaintedPlateProps) {
  const ref = React.useRef<HTMLCanvasElement | null>(null)
  React.useEffect(() => {
    if (ref.current) paintPlate(ref.current, plate)
  }, [plate])

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      role="img"
      aria-label={alt}
      className={className}
      style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", ...style }}
    />
  )
})
