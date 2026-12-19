import {
    uploadHandoverEvidence,
    getHandoverEvidence,
    verifyEvidenceIntegrity
} from "../services/evidence.service.js";

export const uploadEvidenceController = async (req, res, next) => {
    try {
        const evidence = await uploadHandoverEvidence(
            req.params.id,
            req.files,
            req.user
        );

        res.status(201).json({
            success: true,
            message: "Evidence uploaded successfully",
            results: evidence.length,
            data: { evidence }
        });

    } catch (error) {
        next(error);
    }
};

export const getEvidenceController = async (req, res, next) => {
    try {
        const evidence = await getHandoverEvidence(
            req.params.id,
            req.user
        );

        res.status(200).json({
            success: true,
            results: evidence.length,
            data: { evidence }
        });

    } catch (error) {
        next(error);
    }
};
export const verifyEvidenceController = async (req, res, next) => {
    try {
        const result = await verifyEvidenceIntegrity(
            req.params.id,
            req.params.evidenceId,
            req.user
        );

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        next(error);
    }
};