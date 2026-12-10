// Эмнэлгийн дүрмүүд (цэвэр функцууд)
export const TIMES = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

export const depositFor = (price) => Math.round((price * 0.1) / 100) * 100;

export const toDateString = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const slotTime = (date, time) => new Date(`${date}T${time}:00`);

// Цагаас 24-өөс дээш цагийн өмнө цуцалбал урьдчилгаа буцна
export const isRefundable = (date, time, now = new Date()) => slotTime(date, time) - now >= 24 * 60 * 60 * 1000;

// Бүх цагийг нь хаасан бол тэр өдөр чөлөөтэй
export const onLeave = (doctor, date, blocked) =>
  TIMES.every((time) => blocked.some((b) => b.doctorId === doctor.id && b.date === date && b.time === time));

// Нэг чиглэлд хэд хэдэн эмч байвал өдөр өнжөөд ээлжилнэ. Нэг нь чөлөө авбал нөгөө нь орлоно.
export function onDuty(doctor, date, doctors, blocked = []) {
  const team = doctors.filter((d) => d.specialty === doctor.specialty && !onLeave(d, date, blocked)).sort((a, b) => a.id - b.id);
  if (!team.length) return false;
  const day = Math.floor(slotTime(date, "12:00").getTime() / 86400000);
  return team[day % team.length].id === doctor.id;
}

export function slotsFor(doctor, date, bookings, blocked, now = new Date(), doctors = [doctor]) {
  if (!onDuty(doctor, date, doctors, blocked)) return [];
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

// Нийт хэдэн хэрэглэгч ♥ дарсан бэ
export const heartCount = (doctorId, userFavs = {}) => Object.values(userFavs).filter((list) => list.includes(doctorId)).length;

// Санал болгох оноо: 5★ = +2, 4★ = +1, 3★ = 0, 2★ = -1, 1★ = -2, дээр нь ♥ тус бүр +1
export function recommendScore(doctor, reviews, userFavs = {}) {
  const points = reviews.filter((r) => r.doctorId === doctor.id && !r.hidden).reduce((sum, r) => sum + r.stars - 3, 0);
  return points + heartCount(doctor.id, userFavs);
}

export const recommended = (doctors, reviews, userFavs = {}, n = 3) =>
  [...doctors]
    .sort((a, b) => recommendScore(b, reviews, userFavs) - recommendScore(a, reviews, userFavs) || b.experience - a.experience)
    .slice(0, n);
