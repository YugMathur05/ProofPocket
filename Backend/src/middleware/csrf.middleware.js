
import { verifyCsrfToken } from "../utils/csrf.js";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

export const csrfProtection = (req, res, next) => {
    if (SAFE_METHODS.includes(req.method)) {
        return next();
    }

    const csrfCookie = req.cookies?.csrfToken;
    const csrfHeader = req.headers["x-csrf-token"];

    if (!csrfCookie || !csrfHeader) {
        return res.status(403).json({
            success: false,
            message: "CSRF token missing"
        });
    }

    if (csrfCookie !== csrfHeader) {
        return res.status(403).json({
            success: false,
            message: "CSRF token mismatch"
        });
    }

    if (!verifyCsrfToken(csrfCookie)) {
        return res.status(403).json({
            success: false,
            message: "Invalid CSRF token"
        });
    }

    next();
};
