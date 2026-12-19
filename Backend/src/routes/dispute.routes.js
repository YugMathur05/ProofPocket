
import express from "express";

import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorize.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
    createDisputeSchema,
    updateDisputeStatusSchema
} from "../validators/dispute.validator.js";

import {
    createDisputeController,
    getOrganizationDisputesController,
    getDisputeController,
    updateDisputeStatusController
} from "../controllers/dispute.controller.js";

const router = express.Router();

router.use(protect);

// Create a dispute
router.post(
    "/",
    validate(createDisputeSchema),
    createDisputeController
);

// Get disputes visible to the logged-in user
router.get(
    "/",
    getOrganizationDisputesController
);

// Get one dispute
router.get(
    "/:id",
    getDisputeController
);

// Only organization admin can review, resolve or reject
router.patch(
    "/:id/status",
    authorize("org_admin"),
    validate(updateDisputeStatusSchema),
    updateDisputeStatusController
);

export default router;
