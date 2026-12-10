// Бүх хуудсанд ашиглах дүрслэл
import { load, update, freeSlots, currentUser, myFavs } from "./store.js";
import { nextDates } from "./pages/slotPicker.js";
import { SPECIALTIES } from "./data.js";
import { escapeHtml as esc } from "./echo.js";
import { ratingOf, heartCount } from "./rules.js";
import { toggleInSet } from "./likes.js";

export { esc };
export const $ = (selector, root = document) => root.querySelector(selector);
export const money = (n) => `${n.toLocaleString("en-US")}₮`;
export const specialty = (id) => SPECIALTIES.find((s) => s.id === id);
export const stars = (n) => `<span class="stars" role="img" aria-label="${n.toFixed(1)} од">${"★".repeat(Math.round(n))}${"☆".repeat(5 - Math.round(n))}</span>`;

export const STATUS = { booked: "Захиалсан", done: "Ирсэн", noshow: "Ирээгүй", cancelled: "Цуцалсан" };
export const DEPOSIT = { paid: "төлсөн", applied: "төлбөрт тооцсон", refunded: "буцаасан", kept: "буцаахгүй", none: "аваагүй" };

export const mascot = (cls = "mascot") => `
<svg class="${cls}" viewBox="0 0 220 160" aria-hidden="true">
  <path d="M55 135c-30 0-45-20-45-38 0-20 16-34 34-34 4-28 28-48 58-48 26 0 47 14 55 37 30-4 53 17 53 43 0 24-20 40-46 40z" fill="#fff" stroke="#3d2c4e" stroke-width="5" stroke-linejoin="round"/>
  <g class="eyes" fill="#3d2c4e"><circle cx="83" cy="88" r="7"/><circle cx="137" cy="88" r="7"/></g>
  <ellipse cx="66" cy="104" rx="11" ry="7" fill="#ff8fb1" opacity=".7"/><ellipse cx="154" cy="104" rx="11" ry="7" fill="#ff8fb1" opacity=".7"/>
  <path d="M97 100q13 15 26 0" fill="none" stroke="#3d2c4e" stroke-width="5" stroke-linecap="round"/>
  <rect x="92" y="30" width="36" height="28" rx="8" fill="#ff8fb1" stroke="#3d2c4e" stroke-width="4"/>
  <path d="M110 36v16M102 44h16" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
</svg>`;

// Хөөрхөн зурсан эмч (эсвэл doctor.photo-д зургийн зам өгвөл тэр зураг)
export function avatar(doctor) {
  const [skin, hair, style, bg, glasses] = doctor.look;
  const back = [
    "",
    `<path d="M24 52q0-34 36-34t36 34v32H24z" fill="${hair}"/>`,
    `<circle cx="60" cy="18" r="14" fill="${hair}"/>`,
    [30, 45, 60, 75, 90].map((x, i) => `<circle cx="${x}" cy="${[44, 28, 23, 28, 44][i]}" r="13" fill="${hair}"/>`).join(""),
  ][style];
  const drawing = `<svg class="avatar" viewBox="0 0 120 120" aria-hidden="true">
    <rect width="120" height="120" fill="${bg}"/>${back}
    <path d="M18 120q4-36 42-36t42 36z" fill="#fff"/>
    <path d="M45 87l15 22 15-22" fill="#ff8fb1"/>
    <circle cx="60" cy="55" r="29" fill="${skin}"/>
    <path d="M31 50q3-28 29-28t29 28q-18-3-30-16-8 13-28 16z" fill="${hair}"/>
    <circle cx="49" cy="58" r="3.5" fill="#3d2c4e"/><circle cx="71" cy="58" r="3.5" fill="#3d2c4e"/>
    ${glasses ? '<g fill="none" stroke="#3d2c4e" stroke-width="2"><circle cx="49" cy="58" r="9"/><circle cx="71" cy="58" r="9"/><path d="M58 58h4"/></g>' : ""}
    <circle cx="42" cy="68" r="4" fill="#ff8fb1" opacity=".6"/><circle cx="78" cy="68" r="4" fill="#ff8fb1" opacity=".6"/>
    <path d="M53 69q7 7 14 0" fill="none" stroke="#3d2c4e" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M38 96q0 18 14 18" fill="none" stroke="#3d2c4e" stroke-width="3"/><circle cx="55" cy="113" r="5" fill="#b8ead9" stroke="#3d2c4e" stroke-width="2"/>
  </svg>`;
  const photo = doctor.photo ? `<img class="avatar" src="${esc(doctor.photo)}" alt="" onerror="this.remove()">` : "";
  return `<span class="portrait">${drawing}${photo}</span>`;
}

// Урьдчилгааны анхааруулга (олон хуудсанд харагдана)
export const depositWarning = () => `
  <div class="alert" role="note">
    <h3>⚠️ АНХААР! Урьдчилгаа 10% буцахгүй байх нөхцөл</h3>
    <ul>
      <li>Үзлэг эхлэхэд <b>24 цагаас бага</b> үлдсэн үед цуцалбал: <b>БУЦАХГҮЙ</b></li>
      <li>Захиалсан цагтаа <b>ирэхгүй</b> бол: <b>БУЦАХГҮЙ</b></li>
    </ul>
    <p>✅ 24 цагаас өмнө цуцлах эсвэл эмнэлэг цуцалбал бүтэн буцаана.</p>
  </div>`;

