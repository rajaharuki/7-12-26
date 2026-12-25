import React from "react"
import { Pause, Play } from "lucide-react"
import { formatTimecode, type VideoChapter } from "@/data/our-story"

interface MovingFrameProps {
  title: string
  src?: string
  durationSec: number
  chapters: VideoChapter[]
  reducedMotion: boolean
  onSeekRef?: React.MutableRefObject<((sec: number) => void) | null>
}

export function MovingFrame({
  title,
  src,
  durationSec,
  chapters,
  reducedMotion,
  onSeekRef,
}: MovingFrameProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null)
  const dustRef = React.useRef<HTMLCanvasElement | null>(null)
  const [playing, setPlaying] = React.useState(false)
  const [time, setTime] = React.useState(0)
  const [realDuration, setRealDuration] = React.useState(durationSec)

  const effectiveDuration = src ? realDuration || durationSec : durationSec

  const activeIdx = React.useMemo(() => {
    let idx = 0
    for (let i = 0; i < chapters.length; i++) {
      if (time >= chapters[i].timeSec) idx = i
    }
    return idx
  }, [chapters, time])

  const activeChapter = chapters[activeIdx]

  const seek = React.useCallback(
    (sec: number) => {
      const clamped = Math.max(0, Math.min(effectiveDuration, sec))
      setTime(clamped)
      if (src && videoRef.current) videoRef.current.currentTime = clamped
    },
    [effectiveDuration, src],
  )

  React.useEffect(() => {
    if (onSeekRef) onSeekRef.current = seek
  }, [onSeekRef, seek])

  React.useEffect(() => {
    if (src || !playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      setTime((prev) => (prev + dt >= durationSec ? 0 : prev + dt))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [src, playing, durationSec])

  React.useEffect(() => {
    if (src) return
    const canvas = dustRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const w = canvas.width
    const h = canvas.height
    ctx.clearRect(0, 0, w, h)
    for (let i = 0; i < 20; i++) {
      const bx = ((i * 73) % 100) / 100
      const by = ((i * 41) % 100) / 100
      const mx = (((bx + time * (0.006 + (i % 4) * 0.002)) % 1) + 1) % 1
      const my = (((by - time * (0.004 + (i % 3) * 0.0015)) % 1) + 1) % 1
      const r = 1 + (i % 3) * 0.65
      ctx.beginPath()
      ctx.arc(mx * w, my * h, r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 248, 232, ${0.18 + (i % 5) * 0.07})`
      ctx.fill()
    }
  }, [src, time])

  const togglePlay = () => {
    if (src && videoRef.current) {
      if (playing) {
        videoRef.current.pause()
        setPlaying(false)
      } else {
        videoRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
        // Layar HP pendek: videonya langsung layar penuh biar kelihatan jelas
        if (window.innerHeight < 500) {
          const v = videoRef.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void }
          if (v.requestFullscreen) v.requestFullscreen().then(() => { v.controls = true }).catch(() => {})
          else v.webkitEnterFullscreen?.()
          v.onfullscreenchange = () => { v.controls = document.fullscreenElement === v }
        }
      }
      return
    }
    setPlaying((p) => !p)
  }

  // Slow calm Ken Burns progress within each chapter
  const chapterStart = activeChapter?.timeSec ?? 0
  const nextStart = chapters[activeIdx + 1]?.timeSec ?? durationSec
  const localProg = Math.max(0, Math.min(1, (time - chapterStart) / Math.max(1, nextStart - chapterStart)))
  const scale = reducedMotion ? 1 : 1.02 + localProg * 0.06
  const panX = reducedMotion ? 0 : (activeIdx % 2 === 0 ? -1 : 1) * (localProg * 1.6 - 0.8)

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: src ? "9 / 16" : "3 / 2",
          maxWidth: src ? "calc((100svh - 300px) * 0.5625)" : undefined,
          alignSelf: "center",
          overflow: "hidden",
          background: "#fbf8f1",
          padding: 4,
          boxShadow: "0 1px 3px rgba(28, 24, 20, 0.12), 0 0 0 1px rgba(38, 35, 32, 0.08)",
        }}
      >
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#2a2d34" }}>
          {src ? (
            <video
              ref={videoRef}
              src={src}
              playsInline
              preload="metadata"
              poster="/media/poster.jpg"
              onPlay={() => { window.dispatchEvent(new Event("film-play")); setPlaying(true) }}
              onPause={() => setPlaying(false)}
              style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
              onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => setRealDuration(e.currentTarget.duration || durationSec)}
              onEnded={() => setPlaying(false)}
            />
          ) : (
            <>
              {chapters.map((ch, idx) => (
                <img
                  key={ch.label}
                  src={ch.src}
                  alt={ch.caption}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                    opacity: idx === activeIdx ? 1 : 0,
                    transform: idx === activeIdx ? `scale(${scale.toFixed(4)}) translateX(${panX.toFixed(2)}%)` : "scale(1.02)",
                    transition: "opacity 900ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
              ))}
              <canvas
                ref={dustRef}
                width={640}
                height={426}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
                aria-hidden="true"
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(to top, rgba(24, 20, 18, 0.62) 0%, transparent 46%)",
                  pointerEvents: "none",
                }}
              />
              {activeChapter && (
                <p
                  style={{
                    position: "absolute",
                    left: 20,
                    right: 20,
                    bottom: 14,
                    margin: 0,
                    textAlign: "center",
                    fontFamily: "Crimson Pro, Georgia, serif",
                    fontSize: 15,
                    color: "#f8f3e9",
                    textShadow: "0 1px 6px rgba(18, 16, 14, 0.45)",
                    pointerEvents: "none",
                  }}
                >
                  {activeChapter.caption}
                </p>
              )}
            </>
          )}

          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? `Pause ${title}` : `Play ${title}`}
            style={{
              position: "absolute",
              inset: 0,
              background: "transparent",
              border: 0,
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
            }}
          >
            {!playing && (
              <span
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  background: "rgba(245, 240, 230, 0.9)",
                  color: "#262320",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Play size={16} strokeWidth={1.5} style={{ marginLeft: 2 }} />
              </span>
            )}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          type="button"
          className="ap-quiet-link"
          onClick={togglePlay}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0 }}
        >
          {playing ? <Pause size={14} strokeWidth={1.5} /> : <Play size={14} strokeWidth={1.5} />}
          <span>{playing ? "Pause" : "Play"}</span>
        </button>

        <input
          type="range"
          min={0}
          max={effectiveDuration}
          step={0.1}
          value={Math.min(time, effectiveDuration)}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Seek film"
          className="ap-range"
          style={{ flex: 1 }}
        />

        <span className="ap-meta" style={{ minWidth: 74, textAlign: "right" }}>
          {formatTimecode(time)} / {formatTimecode(effectiveDuration)}
        </span>
      </div>
    </div>
  )
}
