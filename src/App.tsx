import React from "react"
import { OUR_STORY } from "@/data/our-story"
import { AnniversaryBook, type BookTheme } from "@/components/AnniversaryBook"
import { PhotoLightbox } from "@/components/PhotoLightbox"

export default function App() {
  const [theme, setTheme] = React.useState<BookTheme>("linen")
  const [activePhotoIndex, setActivePhotoIndex] = React.useState<number | null>(null)

  return (
    <>
      <AnniversaryBook
        story={OUR_STORY}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "linen" ? "moonlight" : "linen"))}
        onOpenPhoto={(idx) => setActivePhotoIndex(idx)}
        titlePlateSrc={OUR_STORY.titlePlate}
      />

      <PhotoLightbox
        photos={OUR_STORY.photos}
        activeIndex={activePhotoIndex}
        onClose={() => setActivePhotoIndex(null)}
        onChangeIndex={(idx) => setActivePhotoIndex(idx)}
      />
    </>
  )
}
