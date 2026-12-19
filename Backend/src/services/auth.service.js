
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/user.model.js";
import Organization from "../models/organization.model.js";

// ==========================================
// COMMON ERROR HELPER
// ==========================================

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// ==========================================
// REGISTER ADMIN + NEW ORGANIZATION
// ==========================================

export const registerUser = async ({
    name,
    email,
    password,
    organizationName,
    organizationEmail
}) => {
    const normalizedEmail = email.toLowerCase().trim();

    const normalizedOrganizationEmail =
        organizationEmail.toLowerCase().trim();

    // Check duplicate user email
    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        throw createError("Email already registered", 409);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    let user;

    try {
        // Create organization administrator
        user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "org_admin",
            organizationId: null
        });

        // Every new registration gets a separate organization
        const organization = await Organization.create({
            name: organizationName.trim(),
            email: normalizedOrganizationEmail,
            createdBy: user._id,
            status: "active"
        });

        // Link administrator to organization
        user.organizationId = organization._id;
        await user.save();

        return {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            organizationId: organization._id,
            organization: {
                id: organization._id,
                name: organization.name,
                email: organization.email
            }
        };

    } catch (error) {
        // Rollback partially created records
        if (user?._id) {
            await Organization.deleteOne({
                createdBy: user._id
            });

            await User.deleteOne({
                _id: user._id
            });
        }

        if (error.code === 11000) {
            throw createError("Email already registered", 409);
        }

        throw error;
    }
};

// ==========================================
// LOGIN USER
// ==========================================

export const loginUser = async ({ email, password }) => {
    const user = await User.findOne({
        email: email.toLowerCase().trim()
    }).select("+password");

    if (!user) {
        throw createError("Invalid email or password", 401);
    }

    if (user.accountStatus !== "active") {
        throw createError("Your account is not active", 403);
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        throw createError("Invalid email or password", 401);
    }

    const token = jwt.sign(
        {
            userId: user._id,
            role: user.role,
            tokenVersion: user.tokenVersion ?? 0
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );

    return {
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            organizationId: user.organizationId
        }
    };
};

// ==========================================
// GENERATE PASSWORD RESET TOKEN
// ==========================================

export const generatePasswordResetToken = async (email) => {
    const user = await User.findOne({
        email: email.toLowerCase().trim()
    });

    if (!user) {
        return null;
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    user.resetPasswordToken = hashedToken;

    user.resetPasswordExpires = new Date(
        Date.now() + 15 * 60 * 1000
    );

    await user.save();

    return resetToken;
};

// ==========================================
// RESET USER PASSWORD
// ==========================================

export const resetUserPassword = async (token, newPassword) => {
    const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: {
            $gt: Date.now()
        }
    });

    if (!user) {
        throw createError("Invalid or expired reset token", 400);
    }

    user.password = await bcrypt.hash(newPassword, 12);

    user.tokenVersion = (user.tokenVersion ?? 0) + 1;

    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    return true;
};

// ==========================================
// CHANGE USER PASSWORD
// ==========================================

export const changeUserPassword = async (
    userId,
    currentPassword,
    newPassword
) => {
    const user = await User.findById(userId).select("+password");

    if (!user) {
        throw createError("User not found", 404);
    }

    const isMatch = await bcrypt.compare(
        currentPassword,
        user.password
    );

    if (!isMatch) {
        throw createError(
            "Current password is incorrect",
            400
        );
    }

    user.password = await bcrypt.hash(newPassword, 12);

    user.tokenVersion = (user.tokenVersion ?? 0) + 1;

    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    return true;
};