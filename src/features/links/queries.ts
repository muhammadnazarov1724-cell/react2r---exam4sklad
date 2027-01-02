import "server-only";

import { requireRole } from "@/features/auth";

import { api } from "@/shared/api/api";

import { linksSchema } from "./schema";

// Get order links

export async function getLinks(cursor?: string) {
  await requireRole("ADMIN");

  const response = await api.get("/order-links", {
    params: {
      cursor,
      limit: 20,
    },
  });

  return linksSchema.parse(response.data);
}
