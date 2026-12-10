// Эмнэлгийн дүрмүүд (цэвэр функцууд)
export const TIMES = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];

export const depositFor = (price) => Math.round((price * 0.1) / 100) * 100;

export const toDateString = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const slotTime = (date, time) => new Date(`${date}T${time}:00`);

// Цагаас 24-өөс дээш цагийн өмнө цуцалбал урьдчилгаа буцна
export const isRefundable = (date, time, now = new Date()) => slotTime(date, time) - now >= 24 * 60 * 60 * 1000;

export function slotsFor(doctor, date, bookings, blocked, now = new Date()) {
  if (!doctor.days.includes(slotTime(date, "12:00").getDay())) return [];
  return TIMES.map((time) => {
    const same = (x) => x.doctorId === doctor.id && x.date === date && x.time === time;
    let status = "free";
    if (slotTime(date, time) <= now) status = "past";
    else if (bookings.some((b) => same(b) && b.status !== "cancelled")) status = "taken";
    else if (blocked.some(same)) status = "blocked";
    return { time, status };
  });
}

export function ratingOf(doctorId, reviews) {
  const list = reviews.filter((r) => r.doctorId === doctorId && !r.hidden);
  const average = list.length ? list.reduce((s, r) => s + r.stars, 0) / list.length : 0;
  return { average, count: list.length };
}

// Санал болгох оноо. Цөөн үнэлгээтэй эмч хэт дээш гарахгүйн тулд
// 5 ширхэг "4.0" үнэлгээ нэмж дунджилна. Дээр нь туршлага, үзлэгийн тоо.
export function recommendScore(doctor, reviews) {
  const { average, count } = ratingOf(doctor.id, reviews);
  const fair = (average * count + 4 * 5) / (count + 5);
  return fair * 20 + Math.min(doctor.experience, 20) * 0.4 + Math.min(doctor.visits / 100, 10) * 0.5;
}

export const recommended = (doctors, reviews, n = 3) =>
  [...doctors].sort((a, b) => recommendScore(b, reviews) - recommendScore(a, reviews)).slice(0, n);
