
import crypto from "crypto";

const generateSignature = (randomToken) => {
    if (!process.env.CSRF_SECRET) {
        throw new Error("CSRF_SECRET is missing from environment variables");
    }

    return crypto
        .createHmac("sha256", process.env.CSRF_SECRET)
        .update(randomToken)
        .digest("hex");
};

export const generateCsrfToken = () => {
    const randomToken = crypto.randomBytes(32).toString("hex");
    const signature = generateSignature(randomToken);

    return `${randomToken}.${signature}`;
};

export const verifyCsrfToken = (token) => {
    if (typeof token !== "string") return false;

    const parts = token.split(".");

    if (parts.length !== 2) return false;

    const [randomToken, receivedSignature] = parts;

    if (
        !/^[a-f0-9]{64}$/i.test(randomToken) ||
        !/^[a-f0-9]{64}$/i.test(receivedSignature)
    ) {
        return false;
    }

    const expectedSignature = generateSignature(randomToken);

    return crypto.timingSafeEqual(
        Buffer.from(receivedSignature, "hex"),
        Buffer.from(expectedSignature, "hex")
    );
};
