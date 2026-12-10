// Лаб 9, даалгавар 2: 8 функц. Бэлэн функц хэрэглээгүй.
export function sumTo(n) {
  let sum = 0;
  for (let i = 1; i <= n; i++) sum += i;
  return sum;
}

export function factorial(n) {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

export function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

export function fizzBuzz(n) {
  if (n % 15 === 0) return "FizzBuzz";
  if (n % 3 === 0) return "Fizz";
  if (n % 5 === 0) return "Buzz";
  return "" + n;
}

export function countVowels(text) {
  const vowels = "aeiouаэиоуөүеёюяы";
  const upper = "AEIOUАЭИОУӨҮЕЁЮЯЫ";
  let count = 0;
  for (const ch of text) {
    for (let i = 0; i < vowels.length; i++) {
      if (ch === vowels[i] || ch === upper[i]) count++;
    }
  }
  return count;
}

export function isPalindrome(text) {
  // toLowerCase, regex-гүйгээр: зөвхөн үсэг, тоог жижгээр нь цуглуулна
  const lower = "abcdefghijklmnopqrstuvwxyzабвгдеёжзийклмноөпрстуүфхцчшщъыьэюя0123456789";
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZАБВГДЕЁЖЗИЙКЛМНОӨПРСТУҮФХЦЧШЩЪЫЬЭЮЯ0123456789";
  let clean = "";
  for (const ch of text) {
    for (let i = 0; i < lower.length; i++) {
      if (ch === lower[i] || ch === upper[i]) clean += lower[i];
    }
  }
  for (let i = 0; i < clean.length / 2; i++) {
    if (clean[i] !== clean[clean.length - 1 - i]) return false;
  }
  return true;
}

export function maxOf(numbers) {
  if (numbers.length === 0) return undefined;
  let max = numbers[0];
  for (const n of numbers) {
    if (n > max) max = n;
  }
  return max;
}

export function digitSum(n) {
  let rest = n < 0 ? -n : n;
  let sum = 0;
  while (rest > 0) {
    const digit = rest % 10;
    sum += digit;
    rest = (rest - digit) / 10;
  }
  return sum;
}
