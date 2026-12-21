import { Router } from "express";
import * as userController from "./user.controller";
import { authentication } from "../../common/middleware";
import { updateProfileSchema, privacySchema } from "./user.validation";
import { cloudFileUpload, fileValidation } from "../../common/utils/multer";

const router = Router();
router.use(authentication);

router.get("/profile", userController.getProfile);
router.patch("/profile", (req, res, next) => {
    const { error } = updateProfileSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });
    next();
}, userController.updateProfile);
router.delete("/profile", userController.deleteAccount);
router.get("/search", userController.searchUsers);
router.get("/suggestions", userController.getSuggestions);
router.post("/:id/follow", userController.followUser);
router.delete("/:id/follow", userController.unfollowUser);
router.patch("/privacy", (req, res, next) => {
    const { error } = privacySchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });
    next();
}, userController.updatePrivacy);
router.patch(
    "/profile-image",
    cloudFileUpload({ validation: fileValidation.image, maxSizeMB: 2 }).single("image"),
    userController.updateProfileImage
);

export const userRoutes = router;