
import { getAuditLogsSchema } from "../validators/auditLog.validator.js";
import { getOrganizationAuditLogs } from "../services/auditLog.service.js";

export const getAuditLogsController = async (req, res, next) => {
    try {
        const validation = getAuditLogsSchema.safeParse(req.query);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid audit log filters",
                errors: validation.error.flatten().fieldErrors
            });
        }

        const result = await getOrganizationAuditLogs(
            req.user.organizationId,
            validation.data
        );

        res.status(200).json({
            success: true,
            results: result.logs.length,
            data: result
        });
    } catch (error) {
        next(error);
    }
};
