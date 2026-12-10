import { load, update, ADMIN, adminBook, cancelBooking, finishBooking, doctorById, freeSlots } from "../store.js";
import { $, esc, money, stars, specialty, toast, STATUS, DEPOSIT } from "../ui.js";
import { initTabs } from "../tabs.js";
import { SPECIALTIES } from "../data.js";
import { ratingOf, toDateString, onLeave, TIMES } from "../rules.js";
import { average } from "../utils.js";
import { slotPicker } from "./slotPicker.js";
import { readImage } from "../image.js";
import { checkForm, validateName, validatePhone } from "../validators.js";

const loginForm = $("#admin-login");
const panel = $("#panel");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const { email, password } = Object.fromEntries(new FormData(loginForm));
  if (email !== ADMIN.email || password !== ADMIN.password) return toast("Нэвтрэх мэдээлэл буруу.");
  update((db) => (db.admin = true));
  start();
});
$("#admin-logout").addEventListener("click", () => {
  update((db) => (db.admin = false));
  location.reload();
});

const options = () => load().doctors.map((d) => `<option value="${d.id}">${esc(d.name)} — ${specialty(d.specialty).label}</option>`).join("");

function renderStats() {
  const db = load();
  const today = toDateString(new Date());
  const kept = db.bookings.filter((b) => b.depositState === "kept").reduce((s, b) => s + b.deposit, 0);
  const visible = db.reviews.filter((r) => !r.hidden);
  $("#stats").innerHTML = [
    ["Өнөөдрийн захиалга", db.bookings.filter((b) => b.date === today && b.status !== "cancelled").length],
    ["Хүлээгдэж буй", db.bookings.filter((b) => b.status === "booked").length],
    ["Дундаж үнэлгээ", average(...visible.map((r) => r.stars)).toFixed(1)],
    ["Буцаагаагүй урьдчилгаа", money(kept)],
  ].map(([label, value]) => `<div class="card stat"><b>${value}</b><small>${label}</small></div>`).join("");
}

function renderBookings() {
  const list = [...load().bookings].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  $("#bookings").innerHTML = list.map((b) => `<tr>
    <td>${b.date}<br><b>${b.time}</b></td><td>${esc(b.name)}<br><a href="tel:${esc(b.phone)}">${esc(b.phone)}</a>${b.note ? `<br><small>${esc(b.note)}</small>` : ""}</td>
    <td>${esc(doctorById(b.doctorId).name)}</td><td>${b.code}</td>
    <td><span class="pill ${b.status}">${STATUS[b.status]}</span><br><small>${money(b.deposit)} ${DEPOSIT[b.depositState]}</small></td>
    <td>${b.status === "booked" ? `<button class="mini" data-act="done" data-code="${b.code}">Ирсэн</button> <button class="mini" data-act="noshow" data-code="${b.code}">Ирээгүй</button> <button class="mini" data-act="cancel" data-code="${b.code}">Цуцлах</button>` : ""}</td></tr>`).join("");
}
$("#bookings").addEventListener("click", (event) => {
  const { act, code } = event.target.dataset;
  if (!act) return;
  if (act === "cancel") cancelBooking(code, true);
  else finishBooking(code, act === "done");
  renderBookings();
  renderStats();
});

// ===== Утсаар захиалга =====
const phoneForm = $("#phone-form");
let picked = null;
function phonePicker(preset = {}) {
  picked = null;
  slotPicker($("#phone-slots"), Number(phoneForm.elements.doctor.value), (value) => (picked = value), preset, (id, date, time) => {
    phoneForm.elements.doctor.value = id;
    phonePicker({ date, time });
  });
}
phoneForm.elements.doctor.addEventListener("change", phonePicker);
phoneForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!checkForm(phoneForm, { name: validateName, phone: validatePhone })) return;
  if (!picked) return toast("Өдөр, цаг сонгоно уу.");
  const code = adminBook(picked, { name: phoneForm.elements.name.value.trim(), phone: phoneForm.elements.phone.value.trim(), note: "Утсаар" });
  if (!code) return toast("Энэ цаг авагдсан байна.");
  $("#phone-result").textContent = `✅ Захиалга бүртгэлээ. Үйлчлүүлэгчид хэлэх код: ${code}`;
  phoneForm.elements.name.value = "";
  phoneForm.elements.phone.value = "";
  phonePicker();
  renderBookings();
  renderStats();
});

