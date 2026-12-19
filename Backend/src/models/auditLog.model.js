
import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true,
            index: true
        },

        performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        action: {
            type: String,
            required: true,
            trim: true,
            uppercase: true,
            maxlength: 100
        },

        resourceType: {
            type: String,
            required: true,
            enum: [
                "User",
                "Organization",
                "Asset",
                "Handover",
                "Evidence",
                "QRToken",
                "Dispute"
            ]
        },

        resourceId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500
        },

        changes: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        metadata: {
            ipAddress: {
                type: String,
                default: null
            },
            userAgent: {
                type: String,
                default: null
            }
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

auditLogSchema.index({ organizationId: 1, createdAt: -1 });
auditLogSchema.index({ resourceType: 1, resourceId: 1, createdAt: -1 });
auditLogSchema.index({ performedBy: 1, createdAt: -1 });

// Prevent normal Mongoose update/delete operations.
const immutableError = () =>
    new Error("Audit logs are immutable and cannot be modified or deleted.");

auditLogSchema.pre(
    ["updateOne", "updateMany", "findOneAndUpdate", "replaceOne",
        "deleteOne", "deleteMany", "findOneAndDelete"],
    immutableError
);

auditLogSchema.pre("deleteOne", { document: true, query: false }, immutableError);

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
