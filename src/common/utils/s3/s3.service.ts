import {
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand,
    DeleteObjectsCommand,
    ListObjectsV2Command,
    ObjectCannedACL
} from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { unlink } from "node:fs/promises";
import { s3Client, BUCKET, APP_NAME } from "./s3.config";

const buildKey = (folder: string, originalname: string) =>
    `${APP_NAME}/${folder}/${randomUUID()}__${originalname}`;

export const uploadFile = async ({
    path = "general",
    file,
    ACL = "private"
}: {
    path?: string;
    file: Express.Multer.File;
    ACL?: ObjectCannedACL;
}): Promise<string> => {
    const Key = buildKey(path, file.originalname);
    await s3Client.send(
        new PutObjectCommand({
            Bucket: BUCKET,
            Key,
            Body: file.buffer,
            ContentType: file.mimetype,
            ACL
        })
    );
    return Key;
};

export const uploadFiles = async ({
    path = "general",
    files,
    ACL = "private"
}: {
    path?: string;
    files: Express.Multer.File[];
    ACL?: ObjectCannedACL;
}): Promise<string[]> =>
    Promise.all(files.map((file) => uploadFile({ path, file, ACL })));

export const uploadLargeFile = async ({
    path = "general",
    file,
    ACL = "private"
}: {
    path?: string;
    file: Express.Multer.File;
    ACL?: ObjectCannedACL;
}): Promise<string> => {
    const Key = buildKey(path, file.originalname);
    try {
        const upload = new Upload({
            client: s3Client,
            params: {
                Bucket: BUCKET,
                Key,
                Body: createReadStream(file.path),
                ContentType: file.mimetype,
                ACL
            },
            partSize: 5 * 1024 * 1024,
            queueSize: 4
        });
        await upload.done();
        return Key;
    } finally {
        await unlink(file.path).catch(() => undefined);
    }
};

export const createPresignedUploadLink = async ({
    path = "general",
    originalname,
    ContentType,
    expiresIn = 120
}: {
    path?: string;
    originalname: string;
    ContentType: string;
    expiresIn?: number;
}) => {
    const Key = buildKey(path, originalname);
    const url = await getSignedUrl(
        s3Client,
        new PutObjectCommand({ Bucket: BUCKET, Key, ContentType }),
        { expiresIn }
    );
    return { url, Key };
};

export const getFile = async (Key: string) =>
    s3Client.send(new GetObjectCommand({ Bucket: BUCKET, Key }));

export const createPresignedGetLink = async ({
    Key,
    expiresIn = 120,
    downloadName
}: {
    Key: string;
    expiresIn?: number;
    downloadName?: string;
}) => {
    const command = new GetObjectCommand({
        Bucket: BUCKET,
        Key,
        ResponseContentDisposition: downloadName
            ? `attachment; filename="${downloadName}"`
            : undefined
    });
    return getSignedUrl(s3Client, command, { expiresIn });
};

export const deleteFile = async (Key: string) =>
    s3Client.send(new DeleteObjectCommand({ Bucket: BUCKET, Key }));

export const deleteFiles = async (Keys: string[]) =>
    s3Client.send(
        new DeleteObjectsCommand({
            Bucket: BUCKET,
            Delete: { Objects: Keys.map((Key) => ({ Key })), Quiet: false }
        })
    );

export const deleteFolderByPrefix = async (Prefix: string) => {
    const list = await s3Client.send(
        new ListObjectsV2Command({ Bucket: BUCKET, Prefix })
    );
    if (!list.Contents?.length) return;
    return deleteFiles(list.Contents.map((item) => item.Key!));
};
