
import crypto from "node:crypto";

import Evidence from "../models/evidence.model.js";
import Handover from "../models/handover.model.js";

import cloudinary from "../config/cloudinary.js";
import { createAuditLog } from "./auditLog.service.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const checkHandoverAccess = async (handoverId, user) => {
    const handover = await Handover.findOne({
        _id: handoverId,
        organizationId: user.organizationId
    });

    if (!handover) {
        throw createError("Handover not found", 404);
    }

    const isAdmin = user.role === "org_admin";

    const isParticipant =
        handover.senderId.toString() === user._id.toString() ||
        handover.receiverId.toString() === user._id.toString();

    if (!isAdmin && !isParticipant) {
        throw createError("You are not allowed to access this handover", 403);
    }

    return handover;
};

const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "proofpocket/evidence",
                resource_type: "image"
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        uploadStream.end(buffer);
    });
};

const deleteCloudinaryFiles = async (publicIds) => {
    await Promise.allSettled(
        publicIds.map((publicId) =>
            cloudinary.uploader.destroy(publicId, {
                resource_type: "image"
            })
        )
    );
};

// UPLOAD EVIDENCE
export const uploadHandoverEvidence = async (
    handoverId,
    files,
    user
) => {
    const handover = await checkHandoverAccess(handoverId, user);

    if (!files || files.length === 0) {
        throw createError("Please upload at least one image", 400);
    }

    const uploadedFiles = [];

    let evidenceRecords;

    try {
        for (const file of files) {
            const sha256 = crypto
                .createHash("sha256")
                .update(file.buffer)
                .digest("hex");

            const cloudFile = await uploadToCloudinary(file.buffer);

            uploadedFiles.push({
                handoverId: handover._id,
                organizationId: handover.organizationId,
                uploadedBy: user._id,
                fileName: file.originalname,
                mimeType: file.mimetype,
                fileSize: file.size,
                secureUrl: cloudFile.secure_url,
                publicId: cloudFile.public_id,
                format: cloudFile.format,
                sha256
            });
        }

        evidenceRecords = await Evidence.insertMany(uploadedFiles);

    } catch (error) {
        const publicIds = uploadedFiles.map(file => file.publicId);

        await deleteCloudinaryFiles(publicIds);

        throw error;
    }

    // Create one audit record per evidence file.
    await Promise.all(
        evidenceRecords.map((evidence) =>
            createAuditLog({
                organizationId: handover.organizationId,
                performedBy: user._id,
                action: "EVIDENCE_UPLOADED",
                resourceType: "Evidence",
                resourceId: evidence._id,
                description: `Evidence file ${evidence.fileName} uploaded for handover`,
                changes: {
                    before: null,
                    after: {
                        handoverId: handover._id,
                        fileName: evidence.fileName,
                        mimeType: evidence.mimeType,
                        fileSize: evidence.fileSize,
                        sha256: evidence.sha256
                    }
                }
            })
        )
    );

    return evidenceRecords;
};

// GET EVIDENCE
export const getHandoverEvidence = async (handoverId, user) => {
    const handover = await checkHandoverAccess(handoverId, user);

    return Evidence.find({
        handoverId: handover._id,
        organizationId: user.organizationId
    })
        .populate("uploadedBy", "name email")
        .sort({ createdAt: -1 });
};

// VERIFY EVIDENCE INTEGRITY
export const verifyEvidenceIntegrity = async (
    handoverId,
    evidenceId,
    user
) => {
    const handover = await checkHandoverAccess(handoverId, user);

    const evidence = await Evidence.findOne({
        _id: evidenceId,
        handoverId: handover._id,
        organizationId: user.organizationId
    });

    if (!evidence) {
        throw createError("Evidence not found", 404);
    }

    let fileUrl;

    try {
        fileUrl = new URL(evidence.secureUrl);
    } catch {
        throw createError("Invalid evidence file URL", 400);
    }

    if (
        fileUrl.protocol !== "https:" ||
        fileUrl.hostname !== "res.cloudinary.com"
    ) {
        throw createError("Invalid evidence file URL", 400);
    }

    const version = evidence.secureUrl.match(/\/v(\d+)\//)?.[1];

    if (!version) {
        throw createError("Invalid Cloudinary asset version", 400);
    }

    const originalUrl = cloudinary.url(evidence.publicId, {
        resource_type: "image",
        type: "upload",
        version,
        secure: true,
        flags: "original"
    });

    let response;

    try {
        response = await fetch(originalUrl, {
            signal: AbortSignal.timeout(20000)
        });
    } catch (error) {
        console.error("Cloudinary Fetch Error:", error.message);
        throw createError("Could not connect to Cloudinary", 502);
    }

    if (!response.ok) {
        throw createError(
            `Cloudinary download failed with status ${response.status}`,
            502
        );
    }

    const fileBuffer = Buffer.from(await response.arrayBuffer());

    const sizeMatches = fileBuffer.length === evidence.fileSize;

    const calculatedHash = crypto
        .createHash("sha256")
        .update(fileBuffer)
        .digest("hex");

    const savedHash = evidence.sha256;

    if (!/^[a-f0-9]{64}$/i.test(savedHash)) {
        throw createError("Stored evidence hash is invalid", 500);
    }

    const integrityVerified =
        crypto.timingSafeEqual(
            Buffer.from(savedHash, "hex"),
            Buffer.from(calculatedHash, "hex")
        ) && sizeMatches;

    // Record the integrity verification attempt.
    await createAuditLog({
        organizationId: handover.organizationId,
        performedBy: user._id,
        action: "EVIDENCE_VERIFIED",
        resourceType: "Evidence",
        resourceId: evidence._id,
        description: integrityVerified
            ? "Evidence integrity verification successful"
            : "Evidence integrity verification failed",
        changes: {
            before: {
                sha256: savedHash,
                fileSize: evidence.fileSize
            },
            after: {
                calculatedHash,
                downloadedSize: fileBuffer.length,
                integrityVerified,
                sizeMatches
            }
        }
    });

    return {
        evidenceId: evidence._id,
        fileName: evidence.fileName,
        integrityVerified,
        sizeMatches,
        originalSize: evidence.fileSize,
        downloadedSize: fileBuffer.length,
        savedHash,
        calculatedHash,
        message: integrityVerified
            ? "Evidence integrity verified successfully"
            : "Evidence integrity verification failed"
    };
};
