
import mongoose from "mongoose";

import Handover from "../models/handover.model.js";
import Asset from "../models/asset.model.js";
import User from "../models/user.model.js";

import { createAuditLog } from "./auditLog.service.js";
import { createNotification } from "./notification.service.js";

// ==========================================
// COMMON HELPERS
// ==========================================

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Send notifications without interrupting the main operation.
const sendNotifications = async (notifications) => {
    if (!notifications.length) {
        console.log("No notification recipients found.");
        return;
    }

    console.log("Notifications to create:", notifications);

    const results = await Promise.allSettled(
        notifications.map((notification) =>
            createNotification(notification)
        )
    );

    results.forEach((result, index) => {
        if (result.status === "fulfilled") {
            console.log(
                "Notification created successfully:",
                result.value._id
            );
        } else {
            console.error(
                `Notification ${index + 1} creation failed:`,
                result.reason
            );
        }
    });
};

const buildNotification = ({
    organizationId,
    recipient,
    type,
    title,
    message,
    handoverId
}) => ({
    organizationId,
    recipient,
    type,
    title,
    message,
    relatedResourceType: "Handover",
    relatedResourceId: handoverId
});

// ==========================================
// CREATE HANDOVER
// ==========================================

export const createHandover = async (data, userId) => {
    const requester = await User.findById(userId);

    if (!requester || !requester.organizationId) {
        throw createError("Organization not found", 404);
    }

    const organizationId = requester.organizationId;

    if (!["assignment", "transfer", "return"].includes(data.type)) {
        throw createError("Invalid handover type", 400);
    }

    const asset = await Asset.findOne({
        _id: data.assetId,
        organizationId
    });

    if (!asset) {
        throw createError("Asset not found", 404);
    }

    if (["maintenance", "retired"].includes(asset.status)) {
        throw createError("Asset is not eligible for handover", 400);
    }

    const [sender, receiver] = await Promise.all([
        User.findOne({
            _id: data.senderId,
            organizationId,
            accountStatus: "active"
        }),
        User.findOne({
            _id: data.receiverId,
            organizationId,
            accountStatus: "active"
        })
    ]);

    if (!sender || !receiver) {
        throw createError(
            "Sender or receiver is not an active organization member",
            400
        );
    }

    if (sender._id.equals(receiver._id)) {
        throw createError(
            "Sender and receiver must be different",
            400
        );
    }

    const pendingHandover = await Handover.exists({
        assetId: asset._id,
        organizationId,
        status: "pending"
    });

    if (pendingHandover) {
        throw createError(
            "This asset already has a pending handover",
            409
        );
    }

    // ASSIGNMENT
    if (data.type === "assignment") {
        if (requester.role !== "org_admin") {
            throw createError(
                "Only admins can initiate assignments",
                403
            );
        }

        if (asset.status !== "available") {
            throw createError(
                "Asset is not available for assignment",
                400
            );
        }

        if (!sender._id.equals(requester._id)) {
            throw createError(
                "Admin must be the sender for assignment",
                403
            );
        }

        if (receiver.role !== "employee") {
            throw createError(
                "Assignment receiver must be an employee",
                400
            );
        }
    }

    // TRANSFER
    if (data.type === "transfer") {
        if (requester.role !== "org_admin") {
            throw createError(
                "Only admins can initiate transfers",
                403
            );
        }

        if (asset.status !== "assigned") {
            throw createError(
                "Asset is not currently assigned",
                400
            );
        }

        const lastCompleted = await Handover.findOne({
            assetId: asset._id,
            organizationId,
            status: "completed"
        }).sort({ completedAt: -1 });

        if (
            !lastCompleted ||
            !lastCompleted.receiverId.equals(sender._id)
        ) {
            throw createError(
                "Sender is not the current asset holder",
                403
            );
        }

        if (receiver.role !== "employee") {
            throw createError(
                "Transfer receiver must be an employee",
                400
            );
        }
    }

    // RETURN
    if (data.type === "return") {
        if (requester.role !== "employee") {
            throw createError(
                "Only employees can initiate asset returns",
                403
            );
        }

        if (!requester._id.equals(sender._id)) {
            throw createError(
                "You must be the current asset holder",
                403
            );
        }

        if (asset.status !== "assigned") {
            throw createError(
                "Asset is not currently assigned",
                400
            );
        }

        const lastCompleted = await Handover.findOne({
            assetId: asset._id,
            organizationId,
            status: "completed"
        }).sort({ completedAt: -1 });

        if (
            !lastCompleted ||
            !lastCompleted.receiverId.equals(sender._id)
        ) {
            throw createError(
                "You are not the current asset holder",
                403
            );
        }

        if (receiver.role !== "org_admin") {
            throw createError(
                "Return receiver must be an organization admin",
                400
            );
        }
    }

    // CREATE HANDOVER
    const handover = await Handover.create({
        ...data,
        handoverCondition: data.handoverCondition || asset.condition,
        organizationId,
        requestedBy: requester._id
    });

    // AUDIT LOG
    await createAuditLog({
        organizationId,
        performedBy: requester._id,
        action: "HANDOVER_CREATED",
        resourceType: "Handover",
        resourceId: handover._id,
        description: `${handover.type} handover was created for asset ${asset.assetCode}`,
        changes: {
            before: null,
            after: {
                assetId: asset._id,
                type: handover.type,
                senderId: handover.senderId,
                receiverId: handover.receiverId,
                status: handover.status,
                handoverCondition: handover.handoverCondition
            }
        }
    });

    // NOTIFICATION: HANDOVER CREATED
    const recipients = [sender._id, receiver._id].filter(
        (participantId) => !participantId.equals(requester._id)
    );

    const notifications = recipients.map((recipient) =>
        buildNotification({
            organizationId,
            recipient,
            type: "HANDOVER_CREATED",
            title: "New handover request",
            message: `A ${handover.type} handover request has been created for asset ${asset.name}.`,
            handoverId: handover._id
        })
    );

    await sendNotifications(notifications);

    return handover;
};

