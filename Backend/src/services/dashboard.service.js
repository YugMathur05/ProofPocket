
import Asset from "../models/asset.model.js";
import Handover from "../models/handover.model.js";
import Dispute from "../models/dispute.model.js";
import AuditLog from "../models/auditLog.model.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// ==========================================
// DATE HELPERS
// ==========================================

const getStartOfDay = (date) => {
    const result = new Date(date);
    result.setUTCHours(0, 0, 0, 0);
    return result;
};

const formatDate = (date) => {
    return date.toISOString().split("T")[0];
};

const getDateRange = (days) => {
    const today = getStartOfDay(new Date());

    const startDate = new Date(today);
    startDate.setUTCDate(startDate.getUTCDate() - (days - 1));

    return { startDate, endDate: new Date() };
};

const fillDailyData = (results, days) => {
    const { startDate } = getDateRange(days);

    const resultMap = new Map(
        results.map(item => [item._id, item])
    );

    const dailyData = [];

    for (let i = 0; i < days; i++) {
        const currentDate = new Date(startDate);
        currentDate.setUTCDate(currentDate.getUTCDate() + i);

        const dateKey = formatDate(currentDate);
        const existing = resultMap.get(dateKey);

        dailyData.push({
            date: dateKey,
            total: existing?.total || 0,
            completed: existing?.completed || 0,
            pending: existing?.pending || 0,
            cancelled: existing?.cancelled || 0,
            rejected: existing?.rejected || 0
        });
    }

    return dailyData;
};

// ==========================================
// DAILY HANDOVER ANALYTICS
// ==========================================

const getDailyHandoverAnalytics = async (organizationId, days) => {
    const { startDate, endDate } = getDateRange(days);

    const results = await Handover.aggregate([
        {
            $match: {
                organizationId,
                createdAt: {
                    $gte: startDate,
                    $lte: endDate
                }
            }
        },
        {
            $group: {
                _id: {
                    $dateToString: {
                        format: "%Y-%m-%d",
                        date: "$createdAt",
                        timezone: "UTC"
                    }
                },
                total: { $sum: 1 },
                completed: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", "completed"] },
                            1,
                            0
                        ]
                    }
                },
                pending: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", "pending"] },
                            1,
                            0
                        ]
                    }
                },
                cancelled: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", "cancelled"] },
                            1,
                            0
                        ]
                    }
                },
                rejected: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", "rejected"] },
                            1,
                            0
                        ]
                    }
                }
            }
        },
        { $sort: { _id: 1 } }
    ]);

    return fillDailyData(results, days);
};

// ==========================================
// HANDOVER TYPE ANALYTICS
// ==========================================

const getHandoverTypeAnalytics = async (organizationId) => {
    const { startDate, endDate } = getDateRange(30);

    const results = await Handover.aggregate([
        {
            $match: {
                organizationId,
                createdAt: {
                    $gte: startDate,
                    $lte: endDate
                }
            }
        },
        {
            $group: {
                _id: "$type",
                total: { $sum: 1 },
                completed: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", "completed"] },
                            1,
                            0
                        ]
                    }
                }
            }
        }
    ]);

    const analytics = {
        assignment: { total: 0, completed: 0 },
        transfer: { total: 0, completed: 0 },
        return: { total: 0, completed: 0 }
    };

    results.forEach(item => {
        if (analytics[item._id]) {
            analytics[item._id] = {
                total: item.total,
                completed: item.completed
            };
        }
    });

    return analytics;
};

// ==========================================
// MONTHLY HANDOVER ANALYTICS
// ==========================================

