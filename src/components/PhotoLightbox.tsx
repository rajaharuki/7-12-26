import React from "react"
import { ArrowLeft, ArrowRight, X } from "lucide-react"
import { formatReadableDate, type PhotoEntry } from "@/data/our-story"
import { PaintedPlate } from "@/components/PaintedPlates"

interface PhotoLightboxProps {
  photos: PhotoEntry[]
  activeIndex: number | null
  onClose: () => void
  onChangeIndex: (idx: number) => void
}

export function PhotoLightbox({
  photos,
  activeIndex,
  onClose,
  onChangeIndex,
}: PhotoLightboxProps) {
  React.useEffect(() => {
    if (activeIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight") onChangeIndex((activeIndex + 1) % photos.length)
      if (e.key === "ArrowLeft") onChangeIndex((activeIndex - 1 + photos.length) % photos.length)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [activeIndex, photos.length, onClose, onChangeIndex])

  if (activeIndex === null) return null
  const photo = photos[activeIndex]
  if (!photo) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 120,
        background: "rgba(22, 20, 18, 0.72)",
        backdropFilter: "blur(6px)",
        display: "grid",
        placeItems: "center",
        padding: 24,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 720,
          background: "#f5f0e6",
          color: "#262320",
          borderRadius: 2,
          padding: 24,
          boxShadow: "0 28px 64px rgba(14, 12, 10, 0.38)",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          <div>
            <p className="ap-meta" style={{ color: "#70665d" }}>
              {formatReadableDate(photo.date)} · {activeIndex + 1} / {photos.length}
            </p>
            <h3 className="ap-heading" style={{ fontSize: 24, marginTop: 4, color: "#262320" }}>
              {photo.title}
            </h3>
          </div>
          <button
            type="button"
            className="ap-round-arrow"
            onClick={onClose}
            aria-label="Close photograph"
            style={{ color: "#262320", borderColor: "rgba(38, 35, 32, 0.28)" }}
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <div
          style={{
            width: "100%",
            aspectRatio: "16 / 10",
            overflow: "hidden",
            background: "#ebe4d6",
          }}
        >
          {photo.src ? (
            <img
              src={photo.src}
              alt={photo.title}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          ) : (
            <PaintedPlate plate={photo.plate} width={960} height={600} alt={photo.title} />
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <p
            style={{
              margin: 0,
              fontFamily: "Newsreader, Georgia, serif",
              fontSize: 16,
              lineHeight: 1.55,
              color: "#544c45",
              maxWidth: "48ch",
            }}
          >
            {photo.caption}
          </p>

          <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
            <button
              type="button"
              className="ap-round-arrow"
              aria-label="Previous photograph"
              onClick={() => onChangeIndex((activeIndex - 1 + photos.length) % photos.length)}
              style={{ color: "#262320", borderColor: "rgba(38, 35, 32, 0.28)" }}
            >
              <ArrowLeft size={16} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              className="ap-round-arrow"
              aria-label="Next photograph"
              onClick={() => onChangeIndex((activeIndex + 1) % photos.length)}
              style={{ color: "#262320", borderColor: "rgba(38, 35, 32, 0.28)" }}
            >
              <ArrowRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
