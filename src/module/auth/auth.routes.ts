import { Router } from "express"
import * as authController from "./auth.controller"
import { signupSchema, loginSchema, confirmEmailSchema } from "./auth.validation"

const router = Router()

router.post("/signup", (req, res, next) =>{
    const { error } = signupSchema.validate(req.body)
    if (error) {
        return res.status(400).json({ success: false, message: error.details[0].message })
    }
    next()
}, authController.signup)

router.post("/confirm-email", (req, res, next) =>{
    const { error } = confirmEmailSchema.validate(req.body)
    if (error) {
        return res.status(400).json({ success: false, message: error.details[0].message })
    }
    next()
}, authController.confirmEmail)

router.post("/login", (req, res, next) => {
    const { error } = loginSchema.validate(req.body)
    if (error) {
        return res.status(400).json({ success: false, message: error.details[0].message })
    }
    next()
}, authController.login)

export const authRoutes = router