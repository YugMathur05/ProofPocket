
import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const getAuditLogsSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),

    action: z.string().trim().min(1).max(100).optional(),

    resourceType: z.enum([
        "User",
        "Organization",
        "Asset",
        "Handover",
        "Evidence",
        "QRToken",
        "Dispute"
    ]).optional(),

    resourceId: z.string().regex(objectIdRegex, "Invalid resource ID").optional(),

    performedBy: z.string().regex(objectIdRegex, "Invalid user ID").optional()
});
