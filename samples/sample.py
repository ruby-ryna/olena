"""Каталог товаров: пример синтаксиса для темы Olena."""

from __future__ import annotations

from dataclasses import dataclass, field
from decimal import Decimal
from typing import Iterable

VAT_RATE: float = 0.20
DEFAULT_CURRENCY = "RUB"


@dataclass(slots=True)
class Item:
    """Позиция каталога."""

    id: int
    title: str
    price: Decimal
    tags: list[str] = field(default_factory=list)

    def price_with_vat(self, rate: float = VAT_RATE) -> Decimal:
        # Округляем до копеек
        return (self.price * Decimal(1 + rate)).quantize(Decimal("0.01"))

    @property
    def label(self) -> str:
        return f"#{self.id} — {self.title}"


def total(items: Iterable[Item]) -> Decimal:
    prices = [item.price_with_vat() for item in items]
    return sum(prices, start=Decimal(0))


if __name__ == "__main__":
    catalog = [
        Item(1, "Кресло", Decimal("1299.50")),
        Item(2, "Стол", Decimal("8999.00")),
    ]
    print(f"Итого: {total(catalog):.2f} {DEFAULT_CURRENCY}")
    assert catalog, "каталог не может быть пустым"
