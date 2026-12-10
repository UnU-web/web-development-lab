// "Өгөгдлийн сан": бүх мэдээлэл энэ хөтчийн localStorage-д хадгалагдана.
import { DOCTORS, REVIEWS, PHOTOS } from "./data.js";
import { depositFor, isRefundable, slotsFor, toDateString, onDuty } from "./rules.js";

const KEY = "uulhen-db-v3";
export const ADMIN = { email: "admin@uulhen.mn", password: "admin1234" };

function nextWorkDate(doctor, from = 2) {
  const d = new Date();
  d.setDate(d.getDate() + from);
  while (!onDuty(doctor, toDateString(d), DOCTORS)) d.setDate(d.getDate() + 1);
  return toDateString(d);
}

function seed() {
  const sample = (code, doctor, time, name, phone) => ({
    code, doctorId: doctor.id, date: nextWorkDate(doctor), time, userId: null, name, phone, note: "",
    price: doctor.price, deposit: depositFor(doctor.price), depositState: "paid", status: "booked",
  });
  return {
    doctors: DOCTORS,
    reviews: REVIEWS,
    photos: PHOTOS,
    users: [],
    bookings: [sample("UH-1001", DOCTORS[0], "10:00", "Жишээ Bold", "99110000"), sample("UH-1002", DOCTORS[1], "15:00", "Жишээ Saraa", "88220000")],
    blocked: [],
    cart: [],
    feedback: [],
    favs: [],
    session: null,
    admin: false,
  };
}

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) return saved;
  } catch {
    // эвдэрсэн өгөгдөл байвал шинээр эхэлнэ
  }
  const fresh = seed();
  save(fresh);
  return fresh;
}

export const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));

// өгөгдлийг өөрчлөөд шууд хадгална
export function update(change) {
  const db = load();
  const result = change(db);
  save(db);
  return result;
}

export const doctorById = (id) => load().doctors.find((d) => d.id === Number(id));
export const currentUser = () => {
  const db = load();
  return db.users.find((u) => u.id === db.session) ?? null;
};

async function hash(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const emailTaken = (email) => load().users.some((u) => u.email === email.toLowerCase());

export async function register({ name, email, phone, password }) {
  const mail = email.toLowerCase();
  const user = { id: Date.now(), name: name.trim(), email: mail, phone, passwordHash: await hash(mail + password) };
  update((db) => {
    db.users.push(user);
    db.session = user.id;
  });
}

export async function login(email, password) {
  const mail = email.toLowerCase();
  const passwordHash = await hash(mail + password);
  return update((db) => {
    const user = db.users.find((u) => u.email === mail && u.passwordHash === passwordHash);
    if (user) db.session = user.id;
    return Boolean(user);
  });
}

export const logout = () =>
  update((db) => {
    db.session = null;
    db.cart = [];
  });

// Нэвтэрсэн хэрэглэгчийн дуртай эмч нар
export const myFavs = (db) => db.userFavs?.[db.session] ?? [];

export function freeSlots(doctorId, date) {
  const db = load();
  return slotsFor(db.doctors.find((d) => d.id === doctorId), date, db.bookings, db.blocked, new Date(), db.doctors);
}

// ===== Сагс =====
export function addToCart(item) {
  return update((db) => {
    if (db.cart.some((c) => c.date === item.date && c.time === item.time)) return "Сагсанд энэ өдөр, цагт өөр захиалга байна.";
    db.cart.push(item);
    return "";
  });
}

export const removeFromCart = (index) => update((db) => db.cart.splice(index, 1));

function newCode(db) {
  let code;
  do code = `UH-${1000 + Math.floor(Math.random() * 8999)}`;
  while (db.bookings.some((b) => b.code === code));
  return code;
}

function isFree(db, { doctorId, date, time }) {
  const doctor = db.doctors.find((d) => d.id === doctorId);
  return slotsFor(doctor, date, db.bookings, db.blocked, new Date(), db.doctors).some((s) => s.time === time && s.status === "free");
}

function makeBooking(db, item, person, withDeposit) {
  const doctor = db.doctors.find((d) => d.id === item.doctorId);
  const booking = {
    code: newCode(db), ...item, ...person, price: doctor.price,
    deposit: withDeposit ? depositFor(doctor.price) : 0,
    depositState: withDeposit ? "paid" : "none",
    status: "booked",
  };
  db.bookings.push(booking);
  return booking;
}

export function checkout({ phone, note }) {
  return update((db) => {
    const user = db.users.find((u) => u.id === db.session);
    if (!user) return { error: "Эхлээд нэвтэрнэ үү." };
    const clash = db.cart.find((item) => db.bookings.some((b) => b.userId === user.id && b.status === "booked" && b.date === item.date && b.time === item.time));
    if (clash) return { error: `${clash.date} ${clash.time}-д танд өөр захиалга байна.` };
    const gone = db.cart.find((item) => !isFree(db, item));
    if (gone) return { error: `${gone.date} ${gone.time} цаг авагдсан байна. Сагснаас хасна уу.` };
    const codes = db.cart.map((item) => makeBooking(db, item, { userId: user.id, name: user.name, phone, note }, true).code);
    db.cart = [];
    return { codes };
  });
}

// Админ утсаар захиалга авна (урьдчилгаагүй)
export function adminBook(item, person) {
  return update((db) => (isFree(db, item) ? makeBooking(db, item, { userId: null, ...person }, false).code : null));
}

export function cancelBooking(code, byClinic = false) {
  update((db) => {
    const b = db.bookings.find((x) => x.code === code);
    if (!b || b.status !== "booked") return;
    b.status = "cancelled";
    if (b.deposit) b.depositState = byClinic || isRefundable(b.date, b.time) ? "refunded" : "kept";
  });
}

export function finishBooking(code, arrived) {
  update((db) => {
    const b = db.bookings.find((x) => x.code === code);
    if (!b || b.status !== "booked") return;
    b.status = arrived ? "done" : "noshow";
    if (b.deposit) b.depositState = arrived ? "applied" : "kept";
  });
}
