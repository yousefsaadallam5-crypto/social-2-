import multer, { FileFilterCallback } from "multer";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { Request } from "express";

export const fileValidation = {
    image: ["image/jpeg", "image/png", "image/webp"],
    video: ["video/mp4"],
    pdf: ["application/pdf"]
};

export enum StorageEnum {
    memory = "memory",
    disk = "disk"
}

const fileFilter =
    (validation: string[]) =>
    (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
        if (!validation.includes(file.mimetype)) {
            return cb(new Error("Invalid file type"));
        }
        cb(null, true);
    };

export const localFileUpload = ({
    folder = "general",
    validation = fileValidation.image,
    maxSizeMB = 2
}: {
    folder?: string;
    validation?: string[];
    maxSizeMB?: number;
} = {}) => {
    const storage = multer.diskStorage({
        destination: (req, file, cb) => {
            const dir = path.resolve(`./uploads/${folder}`);
            mkdirSync(dir, { recursive: true });
            cb(null, dir);
        },
        filename: (req, file, cb) => cb(null, `${randomUUID()}__${file.originalname}`)
    });

    return multer({
        storage,
        fileFilter: fileFilter(validation),
        limits: { fileSize: maxSizeMB * 1024 * 1024 }
    });
};

export const cloudFileUpload = ({
    storageApproach = StorageEnum.memory,
    validation = fileValidation.image,
    maxSizeMB = 5
}: {
    storageApproach?: StorageEnum;
    validation?: string[];
    maxSizeMB?: number;
} = {}) => {
    const storage =
        storageApproach === StorageEnum.memory
            ? multer.memoryStorage()
            : multer.diskStorage({
                destination: (req, file, cb) => {
                    const dir = path.resolve("./uploads/tmp");
                    mkdirSync(dir, { recursive: true });
                    cb(null, dir);
                },
                filename: (req, file, cb) => cb(null, `${randomUUID()}__${file.originalname}`)
            });

    return multer({
        storage,
        fileFilter: fileFilter(validation),
        limits: { fileSize: maxSizeMB * 1024 * 1024 }
    });
};
