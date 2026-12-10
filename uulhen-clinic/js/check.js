// Лаб 12: олон захиалгын кодыг жишиг серверээр асинхроноор шалгах
import { load, doctorById } from "./store.js";
import { $, STATUS } from "./ui.js";
import { checkMany } from "./async.js";
import { createMockApi } from "./mockApi.js";

const DELAY = 600;
// нэр, утсыг буцаахгүй: зөвхөн цаг, эмч, төлөв
const api = createMockApi((code) => {
  const b = load().bookings.find((x) => x.code === code);
  return b && { date: b.date, time: b.time, doctor: doctorById(b.doctorId).name, status: b.status };
}, DELAY);

const form = $("#check-form");
const results = $("#results");
const cancel = $("#cancel");
const timing = $("#timing");
let controller = null;

const codesFromInput = () => form.elements.codes.value.toUpperCase().split(/[\s,]+/).filter(Boolean);

function setBusy(busy) {
  form.querySelectorAll("button[data-run]").forEach((b) => (b.disabled = busy));
  cancel.disabled = !busy;
  results.setAttribute("aria-busy", String(busy));
}

function showResult({ code, status, data }) {
  const text = {
    ok: data ? `✅ ${data.date} ${data.time} · ${data.doctor} · ${STATUS[data.status]}` : "🔍 Ийм захиалга алга",
    invalid: "✏️ Буруу хэлбэр (UH-1234)",
    timeout: "⌛ Хугацаа хэтэрлээ",
    error: "⚠️ Серверийн алдаа",
    aborted: "✋ Цуцалсан",
  }[status];
  const item = document.createElement("li");
  item.className = "card";
  item.textContent = `${code}: ${text}`; // хэрэглэгчийн бичсэнийг textContent-ээр (XSS байхгүй)
  results.append(item);
}

async function run(limit, onResult, codes = codesFromInput()) {
  controller = new AbortController();
  const start = performance.now();
  await checkMany(codes, { api, limit, signal: controller.signal, onResult });
  return Math.round(performance.now() - start);
}

async function onSubmit(event) {
  event.preventDefault();
  if (!codesFromInput().length) return (timing.textContent = "Код оруулна уу.");
  results.textContent = "";
  timing.textContent = "Шалгаж байна…";
  setBusy(true);
  const ms = await run(Number(form.elements.limit.value), showResult);
  timing.textContent = `Хугацаа: ${ms} мс`;
  setBusy(false);
}

// Даалгавар 5: дараалан, 3-аар, бүгдийг зэрэг — хугацааг харьцуулна
$("#compare").addEventListener("click", async () => {
  const codes = ["UH-1001", "UH-1002", "UH-1003", "UH-1004", "UH-1005"];
  const count = codes.length;
  setBusy(true);
  const rows = [];
  for (const limit of [1, 3, count]) {
    timing.textContent = `limit=${limit} хэмжиж байна…`;
    const ms = await run(limit, undefined, codes);
    if (controller.signal.aborted) break;
    rows.push(`limit=${limit}: ${ms} мс (онолоор ≈ ${Math.ceil(count / limit) * DELAY} мс)`);
  }
  timing.textContent = rows.join("  |  ") || "Цуцалсан";
  setBusy(false);
});

form.addEventListener("submit", onSubmit);
cancel.addEventListener("click", () => controller?.abort());
