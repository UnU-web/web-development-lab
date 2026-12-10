import { load, removeFromCart, checkout, currentUser, doctorById } from "../store.js";
import { $, esc, money, specialty, toast, updateCartCount, depositWarning } from "../ui.js";
import { depositFor, isRefundable } from "../rules.js";
import { checkForm, validatePhone } from "../validators.js";

const form = $("#checkout");
const dialog = $("#pay");

document.querySelectorAll("[data-warning]").forEach((box) => (box.innerHTML = depositWarning()));
const understood = $("#understood");
understood.addEventListener("change", () => ($("#pay-ok").disabled = !understood.checked));

function render() {
  const { cart } = load();
  const user = currentUser();
  let total = 0;
  $("#cart").innerHTML = cart.map((item, i) => {
    const d = doctorById(item.doctorId);
    total += depositFor(d.price);
    const late = isRefundable(item.date, item.time) ? "" : '<br><small class="warn">⚠️ 24 цагийн дотор тул цуцалбал урьдчилгаа буцахгүй.</small>';
    return `<li class="card row"><div><b>${esc(d.name)}</b> · ${specialty(d.specialty).label}<br>📅 ${item.date} ⏰ ${item.time}${late}</div><div>${money(depositFor(d.price))} <button type="button" class="mini" data-remove="${i}">Хасах</button></div></li>`;
  }).join("") || '<li class="empty">🧺 Сагс хоосон байна. <a href="doctors.html">Эмч сонгох</a></li>';
  $("#total").textContent = money(total);
  form.hidden = !cart.length || !user;
  $("#need-login").hidden = !cart.length || Boolean(user);
  if (user && !form.elements.phone.value) form.elements.phone.value = user.phone;
  updateCartCount();
}

$("#cart").addEventListener("click", (event) => {
  const index = event.target.dataset.remove;
  if (index === undefined) return;
  removeFromCart(Number(index));
  render();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!checkForm(form, { phone: validatePhone })) return;
  if (!form.elements.agree.checked) return toast("Цуцлах нөхцөлийг зөвшөөрнө үү.");
  $("#pay-amount").textContent = $("#total").textContent;
  understood.checked = false;
  $("#pay-ok").disabled = true;
  dialog.showModal();
});

$("#pay-cancel").addEventListener("click", () => dialog.close());
$("#pay-ok").addEventListener("click", () => {
  dialog.close();
  const result = checkout({ phone: form.elements.phone.value.trim(), note: form.elements.note.value.trim() });
  if (result.error) return toast(result.error);
  $("#done").hidden = false;
  $("#codes").textContent = result.codes.join(", ");
  render();
  $("#done").focus();
});

render();
