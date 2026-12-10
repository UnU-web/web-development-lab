// Лаб 9, даалгавар 3: validation функцууд. "" буцаавал зөв, эсвэл алдааны тайлбар.
export function validateName(value) {
  const name = value.trim();
  if (!name) return "Нэрээ оруулна уу.";
  if (name.length < 2 || name.length > 50) return "Нэр 2–50 тэмдэгт байна.";
  if (/\d/.test(name)) return "Нэр тоо агуулахгүй.";
  return "";
}

export function validateEmail(value) {
  if (!value) return "Имэйлээ оруулна уу.";
  if (/\s/.test(value)) return "Имэйл зай агуулахгүй.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "нэр@домэйн.mn хэлбэрээр оруулна уу.";
  return "";
}

export function validatePassword(value) {
  if (value.length < 8) return "Нууц үг дор хаяж 8 тэмдэгт.";
  if (/\s/.test(value)) return "Нууц үг хоосон зайгүй байна.";
  if (!/[a-zа-яёөү]/i.test(value) || !/\d/.test(value)) return "Үсэг болон тоо хоёуланг нь агуулна.";
  return "";
}

export function validateMessage(value) {
  const message = value.trim();
  if (message.length < 10 || message.length > 500) return "Мессеж 10–500 тэмдэгт байна.";
  return "";
}

// Нэмэлт: Монгол утасны дугаар (8 орон)
export function validatePhone(value) {
  return /^[5-9]\d{7}$/.test(value.trim()) ? "" : "8 оронтой утасны дугаар оруулна уу.";
}

// Лаб 9, даалгавар 4: функцийг form-той холбох туслах функц.
// rules = { name: validateName, ... } ; form доторх name атрибуттай талбаруудыг шалгана.
export function checkForm(form, rules) {
  let firstBad = null;
  for (const [field, validate] of Object.entries(rules)) {
    const input = form.elements[field];
    const error = validate(input.value);
    input.setAttribute("aria-invalid", String(Boolean(error)));
    form.querySelector(`[data-error="${field}"]`).textContent = error;
    if (error && !firstBad) firstBad = input;
  }
  if (firstBad) firstBad.focus();
  return !firstBad;
}
