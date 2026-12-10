import { load, currentUser, register, login, logout, emailTaken, cancelBooking, doctorById, myFavs } from "../store.js";
import { $, esc, money, doctorCard, bindFavorites, toast, STATUS, DEPOSIT } from "../ui.js";
import { isRefundable } from "../rules.js";
import { greet } from "../utils.js";
import { checkForm, validateName, validateEmail, validatePassword, validatePhone } from "../validators.js";

const loginForm = $("#login");
const registerForm = $("#register");
const verifyForm = $("#verify");
let pending = null;

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!checkForm(loginForm, { email: validateEmail, password: validatePassword })) return;
  if (!(await login(loginForm.elements.email.value, loginForm.elements.password.value))) return toast("Имэйл эсвэл нууц үг буруу.");
  render();
});

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!checkForm(registerForm, { name: validateName, email: validateEmail, phone: validatePhone, password: validatePassword })) return;
  const data = Object.fromEntries(new FormData(registerForm));
  if (emailTaken(data.email)) return toast("Энэ имэйл бүртгэлтэй байна.");
  pending = { data, code: String(1000 + Math.floor(Math.random() * 9000)) };
  $("#demo-code").textContent = pending.code;
  registerForm.hidden = true;
  verifyForm.hidden = false;
  verifyForm.elements.code.focus();
});

verifyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (verifyForm.elements.code.value.trim() !== pending.code) return toast("Код буруу байна.");
  await register(pending.data);
  verifyForm.hidden = true;
  registerForm.hidden = false;
  registerForm.reset();
  render();
});

$("#logout").addEventListener("click", () => {
  logout();
  loginForm.reset();
  render();
});

$("#mine").addEventListener("click", (event) => {
  const code = event.target.dataset.cancel;
  if (!code) return;
  const b = load().bookings.find((x) => x.code === code);
  const message = isRefundable(b.date, b.time) ? "Цуцлах уу? Урьдчилгаа буцаагдана." : "24 цагаас бага үлдсэн тул урьдчилгаа БУЦАХГҮЙ. Цуцлах уу?";
  if (!confirm(message)) return;
  cancelBooking(code);
  render();
});

const favs = $("#favs");
bindFavorites(favs, render);

function render() {
  const user = currentUser();
  const db = load();
  $("#guest").hidden = Boolean(user);
  $("#member").hidden = !user;
  favs.innerHTML = db.doctors.filter((d) => myFavs(db).includes(d.id)).map((d) => doctorCard(d, db)).join("") || '<p class="empty">♡ Дуртай эмч хадгалаагүй байна.</p>';
  if (!user) return;
  $("#hello").textContent = greet(user.name);
  $("#mine").innerHTML = db.bookings.filter((b) => b.userId === user.id).reverse().map((b) => `
    <li class="card row"><div><b>${b.code}</b> · ${esc(doctorById(b.doctorId).name)}<br>📅 ${b.date} ⏰ ${b.time}<br>
    <span class="pill ${b.status}">${STATUS[b.status]}</span> <small>Урьдчилгаа ${money(b.deposit)}: ${DEPOSIT[b.depositState]}</small></div>
    ${b.status === "booked" ? `<button type="button" class="mini" data-cancel="${b.code}">Цуцлах</button>` : ""}</li>`).join("") || '<li class="empty">Захиалга алга.</li>';
}

render();
