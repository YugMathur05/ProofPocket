
import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Organization name is required"],
            trim: true,
            minlength: 2,
            maxlength: 100
        },

        email: {
            type: String,
            trim: true,
            lowercase: true,
            required: [true, "Organization email is required"]
        },

        phone: {
            type: String,
            trim: true,
            default: null
        },

        address: {
            type: String,
            trim: true,
            default: null
        },

        industry: {
            type: String,
            trim: true,
            default: null
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["active", "inactive", "suspended"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

const Organization = mongoose.model(
    "Organization",
    organizationSchema
);

export default Organization;
