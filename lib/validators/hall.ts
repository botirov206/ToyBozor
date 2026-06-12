import { z } from "zod";

const SingerSchema = z.object({
  name: z.string().min(1),
  price: z.number().positive(),
  photo: z.string().url(),
});

const KarnaySchema = z.object({
  available: z.boolean(),
  price: z.number().positive().optional(),
});

const MenuItemSchema = z.object({
  name: z.string().min(1),
  photo: z.string().url(),
});

const CarSchema = z.object({
  brand: z.string().min(1),
  price: z.number().positive(),
  photo: z.string().url(),
});

export const HallCreateSchema = z.object({
  name: z.string().min(2),
  districtId: z.string().min(1),
  address: z.string().min(5),
  capacity: z.number().int().positive(),
  pricePerSeat: z.number().positive(),
  phone: z.string().min(9),
  photos: z.array(z.string().url()).min(1, "Kamida 1 ta surat kerak"),
  singers: z.array(SingerSchema).optional().default([]),
  karnay: KarnaySchema.optional(),
  menuItems: z.array(MenuItemSchema).optional().default([]),
  cars: z.array(CarSchema).optional().default([]),
});

export const HallUpdateSchema = HallCreateSchema.partial();

export type HallCreateInput = z.infer<typeof HallCreateSchema>;
export type HallUpdateInput = z.infer<typeof HallUpdateSchema>;
