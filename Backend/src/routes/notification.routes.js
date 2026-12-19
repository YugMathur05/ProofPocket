
import express from "express";

import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { getNotificationsSchema } from "../validators/notification.validator.js";

import {
    getMyNotificationsController,
    markNotificationAsReadController,
    markAllNotificationsAsReadController,
    getUnreadNotificationCountController
} from "../controllers/notification.controller.js";

const router = express.Router();

router.use(protect);

router.get(
    "/",
    validate(getNotificationsSchema, "query"),
    getMyNotificationsController
);

router.get(
    "/unread-count",
    getUnreadNotificationCountController
);

router.patch(
    "/read-all",
    markAllNotificationsAsReadController
);

router.patch(
    "/:id/read",
    markNotificationAsReadController
);

export default router;
