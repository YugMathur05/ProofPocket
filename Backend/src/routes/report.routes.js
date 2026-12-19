
import express from "express";

import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorize.middleware.js";

import {
    downloadHandoverReportController
} from "../controllers/report.controller.js";

const router = express.Router();

router.use(protect);

router.get(
    "/handovers/:id/pdf",
    authorize("org_admin"),
    downloadHandoverReportController
);

export default router;
