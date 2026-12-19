
import {
    createDispute,
    getOrganizationDisputes,
    getDisputeById,
    updateDisputeStatus
} from "../services/dispute.service.js";

export const createDisputeController = async (req, res, next) => {
    try {
        const dispute = await createDispute(req.body, req.user);

        res.status(201).json({
            success: true,
            message: "Dispute created successfully",
            data: { dispute }
        });
    } catch (error) {
        next(error);
    }
};

export const getOrganizationDisputesController = async (req, res, next) => {
    try {
        const disputes = await getOrganizationDisputes(
            req.user,
            req.query
        );

        res.status(200).json({
            success: true,
            results: disputes.length,
            data: { disputes }
        });
    } catch (error) {
        next(error);
    }
};

export const getDisputeController = async (req, res, next) => {
    try {
        const dispute = await getDisputeById(
            req.params.id,
            req.user
        );

        res.status(200).json({
            success: true,
            data: { dispute }
        });
    } catch (error) {
        next(error);
    }
};

export const updateDisputeStatusController = async (req, res, next) => {
    try {
        const dispute = await updateDisputeStatus(
            req.params.id,
            req.body,
            req.user
        );

        res.status(200).json({
            success: true,
            message: "Dispute status updated successfully",
            data: { dispute }
        });
    } catch (error) {
        next(error);
    }
};
