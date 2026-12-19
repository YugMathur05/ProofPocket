
import mongoose from "mongoose";

const disputeSchema = new mongoose.Schema(
    {
        handoverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Handover",
            required: true
        },

        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },

        raisedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        againstUser: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        category: {
            type: String,
            enum: [
                "damage",
                "missing_item",
                "condition_mismatch",
                "unauthorized_handover",
                "other"
            ],
            required: true
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },

        evidenceIds: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Evidence"
        }],

        status: {
            type: String,
            enum: ["open", "under_review", "resolved", "rejected"],
            default: "open"
        },

        resolution: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: null
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        resolvedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

disputeSchema.index({ organizationId: 1, createdAt: -1 });
disputeSchema.index({ handoverId: 1 });
disputeSchema.index({ raisedBy: 1, status: 1 });

const Dispute = mongoose.model("Dispute", disputeSchema);

export default Dispute;