// ===== Эмчийн цаг =====
const schedule = $("#schedule-form");
function renderSchedule() {
  const id = Number(schedule.elements.doctor.value);
  const date = schedule.elements.date.value;
  const slots = freeSlots(id, date);
  const label = { free: "Сул", taken: "Захиалгатай", blocked: "Хаасан", past: "Өнгөрсөн" };
  $("#schedule").innerHTML = slots.map((s) => `<button type="button" class="chip ${s.status}" data-time="${s.time}" ${s.status === "free" || s.status === "blocked" ? "" : "disabled"}>${s.time}<br><small>${label[s.status]}</small></button>`).join("") || "<p>Энэ өдөр эмч амарна (ээлж эсвэл чөлөө).</p>";
}
schedule.addEventListener("change", renderSchedule);
$("#day-off").addEventListener("click", () => {
  const doctorId = Number(schedule.elements.doctor.value);
  const date = schedule.elements.date.value;
  update((db) => {
    const leave = onLeave({ id: doctorId }, date, db.blocked);
    db.blocked = db.blocked.filter((b) => !(b.doctorId === doctorId && b.date === date));
    if (!leave) TIMES.forEach((time) => db.blocked.push({ doctorId, date, time }));
  });
  const db = load();
  const waiting = db.bookings.filter((b) => b.doctorId === doctorId && b.date === date && b.status === "booked").length;
  const leave = onLeave({ id: doctorId }, date, db.blocked);
  toast(leave ? `Чөлөө бүртгэлээ.${waiting ? ` ${waiting} захиалгатай хүнд залгаж мэдэгдэнэ үү!` : ""}` : "Чөлөөг болиуллаа.");
  renderSchedule();
});
$("#schedule").addEventListener("click", (event) => {
  const button = event.target.closest("[data-time]");
  if (!button) return;
  const slot = { doctorId: Number(schedule.elements.doctor.value), date: schedule.elements.date.value, time: button.dataset.time };
  update((db) => {
    const i = db.blocked.findIndex((b) => b.doctorId === slot.doctorId && b.date === slot.date && b.time === slot.time);
    if (i >= 0) db.blocked.splice(i, 1);
    else db.blocked.push(slot);
  });
  renderSchedule();
});

// ===== Эмч нар =====
function renderDoctors() {
  const db = load();
  $("#doctor-rows").innerHTML = db.doctors.map((d) => {
    const r = ratingOf(d.id, db.reviews);
    return `<tr><td><a href="doctor.html?id=${d.id}">${esc(d.name)}</a></td><td>${specialty(d.specialty).label}</td><td>${d.experience} жил</td><td>${r.average.toFixed(1)} (${r.count})</td>
    <td><input type="number" min="0" step="1000" value="${d.price}" data-price="${d.id}" aria-label="${esc(d.name)} үнэ"></td></tr>`;
  }).join("");
  [phoneForm.elements.doctor, schedule.elements.doctor].forEach((select) => {
    const value = select.value;
    select.innerHTML = options();
    if (value) select.value = value;
  });
}
$("#doctor-rows").addEventListener("change", (event) => {
  const id = Number(event.target.dataset.price);
  update((db) => (db.doctors.find((d) => d.id === id).price = Math.max(0, Number(event.target.value))));
  toast("Үнэ шинэчлэгдлээ.");
});

const doctorForm = $("#doctor-form");
doctorForm.elements.specialty.innerHTML = SPECIALTIES.map((s) => `<option value="${s.id}">${s.label}</option>`).join("");
doctorForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!checkForm(doctorForm, { name: (v) => (v.trim().length < 2 ? "Нэр оруулна уу." : "") })) return;
  const { name, specialty: spec, experience, price } = Object.fromEntries(new FormData(doctorForm));
  const file = doctorForm.elements.photo.files[0];
  let photo = "";
  try {
    if (file) photo = await readImage(file);
  } catch {
    return toast("Зургийг уншиж чадсангүй. JPG эсвэл PNG сонгоно уу.");
  }
  update((db) => db.doctors.push({ id: Math.max(...db.doctors.map((d) => d.id)) + 1, name: name.trim(), photo, specialty: spec, experience: Number(experience), price: Number(price), visits: 0, days: [0, 1, 2, 3, 4, 5, 6], bio: "Манай шинэ эмч.", look: ["#ffd9c0", "#3a2a20", db.doctors.length % 4, "#b8ead9", false] }));
  doctorForm.reset();
  renderDoctors();
  toast("Эмч нэмэгдлээ.");
});

// ===== Сэтгэгдэл, санал =====
function renderReviews() {
  const db = load();
  $("#all-reviews").innerHTML = [...db.reviews].reverse().map((r) => `<li class="card row"><div>${stars(r.stars)} <b>${esc(r.name)}</b> → ${esc(doctorById(r.doctorId).name)}<br>${esc(r.text)}${r.hidden ? ' <span class="pill">нуусан</span>' : ""}</div><button class="mini" data-hide="${r.id}">${r.hidden ? "Харуулах" : "Нуух"}</button></li>`).join("");
  $("#all-feedback").innerHTML = [...db.feedback].reverse().map((f) => `<li class="card"><b>${esc(f.name)}</b> · ${esc(f.email)} <small>${f.date}</small><p>${esc(f.message)}</p></li>`).join("") || '<li class="empty">Санал хүсэлт ирээгүй. Нүүр хуудаснаас илгээж үзээрэй.</li>';
}
$("#all-reviews").addEventListener("click", (event) => {
  const id = Number(event.target.dataset.hide);
  if (!id) return;
  update((db) => {
    const r = db.reviews.find((x) => x.id === id);
    r.hidden = !r.hidden;
  });
  renderReviews();
  renderStats();
});

function start() {
  loginForm.hidden = true;
  panel.hidden = false;
  renderDoctors();
  schedule.elements.date.value = toDateString(new Date(Date.now() + 86400000));
  renderStats();
  renderBookings();
  renderReviews();
  renderSchedule();
  phonePicker();
  const sections = [...panel.querySelectorAll("[data-panel]")];
  initTabs($("#admin-tabs"), sections.map((s) => ({ id: s.dataset.panel, label: s.dataset.label })), (id) => {
    sections.forEach((s) => (s.hidden = s.dataset.panel !== id));
    if (id === "schedule") renderSchedule();
    if (id === "phone") phonePicker();
  });
}

if (load().admin) start();
