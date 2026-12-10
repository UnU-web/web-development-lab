// Лаб 9, даалгавар 1: хувьсагч, төрөл, хөрвүүлэлт (F12 → Console дээр харна)
const clinicName = "Үүлхэн клиник";
let doctorCount = 8;
const isOpen = true;
let nothing = null;
let notSet;

console.table([
  { утга: clinicName, төрөл: typeof clinicName },
  { утга: doctorCount, төрөл: typeof doctorCount },
  { утга: isOpen, төрөл: typeof isOpen },
  { утга: nothing, төрөл: typeof nothing }, // "object" гарах нь JavaScript-ийн хуучин алдаа
  { утга: notSet, төрөл: typeof notSet },
]);

console.log('Number("42") + 1 =', Number("42") + 1); // 43
console.log('"42" + 1 =', "42" + 1); // "421"
console.log("0.1 + 0.2 =", 0.1 + 0.2); // 0.30000000000000004
console.log("0.1 + 0.2 === 0.3 →", 0.1 + 0.2 === 0.3); // false
console.log("Зөв харьцуулалт →", Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON); // true
