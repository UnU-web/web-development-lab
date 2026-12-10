// Лаб 10, даалгавар 2: массивын 8 функц. for/while байхгүй, оролтыг өөрчлөхгүй.
export const titles = (photos) => photos.map((p) => p.title);

export const byPlace = (photos, place) => photos.filter((p) => p.place === place);

export const search = (photos, query) => {
  const q = query.trim().toLowerCase();
  return photos.filter((p) => `${p.title} ${p.place} ${p.tags.join(" ")}`.toLowerCase().includes(q));
};

export const sortByLikes = (photos) => [...photos].sort((a, b) => b.likes - a.likes);

export const sortByDate = (photos) => [...photos].sort((a, b) => b.date.localeCompare(a.date));

export const totalLikes = (photos) => photos.reduce((sum, p) => sum + p.likes, 0);

export const allTags = (photos) => [...new Set(photos.flatMap((p) => p.tags))];

export const topN = (photos, n) => sortByLikes(photos).slice(0, n);
