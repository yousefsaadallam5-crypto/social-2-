import mongoose from "mongoose";
import { config } from "../config/config.services";

export const connectDB = async () => {
    try {
        await mongoose.connect(config.mongoUrl, { serverSelectionTimeoutMS: 10000 });
        console.log("MongoDB Connected Successfully");
    } catch (error) {
        console.error("MongoDB Connection Failed", error);
        throw error;
    }
};