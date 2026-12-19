
import { z } from "zod";

// Create Organization
export const createOrganizationSchema = z.object({
    name: z.string().trim().min(2).max(100),

    email: z.string().trim().email(),

    phone: z.string()
        .trim()
        .regex(/^[0-9]{10,15}$/, "Phone must contain 10-15 digits")
        .optional(),

    address: z.string().trim().max(200).optional(),

    industry: z.string().trim().max(100).optional()
});

// Update Organization
export const updateOrganizationSchema = z.object({
    name: z.string().trim().min(2).max(100).optional(),

    email: z.string().trim().email().optional(),

    phone: z.string()
        .trim()
        .regex(/^[0-9]{10,15}$/, "Phone must contain 10-15 digits")
        .optional(),

    address: z.string().trim().max(200).optional(),

    industry: z.string().trim().max(100).optional()
}).refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field is required"
    }
);

// Create Employee
export const addMemberSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Name must contain at least 2 characters")
        .max(50),

    email: z.string()
        .trim()
        .email("Please enter a valid email address"),

    password: z.string()
        .min(8, "Password must contain at least 8 characters")
});
