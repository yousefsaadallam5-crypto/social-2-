import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../../config/config.services";
import { AuthenticatedRequest } from "../interface";

export const authentication = (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) {
            return res.status(401).json({ success: false, message: "Authentication required" });
        }
        const decoded = jwt.verify(token, config.jwtAccessSecret) as { userId: string; role: string };
        (req as AuthenticatedRequest).user = decoded;
        next();
    } catch {
        return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }
};
