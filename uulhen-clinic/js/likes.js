// Лаб 11, даалгавар 1
export function createCounter(start = 0) {
  let value = start;
  return {
    increment: () => ++value,
    decrement: () => --value,
    get value() {
      return value;
    },
  };
}

// immutable Set: хуучныг өөрчлөхгүй, шинэ Set буцаана
export function toggleInSet(set, item) {
  const next = new Set(set);
  if (next.has(item)) next.delete(item);
  else next.add(item);
  return next;
}
