
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true,
            index: true
        },

        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        type: {
            type: String,
            enum: [
                "HANDOVER_CREATED",
                "HANDOVER_CONFIRMED",
                "HANDOVER_REJECTED",
                "HANDOVER_CANCELLED",
                "HANDOVER_COMPLETED",
                "RETURN_INSPECTED",
                "DISPUTE_CREATED",
                "DISPUTE_RESOLVED",
                "DISPUTE_REJECTED",
                "ASSET_ASSIGNED",
                "GENERAL"
            ],
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500
        },

        relatedResourceType: {
            type: String,
            enum: ["Handover", "Asset", "Dispute", "Organization"],
            default: null
        },

        relatedResourceId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        isRead: {
            type: Boolean,
            default: false
        },

        readAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

notificationSchema.index({
    recipient: 1,
    organizationId: 1,
    createdAt: -1
});

notificationSchema.index({
    recipient: 1,
    isRead: 1
});

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
