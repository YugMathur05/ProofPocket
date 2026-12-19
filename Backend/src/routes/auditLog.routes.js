
import express from "express";

import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorize.middleware.js";

import {
    getAuditLogsController
} from "../controllers/auditLog.controller.js";

const router = express.Router();

router.use(protect);

// Only organization admins can view audit logs.
router.get("/", authorize("org_admin"), getAuditLogsController);

export default router;
