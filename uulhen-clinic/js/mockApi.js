// Жишиг сервер: жинхэнэ сервер шиг хариуг саатуулж өгнө.
export function createMockApi(findBooking, delay = 600) {
  return (code, { signal } = {}) =>
    new Promise((resolve, reject) => {
      const abort = () => {
        clearTimeout(timer);
        reject(new DOMException("Цуцаллаа", "AbortError"));
      };
      const timer = setTimeout(() => {
        signal?.removeEventListener("abort", abort);
        if (code === "UH-0000") reject(new Error("Серверийн алдаа"));
        else resolve(findBooking(code) ?? null);
      }, code === "UH-9999" ? 5000 : delay); // UH-9999 = timeout туршилт
      if (signal?.aborted) abort();
      else signal?.addEventListener("abort", abort, { once: true });
    });
}