const getMonthlyHandoverAnalytics = async (organizationId) => {
    const now = new Date();

    const startDate = new Date(
        Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth() - 5,
            1
        )
    );

    const results = await Handover.aggregate([
        {
            $match: {
                organizationId,
                createdAt: {
                    $gte: startDate,
                    $lte: now
                }
            }
        },
        {
            $group: {
                _id: {
                    $dateToString: {
                        format: "%Y-%m",
                        date: "$createdAt",
                        timezone: "UTC"
                    }
                },
                total: { $sum: 1 },
                completed: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", "completed"] },
                            1,
                            0
                        ]
                    }
                }
            }
        },
        { $sort: { _id: 1 } }
    ]);

    const resultMap = new Map(
        results.map(item => [item._id, item])
    );

    const monthlyData = [];

    for (let i = 5; i >= 0; i--) {
        const date = new Date(
            Date.UTC(
                now.getUTCFullYear(),
                now.getUTCMonth() - i,
                1
            )
        );

        const monthKey = date.toISOString().slice(0, 7);
        const existing = resultMap.get(monthKey);

        monthlyData.push({
            month: monthKey,
            total: existing?.total || 0,
            completed: existing?.completed || 0
        });
    }

    return monthlyData;
};

// ==========================================
// DISPUTE ANALYTICS
// ==========================================

const getDisputeAnalytics = async (organizationId) => {
    const { startDate, endDate } = getDateRange(30);

    const results = await Dispute.aggregate([
        {
            $match: {
                organizationId,
                createdAt: {
                    $gte: startDate,
                    $lte: endDate
                }
            }
        },
        {
            $group: {
                _id: {
                    $dateToString: {
                        format: "%Y-%m-%d",
                        date: "$createdAt",
                        timezone: "UTC"
                    }
                },
                total: { $sum: 1 },
                resolved: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", "resolved"] },
                            1,
                            0
                        ]
                    }
                },
                rejected: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", "rejected"] },
                            1,
                            0
                        ]
                    }
                }
            }
        },
        { $sort: { _id: 1 } }
    ]);

    const resultMap = new Map(
        results.map(item => [item._id, item])
    );

    const dailyData = [];
    const today = getStartOfDay(new Date());

    for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setUTCDate(date.getUTCDate() - i);

        const dateKey = formatDate(date);
        const existing = resultMap.get(dateKey);

        dailyData.push({
            date: dateKey,
            total: existing?.total || 0,
            resolved: existing?.resolved || 0,
            rejected: existing?.rejected || 0
        });
    }

    return dailyData;
};

// ==========================================
// EMPLOYEE DASHBOARD
// ==========================================

const getEmployeeDashboardOverview = async (user) => {
    const organizationId = user.organizationId;
    const employeeId = user._id;

    const employeeFilter = {
        organizationId,
        $or: [
            { senderId: employeeId },
            { receiverId: employeeId }
        ]
    };

    const [
        totalHandovers,
        pendingHandovers,
        completedHandovers,
        rejectedHandovers,
        cancelledHandovers,
        recentHandovers
    ] = await Promise.all([
        Handover.countDocuments(employeeFilter),

        Handover.countDocuments({
            ...employeeFilter,
            status: "pending"
        }),

        Handover.countDocuments({
            ...employeeFilter,
            status: "completed"
        }),

        Handover.countDocuments({
            ...employeeFilter,
            status: "rejected"
        }),

        Handover.countDocuments({
            ...employeeFilter,
            status: "cancelled"
        }),

        Handover.find(employeeFilter)
            .populate("assetId", "name assetCode category")
            .populate("senderId", "name email")
            .populate("receiverId", "name email")
            .sort({ createdAt: -1 })
            .limit(10)
            .lean()
    ]);

    return {
        role: "employee",

        handovers: {
            total: totalHandovers,
            pending: pendingHandovers,
            completed: completedHandovers,
            rejected: rejectedHandovers,
            cancelled: cancelledHandovers
        },

        recentHandovers,

        analytics: {
            last7Days: [],
            last30Days: [],
            handoverTypes: {},
            monthlyHandovers: [],
            disputeTrends: []
        }
    };
};

// ==========================================
// MAIN DASHBOARD OVERVIEW
// ==========================================

