import type { PaintedPlateId } from "@/components/PaintedPlates"

export interface TimelineEntry {
  id: string
  date: string
  label: string
  title: string
  note: string
}

export interface PhotoEntry {
  id: string
  date: string
  title: string
  caption: string
  plate: PaintedPlateId
  src: string
}

export interface VideoChapter {
  timeSec: number
  label: string
  caption: string
  src: string
}

export interface StoryData {
  title: string
  subtitle: string
  partnerName: string
  startDate: string
  epigraph: string
  titleNote: string
  titlePlate: string
  timeline: TimelineEntry[]
  photos: PhotoEntry[]
  letter: {
    salutation: string
    dateLabel: string
    preface: string
    paragraphs: string[]
    closing: string
    signature: string
  }
  video: {
    title: string
    subtitle: string
    src?: string // Optional: set to "/media/our-video.mp4" to play a real video file
    durationSec: number
    chapters: VideoChapter[]
  }
  music: {
    title: string
    src?: string // Optional: set to "/media/our-song.mp3" to play a real audio file
  }
  closingPage: {
    heading: string
    body: string
    endnote: string
  }
}

export const OUR_STORY: StoryData = {
  title: "A Little Place Called Us",
  subtitle: "For sayanggg",
  partnerName: "sayanggg",
  startDate: "2026-05-23",
  epigraph: "baca pelan pelann aja yaa sayangg",
  titleNote: "ini mungkinn bukan hari jadian kitaa, tapi ini awal dari semuanyaa",
  titlePlate: "/art/title-window.jpg",
  timeline: [
    {
      id: "t1",
      date: "2026-05-23",
      label: "Day one",
      title: "Hari kita mulai",
      note: "From a conversation that stayed open a little too late to become ordinary. Mulai hari itu,disaat abis absyardd, distulahh hari dmana kitaa mulai *pacaran*",
    },
    {
      id: "t2",
      date: "2026-06-23",
      label: "Month I",
      title: "Satu bulan pertama",
      note: "Learning each other's quiet habits - akuu mulaii tau kebiasaan kamuu, kesukaan kmuu, dan hal hal yg kamu mau lakuin sama akuu",
    },
    {
      id: "t3",
      date: "2026-08-23",
      label: "Month III",
      title: "beberapa hal yang kita lewatin sama sama",
      note: "Three months in, and silence stopped needing to be filled. dimanaa mulaii ada ketidakcocokann, aada keributann, sampe di titikk call punn tanpa suaraa, banyakk waktu yang dimintaa, tapi dsini lahh kesabaran kita diujii",
    },
    {
      id: "t4",
      date: "2026-10-23",
      label: "Month V",
      title: "sempet diujung tanduk",
      note: "Longer weeks, tired evenings, and check-ins that always arrived right on time. Thank you for staying with me, even when days get heavy.",
    },
    {
      id: "t5",
      date: "2026-11-23",
      label: "Month VI",
      title: "Setengah tahun",
      note: "Half a year of choosing each other in quiet ways. banyak kehangatann, pelajaran dari tiap tiapp masalah yang ada, makasihh ya udah disini karna sayangnya kamu ke akuu",
    },
    {
      id: "t6",
      date: "2026-12-23",
      label: "Today",
      title: "Sampai di halaman ini",
      note: "Seven months since 23 May 2026. masihh banyak hal yang blm kita lewatinn sayangg, tp aku yakinn, kita bisa dan pasti bisa, slogan elektro tu *bisa, harus bisa, pasti bisa* asekkk",
    },
  ],
  photos: [
    {
      id: "p1",
      date: "2026-05-23",
      title: "First slow afternoon",
      caption: "harii dmanaa akuu di temeninn, ditungguinn, di semangatinn, dann dibersihinn mukaa aku abiss arakk arakaann, makasihh yaa sayangggg",
      plate: "photo-curtain",
      src: "/art/photo-curtain.jpg",
    },
    {
      id: "p2",
      date: "2026-06-14",
      title: "CERIA",
      caption: "harii dmnaa aku datengg ke acaraa pacarr akuuu, walaupunn telatt, tapii akuu mauu usahainn datengg buatt ituu dann semagngatinn sayangg, makasihh yaa sayangg udaah jadii mc dann berjuangg banyakk di acara ituu sebagai div acaraa jugaa hehee. bangga aku sama saayangg",
      plate: "photo-coffee",
      src: "/art/photo-coffee.jpg",
    },
    {
      id: "p3",
      date: "2026-07-28",
      title: "Evening lane",
      caption: "hall dmnaa kitaa pulangg, dstuu kadangg sama samaa sedihh karnaa berpisahh pas mau pulangg, akwoakkaw asekk asoyyy",
      plate: "photo-walk",
      src: "/art/photo-walk.jpg",
    },
    {
      id: "p4",
      date: "2026-09-09",
      title: "photobotth",
      caption: "harii dimana kitaa photobooth, walaupunn ada banyakk ke keosann, ke blok m, ke kemangg, balikk lg ke blok m, tpii kitaa dstu tetep kasihh senyum terbaikk kitaa untuk momentt terbaikk aseekkkkk heheee",
      plate: "photo-rain",
      src: "/art/photo-rain.jpg",
    },
  ],
  letter: {
    salutation: "Untuk sayanggg,",
    dateLabel: "23 Desember 2026",
    preface: "surat yang aku tuliss buat kamuu hehe, jujurr ga banyaak. klikk di lilin buatt buka.",
    paragraphs: [
      "kaloo diitung darii 23 mei, udaah 7 bulan nihh sayangg bareng samaa akuu. waktu ituu aneh yaa kadang cepett, kadang kerasa aku udahh kenall km, tapii ternyataa aku masihhh jauh dr kataa kenal kamuu ",
      "Thank you for being a soft place in the middle of noisy weeks. akuu sukaa kamuu, cintaa kamuu, andd a little things yang kamu sukaa lakuinn, cutee aku wkwkwk, nutupp mulutt akuu kloo lgii nyocoss baeee",
      "I do not promise that every day ahead will be effortless. Tapi aku mau tetepp hadir dengan cara yang jujur, tenang, dan ngga buruu buru, satu halaman demi satu halaman kitaa buka bareng barengg yaa sayangg.",
      "maakasih yaa udaah jadi rumah kecil yang hangat sayanggg. Semoga bulan-bulan setelahh inii masih selembut ini, dan halaman ini selalu ada saat kamu pengen pulang sebentar.",
    ],
    closing: "Always choose u,",
    signature: " yang selalu pulang ke kamu",
  },
  video: {
    title: "Moving frame",
    subtitle: "Potongan perjalanan kita, dari awal sampai hari ini.",
    src: "/media/kenangan.mp4",
    durationSec: 37,
    chapters: [
      { timeSec: 0, label: "00:00", caption: "awal perjalanan kitaa", src: "" },
      { timeSec: 6, label: "00:06", caption: "makasih udah banyak kasih perubahan", src: "" },
      { timeSec: 12, label: "00:12", caption: "ngewarnain hidupp aku", src: "" },
      { timeSec: 18, label: "00:18", caption: "buatt aku tauu cintaa dan sayangg", src: "" },
      { timeSec: 24, label: "00:24", caption: "eksplore duniaa barengg kamuu", src: "" },
      { timeSec: 30, label: "00:30", caption: "buatt akuu teruss berjuang", src: "" },
    ],
  },
  music: {
    title: "Quiet dusk",
    src: "/media/lagu.mp3",
  },
  closingPage: {
    heading: "Masih banyak halaman yang kosong",
    body: "Ini baru bab awal. Setiap tanggal 23, setiap sore yang tenang, dan setiap cerita kecil yang belum kita jalani punya tempatnya sendiri di buku ini.",
    endnote: "Disimpan khusus untuk sayanggg sejak 23 May 2026.",
  },
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"]

export function toRoman(num: number): string {
  if (num >= 1 && num <= ROMAN.length) return ROMAN[num - 1]
  return String(num)
}

export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y || 2026, (m || 5) - 1, d || 23)
}

