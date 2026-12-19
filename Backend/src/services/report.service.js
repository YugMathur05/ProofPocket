
import PDFDocument from "pdfkit";

import Handover from "../models/handover.model.js";
import Evidence from "../models/evidence.model.js";

import {
    verifyEvidenceIntegrity
} from "./evidence.service.js";

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// ==========================================
// PDF LAYOUT HELPERS
// ==========================================

const CONTENT_WIDTH = 495;
const BOTTOM_LIMIT = 765;

const ensureSpace = (doc, requiredHeight = 30) => {
    if (doc.y + requiredHeight > BOTTOM_LIMIT) {
        doc.addPage();
    }
};

const addDetail = (doc, label, value) => {
    const text = `${label}: ${String(value ?? "N/A")}`;

    doc.font("Helvetica").fontSize(9);

    const height = doc.heightOfString(text, {
        width: CONTENT_WIDTH
    });

    ensureSpace(doc, height + 5);

    doc
        .font("Helvetica-Bold")
        .fontSize(9)
        .text(`${label}: `, {
            continued: true
        });

    doc
        .font("Helvetica")
        .fontSize(9)
        .text(String(value ?? "N/A"), {
            width: CONTENT_WIDTH
        });
};

const addSectionHeading = (doc, title) => {
    ensureSpace(doc, 45);

    doc
        .font("Helvetica-Bold")
        .fontSize(15)
        .text(title);

    doc.moveDown(0.5);
};

const addEvidenceHeading = (doc, title) => {
    ensureSpace(doc, 35);

    doc
        .font("Helvetica-Bold")
        .fontSize(12)
        .text(title);

    doc.moveDown(0.4);
};

// ==========================================
// EVIDENCE INTEGRITY VERIFICATION
// ==========================================

const verifyAllEvidence = async (handover, evidenceRecords, user) => {
    const results = await Promise.all(
        evidenceRecords.map(async (evidence) => {
            try {
                const verification = await verifyEvidenceIntegrity(
                    handover._id,
                    evidence._id,
                    user
                );

                return {
                    ...verification,
                    evidenceId: evidence._id.toString(),
                    verificationError: null
                };

            } catch (error) {
                console.error(
                    `Evidence verification failed for ${evidence._id}:`,
                    error.message
                );

                return {
                    evidenceId: evidence._id.toString(),
                    integrityVerified: false,
                    sizeMatches: false,
                    savedHash: evidence.sha256,
                    calculatedHash: null,
                    originalSize: evidence.fileSize,
                    downloadedSize: null,
                    verificationError: error.message
                };
            }
        })
    );

    return results;
};

// ==========================================
// GENERATE HANDOVER PDF REPORT
// ==========================================

