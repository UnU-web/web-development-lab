// Лаб 11, даалгавар 3: <dialog> lightbox
import { wrapIndex } from "./tabs.js";

export const stepIndex = (index, step, length) => wrapIndex(index + step, length);

export const captionText = (photo, index, length) => `${photo.title} — ${photo.place} (${index + 1}/${length})`;

export function initLightbox(dialog, getList, imageFor) {
  const image = dialog.querySelector("img");
  const caption = dialog.querySelector("figcaption");
  let index = 0;
  let openedFrom = null;

  function show() {
    const list = getList();
    const photo = list[index];
    image.src = imageFor(photo);
    image.alt = photo.title;
    caption.textContent = captionText(photo, index, list.length);
  }

  function move(step) {
    index = stepIndex(index, step, getList().length);
    show();
  }

  dialog.querySelector("[data-prev]").addEventListener("click", () => move(-1));
  dialog.querySelector("[data-next]").addEventListener("click", () => move(1));
  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });
  // Esc дарахад <dialog> өөрөө хаагдана; хаагдсаны дараа focus буцаана
  dialog.addEventListener("close", () => openedFrom?.focus());

  return (startIndex, trigger) => {
    index = startIndex;
    openedFrom = trigger;
    show();
    dialog.showModal();
  };
}
