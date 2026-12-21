import { Request, Response } from "express";
import * as authService from "./auth.service";
import { successResponse, errorResponse } from "../../common/utils";

export const signup = async (req: Request, res: Response) => {
    try {
        const result = await authService.signup(req.body);
        return successResponse(res, result.message, undefined, 201);
    } catch (error) {
        return errorResponse(res, error instanceof Error ? error.message : "Signup failed");
    }
};

export const confirmEmail = async (req: Request, res: Response) => {
    try {
        const result = await authService.confirmEmail(req.body.email, req.body.code);
        return successResponse(res, result.message);
    } catch (error) {
        return errorResponse(res, error instanceof Error ? error.message : "Verification failed");
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const result = await authService.login(req.body);
        return successResponse(res, "Login successful", result);
    } catch (error) {
        return errorResponse(res, error instanceof Error ? error.message : "Login failed", 401);
    }
};