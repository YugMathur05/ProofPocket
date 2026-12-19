
import { z } from "zod";

export const verifyQrSchema = z.object({
    token: z
        .string()
        .trim()
        .min(20, "Invalid QR token")
        .max(200, "Invalid QR token")
});
