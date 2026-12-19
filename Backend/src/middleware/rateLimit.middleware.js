
import { rateLimit } from "express-rate-limit";

// ==========================================
// LOGIN RATE LIMITER
// ==========================================

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,

    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});

// ==========================================
// REGISTRATION RATE LIMITER
// ==========================================

export const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many registration attempts. Please try again after one hour."
    }
});

// ==========================================
// FORGOT PASSWORD RATE LIMITER
// ==========================================

export const forgotPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many password reset requests. Please try again after 15 minutes."
    }
});

// ==========================================
// RESET PASSWORD RATE LIMITER
// ==========================================

export const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many reset attempts. Please try again later."
    }
});

// ==========================================
// CHANGE PASSWORD RATE LIMITER
// ==========================================

export const changePasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many password change attempts. Please try again after 15 minutes."
    }
});
