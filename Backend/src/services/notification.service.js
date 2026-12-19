
import Notification from "../models/notification.model.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Create notification
export const createNotification = async (data) => {
    const {
        organizationId,
        recipient,
        type,
        title,
        message,
        relatedResourceType = null,
        relatedResourceId = null
    } = data;

    if (!organizationId || !recipient || !type || !title || !message) {
        throw createError("Required notification fields are missing", 400);
    }

    return await Notification.create({
        organizationId,
        recipient,
        type,
        title,
        message,
        relatedResourceType,
        relatedResourceId
    });
};

// Get logged-in user's notifications
export const getMyNotifications = async (user, filters) => {
    const { page, limit, isRead } = filters;

    const query = {
        recipient: user._id,
        organizationId: user.organizationId
    };

    if (isRead !== undefined) {
        query.isRead = isRead === "true";
    }

    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
        Notification.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        Notification.countDocuments(query),

        Notification.countDocuments({
            recipient: user._id,
            organizationId: user.organizationId,
            isRead: false
        })
    ]);

    return {
        notifications,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        },
        unreadCount
    };
};

// Mark one notification as read
export const markNotificationAsRead = async (notificationId, user) => {
    const notification = await Notification.findOneAndUpdate(
        {
            _id: notificationId,
            recipient: user._id,
            organizationId: user.organizationId
        },
        {
            $set: {
                isRead: true,
                readAt: new Date()
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!notification) {
        throw createError("Notification not found", 404);
    }

    return notification;
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (user) => {
    const result = await Notification.updateMany(
        {
            recipient: user._id,
            organizationId: user.organizationId,
            isRead: false
        },
        {
            $set: {
                isRead: true,
                readAt: new Date()
            }
        }
    );

    return {
        modifiedCount: result.modifiedCount,
        message: "All notifications marked as read"
    };
};

// Get unread notification count
export const getUnreadNotificationCount = async (user) => {
    return await Notification.countDocuments({
        recipient: user._id,
        organizationId: user.organizationId,
        isRead: false
    });
};
