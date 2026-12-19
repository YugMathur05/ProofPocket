
import express from "express";

import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorize.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import uploadEvidence, {
    validateEvidenceFiles
} from "../middleware/upload.middleware.js";

// Handover Controllers
import {
    createHandoverController,
    getOrganizationHandoversController,
    getHandoverController,
    confirmHandoverController,
    rejectHandoverController,
    cancelHandoverController,
    inspectReturnController
} from "../controllers/handover.controller.js";

// Evidence Controllers
import {
    uploadEvidenceController,
    getEvidenceController,
    verifyEvidenceController
} from "../controllers/evidence.controller.js";

// QR Controllers
import {
    generateHandoverQRController,
    verifyHandoverQRController
} from "../controllers/qr.controller.js";

// Handover Validators
import {
    createHandoverSchema,
    rejectHandoverSchema,
    returnInspectionSchema
} from "../validators/handover.validator.js";

// QR Validator
import {
    verifyQrSchema
} from "../validators/qr.validator.js";

const router = express.Router();

// Authentication required for all routes
router.use(protect);

// ==========================================
// HANDOVER APIs
// ==========================================

router.post(
    "/",
    validate(createHandoverSchema),
    createHandoverController
);

router.get(
    "/",
    getOrganizationHandoversController
);

router.get(
    "/:id",
    getHandoverController
);

router.patch(
    "/:id/confirm",
    confirmHandoverController
);

router.patch(
    "/:id/reject",
    validate(rejectHandoverSchema),
    rejectHandoverController
);

router.patch(
    "/:id/cancel",
    cancelHandoverController
);

// ==========================================
// RETURN INSPECTION API
// Admin only
// ==========================================

router.patch(
    "/:id/inspect-return",
    authorize("org_admin"),
    validate(returnInspectionSchema),
    inspectReturnController
);

// ==========================================
// EVIDENCE APIs
// ==========================================

router.post(
    "/:id/evidence",
    uploadEvidence.array("files", 5),
    validateEvidenceFiles,
    uploadEvidenceController
);

router.get(
    "/:id/evidence",
    getEvidenceController
);

router.get(
    "/:id/evidence/:evidenceId/verify",
    verifyEvidenceController
);

// ==========================================
// QR VERIFICATION APIs
// ==========================================

router.post(
    "/:id/qr",
    authorize("org_admin"),
    generateHandoverQRController
);

router.post(
    "/:id/qr/verify",
    validate(verifyQrSchema),
    verifyHandoverQRController
);

export default router;
