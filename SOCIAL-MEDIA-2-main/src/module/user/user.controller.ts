import { Response } from "express";
import { AuthenticatedRequest } from "../../common/interface";
import { successResponse, errorResponse } from "../../common/utils";
import * as userService from "./user.service";

export const getProfile = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const user = await userService.getProfile(req.user!.userId);
        return successResponse(res, "Profile retrieved", user);
    } catch (error) {
        return errorResponse(res, error instanceof Error ? error.message : "Error", 404);
    }
};

export const updateProfile = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const user = await userService.updateProfile(req.user!.userId, req.body);
        return successResponse(res, "Profile updated", user);
    } catch (error) {
        return errorResponse(res, error instanceof Error ? error.message : "Error");
    }
};

export const deleteAccount = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const result = await userService.deleteAccount(req.user!.userId);
        return successResponse(res, result.message);
    } catch (error) {
        return errorResponse(res, error instanceof Error ? error.message : "Error", 404);
    }
};

export const searchUsers = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const users = await userService.searchUsers(String(req.query.search || ""));
        return successResponse(res, "Search results", users);
    } catch {
        return errorResponse(res, "Search failed");
    }
};

export const getSuggestions = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const users = await userService.getSuggestions(req.user!.userId);
        return successResponse(res, "User suggestions", users);
    } catch {
        return errorResponse(res, "Could not get suggestions");
    }
};

export const followUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const targetId = (Array.isArray(req.params.id) ? req.params.id[0] : req.params.id) || "";
        const result = await userService.followUser(req.user!.userId, targetId);
        return successResponse(res, result.message);
    } catch (error) {
        return errorResponse(res, error instanceof Error ? error.message : "Follow failed");
    }
};

export const unfollowUser = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const targetId = (Array.isArray(req.params.id) ? req.params.id[0] : req.params.id) || "";
        const result = await userService.unfollowUser(req.user!.userId, targetId);
        return successResponse(res, result.message);
    } catch (error) {
        return errorResponse(res, error instanceof Error ? error.message : "Unfollow failed");
    }
};

export const updatePrivacy = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const user = await userService.updatePrivacy(req.user!.userId, req.body.privacy);
        return successResponse(res, "Privacy updated", user);
    } catch (error) {
        return errorResponse(res, error instanceof Error ? error.message : "Error");
    }
};

export const updateProfileImage = async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.file) return errorResponse(res, "Image is required", 400);
        const data = await userService.updateProfileImage(req.user!.userId, req.file);
        return successResponse(res, "Profile image updated", data);
    } catch (error) {
        return errorResponse(res, error instanceof Error ? error.message : "Error");
    }
};