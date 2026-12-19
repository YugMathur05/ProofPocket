
import {
    registerUser,
    loginUser,
    generatePasswordResetToken,
    resetUserPassword,
    changeUserPassword
} from "../services/auth.service.js";

import { sendPasswordResetEmail } from "../services/email.service.js";

import { generateCsrfToken } from "../utils/csrf.js";

import {
    authCookieOptions,
    csrfCookieOptions,
    clearAuthCookieOptions,
    clearCsrfCookieOptions
} from "../utils/cookieOptions.js";

// REGISTER
export const register = async (req, res, next) => {
    try {
        const user = await registerUser(req.body);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user
        });
    } catch (error) {
        next(error);
    }
};

// LOGIN
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const { token, user } = await loginUser({ email, password });

        res.cookie("token", token, authCookieOptions);

        const csrfToken = generateCsrfToken();
        res.cookie("csrfToken", csrfToken, csrfCookieOptions);

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: { user }
        });
    } catch (error) {
        next(error);
    }
};

// GET CURRENT USER
export const getMe = async (req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            message: "User profile fetched successfully",
            data: {
                user: {
                    id: req.user._id,
                    name: req.user.name,
                    email: req.user.email,
                    role: req.user.role,
                    organizationId: req.user.organizationId,
                    accountStatus: req.user.accountStatus
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

// LOGOUT
export const logout = async (req, res, next) => {
    try {
        res.clearCookie("token", clearAuthCookieOptions);
        res.clearCookie("csrfToken", clearCsrfCookieOptions);

        res.status(200).json({
            success: true,
            message: "Logout successful"
        });
    } catch (error) {
        next(error);
    }
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res, next) => {
    try {
        const token = await generatePasswordResetToken(req.body.email);

        if (token) {
            const baseUrl = process.env.CLIENT_URL.replace(/\/+$/, "");

            const resetUrl =
                `${baseUrl}/reset-password?token=${encodeURIComponent(token)}`;

            try {
                await sendPasswordResetEmail(req.body.email, resetUrl);
            } catch (emailError) {
                console.error(
                    "Password reset email could not be delivered:",
                    emailError.message
                );
            }
        }

        res.status(200).json({
            success: true,
            message: "If the account exists, password reset instructions will be sent."
        });
    } catch (error) {
        next(error);
    }
};

// RESET PASSWORD
export const resetPassword = async (req, res, next) => {
    try {
        await resetUserPassword(req.body.token, req.body.password);

        res.clearCookie("token", clearAuthCookieOptions);
        res.clearCookie("csrfToken", clearCsrfCookieOptions);

        res.status(200).json({
            success: true,
            message: "Password reset successful. Please login again."
        });
    } catch (error) {
        next(error);
    }
};

// CHANGE PASSWORD
export const changePassword = async (req, res, next) => {
    try {
        await changeUserPassword(
            req.user._id,
            req.body.currentPassword,
            req.body.newPassword
        );

        res.clearCookie("token", clearAuthCookieOptions);
        res.clearCookie("csrfToken", clearCsrfCookieOptions);

        res.status(200).json({
            success: true,
            message: "Password changed successfully. Please login again."
        });
    } catch (error) {
        next(error);
    }
};

// GET CSRF TOKEN
export const getCsrfToken = async (req, res, next) => {
    try {
        const csrfToken = generateCsrfToken();

        res.cookie("csrfToken", csrfToken, csrfCookieOptions);

        res.status(200).json({
            success: true,
            message: "CSRF token generated successfully",
            csrfToken
        });
    } catch (error) {
        next(error);
    }
};
