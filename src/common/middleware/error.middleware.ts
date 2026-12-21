import { Request, Response, NextFunction } from "express"
import { MulterError } from "multer"

export const errorHandler =(
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (res.headersSent) {
        return next(err)
    }
    if (err instanceof MulterError) {
        return res.status(400).json({ success: false, message: err.message })
    }
    if (err.message === "Invalid file type") {
        return res.status(400).json({ success: false, message: err.message })
    }
    if (err instanceof SyntaxError && "body" in err) {
        return res.status(400).json({ success: false, message: "Invalid JSON body" })
    }
    console.error(err);
    return res.status(500).json({ success: false, message: "Internal Server Error" })
}
