
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import Organization from "../models/organization.model.js";

export const protect = async (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please login."
            });
        }

        // ==========================================
        // VERIFY JWT
        // ==========================================

        let decoded;

        try {
            decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        // ==========================================
        // FETCH USER
        // ==========================================

        const user = await User.findById(decoded.userId);

        if (!user || user.accountStatus !== "active") {
            return res.status(401).json({
                success: false,
                message: "Invalid or inactive user"
            });
        }

        // ==========================================
        // TOKEN VERSION VALIDATION
        // ==========================================

        const currentTokenVersion = user.tokenVersion ?? 0;

        if (
            typeof decoded.tokenVersion !== "number" ||
            decoded.tokenVersion !== currentTokenVersion
        ) {
            return res.status(401).json({
                success: false,
                message: "Session expired. Please login again."
            });
        }

        // ==========================================
        // ORGANIZATION STATUS VALIDATION
        // ==========================================

        if (user.organizationId) {
            const organization = await Organization.findById(
                user.organizationId
            ).select("status");

            if (!organization) {
                return res.status(403).json({
                    success: false,
                    message: "Your organization could not be found."
                });
            }

            if (organization.status !== "active") {
                return res.status(403).json({
                    success: false,
                    message: "Your organization is inactive or suspended. Access is restricted."
                });
            }
        }

        // ==========================================
        // ATTACH USER TO REQUEST
        // ==========================================

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};
