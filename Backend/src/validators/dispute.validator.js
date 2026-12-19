
import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createDisputeSchema = z.object({
    handoverId: z.string().regex(objectIdRegex, "Invalid handover ID"),

    againstUserId: z.string()
        .regex(objectIdRegex, "Invalid user ID")
        .optional(),

    category: z.enum([
        "damage",
        "missing_item",
        "condition_mismatch",
        "unauthorized_handover",
        "other"
    ]),

    description: z.string()
        .trim()
        .min(10, "Description must contain at least 10 characters")
        .max(2000),

    evidenceIds: z.array(
        z.string().regex(objectIdRegex, "Invalid evidence ID")
    ).max(5).optional().default([])
});

export const updateDisputeStatusSchema = z.object({
    status: z.enum(["under_review", "resolved", "rejected"]),

    resolution: z.string()
        .trim()
        .max(2000)
        .optional()
}).superRefine((data, ctx) => {
    if (
        ["resolved", "rejected"].includes(data.status) &&
        (!data.resolution || data.resolution.length < 5)
    ) {
        ctx.addIssue({
            code: "custom",
            path: ["resolution"],
            message: "Resolution must contain at least 5 characters"
        });
    }
});
