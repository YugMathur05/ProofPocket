
import {
    createAsset,
    getOrganizationAssets,
    getAssetById,
    updateAsset,
    deleteAsset
} from "../services/asset.service.js";

// Create Asset
export const createAssetController = async (req, res, next) => {
    try {
        const asset = await createAsset(req.body, req.user._id);

        res.status(201).json({
            success: true,
            message: "Asset created successfully",
            data: { asset }
        });
    } catch (error) {
        next(error);
    }
};

// Get All Assets
export const getOrganizationAssetsController = async (req, res, next) => {
    try {
        const assets = await getOrganizationAssets(req.user._id);

        res.status(200).json({
            success: true,
            results: assets.length,
            data: { assets }
        });
    } catch (error) {
        next(error);
    }
};

// Get Single Asset
export const getAssetController = async (req, res, next) => {
    try {
        const asset = await getAssetById(
            req.params.id,
            req.user._id
        );

        res.status(200).json({
            success: true,
            data: { asset }
        });
    } catch (error) {
        next(error);
    }
};

// Update Asset
export const updateAssetController = async (req, res, next) => {
    try {
        const asset = await updateAsset(
            req.params.id,
            req.user._id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Asset updated successfully",
            data: { asset }
        });
    } catch (error) {
        next(error);
    }
};

// Delete Asset
export const deleteAssetController = async (req, res, next) => {
    try {
        await deleteAsset(req.params.id, req.user._id);

        res.status(200).json({
            success: true,
            message: "Asset deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
