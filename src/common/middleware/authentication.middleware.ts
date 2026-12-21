import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { config } from "../../config/config.services"
import { AuthenticatedRequest } from "../interface"

export const authentication = (req: Request, res: Response, next: NextFunction) =>{
    try {
        const [scheme, token] = (req.headers.authorization || "").split(" ")
        if (scheme !== "Bearer"){
            return res.status(401).json({ success: false, message: "Authentication required" })
        }
        if (!token) {
            return res.status(401).json({ success: false, message: "Authentication required" })
        }
        const decoded = jwt.verify(token, config.jwtAccessSecret, { algorithms: ["HS256"] }) as { userId: string; role: string }
        (req as AuthenticatedRequest).user = decoded
        next()
    } catch {
        return res.status(401).json({ success: false, message: "Invalid or expired token" })
    }
}