// ==========================================
// GET ALL HANDOVERS
// ==========================================

export const getOrganizationHandovers = async (userId) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        throw createError("Organization not found", 404);
    }

    return await Handover.find({
        organizationId: user.organizationId
    })
        .populate(
            "assetId",
            "name assetCode category condition status"
        )
        .populate("senderId", "name email")
        .populate("receiverId", "name email")
        .populate("inspectedBy", "name email")
        .sort({ createdAt: -1 });
};

// ==========================================
// GET SINGLE HANDOVER
// ==========================================

export const getHandoverById = async (handoverId, userId) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        throw createError("Organization not found", 404);
    }

    if (!mongoose.isValidObjectId(handoverId)) {
        throw createError("Invalid handover ID", 400);
    }

    const handover = await Handover.findOne({
        _id: handoverId,
        organizationId: user.organizationId
    })
        .populate("assetId", "name assetCode category condition status")
        .populate("senderId", "name email")
        .populate("receiverId", "name email")
        .populate("inspectedBy", "name email");

    if (!handover) {
        throw createError("Handover not found", 404);
    }

    return handover;
};

// ==========================================
// CONFIRM HANDOVER
// ==========================================

export const confirmHandover = async (handoverId, userId) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        throw createError("Organization not found", 404);
    }

    const handover = await Handover.findOne({
        _id: handoverId,
        organizationId: user.organizationId,
        status: "pending"
    });

    if (!handover) {
        throw createError("Pending handover not found", 404);
    }

    let confirmationPath;

    if (handover.senderId.equals(user._id)) {
        confirmationPath = "senderConfirmation";
    } else if (handover.receiverId.equals(user._id)) {
        confirmationPath = "receiverConfirmation";
    } else {
        throw createError(
            "You are not a participant in this handover",
            403
        );
    }

    if (handover[confirmationPath].confirmed) {
        throw createError(
            "You have already confirmed this handover",
            409
        );
    }

    const now = new Date();

    const updated = await Handover.findOneAndUpdate(
        {
            _id: handover._id,
            organizationId: user.organizationId,
            status: "pending",
            [`${confirmationPath}.confirmed`]: false
        },
        {
            $set: {
                [`${confirmationPath}.confirmed`]: true,
                [`${confirmationPath}.confirmedAt`]: now
            }
        },
        { new: true }
    );

    if (!updated) {
        throw createError(
            "Confirmation could not be recorded",
            409
        );
    }

    await createAuditLog({
        organizationId: user.organizationId,
        performedBy: user._id,
        action: "HANDOVER_CONFIRMED",
        resourceType: "Handover",
        resourceId: updated._id,
        description: `${confirmationPath === "senderConfirmation" ? "Sender" : "Receiver"} confirmed the handover`,
        changes: {
            before: { confirmation: false },
            after: {
                confirmation: true,
                confirmedAt: now
            }
        }
    });

    // NOTIFICATION: OTHER PARTICIPANT
    const otherParticipantId = handover.senderId.equals(user._id)
        ? handover.receiverId
        : handover.senderId;

    await sendNotifications([
        buildNotification({
            organizationId: user.organizationId,
            recipient: otherParticipantId,
            type: "HANDOVER_CONFIRMED",
            title: "Handover confirmation received",
            message: `${user.name} has confirmed the handover.`,
            handoverId: updated._id
        })
    ]);

    const bothConfirmed =
        updated.senderConfirmation.confirmed &&
        updated.receiverConfirmation.confirmed;

    if (!bothConfirmed) {
        return updated;
    }

    // RETURN: WAIT FOR INSPECTION
    if (updated.type === "return") {
        const returnReady = await Handover.findOneAndUpdate(
            {
                _id: updated._id,
                status: "pending",
                "senderConfirmation.confirmed": true,
                "receiverConfirmation.confirmed": true,
                inspectionStatus: null
            },
            {
                $set: { inspectionStatus: "pending" }
            },
            { new: true }
        );

        return returnReady || await Handover.findById(updated._id);
    }

    // ASSIGNMENT / TRANSFER COMPLETION
    const completed = await Handover.findOneAndUpdate(
        {
            _id: updated._id,
            status: "pending",
            "senderConfirmation.confirmed": true,
            "receiverConfirmation.confirmed": true
        },
        {
            $set: {
                status: "completed",
                completedAt: now
            }
        },
        { new: true }
    );

    if (completed) {
        const asset = await Asset.findOneAndUpdate(
            {
                _id: completed.assetId,
                organizationId: completed.organizationId
            },
            {
                $set: {
                    status: "assigned",
                    condition: completed.handoverCondition
                }
            },
            { new: true }
        );

        if (!asset) {
            throw createError("Asset status update failed", 409);
        }

        await createAuditLog({
            organizationId: completed.organizationId,
            performedBy: user._id,
            action: "HANDOVER_COMPLETED",
            resourceType: "Handover",
            resourceId: completed._id,
            description: `${completed.type} handover completed after both participants confirmed`,
            changes: {
                before: { status: "pending" },
                after: {
                    status: "completed",
                    completedAt: completed.completedAt
                }
            }
        });

        await sendNotifications([
            buildNotification({
                organizationId: completed.organizationId,
                recipient: completed.senderId,
                type: "HANDOVER_COMPLETED",
                title: "Handover completed",
                message: "Both participants confirmed the handover successfully.",
                handoverId: completed._id
            }),
            buildNotification({
                organizationId: completed.organizationId,
                recipient: completed.receiverId,
                type: "HANDOVER_COMPLETED",
                title: "Handover completed",
                message: "Both participants confirmed the handover successfully.",
                handoverId: completed._id
            })
        ]);
    }

    return await Handover.findById(handover._id);
};

