
import mongoose from "mongoose";

const connectDB = async () => {
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
        throw new Error(
            "MONGO_URI is missing from environment variables"
        );
    }

    await mongoose.connect(mongoURI, {
        serverSelectionTimeoutMS: 10000
    });

    console.log("MongoDB Connected Successfully");
};

export default connectDB;
