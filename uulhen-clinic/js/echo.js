// Лаб 11, даалгавар 4: XSS-ээс хамгаалах
export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Хэрэглэгч бичихээ болих хүртэл хүлээгээд дараа нь ажиллуулна
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// АЮУЛТАЙ нь: element.innerHTML = "Хайлт: " + query;
// АЮУЛГҮЙ нь: textContent (HTML гэж уншихгүй)
export function echoQuery(element, query) {
  element.textContent = query.trim() ? `Хайлт: "${query.trim()}"` : "";
}
