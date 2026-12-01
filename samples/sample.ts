// Короткий пример TS для темы Olena
export interface Item {
  id: number;
  title: string;
  price: number;
}

type SortKey = 'id' | 'price';
type SortDir = 'asc' | 'desc';

export class Catalog<T extends Item> {
  private readonly items: T[] = [];

  constructor(public readonly currency: string) {}

  add(item: T): void {
    this.items.push(item);
  }

  sorted(key: SortKey, dir: SortDir = 'asc'): readonly T[] {
    const factor = dir === 'asc' ? 1 : -1;
    return [...this.items].sort((a, b) => (a[key] - b[key]) * factor);
  }
}
