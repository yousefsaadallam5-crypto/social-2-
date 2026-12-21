import { S3Client } from "@aws-sdk/client-s3";
import { config } from "../../../config/config.services";

export const s3Client = new S3Client({
    region: config.awsRegion,
    credentials:
        config.awsAccessKeyId && config.awsSecretAccessKey
            ? {
                accessKeyId: config.awsAccessKeyId,
                secretAccessKey: config.awsSecretAccessKey
            }
            : undefined
});

export const BUCKET = config.awsBucketName;
export const APP_NAME = config.applicationName;
