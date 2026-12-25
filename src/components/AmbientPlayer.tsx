import React from "react"
import { Pause, Play, Volume2, VolumeX } from "lucide-react"

interface AmbientPlayerProps {
  title: string
  src?: string
}

const CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
  [146.83, 220.0, 261.63, 329.63], // Dm9
  [130.81, 196.0, 246.94, 293.66], // Cmaj9
  [116.54, 174.61, 220.0, 293.66], // Bbmaj7
  [130.81, 196.0, 220.0, 261.63], // C6
]

const MELODY: number[] = [
  523.25, 440.0, 392.0, 329.63, 392.0, 440.0, 523.25, 587.33,
  523.25, 392.0, 349.23, 329.63, 293.66, 329.63, 392.0, 440.0,
]

export interface AmbientHandle {
  play: () => void
  stop: () => void
}

export const AmbientPlayer = React.forwardRef<AmbientHandle, AmbientPlayerProps>(function AmbientPlayer({ title, src }, ref) {
  const [playing, setPlaying] = React.useState(false)
  const [muted, setMuted] = React.useState(false)
  const [songFailed, setSongFailed] = React.useState(false)
  const audioRef = React.useRef<HTMLAudioElement | null>(null)
  const synthRef = React.useRef<{ ctx: AudioContext; master: GainNode; timer: number } | null>(null)

  const stopSynth = React.useCallback(() => {
    const eng = synthRef.current
    if (!eng) return
    window.clearInterval(eng.timer)
    try {
      eng.master.gain.setTargetAtTime(0.0001, eng.ctx.currentTime, 0.25)
      window.setTimeout(() => {
        eng.ctx.close().catch(() => {})
      }, 450)
    } catch {
      // ignore
    }
    synthRef.current = null
  }, [])

  const startSynth = React.useCallback(() => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const master = ctx.createGain()
    master.gain.value = muted ? 0.0001 : 0.15

    const lp = ctx.createBiquadFilter()
    lp.type = "lowpass"
    lp.frequency.value = 1600
    lp.Q.value = 0.55

    master.connect(lp)
    lp.connect(ctx.destination)

    let step = 0
    const tick = () => {
      const now = ctx.currentTime
      const chord = CHORDS[Math.floor(step / 2) % CHORDS.length]
      if (step % 2 === 0) {
        chord.forEach((freq, i) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = "sine"
          osc.frequency.value = freq
          gain.gain.setValueAtTime(0.0001, now)
          gain.gain.linearRampToValueAtTime(0.1 / (i * 0.2 + 1), now + 0.55)
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4)
          osc.connect(gain)
          gain.connect(master)
          osc.start(now)
          osc.stop(now + 4.6)
        })
      }

      const bell = ctx.createOscillator()
      const bellGain = ctx.createGain()
      bell.type = "triangle"
      bell.frequency.value = MELODY[step % MELODY.length]
      bellGain.gain.setValueAtTime(0.0001, now + 0.14)
      bellGain.gain.linearRampToValueAtTime(0.085, now + 0.18)
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0)
      bell.connect(bellGain)
      bellGain.connect(master)
      bell.start(now + 0.12)
      bell.stop(now + 2.2)

      step += 1
    }

    tick()
    const timer = window.setInterval(tick, 2200)
    synthRef.current = { ctx, master, timer }
  }, [muted])

  React.useEffect(() => {
    if (audioRef.current) audioRef.current.muted = muted
    if (synthRef.current) {
      synthRef.current.master.gain.setTargetAtTime(muted ? 0.0001 : 0.15, synthRef.current.ctx.currentTime, 0.08)
    }
  }, [muted])

  React.useEffect(() => stopSynth, [stopSynth])

  // Lagu buku mati pas video diputar
  React.useEffect(() => {
    const hush = () => {
      audioRef.current?.pause()
      stopSynth()
      setPlaying(false)
    }
    window.addEventListener("film-play", hush)
    return () => window.removeEventListener("film-play", hush)
  }, [stopSynth])

  const togglePlay = () => {
    if (!playing) document.querySelectorAll("video").forEach((v) => v.pause())
    if (src && !songFailed && audioRef.current) {
      if (playing) {
        audioRef.current.pause()
        setPlaying(false)
      } else {
        audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
      }
      return
    }
    if (playing) {
      stopSynth()
      setPlaying(false)
    } else {
      startSynth()
      setPlaying(true)
    }
  }

  // Dipanggil buku: nyala pas dibuka, mati pas ditutup
  React.useImperativeHandle(ref, () => ({
    play() {
      if (synthRef.current) return
      const audio = audioRef.current
      if (src && !songFailed && audio) {
        audio.play().then(() => setPlaying(true)).catch((err: Error) => {
          if (err.name === "NotAllowedError") return
          setSongFailed(true)
          startSynth()
          setPlaying(true)
        })
        return
      }
      startSynth()
      setPlaying(true)
    },
    stop() {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
      stopSynth()
      setPlaying(false)
    },
  }), [src, songFailed, startSynth, stopSynth])

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
      {src && <audio ref={audioRef} src={src} loop onEnded={() => setPlaying(false)} onError={() => setSongFailed(true)} />}
      <button
        type="button"
        className="ap-chrome-link"
        onClick={togglePlay}
        aria-label={playing ? "Pause music" : "Play music"}
      >
        {playing ? <Pause size={15} strokeWidth={1.5} /> : <Play size={15} strokeWidth={1.5} />}
        <span>{title}</span>
      </button>
      {playing && (
        <button
          type="button"
          className="ap-chrome-link"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? "Unmute music" : "Mute music"}
        >
          {muted ? <VolumeX size={15} strokeWidth={1.5} /> : <Volume2 size={15} strokeWidth={1.5} />}
        </button>
      )}
    </div>
  )
})
