// Лаб 12: асинхрон JavaScript
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new DOMException("Хугацаа хэтэрлээ", "TimeoutError")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export async function retry(fn, times = 3, delay = 200) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= times || error.name === "AbortError") throw error;
      await sleep(delay);
    }
  }
}

export const isValidCode = (code) => /^UH-\d{4}$/.test(code);

// Нэг кодыг шалгана. Хэзээ ч алдаа шидэхгүй, төрлөөр нь ангилна.
export async function checkOne(code, { api, signal, timeout = 1500, times = 2 }) {
  if (!isValidCode(code)) return { code, status: "invalid" };
  if (signal?.aborted) return { code, status: "aborted" };
  try {
    const data = await retry(() => withTimeout(api(code, { signal }), timeout), times, 100);
    return { code, status: "ok", data };
  } catch (error) {
    if (error.name === "AbortError") return { code, status: "aborted" };
    if (error.name === "TimeoutError") return { code, status: "timeout" };
    return { code, status: "error" };
  }
}

// Нэгэн зэрэг хамгийн ихдээ limit ажил. Үр дүнгийн дараалал хадгалагдана.
export async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index], index);
    }
  }
  const workers = Array.from({ length: Math.min(Math.max(limit, 1), items.length) }, worker);
  await Promise.all(workers);
  return results;
}

export const checkMany = (codes, { limit = 3, onResult, ...options }) =>
  mapLimit(codes, limit, async (code) => {
    const result = await checkOne(code, options);
    onResult?.(result);
    return result;
  });
