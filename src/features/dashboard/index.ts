export {
  getDashboard,
  getNewOrders,
} from "./queries";

export { DashboardStats } from "./components/dashboard-stats";

export { DashboardActions } from "./components/dashboard-actions";

export { DashboardOrders } from "./components/dashboard-orders";

export { IncomeChart } from "./components/income-chart";

export { TopProducts } from "./components/top-products";

export { MonthFilter } from "./components/month-filter";

export { DashboardSections } from "./components/dashboard-sections";

export type {
  Dashboard,
  IncomeByDay,
  TopProduct,
  DashboardOrder,
} from "./schema";