
import {
    createHandover,
    getOrganizationHandovers,
    getHandoverById,
    confirmHandover,
    rejectHandover,
    cancelHandover,
    inspectReturn
} from "../services/handover.service.js";

// Check whether the logged-in user is a handover participant.
const isHandoverParticipant = (handover, userId) => {
    const senderId = handover.senderId?._id || handover.senderId;
    const receiverId = handover.receiverId?._id || handover.receiverId;

    return (
        String(senderId) === String(userId) ||
        String(receiverId) === String(userId)
    );
};

// ==========================================
// CREATE HANDOVER
// ==========================================

export const createHandoverController = async (req, res, next) => {
    try {
        const handover = await createHandover(req.body, req.user._id);

        res.status(201).json({
            success: true,
            message: "Handover request created successfully",
            data: { handover }
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// GET HANDOVERS
// Admin: All organization handovers
// Employee: Only personal handovers
// ==========================================

export const getOrganizationHandoversController = async (req, res, next) => {
    try {
        if (!["org_admin", "employee"].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to view handovers"
            });
        }

        let handovers = await getOrganizationHandovers(req.user._id);

        if (req.user.role === "employee") {
            handovers = handovers.filter((handover) =>
                isHandoverParticipant(handover, req.user._id)
            );
        }

        res.status(200).json({
            success: true,
            results: handovers.length,
            data: { handovers }
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// GET SINGLE HANDOVER
// ==========================================

export const getHandoverController = async (req, res, next) => {
    try {
        const handover = await getHandoverById(
            req.params.id,
            req.user._id
        );

        if (
            req.user.role !== "org_admin" &&
            !isHandoverParticipant(handover, req.user._id)
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this handover"
            });
        }

        res.status(200).json({
            success: true,
            data: { handover }
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// CONFIRM HANDOVER
// ==========================================

export const confirmHandoverController = async (req, res, next) => {
    try {
        const handover = await confirmHandover(
            req.params.id,
            req.user._id
        );

        res.status(200).json({
            success: true,
            message: "Handover confirmation recorded successfully",
            data: { handover }
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// REJECT HANDOVER
// ==========================================

export const rejectHandoverController = async (req, res, next) => {
    try {
        const handover = await rejectHandover(
            req.params.id,
            req.user._id,
            req.body.reason
        );

        res.status(200).json({
            success: true,
            message: "Handover rejected successfully",
            data: { handover }
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// CANCEL HANDOVER
// ==========================================

export const cancelHandoverController = async (req, res, next) => {
    try {
        const handover = await cancelHandover(
            req.params.id,
            req.user._id
        );

        res.status(200).json({
            success: true,
            message: "Handover cancelled successfully",
            data: { handover }
        });
    } catch (error) {
        next(error);
    }
};

// ==========================================
// INSPECT RETURN - ADMIN ONLY
// ==========================================

export const inspectReturnController = async (req, res, next) => {
    try {
        const handover = await inspectReturn(
            req.params.id,
            req.user._id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Return inspection recorded successfully",
            data: { handover }
        });
    } catch (error) {
        next(error);
    }
};
