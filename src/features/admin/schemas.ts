import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/constants";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Enter a product name").max(80),
  categoryId: z.string().uuid("Select a category"),
  description: z.string().trim().max(400).optional(),
  unit: z.string().trim().min(1, "Enter a unit").max(20),
  quantityStep: z.coerce.number().finite().gt(0, "Quantity step cannot be zero"),
  price: z.coerce.number().finite().min(0, "Price cannot be negative"),
  stockQuantity: z.coerce.number().finite().min(0, "Stock cannot be negative"),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Enter a category name").max(40),
});

export const buildingSchema = z.object({
  name: z.string().trim().min(2, "Enter a building name").max(80),
  address: z.string().trim().max(160).optional(),
});

export const offerSchema = z.object({
  enabled: z.boolean(),
  eyebrow: z.string().trim().min(2, "Enter a short label").max(40),
  title: z.string().trim().min(2, "Enter a title").max(60),
  highlight: z.string().trim().min(2, "Enter the highlight").max(60),
  message: z.string().trim().min(8, "Enter a short message").max(220),
  buttonLabel: z.string().trim().min(2, "Enter the button label").max(24),
  buttonHref: z
    .string()
    .trim()
    .min(1, "Enter a page path")
    .max(120)
    .refine((value) => value.startsWith("/") && !value.startsWith("//") && !value.includes("://"), {
      message: "Use a path on this site, like / or /cart",
    }),
});

export const orderStatusSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(200).optional(),
});

export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type BuildingInput = z.infer<typeof buildingSchema>;
export type OfferInput = z.infer<typeof offerSchema>;
