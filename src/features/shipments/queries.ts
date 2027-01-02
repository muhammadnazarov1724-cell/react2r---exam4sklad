import "server-only";

import { z } from "zod";

import axios from "axios";

import { redirect, notFound } from "next/navigation";

import { api } from "@/shared/api/api";

// Reference

const ref = z.object({
  id: z.string(),
  name: z.string(),
});

// Shipment schema

const shipmentSchema = z.object({
  id: z.string(),

  number: z.string(),

  type: z.enum(["TRANSFER", "ORDER"]),

  createdAt: z.string(),

  recipient: ref,

  itemsCount: z.number(),

  total: z.number(),

  items: z.array(
    z.object({
      product: ref,

      quantity: z.number(),

      price: z.number(),

      sum: z.number(),
    }),
  ),
});

// Get shipment by ID

export async function getShipment(id: string) {
  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  try {
    const response = await api.get("/shipments/" + id);

    return shipmentSchema.parse(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        notFound();
      }

      if (error.response?.status === 401) {
        redirect("/login");
      }

      if (error.response?.status === 403) {
        redirect("/forbidden");
      }
    }

    throw error;
  }
}


// Shipments list schema

const listSchema = z.object({
  items: z.array(shipmentSchema.omit({ items: true })),
  nextCursor: z.string().nullable(),
});

// Get all shipments

export async function getShipments(params: {
  type?: "TRANSFER" | "ORDER";
  cursor?: string;
}) {
  try {
    const response = await api.get("/shipments", {
      params: {
        ...params,
        limit: 20,
      },
    });

    return listSchema.parse(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        redirect("/login");
      }

      if (error.response?.status === 403) {
        redirect("/forbidden");
      }
    }

    throw error;
  }
}