export const generateHandoverReport = async (handoverId, user) => {

    // ==========================================
    // 1. FETCH HANDOVER
    // ==========================================

    const handover = await Handover.findOne({
        _id: handoverId,
        organizationId: user.organizationId
    })
        .populate("assetId")
        .populate("senderId", "name email role")
        .populate("receiverId", "name email role")
        .populate("requestedBy", "name email role");

    if (!handover) {
        throw createError("Handover not found", 404);
    }

    // ==========================================
    // 2. FETCH EVIDENCE
    // ==========================================

    const evidenceRecords = await Evidence.find({
        handoverId: handover._id,
        organizationId: user.organizationId
    })
        .populate("uploadedBy", "name email")
        .sort({ createdAt: 1 });

    // ==========================================
    // 3. VERIFY EVIDENCE
    // ==========================================

    const evidenceVerificationResults = await verifyAllEvidence(
        handover,
        evidenceRecords,
        user
    );

    // ==========================================
    // 4. CREATE PDF
    // ==========================================

    const doc = new PDFDocument({
        size: "A4",
        margins: {
            top: 50,
            bottom: 65,
            left: 50,
            right: 50
        },
        bufferPages: true
    });

    const chunks = [];

    return new Promise((resolve, reject) => {

        doc.on("data", (chunk) => {
            chunks.push(chunk);
        });

        doc.on("end", () => {
            resolve(Buffer.concat(chunks));
        });

        doc.on("error", reject);

        // ==========================================
        // HEADER
        // ==========================================

        doc
            .font("Helvetica-Bold")
            .fontSize(22)
            .text("PROOFPOCKET", {
                align: "center"
            });

        doc
            .font("Helvetica")
            .fontSize(11)
            .text("Digital Asset Handover Report", {
                align: "center"
            });

        doc.moveDown(2);

        // ==========================================
        // 1. HANDOVER DETAILS
        // ==========================================

        addSectionHeading(doc, "1. Handover Details");

        const details = [
            ["Handover ID", handover._id.toString()],
            ["Type", handover.type],
            ["Status", handover.status],
            [
                "Requested At",
                handover.requestedAt?.toISOString() || "N/A"
            ],
            [
                "Completed At",
                handover.completedAt?.toISOString() || "Pending"
            ],
            ["Notes", handover.notes || "N/A"]
        ];

        details.forEach(([label, value]) => {
            addDetail(doc, label, value);
        });

        doc.moveDown();

        // ==========================================
        // 2. ASSET DETAILS
        // ==========================================

        addSectionHeading(doc, "2. Asset Details");

        const asset = handover.assetId;

        const assetDetails = [
            ["Asset Name", asset?.name || "N/A"],
            ["Asset Code", asset?.assetCode || "N/A"],
            ["Category", asset?.category || "N/A"],
            ["Serial Number", asset?.serialNumber || "N/A"],
            [
                "Handover Condition",
                handover.handoverCondition || "N/A"
            ]
        ];

        assetDetails.forEach(([label, value]) => {
            addDetail(doc, label, value);
        });

        doc.moveDown();

        // ==========================================
        // 3. PARTICIPANTS
        // ==========================================

        addSectionHeading(doc, "3. Participants");

        const participants = [
            ["Sender", handover.senderId],
            ["Receiver", handover.receiverId],
            ["Requested By", handover.requestedBy]
        ];

        participants.forEach(([label, person]) => {
            const value = person
                ? `${person.name} (${person.email})`
                : "N/A";

            addDetail(doc, label, value);
        });

        doc.moveDown();

        // ==========================================
        // 4. CONFIRMATION DETAILS
        // ==========================================

        addSectionHeading(doc, "4. Confirmation Details");

        const confirmations = [
            [
                "Sender Confirmed",
                handover.senderConfirmation?.confirmed
            ],
            [
                "Receiver Confirmed",
                handover.receiverConfirmation?.confirmed
            ]
        ];

        confirmations.forEach(([label, confirmed]) => {
            addDetail(doc, label, confirmed ? "Yes" : "No");
        });

        doc.moveDown();

        // ==========================================
        // 5. RETURN INSPECTION
        // ==========================================

        if (handover.type === "return") {
            addSectionHeading(doc, "5. Return Inspection");

            const returnDetails = [
                [
                    "Inspection Status",
                    handover.inspectionStatus || "N/A"
                ],
                [
                    "Return Condition",
                    handover.returnCondition || "N/A"
                ],
                [
                    "Inspection Notes",
                    handover.inspectionNotes || "N/A"
                ],
                [
                    "Inspected At",
                    handover.inspectedAt?.toISOString() || "N/A"
                ]
            ];

            returnDetails.forEach(([label, value]) => {
                addDetail(doc, label, value);
            });

            doc.moveDown();
        }

        // ==========================================
        // 6. EVIDENCE RECORDS
        // ==========================================

        // No forced doc.addPage() here.
        // Evidence section uses remaining page space.

        addSectionHeading(doc, "6. Evidence Records");

        const verifiedCount =
            evidenceVerificationResults.filter(
                result => result.integrityVerified === true
            ).length;

        const failedCount =
            evidenceVerificationResults.length - verifiedCount;

        addDetail(
            doc,
            "Total Evidence Files",
            evidenceRecords.length
        );

        addDetail(
            doc,
            "Successfully Verified",
            verifiedCount
        );

        addDetail(
            doc,
            "Verification Failed",
            failedCount
        );

        doc.moveDown();

        if (evidenceRecords.length === 0) {
            ensureSpace(doc, 30);

            doc
                .font("Helvetica")
                .fontSize(10)
                .text(
                    "No evidence files uploaded for this handover.",
                    {
                        width: CONTENT_WIDTH
                    }
                );

        } else {

            evidenceRecords.forEach((evidence, index) => {

                const verification =
                    evidenceVerificationResults.find(
                        result =>
                            result.evidenceId === evidence._id.toString()
                    );

                // ==========================================
                // EVIDENCE HEADING
                // ==========================================

                addEvidenceHeading(
                    doc,
                    `Evidence ${index + 1}`
                );

                // ==========================================
                // EVIDENCE DETAILS
                // ==========================================

                const evidenceDetails = [
                    ["File Name", evidence.fileName],
                    ["MIME Type", evidence.mimeType],
                    [
                        "File Size",
                        `${(evidence.fileSize / 1024).toFixed(2)} KB`
                    ],
                    ["Format", evidence.format],
                    [
                        "Uploaded By",
                        evidence.uploadedBy
                            ? `${evidence.uploadedBy.name} (${evidence.uploadedBy.email})`
                            : "N/A"
                    ],
                    [
                        "Uploaded At",
                        evidence.createdAt?.toISOString() || "N/A"
                    ],
                    [
                        "Stored SHA-256",
                        verification?.savedHash || evidence.sha256
                    ],
                    [
                        "Integrity Verified",
                        verification?.integrityVerified ? "YES" : "NO"
                    ],
                    [
                        "File Size Matches",
                        verification?.sizeMatches ? "YES" : "NO"
                    ],
                    [
                        "Calculated SHA-256",
                        verification?.calculatedHash || "Not available"
                    ],
                    [
                        "Downloaded File Size",
                        verification?.downloadedSize !== undefined &&
                            verification?.downloadedSize !== null
                            ? `${verification.downloadedSize} bytes`
                            : "Not available"
                    ],
                    [
                        "Verification Error",
                        verification?.verificationError || "None"
                    ]
                ];

                evidenceDetails.forEach(([label, value]) => {
                    addDetail(doc, label, value);
                });

                doc.moveDown();

                // ==========================================
                // EVIDENCE SEPARATOR
                // ==========================================

                if (index !== evidenceRecords.length - 1) {
                    ensureSpace(doc, 15);

                    doc
                        .moveTo(50, doc.y)
                        .lineTo(doc.page.width - 50, doc.y)
                        .stroke();

                    doc.moveDown();
                }
            });
        }

        // ==========================================
        // 7. FOOTER AND PAGE NUMBERS
        // ==========================================

        const range = doc.bufferedPageRange();

        for (
            let page = range.start;
            page < range.start + range.count;
            page++
        ) {
            doc.switchToPage(page);

            doc
                .font("Helvetica")
                .fontSize(8)
                .text(
                    "Generated by ProofPocket | Digital Evidence Management System",
                    50,
                    doc.page.height - 50,
                    {
                        width: doc.page.width - 100,
                        align: "center",
                        lineBreak: false
                    }
                );

            doc
                .font("Helvetica")
                .fontSize(8)
                .text(
                    `Page ${page + 1} of ${range.count}`,
                    50,
                    doc.page.height - 35,
                    {
                        width: doc.page.width - 100,
                        align: "center",
                        lineBreak: false
                    }
                );
        }

        // ==========================================
        // FINALIZE PDF
        // ==========================================

        doc.end();
    });
};
