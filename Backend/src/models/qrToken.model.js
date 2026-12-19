
import mongoose from "mongoose";

const qrTokenSchema = new mongoose.Schema(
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

        tokenHash: {
            type: String,
            required: true,
            unique: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        expiresAt: {
            type: Date,
            required: true,
            expires: 0
        },

        usedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

qrTokenSchema.index({ handoverId: 1, organizationId: 1 });

const QRToken = mongoose.model("QRToken", qrTokenSchema);

export default QRToken;
