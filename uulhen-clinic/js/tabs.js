// Лаб 11, даалгавар 2: цэвэр функцууд ба DOM хэсэг
export const wrapIndex = (index, length) => ((index % length) + length) % length;

export function tabIndexFromKey(key, current, length) {
  if (key === "ArrowRight") return wrapIndex(current + 1, length);
  if (key === "ArrowLeft") return wrapIndex(current - 1, length);
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return current;
}

export const filterByTab = (items, tab, key = "place") =>
  tab === "all" ? [...items] : items.filter((item) => item[key] === tab);

// DOM: tabs = [{ id, label }]
export function initTabs(container, tabs, onChange) {
  let current = 0;
  container.setAttribute("role", "tablist");
  const buttons = tabs.map((tab, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tab";
    button.setAttribute("role", "tab");
    button.textContent = tab.label;
    button.addEventListener("click", () => select(i));
    container.append(button);
    return button;
  });

  function select(index) {
    current = index;
    buttons.forEach((b, i) => {
      b.setAttribute("aria-selected", String(i === index));
      b.tabIndex = i === index ? 0 : -1;
    });
    onChange(tabs[index].id);
  }

  container.addEventListener("keydown", (event) => {
    const next = tabIndexFromKey(event.key, current, tabs.length);
    if (next === current) return;
    event.preventDefault();
    select(next);
    buttons[next].focus();
  });

  select(Math.max(0, tabs.findIndex((t) => t.id === container.dataset.start)));
}
