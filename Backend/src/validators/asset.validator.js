
import { z } from "zod";

export const createAssetSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Asset name must be at least 2 characters")
        .max(100),

    assetCode: z.string()
        .trim()
        .min(2, "Asset code is required")
        .max(50)
        .regex(/^[a-zA-Z0-9-]+$/, "Invalid asset code"),

    description: z.string()
        .trim()
        .max(500)
        .optional(),

    category: z.string()
        .trim()
        .min(2, "Category is required")
        .max(50),

    serialNumber: z.string()
        .trim()
        .max(100)
        .optional(),

    condition: z.enum([
        "new",
        "good",
        "fair",
        "damaged"
    ]).optional()
});

export const updateAssetSchema = z.object({
    name: z.string()
        .trim()
        .min(2)
        .max(100)
        .optional(),

    assetCode: z.string()
        .trim()
        .min(2)
        .max(50)
        .regex(/^[a-zA-Z0-9-]+$/)
        .optional(),

    description: z.string()
        .trim()
        .max(500)
        .nullable()
        .optional(),

    category: z.string()
        .trim()
        .min(2)
        .max(50)
        .optional(),

    serialNumber: z.string()
        .trim()
        .max(100)
        .nullable()
        .optional(),

    condition: z.enum([
        "new",
        "good",
        "fair",
        "damaged"
    ]).optional()
}).refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field is required"
    }
);
