
import express from "express";

import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorize.middleware.js";

import {
    getDashboardOverviewController
} from "../controllers/dashboard.controller.js";

const router = express.Router();

router.use(protect);

// Admin and Employee can access the dashboard API.
// The service will return role-specific data.
router.get(
    "/overview",
    authorize("org_admin", "employee"),
    getDashboardOverviewController
);

export default router;
