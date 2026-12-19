
import {
    getDashboardOverview
} from "../services/dashboard.service.js";

export const getDashboardOverviewController = async (
    req,
    res,
    next
) => {
    try {

        const dashboard = await getDashboardOverview(req.user);

        return res.status(200).json({
            success: true,
            message: "Dashboard data fetched successfully",
            data: dashboard
        });

    } catch (error) {
        next(error);
    }
};
