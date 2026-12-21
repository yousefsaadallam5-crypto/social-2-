import type { Request, Response } from "express"
import { pipeline } from "node:stream/promises"
import type { Readable } from "node:stream"
import { uploadFile, uploadFiles, uploadLargeFile, createPresignedUploadLink, createPresignedGetLink, getFile, deleteFile, deleteFiles } from "../../common/utils/s3"

export class StorageController {
    localUpload = async (req: Request, res: Response) =>{
        if (!req.file) throw new Error("File is required")
        return res.status(201).json({
            message: "Uploaded locally",
            data: { url: `/uploads/local/${req.file.filename}`}
        })
    }

    uploadFile = async (req: Request, res: Response) =>{
        if (!req.file) throw new Error("File is required");
        const Key = await uploadFile({ path: "files", file: req.file })
        return res.status(201).json({ message: "Done", data: { Key } })
    }

    uploadFiles = async (req: Request, res: Response) =>{
        const files = req.files as Express.Multer.File[];
        if (!files?.length) throw new Error("Files are required")
        const Keys = await uploadFiles({ path: "files", files })
        return res.status(201).json({ message: "Done", data: { Keys } })
    }

    uploadLargeFile = async (req: Request, res: Response) =>{
        if (!req.file) throw new Error("File is required")
        const Key = await uploadLargeFile({ path: "large", file: req.file })
        return res.status(201).json({ message: "Done", data: { Key } })
    }

    presignedUpload = async (req: Request, res: Response) =>{
        const { originalname, ContentType } = req.body ?? {}
        if (typeof originalname !== "string" || typeof ContentType !== "string"){
            throw new Error("originalname and ContentType are required")
        }
        const data = await createPresignedUploadLink({
            path: "presigned",
            originalname,
            ContentType
        })
        return res.json({ message: "Done", data })
    }

    getFile = async (req: Request, res: Response) =>{
        const Key = String(req.query.key || "")
        const { Body, ContentType } = await getFile(Key)
        if (!Body) throw new Error("File body is unavailable")
        res.setHeader("Content-Type", ContentType || "application/octet-stream")
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin")
        await pipeline(Body as Readable, res)
    }

    downloadFile = async (req: Request, res: Response) =>{
        const Key = String(req.query.key || "");
        const { Body, ContentType } = await getFile(Key)
        if (!Body) throw new Error("File body is unavailable")
        res.setHeader("Content-Type", ContentType || "application/octet-stream")
        res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(Key.split("/").pop() || "file")}"`)
        await pipeline(Body as Readable, res)
    }

    getPresignedUrl = async (req: Request, res: Response) =>{
        const url = await createPresignedGetLink({ Key: String(req.query.key || "") })
        return res.json({ message: "Done", data: { url } })
    }

    deleteFile = async (req: Request, res: Response) =>{
        await deleteFile(String(req.query.key || ""))
        return res.json({ message: "Deleted" })
    }

    deleteFiles = async (req: Request, res: Response) =>{
        const Keys = req.body?.Keys
        if (!Array.isArray(Keys) || !Keys.length || !Keys.every((k) => typeof k === "string")){
            throw new Error("Keys must be a non-empty array of strings")
        }
        const result = await deleteFiles(Keys)
        return res.json({ message: "Deleted", data: result })
    }
}

export default new StorageController()
