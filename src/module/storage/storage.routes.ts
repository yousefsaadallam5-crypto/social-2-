import { Router } from "express"
import { authentication } from "../../common/middleware"
import storageController from "./storage.controller"
import { cloudFileUpload, localFileUpload, fileValidation, StorageEnum } from "../../common/utils/multer"

const router = Router()
router.use(authentication)

router.post(
    "/local",
    localFileUpload({ folder: "local" }).single("file"),
    storageController.localUpload
)

router.post(
    "/file",
    cloudFileUpload({ validation: fileValidation.image }).single("file"),
    storageController.uploadFile
)

router.post(
    "/files",
    cloudFileUpload({ validation: fileValidation.image }).array("files", 5),
    storageController.uploadFiles
)

router.post(
    "/large",
    cloudFileUpload({
        storageApproach: StorageEnum.disk,
        validation: fileValidation.video,
        maxSizeMB: 200
    }).single("file"),
    storageController.uploadLargeFile
)

router.post("/presigned-upload", storageController.presignedUpload)
router.get("/get", storageController.getFile)
router.get("/download", storageController.downloadFile)
router.get("/presigned-get", storageController.getPresignedUrl)
router.delete("/file", storageController.deleteFile)
router.delete("/files", storageController.deleteFiles)

export default router
