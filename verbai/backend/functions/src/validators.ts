import { z } from "zod";

const requestSchema = z.object({
  text: z.string().min(1, "text is required"),
  uid: z.string().optional(),
});

export type IntentRequest = z.infer<typeof requestSchema>;

export function parseRequest(body: unknown): IntentRequest {
  return requestSchema.parse(body);
}
