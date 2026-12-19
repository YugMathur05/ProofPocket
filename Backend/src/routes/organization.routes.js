
import express from "express";

import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
    createOrganizationSchema,
    updateOrganizationSchema,
    addMemberSchema
} from "../validators/organization.validator.js";

import {
    createOrganizationController,
    getMyOrganizationController,
    updateOrganizationController,
     getOrganizationMembersController,
    addOrganizationMemberController
} from "../controllers/organization.controller.js";

const router = express.Router();

// Create Organization
router.post(
    "/",
    protect,
    validate(createOrganizationSchema),
    createOrganizationController
);

// Get My Organization
router.get(
    "/me",
    protect,
    getMyOrganizationController
);

// Update My Organization
router.put(
    "/me",
    protect,
    validate(updateOrganizationSchema),
    updateOrganizationController
);

// Get Organization Members
router.get(
    "/members",
    protect,
    getOrganizationMembersController
);

router.post(
    "/members",
    protect,
    validate(addMemberSchema),
    addOrganizationMemberController
);
export default router;
