
import Asset from "../models/asset.model.js";
import User from "../models/user.model.js";
import { createAuditLog } from "./auditLog.service.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Only store relevant asset information in audit logs.
const getAssetSnapshot = (asset) => ({
    name: asset.name,
    assetCode: asset.assetCode,
    description: asset.description,
    category: asset.category,
    serialNumber: asset.serialNumber,
    condition: asset.condition,
    status: asset.status
});

// Only these fields can be modified through normal asset updates.
const getAllowedUpdateFields = (data) => {
    const allowedFields = [
        "name",
        "assetCode",
        "description",
        "category",
        "serialNumber",
        "condition"
    ];

    return Object.fromEntries(
        Object.entries(data).filter(([key]) =>
            allowedFields.includes(key)
        )
    );
};

// Create a new asset
export const createAsset = async (data, userId) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        throw createError(
            "You are not associated with an organization",
            403
        );
    }

    if (user.role !== "org_admin") {
        throw createError(
            "Only organization admins can create assets",
            403
        );
    }

    const asset = await Asset.create({
        ...data,
        organizationId: user.organizationId,
        createdBy: user._id
    });

    await createAuditLog({
        organizationId: user.organizationId,
        performedBy: user._id,
        action: "ASSET_CREATED",
        resourceType: "Asset",
        resourceId: asset._id,
        description: `Asset ${asset.name} (${asset.assetCode}) was created`,
        changes: {
            before: null,
            after: getAssetSnapshot(asset)
        }
    });

    return asset;
};

// Get all assets belonging to an organization
export const getOrganizationAssets = async (userId) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        throw createError("Organization not found", 404);
    }

    const assets = await Asset.find({
        organizationId: user.organizationId
    }).sort({ createdAt: -1 });

    return assets;
};

// Get a single asset
export const getAssetById = async (assetId, userId) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        throw createError("Organization not found", 404);
    }

    const asset = await Asset.findOne({
        _id: assetId,
        organizationId: user.organizationId
    });

    if (!asset) {
        throw createError("Asset not found", 404);
    }

    return asset;
};

// Update an asset
export const updateAsset = async (assetId, userId, data) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        throw createError("Organization not found", 404);
    }

    if (user.role !== "org_admin") {
        throw createError(
            "Only organization admins can update assets",
            403
        );
    }

    const updateData = getAllowedUpdateFields(data);

    if (Object.keys(updateData).length === 0) {
        throw createError(
            "No valid asset fields provided for update",
            400
        );
    }

    // Fetch existing asset to capture previous values.
    const existingAsset = await Asset.findOne({
        _id: assetId,
        organizationId: user.organizationId
    });

    if (!existingAsset) {
        throw createError("Asset not found", 404);
    }

    const before = getAssetSnapshot(existingAsset);

    const asset = await Asset.findOneAndUpdate(
        {
            _id: assetId,
            organizationId: user.organizationId
        },
        { $set: updateData },
        {
            new: true,
            runValidators: true
        }
    );

    if (!asset) {
        throw createError("Asset not found", 404);
    }

    await createAuditLog({
        organizationId: user.organizationId,
        performedBy: user._id,
        action: "ASSET_UPDATED",
        resourceType: "Asset",
        resourceId: asset._id,
        description: `Asset ${asset.name} (${asset.assetCode}) was updated`,
        changes: {
            before,
            after: getAssetSnapshot(asset)
        }
    });

    return asset;
};

// Delete an asset
export const deleteAsset = async (assetId, userId) => {
    const user = await User.findById(userId);

    if (!user || !user.organizationId) {
        throw createError("Organization not found", 404);
    }

    if (user.role !== "org_admin") {
        throw createError(
            "Only organization admins can delete assets",
            403
        );
    }

    const asset = await Asset.findOne({
        _id: assetId,
        organizationId: user.organizationId
    });

    if (!asset) {
        throw createError("Asset not found", 404);
    }

    const deletedAssetSnapshot = getAssetSnapshot(asset);

    await Asset.findOneAndDelete({
        _id: assetId,
        organizationId: user.organizationId
    });

    await createAuditLog({
        organizationId: user.organizationId,
        performedBy: user._id,
        action: "ASSET_DELETED",
        resourceType: "Asset",
        resourceId: asset._id,
        description: `Asset ${asset.name} (${asset.assetCode}) was deleted`,
        changes: {
            before: deletedAssetSnapshot,
            after: null
        }
    });

    return true;
};