// ==========================================
// REJECT HANDOVER
// ==========================================

export const rejectHandover = async (handoverId, userId, reason) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        throw createError("Organization not found", 404);
    }

    const rejected = await Handover.findOneAndUpdate(
        {
            _id: handoverId,
            organizationId: user.organizationId,
            receiverId: user._id,
            status: "pending"
        },
        {
            $set: {
                status: "rejected",
                rejectionReason: reason || null
            }
        },
        { new: true }
    );

    if (!rejected) {
        throw createError(
            "Pending handover not found or cannot be rejected",
            404
        );
    }

    await createAuditLog({
        organizationId: user.organizationId,
        performedBy: user._id,
        action: "HANDOVER_REJECTED",
        resourceType: "Handover",
        resourceId: rejected._id,
        description: "Handover request was rejected by the receiver",
        changes: {
            before: { status: "pending" },
            after: {
                status: "rejected",
                rejectionReason: rejected.rejectionReason
            }
        }
    });

    await sendNotifications([
        buildNotification({
            organizationId: user.organizationId,
            recipient: rejected.requestedBy,
            type: "HANDOVER_REJECTED",
            title: "Handover request rejected",
            message: reason
                ? `Your handover request was rejected. Reason: ${reason}`
                : "Your handover request was rejected by the receiver.",
            handoverId: rejected._id
        })
    ]);

    return rejected;
};

// ==========================================
// CANCEL HANDOVER
// ==========================================

export const cancelHandover = async (handoverId, userId) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        throw createError("Organization not found", 404);
    }

    const filter = {
        _id: handoverId,
        organizationId: user.organizationId,
        status: "pending"
    };

    if (user.role !== "org_admin") {
        filter.requestedBy = user._id;
    }

    const cancelled = await Handover.findOneAndUpdate(
        filter,
        { $set: { status: "cancelled" } },
        { new: true }
    );

    if (!cancelled) {
        throw createError(
            "Pending handover not found or cannot be cancelled",
            404
        );
    }

    await createAuditLog({
        organizationId: user.organizationId,
        performedBy: user._id,
        action: "HANDOVER_CANCELLED",
        resourceType: "Handover",
        resourceId: cancelled._id,
        description: "Handover request was cancelled",
        changes: {
            before: { status: "pending" },
            after: { status: "cancelled" }
        }
    });

    const recipients = [
        cancelled.senderId,
        cancelled.receiverId
    ].filter(
        (participantId) => !participantId.equals(user._id)
    );

    await sendNotifications(
        recipients.map((recipient) =>
            buildNotification({
                organizationId: user.organizationId,
                recipient,
                type: "HANDOVER_CANCELLED",
                title: "Handover request cancelled",
                message: "A pending handover request has been cancelled.",
                handoverId: cancelled._id
            })
        )
    );

    return cancelled;
};

