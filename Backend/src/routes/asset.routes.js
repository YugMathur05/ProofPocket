
import express from "express";

import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
    createAssetSchema,
    updateAssetSchema
} from "../validators/asset.validator.js";

import {
    createAssetController,
    getOrganizationAssetsController,
    getAssetController,
    updateAssetController,
    deleteAssetController
} from "../controllers/asset.controller.js";

const router = express.Router();

// All asset routes require authentication
router.use(protect);

// Create asset
router.post(
    "/",
    validate(createAssetSchema),
    createAssetController
);

// Get all organization assets
router.get(
    "/",
    getOrganizationAssetsController
);

// Get single asset
router.get(
    "/:id",
    getAssetController
);

// Update asset
router.put(
    "/:id",
    validate(updateAssetSchema),
    updateAssetController
);

// Delete asset
router.delete(
    "/:id",
    deleteAssetController
);

export default router;
