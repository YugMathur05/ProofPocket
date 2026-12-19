
export const errorHandler = (err, req, res, next) => {

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // Log actual error on the backend
    console.error("========== API ERROR ==========");
    console.error("Method:", req.method);
    console.error("Route:", req.originalUrl);
    console.error("Error Name:", err.name);
    console.error("Error Code:", err.code);
    console.error("Error Message:", err.message);
    console.error("Stack Trace:", err.stack);
    console.error("================================");

    // MongoDB duplicate key error
    if (err.code === 11000) {
        statusCode = 409;

        const field = Object.keys(err.keyPattern || {})[0];

        message = field
            ? `Duplicate value for ${field}`
            : "Duplicate record already exists";
    }

    // Mongoose validation error
    else if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Database validation failed";
    }

    // Invalid MongoDB ObjectId
    else if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    }

    // Keep production errors safe for frontend
    if (statusCode >= 500 && process.env.NODE_ENV === "production") {
        message = "Internal Server Error";
    }

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === "development" && {
            stack: err.stack
        })
    });
};
