// ===== Dark mode товч =====
const root = document.documentElement;
const themeBtn = document.getElementById("theme-btn");

function setTheme(theme) {
  root.setAttribute("data-bs-theme", theme);
  themeBtn.setAttribute("aria-pressed", theme === "dark");
  try { localStorage.setItem("theme", theme); } catch (e) {}
}

let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(saved || (prefersDark ? "dark" : "light"));

themeBtn.addEventListener("click", () => {
  setTheme(root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark");
});

// ===== Flip товчнууд =====
document.querySelectorAll(".flip-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const flipped = btn.closest(".card").classList.toggle("is-flipped");
    btn.setAttribute("aria-pressed", flipped);
  });
});

// ===== Form шалгалт =====
const form = document.getElementById("join-form");
const success = document.getElementById("success");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  form.classList.add("was-validated");
  success.classList.toggle("d-none", !form.checkValidity());
});
