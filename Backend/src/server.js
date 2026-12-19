
import "dotenv/config";

import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";
import validateEnvironment from "./config/env.js";

const PORT = Number(process.env.PORT) || 5000;

let server;
let isShuttingDown = false;

// ==========================================
// GRACEFUL SHUTDOWN
// ==========================================

const shutdown = async (signal, error = null) => {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log(`\n${signal} received. Shutting down server...`);

    if (error) {
        console.error("Application error:", error);
    }

    try {
        if (server) {
            await new Promise((resolve) => {
                server.close(resolve);
            });
        }

        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
        }

        console.log("Server and database connection closed.");

        process.exit(error ? 1 : 0);

    } catch (shutdownError) {
        console.error(
            "Error during shutdown:",
            shutdownError.message
        );

        process.exit(1);
    }
};

// ==========================================
// PROCESS EVENT HANDLERS
// ==========================================

process.on("SIGINT", () => {
    shutdown("SIGINT");
});

process.on("SIGTERM", () => {
    shutdown("SIGTERM");
});

process.on("unhandledRejection", (reason) => {
    shutdown(
        "unhandledRejection",
        reason instanceof Error
            ? reason
            : new Error(String(reason))
    );
});

process.on("uncaughtException", (error) => {
    shutdown("uncaughtException", error);
});

// ==========================================
// START SERVER
// ==========================================

const startServer = async () => {
    try {
        validateEnvironment();

        await connectDB();

        server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

        server.on("error", (error) => {
            shutdown("serverError", error);
        });

    } catch (error) {
        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
