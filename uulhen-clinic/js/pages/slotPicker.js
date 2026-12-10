// Өдөр, цаг сонгох хэсэг (өвчтөн болон админ хоёул ашиглана)
import { escapeHtml } from "../echo.js";
import { load, freeSlots, doctorById } from "../store.js";
import { slotTime, toDateString } from "../rules.js";

const WEEK = ["Ня", "Да", "Мя", "Лх", "Пү", "Ба", "Бя"];

export function nextDates(doctor, days = 14) {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return toDateString(d);
  }).filter((date) => doctor.days.includes(slotTime(date, "12:00").getDay()));
}

const goToDoctor = (id, date, time) => (location.href = `doctor.html?id=${id}&date=${date}&time=${time}`);

function emptyMessage(doctorId, date, slots) {
  const doctor = doctorById(doctorId);
  const others = load()
    .doctors.filter((d) => d.specialty === doctor.specialty && d.id !== doctorId)
    .map((d) => ({ d, free: freeSlots(d.id, date).filter((s) => s.status === "free") }))
    .filter((x) => x.free.length);
  const reason = slots.length ? "Энэ өдрийн цаг дууссан." : "😴 Эмч энэ өдөр амарна.";
  return `<p><b>${reason}</b></p>` + others.map(({ d, free }) => `<p>💡 Оронд нь <b>${escapeHtml(d.name)}</b> эмч ажиллана:</p>
    <div class="chips">${free.map((s) => `<button type="button" class="chip time" data-swap="${d.id}" data-at="${s.time}">${s.time}</button>`).join("")}</div>`).join("");
}

export function slotPicker(container, doctorId, onPick, preset = {}, onSwap = goToDoctor) {
  const dates = nextDates(doctorById(doctorId));
  let date = dates.find((d) => freeSlots(doctorId, d).some((s) => s.status === "free")) ?? dates[0];
  let time = null;
  if (dates.includes(preset.date)) {
    date = preset.date;
    if (freeSlots(doctorId, date).some((s) => s.time === preset.time && s.status === "free")) time = preset.time;
  }

  function render() {
    container.innerHTML = `
      <div class="chips" role="group" aria-label="Өдөр">${dates.map((d) => `<button type="button" class="chip" data-date="${d}" aria-pressed="${d === date}">${d.slice(5)} ${WEEK[slotTime(d, "12:00").getDay()]}</button>`).join("")}</div>
      <div class="chips" role="group" aria-label="Цаг">${freeSlots(doctorId, date).map((s) => `<button type="button" class="chip time" data-time="${s.time}" aria-pressed="${s.time === time}" ${s.status === "free" ? "" : "disabled"}>${s.time}</button>`).join("")}</div>
      ${freeSlots(doctorId, date).some((s) => s.status === "free") ? "" : emptyMessage(doctorId, date, freeSlots(doctorId, date))}`;
  }

  container.onclick = (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.swap) return onSwap(Number(button.dataset.swap), date, button.dataset.at);
    if (button.dataset.date) {
      date = button.dataset.date;
      time = null;
    } else time = button.dataset.time;
    render();
    container.querySelector(button.dataset.date ? `[data-date="${date}"]` : `[data-time="${time}"]`).focus();
    onPick(time ? { doctorId, date, time } : null);
  };
  render();
  if (time) onPick({ doctorId, date, time });
}
