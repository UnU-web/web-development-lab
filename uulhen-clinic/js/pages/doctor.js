import { load, update, addToCart, currentUser, doctorById } from "../store.js";
import { $, esc, avatar, money, stars, specialty, toast, updateCartCount, depositWarning } from "../ui.js";
import { ratingOf, depositFor } from "../rules.js";
import { slotPicker } from "./slotPicker.js";
import { validateMessage } from "../validators.js";

const doctor = doctorById(new URLSearchParams(location.search).get("id")) ?? load().doctors[0];
document.title = `${doctor.name} — Үүлхэн клиник`;
const s = specialty(doctor.specialty);

$("#profile").innerHTML = `
  <div class="card face-large">${avatar(doctor)}</div>
  <div>
    <h1>${esc(doctor.name)}</h1>
    <p class="pill">${s.icon} ${s.label} · ${doctor.experience} жилийн туршлага · ${doctor.visits}+ үзлэг</p>
    <p>${esc(doctor.bio)}</p>
    <p id="rating"></p>
    <p>Үзлэг: <strong>${money(doctor.price)}</strong> · Урьдчилгаа 10%: <strong>${money(depositFor(doctor.price))}</strong></p>
  </div>`;

$("#warning").innerHTML = depositWarning();

let picked = null;
const add = $("#add");
const showPicker = () => {
  picked = null;
  add.disabled = true;
  slotPicker($("#slots"), doctor.id, (value) => {
    picked = value;
    add.disabled = !value;
  }, Object.fromEntries(new URLSearchParams(location.search)));
};
add.addEventListener("click", () => {
  const error = addToCart(picked);
  if (error) return toast(error);
  updateCartCount();
  toast("Сагсанд нэмлээ 🧺 Захиалгаа баталгаажуулна уу.");
  $("#go-cart").hidden = false;
});
showPicker();

function renderReviews() {
  const db = load();
  const list = db.reviews.filter((r) => r.doctorId === doctor.id && !r.hidden).reverse();
  const { average, count } = ratingOf(doctor.id, db.reviews);
  $("#rating").innerHTML = `${stars(average)} <b>${average.toFixed(1)}</b> (${count} үнэлгээ)`;
  $("#reviews").innerHTML = list.map((r) => `<li class="card"><p>${stars(r.stars)} <b>${esc(r.name)}</b> <small>${r.date}${r.sample ? " · жишээ" : ""}</small></p><p>${esc(r.text)}</p></li>`).join("") || "<li>Одоогоор сэтгэгдэл алга.</li>";
}

const form = $("#review-form");
const user = currentUser();
form.hidden = !user;
$("#review-login").hidden = Boolean(user);
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = form.elements.text.value;
  const error = validateMessage(text);
  $('[data-error="text"]', form).textContent = error;
  if (error) return;
  update((db) => {
    // нэг хэрэглэгч нэг эмчид нэг сэтгэгдэл (дахин бичвэл шинэчилнэ)
    db.reviews = db.reviews.filter((r) => !(r.doctorId === doctor.id && r.userId === user.id));
    db.reviews.push({ id: Date.now(), doctorId: doctor.id, userId: user.id, name: user.name, stars: Number(form.elements.stars.value), text: text.trim(), date: new Date().toLocaleDateString("sv-SE") });
  });
  form.reset();
  renderReviews();
  toast("Сэтгэгдэл нэмэгдлээ ⭐");
});
renderReviews();
