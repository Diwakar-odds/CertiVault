import { z } from "zod";

export const uploadDocumentSchema = z.object({
  type: z.string().optional().default("Other"),
});

export const updateDocumentSchema = z.object({
  status: z.enum(["verified", "pending"]),
  verifiedAt: z.string().datetime().optional(),
}).partial();
