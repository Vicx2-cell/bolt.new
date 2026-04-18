import { z } from "zod";

export const debtorSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  phone: z.string().optional(),
  amount: z
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than 0")
    .max(999_999_999, "Amount too large"),
  amountPaid: z.number().min(0).default(0),
  description: z.string().max(300, "Description too long").optional(),
  dueDate: z.string().datetime().optional(),
  status: z.enum(["pending", "partial", "paid", "overdue"]).default("pending"),
});

export type DebtorInput = z.infer<typeof debtorSchema>;

export const partialPaymentSchema = z.object({
  amount: z
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than 0"),
});
