
import {
    generateHandoverQR,
    verifyHandoverQR
} from "../services/qr.service.js";

// Generate QR Controller
export const generateHandoverQRController = async (
    req,
    res,
    next
) => {
    try {
        const result = await generateHandoverQR(
            req.params.id,
            req.user
        );

        res.status(201).json({
            success: true,
            data: result
        });

    } catch (error) {
        next(error);
    }
};

// Verify QR Controller
export const verifyHandoverQRController = async (
    req,
    res,
    next
) => {
    try {
        const result = await verifyHandoverQR(
            req.params.id,
            req.body.token,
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
