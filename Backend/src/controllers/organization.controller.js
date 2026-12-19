
import {
    createOrganization,
    getMyOrganization,
    updateOrganization,
    getOrganizationMembers,
    addOrganizationMember
} from "../services/organization.service.js";

// Create Organization
export const createOrganizationController = async (req, res, next) => {
    try {
        const result = await createOrganization(
            req.body,
            req.user._id
        );

        res.status(201).json({
            success: true,
            message: "Organization created successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

// Get My Organization
export const getMyOrganizationController = async (req, res, next) => {
    try {
        const organization = await getMyOrganization(req.user._id);

        res.status(200).json({
            success: true,
            message: "Organization fetched successfully",
            data: { organization }
        });
    } catch (error) {
        next(error);
    }
};

// Update Organization
export const updateOrganizationController = async (req, res, next) => {
    try {
        const organization = await updateOrganization(
            req.user._id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Organization updated successfully",
            data: { organization }
        });
    } catch (error) {
        next(error);
    }
};

// Get Organization Members
export const getOrganizationMembersController = async (req, res, next) => {
    try {
        const members = await getOrganizationMembers(req.user._id);

        res.status(200).json({
            success: true,
            message: "Organization members fetched successfully",
            results: members.length,
            data: { members }
        });
    } catch (error) {
        next(error);
    }
};
export const addOrganizationMemberController = async (req, res, next) => {
    try {
        const member = await addOrganizationMember(
            req.user._id,
            req.body
        );

        res.status(201).json({
            success: true,
            message: "Employee created successfully",
            data: { member }
        });
    } catch (error) {
        next(error);
    }
};