export const getDashboardOverview = async (user) => {
    const organizationId = user.organizationId;

    if (!organizationId) {
        throw createError(
            "User is not associated with an organization",
            403
        );
    }

    // Employee gets only personal handover information.
    if (user.role === "employee") {
        return getEmployeeDashboardOverview(user);
    }

    // Only organization admin can access full analytics.
    if (user.role !== "org_admin") {
        throw createError(
            "You do not have permission to access this dashboard",
            403
        );
    }

    // ==========================================
    // 1. ASSET STATISTICS
    // ==========================================

    const [
        totalAssets,
        availableAssets,
        assignedAssets,
        maintenanceAssets,
        retiredAssets
    ] = await Promise.all([
        Asset.countDocuments({ organizationId }),

        Asset.countDocuments({
            organizationId,
            status: "available"
        }),

        Asset.countDocuments({
            organizationId,
            status: "assigned"
        }),

        Asset.countDocuments({
            organizationId,
            status: "maintenance"
        }),

        Asset.countDocuments({
            organizationId,
            status: "retired"
        })
    ]);

    // ==========================================
    // 2. HANDOVER STATISTICS
    // ==========================================

    const [
        totalHandovers,
        pendingHandovers,
        completedHandovers,
        rejectedHandovers,
        cancelledHandovers
    ] = await Promise.all([
        Handover.countDocuments({ organizationId }),

        Handover.countDocuments({
            organizationId,
            status: "pending"
        }),

        Handover.countDocuments({
            organizationId,
            status: "completed"
        }),

        Handover.countDocuments({
            organizationId,
            status: "rejected"
        }),

        Handover.countDocuments({
            organizationId,
            status: "cancelled"
        })
    ]);

    // ==========================================
    // 3. DISPUTE STATISTICS
    // ==========================================

    const [
        totalDisputes,
        resolvedDisputes,
        rejectedDisputes,
        openDisputes
    ] = await Promise.all([
        Dispute.countDocuments({ organizationId }),

        Dispute.countDocuments({
            organizationId,
            status: "resolved"
        }),

        Dispute.countDocuments({
            organizationId,
            status: "rejected"
        }),

        Dispute.countDocuments({
            organizationId,
            status: {
                $nin: ["resolved", "rejected"]
            }
        })
    ]);

    // ==========================================
    // 4. RECENT HANDOVERS
    // ==========================================

    const recentHandovers = await Handover.find({
        organizationId
    })
        .populate("assetId", "name assetCode")
        .populate("senderId", "name email")
        .populate("receiverId", "name email")
        .populate("requestedBy", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean();

    // ==========================================
    // 5. RECENT AUDIT ACTIVITIES
    // ==========================================

    const recentActivities = await AuditLog.find({
        organizationId
    })
        .populate("performedBy", "name email role")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();

    // ==========================================
    // 6. DATE-WISE ANALYTICS
    // ==========================================

    const [
        last7Days,
        last30Days,
        handoverTypes,
        monthlyHandovers,
        disputeTrends
    ] = await Promise.all([
        getDailyHandoverAnalytics(organizationId, 7),
        getDailyHandoverAnalytics(organizationId, 30),
        getHandoverTypeAnalytics(organizationId),
        getMonthlyHandoverAnalytics(organizationId),
        getDisputeAnalytics(organizationId)
    ]);

    // ==========================================
    // 7. ADMIN RESPONSE
    // ==========================================

    return {
        role: "org_admin",

        assets: {
            total: totalAssets,
            available: availableAssets,
            assigned: assignedAssets,
            maintenance: maintenanceAssets,
            retired: retiredAssets
        },

        handovers: {
            total: totalHandovers,
            pending: pendingHandovers,
            completed: completedHandovers,
            rejected: rejectedHandovers,
            cancelled: cancelledHandovers
        },

        disputes: {
            total: totalDisputes,
            open: openDisputes,
            resolved: resolvedDisputes,
            rejected: rejectedDisputes
        },

        recentHandovers,

        recentActivities,

        analytics: {
            last7Days,
            last30Days,
            handoverTypes,
            monthlyHandovers,
            disputeTrends
        }
    };
};
