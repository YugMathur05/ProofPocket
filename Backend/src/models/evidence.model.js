import mongoose from "mongoose";

const evidenceSchema = new mongoose.Schema(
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

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        fileName: {
            type: String,
            required: true
        },

        mimeType: {
            type: String,
            required: true
        },

        fileSize: {
            type: Number,
            required: true
        },

        secureUrl: {
            type: String,
            required: true
        },

        publicId: {
            type: String,
            required: true
        },

        format: {
            type: String,
            required: true
        },

        sha256: {
            type: String,
            required: true,
            lowercase: true
        }
    },
    { timestamps: true }
);

evidenceSchema.index({ handoverId: 1, createdAt: -1 });
evidenceSchema.index({ organizationId: 1 });

const Evidence = mongoose.model("Evidence", evidenceSchema);

export default Evidence;