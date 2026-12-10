// Бүх эмч, эмнэлэг, сэтгэгдэл зохиомол жишээ өгөгдөл.
export const SPECIALTIES = [
  { id: "internal", label: "Дотор", icon: "🫁", symptom: "Ходоод, ядаргаа, даралт" },
  { id: "pediatric", label: "Хүүхэд", icon: "🧸", symptom: "Хүүхэд халуурах, ханиах" },
  { id: "dental", label: "Шүд", icon: "🦷", symptom: "Шүд өвдөх, буйл цус гарах" },
  { id: "skin", label: "Арьс", icon: "🌸", symptom: "Батга, тууралт, загатнах" },
  { id: "eye", label: "Нүд", icon: "👀", symptom: "Хараа муудах, нүд улайх" },
  { id: "heart", label: "Зүрх", icon: "💗", symptom: "Цээжээр өвдөх, зүрх дэлсэх" },
  { id: "women", label: "Эмэгтэйчүүд", icon: "🌷", symptom: "Сарын тэмдэг, жирэмсний хяналт" },
];

// Pexels-ийн үнэгүй stock зургууд (загвар хүмүүс, жинхэнэ эмч биш)
const pexels = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop`;

// days: 0=Ням, 1=Даваа ... 6=Бямба
export const DOCTORS = [
  { id: 1, photo: pexels(4227059), name: "Э. Номин", specialty: "internal", experience: 12, price: 50000, visits: 940, days: [1, 2, 3, 4, 5], bio: "Тайван тайлбарладаг, урьдчилан сэргийлэхэд анхаардаг.", look: ["#ffd9c0", "#4a3028", 1, "#d9ccff", true] },
  { id: 2, photo: pexels(29995617), name: "Б. Тэмүүлэн", specialty: "pediatric", experience: 8, price: 45000, visits: 1210, days: [1, 3, 5, 6], bio: "Хүүхдүүдийг айлгахгүй үздэг, наалт бэлэглэдэг.", look: ["#f6c9a4", "#2b2230", 0, "#b8ead9", false] },
  { id: 3, photo: pexels(38618420), name: "С. Анужин", specialty: "dental", experience: 6, price: 40000, visits: 620, days: [2, 3, 4, 6], bio: "Өвдөлтгүй эмчилгээг эрхэмлэдэг.", look: ["#ffe0c7", "#6b3f2a", 2, "#ffd3b6", false] },
  { id: 4, photo: pexels(12660379), name: "Г. Мөнх-Эрдэнэ", specialty: "heart", experience: 18, price: 70000, visits: 780, days: [1, 2, 4], bio: "Зүрхний оношилгоо, даралтын хяналт.", look: ["#efc19d", "#55515c", 0, "#bfe3ff", true] },
  { id: 5, photo: pexels(32254665), name: "О. Сарнай", specialty: "skin", experience: 9, price: 55000, visits: 860, days: [1, 2, 3, 5, 6], bio: "Арьсны арчилгааг энгийн үгээр зөвлөдөг.", look: ["#ffdcc4", "#8a4b32", 3, "#ffc4d8", false] },
  { id: 6, photo: pexels(5998474), name: "Д. Хулан", specialty: "women", experience: 15, price: 60000, visits: 990, days: [1, 3, 4, 5], bio: "Нууцлалыг чандлан сахиж, анхааралтай сонсдог.", look: ["#f9d0ae", "#201a24", 2, "#ffe89a", true] },
  { id: 7, photo: pexels(19438563), name: "Ж. Билгүүн", specialty: "eye", experience: 5, price: 38000, visits: 410, days: [2, 4, 5, 6], bio: "Хараа шалгалт, нүдний шилний зөвлөгөө.", look: ["#ffd6b8", "#3a2a20", 3, "#c9f0c0", true] },
  { id: 8, photo: pexels(35914331), name: "Т. Ариунаа", specialty: "pediatric", experience: 14, price: 50000, visits: 1350, days: [1, 2, 4, 5], bio: "Эцэг эхэд ойлгомжтой зөвлөгөө өгдөг.", look: ["#f3c6a2", "#5a2f3a", 1, "#ffd3b6", false] },
];

const REVIEW_TEXTS = [
  [1, 5, "Саруул", "Их тайван тайлбарласан, асуултад бүгдэд нь хариулсан."],
  [1, 4, "Ганаа", "Сайн эмч байна, 10 минут хүлээсэн."],
  [2, 5, "Уянга", "Хүү маань огт уйлаагүй!"],
  [2, 5, "Бямбаа", "Маш эелдэг."],
  [2, 5, "Нараа", "Дахин энэ эмчид үзүүлнэ."],
  [3, 5, "Тэнгис", "Шүдээ эмчлүүлэхээс айдаг байсан, өвдөөгүй."],
  [3, 4, "Мишээл", "Цэвэрхэн, хурдан."],
  [4, 5, "Дорж", "Шинжилгээг сайн тайлбарласан."],
  [4, 5, "Цэцгээ", "Туршлагатай нь мэдрэгдсэн."],
  [5, 4, "Анударь", "Зөвлөсөн арчилгаа тус болсон."],
  [6, 5, "Золоо", "Яаралгүй сонссон."],
  [7, 4, "Эрхэм", "Хараагаа шалгуулахад амар байлаа."],
  [8, 5, "Оюука", "Охиндоо тохирох зөвлөгөө авлаа."],
  [8, 4, "Баяраа", "Дараалалгүй орсон."],
];

export const REVIEWS = REVIEW_TEXTS.map(([doctorId, stars, name, text], i) => ({
  id: i + 1, doctorId, stars, name, text, date: `2026-11-${String(i + 5).padStart(2, "0")}`, userId: null, sample: true,
}));

export const PRICES = [
  ["Анхан шатны үзлэг", "38,000 – 70,000₮"],
  ["Давтан үзлэг (7 хоногт)", "25,000₮"],
  ["Цусны ерөнхий шинжилгээ", "18,000₮"],
  ["Хэт авиан оношилгоо", "45,000₮"],
  ["Зүрхний цахилгаан бичлэг", "20,000₮"],
  ["Шүдний чулуу цэвэрлэх", "60,000₮"],
];

export const PHOTOS = [
  { id: 1, title: "Хүлээн авах хэсэг", place: "1 давхар", date: "2026-09-01", likes: 12, tags: ["бүртгэл"], color: "#ffd3b6", icon: "🛎️" },
  { id: 2, title: "Хүүхдийн тоглоомын булан", place: "1 давхар", date: "2026-09-12", likes: 24, tags: ["хүүхэд"], color: "#ffe89a", icon: "🧸" },
  { id: 3, title: "Шүдний кабинет", place: "2 давхар", date: "2026-10-03", likes: 8, tags: ["шүд"], color: "#b8ead9", icon: "🦷" },
  { id: 4, title: "Лаборатори", place: "2 давхар", date: "2026-10-18", likes: 15, tags: ["шинжилгээ"], color: "#d9ccff", icon: "🔬" },
  { id: 5, title: "Оношилгооны өрөө", place: "3 давхар", date: "2026-11-02", likes: 6, tags: ["оношилгоо"], color: "#bfe3ff", icon: "🩺" },
  { id: 6, title: "Амрах цайны булан", place: "3 давхар", date: "2026-11-20", likes: 19, tags: ["амралт"], color: "#ffc4d8", icon: "🍵" },
];