export function formatReadableDate(iso: string): string {
  return parseLocalDate(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export interface ElapsedSummary {
  daysTotal: number
  monthsCompleted: number
  daysUntilNextMonthly: number
  nextMonthlyDate: string
  daysUntilFirstYear: number
  isMonthlyDay: boolean
  chapterLabel: string
}

export function computeElapsed(startIso: string, now = new Date()): ElapsedSummary {
  const start = parseLocalDate(startIso)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const msPerDay = 86_400_000
  const daysTotal = Math.max(0, Math.round((today.getTime() - start.getTime()) / msPerDay))

  let monthsCompleted =
    (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth())
  if (today.getDate() < start.getDate()) monthsCompleted = Math.max(0, monthsCompleted - 1)
  if (today < start) monthsCompleted = 0

  const dayOfMonth = start.getDate()
  let nextMonthDate = new Date(today.getFullYear(), today.getMonth(), dayOfMonth)
  if (nextMonthDate <= today) {
    nextMonthDate = new Date(today.getFullYear(), today.getMonth() + 1, dayOfMonth)
  }
  const daysUntilNextMonthly = Math.max(
    0,
    Math.round((nextMonthDate.getTime() - today.getTime()) / msPerDay),
  )

  const firstYear = new Date(start.getFullYear() + 1, start.getMonth(), start.getDate())
  const daysUntilFirstYear = Math.max(
    0,
    Math.round((firstYear.getTime() - today.getTime()) / msPerDay),
  )

  const isMonthlyDay = today.getDate() === dayOfMonth && today >= start
  const chapterLabel =
    monthsCompleted > 0 ? `Month ${toRoman(monthsCompleted)}` : `Day ${daysTotal}`

  return {
    daysTotal,
    monthsCompleted,
    daysUntilNextMonthly,
    nextMonthlyDate: nextMonthDate.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    daysUntilFirstYear,
    isMonthlyDay,
    chapterLabel,
  }
}

export function formatTimecode(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`
}