// Лаб 10, даалгавар 1: зургаан arrow функц
export const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

export const average = (...nums) => (nums.length ? nums.reduce((s, n) => s + n, 0) / nums.length : 0);

export const greet = (name = "Зочин") => `Сайн байна уу, ${name}!`;

// closure: count хувьсагчийг буцаасан функц "санаж" үлдэнэ
export const makeCounter = (start = 0) => {
  let count = start;
  return () => ++count;
};

export const applyN = (fn, n, x) => (n <= 0 ? x : applyN(fn, n - 1, fn(x)));

export const compose = (f, g) => (x) => f(g(x));
