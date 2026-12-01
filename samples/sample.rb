# frozen_string_literal: true

# Каталог товаров: пример синтаксиса для темы Olena
require 'json'
require_relative './pricing'

module Olena
  class Catalog
    MAX_PAGE_SIZE = 50
    DEFAULT_CURRENCY = :rub

    attr_reader :items, :currency

    def initialize(items, currency: DEFAULT_CURRENCY)
      @items = items
      @currency = currency
    end

    def discounted(threshold = 1_000)
      items.select { |item| item[:price] > threshold }
           .map { |item| decorate(item) }
    end

    def summary
      total = items.sum { |item| item[:price] }
      format('Товаров: %<count>d, сумма: %<total>.2f', count: items.size, total: total)
    end

    private

    def decorate(item)
      label = "##{item[:id]} — #{item[:title]}"
      { label:, price: item[:price], tags: %i[new sale] }
    end
  end
end

if $PROGRAM_NAME == __FILE__
  catalog = Olena::Catalog.new([{ id: 1, title: 'Кресло', price: 1299.5 }])
  puts catalog.summary
  warn 'нет данных' if catalog.items.empty?
end
