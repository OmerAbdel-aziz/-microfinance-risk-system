import { z } from "zod";

export const createApplicationBodySchema = z.object({
  track: z.enum(["PERSONAL", "BUSINESS"], {
    message: "Track must be PERSONAL or BUSINESS",
  }),
  formData: z.record(z.unknown()).optional(),
});

export const decisionBodySchema = z.object({
  type: z.enum(["APPROVED", "DENIED"], {
    message: "Decision type must be APPROVED or DENIED",
  }),
  reason: z.string().optional().default(""),
});
