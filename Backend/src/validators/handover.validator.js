
import { z } from "zod";

export const createHandoverSchema = z.object({
    assetId: z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        "Invalid asset ID"
    ),

    senderId: z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        "Invalid sender ID"
    ),

    receiverId: z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        "Invalid receiver ID"
    ),

    type: z.enum([
        "assignment",
        "transfer",
        "return"
    ]).default("assignment"),

    handoverCondition: z.enum([
        "new",
        "good",
        "fair",
        "damaged"
    ]).optional(),

    notes: z.string().trim().max(1000).optional()

}).refine(
    (data) => data.senderId !== data.receiverId,
    {
        message: "Sender and receiver must be different",
        path: ["receiverId"]
    }
);

export const rejectHandoverSchema = z.object({
    reason: z.string().trim().max(500).optional()
});

export const returnInspectionSchema = z.object({
    returnCondition: z.enum([
        "new",
        "good",
        "fair",
        "damaged"
    ]),

    inspectionStatus: z.enum([
        "passed",
        "failed"
    ]),

    inspectionNotes: z.string().trim().max(1000).optional()
});
