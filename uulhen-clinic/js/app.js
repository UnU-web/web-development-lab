// "Эмнэлгийн орчин" зургийн цомог (Лаб 10, 11)
import { load, update } from "./store.js";
import { $, esc, toast } from "./ui.js";
import { Album, FeaturedAlbum } from "./album.js";
import { search, sortByLikes, sortByDate, totalLikes } from "./photoTools.js";
import { initTabs, filterByTab } from "./tabs.js";
import { initLightbox } from "./lightbox.js";
import { debounce } from "./echo.js";
import { checkForm, validateName } from "./validators.js";
import { readImage } from "./image.js";

const album = FeaturedAlbum.from(load().photos);
const grid = $("#grid");
const query = $("#q");
const order = $("#order");
let tab = "all";

// зураг файл биш, код дээр зурсан SVG
const imageFor = (p) => p.src || `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${p.color ?? "#d9ccff"}"/><rect y="215" width="400" height="85" fill="#fff" opacity=".6"/><rect x="40" y="55" width="90" height="90" rx="14" fill="#bfe3ff" stroke="#3d2c4e" stroke-width="5"/><path d="M85 55v90M40 100h90" stroke="#3d2c4e" stroke-width="4"/><rect x="255" y="150" width="105" height="75" rx="18" fill="#ff8fb1" stroke="#3d2c4e" stroke-width="5"/><text x="200" y="190" font-size="90" text-anchor="middle">${p.icon ?? "☁️"}</text></svg>`)}`;

export function currentList() {
  const found = search(filterByTab(album.photos, tab), query.value);
  return order.value === "likes" ? sortByLikes(found) : sortByDate(found);
}

const makeCard = (photo, featured) => `
  <figure class="card photo">
    ${featured ? '<span class="sticker">⭐ Онцлох</span>' : ""}
    <button type="button" class="open" data-open="${photo.id}"><img src="${imageFor(photo)}" alt="${esc(photo.title)}"></button>
    <figcaption><b>${esc(photo.title)}</b><br><small>${esc(photo.place)} · ${photo.date}</small></figcaption>
    <button type="button" class="mini" data-like="${photo.id}">♥ ${photo.likes}</button>
  </figure>`;

function renderCards() {
  const list = currentList();
  const top = album.featured;
  grid.innerHTML = list.map((p) => makeCard(p, top.includes(p.id))).join("") || '<p class="empty">Зураг олдсонгүй.</p>';
  $("#likes-total").textContent = `Нийт ${totalLikes(album.photos)} ♥`;
}

const persist = () => update((db) => (db.photos = album.toJSON()));

const openLightbox = initLightbox($("#lightbox"), currentList, imageFor);

grid.addEventListener("click", (event) => {
  const like = event.target.closest("[data-like]");
  const open = event.target.closest("[data-open]");
  if (like) {
    const id = Number(like.dataset.like);
    album.like(id);
    persist();
    renderCards();
    $(`[data-like="${id}"]`, grid)?.focus(); // render-ийн дараа focus буцаана
  } else if (open) {
    openLightbox(currentList().findIndex((p) => p.id === Number(open.dataset.open)), open);
  }
});

query.addEventListener("input", debounce(renderCards, 250));
order.addEventListener("change", renderCards);

// Нэмэлт даалгавар: зураг нэмэх form → Album.add + Лаб 9-ийн validator
const form = $("#add-photo");
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const required = (v) => (v ? "" : "Бөглөнө үү.");
  if (!checkForm(form, { title: validateName, place: required, date: required })) return;
  const { title, place, date } = Object.fromEntries(new FormData(form));
  const file = form.elements.photo.files[0];
  if (!file) return toast("Зургаа сонгоно уу.");
  try {
    album.add({ title, place, date, src: await readImage(file) });
    persist();
  } catch {
    return toast("Зургийг хадгалж чадсангүй. Өөр, жижиг зураг сонгоно уу.");
  }
  form.reset();
  renderCards();
  toast("Зураг нэмэгдлээ 📷");
});

const places = ["1 давхар", "2 давхар", "3 давхар"];
initTabs($("#places"), [{ id: "all", label: "Бүгд" }, ...places.map((p) => ({ id: p, label: p }))], (id) => {
  tab = id;
  renderCards();
});
