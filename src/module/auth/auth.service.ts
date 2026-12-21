import { randomInt } from "crypto"
import { User } from "../user/user.model"
import { hashPassword, comparePassword, generateAccessToken, generateRefreshToken, sendEmail } from "../../common/utils"
import { SignupData, LoginData } from "./auth.interface"

export const signup = async (data: SignupData) =>{
    const email = data.email.toLowerCase()
    const username = data.username.toLowerCase()
    const existingUser = await User.findOne({
        $or: [{ email }, { username }]
    })
    if (existingUser) {
        throw new Error("Email or username already exists")
    }

    const hashedPassword = await hashPassword(data.password)
    const verificationCode = randomInt(100000, 1000000).toString()
    const user = await User.create({
        ...data,
        email,
        username,
        password: hashedPassword,
        verificationCode,
        verificationCodeExpires: new Date(Date.now() + 10 * 60 * 1000)
    })

    try {
        await sendEmail(
            email,
            "Social App Email Verification",
            `<h2>Your verification code is: ${verificationCode}</h2>`
        )
    } catch {
        await User.findByIdAndDelete(user._id)
        throw new Error("Could not send verification email. Please try again.")
    }

    return { message: "Account created. Please verify your email." }
}

export const confirmEmail = async (email: string, code: string) =>{
    const user = await User.findOne({
        email: email.toLowerCase(),
        verificationCode: code,
        verificationCodeExpires: {$gt: new Date()}
    })
    if (!user) {
        throw new Error("Invalid or expired verification code")
    }
    user.isVerified = true
    user.verificationCode = undefined
    user.verificationCodeExpires = undefined
    await user.save()
    return {message: "Email verified successfully"}
}

export const login = async (data: LoginData) =>{
    const user = await User.findOne({email: data.email.toLowerCase()})
    if (!user) {
        throw new Error("Invalid email or password")
    }
    if (!await comparePassword(data.password, user.password)) {
        throw new Error("Invalid email or password")
    }
    if (!user.isVerified) {
        throw new Error("Please verify your email first")
    }

    const accessToken = generateAccessToken(user.id, user.role)
    const refreshToken = generateRefreshToken(user.id)
    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            username: user.username,
            email: user.email
        }
    }
}