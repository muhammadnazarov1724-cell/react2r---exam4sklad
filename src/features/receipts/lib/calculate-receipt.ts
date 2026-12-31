import type { ReceiptItem, Expense } from "../schema";

function safeNumber(value: number) {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function calculateReceipt(items: ReceiptItem[], expenses: Expense[]) {
  // Общая сумма закупки

  const purchaseTotal = items.reduce(
    (sum, item) =>
      sum + safeNumber(item.quantity) * safeNumber(item.purchasePrice),
    0,
  );

  // Общая сумма расходов

  const expenseTotal = expenses.reduce(
    (sum, expense) => sum + safeNumber(expense.amount),
    0,
  );

  // Общее количество товаров

  const totalQuantity = items.reduce(
    (sum, item) => sum + safeNumber(item.quantity),
    0,
  );

  // Общая стоимость прихода

  const total = purchaseTotal + expenseTotal;

  // Коэффициент расходов

  const expenseRate = purchaseTotal > 0 ? expenseTotal / purchaseTotal : 0;

  // Расчёт каждой позиции

  const calculatedItems = items.map((item) => {
    const price = safeNumber(item.purchasePrice);

    const quantity = safeNumber(item.quantity);

    const purchaseSum = price * quantity;

    const expensePerUnit = price * expenseRate;

    const unitCost = price + expensePerUnit;

    const itemTotal = unitCost * quantity;

    return {
      ...item,
      purchaseSum,
      expensePerUnit,
      unitCost,
      itemTotal,
    };
  });

  return {
    purchaseTotal,
    expenseTotal,
    totalQuantity,
    total,
    calculatedItems,
  };
}

export type ReceiptCalculation = ReturnType<typeof calculateReceipt>;
