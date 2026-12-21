import mongoose from "mongoose"
import { User } from "./user.model"
import { UpdateProfileData } from "./user.interface"
import { AccountPrivacy } from "../../common/enums"
import { uploadFile, deleteFile } from "../../common/utils/s3"

export const getProfile = async (userId: string) =>{
    const user = await User.findById(userId)
        .select("-password -verificationCode -verificationCodeExpires")
    if (!user) throw new Error("User not found")
    return user
}

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const assertValidId = (id: string) =>{
    if (!mongoose.isValidObjectId(id)) throw new Error("Invalid user id")
}

export const updateProfile = async (userId: string, data: UpdateProfileData) =>{
    if (data.username) {
        const existingUsername = await User.findOne({
            username: data.username.toLowerCase(),
            _id: { $ne: userId }
        })
        if (existingUsername) throw new Error("Username already exists")
    }
    const user = await User.findByIdAndUpdate(
        userId,
        { $set: data },
        { new: true, runValidators: true }
    ).select("-password -verificationCode -verificationCodeExpires")
    if (!user) throw new Error("User not found")
    return user
}

export const deleteAccount = async (userId: string) =>{
    const user = await User.findByIdAndDelete(userId)
    if (!user) throw new Error("User not found")
    await Promise.all([
        User.updateMany({ following: user._id }, { $pull: { following: user._id } }),
        User.updateMany({ followers: user._id }, { $pull: { followers: user._id } })
    ])
    if (user.profileImage) {
        await deleteFile(user.profileImage).catch(() => undefined)
    }
    return { message: "Account deleted successfully" }
}

export const searchUsers = async (search: string) =>{
    const pattern = escapeRegex(search.trim().slice(0, 50))
    return User.find({
        isVerified: true,
        $or: [
            { username: { $regex: pattern, $options: "i" } },
            { firstName: { $regex: pattern, $options: "i" } },
            { lastName: { $regex: pattern, $options: "i" } }
        ]
    }).select("firstName lastName username profilePicture privacy").limit(20)
}

export const getSuggestions = async (userId: string) =>{
    const currentUser = await User.findById(userId)
    if (!currentUser) throw new Error("User not found")
    const excludedUsers = [userId, ...currentUser.following.map(id => id.toString())]
    return User.find({
        _id: { $nin: excludedUsers },
        isVerified: true
    }).select("firstName lastName username profilePicture").limit(10)
}

export const followUser = async (userId: string, targetId: string) =>{
    assertValidId(targetId)
    if (userId === targetId) throw new Error("You cannot follow yourself")
    const targetUser = await User.findById(targetId)
    const currentUser = await User.findById(userId)
    if (!targetUser || !currentUser) throw new Error("User not found")
    if (currentUser.following.some(id => id.toString() === targetId)) {
        throw new Error("You already follow this user")
    }
    if (targetUser.privacy === AccountPrivacy.PRIVATE) {
        throw new Error("Private account follow requests will be implemented later")
    }
    await Promise.all([
        User.updateOne({ _id: currentUser._id }, { $addToSet: { following: targetUser._id } }),
        User.updateOne({ _id: targetUser._id }, { $addToSet: { followers: currentUser._id } })
    ])
    return { message: "User followed successfully" }
}

export const unfollowUser = async (userId: string, targetId: string) =>{
    assertValidId(targetId)
    if (userId === targetId) throw new Error("Invalid operation")
    const currentUser = await User.findById(userId)
    const targetUser = await User.findById(targetId)
    if (!currentUser || !targetUser) throw new Error("User not found")
    await Promise.all([
        User.updateOne({ _id: currentUser._id }, { $pull: { following: targetUser._id } }),
        User.updateOne({ _id: targetUser._id }, { $pull: { followers: currentUser._id } })
    ])
    return { message: "User unfollowed successfully" }
}

export const updatePrivacy = async (userId: string, privacy: AccountPrivacy) =>{
    const user = await User.findByIdAndUpdate(
        userId,
        { privacy },
        { new: true }
    ).select("-password -verificationCode -verificationCodeExpires")
    if (!user) throw new Error("User not found")
    return user
}

export const updateProfileImage = async (userId: string, file: Express.Multer.File) =>{
    const user = await User.findById(userId)
    if (!user) throw new Error("User not found")

    const profileImage = await uploadFile({ path: `users/${userId}/profile`, file })
    const oldProfileImage = user.profileImage

    user.profileImage = profileImage
    user.profilePicture = profileImage
    await user.save()

    if (oldProfileImage) {
        await deleteFile(oldProfileImage)
    }

    return { profileImage }
}