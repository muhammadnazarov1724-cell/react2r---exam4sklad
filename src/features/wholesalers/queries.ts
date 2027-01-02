import "server-only";

import axios from "axios";

import { z } from "zod";

import { notFound, redirect } from "next/navigation";

import { requireRole } from "@/features/auth";

import { api } from "@/shared/api/api";

import { wholesalerSchema } from "./schema";

// Shipment schema

const shipment = z.object({
  id: z.string(),

  number: z.string(),

  createdAt: z.string(),

  total: z.number(),
});

// Payment schema

const payment = z.object({
  id: z.string(),

  createdAt: z.string(),

  amount: z.number(),
});

// List schema

function list<T extends z.ZodType>(row: T) {
  return z.object({
    items: z.array(row),

    nextCursor: z.string().nullable(),
  });
}

// Shared GET request

async function read(path: string, params?: Record<string, string | undefined>) {
  try {
    const response = await api.get(path, {
      params,
    });

    return response.data as unknown;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;

      if (status === 401) {
        redirect("/login");
      }

      if (status === 403) {
        redirect("/forbidden");
      }

      if (status === 404) {
        notFound();
      }
    }

    throw error;
  }
}

// Get all wholesalers

export async function getWholesalers(search: string, cursor?: string) {
  await requireRole("ADMIN");

  const data = await read("/wholesalers", {
    search: search || undefined,
    cursor,
  });

  return list(wholesalerSchema).parse(data);
}

// Get wholesaler details

export async function getWholesaler(id: string, sc?: string, pc?: string) {
  await requireRole("ADMIN");

  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  const path = "/wholesalers/" + id;

  const [person, shipments, payments] = await Promise.all([
    read(path),

    read(path + "/shipments", {
      cursor: sc,
    }),

    read(path + "/payments", {
      cursor: pc,
    }),
  ]);

  return {
    person: wholesalerSchema.parse(person),

    shipments: list(shipment).parse(shipments),

    payments: list(payment).parse(payments),
  };
}
