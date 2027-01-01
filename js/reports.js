import { getLowStockProducts } from './inventory.js';
import { getLocalDateKey, round2 } from './ui.js';

export function getSalesForDate(sales, dateKey) {
  return sales
    .filter((sale) => getLocalDateKey(sale.createdAt) === dateKey)
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getDailySummary(state, dateKey) {
  const daySales = getSalesForDate(state.sales, dateKey);
  const completedDaySales = daySales.filter((s) => s.status !== 'voided');

  let salesTotalIls = 0;
  let profitTotalIls = 0;

  for (const sale of completedDaySales) {
    salesTotalIls = round2(salesTotalIls + (Number(sale.total) || 0));
    profitTotalIls = round2(profitTotalIls + (Number(sale.profit) || 0));
  }

  let inventoryCostValueIls = 0;
  for (const product of state.products) {
    const cost = Number(product.costPrice) || 0;
    const stock = Number(product.stock) || 0;
    inventoryCostValueIls = round2(inventoryCostValueIls + cost * stock);
  }

  const lowStockItems = getLowStockProducts(state.products);

  return {
    daySales,
    completedDaySales,
    salesTotalIls,
    profitTotalIls,
    salesCount: completedDaySales.length,
    lowStockItems,
    inventoryCostValueIls,
  };
}
