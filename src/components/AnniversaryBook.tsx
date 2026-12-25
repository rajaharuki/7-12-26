import React from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Moon, Sun } from "lucide-react"
import {
  computeElapsed,
  formatReadableDate,
  toRoman,
  type StoryData,
} from "@/data/our-story"
import { AmbientPlayer, type AmbientHandle } from "@/components/AmbientPlayer"
const Flowers = React.lazy(() => import("@/components/Flowers"))
import { FloatingHearts, OrnamentMark, Rise, WaxSealSvg } from "@/components/BookIllustrations"
import { MovingFrame } from "@/components/MovingFrame"
import { PaintedPlate } from "@/components/PaintedPlates"

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger)

export type BookTheme = "linen" | "moonlight"

interface PaletteVars {
  desk: string
  deskHi: string
  deskLo: string
  sun: string
  chrome: string
  chromeMuted: string
  chromeLine: string
  chromeLineStrong: string
  chromeHover: string
  paper: string
  edge1: string
  edge2: string
  ink: string
  secondary: string
  muted: string
  hairline: string
  hairlineStrong: string
  accent: string
  cloth: string
  clothDeep: string
  foil: string
  dim: string
}

const PALETTES: Record<BookTheme, PaletteVars> = {
  linen: {
    desk: "#cfe6f7",
    deskHi: "#e6f3fc",
    deskLo: "#b3d4ee",
    sun: "rgba(255, 214, 228, 0.45)",
    chrome: "#2b2a3a",
    chromeMuted: "#4f5873",
    chromeLine: "rgba(43, 34, 38, 0.22)",
    chromeLineStrong: "rgba(43, 34, 38, 0.48)",
    chromeHover: "rgba(43, 34, 38, 0.06)",
    paper: "#fff0f5",
    edge1: "#f6dbe5",
    edge2: "#ecc8d6",
    ink: "#2b2a3a",
    secondary: "#4d4a60",
    muted: "#6a6780",
    hairline: "rgba(43, 34, 38, 0.09)",
    hairlineStrong: "rgba(43, 34, 38, 0.18)",
    accent: "#b04a73",
    cloth: "#fcd9e5",
    clothDeep: "#f3b5cb",
    foil: "#35567a",
    dim: "0",
  },
  moonlight: {
    desk: "#f7d3e0",
    deskHi: "#fbe4ec",
    deskLo: "#efbdd0",
    sun: "rgba(191, 220, 242, 0.45)",
    chrome: "#2b2a3a",
    chromeMuted: "#6b4a62",
    chromeLine: "rgba(43, 42, 58, 0.22)",
    chromeLineStrong: "rgba(43, 42, 58, 0.48)",
    chromeHover: "rgba(43, 42, 58, 0.07)",
    paper: "#fbeaf1",
    edge1: "#e9d1dc",
    edge2: "#d9bdca",
    ink: "#262123",
    secondary: "#4a4245",
    muted: "#6b6064",
    hairline: "rgba(38, 33, 35, 0.1)",
    hairlineStrong: "rgba(38, 33, 35, 0.2)",
    accent: "#b04a73",
    cloth: "#bfdcf2",
    clothDeep: "#8db8dc",
    foil: "#23405e",
    dim: "0.06",
  },
}

const SPREAD_META = [
  { id: "contents", label: "Contents" },
  { id: "timeline", label: "Timeline" },
  { id: "photos", label: "Photographs" },
  { id: "letter", label: "Letter" },
  { id: "film", label: "Film" },
  { id: "closing", label: "Closing" },
] as const

const N = SPREAD_META.length
// Gambar hiasan di halaman Timeline. Ganti path-nya kalau mau foto lain.
const WIDE_ART = "/art/photo-walk.jpg" // melebar di 2 halaman, di belakang teks
const STICKER_ART = "/art/photo-coffee.jpg" // foto bulat yang menimpa halaman

const COVER_PHOTO = "/art/cover-kita.jpg" // foto di sampul buku

const ROTATE_QUERY = "(pointer: coarse) and (orientation: portrait)"
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)

function seededRng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const useIsoLayout = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

interface AnniversaryBookProps {
  story: StoryData
  theme: BookTheme
  onToggleTheme: () => void
  onOpenPhoto: (index: number) => void
  titlePlateSrc?: string
}

