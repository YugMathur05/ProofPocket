
import { generateHandoverReport } from "../services/report.service.js";

export const downloadHandoverReportController = async (req, res, next) => {
    try {
        const pdfBuffer = await generateHandoverReport(
            req.params.id,
            req.user
        );

        res.setHeader("Content-Type", "application/pdf");

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="ProofPocket-Handover-${req.params.id}.pdf"`
        );

        res.setHeader("Content-Length", pdfBuffer.length);

        return res.status(200).send(pdfBuffer);

    } catch (error) {
        next(error);
    }
};
