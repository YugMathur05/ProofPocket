
import {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    getUnreadNotificationCount
} from "../services/notification.service.js";

export const getMyNotificationsController = async (req, res, next) => {
    try {
        const data = await getMyNotifications(
            req.user,
            req.validatedQuery
        );

        res.status(200).json({
            success: true,
            ...data
        });
    } catch (error) {
        next(error);
    }
};


export const markNotificationAsReadController = async (req, res, next) => {
    try {
        const notification = await markNotificationAsRead(
            req.params.id,
            req.user
        );

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
            data: notification
        });
    } catch (error) {
        next(error);
    }
};

export const markAllNotificationsAsReadController = async (req, res, next) => {
    try {
        const data = await markAllNotificationsAsRead(req.user);

        res.status(200).json({
            success: true,
            ...data
        });
    } catch (error) {
        next(error);
    }
};

export const getUnreadNotificationCountController = async (req, res, next) => {
    try {
        const count = await getUnreadNotificationCount(req.user);

        res.status(200).json({
            success: true,
            data: {
                unreadCount: count
            }
        });
    } catch (error) {
        next(error);
    }
};
