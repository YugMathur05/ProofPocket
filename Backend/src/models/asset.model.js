
import mongoose from "mongoose";

const assetSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Asset name is required"],
            trim: true,
            maxlength: 100
        },

        assetCode: {
            type: String,
            required: [true, "Asset code is required"],
            trim: true,
            uppercase: true
        },

        description: {
            type: String,
            trim: true,
            default: null
        },

        category: {
            type: String,
            required: [true, "Asset category is required"],
            trim: true
        },

        serialNumber: {
            type: String,
            trim: true,
            default: null
        },

        condition: {
            type: String,
            enum: ["new", "good", "fair", "damaged"],
            default: "new"
        },

        status: {
            type: String,
            enum: [
                "available",
                "assigned",
                "maintenance",
                "retired"
            ],
            default: "available"
        },

        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true,
            index: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
);

// Asset code must be unique within an organization.
assetSchema.index(
    { organizationId: 1, assetCode: 1 },
    { unique: true }
);

const Asset = mongoose.model("Asset", assetSchema);

export default Asset;
