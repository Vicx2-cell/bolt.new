import { z } from "zod";

export const incomeSchema = z.object({
  amount: z
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than 0")
    .max(999_999_999, "Amount too large"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(200, "Description too long"),
  category: z.string().default("general"),
  paymentMode: z.enum(["cash", "transfer", "paystack", "pos", "other"]).default("cash"),
  date: z.string().datetime().optional().default(() => new Date().toISOString()),
});

export type IncomeInput = z.infer<typeof incomeSchema>;
