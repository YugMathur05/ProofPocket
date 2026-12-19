
import mongoose from "mongoose";

import Dispute from "../models/dispute.model.js";
import Handover from "../models/handover.model.js";
import Evidence from "../models/evidence.model.js";
import User from "../models/user.model.js";

import { createNotification } from "./notification.service.js";
import { createAuditLog } from "./auditLog.service.js";

// ==========================================
// COMMON HELPERS
// ==========================================

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Populate dispute details.
const getDisputeDetails = (query) => {
    return query
        .populate("raisedBy", "name email role")
        .populate("againstUser", "name email role")
        .populate("reviewedBy", "name email")
        .populate("handoverId", "type status assetId senderId receiverId")
        .populate("evidenceIds", "fileName mimeType secureUrl sha256");
};

// Notifications should not break the main dispute operation.
const sendNotifications = async (notifications) => {
    if (!notifications.length) return;

    const results = await Promise.allSettled(
        notifications.map((notification) =>
            createNotification(notification)
        )
    );

    results.forEach((result) => {
        if (result.status === "fulfilled") {
            console.log(
                "Dispute notification created:",
                result.value._id
            );
        } else {
            console.error(
                "Dispute notification failed:",
                result.reason?.message
            );
        }
    });
};

const buildDisputeNotification = ({
    organizationId,
    recipient,
    type,
    title,
    message,
    disputeId
}) => ({
    organizationId,
    recipient,
    type,
    title,
    message,
    relatedResourceType: "Dispute",
    relatedResourceId: disputeId
});

// ==========================================
// DISPUTE ACCESS
// ==========================================

const checkDisputeAccess = async (disputeId, user) => {
    if (!mongoose.isValidObjectId(disputeId)) {
        throw createError("Invalid dispute ID", 400);
    }

    const dispute = await Dispute.findOne({
        _id: disputeId,
        organizationId: user.organizationId
    });

    if (!dispute) {
        throw createError("Dispute not found", 404);
    }

    const isAdmin = user.role === "org_admin";

    const isInvolved =
        dispute.raisedBy.toString() === user._id.toString() ||
        dispute.againstUser.toString() === user._id.toString();

    if (!isAdmin && !isInvolved) {
        throw createError("Access denied", 403);
    }

    return dispute;
};

// ==========================================
// CREATE DISPUTE
// ==========================================

export const createDispute = async (data, user) => {
    const handover = await Handover.findOne({
        _id: data.handoverId,
        organizationId: user.organizationId
    });

    if (!handover) {
        throw createError("Handover not found", 404);
    }

    if (["rejected", "cancelled"].includes(handover.status)) {
        throw createError(
            "Dispute cannot be raised for a rejected or cancelled handover",
            400
        );
    }

    const isAdmin = user.role === "org_admin";

    const isParticipant =
        handover.senderId.toString() === user._id.toString() ||
        handover.receiverId.toString() === user._id.toString();

    if (!isAdmin && !isParticipant) {
        throw createError(
            "You are not involved in this handover",
            403
        );
    }

    let againstUserId = data.againstUserId;

    if (againstUserId) {
        const isHandoverParticipant =
            handover.senderId.toString() === againstUserId ||
            handover.receiverId.toString() === againstUserId;

        if (!isHandoverParticipant) {
            throw createError(
                "The selected user is not a handover participant",
                400
            );
        }

        if (againstUserId === user._id.toString()) {
            throw createError(
                "You cannot raise a dispute against yourself",
                400
            );
        }
    } else {
        if (!isParticipant) {
            throw createError(
                "Admin must specify the user this dispute is against",
                400
            );
        }

        againstUserId =
            handover.senderId.toString() === user._id.toString()
                ? handover.receiverId.toString()
                : handover.senderId.toString();
    }

    const otherUser = await User.findOne({
        _id: againstUserId,
        organizationId: user.organizationId,
        accountStatus: "active"
    });

    if (!otherUser) {
        throw createError(
            "Selected user not found or inactive",
            404
        );
    }

    // Validate evidence records.
    const evidenceIds = data.evidenceIds || [];

    if (evidenceIds.length > 0) {
        const validEvidenceCount = await Evidence.countDocuments({
            _id: { $in: evidenceIds },
            handoverId: handover._id,
            organizationId: user.organizationId
        });

        if (validEvidenceCount !== evidenceIds.length) {
            throw createError(
                "One or more evidence records are invalid for this handover",
                400
            );
        }
    }

    const dispute = await Dispute.create({
        handoverId: handover._id,
        organizationId: user.organizationId,
        raisedBy: user._id,
        againstUser: againstUserId,
        category: data.category,
        description: data.description,
        evidenceIds
    });

    // AUDIT LOG: DISPUTE CREATED
    await createAuditLog({
        organizationId: user.organizationId,
        performedBy: user._id,
        action: "DISPUTE_CREATED",
        resourceType: "Dispute",
        resourceId: dispute._id,
        description: `${dispute.category} dispute was created for handover ${handover._id}`,
        changes: {
            before: null,
            after: {
                handoverId: dispute.handoverId,
                raisedBy: dispute.raisedBy,
                againstUser: dispute.againstUser,
                category: dispute.category,
                status: dispute.status,
                evidenceIds: dispute.evidenceIds
            }
        }
    });

    // Notify active organization admins, excluding the creator.
    const admins = await User.find({
        organizationId: user.organizationId,
        role: "org_admin",
        accountStatus: "active",
        _id: { $ne: user._id }
    }).select("_id");

    const notifications = admins.map((admin) =>
        buildDisputeNotification({
            organizationId: user.organizationId,
            recipient: admin._id,
            type: "DISPUTE_CREATED",
            title: "New dispute raised",
            message: `A new ${dispute.category} dispute has been raised and requires review.`,
            disputeId: dispute._id
        })
    );

    await sendNotifications(notifications);

    return getDisputeDetails(
        Dispute.findById(dispute._id)
    );
};

