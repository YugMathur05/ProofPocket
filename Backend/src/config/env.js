
const requiredVariables = [
    "MONGO_URI",
    "JWT_SECRET",
    "CSRF_SECRET",
    "CLIENT_URL",
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
    "JWT_EXPIRES_IN",
    "COOKIE_EXPIRES_IN",
    "RESEND_API_KEY",
    "MAIL_FROM"
];

const validateEnvironment = () => {
    const missingVariables = requiredVariables.filter(
        (variable) => !process.env[variable]?.trim()
    );

    if (missingVariables.length > 0) {
        throw new Error(
            `Missing environment variables: ${missingVariables.join(", ")}`
        );
    }

    const port = Number(process.env.PORT || 5000);

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("PORT must be a valid port number");
    }

    const allowedEnvironments = [
        "development",
        "production",
        "test"
    ];

    if (
        !allowedEnvironments.includes(
            process.env.NODE_ENV || "development"
        )
    ) {
        throw new Error(
            "NODE_ENV must be development, production or test"
        );
    }

    try {
        new URL(process.env.CLIENT_URL);
    } catch {
        throw new Error("CLIENT_URL must be a valid URL");
    }

    const cookieExpiry = Number(process.env.COOKIE_EXPIRES_IN);

    if (!Number.isFinite(cookieExpiry) || cookieExpiry <= 0) {
        throw new Error(
            "COOKIE_EXPIRES_IN must be a positive number"
        );
    }

    console.log("Environment variables validated successfully");
};

export default validateEnvironment;
