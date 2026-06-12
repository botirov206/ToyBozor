import { z } from "zod";

const SelectedServiceSchema = z.object({
  serviceType: z.enum(["SINGER", "KARNAY", "MENU", "CAR"]),
  serviceId: z.string(),
  price: z.number().positive(),
});

export const BookingCreateSchema = z.object({
  hallId: z.string().min(1),
  date: z.string().refine((d) => !isNaN(Date.parse(d)), "Noto'g'ri sana"),
  guestCount: z.number().int().positive(),
  services: z.array(SelectedServiceSchema).optional().default([]),
  // For guest users creating an account on the fly
  guestUser: z
    .object({
      firstName: z.string().min(1),
      lastName: z.string().min(1),
      phone: z.string().min(9),
      password: z.string().min(6),
    })
    .optional(),
});

export type BookingCreateInput = z.infer<typeof BookingCreateSchema>;
