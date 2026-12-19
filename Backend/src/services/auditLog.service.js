
import AuditLog from "../models/auditLog.model.js";

export const createAuditLog = async ({
    organizationId,
    performedBy,
    action,
    resourceType,
    resourceId,
    description,
    changes = null,
    metadata = {}
}) => {
    return await AuditLog.create({
        organizationId,
        performedBy,
        action,
        resourceType,
        resourceId,
        description,
        changes,
        metadata: {
            ipAddress: metadata.ipAddress || null,
            userAgent: metadata.userAgent || null
        }
    });
};

export const getOrganizationAuditLogs = async (organizationId, filters = {}) => {
    const {
        page = 1,
        limit = 20,
        action,
        resourceType,
        resourceId,
        performedBy
    } = filters;

    const query = { organizationId };

    if (action) {
        query.action = action.toUpperCase();
    }

    if (resourceType) {
        query.resourceType = resourceType;
    }

    if (resourceId) {
        query.resourceId = resourceId;
    }

    if (performedBy) {
        query.performedBy = performedBy;
    }

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
        AuditLog.find(query)
            .populate("performedBy", "name email role")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        AuditLog.countDocuments(query)
    ]);

    return {
        logs,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};
