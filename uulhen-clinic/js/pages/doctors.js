import { load } from "../store.js";
import { SPECIALTIES } from "../data.js";
import { $, doctorCard, bindFavorites, nextFree } from "../ui.js";
import { initTabs, filterByTab } from "../tabs.js";
import { debounce, echoQuery } from "../echo.js";
import { ratingOf, recommendScore } from "../rules.js";

let tab = "all";
const list = $("#list");
const search = $("#search");
const sort = $("#sort");
const onlyFav = $("#only-fav");
const date = $("#date");
date.value = new URLSearchParams(location.search).get("date") ?? "";

const SORTS = {
  best: (db) => (a, b) => recommendScore(b, db.reviews) - recommendScore(a, db.reviews),
  rating: (db) => (a, b) => ratingOf(b.id, db.reviews).average - ratingOf(a.id, db.reviews).average,
  cheap: () => (a, b) => a.price - b.price,
  experience: () => (a, b) => b.experience - a.experience,
};

function render() {
  const db = load();
  const q = search.value.trim().toLowerCase();
  const found = filterByTab(db.doctors, tab, "specialty")
    .filter((d) => {
      const s = SPECIALTIES.find((x) => x.id === d.specialty);
      return `${d.name} ${s.label} ${s.symptom}`.toLowerCase().includes(q);
    })
    .filter((d) => !onlyFav.checked || db.favs.includes(d.id))
    .filter((d) => !date.value || nextFree(d, date.value).length)
    .sort(SORTS[sort.value](db));
  list.innerHTML = found.length ? found.map((d) => doctorCard(d, db, "", date.value)).join("") : '<p class="empty">☁️ Тохирох эмч олдсонгүй.</p>';
  $("#count").textContent = `${found.length} эмч`;
  echoQuery($("#echo"), search.value);
}

search.addEventListener("input", debounce(render, 250));
sort.addEventListener("change", render);
date.addEventListener("change", render);
onlyFav.addEventListener("change", render);
bindFavorites(list, render);

const tabs = $("#tabs");
tabs.dataset.start = new URLSearchParams(location.search).get("tab") ?? "all";
initTabs(tabs, [{ id: "all", label: "Бүгд" }, ...SPECIALTIES.map((s) => ({ id: s.id, label: `${s.icon} ${s.label}` }))], (id) => {
  tab = id;
  render();
});
