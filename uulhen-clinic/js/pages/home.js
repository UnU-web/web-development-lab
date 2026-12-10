import "../experiment.js";
import { load, update } from "../store.js";
import { SPECIALTIES, PRICES } from "../data.js";
import { $, doctorCard, bindFavorites, toast } from "../ui.js";
import { recommended, toDateString } from "../rules.js";
import { checkForm, validateName, validateEmail, validateMessage } from "../validators.js";

$("#finder-tab").insertAdjacentHTML("beforeend", SPECIALTIES.map((s) => `<option value="${s.id}">${s.label}: ${s.symptom}</option>`).join(""));
$("#finder-date").min = toDateString(new Date());

$("#symptoms").innerHTML = SPECIALTIES.map((s) => `
  <a class="card symptom" href="doctors.html?tab=${s.id}"><span class="big-icon">${s.icon}</span><b>${s.label}</b><small>${s.symptom}</small></a>`).join("");

const top = $("#recommended");
const render = () => {
  const db = load();
  top.innerHTML = recommended(db.doctors, db.reviews, db.userFavs).map((d, i) => doctorCard(d, db, ["🥇 №1 санал", "🥈 №2", "🥉 №3"][i])).join("");
};
bindFavorites(top, render);
render();

$("#prices").innerHTML = PRICES.map(([name, price]) => (price === null ? `<tr><th colspan="2"><h3>${name}</h3></th></tr>` : `<tr><th scope="row">${name}</th><td>${price}</td></tr>`)).join("") +
  `<tr><td colspan="2"><small>* mmarket.mn, enereltmanal.mn, intermed.mn сайтад нийтэлсэн үнэ. Бусад нь баримжаа үнэ.</small></td></tr>`;

// Санал хүсэлтийн form (Лаб 9)
const form = $("#feedback");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!checkForm(form, { name: validateName, email: validateEmail, message: validateMessage })) return;
  const data = Object.fromEntries(new FormData(form));
  update((db) => db.feedback.push({ ...data, date: new Date().toLocaleString("sv-SE").slice(0, 16) }));
  form.reset();
  toast("Баярлалаа! Таны саналыг хүлээн авлаа 💌");
});
