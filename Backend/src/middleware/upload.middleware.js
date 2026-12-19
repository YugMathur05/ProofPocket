
import multer from "multer";

const storage = multer.memoryStorage();

// ==========================================
// MIME TYPE VALIDATION
// ==========================================

const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        return cb(
            new Error("Only JPEG, PNG and WEBP images are allowed")
        );
    }

    cb(null, true);
};

// ==========================================
// MULTER CONFIGURATION
// ==========================================

const uploadEvidence = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 5
    }
});

// ==========================================
// MAGIC BYTE VALIDATION
// ==========================================

const validateFileSignature = (file) => {

    const buffer = file.buffer;

    if (!buffer || buffer.length < 12) {
        return false;
    }

    // JPEG signature: FF D8 FF
    if (file.mimetype === "image/jpeg") {
        return (
            buffer[0] === 0xFF &&
            buffer[1] === 0xD8 &&
            buffer[2] === 0xFF
        );
    }

    // PNG signature: 89 50 4E 47 0D 0A 1A 0A
    if (file.mimetype === "image/png") {
        return (
            buffer[0] === 0x89 &&
            buffer[1] === 0x50 &&
            buffer[2] === 0x4E &&
            buffer[3] === 0x47 &&
            buffer[4] === 0x0D &&
            buffer[5] === 0x0A &&
            buffer[6] === 0x1A &&
            buffer[7] === 0x0A
        );
    }

    // WEBP signature: RIFF....WEBP
    if (file.mimetype === "image/webp") {
        return (
            buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP"
        );
    }

    return false;
};

// ==========================================
// VALIDATE UPLOADED FILES
// ==========================================

export const validateEvidenceFiles = (req, res, next) => {

    try {

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please upload at least one evidence file"
            });
        }

        for (const file of req.files) {

            const isValid = validateFileSignature(file);

            if (!isValid) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid file content: ${file.originalname}. File signature does not match its MIME type.`
                });
            }
        }

        next();

    } catch (error) {
        next(error);
    }
};

export default uploadEvidence;
