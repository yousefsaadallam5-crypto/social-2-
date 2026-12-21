import dotenv from "dotenv";

dotenv.config({
    path: process.env.NODE_ENV === "production" ? ".env.production" : ".env"
});

export const config = {
    port: Number(process.env.PORT) || 3000,
    host: process.env.HOST || "0.0.0.0",
    mongoUrl: process.env.MONGO_URL || "",
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET || "",
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "",
    emailUser: process.env.EMAIL_USER || "",
    emailPassword: process.env.EMAIL_PASSWORD || "",
    applicationName: process.env.APPLICATION_NAME || "app",
    awsRegion: process.env.AWS_REGION || "eu-central-1",
    awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
    awsBucketName: process.env.AWS_BUCKET_NAME || ""
};

if (!config.mongoUrl) {
    throw new Error("MONGO_URL is required");
}

if (!config.jwtAccessSecret || !config.jwtRefreshSecret) {
    throw new Error("JWT secrets are required");
}