export function nextFree(doctor, date, n = 3) {
  const found = [];
  const dates = date ? [date] : nextDates(doctor);
  for (const d of dates) {
    for (const s of freeSlots(doctor.id, d)) {
      if (s.status === "free" && found.length < n) found.push({ date: d, time: s.time });
    }
  }
  return found;
}

export function doctorCard(d, db = load(), badge = "", date = "") {
  const { average, count } = ratingOf(d.id, db.reviews);
  const fav = myFavs(db).includes(d.id);
  return `<article class="card doctor">
    ${badge ? `<span class="sticker">${badge}</span>` : ""}
    <button type="button" class="heart" data-fav="${d.id}" aria-pressed="${fav}" aria-label="${esc(d.name)} эмчийг дуртайд хадгалах">${fav ? "♥" : "♡"}</button>
    <a class="face" href="doctor.html?id=${d.id}" tabindex="-1">${avatar(d)}</a>
    <h3><a href="doctor.html?id=${d.id}">${esc(d.name)}</a></h3>
    <p class="pill">${specialty(d.specialty).icon} ${specialty(d.specialty).label} · ${d.experience} жил</p>
    <p>${stars(average)} <small>${average.toFixed(1)} (${count}) · ♥ ${heartCount(d.id, db.userFavs)}</small></p>
    <p><strong>${money(d.price)}</strong></p>
    <p class="next">${nextFree(d, date).map((s) => `<a class="slot" href="doctor.html?id=${d.id}&date=${s.date}&time=${s.time}">${s.date.slice(5)} <b>${s.time}</b></a>`).join("") || (date ? `<small>😴 Энэ өдөр сул цаггүй. <a href="doctor.html?id=${d.id}&date=${date}">Орлох эмч харах</a></small>` : "<small>Сул цаг алга</small>")}</p>
    <a class="btn" href="doctor.html?id=${d.id}">Бүх цагийг үзэх</a>
  </article>`;
}

// Дуртай товч: render хийсний дараа focus-ийг буцаана (Лаб 11)
export function bindFavorites(container, rerender) {
  container.addEventListener("click", (event) => {
    const button = event.target.closest("[data-fav]");
    if (!button) return;
    const id = Number(button.dataset.fav);
    if (!currentUser()) return toast("♥ Дуртай эмч хадгалахын тулд эхлээд нэвтэрнэ үү.");
    update((db) => ((db.userFavs ??= {})[db.session] = [...toggleInSet(new Set(myFavs(db)), id)]));
    rerender();
    $(`[data-fav="${id}"]`, container)?.focus();
  });
}

export function toast(message) {
  let box = $("#toast");
  if (!box) {
    box = Object.assign(document.createElement("div"), { id: "toast" });
    box.setAttribute("role", "status");
    document.body.append(box);
  }
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(box.timer);
  box.timer = setTimeout(() => box.classList.remove("show"), 3500);
}

export function updateCartCount() {
  const badge = $("#cart-count");
  if (badge) badge.textContent = load().cart.length;
}

const NAV = [["index.html", "Нүүр"], ["doctors.html", "Эмч нар"], ["gallery.html", "Орчин"], ["check.html", "Захиалга шалгах"], ["booking.html", 'Сагс <b id="cart-count">0</b>'], ["account.html", "Миний булан"]];

function shell() {
  const page = location.pathname.split("/").pop() || "index.html";
  document.body.insertAdjacentHTML("afterbegin", `
    <a class="skip" href="#main">Үндсэн хэсэг рүү</a>
    <header class="top">
      <a class="logo" href="index.html">${mascot("logo-cloud")} <span>Үүлхэн клиник</span></a>
      <nav aria-label="Үндсэн цэс">${NAV.map(([href, label]) => `<a href="${href}" ${href === page ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
      <button type="button" id="big-text" class="mini" aria-pressed="false">Томруулах</button>
    </header>`);
  document.body.insertAdjacentHTML("beforeend", `
    <footer>
      <p>☁️ <b>Үүлхэн клиник</b> · Улаанбаатар · Өдөр бүр 09:00–18:00 · <a href="tel:77001122">7700-1122</a></p>
      <p>🚑 Яаралтай тусламж: <a href="tel:103">103</a> · <a href="admin.html">Админ</a></p>
      <p><small>Сургалтын төсөл: эмнэлэг, эмч, сэтгэгдэл, төлбөр бүгд зохиомол. Зургууд нь Pexels-ийн stock зураг, жинхэнэ эмч нар биш.</small></p>
    </footer>`);

  const button = $("#big-text");
  const apply = (on) => {
    document.documentElement.classList.toggle("big", on);
    button.setAttribute("aria-pressed", on);
  };
  apply(localStorage.getItem("big-text") === "1");
  button.addEventListener("click", () => {
    const on = !document.documentElement.classList.contains("big");
    localStorage.setItem("big-text", on ? "1" : "0");
    apply(on);
  });
  updateCartCount();
}

shell();
