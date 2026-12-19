
import mongoose from "mongoose";

const handoverSchema = new mongoose.Schema(
    {
        assetId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Asset",
            required: true,
            index: true
        },

        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true,
            index: true
        },

        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        receiverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        requestedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        type: {
            type: String,
            enum: ["assignment", "transfer", "return"],
            default: "assignment"
        },

        status: {
            type: String,
            enum: [
                "pending",
                "completed",
                "rejected",
                "cancelled"
            ],
            default: "pending",
            index: true
        },

        senderConfirmation: {
            confirmed: {
                type: Boolean,
                default: false
            },
            confirmedAt: {
                type: Date,
                default: null
            }
        },

        receiverConfirmation: {
            confirmed: {
                type: Boolean,
                default: false
            },
            confirmedAt: {
                type: Date,
                default: null
            }
        },

        handoverCondition: {
            type: String,
            enum: ["new", "good", "fair", "damaged"],
            required: true
        },

        // Actual condition when an asset is returned
        returnCondition: {
            type: String,
            enum: ["new", "good", "fair", "damaged"],
            default: null
        },

        // Admin inspection details
        inspectionStatus: {
            type: String,
            enum: ["pending", "passed", "failed"],
            default: null
        },

        inspectedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        inspectedAt: {
            type: Date,
            default: null
        },

        inspectionNotes: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: null
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: null
        },

        rejectionReason: {
            type: String,
            trim: true,
            default: null
        },

        requestedAt: {
            type: Date,
            default: Date.now
        },

        completedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

handoverSchema.index({
    organizationId: 1,
    status: 1,
    createdAt: -1
});

const Handover = mongoose.model("Handover", handoverSchema);

export default Handover;
