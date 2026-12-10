// Лаб 10, даалгавар 4: class Album. #photos нь private тул гаднаас өөрчлөх боломжгүй.
export class Album {
  #photos;

  constructor(photos = []) {
    this.#photos = structuredClone(photos);
  }

  get size() {
    return this.#photos.length;
  }

  get photos() {
    return structuredClone(this.#photos); // гүн хуулбар
  }

  find(id) {
    const photo = this.#photos.find((p) => p.id === id);
    return photo ? structuredClone(photo) : undefined;
  }

  add(photo) {
    const id = photo.id ?? Math.max(0, ...this.#photos.map((p) => p.id)) + 1;
    const added = { likes: 0, tags: [], ...structuredClone(photo), id };
    this.#photos.push(added);
    return structuredClone(added);
  }

  remove(id) {
    const before = this.#photos.length;
    this.#photos = this.#photos.filter((p) => p.id !== id);
    return this.#photos.length < before;
  }

  like(id) {
    const photo = this.#photos.find((p) => p.id === id);
    if (!photo) return false;
    photo.likes += 1;
    return true;
  }

  toJSON() {
    return this.photos;
  }

  static from(json) {
    return new this(typeof json === "string" ? JSON.parse(json) : json);
  }
}

// Нэмэлт даалгавар: like хамгийн олонтой 3 зургийг онцолно
export class FeaturedAlbum extends Album {
  get featured() {
    return super.photos.sort((a, b) => b.likes - a.likes).slice(0, 3).map((p) => p.id);
  }
}