// ==========================================
// INSPECT RETURN
// ==========================================

export const inspectReturn = async (handoverId, userId, data) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        throw createError("Organization not found", 404);
    }

    if (user.role !== "org_admin") {
        throw createError(
            "Only organization admins can inspect returns",
            403
        );
    }

    if (!mongoose.isValidObjectId(handoverId)) {
        throw createError("Invalid handover ID", 400);
    }

    const handover = await Handover.findOne({
        _id: handoverId,
        organizationId: user.organizationId,
        type: "return",
        status: "pending"
    });

    if (!handover) {
        throw createError(
            "Pending return request not found",
            404
        );
    }

    if (
        !handover.senderConfirmation.confirmed ||
        !handover.receiverConfirmation.confirmed
    ) {
        throw createError(
            "Both participants must confirm before inspection",
            400
        );
    }

    if (!["pending", "failed"].includes(handover.inspectionStatus)) {
        throw createError(
            "Return is not ready for inspection",
            409
        );
    }

    const updated = await Handover.findOneAndUpdate(
        {
            _id: handover._id,
            organizationId: user.organizationId,
            type: "return",
            status: "pending",
            "senderConfirmation.confirmed": true,
            "receiverConfirmation.confirmed": true,
            inspectionStatus: { $in: ["pending", "failed"] }
        },
        {
            $set: {
                returnCondition: data.returnCondition,
                inspectionStatus: data.inspectionStatus,
                inspectionNotes: data.inspectionNotes || null,
                inspectedBy: user._id,
                inspectedAt: new Date()
            }
        },
        { new: true }
    );

    if (!updated) {
        throw createError(
            "Return inspection could not be recorded",
            409
        );
    }

    await createAuditLog({
        organizationId: user.organizationId,
        performedBy: user._id,
        action: "RETURN_INSPECTED",
        resourceType: "Handover",
        resourceId: updated._id,
        description: `Return inspection ${data.inspectionStatus}`,
        changes: {
            before: {
                inspectionStatus: handover.inspectionStatus
            },
            after: {
                returnCondition: updated.returnCondition,
                inspectionStatus: updated.inspectionStatus,
                inspectionNotes: updated.inspectionNotes,
                inspectedAt: updated.inspectedAt
            }
        }
    });

    // FAILED INSPECTION
    if (data.inspectionStatus === "failed") {
        await sendNotifications([
            buildNotification({
                organizationId: updated.organizationId,
                recipient: updated.senderId,
                type: "RETURN_INSPECTED",
                title: "Return inspection failed",
                message: data.inspectionNotes
                    ? `Your returned asset did not pass inspection: ${data.inspectionNotes}`
                    : "Your returned asset did not pass inspection. Please contact the administrator.",
                handoverId: updated._id
            })
        ]);

        return updated;
    }

    // PASSED INSPECTION
    const completed = await Handover.findOneAndUpdate(
        {
            _id: updated._id,
            organizationId: user.organizationId,
            status: "pending",
            inspectionStatus: "passed"
        },
        {
            $set: {
                status: "completed",
                completedAt: new Date()
            }
        },
        { new: true }
    );

    if (!completed) {
        throw createError("Return completion failed", 409);
    }

    const asset = await Asset.findOneAndUpdate(
        {
            _id: completed.assetId,
            organizationId: completed.organizationId,
            status: "assigned"
        },
        {
            $set: {
                status: "available",
                condition: completed.returnCondition
            }
        },
        { new: true }
    );

    if (!asset) {
        throw createError("Asset status update failed", 409);
    }

    await createAuditLog({
        organizationId: completed.organizationId,
        performedBy: user._id,
        action: "HANDOVER_COMPLETED",
        resourceType: "Handover",
        resourceId: completed._id,
        description: "Asset return completed after successful inspection",
        changes: {
            before: {
                status: "pending",
                assetStatus: "assigned"
            },
            after: {
                status: "completed",
                assetStatus: "available",
                returnCondition: completed.returnCondition,
                completedAt: completed.completedAt
            }
        }
    });

    await sendNotifications([
        buildNotification({
            organizationId: completed.organizationId,
            recipient: completed.senderId,
            type: "RETURN_INSPECTED",
            title: "Asset return approved",
            message: "Your returned asset passed inspection and is now available.",
            handoverId: completed._id
        }),
        buildNotification({
            organizationId: completed.organizationId,
            recipient: completed.receiverId,
            type: "RETURN_INSPECTED",
            title: "Asset return completed",
            message: "The returned asset passed inspection and is now available.",
            handoverId: completed._id
        })
    ]);

    return completed;
};
