# ТЗ Frontend — «Склад и продажи»

> Учебный проект, M2 W4. Команда: **2 разработчика**. Срок: **1 неделя**.
> Backend готовит преподаватель. Точный контракт всегда в Swagger: `<API_URL>/docs`.
> Дизайн: [Figma](https://www.figma.com/design/T7mQYmoVEycTcLBIu3bcJI), страница «Все экраны», ряды **«Вариант А»**.

## 1. Что строим

Приложение для владельца склада, у которого есть магазины и оптовые клиенты. В нём три разных интерфейса:

| Кто | Как входит | Что делает |
| --- | --- | --- |
| **Админ** | Логин и пароль | Принимает товар, передаёт в магазин, отгружает заказы, следит за долгами |
| **Кассир** | Логин и пароль | Продаёт товар своего магазина |
| **Оптовик** | Без входа, по ссылке | Выбирает товары и отправляет заказ |

**Путь товара:** приход → расходы → реальная цена → магазин или оптовик → деньги или долг.

### Словарь

- **Приход**: товар приехал на склад.
- **Партия**: один товар из одного прихода. У каждой партии своя реальная цена.
- **Реальная цена**: закупка плюс доля расходов на доставку.
- **Накладная**: документ о том, что товар ушёл со склада.
- **Долг**: сумма накладных оптовика минус его оплаты.

## 2. Stack

| Задача | Выбор | Версия
| --- | --- | --- |
| Framework, routing | **Next.js**, App Router | 16.x |
| UI | **React**, Server Components по умолчанию | 19.x |
| Язык | **TypeScript**, `strict` | версия из `create-next-app` |
| Чтение данных | встроенный **`axios`** в Server Components | — |
| Изменение данных | **Server Actions** | — |
| Формы | **React Hook Form** + `@hookform/resolvers` | 7.x |
| Валидация | **Zod** | 4.x |
| Стили | Tailwind CSS (предложение, можно заменить) | 4.x |

## 3. Экраны

### P1, обязательно

| # | Route | Экран в Figma | Dev |
| --- | --- | --- | --- |
| 1 | `/login` | Нет в макете, сделать по дизайн-системе | 1 |
| 2 | `/` | Админ · Главная | 1 |
| 3 | `/products` | Админ · Товары | 1 |
| 4 | `/products/:id` | Админ · Карточка товара | 1 |
| 5 | `/receipts/new` | Админ · Товар пришёл | 1 |
| 6 | `/receipts/:id` | Админ · Товар принят | 1 |
| 7 | `/transfer` | Админ · Выход со склада | 1 |
| 8 | `/shops` | Админ · Магазины и кассиры | 1 |
| 9 | `/orders` | Админ · Заказы | 2 |
| 10 | `/orders/:id` | Админ · Заказ | 2 |
| 11 | `/wholesalers` | Админ · Оптовики и долги | 2 |
| 12 | `/wholesalers/:id` | Админ · Карточка оптовика | 2 |
| 13 | `/links` | Админ · Ссылки на заказ, Новая ссылка | 2 |
| 14 | `/pos` | Кассир · Продажа, Чек, Продано | 2 |
| 15 | `/pos/sales` | Кассир · Мои продажи | 2 |
| 16 | `/z/:token` | Оптовик · Заказ по ссылке, Заказ отправлен, Срок ссылки истёк | 2 |
| 17 | `/shipments/:id` | Админ · Накладная | 2 |
| 18 | `/forbidden` | Кассир · Нет доступа | 1 |

### P2, бонус

| Route | Экран | Dev |
| --- | --- | --- |
| `/batches` | Партии и движения | 1 |
| `/shipments` | Накладные | 1 |
| `/returns` | Возвраты, решение админа | 2 |
| `/pos/returns` | Запрос на возврат | 2 |

### Не делаем

Сканер и камера, QR-код, PDF и печать, шаблон накладной, экран «Отчёты», Excel.

### Где макет отличается от ТЗ

Если макет и ТЗ расходятся, **верно ТЗ**:

- Статусы заказа: «Новый», «Отправлен», «Завершён», «Отменён». Статусов «Получил» и «В долге» нет.
- В приходе нет выбора способа деления расходов: всегда по сумме закупки.
- В «Выходе со склада» получатель только магазин, выбора партии нет.
- Вместо поля «Код» в кассе один поиск по названию и коду.
- В запросе на возврат кассир выбирает не товар, а позицию из своих продаж.
- На главной добавляется карточка «Прибыль», а блок возвратов относится к P2.

## 4. Правила для всех экранов

1. **Четыре состояния** у каждого запроса: загрузка, пусто, ошибка с кнопкой «Повторить», данные.
2. **Форма не теряет данные** при ошибке сервера.
3. **Кнопка отправки отключена**, пока идёт запрос. Двойной клик не должен создать две продажи.
4. **Расчёты на frontend только для показа.** После сохранения показываем числа из ответа.
5. **Деньги:** `1 006,00 $`. **Количество:** `40 шт`. **Дата:** `31.10.2026`. Функции лежат в `shared/lib/format.ts`.
6. **Фильтры и поиск** хранятся в URL, поиск с debounce 300 мс.
7. **После изменения данных** обновляем связанные queries (таблица в разделе 7).
8. **Адаптив:** касса и страница оптовика обязательно работают на 390px, админка от 1024px.
9. **Доступность:** у каждого input есть label, всё работает с клавиатуры.
10. Без `any`. Ссылка оптовика открывается без token и без меню.

## 5. API

Base path: `/api/v1`. Списки приходят как `{ items, nextCursor }`, следующая страница через `?cursor=`.

### Endpoints

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| POST | `/auth/login` | `{ login, password }` | `AuthResponse` |
| POST | `/auth/refresh` | `{ refreshToken }` | `Tokens` |
| POST | `/auth/logout` | `{ refreshToken }` | 204 |
| GET | `/auth/me` | | `User` |
| GET | `/products` | `?search=` | `List<Product>` |
| POST | `/products` | `ProductInput` | `Product` |
| GET | `/products/:id` | | `ProductDetails` |
| PATCH | `/products/:id` | `Partial<ProductInput>` | `Product` |
| GET | `/products/:id/movements` | | `List<Movement>` |
| GET | `/receipts` | | `List<Receipt>` |
| POST | `/receipts` | `ReceiptInput` | `ReceiptDetails` |
| GET | `/receipts/:id` | | `ReceiptDetails` |
| GET | `/shops` | | `List<Shop>` |
| POST | `/shops` | `{ name, address? }` | `Shop` |
| PATCH | `/shops/:id` | `{ name?, address? }` | `Shop` |
| GET | `/cashiers` | | `List<Cashier>` |
| POST | `/cashiers` | `{ name, login, password, shopId }` | `Cashier` |
| PATCH | `/cashiers/:id` | `{ name?, shopId?, password?, isActive? }` | `Cashier` |
| POST | `/shipments/transfer` | `{ shopId, items: QtyItem[] }` | `ShipmentDetails` |
| GET | `/shipments/:id` | | `ShipmentDetails` |
| GET | `/wholesalers` | `?search=` | `List<Wholesaler>` |
| POST | `/wholesalers` | `WholesalerInput` | `Wholesaler` |
| GET | `/wholesalers/:id` | | `Wholesaler` |
| PATCH | `/wholesalers/:id` | `Partial<WholesalerInput>` | `Wholesaler` |
| GET | `/wholesalers/:id/shipments` | | `List<Shipment>` |
| GET | `/wholesalers/:id/payments` | | `List<Payment>` |
| POST | `/wholesalers/:id/payments` | `{ amount }` | `Payment` |
| GET | `/order-links` | | `List<OrderLink>` |
| POST | `/order-links` | `OrderLinkInput` | `OrderLink` |
| PATCH | `/order-links/:id` | `{ isActive }` | `OrderLink` |
| GET | `/orders` | `?status=` | `List<Order>` |
| GET | `/orders/:id` | | `OrderDetails` |
| POST | `/orders/:id/ship` | | `OrderDetails` |
| POST | `/orders/:id/complete` | | `OrderDetails` |
| POST | `/orders/:id/cancel` | | `OrderDetails` |
| GET | `/reports/dashboard` | `?month=2026-10` | `Dashboard` |
| GET | `/pos/products` | `?search=` | `List<PosProduct>` |
| POST | `/pos/sales` | `{ items: QtyItem[] }` | `Sale` |
| GET | `/pos/sales` | `?date=2026-10-31` | `List<Sale>` |
| GET | `/public/order-links/:token` | | `PublicLink` |
| POST | `/public/order-links/:token/orders` | `PublicOrderInput` | `PublicOrder` |
| GET | `/batches` | **P2** `?productId=&from=&to=` | `List<Batch>` |
| GET | `/shipments` | **P2** `?type=` | `List<Shipment>` |
| GET | `/returns` | **P2** `?status=` | `List<ReturnRequest>` |
| POST | `/returns/:id/approve` | **P2** | `ReturnRequest` |
| POST | `/returns/:id/reject` | **P2** | `ReturnRequest` |
| GET | `/pos/returns` | **P2** | `List<ReturnRequest>` |
| POST | `/pos/returns` | **P2** `{ saleItemId, quantity, reason }` | `ReturnRequest` |

### Типы

Положить в `shared/api/types.ts`. Все деньги: `number` в долларах. Все даты: ISO string.

```ts
type List<T> = { items: T[]; nextCursor: string | null };
type Ref = { id: string; name: string };
type QtyItem = { productId: string; quantity: number };

// Auth
type Role = 'ADMIN' | 'CASHIER';
type User = { id: string; name: string; login: string; role: Role; shop: Ref | null };
type Tokens = { accessToken: string; refreshToken: string };
type AuthResponse = Tokens & { user: User };

// Товары
type ProductInput = { name: string; color?: string; wholesalePrice: number; retailPrice: number };
type Product = {
  id: string; code: string; name: string; color: string | null;
  wholesalePrice: number; retailPrice: number;
  warehouseQty: number; shopsQty: number;
  lastUnitCost: number | null; // null, если прихода ещё не было
};
type Batch = {
  id: string; number: string; date: string; product: Ref;
  quantity: number;     // пришло
  warehouseQty: number; // осталось на складе
  purchasePrice: number; unitCost: number;
};
type ProductDetails = Product & { batches: Batch[]; shops: { shop: Ref; quantity: number }[] };
type Movement = {
  id: string; createdAt: string;
  type: 'RECEIPT' | 'TRANSFER' | 'ORDER' | 'SALE' | 'RETURN';
  batchNumber: string; from: string | null; to: string | null; quantity: number;
};

// Приход
type ReceiptInput = {
  date: string; // YYYY-MM-DD
  items: { productId: string; quantity: number; purchasePrice: number }[];
  expenses: { name: string; amount: number }[];
};
type Receipt = {
  id: string; number: string; date: string; itemsCount: number;
  purchaseTotal: number; expenseTotal: number; total: number;
};
type ReceiptDetails = Receipt & { batches: Batch[]; expenses: { name: string; amount: number }[] };

// Магазины
type Shop = { id: string; name: string; address: string | null; stockQty: number; monthIncome: number };
type Cashier = { id: string; name: string; login: string; shop: Ref; isActive: boolean };

// Накладные
type Shipment = {
  id: string; number: string; type: 'TRANSFER' | 'ORDER'; createdAt: string;
  recipient: Ref; itemsCount: number; total: number;
};
type Line = { product: Ref; quantity: number; price: number; sum: number };
type ShipmentDetails = Shipment & { items: Line[]; orderId: string | null };

// Оптовики
type WholesalerInput = {
  name: string; phone: string; shopName?: string; city?: string; address?: string;
};
type Wholesaler = {
  id: string; name: string; phone: string;
  shopName: string | null; city: string | null; address: string | null;
  shippedTotal: number; paidTotal: number; debt: number; ordersCount: number;
};
type Payment = { id: string; amount: number; createdAt: string };

// Ссылки
type OrderLinkInput = {
  wholesalerId?: string; expiresAt?: string;
  items: { productId: string; price: number }[];
};
type OrderLink = {
  id: string; token: string; wholesaler: Ref | null; itemsCount: number;
  expiresAt: string | null; status: 'ACTIVE' | 'EXPIRED' | 'DISABLED'; createdAt: string;
};
type PublicLink = {
  expiresAt: string | null;
  items: { productId: string; name: string; color: string | null; price: number }[];
};
type PublicOrderInput = { name: string; phone: string; items: QtyItem[] };
type PublicOrder = { number: string; total: number; items: Line[] };

// Заказы
type OrderStatus = 'NEW' | 'SHIPPED' | 'COMPLETED' | 'CANCELLED';
type Order = {
  id: string; number: string; status: OrderStatus; createdAt: string;
  wholesaler: Ref; contactName: string; contactPhone: string;
  itemsCount: number; total: number;
};
type OrderDetails = Order & {
  items: (Line & { warehouseQty: number })[];
  shipment: { id: string; number: string } | null;
};

// Касса
type PosProduct = {
  id: string; code: string; name: string; color: string | null; quantity: number; price: number;
};
type Sale = {
  id: string; createdAt: string; total: number;
  items: (Line & { id: string; returnableQty: number })[]; // id = saleItemId
};

// Dashboard
type Dashboard = {
  month: string;
  income: { total: number; shops: number; wholesale: number };
  expenses: { total: number; purchases: number; receiptExpenses: number };
  balance: number; // доходы − расходы
  profit: number;  // заработок на проданном товаре
  debt: { total: number; debtorsCount: number };
  incomeByDay: { date: string; shops: number; wholesale: number }[];
  topProducts: { product: Ref; quantity: number; sum: number }[];
  newOrdersCount: number;
  pendingReturnsCount: number;
};

// P2
type ReturnRequest = {
  id: string; createdAt: string; product: Ref; quantity: number; reason: string; sum: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED'; cashier: Ref; shop: Ref;
};

type ApiError = { error: { code: string; message: string; details?: unknown } };
```

### Ошибки, которые нужно обработать

| HTTP | code | Что показать |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Ошибки под полями из `details: [{ path, message }]` |
| 401 | `UNAUTHORIZED` | Один раз сделать refresh и повторить запрос, иначе открыть `/login` |
| 401 | `INVALID_CREDENTIALS` | «Неверный логин или пароль», без refresh |
| 403 | `FORBIDDEN` | Открыть `/forbidden` |
| 404 | `NOT_FOUND` | «Не найдено». На `/z/:token`: «Ссылка не найдена» |
| 409 | `CONFLICT` | «Такой логин или телефон уже есть» под полем |
| 409 | `INSUFFICIENT_STOCK` | Подсветить каждую строку: «Есть только 3 шт». `details: [{ productId, requested, available }]` |
| 409 | `INVALID_STATUS` | «Статус уже изменился» и обновить данные |
| 409 | `PAYMENT_EXCEEDS_DEBT` | «Долг только 1 240,00 $». `details: { debt }` |
| 410 | `LINK_EXPIRED` | Экран «Срок ссылки закончился» |
| 410 | `LINK_DISABLED` | Экран «Ссылку отключили» |
| 429 | `RATE_LIMITED` | «Слишком много попыток, подождите минуту» |

## 6. Архитектура

```
src/
  app/          # router, providers, guards             → общее
  shared/
    api/        # client, types, queryKeys              → общее
    ui/         # Button, Input, Table, Modal, Badge    → общее
    lib/        # format, errors                        → общее
    layout/     # AdminLayout, PosLayout, PublicLayout  → общее
  features/
    auth/  dashboard/  products/  receipts/  transfer/  shops/   → Dev 1
    pos/  orders/  wholesalers/  links/  public-order/  shipments/   → Dev 2
```

- Каждый пишет только в свои features. `shared/` и `app/` делаются вместе в день 1, потом меняются только через PR с review второго.
- Из чужой feature импортируем только через её `index.ts`.
- Branches: `dev1/<задача>` и `dev2/<задача>`. Merge в `main` только после review.

## 7. Задачи

### День 1, вместе

| Dev 1 | Dev 2 |
| --- | --- |
| Scaffold, ESLint, Prettier, Tailwind с цветами из дизайн-системы | `shared/ui`: Button, Input, Select, Modal, Table, Badge, Toast |
| Axios client и refresh | `types.ts`, `queryKeys.ts`, `format.ts` |
| Login, Zustand session, guards по роли | AdminLayout, PosLayout, PublicLayout, MSW |

**Готово, когда:** админ после входа попадает на `/`, кассир на `/pos`, а чужой route открывает `/forbidden`.

### Dev 1

**1.1 Товары.** Таблица, поиск, «Загрузить ещё», создание и изменение в modal.
- AC: поиск сохраняется после reload. Новый товар виден без ручного обновления.
- AC: у товара без прихода вместо реальной цены стоит «—».

**1.2 Карточка товара.** Остатки, цены, партии, история движения.
- AC: движения показаны понятными словами: «Приход», «Передача → Магазин №1», «Продажа».

**1.3 Приход, самый сложный экран.** Динамические строки товаров и расходов, `useFieldArray`.
- Товар добавляется через поиск или «Новый товар» (modal, `POST /products`).
- Итоги считаются сразу при вводе: сумма, расход на штуку, реальная цена.
- Формула: `реальная цена = закупка × (1 + расходы / сумма закупки)`.
- AC: 120 × 6,40, 200 × 3,10, 60 × 9,80 и расходы 420 + 45 дают 7,91, 3,83 и 12,11.
- AC: один товар нельзя добавить дважды, пустой приход нельзя отправить.
- AC: при ошибке сети все строки остаются, есть «Повторить».

**1.4 Выход со склада.** Магазин, строки товаров, итог.
- AC: нельзя ввести больше остатка. Ошибка `INSUFFICIENT_STOCK` показана в нужной строке.
- AC: после успеха открывается накладная.

**1.5 Магазины и кассиры.** Список, создание, изменение, отключение кассира.
- AC: перед отключением есть подтверждение. Пароль нигде не показывается после сохранения.

**1.6 Главная.** Карточки «Доходы», «Расходы», «Итог», «Прибыль», «Долг», график по дням, топ товаров, новые заказы, выбор месяца.
- AC: месяц хранится в URL. Отрицательный итог отличается не только цветом.

### Dev 2

**2.1 Касса.** Товары, поиск, чек, продажа.
- Чек хранится в Zustand и не пропадает при переходе на «Мои продажи».
- AC: в чек нельзя добавить больше остатка, товар без остатка недоступен.
- AC: после продажи чек пуст, остатки обновились, видна сумма из ответа.
- AC: на 390px чек открывается снизу, кнопка «Продать» всегда видна.
- AC: при выходе из аккаунта чек очищается.

**2.2 Мои продажи.** Список за сегодня, количество и сумма.

**2.3 Ссылки.** Список, создание (оптовик или «Без имени», срок, товары и цены), копирование, включение и отключение.
- Адрес для копирования: `window.location.origin + '/z/' + token`.
- AC: цена по умолчанию равна `wholesalePrice`, её можно изменить.
- AC: у истёкшей ссылки нет кнопки включения.

**2.4 Страница оптовика.** Товары, количество, контакты, отправка, экран успеха.
- AC: работает в режиме инкогнито без входа.
- AC: телефон проверяется в формате `+992` и 9 цифр.
- AC: истёкшая, отключённая и неизвестная ссылка показывают разные сообщения и не показывают цены.

**2.5 Заказы.** Список с tabs по статусам и карточка заказа.
- AC: кнопки зависят от статуса. `NEW`: «Списать и отправить», «Отменить». `SHIPPED`: «Завершить».
- AC: если товара не хватает, видно, какого именно и сколько есть.
- AC: отгрузка и отмена требуют подтверждения.

**2.6 Оптовики.** Список с долгами, карточка, накладные, оплата, страница накладной.
- AC: после оплаты долг обновляется без reload.
- AC: нельзя внести ноль, отрицательную сумму или больше долга.

### Что обновлять после изменений

| Действие | Обновить |
| --- | --- |
| Приход | products, receipts, dashboard |
| Передача | products, shops, shipments |
| Продажа | pos/products, pos/sales |
| Отгрузка | orders, products, wholesalers, shipments, dashboard |
| Оплата | wholesalers, payments, dashboard |

## 8. План недели

| День | Dev 1 | Dev 2 |
| --- | --- | --- |
| 1 | Основа вместе | Основа вместе |
| 2 | Товары, карточка | Касса |
| 3 | Приход | Мои продажи, ссылки |
| 4 | Выход со склада, магазины | Страница оптовика, заказы |
| 5 | Главная | Оптовики, оплаты, накладная |
| 6 | Полный сценарий, bugs, deploy | Полный сценарий, bugs, deploy |

P2 начинаем, только когда весь P1 работает.

## 9. Сценарий для сдачи

1. Админ создаёт товар и оформляет приход с расходами. Реальная цена верная.
2. Админ передаёт часть товара в магазин.
3. Кассир входит, видит только свой магазин и продаёт товар. Продать больше остатка нельзя.
4. Кассир вручную открывает `/products` и видит «Нет доступа».
5. Админ создаёт ссылку, оптовик открывает её в режиме инкогнито на телефоне и отправляет заказ.
6. Админ отгружает заказ. У оптовика появляется долг.
7. Админ вносит часть оплаты, долг уменьшается.
8. Админ отключает ссылку, оптовик больше не видит цены.
9. На главной видны новые доходы, прибыль и долг.

## 10. Оценка

| Критерий | Баллы |
| --- | --- |
| Сценарий из раздела 9 проходит полностью | 40 |
| Формы, ошибки и состояния (раздел 4) | 20 |
| Код: структура, типы, без дублирования | 20 |
| Соответствие макету и адаптив | 10 |
| Git: маленькие PR и review друг друга | 10 |
| Бонус: P2 | до 10 |

**Каждый должен уметь объяснить любую строку своего кода.**
