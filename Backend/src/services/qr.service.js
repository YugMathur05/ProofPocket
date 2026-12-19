
import crypto from "node:crypto";
import QRCode from "qrcode";

import Handover from "../models/handover.model.js";
import QRToken from "../models/qrToken.model.js";

import { createAuditLog } from "./auditLog.service.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const checkHandoverAccess = async (handoverId, user) => {
    const handover = await Handover.findOne({
        _id: handoverId,
        organizationId: user.organizationId
    });

    if (!handover) {
        throw createError("Handover not found", 404);
    }

    const isAdmin = user.role === "org_admin";

    const isParticipant =
        handover.senderId.toString() === user._id.toString() ||
        handover.receiverId.toString() === user._id.toString();

    if (!isAdmin && !isParticipant) {
        throw createError("Access denied", 403);
    }

    return handover;
};

// GENERATE QR
export const generateHandoverQR = async (handoverId, user) => {
    if (user.role !== "org_admin") {
        throw createError(
            "Only organization admin can generate QR",
            403
        );
    }

    const handover = await checkHandoverAccess(handoverId, user);

    if (["rejected", "cancelled"].includes(handover.status)) {
        throw createError(
            "QR cannot be generated for this handover",
            400
        );
    }

    const token = crypto.randomBytes(32).toString("hex");

    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await QRToken.deleteMany({
        handoverId: handover._id,
        organizationId: handover.organizationId
    });

    const qrRecord = await QRToken.create({
        handoverId: handover._id,
        organizationId: handover.organizationId,
        tokenHash,
        createdBy: user._id,
        expiresAt
    });

    const qrCode = await QRCode.toDataURL(token, {
        errorCorrectionLevel: "H",
        width: 300,
        margin: 2
    });

    await createAuditLog({
        organizationId: handover.organizationId,
        performedBy: user._id,
        action: "QR_GENERATED",
        resourceType: "QRToken",
        resourceId: qrRecord._id,
        description: "New QR verification token generated for handover",
        changes: {
            before: null,
            after: {
                handoverId: handover._id,
                expiresAt,
                createdBy: user._id
            }
        }
    });

    return {
        handoverId: handover._id,
        qrCode,
        qrPayload: token,
        expiresAt,
        message: "QR code generated successfully"
    };
};

// VERIFY QR
export const verifyHandoverQR = async (
    handoverId,
    token,
    user
) => {
    const handover = await checkHandoverAccess(handoverId, user);

    if (["rejected", "cancelled"].includes(handover.status)) {
        throw createError(
            "This handover is no longer valid",
            400
        );
    }

    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
        throw createError("Invalid or expired QR code", 400);
    }

    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const verifiedAt = new Date();

    // Atomically consume the token.
    // Only one request can change usedAt from null to a date.
    const qrRecord = await QRToken.findOneAndUpdate(
        {
            handoverId: handover._id,
            organizationId: user.organizationId,
            tokenHash,
            expiresAt: { $gt: verifiedAt },
            usedAt: null
        },
        {
            $set: {
                usedAt: verifiedAt
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!qrRecord) {
        throw createError(
            "Invalid, expired, or already used QR code",
            400
        );
    }

    await handover.populate([
        { path: "assetId", select: "name assetCode condition status" },
        { path: "senderId", select: "name email" },
        { path: "receiverId", select: "name email" }
    ]);

    await createAuditLog({
        organizationId: handover.organizationId,
        performedBy: user._id,
        action: "QR_VERIFIED",
        resourceType: "QRToken",
        resourceId: qrRecord._id,
        description: "Handover QR token successfully verified",
        changes: {
            before: {
                verified: false,
                usedAt: null
            },
            after: {
                verified: true,
                usedAt: verifiedAt,
                handoverId: handover._id,
                verifiedAt
            }
        }
    });

    return {
        verified: true,

        handover: {
            id: handover._id,
            type: handover.type,
            status: handover.status,
            handoverCondition: handover.handoverCondition,
            requestedAt: handover.requestedAt,
            completedAt: handover.completedAt
        },

        asset: handover.assetId,
        sender: handover.senderId,
        receiver: handover.receiverId,

        expiresAt: qrRecord.expiresAt,
        usedAt: qrRecord.usedAt,

        message: "QR code verified successfully"
    };
};
