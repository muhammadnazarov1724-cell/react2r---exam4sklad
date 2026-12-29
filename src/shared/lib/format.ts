const moneyFormat = new Intl.NumberFormat("ru-RU", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Asia/Dushanbe",
});

export function formatMoney(amount: number) {
  return `${moneyFormat.format(amount)} $`;
}

export function formatQuantity(quantity: number) {
  return `${quantity.toLocaleString("ru-RU")} шт`;
}

export function formatDate(date: string) {
  return dateFormat.format(new Date(date));
}
