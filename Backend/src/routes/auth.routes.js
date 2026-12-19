
import express from "express";

import {
    register,
    login,
    getMe,
    logout,
    forgotPassword,
    resetPassword,
    changePassword,
    getCsrfToken
} from "../controllers/auth.controller.js";

import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
    loginLimiter,
    registerLimiter,
    forgotPasswordLimiter,
    resetPasswordLimiter,
    changePasswordLimiter
} from "../middleware/rateLimit.middleware.js";

import {
    registerSchema,
    loginSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
    changePasswordSchema
} from "../validators/auth.validator.js";

const router = express.Router();

// ==========================================
// CSRF TOKEN GENERATION
// ==========================================

router.get("/csrf", getCsrfToken);

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

router.post(
    "/register",
    registerLimiter,
    validate(registerSchema),
    register
);

router.post(
    "/login",
    loginLimiter,
    validate(loginSchema),
    login
);

router.get(
    "/me",
    protect,
    getMe
);

router.post(
    "/logout",
    logout
);

// ==========================================
// PASSWORD MANAGEMENT
// ==========================================

router.post(
    "/forgot-password",
    forgotPasswordLimiter,
    validate(forgotPasswordSchema),
    forgotPassword
);

router.post(
    "/reset-password",
    resetPasswordLimiter,
    validate(resetPasswordSchema),
    resetPassword
);

router.put(
    "/change-password",
    protect,
    changePasswordLimiter,
    validate(changePasswordSchema),
    changePassword
);

export default router;
