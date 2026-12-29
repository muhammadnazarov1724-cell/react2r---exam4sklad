import "server-only";

import { cache } from "react";

import { api } from "@/shared/api/api";

import { dashboardSchema, dashboardOrdersSchema } from "./schema";

// Get dashboard

export const getDashboard = cache(async (month?: string) => {
  const response = await api.get("/reports/dashboard", {
    params: {
      month,
    },
  });

  return dashboardSchema.parse(response.data);
});

// Get new orders

export const getNewOrders = cache(async () => {
  const response = await api.get("/orders", {
    params: {
      status: "NEW",
      limit: 3,
    },
  });

  const data = dashboardOrdersSchema.parse(response.data);

  return data.items;
});