export function AnniversaryBook({
  story,
  theme,
  onToggleTheme,
  onOpenPhoto,
  titlePlateSrc,
}: AnniversaryBookProps) {
  const pal = PALETTES[theme]
  const elapsed = React.useMemo(() => computeElapsed(story.startDate), [story.startDate])

  const scrollerRef = React.useRef<HTMLDivElement | null>(null)
  const stageRef = React.useRef<HTMLElement | null>(null)
  const bookRef = React.useRef<HTMLDivElement | null>(null)
  const leafRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const coverRef = React.useRef<HTMLDivElement | null>(null)
  const baseRef = React.useRef<HTMLDivElement | null>(null)
  const stRef = React.useRef<ScrollTrigger | null>(null)
  const seekVideoRef = React.useRef<((sec: number) => void) | null>(null)
  const pending = React.useRef({ to: 0, at: -1e9 })
  const state = React.useRef({ t: 0, c: 0, opened: false, closing: false, idx: -1 })

  const [single, setSingle] = React.useState(false)
  const [size, setSize] = React.useState({ w: 0, h: 0, x: 0, y: 0 })
  const [reduced, setReduced] = React.useState(false)
  const [idx, setIdx] = React.useState(0)
  const [liveSpread, setLiveSpread] = React.useState(0)
  const [ready, setReady] = React.useState(false)
  const [letterOpen, setLetterOpen] = React.useState(false)
  const [tex, setTex] = React.useState({ grain: "", cloth: "" })

  const turns = single ? N * 2 - 1 : N - 1
  const pageOf = (spread: number) => (single ? spread * 2 : spread)
  const spreadOf = (i: number) => (single ? Math.floor(i / 2) : i)

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  React.useEffect(() => {
    const makeTex = (n: number, draw: (ctx: CanvasRenderingContext2D, r: () => number) => void) => {
      const c = document.createElement("canvas")
      c.width = c.height = n
      const ctx = c.getContext("2d")
      if (!ctx) return ""
      draw(ctx, seededRng(n + 23))
      return `url(${c.toDataURL("image/png")})`
    }

    const grain = makeTex(240, (ctx, r) => {
      const img = ctx.createImageData(240, 240)
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 138 + r() * 92
        img.data[i] = v
        img.data[i + 1] = v * 0.94
        img.data[i + 2] = v * 0.86
        img.data[i + 3] = r() < 0.45 ? 18 : 7
      }
      ctx.putImageData(img, 0, 0)
      for (let i = 0; i < 60; i++) {
        const x = r() * 240
        const y = r() * 240
        const a = r() * Math.PI
        const len = 4 + r() * 14
        ctx.strokeStyle = `rgba(92, 78, 62, ${0.035 + r() * 0.075})`
        ctx.lineWidth = 0.6
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len)
        ctx.stroke()
      }
    })

    const cloth = makeTex(180, (ctx, r) => {
      ctx.fillStyle = "#808080"
      ctx.fillRect(0, 0, 180, 180)
      for (let y = 0; y < 180; y += 2) {
        ctx.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.06})`
        ctx.fillRect(0, y, 180, 1)
      }
      for (let x = 0; x < 180; x += 2) {
        ctx.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.06})`
        ctx.fillRect(x, 0, 1, 180)
      }
    })

    setTex({ grain, cloth })
  }, [])

  React.useEffect(() => {
    let cancelled = false
    const t0 = performance.now()
    const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts
    const wait = Promise.race([
      fonts ? fonts.ready : Promise.resolve(),
      new Promise((res) => window.setTimeout(res, 1600)),
    ])
    wait.then(() => {
      if (cancelled) return
      const delay = Math.max(200, 800 - (performance.now() - t0))
      window.setTimeout(() => {
        if (!cancelled) setReady(true)
      }, delay)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useIsoLayout(() => {
    const stage = stageRef.current
    if (!stage) return
    const measure = () => {
      const W = stage.clientWidth
      const H = stage.clientHeight
      const isShort = H <= 500 && W > H
      const isSingle = false // selalu 2 halaman di semua device
      const isNarrow = W < 780 || W / H < 0.96
      const top = isShort ? 44 : 56
      const bot = isShort ? 44 : 56
      const availW = W - (isSingle ? 24 : 72)
      const availH = H - top - bot - (isSingle ? 16 : 24)
      let w: number
      let h: number
      if (isShort) {
        w = Math.min(W - 24, 960)
        h = H - top - bot - 16
      } else if (isNarrow) {
        w = Math.min(W - 16, 960)
        h = Math.min(availH, w * 1.25)
      } else {
        w = Math.max(660, Math.min(availW, availH * 1.48, 1140))
        h = Math.min(availH, w / 1.46)
        w = h * 1.46
      }
      setSingle(isSingle)
      setSize({
        w: Math.round(w),
        h: Math.round(h),
        x: Math.round((W - w) / 2),
        y: Math.round(top + (availH - h) / 2 + (isShort ? 4 : isSingle ? 8 : 12)),
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [])

  const apply = React.useCallback(() => {
    const s = state.current
    const raw = s.opened ? s.t : 0
    const t = reduced ? Math.round(raw) : raw
    const leaves = leafRefs.current

    for (let i = 0; i < leaves.length; i++) {
      const el = leaves[i]
      if (!el) continue
      const p = 0.5 - 0.5 * Math.cos(clamp(t - i, 0, 1) * Math.PI)
      const lift = Math.sin(p * Math.PI)
      el.style.transform = `rotateY(${(-180 * p).toFixed(3)}deg)`
      el.style.zIndex = String(p > 0 && p < 1 ? 900 : p >= 1 ? 100 + i : 600 - i)
      const tutup = s.closing && s.c < 0.5
      el.style.visibility = !tutup && Math.abs(t - i - 0.5) < 2.2 ? "visible" : "hidden"
      el.style.setProperty("--lift", lift.toFixed(3))
      const shades = el.querySelectorAll(":scope > .ap-face > .ap-shade")
      if (shades[0]) (shades[0] as HTMLElement).style.opacity = (p * 0.85).toFixed(3)
      if (shades[1]) (shades[1] as HTMLElement).style.opacity = ((1 - p) * 0.85).toFixed(3)
    }

    if (baseRef.current) {
      baseRef.current.style.visibility = !(s.closing && s.c < 0.5) && t > leaves.length - 2.2 ? "visible" : "hidden"
    }

    const cover = coverRef.current
    if (cover) {
      const c = s.c
      cover.style.transform = `rotateY(${(-180 * c).toFixed(3)}deg)`
      cover.style.zIndex = String(s.closing ? 1000 : c > 0 && c < 1 ? 950 : c >= 1 ? 50 : 1000)
      cover.style.setProperty("--lift", Math.sin(c * Math.PI).toFixed(3))
      cover.style.visibility = single && c >= 1 ? "hidden" : s.closing || t < 1.6 || !s.opened ? "visible" : "hidden"
    }

    const book = bookRef.current
    if (book) {
      const shift = single ? 0 : -25 * (1 - s.c)
      book.style.transform = `translateX(${shift.toFixed(3)}%)`
      book.style.setProperty("--open", String(s.c))
      book.classList.toggle("ap-closing", s.closing)
    }

    const stage = stageRef.current
    if (stage) {
      stage.style.setProperty("--prog", String(turns ? clamp(t / turns, 0, 1) : 0))
    }

    const nextIdx = t >= s.idx ? Math.floor(t + 0.14) : Math.ceil(t - 0.14)
    if (nextIdx !== s.idx && s.opened && s.c > 0.5) {
      s.idx = nextIdx
      setIdx(nextIdx)
      setLiveSpread(single ? Math.floor(nextIdx / 2) : nextIdx)
    }
  }, [reduced, single, turns])

  useIsoLayout(() => {
    const scroller = scrollerRef.current
    if (!scroller || !size.w) return
    const s = state.current
    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: scroller,
        start: "top top",
        end: "bottom bottom",
        snap:
          turns > 0
            ? {
                snapTo: 1 / turns,
                duration: { min: 0.9, max: 1.5 },
                delay: 0.1,
                ease: "sine.inOut",
              }
            : undefined,
      })
      stRef.current = st
      gsap.to(s, {
        t: turns,
        ease: "none",
        scrollTrigger: {
          trigger: scroller,
          start: "top top",
          end: "bottom bottom",
          scrub: reduced ? true : 1.1,
        },
        onUpdate: apply,
      })
    }, scroller)
    apply()
    return () => {
      stRef.current = null
      ctx.revert()
    }
  }, [size.w > 0, turns, apply, reduced])

  const openCover = React.useCallback(() => {
    const s = state.current
    if (s.opened) return
    s.opened = true
    if (reduced) {
      s.c = 1
      apply()
      return
    }
    gsap.to(s, {
      c: 1,
      duration: 1.4,
      ease: "power3.inOut",
      onUpdate: apply,
      onComplete: () => {
        s.idx = 0
        setIdx(0)
        setLiveSpread(0)
      },
    })
    apply()
  }, [apply, reduced])

  const musicRef = React.useRef<AmbientHandle>(null)
  // Video berhenti kalau halamannya dibalik
  React.useEffect(() => {
    document.querySelectorAll("video").forEach((v) => v.pause())
  }, [idx])
  const lockScroll = (on: boolean) => {
    document.documentElement.style.overflow = on ? "hidden" : ""
  }

  // Sebelum sampul disentuh, halaman tidak bisa digeser
  React.useEffect(() => {
    if (!state.current.opened) lockScroll(true)
    return () => lockScroll(false)
  }, [])

  const closeBook = React.useCallback(() => {
    const s = state.current
    if (!s.opened || s.closing) return
    s.closing = true
    lockScroll(true)
    document.querySelectorAll("video").forEach((v) => v.pause())
    musicRef.current?.stop()
    gsap.to(s, { c: 0, duration: reduced ? 0 : 1.6, ease: "power3.inOut", onUpdate: apply })
  }, [apply, reduced])

  // Sentuhan di sampul: browser baru mengizinkan lagu nyala lewat sentuhan
  const tapCover = React.useCallback(() => {
    const s = state.current
    if (s.opened && !s.closing) return
    musicRef.current?.play()
    if (!s.opened) {
      lockScroll(false)
      openCover()
      return
    }
    lockScroll(false)
    window.scrollTo({ top: 0, behavior: "instant" })
    ScrollTrigger.update()
    pending.current = { to: 0, at: 0 }
    gsap.to(s, {
      c: 1,
      duration: reduced ? 0 : 1.6,
      ease: "power3.inOut",
      onUpdate: apply,
      onComplete: () => {
        s.closing = false
        s.idx = 0
        setIdx(0)
        setLiveSpread(0)
        apply()
      },
    })
  }, [apply, openCover, reduced])

  const goTo = React.useCallback(
    (targetPage: number) => {
      const st = stRef.current
      const clamped = clamp(targetPage, 0, turns)
      if (!st || !turns || window.matchMedia(ROTATE_QUERY).matches) return
      if (!state.current.opened || state.current.closing) return
      // geser lewat halaman terakhir = tutup buku
      if (targetPage > turns) {
        closeBook()
        return
      }
      const y = st.start + ((st.end - st.start) * clamped) / turns
      pending.current = { to: clamped, at: performance.now() }
      window.scrollTo({ top: y + 1, behavior: reduced ? "auto" : "smooth" })
    },
    [turns, reduced, closeBook],
  )

  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const tag = (e.target as HTMLElement | null)?.tagName || ""
      if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target as HTMLElement | null)?.isContentEditable) return
      const cur = performance.now() - pending.current.at < 1400 ? pending.current.to : Math.round(state.current.t)
      let next = -1
      if (e.key === "ArrowRight" || e.key === "PageDown") next = cur + 1
      else if (e.key === "ArrowLeft" || e.key === "PageUp") next = cur - 1
      else if (e.key === "Home") next = 0
      else if (e.key === "End") next = turns
      if (next < 0 || next > turns + 1) return
      e.preventDefault()
      goTo(next)
    }

    // Swipe: satu logika untuk mouse dan jari
    let start: { x: number; y: number; id: number } | null = null
    let swiped = false
    const onPointerDown = (e: PointerEvent) => {
      swiped = false
      if (!e.isPrimary || e.button !== 0) return
      if ((e.target as HTMLElement).closest("input, [role=slider]")) return
      start = { x: e.clientX, y: e.clientY, id: e.pointerId }
    }
    const onPointerUp = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return
      const dx = e.clientX - start.x
      const dy = e.clientY - start.y
      start = null
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.3) return
      swiped = true
      const cur = performance.now() - pending.current.at < 1400 ? pending.current.to : Math.round(state.current.t)
      goTo(cur + (dx < 0 ? 1 : -1))
    }
    const onPointerCancel = () => {
      start = null
    }
    // Setelah swipe, jangan sampai foto/tombol ikut ke-klik
    const onClickCapture = (e: MouseEvent) => {
      if (!swiped) return
      swiped = false
      e.preventDefault()
      e.stopPropagation()
    }
    const onDragStart = (e: DragEvent) => e.preventDefault()

    let raf = 0
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduced) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = stage.getBoundingClientRect()
        stage.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3))
        stage.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3))
      })
    }

    window.addEventListener("keydown", onKey)
    stage.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("pointerup", onPointerUp)
    window.addEventListener("pointercancel", onPointerCancel)
    stage.addEventListener("click", onClickCapture, true)
    stage.addEventListener("dragstart", onDragStart)
    stage.addEventListener("pointermove", onPointerMove)
    return () => {
      window.removeEventListener("keydown", onKey)
      stage.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("pointercancel", onPointerCancel)
      stage.removeEventListener("click", onClickCapture, true)
      stage.removeEventListener("dragstart", onDragStart)
      stage.removeEventListener("pointermove", onPointerMove)
      cancelAnimationFrame(raf)
    }
  }, [goTo, turns, reduced])

  const folioNumber = (sp: number, side: number) => sp * 2 + side + 2

  const renderSpread = (sp: number, side: number) => {
    const isLive = liveSpread === sp || reduced
    const cls = `ap-page-inner ${side === 0 ? "side-l" : "side-r"} ${isLive ? "ap-spread-live" : ""}`
    const foot = (label: string) => (
      <div className="ap-page-foot">
        {side === 0 ? (
          <>
            <span className="num">{folioNumber(sp, side)}</span>
            <span>{label}</span>
          </>
        ) : (
          <>
            <span>{label}</span>
            <span className="num">{folioNumber(sp, side)}</span>
          </>
        )}
      </div>
    )

    // Spread 0: Contents (left) + Title Plate (right)
    if (sp === 0) {
      if (side === 0) {
        return (
          <div className={cls}>
            <div className="ap-page-body" style={{ justifyContent: "space-between", gap: 16 }}>
              <div>
                <div className="ap-reveal-item">
                  <p className="ap-label">Contents</p>
                  <h2 className="ap-heading" style={{ fontSize: "clamp(26px, 2.6vw, 32px)", marginTop: 4 }}>
                    <Rise text={"Inside this book"} />
                  </h2>
                </div>

                <ol className="ap-toc ap-reveal-item" style={{ marginTop: 20 }}>
                  {[
                    { sp: 1, title: "Timeline", sub: `From ${formatReadableDate(story.startDate)} to today` },
                    { sp: 2, title: "Photographs", sub: "Four quiet plates" },
                    { sp: 3, title: "A letter", sub: `For ${story.partnerName}` },
                    { sp: 4, title: "Moving frame", sub: "A short keepsake reel" },
                    { sp: 5, title: "Closing note", sub: "For the days ahead" },
                  ].map((item, i) => (
                    <li key={item.sp}>
                      <button type="button" className="ap-toc-btn" onClick={() => goTo(pageOf(item.sp))}>
                        <span className="ap-toc-num">{toRoman(i + 1)}</span>
                        <span className="ap-toc-title">
                          {item.title}
                          <small className="ap-toc-sub">{item.sub}</small>
                        </span>
                        <span className="ap-toc-leader" />
                        <span className="ap-toc-page">{folioNumber(item.sp, 0)}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="ap-reveal-item" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <hr className="ap-rule" />
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
                  <span style={{ fontFamily: "var(--ap-serif)", fontSize: 18, color: "var(--ap-ink)" }}>
                    {elapsed.chapterLabel}
                  </span>
                  <span className="ap-meta">
                    {elapsed.daysTotal} days · since {story.startDate}
                  </span>
                </div>
                <p className="ap-prose" style={{ fontSize: 13.5, color: "var(--ap-muted)" }}>
                  “{story.epigraph}”
                </p>
              </div>
            </div>
            {foot("Contents")}
          </div>
        )
      }

      return (
        <div className={cls}>
          <div
            className="ap-page-body"
            style={{
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
              gap: 16,
            }}
          >
            <div
              className="ap-reveal-item"
              style={{
                width: "90%",
                maxWidth: 360,
                aspectRatio: "4 / 3",
                overflow: "hidden",
                position: "relative",
              }}
            >
              <FloatingHearts />
              {titlePlateSrc ? (
                <img
                  src={titlePlateSrc}
                  alt="Quiet window light"
                  className="ap-fade-img"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    display: "block",
                    mixBlendMode: "multiply",
                  }}
                />
              ) : (
                <PaintedPlate plate="title-window" width={720} height={540} alt="Afternoon window light" />
              )}
            </div>

            <div className="ap-reveal-item" style={{ display: "flex", flexDirection: "column", gap: 6, maxWidth: 320 }}>
              <p className="ap-meta">{formatReadableDate(story.startDate)}</p>
              <h1 className="ap-heading" style={{ fontSize: "clamp(28px, 3.2vw, 40px)" }}>
                <Rise text={story.title} />
              </h1>
              <p className="ap-prose" style={{ fontSize: 16, color: "var(--ap-accent)" }}>
                <span className="ap-script ap-write">{story.subtitle}</span>
              </p>
            </div>

            <div
              className="ap-reveal-item"
              style={{ display: "flex", alignItems: "center", gap: 12, width: "54%", color: "var(--ap-accent)" }}
            >
              <hr className="ap-rule" />
              <OrnamentMark />
              <hr className="ap-rule" />
            </div>

            <p className="ap-reveal-item ap-prose" style={{ fontSize: 13.5, maxWidth: 280, color: "var(--ap-muted)" }}>
              {story.titleNote}
            </p>
          </div>
          {foot(story.title)}
        </div>
      )
    }

    // Spread 1: Timeline (hairline route line, zero SaaS cards)
    if (sp === 1) {
      const firstHalf = story.timeline.slice(0, 3)
      const secondHalf = story.timeline.slice(3)

      if (side === 0) {
        return (
          <div className={cls}>
            <img className="ap-pano kiri" src={WIDE_ART} alt="" />
            <div className="ap-page-body" style={{ gap: 20 }}>
              <div className="ap-reveal-item">
                <p className="ap-label">Chapter I · Timeline</p>
                <h2 className="ap-heading" style={{ fontSize: "clamp(24px, 2.4vw, 30px)", marginTop: 4 }}>
                  <Rise text={"How it began"} />
                </h2>
              </div>

              <div className="ap-route ap-reveal-item" style={{ marginTop: 4 }}>
                {firstHalf.map((entry) => (
                  <article key={entry.id} className="ap-stop">
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                      <span className="ap-meta" style={{ color: "var(--ap-accent)" }}>
                        {entry.date}
                      </span>
                      <span className="ap-label" style={{ fontWeight: 400 }}>
                        · {entry.label}
                      </span>
                    </div>
                    <h3 className="ap-heading" style={{ fontSize: 18 }}>
                      {entry.title}
                    </h3>
                    <p className="ap-prose" style={{ fontSize: 13.5, lineHeight: 1.52 }}>
                      {entry.note}
                    </p>
                  </article>
                ))}
              </div>
            </div>
            {foot("Timeline")}
          </div>
        )
      }

      return (
        <div className={cls}>
          <img className="ap-pano kanan" src={WIDE_ART} alt="" />
          <img className="ap-sticker" src={STICKER_ART} alt="" />
          <div className="ap-page-body" style={{ justifyContent: "space-between", gap: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div className="ap-reveal-item">
                <p className="ap-label">Continued</p>
                <h2 className="ap-heading" style={{ fontSize: "clamp(24px, 2.4vw, 30px)", marginTop: 4 }}>
                  <Rise text={"Quiet milestones"} />
                </h2>
              </div>

              <div className="ap-route ap-reveal-item">
                {secondHalf.map((entry, i) => (
                  <article key={entry.id} className={`ap-stop ${i === secondHalf.length - 1 ? "current" : ""}`}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                      <span className="ap-meta" style={{ color: "var(--ap-accent)" }}>
                        {entry.date}
                      </span>
                      <span className="ap-label" style={{ fontWeight: 400 }}>
                        · {entry.label}
                      </span>
                    </div>
                    <h3 className="ap-heading" style={{ fontSize: 18 }}>
                      {entry.title}
                    </h3>
                    <p className="ap-prose" style={{ fontSize: 13.5, lineHeight: 1.52 }}>
                      {entry.note}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <div className="ap-reveal-item">
              <hr className="ap-rule" style={{ marginBottom: 12 }} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <p className="ap-label">Next 23rd</p>
                  <p className="ap-heading" style={{ fontSize: 20, marginTop: 2 }}>
                    {elapsed.isMonthlyDay ? "Today" : `${elapsed.daysUntilNextMonthly} days`}
                  </p>
                  <p className="ap-meta" style={{ marginTop: 2 }}>
                    {elapsed.nextMonthlyDate}
                  </p>
                </div>
                <div>
                  <p className="ap-label">One year mark</p>
                  <p className="ap-heading" style={{ fontSize: 20, marginTop: 2 }}>
                    {elapsed.daysUntilFirstYear} days
                  </p>
                  <p className="ap-meta" style={{ marginTop: 2 }}>
                    {Number(story.startDate.slice(0, 4)) + 1}-{story.startDate.slice(5)}
                  </p>
                </div>
              </div>
            </div>
          </div>
          {foot(story.startDate)}
        </div>
      )
    }

    // Spread 2: Photographs (crisp vintage matte plates, ZERO rounded cards)
    if (sp === 2) {
      const renderPlate = (photoIndex: number, aspect: string) => {
        const photo = story.photos[photoIndex]
        if (!photo) return null
        return (
          <button
            type="button"
            className="ap-print-btn"
            onClick={() => onOpenPhoto(photoIndex)}
            aria-label={`View ${photo.title}`}
          >
            <div className="ap-print-mat">
              <div className="ap-print-img-wrap" style={{ aspectRatio: aspect }}>
                {photo.src ? (
                  <img
                    src={photo.src}
                    alt={photo.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                ) : (
                  <PaintedPlate plate={photo.plate} width={640} height={420} alt={photo.title} />
                )}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
              <span
                style={{
                  fontFamily: "var(--ap-serif)",
                  fontSize: 13.5,
                  color: "var(--ap-ink)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {photo.title}
              </span>
              <span className="ap-meta" style={{ fontSize: 10.5, flexShrink: 0 }}>
                {photo.date.slice(5)}
              </span>
            </div>
          </button>
        )
      }

      if (side === 0) {
        return (
          <div className={cls}>
            <div className="ap-page-body" style={{ justifyContent: "space-between", gap: 12 }}>
              <div className="ap-reveal-item">
                <p className="ap-label">Chapter II · Photographs</p>
                <h2 className="ap-heading" style={{ fontSize: "clamp(22px, 2.3vw, 28px)", marginTop: 2 }}>
                  <Rise text={"Moments we kept"} />
                </h2>
              </div>
              <div className="ap-reveal-item ap-foto" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {renderPlate(0, "3 / 2")}
                <div style={{ width: "86%" }}>{renderPlate(1, "3 / 2")}</div>
              </div>
            </div>
            {foot("Photographs")}
          </div>
        )
      }

      return (
        <div className={cls}>
          <div className="ap-page-body" style={{ justifyContent: "space-between", gap: 12 }}>
            <div className="ap-reveal-item ap-foto" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ width: "86%", marginLeft: "auto" }}>{renderPlate(2, "3 / 2")}</div>
              {renderPlate(3, "3 / 2")}
            </div>
            <p className="ap-reveal-item ap-prose" style={{ fontSize: 12.5, color: "var(--ap-muted)" }}>
              Sentuh salah satu bingkai untuk melihat lebih dekat.
            </p>
          </div>
          {foot(`For ${story.partnerName}`)}
        </div>
      )
    }

    // Spread 3: Surat di kiri (masuk ke amplop), bunga di kanan
    if (sp === 3) {
      if (side === 0) {
        return (
          <div className={cls}>
            <div className="ap-page-body" style={{ justifyContent: "center", alignItems: "center", textAlign: "center", gap: letterOpen ? 8 : 20 }}>
              {letterOpen ? (
                <>
                  <div className="ap-letter-env">
                    <div className="ap-letter-paper ap-scroller">
                      <p className="ap-heading" style={{ fontSize: 20 }}>{story.letter.salutation}</p>
                      {story.letter.paragraphs.map((para, i) => (
                        <p key={i} className="ap-prose" style={{ fontSize: 13, lineHeight: 1.55 }}>{para}</p>
                      ))}
                      <p className="ap-prose" style={{ fontSize: 13, color: "var(--ap-muted)" }}>{story.letter.closing}</p>
                      <p className="ap-heading" style={{ fontSize: 16 }}>{story.letter.signature}</p>
                    </div>
                    <div className="ap-letter-pocket" />
                  </div>
                  <button type="button" className="ap-quiet-link" onClick={() => setLetterOpen(false)}>Lipat kembali</button>
                </>
              ) : (
                <>
                  <div className="ap-reveal-item" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <p className="ap-label">Chapter III · Letter</p>
                    <h2 className="ap-heading" style={{ fontSize: "clamp(26px, 2.6vw, 32px)" }}>
                      <span className="ap-script ap-write">For {story.partnerName}</span>
                    </h2>
                    <p className="ap-meta">{story.letter.dateLabel}</p>
                  </div>
                  <div className="ap-envelope ap-reveal-item">
                    <button type="button" className="ap-seal-btn" onClick={() => setLetterOpen(true)} aria-label="Break wax seal to open letter">
                      <WaxSealSvg letter="U" />
                    </button>
                  </div>
                  <div className="ap-reveal-item" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, maxWidth: 260 }}>
                    <p className="ap-prose" style={{ fontSize: 13.5, color: "var(--ap-muted)" }}>{story.letter.preface}</p>
                    <button type="button" className="ap-quiet-link" onClick={() => setLetterOpen(true)}>Buka surat</button>
                  </div>
                </>
              )}
            </div>
            {foot("Letter")}
          </div>
        )
      }

      return (
        <div className={cls}>
          <div className="ap-page-body" style={{ alignItems: "center", justifyContent: "center" }}>
            {letterOpen && spreadOf(idx) === 3 ? (
              <React.Suspense fallback={null}>
                <Flowers />
              </React.Suspense>
            ) : (
              <OrnamentMark />
            )}
          </div>
          {foot(story.letter.dateLabel)}
        </div>
      )
    }

    // Spread 4: Moving frame (quiet editorial chapter list + painted cinema reel)
    if (sp === 4) {
      if (side === 0) {
        return (
          <div className={cls}>
            <div className="ap-page-body" style={{ justifyContent: "space-between", gap: 20 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="ap-reveal-item">
                  <p className="ap-label">Chapter IV · Film</p>
                  <h2 className="ap-heading" style={{ fontSize: "clamp(24px, 2.4vw, 30px)", marginTop: 4 }}>
                    <Rise text={story.video.title} />
                  </h2>
                  <p className="ap-prose" style={{ fontSize: 14, marginTop: 8, color: "var(--ap-muted)", maxWidth: "36ch" }}>
                    {story.video.subtitle}
                  </p>
                </div>

                <hr className="ap-rule ap-reveal-item" />

                <div className="ap-reveal-item" style={{ display: "flex", flexDirection: "column" }}>
                  {story.video.chapters.map((ch) => (
                    <button
                      key={ch.label}
                      type="button"
                      onClick={() => seekVideoRef.current?.(ch.timeSec)}
                      style={{
                        appearance: "none",
                        border: 0,
                        borderBottom: "1px solid var(--ap-hairline)",
                        background: "transparent",
                        padding: "12px 0",
                        display: "flex",
                        alignItems: "baseline",
                        gap: 14,
                        textAlign: "left",
                        cursor: "pointer",
                        color: "var(--ap-ink)",
                      }}
                    >
                      <span className="ap-meta" style={{ color: "var(--ap-accent)" }}>
                        {ch.label}
                      </span>
                      <span style={{ fontFamily: "var(--ap-serif)", fontSize: 14.5, color: "var(--ap-secondary)" }}>
                        {ch.caption}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <p className="ap-reveal-item ap-prose" style={{ fontSize: 13, color: "var(--ap-muted)" }}>
                Lagu bukunya otomatis berhenti pas video diputar.
              </p>
            </div>
            {foot("Moving frame")}
          </div>
        )
      }

      return (
        <div className={cls}>
          <div className="ap-page-body" style={{ justifyContent: "center" }}>
            <div className="ap-reveal-item">
              <MovingFrame
                title={story.video.title}
                src={story.video.src}
                durationSec={story.video.durationSec}
                chapters={story.video.chapters}
                reducedMotion={reduced}
                onSeekRef={seekVideoRef}
              />
            </div>
          </div>
          {foot("Film")}
        </div>
      )
    }

    // Spread 5: Closing & serene back-page colophon (ZERO dev/customize UI!)
    if (side === 0) {
      return (
        <div className={cls}>
          <div className="ap-page-body" style={{ justifyContent: "center", gap: 20 }}>
            <div className="ap-reveal-item">
              <p className="ap-label">Chapter V · Closing</p>
              <h2 className="ap-heading" style={{ fontSize: "clamp(26px, 2.7vw, 34px)", marginTop: 6, maxWidth: "16ch" }}>
                <Rise text={story.closingPage.heading} />
              </h2>
            </div>

            <p className="ap-reveal-item ap-prose" style={{ fontSize: 14.5, maxWidth: "38ch" }}>
              {story.closingPage.body}
            </p>

            <div className="ap-reveal-item" style={{ display: "flex", alignItems: "center", gap: 24, paddingTop: 8 }}>
              <button type="button" className="ap-quiet-link" onClick={() => goTo(0)}>
                Kembali ke daftar isi
              </button>
              <p className="ap-reveal-item ap-prose" style={{ fontSize: 12, marginTop: 10, color: "var(--ap-muted)" }}>
                Geser ke kiri sekali lagi buat tutup buku
              </p>
            </div>
          </div>
          {foot("Closing")}
        </div>
      )
    }

    return (
      <div className={cls}>
        <div
          className="ap-page-body"
          style={{
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            gap: 16,
          }}
        >
          <div className="ap-reveal-item ap-fade-art" style={{ width: 196, aspectRatio: "4 / 3", overflow: "hidden", position: "relative" }}>
            <FloatingHearts />
            <img
              src={titlePlateSrc || story.titlePlate}
              alt="Window light vignette"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
                mixBlendMode: "multiply",
              }}
            />
          </div>

          <div className="ap-reveal-item" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <p className="ap-heading" style={{ fontSize: 22 }}>
              {story.title}
            </p>
            <p className="ap-prose" style={{ fontSize: 14, color: "var(--ap-accent)" }}>
              <span className="ap-script ap-write">{story.subtitle}</span>
            </p>
          </div>

          <div
            className="ap-reveal-item"
            style={{ display: "flex", alignItems: "center", gap: 12, width: "44%", color: "var(--ap-hairline-strong)" }}
          >
            <hr className="ap-rule" />
            <OrnamentMark />
            <hr className="ap-rule" />
          </div>

          <p className="ap-reveal-item ap-prose" style={{ fontSize: 13, color: "var(--ap-muted)", maxWidth: 260 }}>
            {story.closingPage.endnote}
          </p>
        </div>
        {foot(story.letter.dateLabel)}
      </div>
    )
  }

  const renderFace = (sp: number, side: number, key: string, back = false) => (
    <div className={`ap-face ap-page ${back ? "ap-back" : ""}`} key={key}>
      {renderSpread(sp, side)}
      <div className="ap-fx ap-grain" />
      <div className={`ap-fx ${side === 0 ? "ap-gutter-l" : "ap-gutter-r"}`} />
      <div className="ap-fx ap-light" />
      <div className="ap-fx ap-dimmer" />
      <div className="ap-fx ap-shade" />
    </div>
  )

  const coverFace = (
    <div
      className="ap-face ap-cover"
      onClick={tapCover}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && tapCover()}
      aria-label="Open anniversary book"
    >
      <div className="ap-fx ap-cloth-tex" />
      <div className="ap-fx ap-cover-spine" />
      <div className="ap-cover-frame" />
      <div className="ap-cover-body">
        <img className="ap-cover-photo" src={COVER_PHOTO} alt="Foto kita berdua" />
        <span style={{ fontFamily: "var(--ap-mono)", fontSize: 11.5, color: "var(--ap-foil)", fontVariantNumeric: "tabular-nums" }}>
          {formatReadableDate(story.startDate)}
        </span>
        <h1 style={{ margin: 0, fontFamily: "var(--ap-serif)", fontSize: "clamp(28px, 3.8vw, 44px)", fontWeight: 400, lineHeight: 1.06, letterSpacing: "-0.02em" }}>
          {story.title}
        </h1>
        <span style={{ fontFamily: "var(--ap-serif)", fontSize: 17, color: "var(--ap-foil)" }}>
          <span className="ap-script ap-write">{story.subtitle}</span>
        </span>
        <div style={{ marginTop: 10, opacity: 0.8 }}>
          <OrnamentMark />
        </div>
        <span style={{ marginTop: 14, fontSize: 13 }}>Sentuh sampulnya buat buka</span>
      </div>
    </div>
  )

  const leaves: { front: React.ReactNode; back: React.ReactNode }[] = []
  if (single) {
    for (let p = 0; p < N * 2 - 1; p++) {
      leaves.push({
        front: renderFace(Math.floor(p / 2), p % 2, `sf-${p}`),
        back: null,
      })
    }
  } else {
    for (let i = 0; i < N - 1; i++) {
      leaves.push({
        front: renderFace(i, 1, `df-${i}`),
        back: renderFace(i + 1, 0, `db-${i}`, true),
      })
    }
  }
  leafRefs.current.length = leaves.length

  const curSpread = spreadOf(idx)
  const pageLabel = single ? `p. ${idx + 2}` : `pp. ${idx * 2 + 2}–${idx * 2 + 3}`

  const vars = {
    "--ap-h": "100svh",
    "--ap-serif": '"Crimson Pro", Georgia, "Times New Roman", serif',
    "--ap-sans": '"Cormorant Garamond", Georgia, serif',
    "--ap-mono": '"Cormorant Garamond", Georgia, serif',
    "--ap-desk": pal.desk,
    "--ap-desk-hi": pal.deskHi,
    "--ap-desk-lo": pal.deskLo,
    "--ap-sun": pal.sun,
    "--ap-chrome": pal.chrome,
    "--ap-chrome-muted": pal.chromeMuted,
    "--ap-chrome-line": pal.chromeLine,
    "--ap-chrome-line-strong": pal.chromeLineStrong,
    "--ap-chrome-hover": pal.chromeHover,
    "--ap-paper": pal.paper,
    "--ap-edge-1": pal.edge1,
    "--ap-edge-2": pal.edge2,
    "--ap-ink": pal.ink,
    "--ap-secondary": pal.secondary,
    "--ap-muted": pal.muted,
    "--ap-hairline": pal.hairline,
    "--ap-hairline-strong": pal.hairlineStrong,
    "--ap-accent": pal.accent,
    "--ap-cloth": pal.cloth,
    "--ap-cloth-deep": pal.clothDeep,
    "--ap-foil": pal.foil,
    "--ap-dim": pal.dim,
    "--ap-grain": tex.grain || "none",
    "--ap-cloth-tex": tex.cloth || "none",
  } as React.CSSProperties

  return (
    <div className={`ap-root ${single ? "ap-single" : ""}`} style={vars}>
      <div
        ref={scrollerRef}
        className="ap-scroller"
        style={{ height: `calc(100svh * ${(1 + turns * 0.78).toFixed(2)})` }}
      >
        <section ref={stageRef} className="ap-stage" aria-label={story.title}>
          <header className="ap-bar ap-top">
            <div className="ap-wordmark">
              <span>{story.title}</span>
              <span className="ap-wordmark-sub"><span className="ap-script ap-write">{story.subtitle}</span></span>
            </div>

            <nav aria-label="Chapters">
              <ul className="ap-tabs">
                {SPREAD_META.map((item, i) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="ap-tab"
                      aria-current={curSpread === i ? "true" : undefined}
                      onClick={() => goTo(pageOf(i))}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <button
              type="button"
              className="ap-chrome-link"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === "linen" ? "moonlight" : "linen"} theme`}
            >
              {theme === "linen" ? <Moon size={15} strokeWidth={1.5} /> : <Sun size={15} strokeWidth={1.5} />}
              <span>{theme === "linen" ? "Moonlight" : "Linen"}</span>
            </button>
          </header>

          <div className="ap-3d">
            <div
              ref={bookRef}
              className="ap-book"
              style={{
                left: size.x,
                top: size.y,
                width: size.w,
                height: size.h,
                visibility: size.w ? "visible" : "hidden",
              }}
            >
              <div className="ap-boards" />
              <div className="ap-under ap-under-l" />
              <div className="ap-under ap-under-r" />
              <div ref={baseRef} className="ap-leaf" style={{ zIndex: 1 }}>
                {renderFace(N - 1, 1, "base")}
              </div>
              {leaves.map((leaf, i) => (
                <div
                  key={`${single ? "s" : "d"}-${i}`}
                  ref={(el) => {
                    leafRefs.current[i] = el
                  }}
                  className="ap-leaf"
                >
                  {leaf.front}
                  {leaf.back}
                </div>
              ))}
              <div ref={coverRef} className="ap-leaf" style={{ zIndex: 1000 }}>
                {coverFace}
                {!single && renderFace(0, 0, "cover-back", true)}
              </div>
            </div>
          </div>

          <footer className="ap-bar ap-bottom">
            <AmbientPlayer ref={musicRef} title={story.music.title} src={story.music.src} />

            <span className="ap-folio-mono" aria-live="polite">
              {pageLabel}
            </span>

            <span className="ap-meta">Geser buat balik halaman</span>
          </footer>

          <div className="ap-progress" />
        </section>
      </div>
    </div>
  )
}
