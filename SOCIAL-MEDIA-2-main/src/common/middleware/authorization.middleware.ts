import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../interface";
import { UserRole } from "../enums";

export const authorization = (allowedRoles: UserRole[]) =>
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Please login first" });
        }
        if (!allowedRoles.includes(req.user.role as UserRole)) {
            return res.status(403).json({ success: false, message: "You are not allowed to access this resource" });
        }
        next();
    };
