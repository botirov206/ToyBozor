import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const RegisterUserSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(9).optional(),
  password: z.string().min(6),
});

export const RegisterOwnerSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  username: z.string().min(3),
  password: z.string().min(6),
});

export const OTPVerifySchema = z.object({
  email: z.string().email(),
  code: z.string().length(6),
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterUserInput = z.infer<typeof RegisterUserSchema>;
export type RegisterOwnerInput = z.infer<typeof RegisterOwnerSchema>;
export type OTPVerifyInput = z.infer<typeof OTPVerifySchema>;
