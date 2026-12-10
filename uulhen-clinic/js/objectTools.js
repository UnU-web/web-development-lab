// Лаб 10, даалгавар 3: объектын 8 функц. spread, destructuring, rest. Оролтыг өөрчлөхгүй.
export const withLike = (photo) => ({ ...photo, likes: photo.likes + 1 });

export const rename = (photo, title) => ({ ...photo, title });

export const withoutKey = (obj, key) => {
  const { [key]: removed, ...rest } = obj;
  return rest;
};

export const pick = (obj, ...keys) => Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));

export const addTag = (photo, tag) =>
  photo.tags.includes(tag) ? { ...photo } : { ...photo, tags: [...photo.tags, tag] };

export const merge = (...objects) => objects.reduce((all, o) => ({ ...all, ...o }), {});

export const summary = ({ title, place, likes = 0 }) => `${title} (${place}) — ${likes} ♥`;

// Нэмэлт даалгавар: Object.groupBy (Chrome 117+, Firefox 119+, Safari 17.4+)
export const groupByPlace = (photos) => Object.groupBy(photos, (p) => p.place);
