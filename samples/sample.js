// Короткий пример JS для темы Olena
const MAX_PAGE_SIZE = 50;

function paginate(items, page = 1) {
  const start = (page - 1) * MAX_PAGE_SIZE;
  return items.slice(start, start + MAX_PAGE_SIZE);
}

class Store {
  #items = [];

  add(item) {
    this.#items.push({ ...item, addedAt: new Date() });
  }

  get size() {
    return this.#items.length;
  }
}

export { Store, paginate, MAX_PAGE_SIZE };
