
import { z } from "zod";

// ==========================================
// COMMON VALIDATION HELPERS
// ==========================================

const passwordSchema = (message = "Password must be at least 8 characters") =>
    z.string()
        .min(8, message)
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password cannot exceed 72 bytes"
        );

const emailSchema = z.string()
    .trim()
    .email("Invalid email address")
    .max(254, "Email address is too long");

// ==========================================
// REGISTER SCHEMA
// ==========================================

export const registerSchema = z.object({
    name: z.string()
        .trim()
        .min(2)
        .max(50),

    email: emailSchema,

    password: passwordSchema(),

    organizationName: z.string()
        .trim()
        .min(2)
        .max(100),

    organizationEmail: emailSchema
}).strict();

// ==========================================
// LOGIN SCHEMA
// ==========================================

export const loginSchema = z.object({
    email: emailSchema,

    password: z.string()
        .min(1)
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password cannot exceed 72 bytes"
        )
}).strict();

// ==========================================
// FORGOT PASSWORD SCHEMA
// ==========================================

export const forgotPasswordSchema = z.object({
    email: emailSchema
}).strict();

// ==========================================
// RESET PASSWORD SCHEMA
// ==========================================

export const resetPasswordSchema = z.object({
    token: z.string()
        .regex(
            /^[a-f0-9]{64}$/i,
            "Invalid reset token format"
        ),

    password: passwordSchema(
        "Password must be at least 8 characters"
    )
}).strict();

// ==========================================
// CHANGE PASSWORD SCHEMA
// ==========================================

export const changePasswordSchema = z.object({
    currentPassword: z.string()
        .min(1, "Current password is required")
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password cannot exceed 72 bytes"
        ),

    newPassword: passwordSchema(
        "New password must be at least 8 characters"
    )
}).strict().refine(
    (data) => data.currentPassword !== data.newPassword,
    {
        message: "New password must be different from current password",
        path: ["newPassword"]
    }
);
