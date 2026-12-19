
import Organization from "../models/organization.model.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";

// ==========================================
// CREATE ORGANIZATION
// ==========================================

export const createOrganization = async (data, userId) => {
    const user = await User.findById(userId);

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    if (user.organizationId) {
        const error = new Error(
            "You already belong to an organization"
        );
        error.statusCode = 409;
        throw error;
    }

    const organization = await Organization.create({
        ...data,
        createdBy: user._id
    });

    user.organizationId = organization._id;
    user.role = "org_admin";

    await user.save();

    return {
        organization,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            organizationId: user.organizationId
        }
    };
};

// ==========================================
// GET MY ORGANIZATION
// ==========================================

export const getMyOrganization = async (userId) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        const error = new Error(
            "You do not belong to any organization"
        );
        error.statusCode = 404;
        throw error;
    }

    const organization = await Organization.findById(
        user.organizationId
    );

    if (!organization) {
        const error = new Error("Organization not found");
        error.statusCode = 404;
        throw error;
    }

    return organization;
};

// ==========================================
// UPDATE ORGANIZATION
// ==========================================

export const updateOrganization = async (userId, data) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        const error = new Error("Organization not found");
        error.statusCode = 404;
        throw error;
    }

    if (user.role !== "org_admin") {
        const error = new Error(
            "Only organization admins can update organization"
        );
        error.statusCode = 403;
        throw error;
    }

    const allowedFields = [
        "name",
        "email",
        "phone",
        "address",
        "industry"
    ];

    const updates = {};

    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            updates[field] = data[field];
        }
    }

    const organization = await Organization.findByIdAndUpdate(
        user.organizationId,
        { $set: updates },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!organization) {
        const error = new Error("Organization not found");
        error.statusCode = 404;
        throw error;
    }

    return organization;
};

// ==========================================
// GET ORGANIZATION MEMBERS
// ==========================================

export const getOrganizationMembers = async (userId) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        const error = new Error("Organization not found");
        error.statusCode = 404;
        throw error;
    }

    if (user.role !== "org_admin") {
        const error = new Error(
            "Only organization admins can view members"
        );
        error.statusCode = 403;
        throw error;
    }

    const members = await User.find({
        organizationId: user.organizationId
    })
        .select("name email role accountStatus createdAt")
        .sort({ createdAt: -1 });

    return members;
};

// ==========================================
// CREATE EMPLOYEE
// ==========================================

export const addOrganizationMember = async (
    adminId,
    { name, email, password }
) => {
    const admin = await User.findById(adminId);

    if (!admin || !admin.organizationId) {
        const error = new Error("Organization not found");
        error.statusCode = 404;
        throw error;
    }

    if (admin.role !== "org_admin") {
        const error = new Error(
            "Only organization admins can create employees"
        );
        error.statusCode = 403;
        throw error;
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        const error = new Error(
            "An account with this email already exists"
        );
        error.statusCode = 409;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const employee = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: "employee",
        organizationId: admin.organizationId,
        accountStatus: "active"
    });

    return {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
        organizationId: employee.organizationId,
        accountStatus: employee.accountStatus
    };
};
