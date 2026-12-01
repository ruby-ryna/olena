<?php
declare(strict_types=1);

/**
 * Каталог товаров — пример синтаксиса для темы Olena.
 */
namespace Olena\Catalog;

use InvalidArgumentException;

interface Priceable
{
    public function priceWithVat(float $rate): float;
}

abstract class BaseItem implements Priceable
{
    public const CURRENCY = 'RUB';

    public function __construct(
        public readonly int $id,
        protected string $title,
        protected float $price,
    ) {
    }
}

final class Item extends BaseItem
{
    public function priceWithVat(float $rate = 0.20): float
    {
        return $this->price * (1 + $rate);
    }

    public function label(): string
    {
        // Интерполяция и конкатенация строк
        $number = sprintf('#%d', $this->id);
        return $number . ' — ' . $this->title;
    }
}

$items = [
    new Item(1, 'Кресло', 1299.50),
    new Item(2, 'Стол', 8999.00),
];

$total = array_sum(array_map(fn (Item $i): float => $i->priceWithVat(), $items));

if ($total > 10_000) {
    echo "Итого: {$total} " . Item::CURRENCY . PHP_EOL;
} else {
    echo 'Скидка не применяется', PHP_EOL;
}

try {
    if ($items === []) {
        throw new InvalidArgumentException('Пустая корзина');
    }
} catch (InvalidArgumentException $e) {
    error_log($e->getMessage());
}