// ==========================================
// GET ORGANIZATION DISPUTES
// ==========================================

export const getOrganizationDisputes = async (user, filters = {}) => {
    const query = {
        organizationId: user.organizationId
    };

    if (user.role !== "org_admin") {
        query.$or = [
            { raisedBy: user._id },
            { againstUser: user._id }
        ];
    }

    if (filters.status) {
        query.status = filters.status;
    }

    if (filters.category) {
        query.category = filters.category;
    }

    const disputes = await getDisputeDetails(
        Dispute.find(query).sort({ createdAt: -1 })
    );

    return disputes;
};

// ==========================================
// GET SINGLE DISPUTE
// ==========================================

export const getDisputeById = async (disputeId, user) => {
    const dispute = await checkDisputeAccess(disputeId, user);

    return getDisputeDetails(
        Dispute.findById(dispute._id)
    );
};

// ==========================================
// ADMIN UPDATES DISPUTE STATUS
// ==========================================

export const updateDisputeStatus = async (disputeId, data, user) => {
    const dispute = await checkDisputeAccess(disputeId, user);

    if (user.role !== "org_admin") {
        throw createError(
            "Only organization admin can review disputes",
            403
        );
    }

    if (["resolved", "rejected"].includes(dispute.status)) {
        throw createError(
            "This dispute has already been closed",
            400
        );
    }

    const previousStatus = dispute.status;

    dispute.status = data.status;
    dispute.reviewedBy = user._id;

    if (["resolved", "rejected"].includes(data.status)) {
        dispute.resolution = data.resolution;
        dispute.resolvedAt = new Date();
    }

    await dispute.save();

    // AUDIT LOG: DISPUTE STATUS UPDATED
    await createAuditLog({
        organizationId: dispute.organizationId,
        performedBy: user._id,
        action: "DISPUTE_STATUS_UPDATED",
        resourceType: "Dispute",
        resourceId: dispute._id,
        description: `Dispute status changed from ${previousStatus} to ${dispute.status}`,
        changes: {
            before: {
                status: previousStatus
            },
            after: {
                status: dispute.status,
                resolution: dispute.resolution || null,
                reviewedBy: dispute.reviewedBy,
                resolvedAt: dispute.resolvedAt || null
            }
        }
    });

    // Notify the person who raised the dispute when it is closed.
    if (
        ["resolved", "rejected"].includes(data.status) &&
        previousStatus !== data.status &&
        dispute.raisedBy.toString() !== user._id.toString()
    ) {
        const isResolved = data.status === "resolved";

        await sendNotifications([
            buildDisputeNotification({
                organizationId: dispute.organizationId,
                recipient: dispute.raisedBy,
                type: isResolved
                    ? "DISPUTE_RESOLVED"
                    : "DISPUTE_REJECTED",
                title: isResolved
                    ? "Dispute resolved"
                    : "Dispute rejected",
                message: isResolved
                    ? "Your dispute has been reviewed and resolved by the organization admin."
                    : "Your dispute has been reviewed and rejected by the organization admin.",
                disputeId: dispute._id
            })
        ]);
    }

    return getDisputeDetails(
        Dispute.findById(dispute._id)
    );
};
